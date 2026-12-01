# Redesign Plan — Z-Evo Editor web client to v4 design

Date: 2026-12-02
Requested by: Sahon (Developer Zone / Zombie Coder)
Status: steps 1-6 implemented and verified 2026-12-02 (27/27 checks PASS with stubbed bridge, screenshots in docs/canvas/v4-*.png). Step 7 (push) in progress.

## Goal

Bring `app/index.live.php` to the approved v4 design (content + settings),
pixel-faithful on desktop and mobile, **without breaking the existing
event/socket pipe**: every element ID, class hook, global variable and
`api()` action that the current JavaScript uses must keep working exactly
as before. Existing features are already ~70–80% of what the design needs;
the work is structure + design system + responsive behaviour, not new
backend features.

## Invariants (must not break)

- All 209 HTML element IDs and the 195 `getElementById` references.
- All 76 `querySelector` patterns and 170 event listeners.
- All 43 `api()` actions (start, conversations, providers, changes, diff,
  read_file, mcp_*, settings_*, favorite_model, …) — same names, same
  payloads, same callbacks.
- Globals the design layer may use only through the `window.ZC` bridge
  (api, loadP, toggleFavModel, getProviders, getFavs).
- Backend (`server/server.js`, `server/bff.js`, `app/index.php`) untouched.
- No Bengali in new code; concise, specific section comments only.

## Design spec (from v4 mockups, content4.html / admin4.html)

Tokens: bg #ffffff, sidebar #fbfbfb, line #e7e7e7, text #171717 / #525252 /
#a3a3a3, blue #2563eb, green #16a34a, red #dc2626. Font: system sans, base
13px. Mono: ui-monospace stack, 11–11.5px for code/diff.

Layout metrics:
- Left sidebar 248px, padding 14px 12px, wordmark at top (36px tall),
  nav rows 13px with 15px icons, "Recent conversations" section,
  footer row: small logo + Settings + gear.
- Main header 46px, stream padding 22px 26px.
- Thinking panel: 1px line border, radius 10px, #fafafa bg, header 12px
  semibold with meta right-aligned, mono steps 11px/1.85.
- Cards (file, edited-files): radius 10px, icon tile 32px radius 7px,
  title 12.5px semibold, meta 10.5px, Undo text button + Review button
  84×28px radius 7px.
- Composer: radius 12px, input padding 13px 15px min-height 50px,
  toolbar buttons 29px, send 32px green radius 8px.
- Status bar 32px, 11px text, context bar 110×4px.
- File-view panel 432px (toggle-opened only), header 46px, file rows
  mono 11.5px with +/− counts, diff Unified/Split segmented control,
  diff lines mono 11px/1.75, add #e9f9ef, del #fdecec, hunk #f5f5f5.
- Settings: full-screen replacement (homepage display:none), nav 262px
  grouped General/Gateway/System, logo + product name at nav top,
  model rows with pill toggles in one right-hand column.

Responsive:
- ≥1101px: sidebar fixed, file panel toggle-opened beside stream.
- 641–1100px: sidebar collapsible, file panel overlays.
- ≤640px: sidebar drawer, file panel full-width overlay, composer and
  status bar stack without overlap, no horizontal scroll.

## Element mapping (design → existing hook)

| Design element | Existing hook | Action |
|---|---|---|
| Wordmark top of sidebar | new node in `.ocSb` | Add (favicon.svg + styled text; PNG wordmark cannot ride snapshot push) |
| New Task nav row | `#ocNewBtn` | Restyle existing button as nav row |
| Projects nav row | project selector (`#ocProjSel`, `#ocProjMod`) | Restyle; keep modal flow |
| Discussion nav row | demo item (already added) | Keep, marked DEMO (backend gap) |
| Search | `#ocSearch` input | Restyle |
| Recent conversations | `#ocSL` session list | Restyle rows |
| Settings footer + logo | `.ocSbF`, `#ocSetBtnF`, `.zcSbLogo` | Keep, restyle to spec |
| Header (title, model, mode, icons) | `.ocHd`, `#ocMode`, `#ocModelSel` | Restyle to 46px spec |
| Thinking panel | `.ocReason` / `.ocReasonB` | Restyle to spec |
| What changed / Checks cards | — (backend gap #2) | Demo only, clearly marked |
| File card | message file badges (`.ocFilesB`) | Restyle |
| Edited-files card | `_modifiedFiles` + `changes`/`diff` actions | Restyle existing rendering; Undo/Review map to `undo` action + panel open |
| File-view panel | `.ocRsb`, `#ocTogRsb`, `#ocModFiles`, `#ocDiff` | Restyle to 432px spec; diff Unified/Split already exists (`_diffMode`) |
| Composer | `.ocComp`, `#ocIn`, chips row | Restyle to spec; chips keep working |
| Status bar | `.ocSt`, `#ocStat*` | Restyle to 32px spec |
| Settings shell + nav | `#ocSetMod` + `.zcSet*` layer | Keep structure, align metrics to spec |
| Models toggles | `favorite_model` via `window.ZC` | Keep |
| Permission / Question modals | `#ocPermMod`, `#ocQMod` | Restyle only; flows untouched |

## Steps

1. **Design system CSS** — replace the previous layer's CSS with the full
   v4 token/layout system (light + dark), keeping every selector the JS
   needs. Verify: screenshots desktop 1440 + mobile 390.
2. **Sidebar + header markup alignment** — wordmark node, nav row order,
   header metrics. Verify: screenshots + click checks (New Session,
   project modal, search filter).
3. **Stream components** — thinking panel, file badges, edited-files
   rendering, tool blocks. Verify with stubbed bridge: send message,
   streamed reply, tool call render, permission modal, question modal.
4. **File-view panel** — 432px spec, file rows, diff modes. Verify:
   toggle open/close, diff Unified/Split switch, mobile overlay.
5. **Settings alignment** — nav metrics, model rows, demo sections.
   Verify: open/close, section switching, model toggle click.
6. **Responsive pass** — 1100/900/640 breakpoints, no overlap, no
   horizontal scroll. Verify: screenshots at 1440 / 1024 / 768 / 390.
7. **Final verification + push** — full checklist below, commit, push,
   report with screenshots.

## Verification checklist (PASS/FAIL, recorded per step)

- [x] App loads with zero page errors (stubbed bridge)
- [x] New Session click creates/selects a session
- [x] Send message → reply renders in stream
- [x] Thinking/reasoning block renders separately from answer
- [x] Tool call block renders; permission modal opens and resolves
- [x] Question modal opens and resolves
- [x] File panel toggles; modified-files list and diff render; Unified/Split switch works
- [x] Settings opens full-screen (homepage hidden), sections switch, models toggle flips, close restores app
- [x] Theme toggle (light/dark) keeps layout intact
- [x] Desktop 1440 screenshot matches spec metrics
- [x] Mobile 390 screenshot: no overlap, no horizontal scroll, drawer works
- [x] `node --check` on extracted JS passes; no Bengali in new code


## Verification record (2026-12-02)

Headless Chromium, bridge stubbed per `ai_php_api` action, SSE stream stubbed.
27/27 PASS: zero page errors, wordmark/nav/labels present, session render,
thinking panel, tool block, new_session+start, streamed reasoning+answer,
file panel open/close, changes list, diff modal + Split toggle, settings
full-screen (homepage hidden), models rows + toggle -> favorite_model,
back-to-app restore, theme toggle, mobile 390 no horizontal scroll +
drawer. One layer bug found and fixed during verification: models section
never rendered because the app's loadP wrapper drops callbacks; the layer
now renders immediately and re-renders on callback.

Honest scope notes: the header keeps the app's functional controls
(project/mode/model) restyled to spec; the diff opens in the existing
modal (file panel shows modified-files + context cards); What changed /
Checks cards come from assistant markdown, not a structured backend
payload (gap #2); Discussion remains a marked demo (gap #3).


## Fresh rewrite (2026-12-02, supersedes the design-layer approach)

Sahon rejected the design-system layer as makeup on the old client and
ordered a fresh write from his screenshots, logic kept. Done:
`app/index.live.php` rewritten from scratch (1,485 lines; previous client
kept as `app/index.legacy.php`). Same backend contract: XHR bridge
actions, SSE stream events, permission/question flows, favorites,
changes/diff, projects via URL param. Verified headless with stubbed
bridge: 33/33 PASS (sessions, streaming reasoning+answer+tools,
permission modal, question card, file panel + diff Unified/Split,
settings full-screen + models toggle, theme, mobile 390 drawer).
Screenshots: docs/canvas/fresh-*.png. Remaining honest gaps: branch
name not provided by backend; What changed/Checks come from assistant
markdown; Discussion + prompts/skills/memory sections are marked demos;
wordmark uses favicon.svg + text (PNG wordmark cannot ride snapshot push).
