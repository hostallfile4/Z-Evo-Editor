# UI Gap Analysis — Z-Evo Editor

Date: 2026-12-01
Scope: what the backend sends, what the frontend receives, what the approved
UI design (v4) wants. Backend code is not changed in this pass. Features the
backend already provides are wired into the new design; features it does not
provide stay in the UI as clearly marked demos and are listed here.

## Architecture (as found)

- `server/server.js` — Node backend. Routes: `/health`, `/api/bootstrap`,
  `/api/identity`, `/admin`, `/api/admin/*`, `/api/bff/*`,
  `/frontend/action`, `/frontend/stream`, `/v1/models`,
  `/v1/chat/completions`.
- `app/index.php` — PHP bridge. Serves the frontend snapshot and proxies
  `?ai_php_api=<action>` calls to the Node backend.
- `app/index.live.php` — the web client (HTML + CSS + JS, single file).
  It talks to the bridge through `api(action, data, callback)`.
- `server/admin.html` + `server/admin.js` — separate admin surface.
- `server/bff.js` — customer BFF helpers (catalog filtering for the agent).

Frontend actions already implemented by the backend:
`start`, `abort`, `conversations`, `switch_conversation`,
`delete_conversation`, `rename_conversation`, `new_session`, `clear`,
`compact`, `undo`, `redo`, `regenerate`, `fork`, `restore`, `set_mode`,
`shell`, `providers`, `settings_load`, `settings_save`, `settings_delete`,
`test_connection`, `favorite_model`, `unfavorite_model`, `status`,
`changes`, `diff`, `read_file`, `extract_document`, `extract_image`,
`project_info`, `projects_list`, `projects_create`, `projects_delete`,
`projects_close`, `projects_wordpress`, `mcp_list`, `mcp_save`,
`mcp_delete`, `mcp_toggle`, `mcp_connect`, `mcp_tool_toggle`,
`toggle_permission`, `force_unlock`.

## Design v4 wants vs. what exists

| UI element (v4) | Backend / frontend today | Verdict |
| --- | --- | --- |
| Minimal left sidebar: New Task, Projects, Search, Recent conversations | `new_session`, projects actions + project modal, command palette (Ctrl+K), conversations list in sidebar | Exists — restyle only |
| Sidebar "Discussion" item | No discussion/thread feature anywhere | Demo only |
| Small logo beside Settings (sidebar bottom) | Settings button exists in sidebar footer; logo assets exist in `app/assets` | Exists — add logo |
| Thinking panel separate from the answer | Reasoning parts already render as separate blocks (`reasoning-delta` stream events) | Exists — restyle only |
| Thinking meta: intent, confidence, reasoning budget | This backend does not send intent/budget metadata (the Colab gateway does; this Node server does not) | Demo only — needs backend metadata |
| "What changed" summary + checks list | Assistant messages render Markdown; no structured summary/checks payload | Demo content shape — needs structured result payload |
| Edited-files card with Undo / Review | `changes` + `diff` actions, modified-files extraction, `undo` action | Exists — restyle + wire Review to file panel |
| Right file-view panel (toggle, hidden by default) | Right sidebar exists but is always visible; file tree (`ocFt`) and file viewer (`ocFv`) exist as overlays | Exists — change to toggle panel |
| Diff Unified / Split switch | Diff rendering exists (unified/split) | Exists — restyle only |
| Settings full-screen (homepage hidden) | Settings is a modal today; content stays visible behind it | Frontend change only |
| Settings nav: General / Gateway / System | Settings modal contains providers only | Frontend change only (nav shell) |
| Settings → Providers | `providers`, `settings_save/delete`, `test_connection` | Exists — move into nav |
| Settings → Models with enable toggles | Models come from `providers`; `favorite_model` / `unfavorite_model` exist | Exists — toggles map to favorites |
| Settings → System prompts | No system-prompt management in this backend | Demo only |
| Settings → Skills | No skills system in this backend (MCP exists, different concept) | Demo only |
| Settings → Memory | No memory management UI/API in this backend | Demo only |
| Settings → Server | `status` action exists; no server config API | Partial — status display only |
| Settings → Appearance | Theme toggle (light/dark) exists | Exists — wire into nav |
| Settings → Notifications | Sound/notify toggles exist (`/sound`, `/notify`) | Exists — wire into nav |
| Settings → Shortcuts | Keybindings + help modal exist | Exists — wire into nav |
| Settings → Experimental / About | `/api/identity` exists on Node; frontend does not call it | Partial — About can read identity via bridge later |
| Status bar: project, Local, git branch, context % | Project info + context usage exist; no git branch data | Branch is demo only |
| Composer: attach, approval mode, model select, voice, send | Attachments, permission modal, model dropdown, voice (`/api/bff/customer/voice`) exist | Exists — restyle only |

## Gap list (UI wants, backend does not give yet)

1. **Intent / reasoning-budget metadata** on chat responses, so the thinking
   panel can show intent, confidence and budget like the gateway does.
2. **Structured result payload** (summary bullets, checks, next step) instead
   of free-form Markdown only, so "What changed" / "Checks" cards are data,
   not parsed text.
3. **Discussion** feature (threads/discussions separate from sessions).
4. **System prompts management** API + storage (list, activate, deactivate).
5. **Skills system** API (list, toggle, sync) — MCP is not a substitute.
6. **Memory management** API (view/edit stored memory).
7. **Server settings** API (read/write server config from the client).
8. **Git branch** for the status bar (current branch of the workspace).
9. **Identity in frontend** — expose `/api/identity` through the PHP bridge
   for the About section.

## Language rule

New code is English-only. Existing Bengali strings are functional,
customer-facing content, not code comments, and are left untouched in this
pass (backend is not modified):

- `app/index.live.php` — product-suggestion heading for the customer BFF flow.
- `server/server.js` — default identity tagline (env-overridable).
- `server/bff.js` — comment explaining Bengali inflection handling.
- `data/catalog.json` — `name_bn` product names (runtime data, gitignored).

Recommendation for a later pass: move customer-facing strings into a locale
file so code stays English while output stays Bengali.

## Push notes

- `.env` and runtime data (`data/`, `*.sqlite`, `*.log`) are gitignored and
  never committed. `.env.example` (keys only, no values) is committed.
- The GitHub connector pushes UTF-8 text snapshots. The two PNG icons in
  `app/assets/` are binary and cannot ride that route; they stay local until
  uploaded through the GitHub web UI or a normal git push.
