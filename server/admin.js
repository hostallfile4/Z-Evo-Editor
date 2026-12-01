"use strict";

// =============================================================================
// admin.js
// -----------------------------------------------------------------------------
// Zombie Coder admin surface: one served HTML page, one browser script, and
// the /api/admin routes that read and write the same SQLite tables the agent
// uses at runtime. The layout follows a compact dark control-plane design.
// =============================================================================

function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function pageHtml() {
  return String.raw`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Zombie Coder · Admin</title>
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">
<meta name="theme-color" content="#0b0f1a">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{--bg:#171a1d;--side:#101315;--top:#101315;--panel:#1b1f22;--panel2:#15191c;--line:#2a2f33;--muted:#78838b;--text:#dce2e5;--white:#f4f7f8;--green:#20c96b;--green2:#123b25;--green3:#17492c;--red:#ef6464;--amber:#e8b455;--blue:#73a9ff;--radius:8px}
*{box-sizing:border-box}
html,body{height:100%;margin:0}
body{background:var(--bg);color:var(--text);font:12px/1.5 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;overflow:hidden}
button,input,select,textarea{font:inherit}
button{cursor:pointer}
a{color:var(--green);text-decoration:none}
button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:1px solid var(--green);outline-offset:2px}
.app{height:100%;display:flex;flex-direction:column}
.topbar{height:46px;flex:0 0 46px;background:var(--top);border-bottom:1px solid #22272a;display:flex;align-items:center;justify-content:space-between;padding:0 16px;gap:12px}
.brand{display:flex;align-items:center;gap:8px;color:var(--white);font-weight:700;font-size:12px;white-space:nowrap}
.logo{width:21px;height:21px;border-radius:5px;background:var(--green);color:#072411;display:grid;place-items:center;font-size:12px;font-weight:800}
.brand-label span{font-weight:400;color:#7b878e}
.top-actions{display:flex;align-items:center;gap:8px}
.top-pill{border:1px solid #17472d;background:#0c2115;color:#65e69a;padding:5px 9px;border-radius:6px;font-size:10px;white-space:nowrap;display:inline-flex;align-items:center;gap:5px}
.top-pill.muted{border-color:#343b40;background:#1b2023;color:#9aa6ad}
.top-pill.err{border-color:#5b3434;background:#2b191a;color:#ff9b9b}
.top-icon{width:27px;height:27px;border:1px solid #2a3034;background:#191d20;border-radius:6px;color:#b5bec3;display:grid;place-items:center;padding:0}
.top-icon:hover{background:#202528;color:#f4f7f8}
.dot{width:5px;height:5px;background:currentColor;border-radius:50%;display:inline-block;flex:none}
.shell{display:flex;min-height:0;flex:1}
.sidebar{width:224px;flex:0 0 224px;background:var(--side);border-right:1px solid #282d31;display:flex;flex-direction:column;overflow:auto}
.side-inner{padding:12px 9px 14px;flex:1}
.nav-group{margin-bottom:16px}
.group-label{font-size:9px;letter-spacing:.12em;color:#626d74;text-transform:uppercase;padding:0 9px 7px;font-weight:700}
.nav{width:100%;min-height:30px;display:flex;align-items:center;gap:9px;padding:0 9px;border:1px solid transparent;border-radius:5px;color:#a3adb3;background:transparent;text-align:left;margin:1px 0;font-size:11px}
.nav svg{width:13px;height:13px;stroke:currentColor;fill:none;stroke-width:1.8;flex:none}
.nav:hover{background:#1a2023;color:#f4f7f8}
.nav.active{background:#102b1c;border-color:#153c27;color:#31d978;font-weight:600}
.nav .new{margin-left:auto;font-size:8px;color:#56e88b;background:#12371f;border-radius:4px;padding:2px 5px}
.side-foot{border-top:1px solid #262b2e;padding:11px 13px;color:#5f6b72;font-size:9px;line-height:1.7}
.side-foot span{color:#48545b}
.main{flex:1;min-width:0;overflow:auto;padding:16px 17px 30px}
.view{display:none;max-width:1600px;margin:0 auto}
.view.active{display:block}
.page-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;margin:0 0 15px}
.page-title{font-size:17px;line-height:1.3;font-weight:700;color:var(--white);letter-spacing:-.025em;margin:0 0 4px}
.sub{color:#89949b;font-size:10px;line-height:1.55;margin:0}
.page-actions{display:flex;align-items:center;justify-content:flex-end;gap:7px;flex-wrap:wrap}
.btn{border:1px solid #30373b;background:#202528;color:#d6dfe3;padding:7px 10px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-size:10px;font-weight:600;white-space:nowrap}
.btn:hover{background:#2a3034;border-color:#485158}
.btn.green{background:var(--green);border-color:var(--green);color:#062411}
.btn.green:hover{background:#39dc7f}
.btn.softgreen{background:#10291a;border-color:#1d4d2d;color:#5fe68f}
.btn.softgreen:hover{background:#163a24}
.btn.danger{background:#2a1718;border-color:#613334;color:#ff9696}
.btn.danger:hover{background:#351c1d}
.btn.small{padding:5px 7px;font-size:9px}
.btn:disabled{opacity:.4;cursor:not-allowed}
.grid{display:grid;gap:10px}
.stats{grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:12px;align-items:stretch}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);min-width:0}
.stat{padding:13px 14px;min-height:104px;display:flex;flex-direction:column}
.stat-label{color:#89949b;font-size:10px;display:flex;justify-content:space-between;gap:8px}
.stat-ico{color:var(--green)}
.stat-value{font-size:23px;font-weight:700;letter-spacing:-.04em;color:#f3f6f7;margin-top:8px}
.stat-note{font-size:9px;color:#68747b;margin-top:auto;padding-top:6px}
.dashboard-grid{grid-template-columns:minmax(0,1.2fr) minmax(260px,.8fr);align-items:stretch}
.dashboard-grid>.panel{height:100%}
.panel-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 13px;border-bottom:1px solid var(--line)}
.panel-title{font-size:11px;font-weight:700;color:#e9eef0}
.panel-desc{font-size:9px;color:#7c878e;margin-top:4px}
.panel-body{padding:12px 13px}
.kv{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:8px 0;border-bottom:1px solid #272c30}
.kv:last-child{border:0}
.kv .k{color:#7f8a91;font-size:10px;flex:none}
.kv .v{color:#dce2e5;font-size:10px;text-align:right;overflow-wrap:anywhere;min-width:0}
.mono{font-family:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace}
.code{font-family:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;background:#14181b;border:1px solid var(--line);border-radius:6px;padding:10px;overflow:auto;max-height:280px;white-space:pre-wrap;overflow-wrap:anywhere;margin:0}
.tag{display:inline-flex;align-items:center;gap:5px;border:1px solid #343b3f;background:#202528;color:#aeb9bf;padding:3px 6px;border-radius:4px;font-size:9px;white-space:nowrap}
.tag.green{color:#62e895;border-color:#215634;background:#10281a}
.tag.red{color:#ff9b9b;border-color:#5b3434;background:#2b191a}
.tag.amber{color:#efc674;border-color:#5d4b2a;background:#292213}
.tag.blue{color:#9cc2ff;border-color:#2d456e;background:#152035}
.quick-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.quick{border:1px solid #30373b;background:#1d2225;border-radius:6px;padding:11px;text-align:left;color:#e3e9ec;min-height:76px;display:block}
.quick:hover{border-color:#3b7450;background:#202923}
.quick-icon{width:22px;height:22px;display:grid;place-items:center;border-radius:6px;background:#173a25;color:#42df7d;margin-bottom:7px;font-size:11px}
.quick-icon svg{width:13px;height:13px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.quick strong{display:block;font-size:10px;color:#e3e9ec}
.quick span{display:block;color:#818d94;font-size:9px;margin-top:4px;line-height:1.4}
.toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin-bottom:10px}
.search{min-width:180px;max-width:320px;flex:1;position:relative}
.search input{width:100%;height:29px;border:1px solid #30373b;background:#15191c;border-radius:6px;padding:0 10px 0 29px;color:#e4e9eb;outline:none;font-size:10px}
.search:before{content:'⌕';position:absolute;left:10px;top:5px;color:#849097;font-size:16px}
.select,.field{height:30px;border:1px solid #30373b;background:#15191c;color:#dce2e5;border-radius:6px;padding:0 9px;font-size:10px;min-width:0;width:100%}
.field{height:auto;padding:9px 10px;line-height:1.55}
textarea.field{resize:vertical;min-height:90px}
.field-help{font-size:9px;line-height:1.45;color:#7f8b90;margin-top:2px}
.field[readonly]{opacity:.62}
.mcp-tool-list{display:flex;flex-direction:column;gap:3px;max-height:132px;overflow:auto;margin-top:5px;min-width:140px}
.mcp-tool{display:flex;align-items:center;gap:6px;font-size:9px;color:#bfc9cd;padding:2px 5px;border-radius:4px;cursor:pointer}
.mcp-tool:hover{background:#242b2f}
.mcp-tool input{width:12px;height:12px;margin:0;accent-color:#54b57b}
.mcp-tool span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
*{scrollbar-width:thin;scrollbar-color:#3b464c #14181b}*::-webkit-scrollbar{width:10px;height:10px}*::-webkit-scrollbar-track{background:#14181b}*::-webkit-scrollbar-thumb{background:#3b464c;border-radius:5px;border:2px solid #14181b}*::-webkit-scrollbar-thumb:hover{background:#4a575e}
.table-wrap{overflow:auto;border:1px solid #2b3034;border-radius:7px;background:#1a1e21}
.table-wrap.flush{border:0;border-radius:0}
table{border-collapse:collapse;width:100%;min-width:680px}
th{height:31px;background:#202528;color:#7f8c93;font-size:8px;letter-spacing:.07em;text-transform:uppercase;font-weight:600;text-align:left;padding:0 11px;border-bottom:1px solid #30363a;white-space:nowrap}
td{padding:10px 11px;border-bottom:1px solid #2a2f33;color:#cbd4d9;font-size:10px;vertical-align:middle}
tbody tr:last-child td{border-bottom:0}
tbody tr:hover{background:#ffffff04}
.item-name{color:#edf1f3;font-weight:600;font-size:10px}
.item-sub{color:#78858c;font-size:9px;margin-top:4px;overflow-wrap:anywhere}
.row-actions{display:flex;gap:5px;align-items:center;justify-content:flex-end;flex-wrap:wrap}
.row-actions .btn{min-width:52px}
.empty{text-align:center;padding:34px 15px;color:#77838a}
.empty-icon{width:30px;height:30px;border-radius:8px;border:1px solid #30383d;color:#647178;display:grid;place-items:center;margin:0 auto 10px;font-size:14px}
.empty strong{display:block;color:#cbd4d8;font-size:11px;margin-bottom:5px}
.empty p{margin:0 0 12px;font-size:9px}
.notice{padding:10px 12px;border:1px solid #53452b;background:#262115;border-radius:7px;color:#d6c18f;font-size:10px;line-height:1.5;margin-bottom:12px}
.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.form-row{min-width:0}
.form-row label{display:block;color:#8b979d;font-size:9px;margin-bottom:6px;font-weight:600}
.form-row.full{grid-column:1/-1}
.form-row textarea{resize:vertical;min-height:90px}
.hint{color:#78838b;font-size:9px;line-height:1.55;margin:10px 0 0}
.inline-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.split-wide{display:grid;grid-template-columns:minmax(300px,.9fr) minmax(0,1.4fr);gap:11px;align-items:start}
.split{display:grid;grid-template-columns:minmax(260px,340px) minmax(0,1fr);gap:11px;align-items:start}
.list{display:flex;flex-direction:column;gap:6px;max-height:520px;overflow:auto}
.item{border:1px solid var(--line);background:var(--panel2);border-radius:7px;padding:8px 9px;cursor:pointer}
.item:hover{border-color:#3a6249}
.item.active{border-color:#2b7a49;background:#10251a}
.item .item-sub{font-size:9px}
.details{margin-top:12px;border-top:1px solid #272c30;padding-top:10px}
.details summary{cursor:pointer;color:#8b979d;font-size:10px;margin-bottom:8px}
.segmented{display:inline-flex;gap:4px;background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:3px;margin-bottom:12px}
.seg{border:0;background:transparent;color:var(--muted);padding:7px 12px;border-radius:6px;font-size:10px;font-weight:600;display:flex;gap:7px;align-items:center}
.seg span{font-family:"JetBrains Mono",monospace;font-size:8px;color:#5f6b72;background:#101416;padding:1px 4px;border-radius:3px}
.seg.active{background:#10281a;color:#62e895;box-shadow:inset 0 0 0 1px #215634}
.seg.active span{color:#62e895;background:#0b1f14}
.context-editor{min-height:360px;font-family:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.65;background:#14181b}
.context-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap}
.chat{max-height:560px;overflow:auto;display:flex;flex-direction:column;gap:8px;padding:2px}
.chat-msg{border:1px solid var(--line);border-radius:7px;padding:8px 10px;background:var(--panel2);white-space:pre-wrap;font-size:11px;line-height:1.55;overflow-wrap:anywhere}
.chat-msg.user{border-color:#245b39;background:#12301f}
.chat-msg .role{font-size:8px;color:#7f8c93;text-transform:uppercase;letter-spacing:.08em;margin-bottom:4px}
.session-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px}
.modal-backdrop{position:fixed;inset:0;background:#000a;z-index:100;display:none;align-items:center;justify-content:center;padding:18px}
.modal-backdrop.open{display:flex}
.modal{width:min(460px,100%);max-height:90vh;overflow:auto;background:#1b2023;border:1px solid #3a4247;border-radius:10px;box-shadow:0 24px 80px #0009}.modal.wide{width:min(760px,100%)}
.modal-head{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:1px solid #30363a}
.modal-title{font-weight:700;font-size:13px;color:var(--white)}
.modal-body{padding:16px}
.modal-foot{display:flex;justify-content:flex-end;gap:7px;padding:12px 16px;border-top:1px solid #30363a}
.toast{position:fixed;right:18px;bottom:18px;z-index:120;background:#10281a;border:1px solid #24613a;color:#80f0a7;padding:10px 14px;border-radius:7px;box-shadow:0 10px 30px #0007;display:none;font-size:11px;max-width:360px}
.toast.show{display:block}
.toast.err{background:#2b191a;border-color:#613334;color:#ff9b9b}
.muted{color:var(--muted)}
.err{color:var(--red)}
.hide-small{display:inline-flex}
.mobile-menu{display:none}
@media(max-width:1050px){.sidebar{width:195px;flex-basis:195px}.stats{grid-template-columns:repeat(2,minmax(0,1fr))}.dashboard-grid{grid-template-columns:1fr}.split-wide{grid-template-columns:1fr}.top-actions .top-pill.hide-small{display:none}}
@media(max-width:760px){body{overflow:hidden}.topbar{padding:0 10px}.mobile-menu{display:grid}.brand-label{font-size:11px}.sidebar{position:fixed;z-index:50;top:46px;bottom:0;left:0;width:230px;transform:translateX(-100%);transition:transform .18s;box-shadow:15px 0 45px #0007}.sidebar.open{transform:translateX(0)}.main{padding:13px 10px 22px}.page-head{flex-direction:column}.page-actions{justify-content:flex-start}.stats{gap:7px}.stat{padding:11px;min-height:88px}.stat-value{font-size:19px}.form-grid{grid-template-columns:1fr}.form-row.full{grid-column:auto}.split{grid-template-columns:1fr}.hide-small{display:none}.seg span{display:none}}
#providerTable table{min-width:860px}#providerTable td:nth-child(3) .item-sub{white-space:nowrap}#mcpTable table{min-width:1040px}#providerTable .row-actions,#mcpTable .row-actions{flex-wrap:nowrap}
@media(min-width:761px){#providerTable td:nth-child(1){min-width:200px}#providerTable td:nth-child(1) .item-name,#providerTable td:nth-child(1) .item-sub{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:210px}}
@media(max-width:760px){
 #providerTable>.table-wrap,#mcpTable>.table-wrap{overflow:visible;border:0;background:transparent}
 #providerTable table,#mcpTable table{min-width:0}
 #providerTable thead,#mcpTable thead{display:none}
 #providerTable tbody tr,#mcpTable tbody tr{display:block;border:1px solid #2b3034;border-radius:8px;background:#1a1e21;padding:11px 12px;margin-bottom:8px}
 #providerTable tbody tr:hover,#mcpTable tbody tr:hover{background:#1a1e21}
 #providerTable tbody td,#mcpTable tbody td{display:block;border:0;padding:3px 0;min-width:0}
 #providerTable tbody td:before,#mcpTable tbody td:before{content:attr(data-label);display:block;font-size:8px;letter-spacing:.07em;text-transform:uppercase;color:#6f7c83;font-weight:600;margin-bottom:3px}
 #providerTable tbody td:first-child:before,#mcpTable tbody td:first-child:before{display:none}
 #providerTable tbody td:first-child,#mcpTable tbody td:first-child{padding-bottom:7px;margin-bottom:4px;border-bottom:1px solid #2b3034}
 #providerTable tbody td:last-child,#mcpTable tbody td:last-child{padding-top:8px;margin-top:4px;border-top:1px solid #2b3034}
 #providerTable .row-actions,#mcpTable .row-actions{justify-content:flex-start;flex-wrap:wrap}
 .mcp-tool-list{max-height:180px}
}
</style>
</head>
<body>
<div class="app">
  <header class="topbar">
    <div class="brand">
      <button class="top-icon mobile-menu" id="menuBtn" aria-label="Open menu">☰</button>
      <span class="logo">Z</span>
      <span class="brand-label">Zombie Coder <span>Admin</span></span>
    </div>
    <div class="top-actions">
      <span class="top-pill hide-small"><span class="dot"></span> LOCAL RUNTIME</span>
      <span class="top-pill" id="topHealth"><span class="dot"></span> Connecting…</span>
      <span class="top-pill muted hide-small" id="topAuth">auth</span>
      <button class="top-icon" id="refreshBtn" title="Refresh current data">↻</button>
      <button class="top-icon" id="settingsBtn" title="Admin access">⚙</button>
    </div>
  </header>
  <div class="shell">
    <aside class="sidebar" id="sidebar">
      <div class="side-inner">
        <div class="nav-group">
          <div class="group-label">Workspace</div>
          <button class="nav active" data-view="overview"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>Overview</button>
          <button class="nav" data-view="projects"><svg viewBox="0 0 24 24"><path d="M3 6h6l2 2h10v11H3z"/><path d="M3 10h18"/></svg>Projects &amp; Agent</button>
          <button class="nav" data-view="context"><svg viewBox="0 0 24 24"><path d="M12 3a8 8 0 0 0-8 8v6a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4v-6a8 8 0 0 0-8-8z"/><path d="M8 10h8M8 14h5"/></svg>Project Context <span class="new">NEW</span></button>
        </div>
        <div class="nav-group">
          <div class="group-label">AI Gateway</div>
          <button class="nav" data-view="providers"><svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8 7.5 10.5 15M16 7.5 13.5 15M8.5 6h7"/></svg>Providers</button>
          <button class="nav" data-view="tools"><svg viewBox="0 0 24 24"><path d="m4 5 6 7-6 7M12 19h8"/></svg>Tools</button>
          <button class="nav" data-view="mcp"><svg viewBox="0 0 24 24"><path d="M5 4h14v16H5zM8 8h8M8 12h5M8 16h8"/></svg>MCP</button>
        </div>
        <div class="nav-group">
          <div class="group-label">Observability</div>
          <button class="nav" data-view="metrics"><svg viewBox="0 0 24 24"><path d="M3 3v18h18M7 15l4-5 4 3 5-7"/></svg>Usage &amp; Metrics</button>
          <button class="nav" data-view="sessions"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>Sessions</button>
          <button class="nav" data-view="logs"><svg viewBox="0 0 24 24"><path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/></svg>Runtime Logs</button>
        </div>
        <div class="nav-group">
          <div class="group-label">System</div>
          <button class="nav" data-view="identity"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/><path d="M18 4h4m-2-2v4"/></svg>Identity &amp; Prompts</button>
          <button class="nav" data-view="settings"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="m19 13.5 2 1.5-2 3-2.5-1-2 1v2h-4v-2l-2-1-2.5 1-2-3 2-1.5v-3L2 9l2-3 2.5 1 2-1V4h4v2l2 1 2.5-1 2 3-2 1.5z"/></svg>Settings</button>
        </div>
      </div>
      <div class="side-foot">Zombie Coder Admin<br><span>v<span id="sideVersion">—</span> · SQLite runtime</span></div>
    </aside>
    <main class="main" id="main">

      <section class="view active" id="view-overview">
        <div class="page-head">
          <div><h1 class="page-title">Overview</h1><p class="sub">Runtime, providers and agent activity from one control plane.</p></div>
          <div class="page-actions"><button class="btn" data-go="logs">Request logs</button><button class="btn green" data-go="projects">Run an agent task ↗</button></div>
        </div>
        <div class="grid stats">
          <div class="panel stat"><div class="stat-label">Sessions <span class="stat-ico">◈</span></div><div class="stat-value" id="statSessions">—</div><div class="stat-note" id="statSessionsNote">conversations</div></div>
          <div class="panel stat"><div class="stat-label">Messages <span class="stat-ico">≡</span></div><div class="stat-value" id="statMessages">—</div><div class="stat-note" id="statMessagesNote">stored turns</div></div>
          <div class="panel stat"><div class="stat-label">Requests <span class="stat-ico">⌁</span></div><div class="stat-value" id="statRequests">—</div><div class="stat-note" id="statRequestsNote">HTTP calls logged</div></div>
          <div class="panel stat"><div class="stat-label">Agent runs <span class="stat-ico">●</span></div><div class="stat-value" id="statRuns">—</div><div class="stat-note" id="statRunsNote">completed tasks</div></div>
        </div>
        <div class="grid dashboard-grid">
          <div class="panel">
            <div class="panel-head"><div><div class="panel-title">Runtime status</div><div class="panel-desc">Node is the single authority for state and tools</div></div><span class="tag green" id="runtimeTag">LIVE</span></div>
            <div class="panel-body">
              <div class="kv"><span class="k">Version</span><span class="v mono" id="rtVersion">—</span></div>
              <div class="kv"><span class="k">Uptime</span><span class="v" id="rtUptime">—</span></div>
              <div class="kv"><span class="k">Storage</span><span class="v">SQLite · zc.sqlite</span></div>
              <div class="kv"><span class="k">Workspace</span><span class="v mono" id="rtWorkspace">—</span></div>
              <div class="kv"><span class="k">Projects directory</span><span class="v mono" id="rtProjectsDir">—</span></div>
              <div class="kv"><span class="k">Frontend</span><span class="v mono" id="rtFrontend">—</span></div>
              <div class="kv"><span class="k">Last refreshed</span><span class="v" id="rtUpdated">—</span></div>
              <div class="inline-actions" style="margin-top:12px"><a class="btn green" id="frontendLink" href="#" target="_blank" rel="noopener">Open frontend ↗</a><button class="btn" data-go="settings">Runtime settings</button></div>
            </div>
          </div>
          <div class="panel">
            <div class="panel-head"><div><div class="panel-title">Quick actions</div><div class="panel-desc">Jump into the most used surfaces</div></div></div>
            <div class="panel-body">
              <div class="grid quick-grid">
                <button class="quick" data-go="providers"><span class="quick-icon"><svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8 7.5 10.5 15M16 7.5 13.5 15M8.5 6h7"/></svg></span><strong>Providers</strong><span>Add, test and manage model gateways</span></button>
                <button class="quick" data-go="tools"><span class="quick-icon"><svg viewBox="0 0 24 24"><path d="m4 5 6 7-6 7M12 19h8"/></svg></span><strong>Tools</strong><span>Enable capabilities and run tools directly</span></button>
                <button class="quick" data-go="context"><span class="quick-icon"><svg viewBox="0 0 24 24"><path d="M12 3 3 7.5 12 12l9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg></span><strong>Project context</strong><span>Bootstrap, state and durable memory</span></button>
                <button class="quick" data-go="mcp"><span class="quick-icon"><svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/></svg></span><strong>MCP servers</strong><span>Connect external tool providers</span></button>
              </div>
            </div>
          </div>
        </div>
        <div class="grid dashboard-grid" style="margin-top:11px">
          <div class="panel">
            <div class="panel-head"><div><div class="panel-title">Active project</div><div class="panel-desc">Context and agent runs bind to this directory</div></div><span class="tag" id="activeProjectTag">none</span></div>
            <div class="panel-body" id="overviewProject"></div>
          </div>
          <div class="panel">
            <div class="panel-head"><div><div class="panel-title">Identity</div><div class="panel-desc">System identity and ownership</div></div><span class="tag" id="identityTag">—</span></div>
            <div class="panel-body" id="overviewIdentity"></div>
          </div>
        </div>
        <div class="panel" style="margin-top:11px">
          <div class="panel-head"><div><div class="panel-title">Recent activity</div><div class="panel-desc">Newest runtime events recorded by the gateway</div></div><span class="tag" id="overviewLogCount">—</span></div>
          <div class="table-wrap flush"><table><thead><tr><th>TIME</th><th>LEVEL</th><th>EVENT</th><th>DETAIL</th></tr></thead><tbody id="overviewLogs"></tbody></table></div>
        </div>
      </section>

      <section class="view" id="view-projects">
        <div class="page-head">
          <div><h1 class="page-title">Projects &amp; Agent</h1><p class="sub">Create working directories inside the runtime workspace and run the agent against them.</p></div>
          <div class="page-actions"><button class="btn" id="projectsRefresh">↻ Refresh</button></div>
        </div>
        <div class="panel">
          <div class="panel-head"><div><div class="panel-title">New project</div><div class="panel-desc">Paths are created inside the workspace unless ZC_ALLOW_OUTSIDE=1</div></div></div>
          <div class="panel-body">
            <div class="form-grid">
              <div class="form-row"><label for="projectName">Project name</label><input class="field" id="projectName" placeholder="Runtime Notes"></div>
              <div class="form-row"><label for="projectPath">Working directory</label><input class="field" id="projectPath" placeholder="php/workspaces/runtime-notes"></div>
              <div class="form-row"><label for="projectType">Type</label><input class="field" id="projectType" value="custom"></div>
              <div class="form-row" style="display:flex;align-items:flex-end;gap:9px;flex-wrap:wrap"><button class="btn green" id="createProject">Create project</button><span class="muted" id="projectStatus"></span></div>
            </div>
            <p class="hint">Leave the path blank to create <span class="mono">projects_dir/&lt;slug&gt;</span>. New projects are registered but not activated until you activate them.</p>
          </div>
        </div>
        <div class="panel" style="margin-top:11px">
          <div class="panel-head"><div><div class="panel-title">Registered projects</div><div class="panel-desc">The active project receives context and agent runs</div></div><span class="tag" id="projectCount">—</span></div>
          <div id="projectTable"></div>
        </div>
        <div class="panel" style="margin-top:11px">
          <div class="panel-head"><div><div class="panel-title">Run an agent task</div><div class="panel-desc">The selected provider must support tool calls for file operations</div></div></div>
          <div class="panel-body">
            <div class="form-grid">
              <div class="form-row"><label for="taskProject">Project</label><select class="field" id="taskProject"></select></div>
              <div class="form-row"><label for="taskProvider">Provider</label><select class="field" id="taskProvider"></select></div>
              <div class="form-row"><label for="taskModel">Model</label><input class="field" id="taskModel" placeholder="qwen2.5:1.5b"></div>
              <div class="form-row"><label for="taskMode">Mode</label><select class="field" id="taskMode"><option value="build">build</option><option value="plan">plan</option></select></div>
              <div class="form-row full"><label for="taskMessage">Task message</label><textarea class="field" id="taskMessage" placeholder="Write a small, real deliverable in the selected working directory."></textarea></div>
            </div>
            <div class="inline-actions" style="margin-top:10px"><button class="btn green" id="runTask">Run task</button><button class="btn" id="enableWriteTools">Enable write tools</button><span class="muted" id="taskStatus"></span></div>
            <pre class="code" id="taskOutput" style="margin-top:10px;display:none"></pre>
          </div>
        </div>
      </section>

      <section class="view" id="view-context">
        <div class="page-head">
          <div><h1 class="page-title">Project Context</h1><p class="sub">Durable context the agent carries between sessions: bootstrap instructions, project state and long-term memory.</p></div>
          <div class="page-actions"><span class="tag" id="contextProjectTag">no active project</span><button class="btn" id="contextRefresh">↻ Reload</button></div>
        </div>
        <div class="segmented" role="tablist">
          <button class="seg active" data-context="bootstrap">Bootstrap <span>bootstrap</span></button>
          <button class="seg" data-context="state">Project State <span>state</span></button>
          <button class="seg" data-context="memory">Memory <span>memory</span></button>
        </div>
        <div class="panel">
          <div class="panel-head"><div><div class="panel-title" id="contextTitle">Bootstrap</div><div class="panel-desc" id="contextDesc">Instructions injected at the start of every session.</div></div><span class="tag" id="contextSaved">—</span></div>
          <div class="panel-body">
            <textarea class="field context-editor" id="contextContent" placeholder="Write the context the agent should receive."></textarea>
            <div class="context-foot">
              <span class="muted" id="contextCount">0 chars</span>
              <div class="inline-actions"><button class="btn danger" id="contextClear">Clear</button><button class="btn green" id="contextSave">Save context</button></div>
            </div>
          </div>
        </div>
        <div class="notice" style="margin-top:11px">Context is stored per active project in SQLite. Bootstrap is injected at session start; project state and memory are appended as durable project knowledge. Use memory for decisions, lessons and facts that should survive the conversation.</div>
      </section>

      <section class="view" id="view-providers">
        <div class="page-head">
          <div><h1 class="page-title">Providers</h1><p class="sub">OpenAI-compatible gateways, credentials and model catalogues.</p></div>
          <div class="page-actions"><button class="btn" id="providersRefresh">↻ Refresh</button><button class="btn" id="syncProviders">⟳ Sync active</button><button class="btn green" id="addProviderBtn">+ Add provider</button></div>
        </div>
        <div class="panel">
          <div class="panel-head"><div><div class="panel-title">Configured providers</div><div class="panel-desc">Enable, test or edit a provider. Secrets are never returned by the API.</div></div><span class="tag" id="providerCount">—</span></div>
          <div class="panel-body" style="padding-top:10px">
            <div class="toolbar"><div class="search"><input id="providerSearch" placeholder="Search providers, ids or models…"></div><button class="btn small" id="providersTableRefresh">↻ Refresh</button></div>
          </div>
          <div id="providerTable"></div>
        </div>
      </section>

      <section class="view" id="view-tools">
        <div class="page-head">
          <div><h1 class="page-title">Tools</h1><p class="sub">Built-in and MCP capabilities the agent can call. Changes apply on the next request.</p></div>
          <div class="page-actions"><button class="btn" id="toolsRefresh">↻ Refresh</button></div>
        </div>
        <div class="panel">
          <div class="panel-head"><div><div class="panel-title">Tool registry</div><div class="panel-desc">Write tools stay disabled until you enable them</div></div><span class="tag" id="toolCount">—</span></div>
          <div class="panel-body" style="padding-top:10px"><div class="toolbar"><div class="search"><input id="toolSearch" placeholder="Search tools, sources or descriptions…"></div></div></div>
          <div id="toolTable"></div>
        </div>
        <div class="panel" style="margin-top:11px">
          <div class="panel-head"><div><div class="panel-title">Run a tool directly</div><div class="panel-desc">Useful for smoke-testing filesystem and MCP tools</div></div></div>
          <div class="panel-body">
            <div class="form-grid">
              <div class="form-row"><label for="runToolName">Tool name</label><select class="field" id="runToolName"></select></div>
              <div class="form-row full"><label for="runToolInput">Arguments (JSON)</label><textarea class="field mono" id="runToolInput" style="min-height:80px">{}</textarea></div>
            </div>
            <div class="inline-actions" style="margin-top:10px"><button class="btn green" id="runTool">Run tool</button><span class="muted" id="runToolStatus"></span></div>
            <pre class="code" id="runToolOutput" style="margin-top:10px;display:none"></pre>
          </div>
        </div>
      </section>

      <section class="view" id="view-mcp">
        <div class="page-head">
          <div><h1 class="page-title">MCP servers</h1><p class="sub">Connect external Model Context Protocol servers and expose their tools to the agent.</p></div>
          <div class="page-actions"><button class="btn" id="mcpRefresh">↻ Refresh</button><button class="btn green" id="addMcpBtn">+ Add server</button></div>
        </div>
        <div class="panel">
          <div class="panel-head"><div><div class="panel-title">Configured servers</div><div class="panel-desc">Connect performs the JSON-RPC handshake and tool discovery. Enable individual tools per server.</div></div><span class="tag" id="mcpCount">—</span></div>
          <div id="mcpTable"></div>
        </div>
      </section>

      <section class="view" id="view-metrics">
        <div class="page-head">
          <div><h1 class="page-title">Usage &amp; Metrics</h1><p class="sub">Agent runs, token usage and request-level history from SQLite.</p></div>
          <div class="page-actions"><button class="btn" id="metricsRefresh">↻ Refresh</button></div>
        </div>
        <div class="grid stats" id="metricCards"></div>
        <div class="panel">
          <div class="panel-head"><div><div class="panel-title">Provider totals</div><div class="panel-desc">Aggregated across recorded session metrics</div></div></div>
          <div id="providerTotals"></div>
        </div>
        <div class="panel" style="margin-top:11px">
          <div class="panel-head"><div><div class="panel-title">Session runs</div><div class="panel-desc">Most recent agent executions</div></div></div>
          <div id="sessionMetricsTable"></div>
        </div>
        <div class="panel" style="margin-top:11px">
          <div class="panel-head"><div><div class="panel-title">Request log</div><div class="panel-desc">Latest HTTP requests handled by Node</div></div></div>
          <div id="requestTable"></div>
        </div>
      </section>

      <section class="view" id="view-sessions">
        <div class="page-head">
          <div><h1 class="page-title">Sessions</h1><p class="sub">Browse conversations stored for the active project and inspect their messages.</p></div>
          <div class="page-actions"><button class="btn" id="sessionsRefresh">↻ Refresh</button></div>
        </div>
        <div class="split">
          <div class="panel"><div class="panel-head"><div class="panel-title">Conversations</div><span class="tag" id="sessionCount">—</span></div><div class="panel-body"><div class="list" id="sessionList"></div></div></div>
          <div class="panel"><div class="panel-head"><div class="panel-title">Session detail</div></div><div class="panel-body" id="sessionDetail"><div class="empty">Select a session to inspect its messages.</div></div></div>
        </div>
      </section>

      <section class="view" id="view-logs">
        <div class="page-head">
          <div><h1 class="page-title">Runtime Logs</h1><p class="sub">Event-level log written by the Node runtime.</p></div>
          <div class="page-actions"><button class="btn" id="logsRefresh">↻ Refresh</button></div>
        </div>
        <div class="panel">
          <div class="panel-head"><div><div class="panel-title">Recent events</div><div class="panel-desc">Newest 50 runtime events</div></div><span class="tag" id="logCount">—</span></div>
          <div id="logTable"></div>
        </div>
      </section>

      <section class="view" id="view-identity">
        <div class="page-head">
          <div><h1 class="page-title">Identity &amp; Prompts</h1><p class="sub">System identity, ownership metadata and versioned system prompts.</p></div>
          <div class="page-actions"><button class="btn" id="promptsRefresh">↻ Refresh</button></div>
        </div>
        <div class="panel">
          <div class="panel-head"><div><div class="panel-title">System identity</div><div class="panel-desc">Used in HTTP headers and provider requests</div></div><span class="tag" id="identitySource">—</span></div>
          <div class="panel-body">
            <div class="form-grid">
              <div class="form-row"><label for="idName">Name</label><input class="field" id="idName"></div>
              <div class="form-row"><label for="idOwner">Owner</label><input class="field" id="idOwner"></div>
              <div class="form-row full"><label for="idMeta">Metadata (JSON)</label><textarea class="field mono" id="idMeta" style="min-height:120px"></textarea></div>
            </div>
            <div class="inline-actions" style="margin-top:10px"><button class="btn green" id="saveIdentity">Save identity</button><span class="muted" id="identityStatus"></span></div>
          </div>
        </div>
        <div class="split" style="margin-top:11px">
          <div class="panel">
            <div class="panel-head"><div class="panel-title">System prompts</div><button class="btn small" id="newPrompt">＋ New</button></div>
            <div class="panel-body"><div class="list" id="promptList"></div></div>
          </div>
          <div class="panel">
            <div class="panel-head"><div class="panel-title" id="promptTitle">Prompt editor</div><span class="tag" id="promptStatus">—</span></div>
            <div class="panel-body">
              <div class="form-grid">
                <div class="form-row"><label for="promptId">Prompt id</label><input class="field mono" id="promptId" readonly></div>
                <div class="form-row"><label for="promptName">Name</label><input class="field" id="promptName"></div>
                <div class="form-row full"><label for="promptContent">Content</label><textarea class="field mono" id="promptContent" style="min-height:320px"></textarea></div>
              </div>
              <div class="inline-actions" style="margin-top:10px"><button class="btn green" id="savePrompt">Save prompt</button><button class="btn" id="activatePrompt">Activate</button><button class="btn danger" id="deletePrompt">Delete</button></div>
            </div>
          </div>
        </div>
      </section>

      <section class="view" id="view-settings">
        <div class="page-head">
          <div><h1 class="page-title">Settings</h1><p class="sub">Runtime facts, admin access and environment sync.</p></div>
          <div class="page-actions"><button class="btn" id="settingsRefresh">↻ Refresh</button></div>
        </div>
        <div class="split-wide">
          <div class="panel">
            <div class="panel-head"><div><div class="panel-title">Admin access</div><div class="panel-desc">Token is stored only in this browser</div></div></div>
            <div class="panel-body">
              <div class="kv"><span class="k">Admin auth</span><span class="v" id="settingsTokenState">—</span></div>
              <div class="kv"><span class="k">Database</span><span class="v mono" id="setDb">zc.sqlite</span></div>
              <div class="kv"><span class="k">Frontend URL</span><span class="v mono" id="setFrontend">—</span></div>
              <div class="kv"><span class="k">Admin URL</span><span class="v mono" id="setAdminUrl">—</span></div>
              <div class="kv"><span class="k">Health URL</span><span class="v mono" id="setHealthUrl">—</span></div>
              <div class="inline-actions" style="margin-top:12px"><button class="btn green" id="settingsOpenToken">Set admin token</button><a class="btn" id="settingsFrontendLink" href="#" target="_blank" rel="noopener">Open frontend ↗</a></div>
            </div>
          </div>
          <div class="panel">
            <div class="panel-head"><div><div class="panel-title">Runtime facts</div><div class="panel-desc">Resolved from environment on boot</div></div></div>
            <div class="panel-body">
              <div class="kv"><span class="k">Version</span><span class="v mono" id="setVersion">—</span></div>
              <div class="kv"><span class="k">Storage</span><span class="v" id="setStorage">—</span></div>
              <div class="kv"><span class="k">Workspace</span><span class="v mono" id="setWorkspace">—</span></div>
              <div class="kv"><span class="k">Projects directory</span><span class="v mono" id="setProjectsDir">—</span></div>
              <div class="kv"><span class="k">Uptime</span><span class="v" id="setUptime">—</span></div>
              <div class="kv"><span class="k">Environment files</span><span class="v mono" id="setEnvFiles">—</span></div>
            </div>
          </div>
        </div>
        <div class="panel" style="margin-top:11px">
          <div class="panel-head"><div><div class="panel-title">Environment sync</div><div class="panel-desc">Secret values are redacted by the runtime</div></div></div>
          <div id="envTable"></div>
        </div>
      </section>

    </main>
  </div>
</div>
<div class="modal-backdrop" id="tokenModal">
  <div class="modal">
    <div class="modal-head"><div class="modal-title">Admin access</div><button class="top-icon" id="tokenClose" aria-label="Close">×</button></div>
    <div class="modal-body">
      <p class="sub" id="authHint">If ADMIN_TOKEN_ENABLED is true, paste the token here. It stays in this browser only.</p>
      <div class="form-row" style="margin-top:12px"><label for="adminToken">Admin token</label><input class="field" id="adminToken" type="password" placeholder="Admin token" autocomplete="off"></div>
    </div>
    <div class="modal-foot"><button class="btn" id="tokenClear">Clear</button><button class="btn green" id="tokenSave">Save token</button></div>
  </div>
</div>
<div class="modal-backdrop" id="providerModal">
  <div class="modal wide">
    <div class="modal-head"><div><div class="modal-title">Provider</div><div class="panel-desc">OpenAI-compatible endpoint and model catalogue</div></div><div style="display:flex;align-items:center;gap:8px"><span class="tag" id="providerMode">new</span><button class="top-icon" id="providerClose" aria-label="Close">×</button></div></div>
    <div class="modal-body">
      <div class="form-grid">
        <div class="form-row"><label for="pvId">Provider id</label><input class="field" id="pvId" placeholder="custom:provider-id" autocomplete="off"><span class="field-help">Use a built-in id or custom:&lt;name&gt;.</span></div>
        <div class="form-row"><label for="pvName">Name</label><input class="field" id="pvName" autocomplete="off"></div>
        <div class="form-row"><label for="pvBase">Base URL</label><input class="field" id="pvBase" placeholder="https://api.example.com/v1" autocomplete="off"></div>
        <div class="form-row"><label for="pvKey">API key</label><input class="field" id="pvKey" type="password" autocomplete="new-password"><span class="field-help" id="pvKeyHelp">Stored encrypted at rest by the runtime.</span></div>
        <div class="form-row"><label for="pvDefault">Default model</label><input class="field" id="pvDefault" autocomplete="off"></div>
        <div class="form-row"><label for="pvTools">Tool calls</label><select class="field" id="pvTools"><option value="1">Supported</option><option value="0">Chat only</option></select></div>
        <div class="form-row full"><label for="pvModels">Models</label><input class="field" id="pvModels" placeholder="model-id=Model Name, model-2" autocomplete="off"><span class="field-help">Comma-separated. The id is used by the API; the label is shown in the picker.</span></div>
      </div>
      <div class="muted" id="providerStatus" style="min-height:18px;margin-top:8px"></div>
    </div>
    <div class="modal-foot"><button class="btn" id="testProvider">Test connection</button><button class="btn" id="providerCancel">Cancel</button><button class="btn green" id="saveProvider">Save provider</button></div>
  </div>
</div>

<div class="modal-backdrop" id="mcpModal">
  <div class="modal wide">
    <div class="modal-head"><div><div class="modal-title">MCP server</div><div class="panel-desc">JSON-RPC endpoint and optional authentication</div></div><div style="display:flex;align-items:center;gap:8px"><span class="tag" id="mcpMode">new</span><button class="top-icon" id="mcpModalClose" aria-label="Close">×</button></div></div>
    <div class="modal-body">
      <div class="form-grid">
        <div class="form-row"><label for="mcpName">Name</label><input class="field" id="mcpName" autocomplete="off"></div>
        <div class="form-row"><label for="mcpUrl">MCP endpoint URL</label><input class="field" id="mcpUrl" placeholder="https://" autocomplete="off"></div>
        <div class="form-row"><label for="mcpAuthType">Auth type</label><select class="field" id="mcpAuthType"><option value="none">None</option><option value="bearer">Bearer token</option><option value="header">Custom header</option></select></div>
        <div class="form-row"><label for="mcpAuthHeader">Auth header</label><input class="field" id="mcpAuthHeader" value="Authorization" autocomplete="off"></div>
        <div class="form-row"><label for="mcpToken">Token / value</label><input class="field" id="mcpToken" type="password" autocomplete="new-password"><span class="field-help" id="mcpTokenHelp">Leave blank to keep the saved token.</span></div>
        <div class="form-row"><label for="mcpEnabled">Enabled</label><select class="field" id="mcpEnabled"><option value="1">On</option><option value="0">Off</option></select></div>
      </div>
      <div class="muted" id="mcpStatus" style="min-height:18px;margin-top:8px"></div>
    </div>
    <div class="modal-foot"><button class="btn" id="mcpCancel">Cancel</button><button class="btn green" id="saveMcp">Save server</button></div>
  </div>
</div>
<div class="toast" id="toast"></div>
<script src="/admin.js"></script>
</body>
</html>`;
}

function clientScript() {
  return String.raw`(function(){
"use strict";
var state=null,activePrompt=null,activeSession=null,activeContext="bootstrap";
var contextData={bootstrap:null,state:null,memory:null};
var lastProjectKey="";
var toastTimer=null;
var CONTEXT_META={
  bootstrap:{title:"Bootstrap",desc:"Instructions injected at the start of every session.",placeholder:"Write the bootstrap instructions the agent should receive before the first turn."},
  state:{title:"Project State",desc:"Shared project state such as structure, decisions and open tasks.",placeholder:"Describe the current project state, structure and open work."},
  memory:{title:"Memory",desc:"Durable decisions, lessons and facts extracted automatically after each session so they persist across conversations.",placeholder:"Record decisions, lessons and facts that should persist across sessions."}
};
function $(s){return document.querySelector(s)}
function esc(v){return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}
function fmtNum(n){n=Number(n||0);return n>=1000000?(n/1000000).toFixed(1)+"M":n>=1000?(n/1000).toFixed(1)+"k":String(n)}
function fmtMs(ms){ms=Number(ms||0);return ms>=1000?(ms/1000).toFixed(1)+"s":Math.round(ms)+"ms"}
function fmtUptime(sec){sec=Number(sec||0);var h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s=sec%60;return h?h+"h "+m+"m":(m?m+"m "+s+"s":s+"s")}
function fmtTime(v){if(v==null||v==="")return "—";var d=new Date(typeof v==="number"&&v<1e12?v*1000:v);if(isNaN(d.getTime()))return String(v);return d.toLocaleString()}
function tag(text,kind){return '<span class="tag '+(kind||"")+'">'+esc(text)+'</span>'}
function statusTag(status){var s=String(status||"").toLowerCase();var k=(s==="completed"||s==="connected"||s==="enabled"||s==="active"||s==="open")?"green":((s==="error"||s==="failed"||s==="closed")?"red":(s==="running"?"amber":""));return tag(status||"—",k)}
function toast(message,type){var box=$("#toast");box.textContent=message;box.className="toast show"+(type==="err"?" err":"");clearTimeout(toastTimer);toastTimer=setTimeout(function(){box.className="toast"},3800)}
function api(path,opts){
  opts=opts||{};
  var headers={"Content-Type":"application/json"};
  var token=localStorage.getItem("zc_admin_token")||"";
  if(token)headers["X-Admin-Token"]=token;
  return fetch("/api/admin"+path,{method:opts.method||"GET",headers:headers,body:opts.body?JSON.stringify(opts.body):undefined})
    .then(function(res){return res.json().then(function(json){if(!res.ok||json.ok===false)throw new Error(json.error||("HTTP "+res.status));return json})});
}
function setStatus(text,kind){var el=$("#topHealth");el.innerHTML='<span class="dot"></span>'+esc(text);el.className="top-pill"+(kind?" "+kind:"")}
function setTab(name){
  var view=document.getElementById("view-"+name);
  if(!view)return;
  document.querySelectorAll(".nav[data-view]").forEach(function(b){b.classList.toggle("active",b.dataset.view===name)});
  document.querySelectorAll(".view").forEach(function(v){v.classList.toggle("active",v===view)});
  $("#main").scrollTop=0;
  if(window.innerWidth<=760)$("#sidebar").classList.remove("open");
  if(name==="context")loadContext();
}
function openToken(){$("#adminToken").value=localStorage.getItem("zc_admin_token")||"";$("#tokenModal").classList.add("open");setTimeout(function(){$("#adminToken").focus()},30)}
function closeToken(){$("#tokenModal").classList.remove("open")}

function render(){
  if(!state)return;
  var identity=state.identity||{},counts=state.counts||{},totals=state.totals||{},project=state.active_project;
  document.title="Zombie Coder · Admin";
  setStatus("v"+(state.version||"—")+" · "+(state.storage||"sqlite"));
  var authOn=!!(state.auth&&state.auth.enabled);
  $("#topAuth").textContent=authOn?"token required":"token disabled";
  $("#topAuth").className="top-pill "+(authOn?"":"muted")+" hide-small";
  $("#sideVersion").textContent=state.version||"—";
  $("#statSessions").textContent=fmtNum(counts.sessions||0);
  $("#statSessionsNote").textContent=(state.projects||[]).length+" projects · "+fmtNum(counts.providers||0)+" providers";
  $("#statMessages").textContent=fmtNum(counts.messages||0);
  $("#statMessagesNote").textContent=fmtNum(totals.tokens||0)+" tokens recorded";
  $("#statRequests").textContent=fmtNum(counts.requests||0);
  $("#statRequestsNote").textContent=(state.prompts||[]).length+" prompts · "+fmtNum(counts.tools||0)+" tools";
  $("#statRuns").textContent=fmtNum(totals.runs||0);
  $("#statRunsNote").textContent="avg "+fmtMs(totals.avg_duration_ms||0)+" · "+fmtNum(totals.tool_errors||0)+" tool errors";
  $("#rtVersion").textContent="v"+(state.version||"—");
  $("#rtUptime").textContent=fmtUptime(state.uptime_sec||0);
  $("#rtWorkspace").textContent=state.workspace||"—";
  $("#rtProjectsDir").textContent=state.projects_dir||"—";
  $("#rtFrontend").textContent=state.php_url||"—";
  $("#rtUpdated").textContent=new Date().toLocaleTimeString();
  $("#runtimeTag").textContent="LIVE";
  $("#runtimeTag").className="tag green";
  $("#frontendLink").href=state.php_url||"#";
  $("#activeProjectTag").textContent=project?project.name:"none";
  $("#activeProjectTag").className="tag "+(project?"green":"amber");
  $("#identityTag").textContent=identity.owner||"unset";
  $("#identityTag").className="tag";
  renderOverviewProject(project);
  renderOverviewIdentity(identity);
  var logs=state.logs||[];
  $("#overviewLogCount").textContent=logs.length+" events";
  $("#overviewLogs").innerHTML=logs.length?logs.slice(0,8).map(function(l){return '<tr><td class="mono">'+esc(fmtTime(l.time))+'</td><td>'+statusTag(l.level==="ERROR"?"error":(l.level==="WARN"?"running":l.level))+'</td><td class="mono">'+esc(l.event||"")+'</td><td class="mono">'+esc(JSON.stringify(l.detail||{}).slice(0,220))+'</td></tr>'}).join(""):'<tr><td colspan="4"><div class="empty">No runtime events yet.</div></td></tr>';
  var key=project?project.id:"";
  if(key!==lastProjectKey){
    lastProjectKey=key;
    contextData={bootstrap:null,state:null,memory:null};
    if(document.getElementById("view-context").classList.contains("active"))loadContext();
  }
  renderProjects();
  renderMetrics();
  renderProviders();
  renderTools();
  renderMcp();
  renderSessions();
  renderLogs();
  renderPrompts();
  renderIdentityForm(identity);
  renderSettings();
  renderContext();
}

function renderOverviewProject(project){
  var box=$("#overviewProject");
  if(!project){
    box.innerHTML='<div class="empty"><div class="empty-icon">◫</div><strong>No active project</strong><p>Create and activate a project to unlock context and agent runs.</p><button class="btn green" data-go="projects">Create a project</button></div>';
    return;
  }
  box.innerHTML='<div class="kv"><span class="k">Name</span><span class="v">'+esc(project.name)+'</span></div>'+
    '<div class="kv"><span class="k">Project id</span><span class="v mono">'+esc(project.id)+'</span></div>'+
    '<div class="kv"><span class="k">Working directory</span><span class="v mono">'+esc(project.path)+'</span></div>'+
    '<div class="kv"><span class="k">Sessions</span><span class="v">'+fmtNum((state.sessions||[]).length)+' in this project</span></div>'+
    '<div class="kv"><span class="k">Last agent run</span><span class="v">'+(state.metrics&&state.metrics[0]?esc(fmtTime(state.metrics[0].updated)):"none recorded")+'</span></div>'+
    '<div class="inline-actions" style="margin-top:12px"><button class="btn softgreen" data-go="context">Project context</button><button class="btn" data-go="projects">Run an agent task</button></div>';
}
function renderOverviewIdentity(identity){
  var meta=identity.metadata||{};
  $("#overviewIdentity").innerHTML='<div class="kv"><span class="k">Name</span><span class="v">'+esc(identity.name||"—")+'</span></div>'+
    '<div class="kv"><span class="k">Owner</span><span class="v">'+esc(identity.owner||"unset")+'</span></div>'+
    '<div class="kv"><span class="k">Version</span><span class="v mono">'+esc(identity.version||"—")+'</span></div>'+
    '<div class="kv"><span class="k">Source</span><span class="v">'+esc(identity.source||"runtime")+'</span></div>'+
    '<details class="details"><summary>Metadata JSON</summary><pre class="code">'+esc(JSON.stringify(meta,null,2))+'</pre></details>';
}

function renderProjects(){
  var rows=state.projects||[];
  var active=state.active_project?state.active_project.id:"";
  $("#projectCount").textContent=rows.length+" registered";
  var el=$("#projectTable");
  if(!rows.length){
    el.innerHTML='<div class="empty"><div class="empty-icon">◫</div><strong>No projects yet</strong><p>Create your first working directory above.</p></div>';
  }else{
    el.innerHTML='<div class="table-wrap flush"><table><thead><tr><th>PROJECT</th><th>WORKING DIRECTORY</th><th>STATE</th><th>UPDATED</th><th style="text-align:right">ACTIONS</th></tr></thead><tbody>'+
      rows.map(function(p){
        var stateTag=p.closed?tag("closed","red"):(p.project_id===active?tag("active","green"):tag("open","blue"));
        return '<tr><td><div class="item-name">'+esc(p.name)+'</div><div class="item-sub mono">'+esc(p.project_id)+'</div></td>'+
          '<td class="mono">'+esc(p.path)+'</td><td>'+stateTag+'</td><td class="mono">'+esc(fmtTime(p.updated))+'</td>'+
          '<td><div class="row-actions">'+(p.closed?"":'<button class="btn small" data-activate="'+esc(p.project_id)+'">Activate</button>')+
          '<button class="btn small" data-use="'+esc(p.project_id)+'">Use</button>'+
          (p.closed?"":'<button class="btn small" data-close="'+esc(p.project_id)+'">Close</button>')+
          '<button class="btn small danger" data-del="'+esc(p.project_id)+'">Delete</button></div></td></tr>';
      }).join("")+'</tbody></table></div>';
  }
  el.querySelectorAll("[data-activate]").forEach(function(b){b.addEventListener("click",function(){api("/projects/"+encodeURIComponent(b.dataset.activate)+"/activate",{method:"POST",body:{}}).then(function(){toast("Project activated","ok");refresh()}).catch(function(e){toast(e.message,"err")})})});
  el.querySelectorAll("[data-use]").forEach(function(b){b.addEventListener("click",function(){var sel=$("#taskProject");if(sel){sel.value=b.dataset.use}setTab("projects");var name=$("#taskProject");if(name.dispatchEvent)name.dispatchEvent(new Event("change"))})});
  el.querySelectorAll("[data-close]").forEach(function(b){b.addEventListener("click",function(){if(confirm("Close this project?"))api("/projects/"+encodeURIComponent(b.dataset.close)+"/close",{method:"POST",body:{}}).then(function(){toast("Project closed","ok");refresh()}).catch(function(e){toast(e.message,"err")})})});
  el.querySelectorAll("[data-del]").forEach(function(b){b.addEventListener("click",function(){if(confirm("Delete this project, its sessions and metrics?"))api("/projects/"+encodeURIComponent(b.dataset.del),{method:"DELETE"}).then(function(){toast("Project deleted","ok");refresh()}).catch(function(e){toast(e.message,"err")})})});
  var tp=$("#taskProject"),current=tp.value;
  tp.innerHTML=rows.filter(function(p){return !p.closed}).map(function(p){return '<option value="'+esc(p.project_id)+'">'+esc(p.name)+' — '+esc(p.path)+'</option>'}).join("");
  if(current)tp.value=current;
  if(!tp.value&&active)tp.value=active;
  var prov=$("#taskProvider"),curProv=prov.value;
  prov.innerHTML=(state.providers||[]).filter(function(p){return p.connected}).map(function(p){return '<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>'}).join("");
  if(curProv)prov.value=curProv;
  if(!prov.value&&(state.providers||[]).some(function(p){return p.id==="ollama"}))prov.value="ollama";
  if(!$("#taskModel").value){var row=(state.providers||[]).find(function(p){return p.id===prov.value});$("#taskModel").value=row?(row.default_model||Object.keys(row.models||{})[0]||""):""}
}

function renderMetrics(){
  var t=state.totals||{};
  $("#metricCards").innerHTML=[
    ["Runs",fmtNum(t.runs||0),"completed agent runs"],
    ["Tokens",fmtNum(t.tokens||0),"prompt + completion"],
    ["Tool calls",fmtNum(t.tool_calls||0),"across all runs"],
    ["Tool errors",fmtNum(t.tool_errors||0),fmtMs(t.avg_duration_ms||0)+" average run"]
  ].map(function(x){return '<div class="panel stat"><div class="stat-label">'+esc(x[0])+' <span class="stat-ico">◈</span></div><div class="stat-value">'+esc(x[1])+'</div><div class="stat-note">'+esc(x[2])+'</div></div>'}).join("");
  var by=t.by_provider||[];
  $("#providerTotals").innerHTML=by.length?'<div class="table-wrap flush"><table><thead><tr><th>PROVIDER</th><th>RUNS</th><th>TOKENS</th><th>TOOL CALLS</th><th>ERRORS</th></tr></thead><tbody>'+by.map(function(p){return '<tr><td class="mono">'+esc(p.provider||"-")+'</td><td>'+fmtNum(p.runs)+'</td><td>'+fmtNum(p.tokens)+'</td><td>'+fmtNum(p.tool_calls)+'</td><td class="'+(p.tool_errors?"err":"")+'">'+fmtNum(p.tool_errors)+'</td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">No completed runs yet.</div>';
  var rows=state.metrics||[];
  $("#sessionMetricsTable").innerHTML=rows.length?'<div class="table-wrap flush"><table><thead><tr><th>UPDATED</th><th>SESSION</th><th>PROVIDER / MODEL</th><th>STATUS</th><th>ITER</th><th>TOOLS</th><th>TOKENS</th><th>DURATION</th></tr></thead><tbody>'+rows.map(function(m){return '<tr><td class="mono">'+esc(fmtTime(m.updated))+'</td><td><div class="item-name">'+esc(m.title||m.conversation_id)+'</div><div class="item-sub mono">'+esc(m.conversation_id)+'</div></td><td>'+esc(m.provider)+'<div class="item-sub mono">'+esc(m.model)+'</div></td><td>'+statusTag(m.status)+'</td><td>'+fmtNum(m.iterations)+'</td><td>'+fmtNum(m.tool_calls)+(m.tool_errors?' <span class="err">('+m.tool_errors+' err)</span>':"")+'</td><td>'+fmtNum(m.total_tokens)+'</td><td>'+fmtMs(m.duration_ms)+'</td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">No session metrics yet.</div>';
  var req=state.requests||[];
  $("#requestTable").innerHTML=req.length?'<div class="table-wrap flush"><table><thead><tr><th>TIME</th><th>METHOD</th><th>ROUTE</th><th>ACTION</th><th>STATUS</th><th>DURATION</th><th>IP</th><th>BYTES</th></tr></thead><tbody>'+req.map(function(r){return '<tr><td class="mono">'+esc(r.time)+'</td><td><span class="tag">'+esc(r.method)+'</span></td><td class="mono">'+esc(r.route)+(r.is_admin?' <span class="tag blue">admin</span>':"")+'</td><td>'+esc(r.action||"-")+'</td><td>'+(r.status>=400?tag(r.status,"red"):tag(r.status,"green"))+'</td><td>'+fmtMs(r.duration_ms)+'</td><td class="mono">'+esc(r.ip||"-")+'</td><td>'+fmtNum(r.bytes||0)+'</td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">No requests logged yet.</div>';
}

function providerStatusText(p){
  if(p.last_test_ok===true)return "test ok";
  if(p.last_test_ok===false)return "test failed";
  return "not tested";
}
function providerModelsText(p){
  return Object.keys(p.models||{}).map(function(k){var m=p.models[k];return k+"="+(m&&m.name?m.name:k)}).join(", ");
}
function renderProviders(){
  var rows=state.providers||[];
  var q=($("#providerSearch").value||"").toLowerCase();
  var shown=rows.filter(function(p){return !q||String(p.id+" "+p.name+" "+(p.base_url||"")+" "+Object.keys(p.models||{}).join(" ")).toLowerCase().indexOf(q)!==-1});
  $("#providerCount").textContent=shown.length+" / "+rows.length+" providers";
  var el=$("#providerTable");
  el.innerHTML=shown.length?'<div class="table-wrap flush"><table><thead><tr><th>PROVIDER</th><th>STATUS</th><th>MODELS</th><th>BASE URL</th><th style="text-align:right">ACTIONS</th></tr></thead><tbody>'+
    shown.map(function(p){
      return '<tr><td data-label="Provider"><div class="item-name">'+esc(p.name)+'</div><div class="item-sub mono">'+esc(p.id)+'</div></td>'+
        '<td data-label="Status">'+tag(p.connected?"active":"disabled",p.connected?"green":"")+'<div class="item-sub">'+esc(providerStatusText(p))+(p.has_key?' · key set':"")+(p.is_custom_type?' · custom':"")+'</div>'+(p.last_error?'<div class="item-sub err">'+esc(p.last_error)+'</div>':"")+'</td>'+
        '<td data-label="Models">'+fmtNum(Object.keys(p.models||{}).length)+'<div class="item-sub">'+(p.supports_tools===false?"chat only":"tool calls")+'</div></td><td data-label="Base URL" class="mono">'+esc(p.base_url||"—")+'</td>'+
        '<td data-label="Actions"><div class="row-actions"><button class="btn small" data-toggle-provider="'+esc(p.id)+'" data-enabled="'+(p.connected?0:1)+'">'+(p.connected?"Disable":"Enable")+'</button><button class="btn small" data-test="'+esc(p.id)+'">Test</button><button class="btn small" data-edit="'+esc(p.id)+'">Edit</button><button class="btn small danger" data-del="'+esc(p.id)+'">Delete</button></div></td></tr>';
    }).join("")+'</tbody></table></div>':'<div class="empty"><div class="empty-icon">◇</div><strong>No providers match</strong><p>Adjust the search or add a provider.</p></div>';
  el.querySelectorAll("[data-toggle-provider]").forEach(function(b){b.addEventListener("click",function(){
    api("/providers/"+encodeURIComponent(b.dataset.toggleProvider)+"/toggle",{method:"POST",body:{enabled:b.dataset.enabled==="1"}})
      .then(function(res){toast(res.provider.connected?"Provider enabled":"Provider disabled","ok");refresh()})
      .catch(function(e){toast(e.message,"err")});
  })});
  el.querySelectorAll("[data-test]").forEach(function(b){b.addEventListener("click",function(){testProvider(b.dataset.test)})});
  el.querySelectorAll("[data-edit]").forEach(function(b){b.addEventListener("click",function(){openProvider(b.dataset.edit)})});
  el.querySelectorAll("[data-del]").forEach(function(b){b.addEventListener("click",function(){if(confirm("Delete provider "+b.dataset.del+"?"))api("/providers/"+encodeURIComponent(b.dataset.del),{method:"DELETE"}).then(function(){toast("Provider deleted","ok");refresh()}).catch(function(e){toast(e.message,"err")})})});
}
function openProvider(id){
  var p=id?(state.providers||[]).find(function(x){return x.id===id}):null;
  $("#pvId").value=p?p.id:"";
  $("#pvId").readOnly=!!p;
  $("#pvName").value=p?p.name:"";
  $("#pvBase").value=p?(p.base_url||""):"";
  $("#pvKey").value="";
  $("#pvKey").placeholder=p?"Leave blank to keep the saved key":"API key";
  $("#pvDefault").value=p?(p.default_model||""):"";
  $("#pvTools").value=p&&p.supports_tools===false?"0":"1";
  $("#pvModels").value=p?providerModelsText(p):"";
  $("#providerMode").textContent=p?"edit":"new";
  $("#providerStatus").textContent=p?"Editing "+id:"";
  $("#providerModal").classList.add("open");
  setTimeout(function(){$(p?"#pvName":"#pvId").focus()},40);
}
function closeProvider(){$("#providerModal").classList.remove("open")}
function providerPayload(){
  var id=$("#pvId").value.trim();
  var name=$("#pvName").value.trim();
  if(!id&&name)id="custom:"+name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
  var body={provider_id:id,name:name,base_url:$("#pvBase").value.trim(),default_model:$("#pvDefault").value.trim(),supports_tools:$("#pvTools").value==="1",models:$("#pvModels").value};
  var key=$("#pvKey").value;
  if(key)body.api_key=key;
  return body;
}
function saveProviderAdmin(){
  var body=providerPayload();
  if(!body.provider_id){toast("Provider id is required","err");$("#pvId").focus();return}
  if(!body.name){toast("Provider name is required","err");$("#pvName").focus();return}
  var btn=$("#saveProvider");btn.disabled=true;btn.textContent="Saving…";
  $("#providerStatus").textContent="Saving provider…";
  api("/providers",{method:"POST",body:body})
    .then(function(){toast("Provider saved","ok");closeProvider();refresh()})
    .catch(function(e){$("#providerStatus").textContent=e.message;toast(e.message,"err")})
    .then(function(){btn.disabled=false;btn.textContent="Save provider"});
}
function testProvider(id){
  var body=providerPayload();
  if(id)body.provider_id=id;
  if(!body.provider_id){toast("Provider id is required","err");return}
  $("#providerStatus").textContent="Testing "+body.provider_id+"…";
  api("/providers/test",{method:"POST",body:body})
    .then(function(res){$("#providerStatus").textContent=res.ok?"Connected · "+Object.keys(res.models||{}).length+" models":("Failed: "+res.error);toast(res.ok?"Provider test passed":"Provider test failed",res.ok?"ok":"err");refresh()})
    .catch(function(e){$("#providerStatus").textContent="Failed: "+e.message;toast(e.message,"err")});
}

function renderTools(){
  var rows=state.tools||[];
  var q=($("#toolSearch").value||"").toLowerCase();
  var shown=rows.filter(function(t){return !q||String(t.name+" "+(t.description||"")+" "+t.source).toLowerCase().indexOf(q)!==-1});
  $("#toolCount").textContent=shown.length+" / "+rows.length+" tools";
  var el=$("#toolTable");
  el.innerHTML=shown.length?'<div class="table-wrap flush"><table><thead><tr><th>TOOL</th><th>SOURCE</th><th>MODE</th><th>STATUS</th><th style="text-align:right">ACTION</th></tr></thead><tbody>'+
    shown.map(function(t){return '<tr><td><div class="item-name">'+esc(t.name)+'</div><div class="item-sub">'+esc(t.description||"")+'</div>'+(t.external_name?'<div class="item-sub mono">MCP: '+esc(t.external_name)+'</div>':"")+'</td>'+
      '<td>'+esc(t.source)+(t.mcp_server_id?'<div class="item-sub mono">'+esc(t.mcp_server_id)+'</div>':"")+'</td><td>'+(t.read_only?'<span class="tag blue">read-only</span>':'<span class="tag amber">write</span>')+'</td><td>'+tag(t.enabled?"enabled":"disabled",t.enabled?"green":"")+'</td>'+
      '<td><div class="row-actions"><button class="btn small '+(t.enabled?"danger":"softgreen")+'" data-toggle="'+esc(t.id)+'" data-enabled="'+(t.enabled?0:1)+'">'+(t.enabled?"Disable":"Enable")+'</button></div></td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">No tools match.</div>';
  el.querySelectorAll("[data-toggle]").forEach(function(b){b.addEventListener("click",function(){
    api("/tools/"+encodeURIComponent(b.dataset.toggle)+"/toggle",{method:"POST",body:{enabled:b.dataset.enabled==="1"}}).then(function(){toast("Tool updated","ok");refresh()}).catch(function(e){toast(e.message,"err")});
  })});
  var sel=$("#runToolName"),current=sel.value;
  sel.innerHTML=rows.map(function(t){return '<option value="'+esc(t.name)+'">'+esc(t.name)+'</option>'}).join("");
  if(current)sel.value=current;
}

function mcpToolsFor(id){
  return (state.tools||[]).filter(function(t){return t.source==="mcp"&&t.mcp_server_id===id});
}
function renderMcpTools(m){
  var tools=mcpToolsFor(m.id);
  if(!tools.length)return '<span class="muted">No tools discovered</span>';
  return '<div class="mcp-tool-list">'+tools.map(function(t){
    return '<label class="mcp-tool" title="'+esc(t.description||t.name)+'"><input type="checkbox" data-mcp-tool="'+esc(t.id)+'" data-enabled="'+(t.enabled?0:1)+'" '+(t.enabled?"checked":"")+'><span>'+esc(t.external_name||t.name)+'</span></label>';
  }).join("")+'</div>';
}
function renderMcp(){
  var rows=state.mcp||[];
  $("#mcpCount").textContent=rows.length+" servers";
  var el=$("#mcpTable");
  el.innerHTML=rows.length?'<div class="table-wrap flush"><table><thead><tr><th>SERVER</th><th>STATUS</th><th>AUTH</th><th>TOOLS</th><th style="text-align:right">ACTIONS</th></tr></thead><tbody>'+
    rows.map(function(m){return '<tr><td data-label="Server"><div class="item-name">'+esc(m.name)+'</div><div class="item-sub mono">'+esc(m.url)+'</div><div class="item-sub mono">'+esc(m.id)+'</div>'+(m.last_error?'<div class="item-sub err">'+esc(m.last_error)+'</div>':"")+'</td>'+
      '<td data-label="Status">'+tag(m.enabled?"enabled":"disabled",m.enabled?"green":"")+(m.enabled?statusTag(m.status):"")+'</td><td data-label="Auth">'+esc(m.auth_type)+(m.has_auth?' · set':"")+'</td><td data-label="Tools">'+fmtNum((m.tools||[]).length)+renderMcpTools(m)+'</td>'+
      '<td data-label="Actions"><div class="row-actions"><button class="btn small" data-connect="'+esc(m.id)+'">'+(m.status==="connected"?"Reconnect":"Connect")+'</button><button class="btn small" data-refresh="'+esc(m.id)+'">Refresh</button><button class="btn small" data-toggle="'+esc(m.id)+'" data-enabled="'+(m.enabled?0:1)+'">'+(m.enabled?"Disable":"Enable")+'</button><button class="btn small" data-edit="'+esc(m.id)+'">Edit</button><button class="btn small danger" data-del="'+esc(m.id)+'">Delete</button></div></td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty"><div class="empty-icon">⌁</div><strong>No MCP servers</strong><p>Add an endpoint and connect it to discover tools.</p></div>';
  el.querySelectorAll("[data-connect]").forEach(function(b){b.addEventListener("click",function(){api("/mcp/"+encodeURIComponent(b.dataset.connect)+"/connect",{method:"POST",body:{}}).then(function(res){toast(res.ok?"MCP connected":"MCP failed: "+res.error,res.ok?"ok":"err");refresh()}).catch(function(e){toast(e.message,"err")})})});
  el.querySelectorAll("[data-refresh]").forEach(function(b){b.addEventListener("click",function(){api("/mcp/"+encodeURIComponent(b.dataset.refresh)+"/refresh",{method:"POST",body:{}}).then(function(res){toast(res.ok?"MCP tools refreshed":"MCP refresh failed: "+res.error,res.ok?"ok":"err");refresh()}).catch(function(e){toast(e.message,"err")})})});
  el.querySelectorAll("[data-toggle]").forEach(function(b){b.addEventListener("click",function(){api("/mcp/"+encodeURIComponent(b.dataset.toggle)+"/toggle",{method:"POST",body:{enabled:b.dataset.enabled==="1"}}).then(function(){toast("MCP updated","ok");refresh()}).catch(function(e){toast(e.message,"err")})})});
  el.querySelectorAll("[data-edit]").forEach(function(b){b.addEventListener("click",function(){openMcp(b.dataset.edit)})});
  el.querySelectorAll("[data-del]").forEach(function(b){b.addEventListener("click",function(){if(confirm("Delete this MCP server and its tools?"))api("/mcp/"+encodeURIComponent(b.dataset.del),{method:"DELETE"}).then(function(){toast("MCP deleted","ok");refresh()}).catch(function(e){toast(e.message,"err")})})});
  el.querySelectorAll("[data-mcp-tool]").forEach(function(cb){cb.addEventListener("change",function(){
    api("/tools/"+encodeURIComponent(cb.dataset.mcpTool)+"/toggle",{method:"POST",body:{enabled:cb.checked}})
      .then(function(){toast(cb.checked?"Tool enabled":"Tool disabled","ok")})
      .catch(function(e){cb.checked=!cb.checked;toast(e.message,"err")});
  })});
}
function openMcp(id){
  var m=id?(state.mcp||[]).find(function(x){return x.id===id}):null;
  $("#mcpName").value=m?m.name:"";
  $("#mcpUrl").value=m?(m.url||""):"";
  $("#mcpAuthType").value=m?(m.auth_type||"none"):"none";
  $("#mcpAuthHeader").value=m?(m.auth_header||"Authorization"):"Authorization";
  $("#mcpToken").value="";
  $("#mcpTokenHelp").textContent=m?"Leave blank to keep the saved token.":"Stored with the server configuration.";
  $("#mcpEnabled").value=m?(m.enabled?"1":"0"):"1";
  $("#mcpMode").textContent=m?"edit":"new";
  $("#mcpStatus").textContent="";
  $("#mcpModal").classList.add("open");
  $("#mcpModal").dataset.id=m?m.id:"";
  setTimeout(function(){$("#mcpName").focus()},40);
}
function closeMcp(){$("#mcpModal").classList.remove("open")}
function saveMcpAdmin(){
  var name=$("#mcpName").value.trim(),url=$("#mcpUrl").value.trim();
  if(!name){toast("Server name is required","err");$("#mcpName").focus();return}
  if(!url){toast("Server URL is required","err");$("#mcpUrl").focus();return}
  var id=$("#mcpModal").dataset.id||"";
  var body={name:name,url:url,auth_type:$("#mcpAuthType").value,auth_header:$("#mcpAuthHeader").value.trim()||"Authorization",enabled:$("#mcpEnabled").value==="1"};
  var token=$("#mcpToken").value;
  if(token)body.auth_value=token;
  var btn=$("#saveMcp");btn.disabled=true;btn.textContent="Saving…";$("#mcpStatus").textContent="Saving server…";
  api(id?"/mcp/"+encodeURIComponent(id):"/mcp",{method:id?"PATCH":"POST",body:body})
    .then(function(){toast(id?"MCP server updated":"MCP server added","ok");closeMcp();refresh()})
    .catch(function(e){$("#mcpStatus").textContent=e.message;toast(e.message,"err")})
    .then(function(){btn.disabled=false;btn.textContent="Save server"});
}

function msgText(m){var text=m.content||"";if(!text&&m.parts&&m.parts.length)text=m.parts.map(function(p){return p.text||(p.name?"["+p.name+"]":"")}).join(" ");return text}
function renderSessions(){
  var rows=state.sessions||[];
  $("#sessionCount").textContent=rows.length+" shown";
  var el=$("#sessionList");
  el.innerHTML="";
  if(!rows.length){el.innerHTML='<div class="empty">No sessions for the active project.</div>';return}
  rows.forEach(function(s){
    var d=document.createElement("div");d.className="item"+(activeSession===s.id?" active":"");
    d.innerHTML='<div class="item-name">'+esc(s.title||"Untitled")+'</div><div class="item-sub">'+esc(fmtTime((s.updated_at||0)*1000))+' · '+fmtNum(s.message_count)+' messages · '+esc(s.last_status||"")+'</div><div class="item-sub mono">'+esc(s.provider||"")+' / '+esc(s.model||"")+' · '+fmtNum(s.total_tokens||0)+' tokens</div>';
    d.addEventListener("click",function(){loadSession(s.id)});el.appendChild(d);
  });
}
function loadSession(id){
  activeSession=id;renderSessions();
  api("/sessions/"+encodeURIComponent(id)).then(function(res){
    var detail=$("#sessionDetail");
    if(!res.conversation){detail.innerHTML='<div class="empty">Session not found.</div>';return}
    var conv=res.conversation;
    detail.innerHTML='<div class="session-head"><div><div class="item-name">'+esc(conv.title)+'</div><div class="item-sub mono">'+esc(conv.id)+' · '+esc(conv.provider)+' · '+esc(conv.model)+' · '+esc(conv.mode)+'</div></div><button class="btn small danger" id="deleteSession">Delete</button></div>'+
      '<div class="chat">'+(conv.messages||[]).map(function(m){return '<div class="chat-msg '+(m.role==="user"?"user":"")+'"><div class="role">'+esc(m.role)+'</div>'+esc(msgText(m))+'</div>'}).join("")+'</div>';
    var db=$("#deleteSession");
    if(db)db.addEventListener("click",function(){if(confirm("Delete this session?"))api("/sessions/"+encodeURIComponent(id),{method:"DELETE"}).then(function(){toast("Session deleted","ok");activeSession=null;$("#sessionDetail").innerHTML='<div class="empty">Select a session to inspect its messages.</div>';refresh()}).catch(function(e){toast(e.message,"err")})});
  }).catch(function(e){toast(e.message,"err")});
}

function renderLogs(){
  var rows=state.logs||[];
  $("#logCount").textContent=rows.length+" events";
  $("#logTable").innerHTML=rows.length?'<div class="table-wrap flush"><table><thead><tr><th>TIME</th><th>LEVEL</th><th>EVENT</th><th>DETAIL</th></tr></thead><tbody>'+rows.map(function(l){return '<tr><td class="mono">'+esc(fmtTime(l.time))+'</td><td>'+statusTag(l.level==="ERROR"?"error":(l.level==="WARN"?"running":l.level))+'</td><td class="mono">'+esc(l.event||"")+'</td><td class="mono">'+esc(JSON.stringify(l.detail||{}))+'</td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">No runtime events yet.</div>';
}

function renderPrompts(){
  var list=$("#promptList");
  var rows=state.prompts||[];
  list.innerHTML="";
  if(!rows.length){list.innerHTML='<div class="empty">No prompts yet.</div>';return}
  rows.forEach(function(p){
    var d=document.createElement("div");d.className="item"+(activePrompt&&activePrompt.id===p.id?" active":"");
    d.innerHTML='<div class="item-name">'+esc(p.name)+' '+tag(p.active?"active":"inactive",p.active?"green":"")+'</div><div class="item-sub mono">'+esc(p.id)+'</div>';
    d.addEventListener("click",function(){loadPrompt(p.id)});list.appendChild(d);
  });
  if(!activePrompt)loadPrompt(rows[0].id);
}
function loadPrompt(id){
  api("/prompts").then(function(res){
    var p=(res.prompts||[]).find(function(x){return x.id===id});
    if(!p)return;
    activePrompt=p;
    $("#promptId").value=p.id;$("#promptName").value=p.name;$("#promptContent").value=p.content;
    $("#promptTitle").textContent=p.name||"Prompt editor";
    $("#promptStatus").textContent=p.active?"active":"inactive";
    $("#promptStatus").className="tag "+(p.active?"green":"");
    renderPrompts();
  }).catch(function(e){toast(e.message,"err")});
}
function renderIdentityForm(identity){
  var active=document.activeElement;
  if(active!==$("#idName")&&active!==$("#idOwner")&&active!==$("#idMeta")){
    $("#idName").value=identity.name||"";
    $("#idOwner").value=identity.owner||"";
    $("#idMeta").value=JSON.stringify(identity.metadata||{},null,2);
  }
  $("#identitySource").textContent=(identity.source||"runtime")+" · "+(identity.owner||"no owner");
  $("#identitySource").className="tag";
}

function renderSettings(){
  var authOn=!!(state.auth&&state.auth.enabled);
  $("#settingsTokenState").textContent=authOn?"token required":"token disabled";
  $("#settingsTokenState").className=authOn?"err":"muted";
  $("#setVersion").textContent="v"+(state.version||"—");
  $("#setStorage").textContent=(state.storage||"sqlite")+" · "+(state.db||"zc.sqlite");
  $("#setWorkspace").textContent=state.workspace||"—";
  $("#setProjectsDir").textContent=state.projects_dir||"—";
  $("#setUptime").textContent=fmtUptime(state.uptime_sec||0);
  $("#setEnvFiles").textContent=(state.env&&state.env.files||[]).join(", ")||"—";
  $("#setDb").textContent=state.db||"zc.sqlite";
  $("#setFrontend").textContent=state.php_url||"—";
  $("#setAdminUrl").textContent=location.origin+"/admin";
  $("#setHealthUrl").textContent=location.origin+"/health";
  $("#settingsFrontendLink").href=state.php_url||"#";
  var env=(state.env&&state.env.entries)||[];
  $("#envTable").innerHTML=env.length?'<div class="table-wrap flush"><table><thead><tr><th>KEY</th><th>VALUE</th><th>SOURCE</th><th>UPDATED</th></tr></thead><tbody>'+env.map(function(e){return '<tr><td class="mono">'+esc(e.key)+'</td><td class="mono">'+(e.secret?tag(e.value||"not set","amber"):esc(e.value==null?"":e.value))+'</td><td>'+esc(e.source||"env")+'</td><td class="mono">'+esc(fmtTime(e.updated))+'</td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">No environment snapshot recorded.</div>';
}

function updateContextCount(){$("#contextCount").textContent=($("#contextContent").value||"").length+" chars"}
function renderContext(){
  var meta=CONTEXT_META[activeContext];
  var result=contextData[activeContext];
  var content=result&&typeof result.content==="string"?result.content:"";
  var hasProject=!!(state&&state.active_project);
  $("#contextTitle").textContent=meta.title;
  $("#contextDesc").textContent=meta.desc;
  var input=$("#contextContent");
  if(document.activeElement!==input)input.value=content;
  input.placeholder=meta.placeholder;
  input.disabled=!hasProject;
  $("#contextSave").disabled=!hasProject;
  $("#contextClear").disabled=!hasProject||!content;
  $("#contextProjectTag").textContent=hasProject?state.active_project.name:"no active project";
  $("#contextProjectTag").className="tag "+(hasProject?"green":"amber");
  $("#contextSaved").textContent=!hasProject?"—":(result&&result.updated?"saved "+fmtTime(result.updated):(content?"stored":"not set"));
  $("#contextSaved").className="tag "+(result&&result.updated?"green":"");
  updateContextCount();
}
function loadContext(){
  if(!state)return;
  if(!state.active_project){contextData={bootstrap:null,state:null,memory:null};renderContext();return}
  api("/context").then(function(res){
    contextData.bootstrap=res.bootstrap||null;
    contextData.state=res.state||null;
    contextData.memory=res.memory||null;
    renderContext();
  }).catch(function(e){toast(e.message,"err")});
}

function refresh(){
  api("/state").then(function(res){state=res;render()}).catch(function(e){
    setStatus("offline","err");
    $("#runtimeTag").textContent="OFFLINE";$("#runtimeTag").className="tag red";
    if(String(e.message).indexOf("401")!==-1)$("#topAuth").textContent="token required";
  });
}

document.querySelectorAll(".nav[data-view]").forEach(function(b){b.addEventListener("click",function(){setTab(b.dataset.view)})});
document.addEventListener("click",function(e){var go=e.target.closest("[data-go]");if(go){e.preventDefault();setTab(go.dataset.go)}});
$("#menuBtn").addEventListener("click",function(){$("#sidebar").classList.toggle("open")});
$("#refreshBtn").addEventListener("click",refresh);
$("#settingsBtn").addEventListener("click",openToken);
$("#tokenClose").addEventListener("click",closeToken);
$("#tokenSave").addEventListener("click",function(){localStorage.setItem("zc_admin_token",$("#adminToken").value.trim());closeToken();toast("Admin token saved","ok");refresh()});
$("#tokenClear").addEventListener("click",function(){localStorage.removeItem("zc_admin_token");$("#adminToken").value="";closeToken();toast("Admin token cleared");refresh()});
$("#tokenModal").addEventListener("click",function(e){if(e.target===this)closeToken()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){closeToken();closeProvider();closeMcp()}});
$("#settingsOpenToken").addEventListener("click",openToken);

$("#createProject").addEventListener("click",function(){
  var name=$("#projectName").value.trim(),path=$("#projectPath").value.trim();
  if(!name){toast("Project name is required","err");return}
  $("#projectStatus").textContent="creating…";
  api("/projects",{method:"POST",body:{name:name,path:path||undefined,type:$("#projectType").value.trim()||"custom"}})
    .then(function(res){$("#projectStatus").textContent="created "+res.project.path;toast("Project created","ok");$("#projectName").value="";$("#projectPath").value="";refresh()})
    .catch(function(e){$("#projectStatus").textContent="failed: "+e.message;toast(e.message,"err")});
});
$("#projectsRefresh").addEventListener("click",refresh);
$("#taskProvider").addEventListener("change",function(){var row=(state.providers||[]).find(function(p){return p.id===$("#taskProvider").value});if(row)$("#taskModel").value=row.default_model||Object.keys(row.models||{})[0]||""});
$("#enableWriteTools").addEventListener("click",function(){
  var names=["write_file","edit_file","replace_in_file"];
  var ids=(state.tools||[]).filter(function(t){return names.indexOf(t.name)!==-1}).map(function(t){return t.id});
  Promise.all(ids.map(function(id){return api("/tools/"+encodeURIComponent(id)+"/toggle",{method:"POST",body:{enabled:true}})})).then(function(){toast("Write tools enabled","ok");refresh()}).catch(function(e){toast(e.message,"err")});
});
$("#runTask").addEventListener("click",function(){
  var message=$("#taskMessage").value.trim();
  if(!message){toast("Task message is required","err");return}
  if(!$("#taskProject").value){toast("Select a project first","err");return}
  var body={project_id:$("#taskProject").value,provider:$("#taskProvider").value,model:$("#taskModel").value.trim(),mode:$("#taskMode").value,message:message,enable_tools:["read_file","list_files","grep","glob","write_file"]};
  var btn=$("#runTask");btn.disabled=true;
  $("#taskStatus").textContent="running…";$("#taskOutput").style.display="block";$("#taskOutput").textContent="waiting for the agent…";
  api("/agent/run",{method:"POST",body:body}).then(function(res){
    $("#taskStatus").textContent=res.ok?"completed":"failed";
    $("#taskOutput").textContent=JSON.stringify({ok:res.ok,conversation_id:res.conversation_id,project:res.project,provider:res.provider,model:res.model,metrics:res.metrics,result:res.result},null,2);
    toast(res.ok?"Agent task completed":"Agent task failed",res.ok?"ok":"err");refresh();
  }).catch(function(e){$("#taskStatus").textContent="failed: "+e.message;$("#taskOutput").textContent=e.message;toast(e.message,"err")}).finally(function(){btn.disabled=false});
});

$("#metricsRefresh").addEventListener("click",refresh);
$("#providersRefresh").addEventListener("click",refresh);
$("#providersTableRefresh").addEventListener("click",refresh);
$("#providerSearch").addEventListener("input",renderProviders);
$("#addProviderBtn").addEventListener("click",function(){openProvider(null)});
$("#providerClose").addEventListener("click",closeProvider);
$("#providerCancel").addEventListener("click",closeProvider);
$("#providerModal").addEventListener("click",function(e){if(e.target===this)closeProvider()});
$("#saveProvider").addEventListener("click",saveProviderAdmin);
$("#testProvider").addEventListener("click",function(){testProvider($("#pvId").value.trim())});
$("#syncProviders").addEventListener("click",function(){
  var btn=this;btn.disabled=true;var label=btn.textContent;btn.textContent="Syncing…";
  api("/providers/sync",{method:"POST",body:{}})
    .then(function(res){toast("Synced "+res.synced+" of "+res.total+" active providers"+(res.failed?" · "+res.failed+" failed":""),res.failed?"err":"ok");refresh()})
    .catch(function(e){toast(e.message,"err")})
    .then(function(){btn.disabled=false;btn.textContent=label});
});

$("#toolsRefresh").addEventListener("click",refresh);
$("#toolSearch").addEventListener("input",renderTools);
$("#runTool").addEventListener("click",function(){
  var input={};try{input=JSON.parse($("#runToolInput").value||"{}")}catch(e){toast("Arguments are not valid JSON","err");return}
  $("#runToolStatus").textContent="running…";$("#runToolOutput").style.display="block";$("#runToolOutput").textContent="";
  api("/tools/run",{method:"POST",body:{name:$("#runToolName").value,input:input}})
    .then(function(res){$("#runToolStatus").textContent=res.ok?"ok":"failed";$("#runToolOutput").textContent=JSON.stringify(res,null,2)})
    .catch(function(e){$("#runToolStatus").textContent="failed";$("#runToolOutput").textContent=e.message});
});

$("#addMcpBtn").addEventListener("click",function(){openMcp(null)});
$("#mcpModalClose").addEventListener("click",closeMcp);
$("#mcpCancel").addEventListener("click",closeMcp);
$("#mcpModal").addEventListener("click",function(e){if(e.target===this)closeMcp()});
$("#saveMcp").addEventListener("click",saveMcpAdmin);
$("#mcpRefresh").addEventListener("click",refresh);
$("#sessionsRefresh").addEventListener("click",refresh);
$("#logsRefresh").addEventListener("click",refresh);

$("#promptsRefresh").addEventListener("click",refresh);
$("#newPrompt").addEventListener("click",function(){activePrompt={id:"",name:"New prompt",content:"",active:0};$("#promptId").value="";$("#promptName").value="New prompt";$("#promptContent").value="";$("#promptTitle").textContent="New prompt";$("#promptStatus").textContent="unsaved";$("#promptStatus").className="tag";renderPrompts()});
$("#savePrompt").addEventListener("click",function(){
  api("/prompts",{method:"POST",body:{id:activePrompt&&activePrompt.id?activePrompt.id:undefined,name:$("#promptName").value,content:$("#promptContent").value}})
    .then(function(res){toast("Prompt saved","ok");activePrompt=res.prompt;refresh()}).catch(function(e){toast(e.message,"err")});
});
$("#activatePrompt").addEventListener("click",function(){if(!activePrompt||!activePrompt.id)return;api("/prompts/"+encodeURIComponent(activePrompt.id)+"/activate",{method:"POST",body:{}}).then(function(){toast("Prompt activated","ok");refresh()}).catch(function(e){toast(e.message,"err")})});
$("#deletePrompt").addEventListener("click",function(){if(!activePrompt||!activePrompt.id)return;if(!confirm("Delete this prompt?"))return;api("/prompts/"+encodeURIComponent(activePrompt.id),{method:"DELETE"}).then(function(){toast("Prompt deleted","ok");activePrompt=null;refresh()}).catch(function(e){toast(e.message,"err")})});
$("#saveIdentity").addEventListener("click",function(){
  var meta={};try{meta=JSON.parse($("#idMeta").value||"{}")}catch(e){toast("Metadata is not valid JSON","err");return}
  api("/identity",{method:"POST",body:{name:$("#idName").value,owner:$("#idOwner").value,metadata:meta}})
    .then(function(){toast("Identity saved","ok");refresh()}).catch(function(e){toast(e.message,"err")});
});

$("#settingsRefresh").addEventListener("click",refresh);
document.querySelectorAll("[data-context]").forEach(function(b){b.addEventListener("click",function(){
  activeContext=b.dataset.context;
  document.querySelectorAll("[data-context]").forEach(function(x){x.classList.toggle("active",x===b)});
  renderContext();
})});
$("#contextRefresh").addEventListener("click",loadContext);
$("#contextContent").addEventListener("input",updateContextCount);
$("#contextSave").addEventListener("click",function(){
  if(!state||!state.active_project){toast("Create and activate a project first","err");return}
  api("/context/"+encodeURIComponent(activeContext),{method:"POST",body:{content:$("#contextContent").value}}).then(function(res){
    if(res.success===false)throw new Error(res.error||"save failed");
    contextData[activeContext]=res;toast("Context saved","ok");renderContext();
  }).catch(function(e){toast(e.message,"err")});
});
$("#contextClear").addEventListener("click",function(){
  if(!state||!state.active_project)return;
  if(!confirm("Clear this context for the active project?"))return;
  api("/context/"+encodeURIComponent(activeContext),{method:"DELETE"}).then(function(res){
    if(res.success===false)throw new Error(res.error||"clear failed");
    contextData[activeContext]=res;toast("Context cleared","ok");renderContext();
  }).catch(function(e){toast(e.message,"err")});
});

var initial=(location.hash||"").replace("#","");
refresh();
setInterval(refresh,6000);
if(initial)setTimeout(function(){setTab(initial)},40);
})();`;
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > 2 * 1024 * 1024) {
        reject(new Error("body too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function send(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(payload),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(payload);
}

function create(core) {
  return {
    page: pageHtml,
    clientScript,
    async handle(req, res, url) {
      const route = url.pathname.replace(/\/+$/, "");
      const suffix = route.slice("/api/admin".length) || "/";
      const method = req.method || "GET";
      try {
        if (method === "GET" && (suffix === "/state" || suffix === "/")) {
          return send(res, 200, { ok: true, ...core.state() });
        }
        if (method === "GET" && suffix === "/metrics") {
          return send(res, 200, { ok: true, ...core.metrics() });
        }
        if (method === "GET" && suffix === "/requests") {
          return send(res, 200, { ok: true, requests: core.requests() });
        }
        if (method === "GET" && suffix === "/context") {
          const bundle = {};
          for (const kind of ["bootstrap", "state", "memory"]) bundle[kind] = core.context(kind);
          return send(res, 200, { ok: true, ...bundle });
        }
        const contextMatch = suffix.match(/^\/context\/([^/]+)$/);
        if (method === "POST" && contextMatch) {
          const body = await readJson(req);
          return send(res, 200, core.saveContext(decodeURIComponent(contextMatch[1]), body.content));
        }
        if (method === "DELETE" && contextMatch) {
          return send(res, 200, core.clearContext(decodeURIComponent(contextMatch[1])));
        }
        if (method === "POST" && suffix === "/projects") {
          const body = await readJson(req);
          const project = core.createProject(body);
          return send(res, 200, { ok: true, project });
        }
        let projectMatch = suffix.match(/^\/projects\/([^/]+)\/(activate|close)$/);
        if (method === "POST" && projectMatch) {
          const id = decodeURIComponent(projectMatch[1]);
          const action = projectMatch[2];
          if (action === "activate") {
            const project = core.activateProject(id);
            return send(res, project ? 200 : 404, project ? { ok: true, project } : { ok: false, error: "project not found" });
          }
          const ok = core.closeProject(id);
          return send(res, ok ? 200 : 404, ok ? { ok: true } : { ok: false, error: "project not found" });
        }
        projectMatch = suffix.match(/^\/projects\/([^/]+)$/);
        if (method === "DELETE" && projectMatch) {
          const ok = core.deleteProject(decodeURIComponent(projectMatch[1]));
          return send(res, ok ? 200 : 404, ok ? { ok: true } : { ok: false, error: "project not found" });
        }
        if (method === "POST" && suffix === "/agent/run") {
          const body = await readJson(req);
          const result = await core.runTask(body);
          return send(res, 200, { ok: !!result.ok, ...result });
        }
        if (method === "GET" && suffix === "/prompts") {
          return send(res, 200, { ok: true, prompts: core.listPrompts() });
        }
        if (method === "POST" && suffix === "/prompts") {
          const body = await readJson(req);
          const prompt = core.savePrompt(body);
          return send(res, 200, { ok: true, prompt });
        }
        let match = suffix.match(/^\/prompts\/([^/]+)\/activate$/);
        if (method === "POST" && match) {
          const ok = core.activatePrompt(decodeURIComponent(match[1]));
          return send(res, 200, ok ? { ok: true } : { ok: false, error: "prompt not found" });
        }
        match = suffix.match(/^\/prompts\/([^/]+)$/);
        if (method === "DELETE" && match) {
          const ok = core.deletePrompt(decodeURIComponent(match[1]));
          return send(res, 200, ok ? { ok: true } : { ok: false, error: "active or missing prompt cannot be deleted" });
        }
        if (method === "GET" && suffix === "/providers") {
          return send(res, 200, { ok: true, providers: core.providers() });
        }
        if (method === "POST" && suffix === "/providers/test") {
          const body = await readJson(req);
          const result = await core.testProvider(body);
          return send(res, 200, { ok: !!result.ok, ...result });
        }
        if (method === "POST" && suffix === "/providers/chat") {
          const body = await readJson(req);
          const result = await core.chatProvider(body);
          return send(res, 200, result);
        }
        if (method === "POST" && suffix === "/providers/sync") {
          const result = await core.syncProviderCatalog();
          return send(res, 200, result);
        }
        match = suffix.match(/^\/providers\/([^/]+)\/toggle$/);
        if (method === "POST" && match) {
          const body = await readJson(req);
          const provider = core.toggleProvider(decodeURIComponent(match[1]), !!body.enabled);
          return send(res, provider ? 200 : 404, provider ? { ok: true, provider } : { ok: false, error: "provider not found" });
        }
        if (method === "POST" && suffix === "/providers") {
          const body = await readJson(req);
          const provider = core.saveProvider(body);
          return send(res, 200, { ok: true, provider });
        }
        match = suffix.match(/^\/providers\/([^/]+)$/);
        if (method === "DELETE" && match) {
          const ok = core.deleteProvider(decodeURIComponent(match[1]));
          return send(res, 200, ok ? { ok: true } : { ok: false, error: "provider not found" });
        }
        if (method === "GET" && suffix === "/tools") {
          return send(res, 200, { ok: true, tools: core.tools() });
        }
        match = suffix.match(/^\/tools\/([^/]+)\/toggle$/);
        if (method === "POST" && match) {
          const body = await readJson(req);
          const ok = core.setToolEnabled(decodeURIComponent(match[1]), !!body.enabled);
          return send(res, 200, ok ? { ok: true } : { ok: false, error: "tool not found" });
        }
        if (method === "POST" && suffix === "/tools/run") {
          const body = await readJson(req);
          const result = await core.runTool(body.name, body.input);
          return send(res, 200, { ok: !!result.ok, ...result });
        }
        if (method === "GET" && suffix === "/mcp") {
          return send(res, 200, { ok: true, mcp: core.mcp() });
        }
        if (method === "POST" && suffix === "/mcp") {
          const body = await readJson(req);
          const server = core.addMcp(body);
          return send(res, 200, { ok: true, mcp: server });
        }
        match = suffix.match(/^\/mcp\/([^/]+)\/connect$/);
        if (method === "POST" && match) {
          const result = await core.connectMcp(decodeURIComponent(match[1]));
          return send(res, 200, { ok: !!result.ok, ...result });
        }
        match = suffix.match(/^\/mcp\/([^/]+)\/refresh$/);
        if (method === "POST" && match) {
          const result = await core.refreshMcp(decodeURIComponent(match[1]));
          return send(res, 200, { ok: !!result.ok, ...result });
        }
        match = suffix.match(/^\/mcp\/([^/]+)\/toggle$/);
        if (method === "POST" && match) {
          const body = await readJson(req);
          const ok = core.setMcpEnabled(decodeURIComponent(match[1]), !!body.enabled);
          return send(res, 200, ok ? { ok: true } : { ok: false, error: "MCP server not found" });
        }
        match = suffix.match(/^\/mcp\/([^/]+)$/);
        if (method === "DELETE" && match) {
          const ok = core.deleteMcp(decodeURIComponent(match[1]));
          return send(res, 200, ok ? { ok: true } : { ok: false, error: "MCP server not found" });
        }
        if (method === "PATCH" && match) {
          const body = await readJson(req);
          const server = core.updateMcp(decodeURIComponent(match[1]), body);
          return send(res, 200, { ok: !!server, mcp: server });
        }
        if (method === "GET" && suffix === "/sessions") {
          return send(res, 200, { ok: true, sessions: core.sessions() });
        }
        match = suffix.match(/^\/sessions\/([^/]+)$/);
        if (method === "GET" && match) {
          return send(res, 200, { ok: true, conversation: core.conversation(decodeURIComponent(match[1])) });
        }
        if (method === "DELETE" && match) {
          const ok = core.deleteConversation(decodeURIComponent(match[1]));
          return send(res, 200, ok ? { ok: true } : { ok: false, error: "session not found" });
        }
        if (method === "GET" && suffix === "/logs") {
          return send(res, 200, { ok: true, logs: core.state().logs });
        }
        return send(res, 404, { ok: false, error: "unknown admin route: " + method + " " + suffix });
      } catch (error) {
        return send(res, error.status || 500, { ok: false, error: error.message || String(error) });
      }
    },
  };
}

module.exports = { create, pageHtml, clientScript, esc };
