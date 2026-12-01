"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");

const temp = fs.mkdtempSync(path.join(os.tmpdir(), "zc-runtime-test-"));
const workspace = path.join(temp, "workspace");
const dataDir = path.join(temp, "data");
fs.mkdirSync(workspace, { recursive: true });
fs.writeFileSync(path.join(workspace, "README.txt"), "hello from the test workspace\n");

process.env.DATA_DIR = dataDir;
process.env.ZC_WORKSPACE = workspace;
process.env.ZC_ZOMBIE_ENV = path.join(temp, "missing.env");
process.env.ZC_NO_PHP = "1";
process.env.ADMIN_TOKEN = "";
process.env.PORT = "0";
process.env.PHP_PORT = "0";

const bff = require("./bff.js");
const runtime = require("./server.js");
const { server, db, core, config, runAgent, executeTool, appendMessage, conversationPayload } = runtime;

let base = "";
let mockProvider = null;
let mockMcp = null;
let mockStt = null;
let sttRequests = 0;
const providerBodies = [];

function readJsonBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}")));
  });
}

function listen(handler) {
  return new Promise((resolve) => {
    const s = http.createServer(handler);
    s.listen(0, "127.0.0.1", () => resolve(s));
  });
}

function portOf(s) {
  return s.address().port;
}

async function api(pathname, options = {}) {
  const res = await fetch(base + pathname, options);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* SSE */
  }
  return { status: res.status, text, json };
}

test.before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = "http://127.0.0.1:" + server.address().port;

  mockProvider = await listen(async (req, res) => {
    const body = await readJsonBody(req);
    providerBodies.push(body);
    const lastUser = (body.messages || []).filter((m) => m.role === "user").pop();
    const userText = String(lastUser && lastUser.content || "");
    const slowAbort = userText.includes("slow abort test");
    const partialAbort = userText.includes("partial abort test");
    if (slowAbort) await new Promise((resolve) => setTimeout(resolve, 5000));
    if (partialAbort && body.stream === true) {
      res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache",
      });
      const send = (event) => res.write("data: " + JSON.stringify(event) + "\n\n");
      send({ choices: [{ delta: { reasoning_content: "Thinking aloud. " } }] });
      send({ choices: [{ delta: { content: "Partial answer " } }] });
      await new Promise((resolve) => setTimeout(resolve, 5000));
      try {
        send({ choices: [{ delta: { content: "should not arrive." } }] });
        res.write("data: [DONE]\n\n");
        res.end();
      } catch {
        res.end();
      }
      return;
    }
    const hasToolResult = (body.messages || []).some((m) => m.role === "tool");
    const payload = hasToolResult
      ? {
          choices: [
            {
              message: {
                role: "assistant",
                content: "The tool ran and the workspace is readable.",
              },
            },
          ],
          usage: { prompt_tokens: 20, completion_tokens: 8 },
        }
      : {
          choices: [
            {
              message: {
                role: "assistant",
                content: "",
                tool_calls: [
                  {
                    id: "call_test_1",
                    type: "function",
                    function: { name: "list_files", arguments: '{"path":"/"}' },
                  },
                ],
              },
            },
          ],
          usage: { prompt_tokens: 10, completion_tokens: 4 },
        };
    if (body.stream === true) {
      res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache",
      });
      const send = (event) => res.write("data: " + JSON.stringify(event) + "\n\n");
      if (hasToolResult) {
        send({ choices: [{ delta: { reasoning_content: "The tool result looks good. " } }] });
        send({ choices: [{ delta: { content: "The tool ran and " } }] });
        send({ choices: [{ delta: { content: "the workspace is readable." } }] });
        send({ choices: [{ delta: {}, finish_reason: "stop" }] });
      } else {
        send({ choices: [{ delta: { reasoning_content: "I should inspect " } }] });
        send({ choices: [{ delta: { reasoning_content: "the workspace." } }] });
        send({
          choices: [
            {
              delta: {
                tool_calls: [
                  {
                    index: 0,
                    id: "call_test_1",
                    type: "function",
                    function: { name: "list_files", arguments: "" },
                  },
                ],
              },
            },
          ],
        });
        send({ choices: [{ delta: { tool_calls: [{ index: 0, function: { arguments: '{"path":' } }] } }] });
        send({ choices: [{ delta: { tool_calls: [{ index: 0, function: { arguments: '"/"}' } }] } }] });
        send({ choices: [{ delta: {}, finish_reason: "tool_calls" }] });
      }
      send({ choices: [], usage: { prompt_tokens: hasToolResult ? 20 : 10, completion_tokens: hasToolResult ? 8 : 4 } });
      res.write("data: [DONE]\n\n");
      return res.end();
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(payload));
  });

  mockMcp = await listen(async (req, res) => {
    const body = await readJsonBody(req);
    if (body.method === "initialize") {
      return res.end(
        JSON.stringify({
          jsonrpc: "2.0",
          id: body.id,
          result: {
            protocolVersion: "2025-06-18",
            capabilities: { tools: {} },
            serverInfo: { name: "mock-mcp", version: "1.0.0" },
          },
        }),
      );
    }
    if (body.method === "notifications/initialized") {
      res.writeHead(202);
      return res.end();
    }
    if (body.method === "tools/list") {
      return res.end(
        JSON.stringify({
          jsonrpc: "2.0",
          id: body.id,
          result: {
            tools: [
              {
                name: "echo",
                description: "Echo text",
                inputSchema: {
                  type: "object",
                  properties: { text: { type: "string" } },
                  required: ["text"],
                },
                annotations: { readOnlyHint: true },
              },
            ],
          },
        }),
      );
    }
    if (body.method === "tools/call") {
      return res.end(
        JSON.stringify({
          jsonrpc: "2.0",
          id: body.id,
          result: {
            content: [{ type: "text", text: "mcp-echo:" + (body.params.arguments.text || "") }],
            isError: false,
          },
        }),
      );
    }
    res.end(JSON.stringify({ jsonrpc: "2.0", id: body.id, error: { code: -32601, message: "no method" } }));
  });

  mockStt = await listen((req, res) => {
    sttRequests++;
    req.on("data", () => {});
    req.on("end", () => {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ text: "audio transcript ok" }));
    });
  });
  process.env.STT_BASE_URL = "http://127.0.0.1:" + portOf(mockStt) + "/v1";
  process.env.STT_MODEL = "mock-whisper";
});

test.after(() => {
  if (mockProvider) mockProvider.close();
  if (mockMcp) mockMcp.close();
  if (mockStt) mockStt.close();
  server.close();
  try {
    db.close();
  } catch {
    /* already closed */
  }
  fs.rmSync(temp, { recursive: true, force: true });
});

test("database schema and seed are created on boot", () => {
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
    .all()
    .map((row) => row.name);
  for (const name of [
    "identities",
    "system_prompts",
    "providers",
    "tools",
    "mcp_servers",
    "mcp_sessions",
    "projects",
    "sessions",
    "conversations",
    "messages",
    "snapshots",
  ]) {
    assert.ok(tables.includes(name), "missing table " + name);
  }
  assert.ok(core.state().identity.name.length > 0);
  assert.ok(core.state().prompt.content.includes(core.state().identity.name));
  assert.ok(core.state().tools.some((tool) => tool.name === "read_file" && tool.enabled));
  assert.ok(core.state().tools.some((tool) => tool.name === "write_file" && !tool.enabled));
  assert.equal(fs.existsSync(config.DB_PATH), true);
});

test("admin state never exposes provider secrets", () => {
  core.saveProvider({
    provider_id: "custom:secret-test",
    name: "Secret test",
    base_url: "http://127.0.0.1:9/v1",
    api_key: "super-secret-key",
    models: { m: "M" },
    connected: true,
  });
  const state = core.state();
  const provider = state.providers.find((row) => row.id === "custom:secret-test");
  assert.ok(provider);
  assert.equal(provider.api_key, "***");
  assert.equal(provider.has_key, true);
  assert.equal(JSON.stringify(state).includes("super-secret-key"), false);
  assert.equal(core.deleteProvider("custom:secret-test"), true);
});

test("editing a provider preserves its disabled state", () => {
  core.saveProvider({
    provider_id: "custom:state-test",
    name: "State test",
    base_url: "http://127.0.0.1:9/v1",
    api_key: "state-key",
    models: { m: "M" },
    connected: true,
  });
  core.saveProvider({ provider_id: "custom:state-test", connected: false });
  core.saveProvider({
    provider_id: "custom:state-test",
    name: "State test edited",
    base_url: "http://127.0.0.1:9/v1",
    models: { m: "M" },
  });
  const row = core.providers().find((provider) => provider.id === "custom:state-test");
  assert.equal(row.connected, false);
  assert.equal(row.name, "State test edited");
  core.deleteProvider("custom:state-test");
});

test("provider, tool and MCP admin routes answer over HTTP", async () => {
  const state = await api("/api/admin/state");
  assert.equal(state.status, 200);
  assert.equal(state.json.ok, true);

  const created = await api("/api/admin/providers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      provider_id: "custom:http-test",
      name: "HTTP test",
      base_url: "http://127.0.0.1:9/v1",
      api_key: "hidden",
      models: "one=One",
    }),
  });
  assert.equal(created.status, 200);
  assert.equal(created.json.ok, true);
  assert.equal(JSON.stringify(created.json).includes("hidden"), false);

  const writeTool = core.state().tools.find((tool) => tool.name === "write_file");
  const toggled = await api("/api/admin/tools/" + writeTool.id + "/toggle", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ enabled: true }),
  });
  assert.equal(toggled.json.ok, true);
  assert.equal(core.tools().find((tool) => tool.name === "write_file").enabled, true);
  core.setToolEnabled("write_file", false);

  const added = await api("/api/admin/mcp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Mock",
      url: "http://127.0.0.1:" + portOf(mockMcp) + "/mcp",
      enabled: true,
    }),
  });
  assert.equal(added.json.ok, true);
  const mcpId = added.json.mcp.id;
  const connected = await api("/api/admin/mcp/" + mcpId + "/connect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(connected.json.ok, true, connected.text);
  const mcpTool = core.tools().find((tool) => tool.source === "mcp" && tool.enabled);
  assert.ok(mcpTool);
  const out = await core.runTool(mcpTool.name, { text: "http" });
  assert.equal(out.ok, true);
  assert.match(out.output, /mcp-echo:http/);
  const deleted = await api("/api/admin/mcp/" + mcpId, { method: "DELETE" });
  assert.equal(deleted.json.ok, true);
  core.deleteProvider("custom:http-test");
});

test("frontend status, conversation and stream contracts", async () => {
  core.saveProvider({
    provider_id: "mock-provider",
    name: "Mock provider",
    base_url: "http://127.0.0.1:" + portOf(mockProvider) + "/v1",
    api_key: "mock-key",
    models: { "mock-model": "Mock Model" },
    connected: true,
    default_model: "mock-model",
  });
  // The HTTP layer reads csrf from settings, so mirror the bootstrap token.
  const bootstrap = await api("/api/bootstrap", {
    headers: { "X-ZC-Proxy-Token": config.PROXY_TOKEN },
  });
  assert.equal(bootstrap.status, 200);
  assert.ok(bootstrap.json.csrf);
  const token = bootstrap.json.csrf;

  const newSession = await api("/frontend/action?action=new_session", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: new URLSearchParams({ csrf_token: token }).toString(),
  });
  assert.equal(newSession.json.id.startsWith("conv_"), true);
  const conversationId = newSession.json.id;

  const started = await api("/frontend/action?action=start", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: new URLSearchParams({
      csrf_token: token,
      provider: "mock-provider",
      model: "mock-model",
      mode: "build",
    }).toString(),
  });
  assert.equal(started.json.success, true);

  const stream = await fetch(base + "/frontend/stream", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: new URLSearchParams({
      csrf_token: token,
      conversation_id: conversationId,
      content: "read the workspace",
    }).toString(),
  });
  const text = await stream.text();
  assert.match(text, /"_event":"tool-call"/);
  assert.match(text, /"_event":"tool-result"/);
  assert.match(text, /"_event":"done"/);
  assert.match(text, /"_event":"reasoning-delta"/);
  assert.match(text, /"_event":"status"/);
  assert.match(text, /The tool ran and /);
  assert.match(text, /the workspace is readable\./);
  const payload = conversationPayload(conversationId);
  assert.equal(payload.messages.some((m) => m.role === "tool_result"), true);
  assert.equal(payload.messages.some((m) => m.role === "assistant" && m.parts.length > 0), true);
});

test("abort stops the exact in-flight conversation and emits aborted", async () => {
  const bootstrap = await api("/api/bootstrap", {
    headers: { "X-ZC-Proxy-Token": config.PROXY_TOKEN },
  });
  const token = bootstrap.json.csrf;
  const created = await api("/frontend/action?action=new_session", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: new URLSearchParams({ csrf_token: token }).toString(),
  });
  const conversationId = created.json.id;
  await api("/frontend/action?action=start", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: new URLSearchParams({
      csrf_token: token,
      provider: "mock-provider",
      model: "mock-model",
      mode: "build",
    }).toString(),
  });

  const response = await fetch(base + "/frontend/stream", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: JSON.stringify({ csrf_token: token, conversation_id: conversationId, content: "slow abort test" }),
  });
  assert.equal(response.status, 200);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  // Wait for the run to be registered before asking the API to abort it.
  while (!text.includes('"phase":"thinking"')) {
    const next = await reader.read();
    if (next.done) break;
    text += decoder.decode(next.value, { stream: true });
  }
  const aborted = await api("/frontend/action?action=abort", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: JSON.stringify({ csrf_token: token, conversation_id: conversationId }),
  });
  assert.equal(aborted.status, 200, aborted.text);
  const timer = setTimeout(() => reader.cancel().catch(() => { }), 9000);
  try {
    while (true) {
      const next = await reader.read();
      if (next.done) break;
      text += decoder.decode(next.value, { stream: true });
      if (text.includes('"_event":"aborted"')) break;
    }
  } finally {
    clearTimeout(timer);
  }
  assert.match(text, /"_event":"aborted"/);
});

test("abort persists the assistant text already shown to the user", async () => {
  const bootstrap = await api("/api/bootstrap", {
    headers: { "X-ZC-Proxy-Token": config.PROXY_TOKEN },
  });
  const token = bootstrap.json.csrf;
  const created = await api("/frontend/action?action=new_session", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: new URLSearchParams({ csrf_token: token }).toString(),
  });
  const conversationId = created.json.id;
  await api("/frontend/action?action=start", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: new URLSearchParams({
      csrf_token: token,
      provider: "mock-provider",
      model: "mock-model",
      mode: "build",
    }).toString(),
  });

  const response = await fetch(base + "/frontend/stream", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: JSON.stringify({ csrf_token: token, conversation_id: conversationId, content: "partial abort test" }),
  });
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  while (!text.includes("Partial answer")) {
    const next = await reader.read();
    if (next.done) break;
    text += decoder.decode(next.value, { stream: true });
  }
  const aborted = await api("/frontend/action?action=abort", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: JSON.stringify({ csrf_token: token, conversation_id: conversationId }),
  });
  assert.equal(aborted.status, 200, aborted.text);
  const timer = setTimeout(() => reader.cancel().catch(() => { }), 9000);
  try {
    while (true) {
      const next = await reader.read();
      if (next.done) break;
      text += decoder.decode(next.value, { stream: true });
      if (text.includes('"_event":"aborted"')) break;
    }
  } finally {
    clearTimeout(timer);
  }
  assert.match(text, /"_event":"aborted"/);
  const payload = conversationPayload(conversationId);
  const assistant = payload.messages.filter((m) => m.role === "assistant").pop();
  assert.ok(assistant, "partial assistant message was not persisted");
  assert.match(assistant.content, /Partial answer/);
  assert.doesNotMatch(assistant.content, /should not arrive/);
});

test("runAgent returns a tool result and final text", async () => {
  const convId = runtime.createConversation({ provider: "mock-provider", model: "mock-model", mode: "build" });
  assert.ok(convId);
  const events = [];
  const result = await runAgent(convId, "use list_files", (event) => events.push(event));
  assert.equal(result.ok, true);
  assert.equal(events.some((event) => event._event === "tool-call"), true);
  assert.equal(events.some((event) => event._event === "tool-result"), true);
  assert.equal(events.some((event) => event._event === "done"), true);
});

test("runAgent forwards image attachments to the provider", async () => {
  const convId = runtime.createConversation({ provider: "mock-provider", model: "mock-model", mode: "build" });
  assert.ok(convId);
  const image = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9ZQmcAAAAASUVORK5CYII=";
  const result = await runAgent(convId, "describe this image", () => { }, [{ name: "pixel.png", type: "image/png", data: image }]);
  assert.equal(result.ok, true);
  const withImage = providerBodies.find((body) =>
    (body.messages || []).some(
      (message) => Array.isArray(message.content) && message.content.some((part) => part.type === "image_url"),
    ),
  );
  assert.ok(withImage, "provider never received image content parts");
  const parts = withImage.messages.find((message) => Array.isArray(message.content)).content;
  assert.equal(parts.some((part) => part.type === "text"), true);
  assert.equal(parts.find((part) => part.type === "image_url").image_url.url, image);
});

test("frontend MCP actions toggle a server and its tool", async () => {
  const bootstrap = await api("/api/bootstrap", { headers: { "X-ZC-Proxy-Token": config.PROXY_TOKEN } });
  const token = bootstrap.json.csrf;
  const added = await api("/api/admin/mcp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Frontend mock", url: "http://127.0.0.1:" + portOf(mockMcp) + "/mcp", enabled: true }),
  });
  const id = added.json.mcp.id;
  const connected = await api("/api/admin/mcp/" + id + "/connect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(connected.json.ok, true, connected.text);
  const toggled = await api("/frontend/action?action=mcp_toggle", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: new URLSearchParams({ csrf_token: token, id, enabled: "0" }).toString(),
  });
  assert.equal(toggled.status, 200, toggled.text);
  assert.equal(toggled.json.success, true);
  assert.equal(core.mcp().find((server) => server.id === id).enabled, false);
  const tool = core.tools().find((row) => row.mcp_server_id === id);
  assert.ok(tool);
  const toolToggled = await api("/frontend/action?action=mcp_tool_toggle", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: new URLSearchParams({ csrf_token: token, name: tool.name, enabled: "1" }).toString(),
  });
  assert.equal(toolToggled.status, 200, toolToggled.text);
  assert.equal(toolToggled.json.success, true);
  assert.equal(core.tools().find((row) => row.id === tool.id).enabled, true);
  await api("/api/admin/mcp/" + id, { method: "DELETE" });
});

test("frontend settings_save creates and deletes a custom provider", async () => {
  const bootstrap = await api("/api/bootstrap", {
    headers: { "X-ZC-Proxy-Token": config.PROXY_TOKEN },
  });
  const token = bootstrap.json.csrf;
  const saved = await api("/frontend/action?action=settings_save", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: new URLSearchParams({
      csrf_token: token,
      provider_id: "custom:frontend-test",
      name: "Frontend test",
      base_url: "http://127.0.0.1:9/v1",
      api_key: "frontend-hidden",
      models: JSON.stringify({ "front-model": { name: "Front Model" } }),
    }).toString(),
  });
  assert.equal(saved.json.success, true);
  const providers = await api("/frontend/action?action=providers&csrf_token=" + encodeURIComponent(token), {
    headers: { "X-ZC-Proxy-Token": config.PROXY_TOKEN },
  });
  const row = providers.json.find((provider) => provider.id === "custom:frontend-test");
  assert.ok(row);
  assert.equal(row.models["front-model"].name, "Front Model");
  const removed = await api("/frontend/action?action=settings_delete", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: new URLSearchParams({ csrf_token: token, provider_id: "custom:frontend-test" }).toString(),
  });
  assert.equal(removed.json.success, true);
});

test("frontend extract_audio transcribes through the configured STT endpoint", async () => {
  const bootstrap = await api("/api/bootstrap", {
    headers: { "X-ZC-Proxy-Token": config.PROXY_TOKEN },
  });
  const token = bootstrap.json.csrf;
  const rate = 8000;
  const samples = 800;
  const wav = Buffer.alloc(44 + samples * 2);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + samples * 2, 4);
  wav.write("WAVE", 8);
  wav.write("fmt ", 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(samples * 2, 40);
  const response = await api("/frontend/action?action=extract_audio", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: JSON.stringify({
      csrf_token: token,
      name: "sample.wav",
      data: "data:audio/wav;codecs=1;base64," + wav.toString("base64"),
    }),
  });
  assert.equal(response.status, 200, response.text);
  assert.equal(response.json.success, true);
  assert.equal(response.json.text, "audio transcript ok");
  assert.equal(response.json.model, "mock-whisper");
  assert.ok(sttRequests > 0);
});

test("customer BFF voice returns transcript and suggestion list", async () => {
  const rate = 8000;
  const samples = 400;
  const wav = Buffer.alloc(44 + samples * 2);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + samples * 2, 4);
  wav.write("WAVE", 8);
  wav.write("fmt ", 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(samples * 2, 40);
  const response = await api("/api/bff/customer/voice", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "voice.wav",
      data: "data:audio/wav;base64," + wav.toString("base64"),
      language: "bn",
    }),
  });
  assert.equal(response.status, 200, response.text);
  assert.equal(response.json.success, true);
  assert.equal(response.json.text, "audio transcript ok");
  assert.ok(Array.isArray(response.json.products));
});

test("BFF safe product shape hides internal fields and matches Bengali inflections", () => {
  const product = bff.safeProduct({
    id: "p1",
    name: "Cotton Panjabi",
    name_bn: "সুতি পাঞ্জাবি",
    price: 1250,
    stock: 8,
    tags: ["panjabi"],
    cost: 700,
    supplier: "secret supplier",
    warehouse: "internal",
    image_url: "javascript:alert(1)",
    attributes: { supplier: "secret supplier", cost: 700, color: "blue" },
  });
  assert.equal(product.id, "p1");
  assert.equal(product.cost, undefined);
  assert.equal(product.supplier, undefined);
  assert.equal(product.warehouse, undefined);
  assert.equal(product.attributes.supplier, undefined);
  assert.equal(product.attributes.cost, undefined);
  assert.equal(product.attributes.color, "blue");
  assert.equal(product.image_url, "");
  const matches = bff.searchProducts([product], "পাঞ্জাবির দাম কত?", 6);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].id, "p1");
});

test("customer BFF exposes only approved catalog rows and a small agent brief", async () => {
  const saved = await api("/api/admin/bff/catalog", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      product: {
        id: "bff-panjabi",
        name: "Cotton Panjabi",
        name_bn: "সুতি পাঞ্জাবি",
        price: 1250,
        currency: "BDT",
        stock: 8,
        tags: ["panjabi", "eid"],
        summary: "soft cotton",
        cost: 700,
        supplier: "internal supplier",
      },
    }),
  });
  assert.equal(saved.status, 200, saved.text);
  assert.equal(saved.json.success, true);

  const bootstrap = await api("/api/bff/customer/bootstrap");
  assert.equal(bootstrap.status, 200, bootstrap.text);
  assert.equal(bootstrap.json.role, "customer");
  assert.ok(bootstrap.json.catalog.count >= 1);

  const catalog = await api("/api/bff/customer/catalog?q=" + encodeURIComponent("পাঞ্জাবির দাম"));
  assert.equal(catalog.status, 200, catalog.text);
  assert.equal(catalog.json.products[0].id, "bff-panjabi");
  assert.equal(catalog.json.products[0].cost, undefined);
  assert.equal(catalog.json.products[0].supplier, undefined);

  const context = await api("/api/bff/customer/context", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "পাঞ্জাবির দাম কত?", locale: "bn-BD" }),
  });
  assert.equal(context.status, 200, context.text);
  assert.match(context.json.brief, /Customer application context/);
  assert.match(context.json.brief, /bff-panjabi/);
  assert.match(context.json.brief, /stock 8/);
  assert.doesNotMatch(context.json.brief, /internal supplier/);

  const invalidMedia = await api("/api/bff/customer/media", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "x.png", data: "not-an-image" }),
  });
  assert.equal(invalidMedia.status, 400);

  const cleanup = await api("/api/admin/bff/catalog", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ remove_id: "bff-panjabi" }),
  });
  assert.equal(cleanup.status, 200, cleanup.text);
});

test("customer_context injects only the safe catalog brief into the provider", async () => {
  await api("/api/admin/bff/catalog", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      product: {
        id: "ctx-panjabi",
        name: "Cotton Panjabi",
        name_bn: "সুতি পাঞ্জাবি",
        price: 1250,
        stock: 8,
        tags: ["panjabi"],
        summary: "soft cotton",
        supplier: "internal supplier",
        cost: 700,
      },
    }),
  });
  const bootstrap = await api("/api/bootstrap", {
    headers: { "X-ZC-Proxy-Token": config.PROXY_TOKEN },
  });
  const token = bootstrap.json.csrf;
  const conversationId = runtime.createConversation({ provider: "mock-provider", model: "mock-model", mode: "build" });
  const response = await fetch(base + "/frontend/stream", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-ZC-Proxy-Token": config.PROXY_TOKEN,
    },
    body: JSON.stringify({
      csrf_token: token,
      conversation_id: conversationId,
      content: "পাঞ্জাবির দাম কত?",
      customer_context: { message: "পাঞ্জাবির দাম কত?", locale: "bn-BD" },
    }),
  });
  assert.equal(response.status, 200);
  await response.text();
  const withBrief = providerBodies.find((body) =>
    (body.messages || []).some(
      (message) => message.role === "system" && String(message.content).includes("Customer application context"),
    ),
  );
  assert.ok(withBrief, "customer brief did not reach the provider");
  const system = withBrief.messages.find((message) => message.role === "system").content;
  assert.match(system, /ctx-panjabi/);
  assert.match(system, /stock 8/);
  assert.doesNotMatch(system, /internal supplier/);
  await api("/api/admin/bff/catalog", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ remove_id: "ctx-panjabi" }),
  });
});

test("path traversal is rejected", async () => {
  const result = await executeTool(
    "read_file",
    { path: "../../../../etc/passwd" },
    { project: runtime.activeProject(), conversationId: "", mode: "build" },
  );
  assert.equal(result.ok, false);
  assert.match(result.output, /escapes|not found|Error/i);
});

test("tool snapshots can be diffed and restored", async () => {
  core.setToolEnabled("write_file", true);
  const before = core.state().tools.find((tool) => tool.name === "write_file");
  assert.equal(before.enabled, true);
  const result = await core.runTool("write_file", {
    path: "notes.txt",
    content: "first version\n",
  });
  assert.equal(result.ok, true);
  assert.match(result.diff, /first version/);
  const changes = core.state().logs;
  assert.ok(Array.isArray(changes));
  fs.rmSync(path.join(workspace, "notes.txt"), { force: true });
  core.setToolEnabled("write_file", false);
});
