<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Z-Evo Editor</title>
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github.min.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/marked/12.0.2/marked.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.1.6/purify.min.js"></script>
<style>
/* ===== Tokens ===== */
:root{
  --bg:#ffffff;--side:#fbfbfb;--line:#e7e7e7;--line2:#f0f0f0;
  --t1:#171717;--t2:#525252;--t3:#a3a3a3;
  --blue:#2563eb;--green:#16a34a;--red:#dc2626;
  --sans:ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;
  --mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
  --sb:248px;--fp:432px;--hh:46px;
}
[data-cs="dark"]{
  --bg:#141414;--side:#1a1a1a;--line:#2e2e2e;--line2:#262626;
  --t1:#f5f5f5;--t2:#a3a3a3;--t3:#737373;
}
*{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%}
body{font-family:var(--sans);font-size:13px;background:var(--bg);color:var(--t1);-webkit-font-smoothing:antialiased}
button{font-family:var(--sans);cursor:pointer;background:none;border:none;color:inherit}
input,select,textarea{font-family:var(--sans);color:var(--t1)}
::-webkit-scrollbar{width:6px;height:6px}
::-webkit-scrollbar-thumb{background:var(--line);border-radius:99px}

/* ===== App frame ===== */
#app{display:flex;height:100vh;overflow:hidden}
#app.hidden{display:none}

/* ===== Sidebar ===== */
#sidebar{width:var(--sb);flex:0 0 var(--sb);background:var(--side);border-right:1px solid var(--line);display:flex;flex-direction:column;padding:14px 12px;overflow:hidden}
.wordmark{height:38px;display:flex;align-items:center;gap:9px;margin-bottom:14px;padding:0 2px}
.wordmark img{width:32px;height:32px;display:block}
.wordmark .wm-name{font-size:15px;font-weight:700;letter-spacing:-.01em}
.wordmark .wm-name span{color:var(--blue)}
.nav-item{display:flex;align-items:center;gap:10px;width:100%;padding:7px 8px;font-size:13px;color:var(--t1);border-radius:6px;text-align:left}
.nav-item:hover{background:#f5f5f5}
[data-cs="dark"] .nav-item:hover{background:#262626}
.nav-item .ic{width:15px;text-align:center;color:var(--t2);font-size:12px;flex:0 0 15px}
.nav-item.demo{color:var(--t3);cursor:not-allowed}
.nav-item .tag{margin-left:auto;font-size:9px;letter-spacing:.06em;border:1px solid var(--line);border-radius:4px;padding:2px 6px;color:var(--t3)}
.side-search{margin:10px 0 4px;position:relative}
.side-search input{width:100%;height:32px;border:1px solid var(--line);border-radius:7px;background:var(--bg);padding:0 10px 0 28px;font-size:12.5px;outline:none}
.side-search input:focus{border-color:var(--blue)}
.side-search .sic{position:absolute;left:9px;top:50%;transform:translateY(-50%);color:var(--t3);font-size:12px}
.sec-label{font-size:11px;color:var(--t3);margin:16px 8px 6px}
#sessionList{flex:1;overflow-y:auto;min-height:0}
.day-sep{font-size:11px;color:var(--t3);margin:12px 8px 4px}
.session-item{display:flex;align-items:center;gap:8px;padding:6px 8px;font-size:12.5px;color:var(--t2);border-radius:6px;cursor:pointer;white-space:nowrap}
.session-item:hover{background:#f5f5f5}
[data-cs="dark"] .session-item:hover{background:#262626}
.session-item.active{background:#eef4ff;color:var(--t1)}
[data-cs="dark"] .session-item.active{background:#1e2a44}
.session-item .st{flex:1;overflow:hidden;text-overflow:ellipsis}
.session-item .dot{width:6px;height:6px;border-radius:50%;background:var(--green);flex:0 0 6px;display:none}
.session-item.unread .dot{display:block}
.session-item .del{color:var(--t3);font-size:13px;display:none;padding:0 2px}
.session-item:hover .del{display:block}
.side-foot{border-top:1px solid var(--line);padding-top:10px;margin-top:10px}
.settings-row{display:flex;align-items:center;gap:9px;width:100%;padding:7px 8px;font-size:12.5px;color:var(--t2);border-radius:6px;text-align:left}
.settings-row:hover{background:#f5f5f5}
[data-cs="dark"] .settings-row:hover{background:#262626}
.settings-row img{width:20px;height:20px;display:block}
.settings-row .gear{margin-left:auto;font-size:14px}

/* ===== Main column ===== */
#main{flex:1;display:flex;flex-direction:column;min-width:0;background:var(--bg)}
#header{height:var(--hh);flex:0 0 var(--hh);display:flex;align-items:center;gap:9px;padding:0 18px;border-bottom:1px solid var(--line);font-size:13px;font-weight:600}
#header .h-title{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#header .h-dots{color:var(--t3);font-weight:400}
#header .h-right{margin-left:auto;display:flex;align-items:center;gap:7px}
.h-select{height:29px;border:1px solid var(--line);border-radius:7px;background:var(--bg);font-size:12px;padding:0 6px;max-width:190px}
.icon-btn{width:30px;height:30px;border:1px solid transparent;border-radius:7px;display:flex;align-items:center;justify-content:center;color:var(--t2);font-size:14px}
.icon-btn:hover{border-color:var(--line);background:#f5f5f5;color:var(--t1)}
[data-cs="dark"] .icon-btn:hover{background:#262626}
.icon-btn.active{border-color:var(--line);background:#f5f5f5;color:var(--t1)}
[data-cs="dark"] .icon-btn.active{background:#262626}
#menuBtn{display:none}

/* ===== Stream ===== */
#streamWrap{flex:1;overflow-y:auto;min-height:0}
#stream{max-width:880px;margin:0 auto;padding:22px 26px}
.empty-state{text-align:center;padding:90px 20px;color:var(--t2)}
.empty-state .es-logo{width:52px;height:52px;margin:0 auto 14px;display:block}
.empty-state h1{font-size:17px;font-weight:700;color:var(--t1);margin-bottom:8px}
.empty-state p{font-size:12.5px;line-height:1.7}
.msg{margin-bottom:18px}
.msg.user{display:flex;justify-content:flex-end}
.msg.user .bubble{background:var(--blue);color:#fff;border-radius:10px;border-bottom-right-radius:4px;padding:9px 13px;font-size:13px;max-width:75%;white-space:pre-wrap;word-break:break-word}
.msg .md{font-size:13px;line-height:1.65}
.msg .md h1,.msg .md h2,.msg .md h3{font-size:13px;font-weight:700;margin:16px 0 7px}
.msg .md h1:first-child,.msg .md h2:first-child,.msg .md h3:first-child{margin-top:0}
.msg .md p{margin-bottom:8px}
.msg .md ul,.msg .md ol{margin:0 0 10px 18px}
.msg .md li{margin-bottom:4px}
.msg .md code{font-family:var(--mono);font-size:11.5px;background:#f5f5f5;padding:1px 6px;border-radius:4px}
[data-cs="dark"] .msg .md code{background:#262626}
.msg .md pre{background:#fafafa;border:1px solid var(--line);border-radius:8px;padding:12px;overflow-x:auto;margin-bottom:10px}
[data-cs="dark"] .msg .md pre{background:#1a1a1a}
.msg .md pre code{background:none;padding:0;font-size:11.5px}
.msg .md a{color:var(--blue)}
.msg .md table{border-collapse:collapse;margin-bottom:10px;font-size:12px}
.msg .md th,.msg .md td{border:1px solid var(--line);padding:5px 9px;text-align:left}
.think{border:1px solid var(--line);border-radius:10px;background:#fafafa;padding:11px 14px;margin-bottom:14px}
[data-cs="dark"] .think{background:#1a1a1a}
.think-head{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;color:var(--t2);cursor:pointer;user-select:none}
.think-head .meta{margin-left:auto;font-weight:400;color:var(--t3);font-size:11px}
.think-body{margin-top:8px;font-family:var(--mono);font-size:11px;line-height:1.85;color:var(--t2);white-space:pre-wrap;word-break:break-word}
.think.closed .think-body{display:none}
.tool-block{border:1px solid var(--line);border-left:3px solid var(--blue);border-radius:8px;margin:10px 0;overflow:hidden}
.tool-head{display:flex;align-items:center;gap:9px;padding:8px 12px;cursor:pointer;font-size:12px}
.tool-name{font-family:var(--mono);font-weight:600;color:var(--blue)}
.tool-preview{font-family:var(--mono);font-size:11px;color:var(--t3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}
.tool-status{margin-left:auto;font-size:10px;color:var(--t3);flex:0 0 auto}
.tool-body{display:none;font-family:var(--mono);font-size:11px;line-height:1.7;color:var(--t2);padding:10px 12px;border-top:1px solid var(--line2);white-space:pre-wrap;word-break:break-word;max-height:320px;overflow-y:auto}
.tool-block.open .tool-body{display:block}
.file-card{display:flex;align-items:center;gap:11px;border:1px solid var(--line);border-radius:10px;padding:11px 13px;margin:10px 0;background:var(--bg)}
.file-tile{width:32px;height:32px;background:var(--blue);color:#fff;border-radius:7px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:10px;flex:0 0 32px}
.file-tile.plain{background:#fafafa;color:var(--t2);border:1px solid var(--line)}
[data-cs="dark"] .file-tile.plain{background:#1a1a1a}
.file-card .fn{font-size:12.5px;font-weight:600;font-family:var(--mono)}
.file-card .ft{font-size:10.5px;color:var(--t3)}
.file-card .dots{margin-left:auto;color:var(--t3)}
.edit-card{border:1px solid var(--line);border-radius:10px;background:var(--bg);margin:10px 0}
.edit-head{display:flex;align-items:center;gap:11px;padding:11px 13px}
.edit-head .et{font-size:12.5px;font-weight:600}
.edit-head .nums{font-size:11px}
.edit-head .acts{margin-left:auto;display:flex;gap:9px;align-items:center}
.plus{color:var(--green)} .minus{color:var(--red)}
.undo-btn{font-size:12px;color:var(--t2)}
.review-btn{height:28px;padding:0 13px;border:1px solid var(--line);background:var(--bg);border-radius:7px;font-size:12px;font-weight:500}
.edit-row{display:flex;align-items:center;gap:10px;padding:9px 13px;border-top:1px solid var(--line);font-family:var(--mono);font-size:11px;color:var(--t2);cursor:pointer}
.edit-row .chev{margin:0 auto;color:var(--t3)}
.q-card{border:1px solid var(--line);border-radius:10px;padding:13px 15px;margin:10px 0;background:#fafafa}
[data-cs="dark"] .q-card{background:#1a1a1a}
.q-card .q-text{font-size:13px;font-weight:600;margin-bottom:10px}
.q-opt{display:block;width:100%;text-align:left;border:1px solid var(--line);border-radius:7px;padding:8px 11px;margin-bottom:7px;font-size:12.5px;background:var(--bg)}
.q-opt:hover{border-color:var(--blue)}
.q-custom{display:flex;gap:8px;margin-top:6px}
.q-custom input{flex:1;height:32px;border:1px solid var(--line);border-radius:7px;padding:0 10px;font-size:12.5px;background:var(--bg);outline:none}
.btn{height:32px;padding:0 14px;border:1px solid var(--line);border-radius:7px;font-size:12.5px;font-weight:500;background:var(--bg)}
.btn.primary{background:var(--blue);border-color:var(--blue);color:#fff}
.btn.danger{color:var(--red)}
.err-box{border:1px solid var(--red);border-radius:8px;padding:10px 13px;color:var(--red);font-size:12.5px;margin:10px 0}

/* ===== Composer ===== */
#composerWrap{flex:0 0 auto;padding:0 26px 10px;max-width:880px;width:100%;margin:0 auto}
#attachBar{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px}
.attach-chip{display:flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:99px;padding:3px 10px;font-size:11px;color:var(--t2)}
.attach-chip button{color:var(--t3);font-size:12px}
#composer{border:1px solid var(--line);border-radius:12px;background:var(--bg)}
#input{width:100%;border:none;outline:none;resize:none;padding:13px 15px;font-size:13px;min-height:50px;max-height:180px;background:transparent}
#input::placeholder{color:var(--t3)}
.composer-toolbar{display:flex;align-items:center;gap:7px;padding:7px 9px}
.plus-btn{width:27px;height:27px;border:1px solid var(--line);border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--t2);font-size:14px;flex:0 0 27px}
.tool-btn{height:29px;padding:0 10px;color:var(--t2);font-size:12px;display:flex;align-items:center;gap:6px;border-radius:7px}
.tool-btn:hover{background:#f5f5f5}
[data-cs="dark"] .tool-btn:hover{background:#262626}
.tool-btn.bordered{border:1px solid var(--line)}
.tool-btn select{border:none;background:none;font-size:12px;color:var(--t2);outline:none;cursor:pointer}
#sendBtn{margin-left:auto;width:32px;height:32px;background:var(--green);color:#fff;border-radius:8px;font-size:15px;display:flex;align-items:center;justify-content:center;flex:0 0 32px}
#sendBtn:hover{background:#15803d}
#sendBtn.stop{background:var(--red)}
#chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.chip{font-size:11px;border:1px solid var(--line);border-radius:99px;padding:3px 9px;color:var(--t2)}
.chip:hover{border-color:var(--blue);color:var(--blue)}

/* ===== Status bar ===== */
#statusBar{flex:0 0 32px;display:flex;align-items:center;gap:18px;padding:0 16px;border-top:1px solid var(--line);font-size:11px;color:var(--t2);background:var(--bg);overflow-x:auto;white-space:nowrap}
#statusBar .sb-right{margin-left:auto;display:flex;align-items:center;gap:9px}
.ctx-bar{width:110px;height:4px;background:#e7e7e7;border-radius:99px;flex:0 0 110px}
[data-cs="dark"] .ctx-bar{background:#2e2e2e}
.ctx-bar i{display:block;height:100%;width:0%;background:#a3a3a3;border-radius:99px}
.status-dot{width:7px;height:7px;border-radius:50%;background:var(--green);display:inline-block}
.status-dot.busy{background:#f59e0b}

/* ===== File panel ===== */
#filePanel{width:var(--fp);flex:0 0 var(--fp);background:var(--bg);border-left:1px solid var(--line);display:none;flex-direction:column;min-height:0}
#filePanel.open{display:flex}
.fp-head{height:46px;flex:0 0 46px;display:flex;align-items:center;gap:10px;padding:0 14px;border-bottom:1px solid var(--line);font-size:12.5px;font-weight:600}
.fp-head .x{margin-left:auto;color:var(--t3);font-size:15px}
.fp-section{font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--t3);padding:12px 14px 6px}
.fp-file{display:flex;align-items:center;gap:9px;padding:9px 14px;font-family:var(--mono);font-size:11.5px;color:var(--t2);border-bottom:1px solid var(--line2);cursor:pointer;width:100%;text-align:left}
.fp-file:hover{background:#f5f9ff}
[data-cs="dark"] .fp-file:hover{background:#1e2a44}
.fp-file.active{background:#f5f9ff;color:var(--t1)}
[data-cs="dark"] .fp-file.active{background:#1e2a44}
.fp-file .nums{margin-left:auto;font-size:11px}
.fp-empty{padding:14px;font-size:12px;color:var(--t3);text-align:center}
.diff-head{padding:10px 14px;font-family:var(--mono);font-size:11.5px;border-bottom:1px solid var(--line);display:flex;gap:10px;align-items:center}
.diff-head .mode{margin-left:auto;display:flex;border:1px solid var(--line);border-radius:6px;overflow:hidden}
.diff-head .mode button{padding:3px 9px;font-size:10.5px;color:var(--t2)}
.diff-head .mode button.on{background:#171717;color:#fff}
[data-cs="dark"] .diff-head .mode button.on{background:#f5f5f5;color:#171717}
#diffBody{flex:1;overflow:auto;min-height:0}
.diff{font-family:var(--mono);font-size:11px;line-height:1.75}
.dl{padding:1px 14px;white-space:pre;color:var(--t2)}
.dl.add{background:#e9f9ef;color:#14532d}
.dl.del{background:#fdecec;color:#7f1d1d}
.dl.hunk{background:#f5f5f5;color:var(--t3)}
[data-cs="dark"] .dl.add{background:rgba(22,163,74,.14);color:#86efac}
[data-cs="dark"] .dl.del{background:rgba(220,38,38,.14);color:#fca5a5}
[data-cs="dark"] .dl.hunk{background:#262626}
.diff-split{display:flex}
.diff-split .col{flex:1;min-width:0;overflow-x:auto}
.diff-split .col:first-child{border-right:1px solid var(--line)}
.diff-split .col-head{padding:4px 8px;font-size:11px;color:var(--t3);border-bottom:1px solid var(--line);font-weight:500}

/* ===== Settings ===== */
#settings{display:none;height:100vh}
#settings.open{display:flex}
#setNav{width:262px;flex:0 0 262px;border-right:1px solid var(--line);padding:16px 12px;overflow-y:auto;background:var(--side);display:flex;flex-direction:column}
.set-nav-head{display:flex;align-items:center;gap:9px;padding:2px 8px 14px;font-size:13px;font-weight:700}
.set-nav-head img{width:26px;height:26px;display:block}
.set-nav-sec{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--t3);margin:14px 8px 6px}
.set-nav-item{display:flex;align-items:center;gap:10px;padding:8px;font-size:13px;color:var(--t2);border-radius:7px;cursor:pointer;width:100%;text-align:left}
.set-nav-item:hover{background:#f5f5f5;color:var(--t1)}
[data-cs="dark"] .set-nav-item:hover{background:#262626}
.set-nav-item.active{background:#f5f5f5;color:var(--t1);font-weight:600}
[data-cs="dark"] .set-nav-item.active{background:#262626}
.set-nav-item .beta{margin-left:auto;font-size:9px;border:1px solid var(--blue);color:var(--blue);border-radius:4px;padding:1px 5px}
#setMain{flex:1;overflow-y:auto;padding:24px 32px;min-width:0}
.set-section{display:none;max-width:780px}
.set-section.active{display:block}
.set-section h2{font-size:16px;font-weight:700;margin-bottom:6px}
.set-section .sub{font-size:12.5px;color:var(--t2);margin-bottom:16px}
.set-top{display:flex;align-items:center;margin-bottom:4px}
.set-top .x{margin-left:auto;color:var(--t3);font-size:16px}
.model-search{width:100%;height:34px;border:1px solid var(--line);border-radius:7px;padding:0 12px;font-size:12.5px;background:var(--bg);outline:none;margin-bottom:8px}
.model-row{display:flex;align-items:center;gap:12px;padding:12px 4px;border-bottom:1px solid var(--line2)}
.model-row .m-name{font-size:13px;font-weight:600}
.model-row .m-sub{font-size:11px;color:var(--t3);margin-top:2px}
.badge{font-size:9px;letter-spacing:.05em;border:1px solid var(--line);border-radius:4px;padding:2px 6px;color:var(--t2);text-align:center;line-height:1.4}
.ctx-label{font-size:10px;color:var(--t3);text-align:center;line-height:1.4}
.toggle{width:34px;height:20px;border-radius:5px;background:#d4d4d4;position:relative;cursor:pointer;flex:0 0 34px;padding:0}
.toggle i{position:absolute;top:3px;left:3px;width:14px;height:14px;border-radius:3px;background:#fff;display:block;transition:left .15s}
.toggle.on{background:var(--blue)}
.toggle.on i{left:17px}
.provider-card{border:1px solid var(--line);border-radius:10px;padding:14px 16px;margin-bottom:10px}
.provider-card .p-name{font-size:13px;font-weight:600}
.provider-card .p-meta{font-size:11.5px;color:var(--t3);margin-top:3px}
.act-row{display:flex;align-items:center;gap:12px;padding:12px 4px;border-bottom:1px solid var(--line2);font-size:13px}
.act-row .btn{margin-left:auto}
.demo-box{border:1px dashed var(--line);border-radius:10px;padding:16px;color:var(--t2);font-size:12.5px;line-height:1.7}
.stat-pre{font-family:var(--mono);font-size:11.5px;line-height:1.7;color:var(--t2);white-space:pre-wrap;word-break:break-word}
.kb-row{display:flex;justify-content:space-between;padding:8px 4px;border-bottom:1px solid var(--line2);font-size:12.5px}
.kb-row kbd{font-family:var(--mono);font-size:11px;background:#f5f5f5;border:1px solid var(--line);border-radius:4px;padding:1px 6px}
[data-cs="dark"] .kb-row kbd{background:#262626}

/* ===== Modals and toast ===== */
.modal{display:none;position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:300;align-items:center;justify-content:center}
.modal.open{display:flex}
.modal-box{background:var(--bg);border-radius:10px;width:440px;max-width:94vw;max-height:88vh;overflow-y:auto;padding:20px}
.modal-box h3{font-size:15px;font-weight:700;margin-bottom:8px}
.modal-box .m-sub{font-size:12.5px;color:var(--t2);margin-bottom:12px}
.modal-box pre{font-family:var(--mono);font-size:11.5px;background:#fafafa;border:1px solid var(--line);border-radius:8px;padding:10px;white-space:pre-wrap;word-break:break-word;max-height:240px;overflow-y:auto;margin-bottom:14px}
[data-cs="dark"] .modal-box pre{background:#1a1a1a}
.modal-actions{display:flex;gap:8px;justify-content:flex-end}
.proj-item{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:10px 12px;border:1px solid var(--line);border-radius:8px;margin-bottom:8px;font-size:13px}
.proj-item:hover{border-color:var(--blue)}
.proj-item .p-path{font-size:11px;color:var(--t3);font-family:var(--mono)}
.form-row{margin-bottom:10px}
.form-row label{display:block;font-size:12px;color:var(--t2);margin-bottom:4px}
.form-row input{width:100%;height:34px;border:1px solid var(--line);border-radius:7px;padding:0 10px;font-size:13px;background:var(--bg);outline:none}
#toast{position:fixed;bottom:22px;left:50%;transform:translateX(-50%);background:#171717;color:#fff;font-size:12.5px;padding:9px 16px;border-radius:8px;display:none;z-index:400;max-width:90vw}
#toast.show{display:block}
#toast.err{background:var(--red)}
#toast.warn{background:#b45309}

/* ===== Responsive ===== */
@media (max-width:1100px){
  #filePanel{position:fixed;right:0;top:0;height:100vh;z-index:200;box-shadow:0 12px 40px rgba(0,0,0,.14);max-width:92vw}
}
@media (max-width:768px){
  #sidebar{position:fixed;left:0;top:0;height:100vh;z-index:250;transform:translateX(-100%);transition:transform .25s ease;box-shadow:0 12px 40px rgba(0,0,0,.14)}
  #sidebar.open{transform:translateX(0)}
  #menuBtn{display:flex}
  #stream{padding:14px}
  #composerWrap{padding:0 12px 10px}
  #header{padding:0 10px}
  .h-select{max-width:120px}
  #filePanel{width:100%;max-width:100%}
  #settings{flex-direction:column}
  #setNav{width:100%;flex:none;max-height:40vh;border-right:none;border-bottom:1px solid var(--line)}
  #setMain{padding:18px 16px}
  .msg.user .bubble{max-width:88%}
}
</style>
</head>
<body>
<!-- ===== App ===== -->
<div id="app">
  <aside id="sidebar">
    <div class="wordmark">
      <img src="/assets/favicon.svg" alt="">
      <span class="wm-name">Z-Evo <span>Editor</span></span>
    </div>
    <button class="nav-item" id="navNew"><span class="ic">&#9998;</span>New Task</button>
    <button class="nav-item" id="navProjects"><span class="ic">&#9656;</span>Projects</button>
    <button class="nav-item demo" id="navDiscussion" title="Demo - discussion threads are not in the backend yet"><span class="ic">&#128172;</span>Discussion<span class="tag">DEMO</span></button>
    <button class="nav-item" id="navSearch"><span class="ic">&#8981;</span>Search</button>
    <div class="side-search">
      <span class="sic">&#8981;</span>
      <input type="text" id="searchInput" placeholder="Search sessions..." autocomplete="off">
    </div>
    <div class="sec-label">Recent conversations</div>
    <div id="sessionList"></div>
    <div class="side-foot">
      <button class="settings-row" id="openSettings">
        <img src="/assets/favicon.svg" alt="">
        <span>Settings</span>
        <span class="gear">&#9881;</span>
      </button>
    </div>
  </aside>

  <main id="main">
    <div id="header">
      <button class="icon-btn" id="menuBtn" title="Menu">&#9776;</button>
      <span class="h-title" id="headerTitle">New session</span>
      <span class="h-dots">&#8230;</span>
      <div class="h-right">
        <select class="h-select" id="modeSelect" title="Mode">
          <option value="build">Build</option>
          <option value="plan">Plan</option>
        </select>
        <button class="icon-btn" id="changesBtn" title="Changes">&#8635;</button>
        <button class="icon-btn" id="filePanelBtn" title="Files changed">&#9783;</button>
        <button class="icon-btn" id="themeBtn" title="Theme">&#9790;</button>
      </div>
    </div>

    <div id="streamWrap">
      <div id="stream"></div>
    </div>

    <div id="composerWrap">
      <div id="attachBar"></div>
      <div id="composer">
        <textarea id="input" rows="1" placeholder="Continue this session..." aria-label="Message input"></textarea>
        <div class="composer-toolbar">
          <button class="plus-btn" id="attachBtn" title="Attach files">+</button>
          <input type="file" id="fileInput" multiple style="display:none">
          <button class="tool-btn bordered" id="approvalBtn" title="Approval mode"><span id="approvalLabel">Ask for approval</span>&#9662;</button>
          <span style="flex:1"></span>
          <span class="tool-btn"><select id="modelSelect" title="Model"><option value="">Auto</option></select></span>
          <button class="tool-btn" id="micBtn" title="Voice input">&#127908;</button>
          <button id="sendBtn" title="Send">&#8593;</button>
        </div>
      </div>
      <div id="chips"></div>
    </div>

    <div id="statusBar">
      <span>&#9656; <span id="sbProject">project</span></span>
      <span>Local</span>
      <span id="sbBranch"></span>
      <span><span class="status-dot" id="sbDot"></span> <span id="sbStatus">Ready</span></span>
      <div class="sb-right">
        <div class="ctx-bar"><i id="ctxFill"></i></div>
        <span id="ctxPct">0%</span>
      </div>
    </div>
  </main>

  <aside id="filePanel">
    <div class="fp-head"><span id="fpTitle">Files changed</span><button class="x" id="fpClose">&#10005;</button></div>
    <div class="fp-section">Modified in this session</div>
    <div id="fpFiles"></div>
    <div class="fp-section">Change snapshots</div>
    <div id="fpSnaps"></div>
    <div class="diff-head" id="diffHead" style="display:none">
      <span id="diffName"></span>
      <div class="mode">
        <button id="diffUnified" class="on">Unified</button>
        <button id="diffSplit">Split</button>
      </div>
    </div>
    <div id="diffBody"></div>
  </aside>
</div>

<!-- ===== Settings (full-screen, replaces the app) ===== -->
<div id="settings">
  <nav id="setNav">
    <div class="set-nav-head">
      <img src="/assets/favicon.svg" alt="">
      <span>Z-Evo Editor</span>
    </div>
    <div class="set-nav-sec">General</div>
    <button class="set-nav-item" data-sec="appearance">Appearance</button>
    <button class="set-nav-item" data-sec="notifications">Notifications</button>
    <button class="set-nav-item" data-sec="shortcuts">Shortcuts</button>
    <div class="set-nav-sec">Gateway</div>
    <button class="set-nav-item" data-sec="providers">Providers</button>
    <button class="set-nav-item" data-sec="models">Models</button>
    <button class="set-nav-item" data-sec="prompts">System prompts</button>
    <button class="set-nav-item" data-sec="skills">Skills</button>
    <button class="set-nav-item" data-sec="memory">Memory</button>
    <button class="set-nav-item" data-sec="server">Server</button>
    <div class="set-nav-sec">System</div>
    <button class="set-nav-item" data-sec="experimental">Experimental<span class="beta">BETA</span></button>
    <button class="set-nav-item" data-sec="about">About</button>
    <div style="flex:1"></div>
    <button class="settings-row" id="closeSettings">
      <img src="/assets/favicon.svg" alt="">
      <span>Back to app</span>
      <span class="gear">&#9881;</span>
    </button>
  </nav>
  <div id="setMain">
    <section class="set-section" id="sec-appearance">
      <h2>Appearance</h2>
      <p class="sub">Theme for the editor.</p>
      <div class="act-row"><span>Light theme</span><button class="btn" id="themeLight">Use light</button></div>
      <div class="act-row"><span>Dark theme</span><button class="btn" id="themeDark">Use dark</button></div>
    </section>
    <section class="set-section" id="sec-notifications">
      <h2>Notifications</h2>
      <p class="sub">Sound and desktop alerts when a reply finishes.</p>
      <div class="act-row"><span>Sound</span><button class="toggle" id="soundToggle" style="margin-left:auto"><i></i></button></div>
      <div class="act-row"><span>Desktop notifications</span><button class="toggle" id="notifToggle" style="margin-left:auto"><i></i></button></div>
    </section>
    <section class="set-section" id="sec-shortcuts">
      <h2>Shortcuts</h2>
      <p class="sub">Keyboard shortcuts in this client.</p>
      <div class="kb-row"><span>Send message</span><kbd>Enter</kbd></div>
      <div class="kb-row"><span>New line</span><kbd>Shift+Enter</kbd></div>
      <div class="kb-row"><span>New session</span><kbd>Ctrl+Shift+N</kbd></div>
      <div class="kb-row"><span>Toggle file panel</span><kbd>Ctrl+Shift+F</kbd></div>
      <div class="kb-row"><span>Settings</span><kbd>Ctrl+,</kbd></div>
    </section>
    <section class="set-section" id="sec-providers">
      <div class="set-top"><h2>Providers</h2><button class="btn primary" id="addProviderBtn" style="margin-left:auto">+ Add Connection</button></div>
      <p class="sub">Model providers connected to the gateway.</p>
      <div id="providerList"></div>
    </section>
    <section class="set-section" id="sec-models">
      <h2>Models</h2>
      <p class="sub">Choose which models appear in the model picker.</p>
      <input class="model-search" id="modelSearch" type="text" placeholder="Search models">
      <div id="modelList"></div>
    </section>
    <section class="set-section" id="sec-prompts">
      <h2>System prompts</h2>
      <p class="sub">Persona prompts for the gateway.</p>
      <div class="demo-box">Demo - the backend does not expose a system prompts API to this client yet. Prompts are managed in the gateway admin panel.</div>
    </section>
    <section class="set-section" id="sec-skills">
      <h2>Skills</h2>
      <p class="sub">Agent skills available to sessions.</p>
      <div class="demo-box">Demo - the backend does not expose a skills API to this client yet.</div>
    </section>
    <section class="set-section" id="sec-memory">
      <h2>Memory</h2>
      <p class="sub">Long-term memory stored by the gateway.</p>
      <div class="demo-box">Demo - the backend does not expose a memory management API to this client yet.</div>
    </section>
    <section class="set-section" id="sec-server">
      <h2>Server</h2>
      <p class="sub">Live status from the backend.</p>
      <pre class="stat-pre" id="serverStatus">Loading...</pre>
    </section>
    <section class="set-section" id="sec-experimental">
      <h2>Experimental</h2>
      <p class="sub">Early features, not stable yet.</p>
      <div class="demo-box">Demo - no experimental features are wired to the backend yet.</div>
    </section>
    <section class="set-section" id="sec-about">
      <h2>About</h2>
      <p class="sub">Z-Evo Editor - Zombie Coder, by Developer Zone.</p>
      <div class="demo-box">Demo - the identity endpoint is not exposed to this client yet.</div>
    </section>
  </div>
</div>

<!-- ===== Modals ===== -->
<div class="modal" id="permModal">
  <div class="modal-box">
    <h3 id="permTitle">Allow tool?</h3>
    <p class="m-sub" id="permSub"></p>
    <pre id="permDetail"></pre>
    <div class="modal-actions">
      <button class="btn danger" id="permDeny">Deny</button>
      <button class="btn" id="permAlways">Always allow</button>
      <button class="btn primary" id="permOnce">Allow once</button>
    </div>
  </div>
</div>

<div class="modal" id="projModal">
  <div class="modal-box">
    <h3>Projects</h3>
    <p class="m-sub">Switch project or create a new one.</p>
    <div id="projList"></div>
    <div class="form-row"><label>New project name</label><input id="projName" type="text"></div>
    <div class="form-row"><label>Path</label><input id="projPath" type="text" placeholder="/home/user/project"></div>
    <div class="modal-actions">
      <button class="btn" id="projClose">Close</button>
      <button class="btn primary" id="projCreate">Create project</button>
    </div>
  </div>
</div>

<div class="modal" id="providerModal">
  <div class="modal-box">
    <h3>Add Connection</h3>
    <p class="m-sub">Save a provider connection through the backend settings API.</p>
    <div class="form-row"><label>Provider id</label><input id="provId" type="text" placeholder="openai"></div>
    <div class="form-row"><label>Base URL</label><input id="provUrl" type="text" placeholder="https://api.example.com/v1"></div>
    <div class="form-row"><label>API key</label><input id="provKey" type="password"></div>
    <div class="form-row"><label>Default model</label><input id="provModel" type="text"></div>
    <div class="modal-actions">
      <button class="btn" id="provClose">Close</button>
      <button class="btn" id="provTest">Test</button>
      <button class="btn primary" id="provSave">Save</button>
    </div>
  </div>
</div>

<div id="toast"></div>
<script>
/* ===== Z-Evo Editor client (fresh rewrite) =====
   Backend contract (unchanged from the previous client):
   - XHR bridge: index.live.php?act=ai&ai_php_api=<action>&csrf_token=
   - Chat stream: POST index.live.php?act=ai&ai_chat_stream=1, SSE lines
     "data: {_event: status|reasoning-delta|text-delta|tool-call|
     tool-result|question|permission-request|usage|title|todos|error|done}" */
(function(){
"use strict";

/* ===== State ===== */
var A = "index.live.php?act=ai", C = "";
var activeSession = null;      // current conversation id
var sessions = [];             // conversation list from backend
var providers = null;          // providers cache
var favorites = [];            // favorite model keys "provider/model"
var modifiedFiles = [];        // files touched in the active session
var streaming = null;          // {xhr, bubble, thinkEl, thinkText, fullText, tools:{}}
var pendingFiles = [];         // attachments waiting to send
var unread = {};               // session id -> true
var permConfig = {};           // tool name -> "allow_always" | "deny"
var approvalMode = "ask";      // ask | auto (UI preference)
var soundOn = localStorage.getItem("zc-sound") !== "off";
var notifOn = localStorage.getItem("zc-notif") === "on";
var promptHistory = [], promptIdx = -1;
var diffMode = "unified", currentDiff = "", currentSnapId = null;

/* ===== Small helpers ===== */
function $(id){ return document.getElementById(id); }
function esc(s){
  return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
  });
}
function md(t){
  if(!t) return "";
  try { return DOMPurify.sanitize(marked.parse(t)); }
  catch(e){ return "<p>" + esc(t) + "</p>"; }
}
function highlight(scope){
  try { scope.querySelectorAll("pre code").forEach(function(b){ hljs.highlightElement(b); }); } catch(e){}
}
var toastTimer = null;
function toast(msg, kind){
  var t = $("toast");
  t.textContent = msg;
  t.className = "show" + (kind ? " " + kind : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ t.className = ""; }, 3200);
}
function setStatus(text, busy){
  $("sbStatus").textContent = text;
  $("sbDot").className = "status-dot" + (busy ? " busy" : "");
}
function scrollStream(){ var w = $("streamWrap"); w.scrollTop = w.scrollHeight; }
function beep(kind){
  if(!soundOn) return;
  try {
    var ctx = new (window.AudioContext || window.webkitAudioContext)();
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.frequency.value = kind === "error" ? 220 : 660;
    g.gain.setValueAtTime(0.06, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    o.start(); o.stop(ctx.currentTime + 0.25);
  } catch(e){}
}
function notify(title, body){
  if(!notifOn || !("Notification" in window) || Notification.permission !== "granted") return;
  try { new Notification(title, {body: body}); } catch(e){}
}

/* ===== Bridge API (same wire format as before) ===== */
function formBody(o){
  var p = [];
  for(var k in o){ if(Object.prototype.hasOwnProperty.call(o, k)) p.push(encodeURIComponent(k) + "=" + encodeURIComponent(o[k])); }
  return p.join("&");
}
function api(action, data, cb){
  var isPost = !!data;
  var url = A + "&ai_php_api=" + action + "&csrf_token=" + C;
  var x = new XMLHttpRequest();
  x.open(isPost ? "POST" : "GET", url, true);
  x.setRequestHeader("Accept", "application/json");
  if(isPost) x.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
  x.onload = function(){
    var parsed = null;
    try { parsed = JSON.parse(x.responseText); } catch(e){}
    if(x.status === 200){
      if(parsed) cb(null, parsed); else cb("Parse error");
    } else cb((parsed && parsed.error) || ("HTTP " + x.status));
  };
  x.onerror = function(){ cb("Network error"); };
  x.send(isPost ? formBody(data) : null);
}

/* ===== Theme ===== */
function applyTheme(cs){
  if(cs === "dark") document.documentElement.setAttribute("data-cs", "dark");
  else document.documentElement.removeAttribute("data-cs");
  localStorage.setItem("oc-cs", cs);
}
applyTheme(localStorage.getItem("oc-cs") === "dark" ? "dark" : "light");
$("themeBtn").addEventListener("click", function(){
  applyTheme(document.documentElement.getAttribute("data-cs") === "dark" ? "light" : "dark");
});
$("themeLight").addEventListener("click", function(){ applyTheme("light"); });
$("themeDark").addEventListener("click", function(){ applyTheme("dark"); });

/* ===== Sessions ===== */
function loadSessions(){
  api("conversations", null, function(e, d){
    if(e || !d) return;
    sessions = d;
    renderSessions();
  });
}
function renderSessions(){
  var list = $("sessionList");
  var q = ($("searchInput").value || "").toLowerCase();
  list.innerHTML = "";
  var lastDay = "";
  var shown = 0;
  sessions.forEach(function(s){
    if(q && (s.title || "").toLowerCase().indexOf(q) === -1) return;
    shown++;
    if(s.updated_at){
      var dt = new Date(s.updated_at * 1000);
      var dayKey = dt.toDateString();
      if(dayKey !== lastDay){
        lastDay = dayKey;
        var today = new Date();
        var yest = new Date(today); yest.setDate(yest.getDate() - 1);
        var label = dayKey === today.toDateString() ? "Today"
          : dayKey === yest.toDateString() ? "Yesterday"
          : dt.toLocaleDateString([], {weekday: "long", month: "short", day: "numeric"});
        var sep = document.createElement("div");
        sep.className = "day-sep"; sep.textContent = label;
        list.appendChild(sep);
      }
    }
    var item = document.createElement("div");
    item.className = "session-item" + (s.id === activeSession ? " active" : "") + (unread[s.id] ? " unread" : "");
    item.dataset.id = s.id;
    item.innerHTML = '<span class="dot"></span><span class="st">' + esc(s.title || "Untitled") + '</span><button class="del" title="Delete">&#10005;</button>';
    item.addEventListener("click", function(ev){
      if(ev.target.closest(".del")) return;
      openSession(s.id);
    });
    item.querySelector(".del").addEventListener("click", function(){
      if(!confirm("Delete this session?")) return;
      api("delete_conversation", {conversation_id: s.id}, function(){
        if(activeSession === s.id){ activeSession = null; renderMessages([]); $("headerTitle").textContent = "New session"; }
        loadSessions();
      });
    });
    item.addEventListener("dblclick", function(){
      var title = prompt("Rename session:", s.title || "");
      if(title && title.trim()){
        api("rename_conversation", {conversation_id: s.id, title: title.trim()}, function(){ loadSessions(); });
      }
    });
    list.appendChild(item);
  });
  if(!shown) list.innerHTML = '<div class="fp-empty">No sessions yet</div>';
}
function openSession(id){
  activeSession = id;
  delete unread[id];
  renderSessions();
  var s = sessions.find(function(x){ return x.id === id; });
  $("headerTitle").textContent = (s && s.title) || "Session";
  var u = A + "&ai_php_api=conversation&csrf_token=" + C + "&conversation_id=" + encodeURIComponent(id);
  var x = new XMLHttpRequest();
  x.open("GET", u, true);
  x.setRequestHeader("Accept", "application/json");
  x.onload = function(){
    if(x.status !== 200) return;
    try {
      var d = JSON.parse(x.responseText);
      renderMessages(d.messages || []);
    } catch(e){}
  };
  x.send();
  closeSidebarMobile();
}
function newSession(){
  api("new_session", {}, function(e, r){
    if(e || !r || !r.id){ toast("Could not create session", "err"); return; }
    activeSession = r.id;
    renderMessages([]);
    $("headerTitle").textContent = "New session";
    var mv = $("modelSelect").value.split("/");
    api("start", {provider: mv[0] || "", model: mv.slice(1).join("/"), mode: $("modeSelect").value}, function(){});
    loadSessions();
    $("input").focus();
  });
}
$("navNew").addEventListener("click", newSession);
$("searchInput").addEventListener("input", renderSessions);
$("navSearch").addEventListener("click", function(){ $("searchInput").focus(); });
$("navDiscussion").addEventListener("click", function(){ toast("Discussion is a demo - not in the backend yet", "warn"); });

/* ===== Messages ===== */
function renderMessages(msgs){
  var stream = $("stream");
  stream.innerHTML = "";
  modifiedFiles = [];
  if(!msgs || !msgs.length){
    stream.innerHTML = '<div class="empty-state"><img class="es-logo" src="/assets/favicon.svg" alt=""><h1>Z-Evo Editor</h1><p>Select a model above, then ask me to code, debug, or refactor.<br>I can read, write, edit files and run shell commands.</p></div>';
    renderModifiedFiles();
    return;
  }
  msgs.forEach(function(m){
    if(m.role === "user"){
      appendUser(m.content || "");
    } else {
      var holder = document.createElement("div");
      holder.className = "msg";
      (m.parts || []).forEach(function(p){
        if(p.type === "reasoning" && p.text) holder.appendChild(thinkEl(p.text, true));
        if(p.type === "tool_use") holder.appendChild(toolEl(p.name, p.input, null, p.id));
      });
      var text = "";
      (m.parts || []).forEach(function(p){ if(p.type === "text" && p.text) text += p.text; });
      if(!text && typeof m.content === "string") text = m.content;
      if(text){
        var mdEl = document.createElement("div");
        mdEl.className = "md";
        mdEl.innerHTML = md(text);
        holder.appendChild(mdEl);
      }
      stream.appendChild(holder);
      (m.parts || []).forEach(function(p){
        if(p.type === "tool_use") noteModifiedFile(p.name, p.input);
      });
    }
  });
  highlight(stream);
  renderModifiedFiles();
  scrollStream();
}
function appendUser(text){
  var d = document.createElement("div");
  d.className = "msg user";
  d.innerHTML = '<div class="bubble">' + esc(text) + "</div>";
  $("stream").appendChild(d);
  scrollStream();
  return d;
}
function thinkEl(text, closed){
  var d = document.createElement("div");
  d.className = "think" + (closed ? " closed" : "");
  d.innerHTML = '<div class="think-head"><span>&#9656; Thinking</span><span class="meta"></span></div><div class="think-body"></div>';
  d.querySelector(".think-body").textContent = text || "";
  d.querySelector(".think-head").addEventListener("click", function(){ d.classList.toggle("closed"); });
  return d;
}
function toolPreview(name, input){
  if(name === "bash" && input && input.command) return "$ " + String(input.command).substring(0, 100);
  try { return JSON.stringify(input || {}).substring(0, 100); } catch(e){ return ""; }
}
function toolEl(name, input, output, id){
  var d = document.createElement("div");
  d.className = "tool-block";
  if(id) d.dataset.tid = id;
  d.innerHTML = '<div class="tool-head"><span class="tool-name">' + esc(name || "tool") + '</span><span class="tool-preview">' + esc(toolPreview(name, input)) + '</span><span class="tool-status">' + (output == null ? "running..." : "done") + '</span></div><div class="tool-body"></div>';
  d.querySelector(".tool-body").textContent = JSON.stringify(input || {}, null, 2) + (output != null ? "\n\n" + output : "");
  d.querySelector(".tool-head").addEventListener("click", function(){ d.classList.toggle("open"); });
  return d;
}
function noteModifiedFile(name, input){
  if(!input) return;
  var fp = null;
  if(name === "write_file" || name === "edit_file" || name === "replace_in_file" || name === "apply_patch") fp = input.path;
  if(fp && modifiedFiles.indexOf(fp) === -1) modifiedFiles.push(fp);
}

/* ===== Sending and streaming ===== */
function send(){
  var input = $("input");
  var text = input.value.trim();
  if(!text && !pendingFiles.length) return;
  if(streaming){ stopStream(); return; }
  if(text.charAt(0) === "/" && handleSlash(text)){ input.value = ""; autoGrow(); return; }
  promptHistory.push(text); promptIdx = promptHistory.length;
  var empty = $("stream").querySelector(".empty-state");
  if(empty) empty.remove();
  appendUser(text);
  input.value = ""; autoGrow();
  var holder = document.createElement("div");
  holder.className = "msg";
  $("stream").appendChild(holder);
  var think = thinkEl("", false);
  think.querySelector(".think-head span").textContent = "Thinking...";
  holder.appendChild(think);
  var mdEl = document.createElement("div");
  mdEl.className = "md";
  holder.appendChild(mdEl);
  var st = {xhr: null, holder: holder, think: think, thinkText: "", mdEl: mdEl, fullText: "", tools: {}, session: activeSession, renderTimer: null};
  streaming = st;
  syncSendBtn();
  setStatus("Working", true);
  var params = "content=" + encodeURIComponent(text) + "&csrf_token=" + C;
  if(activeSession) params += "&conversation_id=" + encodeURIComponent(activeSession);
  if(pendingFiles.length){
    params += "&attachments=" + encodeURIComponent(JSON.stringify(pendingFiles.map(function(f){ return f.name; })));
    pendingFiles = []; renderAttachBar();
  }
  var xhr = new XMLHttpRequest();
  st.xhr = xhr;
  xhr.open("POST", A + "&ai_chat_stream=1", true);
  xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
  var buf = "", lineBuf = "";
  xhr.onprogress = function(){
    var nt = xhr.responseText.substring(buf.length);
    buf = xhr.responseText;
    lineBuf += nt;
    var lines = lineBuf.split("\n");
    lineBuf = lines.pop();
    lines.forEach(function(line){
      if(line.indexOf("data:") !== 0) return;
      var payload = line.slice(5);
      if(payload.charAt(0) === " ") payload = payload.slice(1);
      if(!payload) return;
      var d;
      try { d = JSON.parse(payload); } catch(e){ return; }
      handleStreamEvent(st, d);
    });
  };
  xhr.onload = function(){ finishStream(st, false); };
  xhr.onerror = function(){ finishStream(st, true); };
  xhr.send(params);
  scrollStream();
}
function handleStreamEvent(st, d){
  var ev = d._event || "";
  if(st.session !== activeSession && ev !== "done" && ev !== "title" && ev !== "error"){
    if(ev === "question" || ev === "permission-request") return;
    if(ev !== "aborted") return;
  }
  if(ev === "status" && d.message) setStatus(d.message, true);
  if(ev === "reasoning-delta" && d.text){
    st.thinkText += d.text;
    st.think.querySelector(".think-body").textContent = st.thinkText;
    scrollStream();
  }
  if(ev === "text-delta" && d.text){
    if(st.thinkText){ st.think.classList.add("closed"); st.think.querySelector(".think-head span").textContent = "Thoughts"; }
    st.fullText += d.text;
    if(!st.renderTimer){
      st.renderTimer = setTimeout(function(){
        st.renderTimer = null;
        st.mdEl.innerHTML = md(st.fullText);
        highlight(st.mdEl);
        scrollStream();
      }, 40);
    }
  }
  if(ev === "tool-call"){
    var t = toolEl(d.name, d.input, null, d.id);
    st.holder.appendChild(t);
    if(d.id) st.tools[d.id] = t;
    noteModifiedFile(d.name, d.input);
    renderModifiedFiles();
    scrollStream();
  }
  if(ev === "tool-result"){
    var el = (d.id && st.tools[d.id]) || st.holder.querySelector(".tool-block:last-of-type");
    if(el){
      el.querySelector(".tool-status").textContent = "done";
      el.querySelector(".tool-body").textContent += "\n\n" + (typeof d.output === "string" ? d.output : JSON.stringify(d.output || {}, null, 2));
    }
  }
  if(ev === "usage") updateUsage(d);
  if(ev === "question") showQuestion(d);
  if(ev === "permission-request") askPermission(d.tool, d.input);
  if(ev === "title" && d.title) loadSessions();
  if(ev === "error" && d.message){
    var err = document.createElement("div");
    err.className = "err-box";
    err.textContent = d.message;
    st.holder.appendChild(err);
    beep("error");
  }
  if(ev === "done"){
    if(d.conversation_id && d.conversation_id !== activeSession) unread[d.conversation_id] = true;
    loadSessions();
  }
}
function finishStream(st, failed){
  if(streaming === st) streaming = null;
  if(st.renderTimer){ clearTimeout(st.renderTimer); st.mdEl.innerHTML = md(st.fullText); highlight(st.mdEl); }
  if(!st.thinkText && st.think.parentNode) st.think.remove();
  else if(st.thinkText){ st.think.classList.add("closed"); st.think.querySelector(".think-head span").textContent = "Thoughts"; }
  if(failed){
    var err = document.createElement("div");
    err.className = "err-box";
    err.textContent = "Connection error while streaming.";
    st.holder.appendChild(err);
  }
  if(modifiedFiles.length){
    var card = document.createElement("div");
    card.className = "edit-card";
    var rows = modifiedFiles.map(function(fp){
      return '<div class="edit-row"><span>' + esc(fp) + '</span><span class="chev">&#9662;</span><span></span></div>';
    }).join("");
    card.innerHTML = '<div class="edit-head"><div class="file-tile plain">&#9783;</div><div><div class="et">Edited ' + modifiedFiles.length + ' file' + (modifiedFiles.length > 1 ? "s" : "") + '</div></div><div class="acts"><button class="undo-btn">Undo</button><button class="review-btn">Review</button></div></div>' + rows;
    card.querySelector(".undo-btn").addEventListener("click", function(){
      api("undo", {}, function(e){ toast(e ? "Undo failed" : "Undone", e ? "err" : "ok"); });
    });
    card.querySelector(".review-btn").addEventListener("click", function(){ toggleFilePanel(true); });
    card.querySelectorAll(".edit-row").forEach(function(r){ r.addEventListener("click", function(){ toggleFilePanel(true); }); });
    st.holder.appendChild(card);
  }
  setStatus("Ready", false);
  syncSendBtn();
  loadSessions();
  loadSnapshots();
  beep("done");
  notify("Z-Evo Editor", "Reply finished");
  scrollStream();
}
function stopStream(){
  if(!streaming) return;
  api("abort", {conversation_id: streaming.session || activeSession || ""}, function(){});
  try { streaming.xhr.abort(); } catch(e){}
  finishStream(streaming, false);
}
function syncSendBtn(){
  var b = $("sendBtn");
  if(streaming){ b.classList.add("stop"); b.innerHTML = "&#9632;"; b.title = "Stop"; }
  else { b.classList.remove("stop"); b.innerHTML = "&#8593;"; b.title = "Send"; }
}
function updateUsage(d){
  var used = d.used || d.input_tokens || d.total_tokens || 0;
  var limit = d.limit || d.context || 128000;
  var pct = limit ? Math.min(100, Math.round(used / limit * 100)) : 0;
  $("ctxFill").style.width = pct + "%";
  $("ctxPct").textContent = pct + "%";
}
$("sendBtn").addEventListener("click", send);
$("input").addEventListener("keydown", function(e){
  if(e.key === "Enter" && !e.shiftKey){ e.preventDefault(); send(); }
  if(e.key === "ArrowUp" && !this.value && promptHistory.length){
    promptIdx = Math.max(0, promptIdx - 1);
    this.value = promptHistory[promptIdx] || ""; autoGrow();
  }
  if(e.key === "ArrowDown" && promptHistory.length){
    promptIdx = Math.min(promptHistory.length, promptIdx + 1);
    this.value = promptHistory[promptIdx] || ""; autoGrow();
  }
});
function autoGrow(){
  var i = $("input");
  i.style.height = "auto";
  i.style.height = Math.min(180, i.scrollHeight) + "px";
}
$("input").addEventListener("input", autoGrow);

/* ===== Slash commands (wired to real backend actions) ===== */
function handleSlash(text){
  var parts = text.split(/\s+/);
  var cmd = parts[0].toLowerCase();
  if(cmd === "/clear"){ api("clear", {}, function(){ renderMessages([]); setStatus("Cleared", false); }); return true; }
  if(cmd === "/plan"){ setMode("plan"); return true; }
  if(cmd === "/build"){ setMode("build"); return true; }
  if(cmd === "/new"){ newSession(); return true; }
  if(cmd === "/compact"){
    setStatus("Compacting", true);
    api("compact", {keep_last_n: 3}, function(e, r){
      setStatus("Ready", false);
      if(!e && r && r.success){ renderMessages(r.messages || []); toast("Compacted", "ok"); }
      else toast("Compact failed", "err");
    });
    return true;
  }
  if(cmd === "/undo"){ api("undo", {}, function(e){ toast(e ? "Undo failed" : "Undone", e ? "err" : "ok"); if(activeSession) openSession(activeSession); }); return true; }
  if(cmd === "/redo"){ api("redo", {}, function(e){ toast(e ? "Redo failed" : "Redone", e ? "err" : "ok"); if(activeSession) openSession(activeSession); }); return true; }
  if(cmd === "/shell"){
    var shellCmd = text.substring(6).trim();
    if(!shellCmd) return true;
    appendUser("$ " + shellCmd);
    api("shell", {command: shellCmd}, function(e, r){
      var d = document.createElement("div");
      d.className = "msg";
      d.innerHTML = '<div class="md"><pre><code>' + esc(e ? e : ((r && (r.output || r.stdout)) || JSON.stringify(r || {}, null, 2))) + "</code></pre></div>";
      $("stream").appendChild(d);
      scrollStream();
    });
    return true;
  }
  if(cmd === "/help"){
    toast("Commands: /clear /plan /build /new /compact /undo /redo /shell <cmd>");
    return true;
  }
  return false;
}
function setMode(mode){
  $("modeSelect").value = mode;
  api("set_mode", {mode: mode}, function(){});
  toast(mode === "plan" ? "Plan mode" : "Build mode", "ok");
}
$("modeSelect").addEventListener("change", function(){ setMode(this.value); });
["/clear", "/plan", "/build", "/compact", "/undo", "/help"].forEach(function(c){
  var b = document.createElement("button");
  b.className = "chip"; b.textContent = c;
  b.addEventListener("click", function(){ $("input").value = c; send(); });
  $("chips").appendChild(b);
});

/* ===== Permission modal ===== */
function askPermission(tool, input){
  if(approvalMode === "auto") return Promise.resolve(true);
  if(permConfig[tool] === "allow_always") return Promise.resolve(true);
  if(permConfig[tool] === "deny") return Promise.resolve(false);
  return new Promise(function(resolve){
    $("permTitle").textContent = "Allow " + tool + "?";
    $("permSub").textContent = tool;
    $("permDetail").textContent = typeof input === "string" ? input : JSON.stringify(input || {}, null, 2);
    $("permModal").classList.add("open");
    function done(v, always){
      $("permModal").classList.remove("open");
      $("permOnce").removeEventListener("click", onOnce);
      $("permAlways").removeEventListener("click", onAlways);
      $("permDeny").removeEventListener("click", onDeny);
      if(always){ permConfig[tool] = "allow_always"; api("toggle_permission", {permission: tool, value: "allow_always"}, function(){}); }
      if(!v) toast(tool + " denied", "warn");
      resolve(v);
    }
    function onOnce(){ done(true, false); }
    function onAlways(){ done(true, true); }
    function onDeny(){ done(false, false); }
    $("permOnce").addEventListener("click", onOnce);
    $("permAlways").addEventListener("click", onAlways);
    $("permDeny").addEventListener("click", onDeny);
  });
}
$("approvalBtn").addEventListener("click", function(){
  approvalMode = approvalMode === "ask" ? "auto" : "ask";
  $("approvalLabel").textContent = approvalMode === "ask" ? "Ask for approval" : "Auto approve";
  toast(approvalMode === "ask" ? "Ask for approval" : "Auto approve", "ok");
});

/* ===== Question card ===== */
function showQuestion(q){
  var card = document.createElement("div");
  card.className = "q-card";
  var html = '<div class="q-text">' + esc(q.question || q.header || "Question") + "</div>";
  (q.options || []).forEach(function(opt, i){
    html += '<button class="q-opt" data-i="' + i + '">' + esc(opt.label || opt) + "</button>";
  });
  if(q.custom !== false) html += '<div class="q-custom"><input type="text" placeholder="Type your answer..."><button class="btn primary">Submit</button></div>';
  card.innerHTML = html;
  $("stream").appendChild(card);
  scrollStream();
  beep("question");
  function answer(text){
    card.remove();
    $("input").value = text;
    send();
  }
  card.querySelectorAll(".q-opt").forEach(function(b){
    b.addEventListener("click", function(){
      var opt = (q.options || [])[Number(b.dataset.i)];
      answer((opt && (opt.value || opt.label)) || b.textContent);
    });
  });
  var submit = card.querySelector(".q-custom .btn");
  if(submit) submit.addEventListener("click", function(){
    var v = card.querySelector(".q-custom input").value.trim();
    if(v) answer(v);
  });
}

/* ===== Attachments and voice ===== */
$("attachBtn").addEventListener("click", function(){ $("fileInput").click(); });
$("fileInput").addEventListener("change", function(){
  Array.prototype.forEach.call(this.files, function(f){ pendingFiles.push(f); });
  this.value = "";
  renderAttachBar();
});
function renderAttachBar(){
  var bar = $("attachBar");
  bar.innerHTML = "";
  pendingFiles.forEach(function(f, i){
    var c = document.createElement("span");
    c.className = "attach-chip";
    c.innerHTML = esc(f.name) + ' <button title="Remove">&#10005;</button>';
    c.querySelector("button").addEventListener("click", function(){ pendingFiles.splice(i, 1); renderAttachBar(); });
    bar.appendChild(c);
  });
}
var recorder = null, recChunks = [];
$("micBtn").addEventListener("click", function(){
  if(recorder && recorder.state === "recording"){ recorder.stop(); return; }
  if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ toast("Microphone not available", "err"); return; }
  navigator.mediaDevices.getUserMedia({audio: true}).then(function(stream){
    recorder = new MediaRecorder(stream);
    recChunks = [];
    recorder.ondataavailable = function(e){ recChunks.push(e.data); };
    recorder.onstop = function(){
      stream.getTracks().forEach(function(t){ t.stop(); });
      var blob = new Blob(recChunks, {type: "audio/webm"});
      var fd = new FormData();
      fd.append("audio", blob, "voice.webm");
      fd.append("csrf_token", C);
      var x = new XMLHttpRequest();
      x.open("POST", A + "&ai_php_api=extract_audio&csrf_token=" + encodeURIComponent(C), true);
      x.onload = function(){
        try {
          var d = JSON.parse(x.responseText);
          if(d && d.text){ $("input").value = d.text; autoGrow(); $("input").focus(); }
          else toast("Transcription empty", "warn");
        } catch(e){ toast("Transcription failed", "err"); }
      };
      x.onerror = function(){ toast("Transcription failed", "err"); };
      x.send(fd);
    };
    recorder.start();
    toast("Recording... click mic again to stop");
  }).catch(function(){ toast("Microphone permission denied", "err"); });
});

/* ===== File panel and diff ===== */
function toggleFilePanel(open){
  var p = $("filePanel");
  var willOpen = open != null ? open : !p.classList.contains("open");
  p.classList.toggle("open", willOpen);
  $("filePanelBtn").classList.toggle("active", willOpen);
  if(willOpen){ renderModifiedFiles(); loadSnapshots(); }
}
$("filePanelBtn").addEventListener("click", function(){ toggleFilePanel(); });
$("fpClose").addEventListener("click", function(){ toggleFilePanel(false); });
$("changesBtn").addEventListener("click", function(){ toggleFilePanel(true); });
function renderModifiedFiles(){
  var box = $("fpFiles");
  $("fpTitle").textContent = "Files changed" + (modifiedFiles.length ? " · " + modifiedFiles.length : "");
  if(!modifiedFiles.length){ box.innerHTML = '<div class="fp-empty">No files modified</div>'; return; }
  box.innerHTML = "";
  modifiedFiles.forEach(function(fp){
    var b = document.createElement("button");
    b.className = "fp-file";
    b.innerHTML = "<span>" + esc(fp) + '</span><span class="nums"></span>';
    b.addEventListener("click", function(){ loadSnapshots(); });
    box.appendChild(b);
  });
}
function loadSnapshots(){
  api("changes", null, function(e, d){
    var box = $("fpSnaps");
    if(e || !d){ box.innerHTML = '<div class="fp-empty">Failed to load changes</div>'; return; }
    var snaps = d.snapshots || [];
    if(!snaps.length){ box.innerHTML = '<div class="fp-empty">No changes yet</div>'; return; }
    box.innerHTML = "";
    snaps.forEach(function(s){
      var dt = new Date((s.time || 0) * 1000);
      var ts = dt.toLocaleDateString() === new Date().toLocaleDateString()
        ? dt.toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"})
        : dt.toLocaleDateString([], {month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"});
      var b = document.createElement("button");
      b.className = "fp-file" + (s.id === currentSnapId ? " active" : "");
      b.innerHTML = "<span>" + esc(s.message || "Snapshot") + '</span><span class="nums">' + esc(ts) + "</span>";
      b.addEventListener("click", function(){ openDiff(s.id, s.message || "Snapshot"); });
      box.appendChild(b);
    });
  });
}
function openDiff(id, name){
  currentSnapId = id;
  api("diff", {id: id}, function(e, r){
    if(e || !r || !r.diff){ toast("Failed to load diff", "err"); return; }
    currentDiff = r.diff;
    $("diffHead").style.display = "flex";
    $("diffName").textContent = name;
    renderDiff();
    loadSnapshots();
  });
}
function renderDiff(){
  var body = $("diffBody");
  var lines = currentDiff.split("\n");
  if(diffMode === "unified"){
    var html = '<div class="diff">';
    lines.forEach(function(line){
      var cls = "";
      if(line.substring(0, 1) === "+") cls = "add";
      else if(line.substring(0, 1) === "-") cls = "del";
      else if(line.substring(0, 2) === "@@") cls = "hunk";
      html += '<div class="dl ' + cls + '">' + esc(line || " ") + "</div>";
    });
    body.innerHTML = html + "</div>";
  } else {
    var left = [], right = [];
    lines.forEach(function(line){
      if(line.substring(0, 1) === "-") left.push(line);
      else if(line.substring(0, 1) === "+") right.push(line);
      else { left.push(line); right.push(line); }
    });
    function col(arr, cls){
      var h = '<div class="col"><div class="col-head">' + (cls === "del" ? "Original" : "Modified") + '</div><div class="diff">';
      arr.forEach(function(line){
        var c = line.substring(0, 1) === "+" ? "add" : line.substring(0, 1) === "-" ? "del" : line.substring(0, 2) === "@@" ? "hunk" : "";
        h += '<div class="dl ' + c + '">' + esc(line || " ") + "</div>";
      });
      return h + "</div></div>";
    }
    body.innerHTML = '<div class="diff-split">' + col(left, "del") + col(right, "add") + "</div>";
  }
}
$("diffUnified").addEventListener("click", function(){
  diffMode = "unified";
  this.classList.add("on"); $("diffSplit").classList.remove("on");
  renderDiff();
});
$("diffSplit").addEventListener("click", function(){
  diffMode = "split";
  this.classList.add("on"); $("diffUnified").classList.remove("on");
  renderDiff();
});

/* ===== Providers and models ===== */
function loadProviders(cb){
  api("providers", null, function(e, d){
    if(e || !d){ if(cb) cb(e); return; }
    providers = d;
    renderModelSelect();
    renderProviders();
    renderModels();
    if(cb) cb(null, d);
  });
}
function modelKey(p, mid){ return p.id + "/" + mid; }
function renderModelSelect(){
  var sel = $("modelSelect");
  var current = sel.value;
  sel.innerHTML = '<option value="">Select model</option>';
  if(favorites.length && providers){
    var grp = document.createElement("optgroup");
    grp.label = "Favorites";
    favorites.forEach(function(fm){
      var parts = fm.split("/");
      var prov = providers.find(function(p){ return p.id === parts[0]; });
      if(!prov || !prov.connected) return;
      var m = prov.models && prov.models[parts.slice(1).join("/")];
      if(!m) return;
      var o = document.createElement("option");
      o.value = fm;
      o.textContent = typeof m === "object" ? (m.name || fm) : m;
      grp.appendChild(o);
    });
    if(grp.children.length) sel.appendChild(grp);
  }
  (providers || []).forEach(function(p){
    if(!p.connected) return;
    var grp = document.createElement("optgroup");
    grp.label = p.name || p.id;
    Object.keys(p.models || {}).forEach(function(mid){
      var m = p.models[mid];
      var o = document.createElement("option");
      o.value = modelKey(p, mid);
      o.textContent = typeof m === "object" ? (m.name || mid) : m;
      grp.appendChild(o);
    });
    if(grp.children.length) sel.appendChild(grp);
  });
  if(current) sel.value = current;
}
$("modelSelect").addEventListener("change", function(){
  var mv = this.value.split("/");
  api("start", {provider: mv[0] || "", model: mv.slice(1).join("/"), mode: $("modeSelect").value}, function(){});
});
function renderProviders(){
  var box = $("providerList");
  if(!providers){ box.innerHTML = '<div class="fp-empty">Loading providers...</div>'; return; }
  if(!providers.length){ box.innerHTML = '<div class="demo-box">No providers returned by the backend yet.</div>'; return; }
  box.innerHTML = "";
  providers.forEach(function(p){
    var count = Object.keys(p.models || {}).length;
    var card = document.createElement("div");
    card.className = "provider-card";
    card.innerHTML = '<div class="p-name">' + esc(p.name || p.id) + '</div><div class="p-meta">' + (p.connected ? "Connected" : "Not connected") + " · " + count + " models</div>";
    box.appendChild(card);
  });
}
function renderModels(){
  var box = $("modelList");
  if(!providers){ box.innerHTML = '<div class="fp-empty">Loading models...</div>'; return; }
  var q = ($("modelSearch").value || "").toLowerCase();
  box.innerHTML = "";
  var any = false;
  providers.forEach(function(p){
    Object.keys(p.models || {}).forEach(function(mid){
      var m = p.models[mid];
      var name = typeof m === "object" ? (m.name || mid) : String(m || mid);
      if(q && name.toLowerCase().indexOf(q) === -1 && mid.toLowerCase().indexOf(q) === -1) return;
      any = true;
      var key = modelKey(p, mid);
      var isLocal = /local|gguf|llama/i.test(p.id + " " + (p.name || ""));
      var ctx = (typeof m === "object" && (m.context || m.ctx)) ? String(m.context || m.ctx) : "—";
      var row = document.createElement("div");
      row.className = "model-row";
      row.innerHTML = '<div style="flex:1;min-width:0"><div class="m-name">' + esc(name) + '</div><div class="m-sub">' + esc(p.name || p.id) + '</div></div>'
        + '<span class="badge">' + (isLocal ? "LOCAL<br>GGUF" : "CLOUD") + '</span>'
        + '<span class="ctx-label">ctx<br>' + esc(ctx) + "</span>";
      var tog = document.createElement("button");
      tog.className = "toggle" + (favorites.indexOf(key) !== -1 ? " on" : "");
      tog.innerHTML = "<i></i>";
      tog.setAttribute("aria-label", "Toggle model in picker");
      tog.addEventListener("click", function(){
        var idx = favorites.indexOf(key);
        if(idx === -1){ favorites.push(key); api("favorite_model", {model_id: key}, function(){}); }
        else { favorites.splice(idx, 1); api("unfavorite_model", {model_id: key}, function(){}); }
        tog.classList.toggle("on");
        renderModelSelect();
      });
      row.appendChild(tog);
      box.appendChild(row);
    });
  });
  if(!any) box.innerHTML = '<div class="demo-box">No models returned by the backend yet. Connect a provider first.</div>';
}
$("modelSearch").addEventListener("input", renderModels);
function loadSettings(){
  api("settings_load", null, function(e, d){
    if(!e && d && d.favorite_models){ favorites = d.favorite_models; renderModelSelect(); renderModels(); }
  });
}

/* ===== Settings shell ===== */
function openSettings(){
  $("app").classList.add("hidden");
  $("settings").classList.add("open");
  activateSection("providers");
  loadProviders();
}
function closeSettings(){
  $("settings").classList.remove("open");
  $("app").classList.remove("hidden");
}
function activateSection(id){
  document.querySelectorAll(".set-nav-item").forEach(function(n){ n.classList.toggle("active", n.dataset.sec === id); });
  document.querySelectorAll(".set-section").forEach(function(s){ s.classList.toggle("active", s.id === "sec-" + id); });
  if(id === "models") loadProviders();
  if(id === "providers") loadProviders();
  if(id === "server"){
    $("serverStatus").textContent = "Loading...";
    api("status", null, function(e, d){
      $("serverStatus").textContent = e ? "Status unavailable." : JSON.stringify(d, null, 2);
    });
  }
}
$("openSettings").addEventListener("click", openSettings);
$("closeSettings").addEventListener("click", closeSettings);
document.querySelectorAll(".set-nav-item").forEach(function(n){
  n.addEventListener("click", function(){ activateSection(n.dataset.sec); });
});
function syncToggles(){
  $("soundToggle").classList.toggle("on", soundOn);
  $("notifToggle").classList.toggle("on", notifOn);
}
$("soundToggle").addEventListener("click", function(){
  soundOn = !soundOn;
  localStorage.setItem("zc-sound", soundOn ? "on" : "off");
  syncToggles();
});
$("notifToggle").addEventListener("click", function(){
  notifOn = !notifOn;
  localStorage.setItem("zc-notif", notifOn ? "on" : "off");
  if(notifOn && "Notification" in window) Notification.requestPermission();
  syncToggles();
});
syncToggles();

/* ===== Provider connection form ===== */
$("addProviderBtn").addEventListener("click", function(){ $("providerModal").classList.add("open"); });
$("provClose").addEventListener("click", function(){ $("providerModal").classList.remove("open"); });
function providerPayload(){
  return {
    provider: $("provId").value.trim(),
    base_url: $("provUrl").value.trim(),
    api_key: $("provKey").value,
    model: $("provModel").value.trim()
  };
}
$("provTest").addEventListener("click", function(){
  api("test_connection", providerPayload(), function(e, r){
    toast(e ? "Test failed: " + e : "Connection OK", e ? "err" : "ok");
    if(r) toast(JSON.stringify(r).substring(0, 120), "ok");
  });
});
$("provSave").addEventListener("click", function(){
  api("settings_save", providerPayload(), function(e){
    if(e){ toast("Save failed: " + e, "err"); return; }
    $("providerModal").classList.remove("open");
    toast("Connection saved", "ok");
    loadProviders();
  });
});

/* ===== Projects ===== */
function loadProjects(){
  api("projects_list", null, function(e, d){
    var box = $("projList");
    if(e || !d){ box.innerHTML = '<div class="fp-empty">Failed to load projects</div>'; return; }
    box.innerHTML = "";
    d.forEach(function(p){
      var b = document.createElement("button");
      b.className = "proj-item";
      b.innerHTML = "<span>" + esc(p.name || p.path) + '</span><span class="p-path">' + esc(p.path || "") + "</span>";
      b.addEventListener("click", function(){
        var u = new URL(window.location.href);
        u.searchParams.set("project_id", p.project_id);
        u.searchParams.delete("session");
        window.location.href = u.toString();
      });
      box.appendChild(b);
    });
    var current = d.find(function(p){ return p.project_id === new URLSearchParams(window.location.search).get("project_id"); }) || d[0];
    if(current) $("sbProject").textContent = current.name || current.path || "project";
  });
}
$("navProjects").addEventListener("click", function(){
  loadProjects();
  $("projModal").classList.add("open");
});
$("projClose").addEventListener("click", function(){ $("projModal").classList.remove("open"); });
$("projCreate").addEventListener("click", function(){
  var name = $("projName").value.trim();
  var path = $("projPath").value.trim();
  if(!name || !path){ toast("Name and path required", "warn"); return; }
  api("projects_create", {name: name, path: path}, function(e, r){
    if(e){ toast("Create failed: " + e, "err"); return; }
    toast("Project created", "ok");
    $("projModal").classList.remove("open");
    if(r && r.project_id){
      var u = new URL(window.location.href);
      u.searchParams.set("project_id", r.project_id);
      window.location.href = u.toString();
    } else loadProjects();
  });
});

/* ===== Sidebar drawer (mobile) and keyboard ===== */
function closeSidebarMobile(){ if(window.innerWidth <= 768) $("sidebar").classList.remove("open"); }
$("menuBtn").addEventListener("click", function(){ $("sidebar").classList.toggle("open"); });
document.addEventListener("keydown", function(e){
  if((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "n"){ e.preventDefault(); newSession(); }
  if((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "f"){ e.preventDefault(); toggleFilePanel(); }
  if((e.ctrlKey || e.metaKey) && e.key === ","){ e.preventDefault(); $("settings").classList.contains("open") ? closeSettings() : openSettings(); }
  if(e.key === "Escape"){
    $("permModal").classList.remove("open");
    $("projModal").classList.remove("open");
    $("providerModal").classList.remove("open");
    closeSidebarMobile();
  }
});

/* ===== Init ===== */
renderMessages([]);
loadSessions();
loadSettings();
loadProviders();
loadProjects();
api("status", null, function(e, d){ if(!e && d) updateUsage(d); });
setInterval(loadSessions, 15000);
})();
</script>
</body>
</html>
