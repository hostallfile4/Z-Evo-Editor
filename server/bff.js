"use strict";

// =============================================================================
// Customer BFF helpers
// -----------------------------------------------------------------------------
// The browser never receives provider credentials, internal cost fields or the
// full catalog. This module owns the application-layer contract: it reads the
// admin-managed catalog, filters it, and builds the small brief that is allowed
// into the agent system prompt.
// =============================================================================

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const MAX_PRODUCTS = 500;
const MAX_RESULTS = 12;

function clamp(value, max) {
  const text = String(value == null ? "" : value).trim();
  return text.length > max ? text.slice(0, max) : text;
}

function catalogPath(dataDir) {
  return path.resolve(process.env.BFF_CATALOG_FILE || path.join(dataDir || "data", "catalog.json"));
}

function emptyCatalog() {
  return { version: 1, updated_at: new Date().toISOString(), products: [] };
}

function readCatalog(file) {
  try {
    const raw = JSON.parse(fs.readFileSync(file, "utf8"));
    const products = Array.isArray(raw) ? raw : raw && Array.isArray(raw.products) ? raw.products : [];
    if (!Array.isArray(products)) return emptyCatalog();
    return {
      version: Number(raw.version) || 1,
      updated_at: String(raw.updated_at || ""),
      products: products.filter((item) => item && typeof item === "object").slice(0, MAX_PRODUCTS),
    };
  } catch {
    return emptyCatalog();
  }
}

function writeCatalog(file, catalog) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + ".tmp-" + process.pid;
  fs.writeFileSync(tmp, JSON.stringify(catalog, null, 2) + "\n", { mode: 0o600 });
  fs.renameSync(tmp, file);
}

function asPrice(value) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0;
}

const PRIVATE_ATTRIBUTE_KEYS = new Set([
  "cost",
  "cost_price",
  "purchase_price",
  "supplier",
  "supplier_id",
  "warehouse",
  "warehouse_id",
  "margin",
  "internal_notes",
]);

function safeImageUrl(value) {
  const url = clamp(value, 600);
  return /^(https?:\/\/|\/)/i.test(url) ? url : "";
}

// The public shape is a strict allow-list. Cost, supplier and warehouse fields
// must never cross the BFF boundary, including when nested under attributes.
function safeProduct(product) {
  const p = product && typeof product === "object" ? product : {};
  const tags = Array.isArray(p.tags) ? p.tags.map((tag) => clamp(tag, 40)).filter(Boolean).slice(0, 12) : [];
  const attributes = {};
  if (p.attributes && typeof p.attributes === "object" && !Array.isArray(p.attributes)) {
    for (const [key, value] of Object.entries(p.attributes).slice(0, 20)) {
      const k = clamp(key, 40);
      if (!k || PRIVATE_ATTRIBUTE_KEYS.has(k.toLowerCase())) continue;
      attributes[k] = clamp(value, 160);
    }
  }
  return {
    id: clamp(p.id || p.sku || "", 80),
    name: clamp(p.name || p.title || "", 200),
    name_bn: clamp(p.name_bn || "", 200),
    summary: clamp(p.summary || p.description || "", 500),
    summary_bn: clamp(p.summary_bn || "", 500),
    price: asPrice(p.price),
    currency: clamp(p.currency || "BDT", 8).toUpperCase(),
    stock: Math.max(0, Math.trunc(Number(p.stock) || 0)),
    category: clamp(p.category || "", 80),
    image_url: safeImageUrl(p.image_url || ""),
    tags,
    attributes,
  };
}

function normalizeProduct(product) {
  const safe = safeProduct(product);
  if (!safe.id) safe.id = "prod_" + crypto.randomBytes(5).toString("hex");
  if (!safe.name) throw new Error("product name is required");
  safe.updated_at = new Date().toISOString();
  return safe;
}

function tokens(value) {
  return Array.from(
    new Set(
      String(value || "")
        .toLowerCase()
        .split(/[^\p{L}\p{M}\p{N}]+/u)
        .map((token) => token.trim())
        .filter((token) => token.length >= 2),
    ),
  ).slice(0, 24);
}

function productHaystack(product) {
  const safe = safeProduct(product);
  return [
    safe.id,
    safe.name,
    safe.name_bn,
    safe.summary,
    safe.summary_bn,
    safe.category,
    String(safe.price),
    safe.currency,
    ...safe.tags,
    ...Object.entries(safe.attributes).map(([key, value]) => key + " " + value),
  ]
    .join(" ")
    .toLowerCase();
}

function searchProducts(products, query, limit = 6) {
  const rows = Array.isArray(products) ? products : [];
  const wanted = tokens(query);
  const cap = Math.max(1, Math.min(MAX_RESULTS, Number(limit) || 6));
  if (!wanted.length) return rows.slice(0, cap).map(safeProduct);
  const phrase = String(query || "").trim().toLowerCase();
  const scored = [];
  for (const product of rows) {
    const haystack = productHaystack(product);
    let score = 0;
    if (phrase && haystack.includes(phrase)) score += 8;
    for (const token of wanted) {
      if (haystack.includes(token)) {
        score += 1;
        continue;
      }
      // Bengali inflections attach to the noun (পাঞ্জাবি -> পাঞ্জাবির). A short
      // suffix trim keeps common customer phrasing searchable without a full
      // morphological analyser.
      if (token.length >= 4 && /[\u0980-\u09FF]/.test(token)) {
        if (haystack.includes(token.slice(0, -1))) score += 0.8;
        else if (token.length >= 5 && haystack.includes(token.slice(0, -2))) score += 0.6;
      }
    }
    if (score > 0) scored.push({ score, product: safeProduct(product) });
  }
  scored.sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name));
  return scored.slice(0, cap).map((entry) => entry.product);
}

function buildCustomerBrief(input, catalog) {
  const source = input && typeof input === "object" ? input : {};
  const query = clamp(source.message || source.query || "", 500);
  const locale = clamp(source.locale || "bn-BD", 20);
  const current = readCatalogFallback(catalog);
  const requestedIds = Array.isArray(source.product_ids)
    ? source.product_ids.map((id) => clamp(id, 80)).filter(Boolean).slice(0, 20)
    : [];
  let products = [];
  if (requestedIds.length) {
    const wanted = new Set(requestedIds);
    products = current.products.filter((p) => wanted.has(String(p.id || p.sku || ""))).slice(0, MAX_RESULTS);
  }
  if (!products.length) products = searchProducts(current.products, query, 6);
  const safe = products.map(safeProduct);
  const lines = [
    "## Customer application context",
    "channel: customer",
    "locale: " + locale,
    query ? "customer request: " + query : "customer request: (media/voice request)",
    "currency: " + (safe[0] ? safe[0].currency : "BDT"),
    "",
    "Only these catalog rows are approved for this turn. Use their exact ids, names, prices and stock;",
    "never invent a product, price, discount or availability. If nothing matches, say so and ask a",
    "clarifying question instead of guessing.",
    "",
  ];
  if (!safe.length) {
    lines.push("approved catalog rows: none");
  } else {
    for (const p of safe) {
      const name = p.name_bn && locale.toLowerCase().startsWith("bn") ? p.name_bn : p.name;
      const summary = p.summary_bn && locale.toLowerCase().startsWith("bn") ? p.summary_bn : p.summary;
      lines.push(
        "- [" + p.id + "] " + name + " — " + p.price + " " + p.currency + ", stock " + p.stock +
          (p.category ? ", category " + p.category : "") +
          (summary ? " — " + summary : ""),
      );
    }
  }
  return {
    brief: clamp(lines.join("\n"), 8000),
    products: safe,
    catalog_updated_at: current.updated_at,
  };
}

function readCatalogFallback(catalog) {
  if (catalog && Array.isArray(catalog.products)) return catalog;
  return emptyCatalog();
}

function saveCatalog(file, body) {
  const input = body && typeof body === "object" ? body : {};
  const current = readCatalog(file);
  let products = current.products.slice();
  if (input.replace === true && Array.isArray(input.products)) {
    products = input.products.slice(0, MAX_PRODUCTS).map(normalizeProduct);
  } else {
    if (Array.isArray(input.products)) {
      for (const item of input.products.slice(0, MAX_PRODUCTS)) {
        const next = normalizeProduct(item);
        const index = products.findIndex((p) => String(p.id || p.sku) === next.id);
        if (index >= 0) products[index] = next;
        else products.push(next);
      }
    }
    if (input.product) {
      const next = normalizeProduct(input.product);
      const index = products.findIndex((p) => String(p.id || p.sku) === next.id);
      if (index >= 0) products[index] = next;
      else products.push(next);
    }
    const remove = new Set(
      (Array.isArray(input.remove_ids) ? input.remove_ids : input.remove_id ? [input.remove_id] : [])
        .map((id) => clamp(id, 80))
        .filter(Boolean),
    );
    if (remove.size) products = products.filter((p) => !remove.has(String(p.id || p.sku || "")));
  }
  if (products.length > MAX_PRODUCTS) products = products.slice(0, MAX_PRODUCTS);
  const next = { version: 1, updated_at: new Date().toISOString(), products };
  writeCatalog(file, next);
  return { count: products.length, updated_at: next.updated_at };
}

module.exports = {
  MAX_PRODUCTS,
  catalogPath,
  emptyCatalog,
  readCatalog,
  writeCatalog,
  safeProduct,
  normalizeProduct,
  searchProducts,
  buildCustomerBrief,
  saveCatalog,
};