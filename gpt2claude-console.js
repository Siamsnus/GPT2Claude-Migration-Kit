// GPT2Claude Migration Kit v3.0.5, console version. https://gpt2claude.com
// Paste into the browser console on chatgpt.com while logged in. Same code as the Firefox extension.
// Runs in this tab. Files can also come from provider download URLs. MIT License.
(function() {

  if (document.getElementById("g2c-panel")) { return "GPT2Claude: the panel is already open."; }
  if (!/(^|\.)chatgpt\.com$|(^|\.)chat\.openai\.com$/.test(location.hostname)) {
    alert("GPT2Claude: open chatgpt.com, log in, and paste the script there.");
    return "GPT2Claude: not on chatgpt.com.";
  }
  if (!document.getElementById("g2c-style")) {
    var st = document.createElement("style"); st.id = "g2c-style"; st.textContent = "/* GPT2Claude Migration Kit panel \u2014 Carbon amber. System fonts only, nothing loaded from the network. */\n@keyframes g2c-fadein{from{opacity:0;transform:translateY(calc(-50% + 16px))}to{opacity:1;transform:translateY(-50%)}}\n@keyframes g2c-shake{0%,100%{margin-right:0}25%{margin-right:6px}75%{margin-right:-6px}}\n@keyframes g2c-spin{to{transform:rotate(360deg)}}\n@keyframes g2c-blink{0%,100%{opacity:1}50%{opacity:.35}}\n\n#g2c-panel{--g2c-bg:#131313;--g2c-well:#0c0c0c;--g2c-raised:#1b1a17;--g2c-line:#3a372f;--g2c-ink:#f2efe6;--g2c-muted:#a39f94;--g2c-amber:#ffb224;--g2c-on-amber:#131313;--g2c-ok:#6fe08a;--g2c-bad:#ff7a6b;--g2c-mono:'Cascadia Mono','SF Mono',Consolas,'DejaVu Sans Mono',Menlo,monospace;--g2c-sans:'Segoe UI',system-ui,-apple-system,'Helvetica Neue',Arial,sans-serif;\nposition:fixed;top:50%;right:24px;transform:translateY(-50%);width:400px;background:var(--g2c-bg);border:1px solid var(--g2c-line);border-top:3px solid var(--g2c-amber);border-radius:3px;box-shadow:0 24px 60px rgba(0,0,0,.6);z-index:999999;font-family:var(--g2c-sans);font-size:13px;line-height:1.4;color:var(--g2c-ink);animation:g2c-fadein .25s ease-out}\n#g2c-panel *{box-sizing:border-box;margin:0;padding:0}\n#g2c-panel svg{display:inline-block;vertical-align:middle;flex-shrink:0}\n#g2c-panel b{color:var(--g2c-ink);font-weight:600}\n#g2c-panel a{color:var(--g2c-amber);text-decoration:underline}\n#g2c-panel button:focus-visible,#g2c-panel input:focus-visible,#g2c-panel a:focus-visible,#g2c-panel .g2c-setting-row:focus-visible{outline:2px solid var(--g2c-amber);outline-offset:2px}\n\n#g2c-panel .g2c-header{display:flex;justify-content:space-between;align-items:center;padding:10px 8px 10px 16px;border-bottom:1px solid var(--g2c-line);cursor:move}\n#g2c-panel .g2c-brand{font-family:var(--g2c-mono);font-size:15px;font-weight:600;letter-spacing:.04em;color:var(--g2c-ink)}\n#g2c-panel .g2c-brand .arrow{color:var(--g2c-amber);margin:0 8px}\n#g2c-panel .g2c-headright{display:flex;align-items:center;gap:8px}\n#g2c-panel .g2c-led{width:8px;height:8px;border-radius:50%;background:var(--g2c-ok);box-shadow:0 0 8px var(--g2c-ok)}\n#g2c-panel .g2c-version{font-family:var(--g2c-mono);font-size:10px;letter-spacing:.06em;color:var(--g2c-muted)}\n#g2c-panel .g2c-close{width:36px;height:36px;display:flex;align-items:center;justify-content:center;background:none;border:none;color:var(--g2c-muted);cursor:pointer;border-radius:2px}\n#g2c-panel .g2c-close:hover{background:var(--g2c-raised);color:var(--g2c-ink)}\n\n#g2c-panel .g2c-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-bottom:1px solid var(--g2c-line)}\n#g2c-panel .g2c-tab{height:40px;background:none;border:none;border-left:1px solid var(--g2c-line);color:var(--g2c-muted);font-family:var(--g2c-mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}\n#g2c-panel .g2c-tab:first-child{border-left:none}\n#g2c-panel .g2c-tab:hover{color:var(--g2c-ink)}\n#g2c-panel .g2c-tab.active{background:var(--g2c-amber);color:var(--g2c-on-amber);font-weight:600}\n\n#g2c-panel .g2c-body{padding:16px;max-height:68vh;overflow-y:auto;scrollbar-width:thin;scrollbar-color:var(--g2c-line) transparent}\n\n#g2c-panel .g2c-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:12px}\n#g2c-panel .g2c-stat{background:var(--g2c-well);border:1px solid var(--g2c-line);padding:8px 10px}\n#g2c-panel .g2c-stat-label{font-family:var(--g2c-mono);font-size:10px;letter-spacing:.08em;color:var(--g2c-muted)}\n#g2c-panel .g2c-stat-value{font-family:var(--g2c-mono);font-size:18px;font-weight:600;color:var(--g2c-amber);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#g2c-panel .g2c-stat-value.ok{color:var(--g2c-ok)}#g2c-panel .g2c-stat-value.bad{color:var(--g2c-bad)}\n\n/* Buttons: rows by default, tiles on the Export tab */\n#g2c-panel .g2c-export-btn{position:relative;width:100%;display:flex;align-items:center;gap:12px;padding:12px;margin-bottom:8px;text-align:left;background:var(--g2c-raised);border:1px solid var(--g2c-line);border-radius:2px;color:var(--g2c-ink);font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:border-color .15s}\n#g2c-panel .g2c-export-btn:hover{border-color:var(--g2c-amber)}\n#g2c-panel .g2c-export-btn.running{pointer-events:none;border-color:var(--g2c-amber)}\n#g2c-panel .g2c-export-btn.done{border-color:var(--g2c-ok)}\n#g2c-panel .g2c-export-btn.error{border-color:var(--g2c-bad)}\n#g2c-panel .g2c-btn-icon{width:22px;height:22px;display:flex;align-items:center;justify-content:center;flex-shrink:0;color:var(--g2c-amber)}\n#g2c-panel .g2c-export-btn.done .g2c-btn-icon{color:var(--g2c-ok)}\n#g2c-panel .g2c-export-btn.error .g2c-btn-icon{color:var(--g2c-bad)}\n#g2c-panel .g2c-btn-text{flex:1;min-width:0}\n#g2c-panel .g2c-btn-sub{font-size:12px;font-weight:400;color:var(--g2c-muted);margin-top:3px;overflow-wrap:anywhere}\n#g2c-panel .g2c-export-btn.accent,#g2c-panel #g2c-btn-all{background:var(--g2c-amber);border-color:var(--g2c-amber);color:var(--g2c-on-amber)}\n#g2c-panel .g2c-export-btn.accent:hover,#g2c-panel #g2c-btn-all:hover{background:#ffc24d}\n#g2c-panel .g2c-export-btn.accent .g2c-btn-icon,#g2c-panel #g2c-btn-all .g2c-btn-icon,#g2c-panel .g2c-export-btn.accent .g2c-btn-sub,#g2c-panel #g2c-btn-all .g2c-btn-sub{color:#3a2a00}\n#g2c-panel .g2c-export-btn.accent.running,#g2c-panel #g2c-btn-all.running{opacity:.85}\n\n#g2c-panel .g2c-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n#g2c-panel .g2c-tiles .g2c-export-btn{flex-direction:column;align-items:flex-start;gap:8px;min-height:96px;margin-bottom:0}\n#g2c-panel .g2c-tiles .g2c-export-btn::after{content:\"READY\";position:absolute;top:14px;right:12px;font-family:var(--g2c-mono);font-size:10px;font-weight:400;letter-spacing:.06em;color:var(--g2c-muted)}\n#g2c-panel .g2c-tiles .g2c-export-btn.running::after{content:\"RUNNING\";color:var(--g2c-amber);animation:g2c-blink 1.2s ease-in-out infinite}\n#g2c-panel .g2c-tiles .g2c-export-btn.done::after{content:\"DONE\";color:var(--g2c-ok)}\n#g2c-panel .g2c-tiles .g2c-export-btn.error::after{content:\"ERROR\";color:var(--g2c-bad)}\n#g2c-panel #g2c-btn-all::after{color:#3a2a00}\n#g2c-panel #g2c-btn-all.running::after,#g2c-panel #g2c-btn-all.done::after,#g2c-panel #g2c-btn-all.error::after{color:#3a2a00}\n#g2c-panel .g2c-divider{height:1px;background:var(--g2c-line);margin:8px 0}\n#g2c-panel .g2c-spinner{display:inline-block;width:16px;height:16px;border:2px solid var(--g2c-line);border-top-color:var(--g2c-amber);border-radius:50%;animation:g2c-spin .6s linear infinite}\n#g2c-panel #g2c-btn-all .g2c-spinner,#g2c-panel .g2c-export-btn.accent .g2c-spinner{border-color:rgba(19,19,19,.3);border-top-color:#131313}\n\n/* Scan and download */\n#g2c-panel .g2c-scan-hero{text-align:center;padding:16px 0 8px}\n#g2c-panel .g2c-scan-count{font-family:var(--g2c-mono);font-size:40px;font-weight:600;color:var(--g2c-amber);font-variant-numeric:tabular-nums;line-height:1}\n#g2c-panel .g2c-scan-label{font-family:var(--g2c-mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--g2c-muted);margin-top:6px}\n#g2c-panel .g2c-scan-status{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:12px;font-size:12px;color:var(--g2c-muted)}\n#g2c-panel .g2c-scan-dots{display:flex;gap:3px}\n#g2c-panel .g2c-scan-dots span{width:8px;height:8px;background:var(--g2c-amber);animation:g2c-blink 1.2s ease-in-out infinite}\n#g2c-panel .g2c-scan-dots span:nth-child(2){animation-delay:.2s}#g2c-panel .g2c-scan-dots span:nth-child(3){animation-delay:.4s}\n#g2c-panel .g2c-model-tags{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:12px;padding-top:12px;border-top:1px solid var(--g2c-line)}\n#g2c-panel .g2c-model-tags:empty{display:none}\n#g2c-panel .g2c-model-tag{font-family:var(--g2c-mono);font-size:10px;padding:3px 8px;background:var(--g2c-well);border:1px solid var(--g2c-line);color:var(--g2c-ink)}\n#g2c-panel .g2c-progress-bar{width:100%;height:14px;background:repeating-linear-gradient(90deg,#2a2822 0 12px,transparent 12px 15px);overflow:hidden}\n#g2c-panel .g2c-progress-fill{height:100%;width:0%;background:repeating-linear-gradient(90deg,var(--g2c-amber) 0 12px,transparent 12px 15px);transition:width .3s ease}\n#g2c-panel .g2c-progress-pct{font-family:var(--g2c-mono);font-size:12px;color:var(--g2c-amber);text-align:right;margin-top:6px}\n#g2c-panel .g2c-dl-title{font-size:12px;color:var(--g2c-muted);margin-top:6px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#g2c-panel .g2c-dl-remaining,#g2c-panel .g2c-dl-mode{font-family:var(--g2c-mono);font-size:11px;letter-spacing:.04em;color:var(--g2c-muted);text-align:center;margin-top:8px}\n\n#g2c-panel .g2c-complete{text-align:center;padding:12px 0}\n#g2c-panel .g2c-complete-icon{color:var(--g2c-ok);margin-bottom:6px}\n#g2c-panel .g2c-complete-title{font-size:17px;font-weight:600;color:var(--g2c-ink)}\n#g2c-panel .g2c-complete-sub{font-family:var(--g2c-mono);font-size:12px;color:var(--g2c-muted);margin-top:6px}\n#g2c-panel .g2c-whatsnext{margin:12px 0;padding:12px;background:var(--g2c-well);border:1px solid var(--g2c-line);text-align:left}\n#g2c-panel .g2c-whatsnext-title{font-family:var(--g2c-mono);font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--g2c-muted);margin-bottom:8px}\n#g2c-panel .g2c-whatsnext-item{font-size:12px;color:var(--g2c-ink);line-height:1.7;margin-bottom:8px}\n#g2c-panel .g2c-whatsnext-item:last-child{margin-bottom:0}\n#g2c-panel .g2c-next-head{font-weight:600}\n#g2c-panel .g2c-tag{font-family:var(--g2c-mono);font-size:10px;color:var(--g2c-ok);border:1px solid var(--g2c-ok);padding:0 5px;margin-left:4px}\n#g2c-panel .g2c-warnbox{margin:10px 0;padding:10px 12px;background:#221a08;border:1px solid var(--g2c-amber);font-size:12px;color:var(--g2c-ink);text-align:left}\n#g2c-panel .g2c-warnbox-title{font-weight:600;color:var(--g2c-amber);margin-bottom:4px}\n#g2c-panel .g2c-warnbox-item{margin-top:4px;padding-left:10px;border-left:2px solid var(--g2c-line)}\n\n/* Filters, history, settings */\n#g2c-panel .g2c-filter-section{margin-bottom:12px}\n#g2c-panel .g2c-filter-label{font-family:var(--g2c-mono);font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--g2c-muted);margin-bottom:6px}\n#g2c-panel .g2c-filter-input{width:100%;padding:7px 10px;background:var(--g2c-well);border:1px solid var(--g2c-line);border-radius:2px;color:var(--g2c-ink);font-family:var(--g2c-mono);font-size:12px;color-scheme:dark}\n#g2c-panel .g2c-filter-input:focus{border-color:var(--g2c-amber);outline:none}\n#g2c-panel .g2c-filter-input::placeholder{color:#8a867c}\n#g2c-panel input[type=\"checkbox\"]{accent-color:var(--g2c-amber)}\n#g2c-panel input[type=\"date\"],#g2c-panel input[type=\"number\"],#g2c-panel input[type=\"text\"]{color-scheme:dark}\n#g2c-panel .g2c-filter-summary{font-family:var(--g2c-mono);font-size:12px;color:var(--g2c-amber);padding:8px 0}\n#g2c-panel .g2c-history-item{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:var(--g2c-well);border:1px solid var(--g2c-line);margin-bottom:8px}\n#g2c-panel .g2c-history-date{font-size:13px;font-weight:600}\n#g2c-panel .g2c-history-meta{font-family:var(--g2c-mono);font-size:11px;color:var(--g2c-muted);margin-top:2px}\n#g2c-panel .g2c-history-badge{font-family:var(--g2c-mono);font-size:10px;letter-spacing:.04em;text-transform:uppercase;padding:2px 6px;border:1px solid currentColor}\n#g2c-panel .g2c-history-badge.full{color:var(--g2c-ok)}#g2c-panel .g2c-history-badge.incremental{color:var(--g2c-amber)}\n#g2c-panel .g2c-setting-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 12px;background:var(--g2c-well);border:1px solid var(--g2c-line);cursor:pointer;margin-bottom:6px}\n#g2c-panel .g2c-setting-row:hover{border-color:var(--g2c-amber)}\n#g2c-panel .g2c-setting-label{font-size:12px}\n#g2c-panel .g2c-toggle{width:36px;height:18px;flex-shrink:0;position:relative;border:1px solid var(--g2c-line);transition:background .2s}\n#g2c-panel .g2c-toggle.on{background:var(--g2c-amber);border-color:var(--g2c-amber)}#g2c-panel .g2c-toggle.off{background:var(--g2c-raised)}\n#g2c-panel .g2c-toggle-knob{width:14px;height:14px;position:absolute;top:1px;transition:left .2s}\n#g2c-panel .g2c-toggle.on .g2c-toggle-knob{left:19px;background:var(--g2c-on-amber)}#g2c-panel .g2c-toggle.off .g2c-toggle-knob{left:1px;background:var(--g2c-muted)}\n#g2c-panel .g2c-empty{text-align:center;padding:28px 0;color:var(--g2c-muted);font-size:13px}\n#g2c-panel .g2c-btn-danger{width:100%;padding:9px 12px;background:var(--g2c-well);border:1px solid var(--g2c-line);border-radius:2px;color:var(--g2c-bad);font-family:inherit;font-size:12px;cursor:pointer;text-align:left}\n#g2c-panel .g2c-btn-danger:hover{border-color:var(--g2c-bad)}\n\n/* Log and footer */\n#g2c-panel .g2c-log{display:none;margin-top:10px;max-height:140px;overflow-y:auto;background:var(--g2c-well);border:1px solid var(--g2c-line);padding:8px 10px;font-family:var(--g2c-mono);font-size:11px;line-height:1.6;color:var(--g2c-muted);scrollbar-width:thin}\n#g2c-panel .g2c-log.visible{display:block}\n#g2c-panel .g2c-log-entry{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#g2c-panel .g2c-log-entry.error{color:var(--g2c-bad)}#g2c-panel .g2c-log-entry.success{color:var(--g2c-ok)}\n#g2c-panel .g2c-toggle-log,#g2c-panel .g2c-copy-log{background:none;border:none;color:var(--g2c-muted);font-family:var(--g2c-mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase;cursor:pointer;padding:6px 0;margin-top:10px}\n#g2c-panel .g2c-copy-log{margin-left:14px}\n#g2c-panel .g2c-toggle-log:hover,#g2c-panel .g2c-copy-log:hover{color:var(--g2c-amber)}\n#g2c-panel .g2c-footer{display:flex;justify-content:space-between;align-items:center;padding:10px 16px;border-top:1px solid var(--g2c-line);font-family:var(--g2c-mono);font-size:10px;letter-spacing:.06em;text-transform:uppercase}\n#g2c-panel .g2c-footer-text{color:var(--g2c-muted)}\n#g2c-panel .g2c-footer-links{display:flex;gap:12px}\n\n@media (prefers-reduced-motion:reduce){#g2c-panel,#g2c-panel *{animation:none!important;transition:none!important}}\n";
    (document.head || document.documentElement).appendChild(st);
  }
  // Stand-in for the extension's background page: same messages, kept in this browser's
  // storage for chatgpt.com. Nothing is sent anywhere.
  var browser = (function() {
    var KEY = "gpt2claude_kit";
    var mem = null, listener = null;
    function load() {
      if (mem) return mem;
      try { mem = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { mem = {}; }
      return mem;
    }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); return true; } catch (e) { mem = null; return false; } }
    var DEFAULTS = { autoIncrement: true, includeArchived: true, includeShared: true, includeBranches: true, includeThinking: true, includeAccountDetails: false, notifyComplete: false };
    function handle(m) {
      var d = load();
      if (m.type === "getHistory") return d.exportHistory || [];
      if (m.type === "getPreviousIds") return d.exportedIds || {};
      if (m.type === "getSettings") return d.settings || DEFAULTS;
      if (m.type === "getLastExport") return (d.exportHistory && d.exportHistory[0]) || null;
      if (m.type === "saveSettings") { d.settings = m.settings; return { success: save() }; }
      if (m.type === "clearHistory") { d.exportHistory = []; d.exportedIds = {}; return { success: save() }; }
      if (m.type === "saveExport") {
        var h = d.exportHistory || [];
        h.unshift({ date: new Date().toISOString(), conversations: m.count || 0, errors: m.errors || 0, size: m.size || "0 KB", type: m.exportType || "Full export" });
        d.exportHistory = h.slice(0, 20);
        var ids = d.exportedIds || {};
        (m.revisions || []).forEach(function(row) { ids[row.key] = row.revision; });
        d.exportedIds = ids; return { success: save() };
      }
      return null; // "notify" and anything else: nothing to do without an extension
    }
    return { runtime: {
      sendMessage: function(m) { try { return Promise.resolve(handle(m || {})); } catch (e) { return Promise.reject(e); } },
      onMessage: { addListener: function(f) { listener = f; } },
      getURL: function() { return "https://gpt2claude.com/#faq"; },
      _open: function() { if (listener) listener({ action: "openPanel" }); }
    } };
  })();

// GPT2Claude Migration Kit — Export Engine v3.0.5
// Core export logic — all API interaction happens here
// Fixes: current_node traversal, batch ID matching, shared pagination,
//        rich content handling, confirmed revisions, truncation recovery
// v2.8:  sidebar project discovery (paged), full branch export, visible warnings,
//        scheduled tasks, Library files and generated images (zip)

var G2C = (function() {
  "use strict";

  var VERSION = "3.0.5";
  var BUILD = "";
  var _curMapping = null, _curPath = null, _inBranch = 0; // mapping of the chat being processed, for fragment checks
  var BATCH_SIZE = 10;
  var token = null;
  var accountInfo = null;
  var historyScope = null;
  // Who is signed in, as a one-way fingerprint. Used to keep a paused export with its account.
  var sessionUser = "";
  var identity = null; // { mark, exact } or null when the account could not be read
  var logCallback = null;
  var warnings = [];
  var exportOpts = { includeThinking: true };

  function setCallbacks(onLog) {
    logCallback = onLog;
  }

  // ══ Diagnostics recorder ══
  // Local UI strings and API inspection data never go into a shared report.
  // Only aggregate counters are selected in buildDiagnosticReport.
  var PM = "\u2063"; // invisible marker around private text inside log lines
  function priv(v) { return PM + String(v == null ? "" : v).split(PM).join("") + PM; }
  function showText(v) { return String(v).split(PM).join(""); }
  function bump(obj, key, by) { key = String(key); obj[key] = (obj[key] || 0) + (by || 1); }

  // Ordered event log for the diagnostic report: what happened, in what order, and when.
  // An event is a fixed name plus whole numbers, true/false and a few fixed words.
  // Nothing from a chat, a title, an ID, a token or an address can get in.
  var EVENT_LIMIT = 1500;
  var EVENT_WORDS = ["main", "archived", "shared", "projects", "complete", "cancelled", "rate_limit", "connection",
    "signed_out", "error", "recovered", "disagree", "repeated", "unreadable", "http", "page_limit"];
  function event(name, data) {
    if (!diag || !diag.events) return;
    var row = { t: Math.round((Date.now() - diag.started) / 100) / 10, e: String(name).replace(/[^a-z_]/g, "").slice(0, 32) };
    for (var key in (data || {})) {
      var value = data[key], safeKey = String(key).replace(/[^a-z_]/g, "").slice(0, 24);
      if (!safeKey || safeKey === "t" || safeKey === "e") continue;
      if (typeof value === "number" && isFinite(value)) row[safeKey] = Math.round(value);
      else if (typeof value === "boolean") row[safeKey] = value;
      else if (typeof value === "string" && EVENT_WORDS.indexOf(value) !== -1) row[safeKey] = value;
    }
    // Keep the beginning and the most recent part of a very long run.
    if (diag.events.length >= EVENT_LIMIT) { diag.events.splice(EVENT_LIMIT / 2, 1); diag.eventsDropped++; }
    diag.events.push(row);
  }
  function newDiag() {
    return {
      calls: 0, failed: 0, endpoints: Object.create(null), logCount: 0, warningCount: 0,
      started: Date.now(), events: [], eventsDropped: 0, rateWaits: 0,
      content: { nodes: 0, content_types: {}, empty_by_type: {}, part_types: {}, roles: {}, recipients: {}, metadata_keys: {},
                 fallback_structured: 0, fallback_json: 0, fallback_text_field: 0, fallback_json_types: {}, unknown_part_keys: {},
                 content_keys_by_type: {}, part_keys_by_type: {}, placeholder_thinking: 0,
                 attachment_keys: {}, content_reference_types: {}, content_reference_keys: {}, content_reference_item_keys: {},
                 citation_metadata_keys: {}, paragen_keys: {} },
      conversations: { processed: 0, keys: {}, no_mapping: 0, no_current_node: 0, zero_messages: 0, node_buckets: {},
                       with_branches: 0, branches: 0, branch_messages: 0, max_branch_messages: 0 },
      scan: null, download: null, library: null, images: null, file_downloads: [], api_check: null
    };
  }
  var diag = newDiag();

  // Fixed names only. Never copy query parameters, slugs or arbitrary hosts.
  function routeName(url) {
    var path;
    try {
      var u = new URL(url, "https://chatgpt.com");
      if (u.origin !== "https://chatgpt.com") return "external";
      path = u.pathname;
    } catch (_) { return "other"; }
    if (path === "/api/auth/session") return "session";
    if (path === "/backend-api/conversations/batch") return "batch";
    if (path === "/backend-api/conversations") return u.searchParams.get("is_archived") === "true" ? "archived" : "list";
    if (path === "/backend-api/memories") return "memories";
    if (path === "/backend-api/shared_conversations") return "shared_list";
    if (path.startsWith("/backend-api/conversation/")) return "chat";
    if (path.startsWith("/backend-api/share/")) return "shared_chat";
    if (path.startsWith("/backend-api/gizmos/")) return "projects";
    if (path.startsWith("/backend-api/files/")) return "files";
    if (path.startsWith("/backend-api/my/recent/image_gen")) return "images";
    return "other";
  }

  function shapeOf(j) {
    try {
      if (Array.isArray(j)) return { array: j.length, item_keys: j[0] && typeof j[0] === "object" ? Object.keys(j[0]).slice(0, 60) : null };
      if (!j || typeof j !== "object") return { type: typeof j };
      var out = { keys: Object.keys(j).slice(0, 60), lists: {} };
      for (var k in j) {
        if (Array.isArray(j[k])) {
          out.lists[k] = j[k].length;
          if (!out.item_keys && j[k][0] && typeof j[k][0] === "object") out.item_keys = Object.keys(j[k][0]).slice(0, 60);
        }
      }
      if ("cursor" in j) out.cursor = j.cursor === null ? "null" : typeof j.cursor;
      if ("total" in j && typeof j.total === "number") out.total = j.total;
      return out;
    } catch (e) { return null; }
  }

  async function fetch(url, init) {
    var start = Date.now(), status = 0;
    try {
      var response = await globalThis.fetch(url, init);
      status = response.status;
      return response;
    } finally {
      var key = routeName(url);
      var ep = diag.endpoints[key] || (diag.endpoints[key] = { calls: 0, status: {}, total_ms: 0 });
      diag.calls++;
      ep.calls++;
      ep.total_ms += Math.max(0, Date.now() - start);
      if (status < 200 || status >= 300) diag.failed++;
      bump(ep.status, Number.isInteger(status) && status >= 100 && status <= 599 ? status : 0);
    }
  }

  function log(msg, type) {
    diag.logCount++;
    if (logCallback) logCallback(showText(msg), type);
  }

  // A warning is something the user must see: data may be missing.
  function warn(msg) {
    warnings.push(showText(msg));
    diag.warningCount++;
    log("WARNING: " + msg, "error");
  }
  function getWarnings() { return warnings.slice(); }
  function clearWarnings() { warnings = []; }

  // ── Authentication ──
  async function authenticate() {
    if (token) return token;
    log("Authenticating...");
    var resp = await fetch("https://chatgpt.com/api/auth/session", { credentials: "include" });
    if (resp.status !== 200) throw new Error("Auth failed (HTTP " + resp.status + "). Are you logged in?");
    var data = await resp.json();
    if (!data.accessToken) throw new Error("No token found. Please refresh chatgpt.com and try again.");
    token = data.accessToken;
    sessionUser = data.user && data.user.id ? String(data.user.id) : "";
    log("Authenticated OK");
    await detectAccount();
    return token;
  }

  async function sha256Hex(text) {
    var digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(text))));
    return Array.from(digest, function(b) { return b.toString(16).padStart(2, "0"); }).join("");
  }

  async function detectAccount() {
    // Start clean: a failed or ambiguous lookup must not leave the previous account in place.
    historyScope = null;
    accountInfo = null;
    identity = null;
    try {
      var resp = await fetch("https://chatgpt.com/backend-api/accounts/check/v4-2023-04-27", {
        credentials: "include", headers: { Authorization: "Bearer " + token }
      });
      if (resp.status !== 200) return null;
      var data = await resp.json();
      var accounts = data.accounts || {};
      var keys = Object.keys(accounts).filter(function(k) { return k !== "default"; });
      if (keys.length === 0) return null;
      var acct = (accounts[keys[0]] || {}).account || {};
      var canHash = !!(globalThis.crypto && crypto.subtle);
      // Without an unambiguous account, include the chats again. The local history
      // needs a stable scope, not the account details from the export.
      if (keys.length === 1 && canHash) historyScope = await sha256Hex(acct.account_id || keys[0]);
      if (canHash) {
        var ids = keys.map(function(k) { return String((accounts[k].account || {}).account_id || k); }).sort();
        // With several workspaces the list is the same whichever one is open, so it is not exact.
        identity = { mark: await sha256Hex(JSON.stringify([sessionUser, ids])), exact: keys.length === 1 };
      }
      accountInfo = {
        account_id: acct.account_id || keys[0],
        plan_type: acct.plan_type || "unknown",
        structure: acct.structure || "unknown",
        workspace_type: acct.workspace_type || null,
        features: accounts[keys[0]].features || []
      };
      var label = accountInfo.plan_type.charAt(0).toUpperCase() + accountInfo.plan_type.slice(1);
      var scope = accountInfo.structure === "personal" ? "personal" : accountInfo.structure;
      if (accountInfo.workspace_type) scope += "/" + accountInfo.workspace_type;
      log("Account: " + label + " (" + scope + ")");
      return accountInfo;
    } catch (e) {
      log("Account detection: " + e.message);
      return null;
    }
  }

  function headers() {
    return { Authorization: "Bearer " + token };
  }

  // Some newer endpoints (Library) also want the account id.
  function accountHeaders() {
    var h = { Authorization: "Bearer " + token };
    if (accountInfo && accountInfo.account_id) h["ChatGPT-Account-ID"] = accountInfo.account_id;
    return h;
  }

  // GET with rate-limit handling. Returns { status, json } and never throws.
  async function apiGet(url, hdrs) {
    var tries = 0;
    while (true) {
      try {
        var resp = await fetch(url, { credentials: "include", headers: hdrs || headers() });
        if (resp.status === 429 && tries < 3) {
          tries++;
          log("Rate limited, waiting 30s…", "error");
          await delay(30000);
          continue;
        }
        var json = null;
        try { json = await resp.json(); } catch (e) {}
        return { status: resp.status, json: json };
      } catch (e) {
        if (tries < 2) { tries++; await delay(2000); continue; }
        return { status: 0, json: null, error: e.message };
      }
    }
  }

  // ── Utility ──
  function delay(ms) {
    return new Promise(function(resolve) { setTimeout(resolve, ms); });
  }

  function getModel(conv) {
    return conv.default_model_slug || conv.model || conv.model_slug || conv.gpt_model || "unknown";
  }

  function getTimestamp(conv) {
    var t = conv.update_time || conv.updated_at || conv.create_time || conv.created_at || 0;
    if (!t) return 0;
    if (typeof t === "string") { var ms = new Date(t).getTime() / 1000; return isNaN(ms) ? 0 : ms; }
    return t > 1e12 ? t / 1000 : t;
  }

  function downloadFile(content, filename, type) {
    var blob = content instanceof Blob ? content : new Blob([content], { type: type || "text/plain" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a);
    setTimeout(function() { URL.revokeObjectURL(url); }, 60000);
    log("Download requested: " + filename, "success");
  }

  function estimateTime(count) {
    var seconds = 5 * Math.ceil(count / BATCH_SIZE);
    if (seconds < 60) return "~" + Math.max(Math.round(seconds), 1) + " seconds";
    var mins = Math.round(seconds / 60);
    return mins < 60 ? "~" + mins + " minutes" : "~" + (seconds / 3600).toFixed(1) + " hours";
  }

  // ── Export Memories ──
  // ChatGPT has stored memory dates as seconds, milliseconds and ISO text at different times.
  function memoryDate(v) {
    if (v === null || v === undefined || v === "") return null;
    var d = null;
    if (typeof v === "number" || /^\d+(\.\d+)?$/.test(String(v))) {
      var n = Number(v);
      if (n > 0) d = new Date(n < 1e11 ? n * 1000 : n);
    } else {
      d = new Date(String(v));
    }
    if (!d || isNaN(d.getTime())) return null;
    var y = d.getUTCFullYear();
    if (y < 2022 || d.getTime() > Date.now() + 86400000) return null; // ChatGPT memory did not exist before 2022
    return d;
  }
  function ymd(d) { return d.toISOString().slice(0, 10); }

  async function exportMemories() {
    log("Fetching memories...");
    await authenticate();
    var resp = await fetch("https://chatgpt.com/backend-api/memories?include_memory_entries=true", {
      credentials: "include", headers: headers()
    });
    if (resp.status !== 200) throw new Error("Could not fetch memories (HTTP " + resp.status + ")");
    var data = await resp.json();
    var memories = data.memories || data.results || data;
    var total = 0, warm = 0, cold = 0, dated = 0, oldest = null, newest = null;
    var body = "";
    if (Array.isArray(memories)) {
      total = memories.length;
      var rows = [];
      for (var i = 0; i < memories.length; i++) {
        var m = memories[i] || {};
        var saved = memoryDate(m.created_timestamp) || memoryDate(m.created_at) || memoryDate(m.create_time);
        var updated = memoryDate(m.last_updated) || memoryDate(m.updated_at) || memoryDate(m.update_time);
        if (saved && updated && updated.getTime() < saved.getTime()) updated = null;
        var latest = updated || saved, first = saved || updated;
        if (latest) {
          dated++;
          if (!oldest || first < oldest) oldest = first;
          if (!newest || latest > newest) newest = latest;
        }
        rows.push({ m: m, i: i, saved: saved, updated: updated, latest: latest ? latest.getTime() : -1 });
      }
      // Newest first. Memories without a date keep ChatGPT's order (active before older) at the end.
      rows.sort(function(a, b) {
        if (a.latest !== b.latest) return b.latest - a.latest;
        var aw = a.m.status === "warm" ? 0 : 1, bw = b.m.status === "warm" ? 0 : 1;
        return aw !== bw ? aw - bw : a.i - b.i;
      });
      for (var r = 0; r < rows.length; r++) {
        var row = rows[r], mm = row.m;
        var content = mm.content || mm.value || mm.text || mm.memory || JSON.stringify(mm);
        var status = mm.status || "unknown";
        if (status === "warm") warm++; else if (status === "cold") cold++;
        var meta = [];
        if (row.saved) meta.push("saved " + ymd(row.saved));
        if (row.updated && (!row.saved || ymd(row.updated) !== ymd(row.saved))) meta.push("updated " + ymd(row.updated));
        if (status === "cold") meta.push("older/less relevant");
        if (mm.gizmo_id) meta.push("project memory");
        // Lines after the first are indented, so a numbered list inside a memory cannot be mistaken for the next memory.
        var text = String(content).replace(/\r\n?/g, "\n").replace(/\s+$/, "").split("\n").map(function(l, li) {
          return li === 0 || l === "" ? l : "   " + l;
        }).join("\n");
        body += (r + 1) + ". " + (meta.length ? "[" + meta.join(" | ") + "] " : "") + text + "\n";
      }
    } else {
      body = JSON.stringify(memories, null, 2);
    }
    var md = "# ChatGPT Memory Export\n";
    md += "# Exported: " + new Date().toISOString() + "\n";
    md += "# Tool: GPT2Claude Migration Kit v" + VERSION + "\n";
    if (data.memory_num_tokens) {
      md += "# Tokens used: " + data.memory_num_tokens + " / " + (data.memory_max_tokens || "?") + "\n";
    }
    md += "# Format: 2\n";
    if (dated > 0) {
      md += "# Dates: " + dated + " of " + total + " memories are dated, from " + ymd(oldest) + " to " + ymd(newest) + ". Newest first.\n";
      md += "# Note: each memory shows the date ChatGPT saved or last updated it. Old memories may be out of date.\n";
    } else if (total > 0) {
      md += "# Dates: ChatGPT gave no dates for these memories.\n";
    }
    md += "\n" + body;
    var summary = total + " memories (" + warm + " active" + (cold > 0 ? ", " + cold + " older" : "") + ")" +
      (dated ? ", dated " + ymd(oldest).slice(0, 7) + " to " + ymd(newest).slice(0, 7) : "");
    log("Found " + summary);
    if (total > 0) {
      var s0 = memories[0] || {};
      log("Memory dates: " + dated + " of " + total + (dated ? ", " + ymd(oldest) + " to " + ymd(newest) : "") +
        " (date fields: created_timestamp " + typeof s0.created_timestamp + ", last_updated " + typeof s0.last_updated + ", updated_at " + typeof s0.updated_at + ")");
    }
    downloadFile(md, "chatgpt_memories.md", "text/markdown");
    return { total: total, warm: warm, cold: cold, dated: dated, oldest: oldest ? ymd(oldest) : null, newest: newest ? ymd(newest) : null, summary: summary };
  }

  // ── Content Extraction (fix #7: handle rich/structured parts) ──
  function extractContentRaw(node) {
    if (!node || !node.message || !node.message.content) return "";
    var c = node.message.content;
    var type = c.content_type;
    if (type === "model_editable_context") return "";
    if (type === "thoughts") {
      // ChatGPT stores a short summary of the model's reasoning. Export it when present; an empty placeholder is dropped.
      if (!exportOpts.includeThinking || !Array.isArray(c.thoughts)) return "";
      var th = [];
      for (var ti = 0; ti < c.thoughts.length; ti++) {
        var tt = c.thoughts[ti];
        if (!tt || typeof tt !== "object") continue;
        var line = (tt.summary ? "**" + String(tt.summary).trim() + "**\n" : "") + (tt.content ? String(tt.content).trim() : "");
        if (line.trim()) th.push(line.trim());
      }
      return th.length ? th.join("\n\n") : "";
    }
    if (type === "reasoning_recap") return "[" + (c.content || "Thinking...") + "]";
    if (type === "tether_quote") {
      var tq = "";
      if (c.title || c.url) tq += "> Source: " + (c.title || c.domain || "") + (c.url ? " (" + c.url + ")" : "") + "\n";
      if (c.text) tq += "> " + String(c.text).split("\n").join("\n> ");
      return tq;
    }
    if (type === "tether_browsing_display") {
      var tb = [];
      if (c.summary) tb.push(c.summary);
      if (c.result) tb.push(c.result);
      return tb.length ? "[🔍 browsing]\n" + tb.join("\n") : "";
    }
    if (type === "system_error") return "[error" + (c.name ? ": " + c.name : "") + "] " + (c.text || "");
    if (type === "user_editable_context") {
      var ue = [];
      if (c.user_profile) ue.push(c.user_profile);
      if (c.user_instructions) ue.push(c.user_instructions);
      return ue.length ? "[custom instructions in effect]\n" + ue.join("\n\n") : "";
    }
    if (type === "code" || type === "execution_output") {
      var lang = c.language || "";
      if (lang === "unknown" && (c.text || "").indexOf("search(") !== 0) lang = "";
      var text = c.text || "";
      if (lang === "unknown" && text.indexOf("search(") === 0) return "[🔍 " + text + "]";
      return "```" + lang + "\n" + text + "\n```";
    }
    var parts = c.parts;
    if (!Array.isArray(parts)) {
      if (typeof c.text === "string") { diag.content.fallback_text_field++; return c.text; }
      if (typeof c.result === "string") { diag.content.fallback_text_field++; return c.result; }
      diag.content.fallback_json++;
      bump(diag.content.fallback_json_types, type || "?");
      return JSON.stringify(c);
    }
    var result = [];
    for (var i = 0; i < parts.length; i++) {
      if (typeof parts[i] === "string") {
        result.push(parts[i]);
      } else if (parts[i] && typeof parts[i] === "object") {
        // Image asset pointers
        if (parts[i].content_type === "image_asset_pointer" || parts[i].asset_pointer) {
          var dallePrompt = parts[i].metadata && parts[i].metadata.dalle && parts[i].metadata.dalle.prompt;
          result.push("[🖼 " + (dallePrompt ? "DALL-E: " + dallePrompt : "image") + "]");
        }
        // Text-like objects
        else if (parts[i].text) { result.push(parts[i].text); }
        else if (parts[i].content) { result.push(typeof parts[i].content === "string" ? parts[i].content : JSON.stringify(parts[i].content)); }
        else if (parts[i].caption) { result.push(parts[i].caption); }
        // Tool outputs and other structured content
        else {
          diag.content.fallback_structured++;
          bump(diag.content.unknown_part_keys, Object.keys(parts[i]).sort().slice(0, 8).join(","));
          result.push("[structured: " + JSON.stringify(parts[i]).substring(0, 200) + "]");
        }
      }
    }
    var joined = result.join("\n");
    // Clean up ChatGPT citation markers
    joined = joined.replace(/\uE200cite(\uE202turn\dsearch\d+)+\uE201/g, "");
    joined = joined.replace(/\uE200image_group\uE202\{[^}]*\}\uE201/g, "[🖼 images]");
    joined = joined.replace(/\uE200[\s\S]*?\uE201/g, "");
    return joined;
  }

  // Long replies are stored twice: as hidden pieces and as one merged message.
  // Keep the merged one only, and only when it really is in this chat.
  function isDuplicateFragment(node) {
    try {
      var md = node.message.metadata || {};
      if (!md.is_message_fragment || !md.merged_message_id || !_curMapping || !_curPath || _inBranch) return false;
      // Only when the merged message is on the exported path itself
      for (var i = 0; i < _curPath.length; i++) {
        var nn = _curMapping[_curPath[i]], mm = nn && nn.message;
        if (mm && mm !== node.message && mm.content && (mm.id === md.merged_message_id || _curPath[i] === md.merged_message_id)) return true;
      }
    } catch (e) {}
    return false;
  }

  function extractContent(node) {
    var out = extractContentRaw(node);
    if (typeof out === "string" && out.indexOf("\uE200") !== -1) out = out.replace(/\uE200[\s\S]*?\uE201/g, "");
    if (out && isDuplicateFragment(node)) { diag.content.fragments_dropped = (diag.content.fragments_dropped || 0) + 1; out = ""; }
    try {
      var m = node && node.message;
      if (m && m.content) {
        var c = diag.content, type = m.content.content_type || "?";
        c.nodes++; bump(c.content_types, type);
        if (!String(out).trim()) bump(c.empty_by_type, type);
        if (type === "thoughts" && !String(out).trim()) c.placeholder_thinking++;
        var ck = c.content_keys_by_type[type] || (c.content_keys_by_type[type] = {});
        for (var cn in m.content) if (cn !== "content_type") bump(ck, cn + ":" + (Array.isArray(m.content[cn]) ? "array" : typeof m.content[cn]));
        if (type === "thoughts" && Array.isArray(m.content.thoughts) && m.content.thoughts[0] && typeof m.content.thoughts[0] === "object") {
          var tk = c.part_keys_by_type["thoughts[]"] || (c.part_keys_by_type["thoughts[]"] = {});
          for (var tn in m.content.thoughts[0]) bump(tk, tn + ":" + typeof m.content.thoughts[0][tn]);
        }
        if (m.metadata && m.metadata.is_visually_hidden_from_conversation) bump(c.hidden_by_type || (c.hidden_by_type = {}), type);
        bump(c.roles, (m.author && m.author.role) || "?");
        if (m.recipient) bump(c.recipients, String(m.recipient).substring(0, 40));
        if (Array.isArray(m.content.parts)) {
          for (var i = 0; i < m.content.parts.length; i++) {
            var pt = m.content.parts[i];
            bump(c.part_types, typeof pt === "string" ? "string" : (pt && pt.content_type) || typeof pt);
            if (pt && typeof pt === "object") {
              var pkn = pt.content_type || "object";
              var pk = c.part_keys_by_type[pkn] || (c.part_keys_by_type[pkn] = {});
              for (var pn in pt) bump(pk, pn + ":" + typeof pt[pn]);
            }
          }
        }
        if (m.metadata) for (var k in m.metadata) bump(c.metadata_keys, k);
      }
    } catch (e) {}
    return out;
  }

  function getRole(node) {
    return (node.message && node.message.author && node.message.author.role) || "unknown";
  }
  function getNodeModel(node) {
    return (node.message && node.message.metadata && node.message.metadata.model_slug) || null;
  }
  function getNodeTimestamp(node) {
    return (node.message && node.message.create_time) || null;
  }

  // ── Conversation Processing (fix #2: use current_node, walk backwards) ──
  function fileIdFromPointer(p) {
    var tail = String(p || "").split("://").pop();
    var m = tail.match(/(file[-_][A-Za-z0-9]+)/);
    return m ? m[1] : (tail && tail.length < 80 ? tail : null);
  }

  // Build one exported message. Extra fields are only added when ChatGPT has the data.
  function makeMsg(node, content) {
    var m = node.message, md = m.metadata || {}, ctype = (m.content && m.content.content_type) || "";
    var msg = { role: getRole(node), content: content, timestamp: getNodeTimestamp(node), model: getNodeModel(node) };
    if (ctype === "thoughts") msg.kind = "thinking";
    else if (ctype === "reasoning_recap") msg.kind = "thinking_recap";
    if (md.is_visually_hidden_from_conversation) msg.hidden = true;
    // A message the model sent to a tool (image prompt, code to run), not to the user
    if (msg.role === "assistant" && typeof m.recipient === "string" && m.recipient && m.recipient !== "all") msg.to = m.recipient.substring(0, 60);
    try {
      // Files the user attached, and images inside the message
      var files = [], seenF = {};
      if (Array.isArray(md.attachments)) {
        for (var a = 0; a < md.attachments.length && a < 50; a++) {
          var at = md.attachments[a];
          if (!at || typeof at !== "object") continue;
          for (var ak in at) bump(diag.content.attachment_keys, ak + ":" + typeof at[ak]);
          var f = { file_id: at.id || at.file_id || null, name: at.name || at.file_name || null, mime: at.mime_type || at.mimeType || null, size: at.size || at.size_bytes || null };
          if (at.library_file_id) f.library_file_id = at.library_file_id;
          if (at.width && at.height) { f.width = at.width; f.height = at.height; }
          if (f.file_id) seenF[f.file_id] = true;
          if (f.file_id || f.name) files.push(f);
        }
      }
      var parts = m.content && m.content.parts;
      if (Array.isArray(parts)) {
        for (var pi = 0; pi < parts.length; pi++) {
          var pt = parts[pi];
          if (pt && typeof pt === "object" && pt.asset_pointer) {
            var fid = fileIdFromPointer(pt.asset_pointer);
            if (fid && !seenF[fid]) { seenF[fid] = true; files.push({ file_id: fid, name: null, mime: "image", size: pt.size_bytes || null, width: pt.width || null, height: pt.height || null }); }
          }
        }
      }
      if (files.length) msg.attachments = files;

      // Source links behind citation markers
      var cites = [], seenU = {}, fileRefs = [], seenR = {};
      var addCite = function(title, url) {
        if (!url || typeof url !== "string" || seenU[url] || cites.length >= 60) return;
        seenU[url] = true; cites.push({ title: title ? String(title).substring(0, 300) : null, url: url });
      };
      if (Array.isArray(md.content_references)) {
        for (var r = 0; r < md.content_references.length; r++) {
          var cr = md.content_references[r];
          if (!cr || typeof cr !== "object") continue;
          bump(diag.content.content_reference_types, cr.type || "?");
          for (var ck2 in cr) bump(diag.content.content_reference_keys, ck2 + ":" + (Array.isArray(cr[ck2]) ? "array" : typeof cr[ck2]));
          addCite(cr.title, cr.url);
          if (cr.type === "file" && (cr.name || cr.id) && fileRefs.length < 40) {
            var fk = cr.id || cr.name;
            if (!seenR[fk]) { seenR[fk] = true; var fr = { name: cr.name || null, file_id: typeof cr.id === "string" ? cr.id : null };
              if (typeof cr.library_file_id === "string") fr.library_file_id = cr.library_file_id;
              if (typeof cr.cloud_doc_url === "string") fr.url = cr.cloud_doc_url;
              fileRefs.push(fr); }
          }
          var lists = [cr.items, cr.sources, cr.fallback_items];
          for (var li = 0; li < lists.length; li++) {
            if (!Array.isArray(lists[li])) continue;
            for (var ii = 0; ii < lists[li].length; ii++) {
              var itm = lists[li][ii];
              if (itm && typeof itm === "object") {
                if (li === 0 && ii === 0) for (var ik in itm) bump(diag.content.content_reference_item_keys, ik + ":" + typeof itm[ik]);
                addCite(itm.title || itm.attribution, itm.url);
              }
            }
          }
        }
      }
      if (Array.isArray(md.citations)) {
        for (var ci = 0; ci < md.citations.length; ci++) {
          var cm = md.citations[ci] && md.citations[ci].metadata;
          if (cm && typeof cm === "object") {
            if (ci === 0) for (var mk2 in cm) bump(diag.content.citation_metadata_keys, mk2 + ":" + typeof cm[mk2]);
            addCite(cm.title, cm.url);
          }
        }
      }
      if (cites.length) msg.citations = cites;
      if (fileRefs.length) msg.file_refs = fileRefs;
      if (md.paragen_variants_info && typeof md.paragen_variants_info === "object") {
        for (var pk2 in md.paragen_variants_info) bump(diag.content.paragen_keys, pk2 + ":" + typeof md.paragen_variants_info[pk2]);
      }
    } catch (e) { diag.content.make_msg_errors = (diag.content.make_msg_errors || 0) + 1; }
    return msg;
  }

  // Follow one alternate branch to its end. At further forks the newest child is
  // the main line and the older children become nested branches.
  function buildBranch(mapping, startId, depth, budget) {
    _inBranch++;
    try { return buildBranchInner(mapping, startId, depth, budget); } finally { _inBranch--; }
  }
  function buildBranchInner(mapping, startId, depth, budget) {
    var msgs = [];
    var pendingNested = null;
    var cur = startId;
    var seen = {};
    while (cur && mapping[cur] && !seen[cur] && budget.n > 0) {
      seen[cur] = true; budget.n--;
      var node = mapping[cur];
      if (node.message && node.message.content) {
        var content = extractContent(node);
        if (content.trim()) {
          var m = makeMsg(node, content);
          if (pendingNested) { m.alternatives = pendingNested; pendingNested = null; }
          msgs.push(m);
        }
      }
      var ch = node.children || [];
      if (ch.length === 0) break;
      if (ch.length > 1 && depth < 8) {
        var nested = [];
        for (var i = 0; i < ch.length - 1; i++) {
          var nb = buildBranch(mapping, ch[i], depth + 1, budget);
          if (nb) nested.push(nb);
        }
        if (nested.length > 0) pendingNested = (pendingNested || []).concat(nested);
      }
      cur = ch[ch.length - 1];
    }
    if (pendingNested && msgs.length > 0) {
      var last = msgs[msgs.length - 1];
      last.alternatives = (last.alternatives || []).concat(pendingNested);
    }
    if (msgs.length === 0) return null;
    // Headline = first real message, so older viewers still show something useful.
    var head = msgs[0];
    for (var h = 0; h < msgs.length; h++) {
      if (!msgs[h].kind && !msgs[h].hidden && (msgs[h].role === "user" || msgs[h].role === "assistant")) { head = msgs[h]; break; }
    }
    return {
      content: head.content, role: head.role, timestamp: head.timestamp, model: head.model,
      message_count: msgs.length, messages: msgs
    };
  }

  function processConversation(detail, meta, opts) {
    var messages = [];
    var hasBranches = false;
    var branchCount = 0;
    var branchMessages = 0;
    var includeBranches = !opts || opts.includeBranches !== false;

    if (detail.mapping) {
      // Build canonical path using current_node (fix #2)
      var canonicalPath;
      if (detail.current_node && detail.mapping[detail.current_node]) {
        // Walk backwards from current_node to root, then reverse
        canonicalPath = [];
        var cursor = detail.current_node;
        var seen = {};
        while (cursor && detail.mapping[cursor] && !seen[cursor]) {
          seen[cursor] = true;
          canonicalPath.push(cursor);
          cursor = detail.mapping[cursor].parent;
        }
        canonicalPath.reverse();
      } else {
        // Fallback: find root and walk forward (last child)
        var keys = Object.keys(detail.mapping);
        var root = null;
        for (var i = 0; i < keys.length; i++) {
          if (!detail.mapping[keys[i]].parent) { root = keys[i]; break; }
        }
        if (!root) root = keys[0];
        canonicalPath = [];
        var cur = root;
        var visited = {};
        var steps = 0;
        while (cur && steps < 50000 && !visited[cur]) {
          visited[cur] = true;
          steps++;
          canonicalPath.push(cur);
          var node = detail.mapping[cur];
          if (!node || !node.children || node.children.length === 0) break;
          cur = node.children[node.children.length - 1];
        }
      }

      _curMapping = detail.mapping; _curPath = canonicalPath; _inBranch = 0;
      // Extract messages from canonical path.
      // Branches found at a node whose own content is empty (thinking/system nodes)
      // are carried forward to the next message that is kept (v2.8).
      var budget = { n: 200000 };
      var pendingAlts = null;
      for (var p = 0; p < canonicalPath.length; p++) {
        var nodeId = canonicalPath[p];
        var node = detail.mapping[nodeId];
        if (!node) continue;

        // Alternate branches: siblings of this node that are not on the canonical path
        if (node.parent && detail.mapping[node.parent]) {
          var parent = detail.mapping[node.parent];
          if (parent.children && parent.children.length > 1) {
            for (var a = 0; a < parent.children.length; a++) {
              if (parent.children[a] === nodeId) continue;
              var br = buildBranch(detail.mapping, parent.children[a], 0, budget);
              if (!br) continue;
              hasBranches = true; branchCount++; branchMessages += br.message_count;
              if (includeBranches) pendingAlts = (pendingAlts || []).concat([br]);
            }
          }
        }

        if (!node.message || !node.message.content) continue;
        var content = extractContent(node);
        if (!content.trim()) continue;

        var msg = makeMsg(node, content);
        if (pendingAlts) { msg.alternatives = pendingAlts; pendingAlts = null; }
        messages.push(msg);
      }
      if (pendingAlts && messages.length > 0) {
        var lastMsg = messages[messages.length - 1];
        lastMsg.alternatives = (lastMsg.alternatives || []).concat(pendingAlts);
      }
    }

    try {
      var dc = diag.conversations;
      dc.processed++;
      for (var dk in detail) bump(dc.keys, dk);
      if (!detail.mapping) dc.no_mapping++;
      else if (!detail.current_node || !detail.mapping[detail.current_node]) dc.no_current_node++;
      if (messages.length === 0) dc.zero_messages++;
      var nc = detail.mapping ? Object.keys(detail.mapping).length : 0;
      bump(dc.node_buckets, nc === 0 ? "0" : nc <= 10 ? "1-10" : nc <= 50 ? "11-50" : nc <= 200 ? "51-200" : nc <= 1000 ? "201-1000" : "1000+");
      if (branchCount > 0) { dc.with_branches++; dc.branches += branchCount; dc.branch_messages += branchMessages; }
      if (branchMessages > dc.max_branch_messages) dc.max_branch_messages = branchMessages;
    } catch (e) {}

    // Resolve default model
    var defaultModel = detail.default_model_slug || null;
    if (!defaultModel && detail.mapping) {
      for (var mk in detail.mapping) {
        var mn = detail.mapping[mk];
        if (mn && mn.message && mn.message.metadata && mn.message.metadata.model_slug) {
          defaultModel = mn.message.metadata.model_slug; break;
        }
      }
    }

    return {
      id: detail.conversation_id || (meta && meta.id) || detail.id,
      title: detail.title || (meta && meta.title) || "Untitled",
      create_time: detail.create_time || (meta && meta.create_time) || null,
      update_time: detail.update_time || (meta && meta.update_time) || null,
      model: defaultModel,
      project: (meta && meta._project) || null,
      project_id: (meta && meta._project_id) || null,
      archived: (meta && meta._archived) || false,
      has_branches: hasBranches,
      branch_count: branchCount,
      branch_message_count: branchMessages,
      _mapping_node_count: detail.mapping ? Object.keys(detail.mapping).length : 0,
      message_count: messages.length,
      messages: messages
    };
  }

  // A short page is not a terminator. Stop at an empty page, an explicit
  // safety limit, or a repeated page with no new records.
  async function readList(label, url, onPage) {
    var rows = [], seen = new Set(), offset = 0, total = null;
    var shortPages = 0, duplicates = 0, pages = 0;
    var listName = /^Shared/.test(label) ? "shared" : /^Archived/.test(label) ? "archived" : "main";
    try {
      for (; pages < 2000; pages++) {
        var res = await fetch(url + offset, { credentials: "include", headers: headers() });
        if (res.status !== 200) throw new Error("HTTP " + res.status);
        var page = await res.json();
        if (!page || !Array.isArray(page.items)) throw new Error("unexpected list format");
        if (Number.isSafeInteger(page.total)) total = Math.max(total || 0, page.total);
        event("list_page", { list: listName, offset: offset, items: page.items.length });
        if (!page.items.length) break;
        var before = rows.length, invalid = 0;
        page.items.forEach(function(item) {
          if (!item || typeof item.id !== "string" || !item.id) { invalid++; return; }
          if (seen.has(item.id)) { duplicates++; return; }
          seen.add(item.id);
          rows.push(item);
        });
        if (invalid) warn(label + " skipped " + invalid + " records without an ID.");
        if (rows.length === before) {
          warn(label + " stopped at a repeated or unreadable page. Some chats may be missing.");
          event("list_stopped", { list: listName, offset: offset, why: "repeated" });
          break;
        }
        if (onPage) onPage(rows, before);
        if (page.items.length < 100) shortPages++;
        offset += page.items.length;
        await delay(500);
      }
      if (pages === 2000) warn(label + " reached the page limit. Check the export for missing chats.");
    } catch (error) {
      var listStatus = /^HTTP (\d{3})$/.exec(error.message || "");
      event("list_stopped", { list: listName, offset: offset, why: listStatus ? "http" : "unreadable", status: listStatus ? Number(listStatus[1]) : 0, rows: rows.length });
      if (!rows.length && onPage) throw error;
      warn(label + " stopped early. Some chats may be missing.");
    }
    if (total !== null && total !== rows.length) {
      warn(label + " returned " + rows.length + " unique chats, but reported " + total + ". Check for missing chats.");
    }
    event("list_done", { list: listName, rows: rows.length, pages: pages, short_pages: shortPages, repeated: duplicates, reported_total: total === null ? -1 : total });
    return { rows: rows, shortPages: shortPages, duplicates: duplicates };
  }

  async function scanConversations(onCount, scanSettings) {
    clearWarnings();
    await authenticate();
    var modelCounts = {};
    log("Scanning conversation list...");
    var main = await readList("Chat list", "https://chatgpt.com/backend-api/conversations?limit=100&order=updated&offset=", function(rows, start) {
      for (var i = start; i < rows.length; i++) bump(modelCounts, getModel(rows[i]));
      if (onCount) onCount(rows.length, modelCounts);
    });
    var conversations = main.rows;
    log("Total conversations: " + conversations.length);

    // ── Project Discovery (v2.8: sidebar API first, then scan, DOM only as last resort) ──
    var projectMap = {};
    var projectSources = [];
    var sidebarOk = false;
    try {
      log("Checking for projects...");

      // Method 1: sidebar API, paged. This is what the ChatGPT UI itself uses.
      try {
        var sbCursor = null, sbPages = 0, sbNew = 0, sbSeen = {};
        while (sbPages < 400) {
          var sbUrl = "https://chatgpt.com/backend-api/gizmos/snorlax/sidebar?conversations_per_gizmo=0&owned_only=false&limit=50" +
            (sbCursor ? "&cursor=" + encodeURIComponent(sbCursor) : "");
          var sb = await apiGet(sbUrl);
          if (sb.status !== 200 || !sb.json) {
            if (sbPages === 0) log("Projects API unavailable (HTTP " + sb.status + ")", "error");
            else warn("Project list stopped early at page " + (sbPages + 1) + " (HTTP " + sb.status + "). Some projects may be missing.");
            break;
          }
          sidebarOk = true;
          var sbItems = sb.json.items || [];
          if (sbItems.length === 0) break;
          for (var sbi = 0; sbi < sbItems.length; sbi++) {
            var sg = (sbItems[sbi].gizmo && sbItems[sbi].gizmo.gizmo) || sbItems[sbi].gizmo || sbItems[sbi];
            var sgId = (sg && sg.id) || "";
            if (sgId.indexOf("g-p-") !== 0) continue;
            if (!(sgId in projectMap)) sbNew++;
            projectMap[sgId] = (sg.display && sg.display.name) || sg.name || projectMap[sgId] || null;
          }
          sbPages++;
          sbCursor = sb.json.cursor;
          if (!sbCursor) break;
          if (sbSeen[sbCursor] || sbPages === 400) {
            warn("The project list stopped early. Check for missing projects.");
            break;
          }
          sbSeen[sbCursor] = true;
          await delay(400);
        }
        if (sidebarOk) {
          log("Projects API: " + sbNew + " project(s) in " + sbPages + " page(s)");
          if (sbNew > 0) projectSources.push("projects API");
        }
      } catch (e) { log("Projects API: " + e.message, "error"); }

      // Method 2: conversation scan (project chats that appear in the main list)
      var scanNew = 0;
      for (var c = 0; c < conversations.length; c++) {
        var gid = conversations[c].gizmo_id || conversations[c].conversation_template_id || null;
        if (gid && gid.indexOf("g-p-") === 0 && !(gid in projectMap)) { projectMap[gid] = null; scanNew++; }
      }
      if (scanNew > 0) {
        projectSources.push("conversation scan");
        log("Conversation scan: " + scanNew + " more project(s)");
      }

      // Method 3: page links. Only sees projects currently drawn on screen, so it is
      // a last resort and always comes with a warning when it is all we have.
      try {
        var domNew = 0;
        var selectors = ['a[href*="/g/g-p-"]', 'a[href*="/project/"]', 'nav a[href*="g-p-"]'];
        for (var s = 0; s < selectors.length; s++) {
          var els = document.querySelectorAll(selectors[s]);
          for (var e = 0; e < els.length; e++) {
            var href = els[e].getAttribute("href") || "";
            var match = href.match(/g-p-[a-f0-9]+/);
            if (match && !(match[0] in projectMap)) {
              // A link to a chat inside a project still tells us the project id; its text is the chat title, not the project name.
              projectMap[match[0]] = href.indexOf("/c/") === -1 ? (els[e].textContent.trim() || null) : null;
              domNew++;
            }
          }
        }
        if (domNew > 0) { projectSources.push("page links"); log("Page links: " + domNew + " more project(s)"); }
      } catch (e) {}

      diag.scan = {
        main_list: conversations.length,
        discovery: { projects_api_ok: sidebarOk, projects_api_pages: typeof sbPages === "number" ? sbPages : 0,
                     projects_api_found: typeof sbNew === "number" ? sbNew : 0, conversation_scan_extra: scanNew,
                     page_links_extra: typeof domNew === "number" ? domNew : 0 },
        projects: []
      };

      if (!sidebarOk) {
        warn("ChatGPT's project list could not be read, so only projects found in your chat list or visible on the page were detected (" +
          Object.keys(projectMap).length + "). Conversations inside other projects are NOT in this export. " +
          "Open the Projects list in the sidebar, expand it fully, and scan again.");
      }

      // Fetch project conversations
      var projectIds = Object.keys(projectMap);
      if (projectIds.length > 0) {
        log("Found " + projectIds.length + " project(s) via " + projectSources.join(" + "));
        var existingIds = Object.create(null);
        for (var ei = 0; ei < conversations.length; ei++) existingIds[conversations[ei].id] = ei;

        for (var pi = 0; pi < projectIds.length; pi++) {
          var projId = projectIds[pi];
          var projName = projectMap[projId];
          if (!projName) {
            var nameR = await apiGet("https://chatgpt.com/backend-api/gizmos/" + projId);
            if (nameR.status === 200 && nameR.json) {
              var gizmo = nameR.json.gizmo || nameR.json;
              projName = (gizmo.display && gizmo.display.name) || gizmo.name || null;
            }
            if (!projName) projName = "Project";
            projectMap[projId] = projName;
          }
          log("Fetching project: " + priv(projName));
          var cursor = 0;
          var projNew = 0;
          var projTotal = 0;
          var projPages = 0, cursors = new Set();
          while (projPages < 2000) {
            var pc = await apiGet("https://chatgpt.com/backend-api/gizmos/" + projId + "/conversations?cursor=" + encodeURIComponent(cursor));
            if (pc.status !== 200 || !pc.json) {
              if (diag.scan) diag.scan.projects.push({ total: projTotal, not_in_main_list: projNew, pages: projPages, failed_status: pc.status });
              warn("Project \"" + priv(projName) + "\": conversation list failed (HTTP " + pc.status + ") after " + projTotal +
                " conversation(s). This project may be incomplete in the export.");
              break;
            }
            projPages++;
            var pcData = pc.json;
            event("list_page", { list: "projects", page: projPages, items: Array.isArray(pcData.items) ? pcData.items.length : -1 });
            var pcItems = pcData.items;
            if (!Array.isArray(pcItems)) { warn("Could not read a project page. Some chats may be missing."); break; }
            projTotal += pcItems.length;
            for (var pci = 0; pci < pcItems.length; pci++) {
              if (!pcItems[pci] || !pcItems[pci].id) { warn("A project chat has no ID and could not be exported."); continue; }
              pcItems[pci]._project = projName;
              pcItems[pci]._project_id = projId;
              if (existingIds[pcItems[pci].id] === undefined) {
                conversations.push(pcItems[pci]);
                existingIds[pcItems[pci].id] = conversations.length - 1;
                projNew++;
              } else {
                conversations[existingIds[pcItems[pci].id]]._project = projName;
                conversations[existingIds[pcItems[pci].id]]._project_id = projId;
              }
            }
            if (onCount) onCount(conversations.length, modelCounts);
            if (pcData.cursor == null || pcItems.length === 0) break;
            if (cursors.has(String(pcData.cursor)) || projPages === 2000) {
              warn("Project pagination stopped early. Some chats may be missing.");
              break;
            }
            cursors.add(String(pcData.cursor));
            cursor = pcData.cursor;
            await delay(500);
          }
          log("Project " + priv(projName) + ": " + projTotal + " conversations" + (projNew > 0 ? " (" + projNew + " not in the main list)" : ""));
          if (diag.scan && !(pc.status !== 200 || !pc.json)) diag.scan.projects.push({ total: projTotal, not_in_main_list: projNew, pages: projPages });
        }
        // Tag chats that carry a project id but were not returned by that project's own list
        for (var tg = 0; tg < conversations.length; tg++) {
          var tgid = conversations[tg].gizmo_id || conversations[tg].conversation_template_id || null;
          if (tgid && !conversations[tg]._project_id && projectMap[tgid]) {
            conversations[tg]._project = projectMap[tgid];
            conversations[tg]._project_id = tgid;
          }
        }
      } else { log("No projects found"); }
    } catch (e) { warn("Project check failed (" + e.message + "). Conversations inside projects may be missing from this export."); }

    // ── Shared Conversations (fix #4: paginate) ──
    if (!scanSettings || scanSettings.includeShared !== false) {
      try {
        log("Checking shared conversations...");
        var sharedAll = (await readList("Shared list",
          "https://chatgpt.com/backend-api/shared_conversations?order=updated&limit=100&offset=")).rows;
        if (sharedAll.length > 0) {
          var mainIds = Object.create(null);
          for (var mi = 0; mi < conversations.length; mi++) mainIds[conversations[mi].id] = mi;
          var shNew = 0;
          for (var sa = 0; sa < sharedAll.length; sa++) {
            var sid = sharedAll[sa].conversation_id || sharedAll[sa].id;
            if (mainIds[sid] !== undefined) {
              conversations[mainIds[sid]]._also_shared = true;
              conversations[mainIds[sid]]._share_id = sharedAll[sa].share_id || sharedAll[sa].id;
            } else {
              sharedAll[sa]._shared = true;
              sharedAll[sa]._share_id = sharedAll[sa].share_id || sharedAll[sa].id;
              conversations.push(sharedAll[sa]);
              shNew++;
            }
          }
          log("Shared links: " + sharedAll.length + " (" + shNew + " not already in your chat list)");
        } else { log("No shared conversations"); }
      } catch (e) { warn("Shared chat list could not be read."); }
    }

    // ── Archived Conversations ──
    if (!scanSettings || scanSettings.includeArchived !== false) {
      try {
        log("Checking archived conversations...");
        var archived = (await readList("Archived list",
          "https://chatgpt.com/backend-api/conversations?is_archived=true&limit=100&offset=")).rows;
        archived.forEach(function(item) { item._archived = true; });
        if (archived.length > 0) {
          var archIds = Object.create(null);
          for (var ae = 0; ae < conversations.length; ae++) archIds[conversations[ae].id] = ae;
          var archNew = 0;
          for (var ar = 0; ar < archived.length; ar++) {
            if (archIds[archived[ar].id] !== undefined) {
              conversations[archIds[archived[ar].id]]._archived = true;
            } else { conversations.push(archived[ar]); archNew++; }
          }
          log("Archived: " + archived.length + " found (" + archNew + " new)");
        } else { log("No archived conversations"); }
      } catch (e) { warn("Archived chat list could not be read."); }
    }

    if (onCount) onCount(conversations.length, modelCounts);
    try {
      var ds = diag.scan || (diag.scan = { main_list: conversations.length, discovery: null, projects: [] });
      ds.short_pages = main.shortPages; ds.repeated_entries = main.duplicates;
      ds.total = conversations.length; ds.by_origin = {}; ds.in_projects = 0; ds.archived = 0; ds.shared_only = 0; ds.also_shared = 0; ds.models = modelCounts;
      for (var di = 0; di < conversations.length; di++) {
        var dcv = conversations[di];
        bump(ds.by_origin, dcv.conversation_origin || "none");
        if (dcv._project_id) ds.in_projects++;
        if (dcv._archived) ds.archived++;
        if (dcv._shared) ds.shared_only++;
        if (dcv._also_shared) ds.also_shared++;
      }
      ds.warnings = warnings.length;
    } catch (e) {}
    log("Scan complete: " + conversations.length + " total");
    return conversations;
  }

  function fetchOne(id, signal) {
    return fetch("https://chatgpt.com/backend-api/conversation/" + encodeURIComponent(id), {
      credentials: "include", headers: headers(), signal: signal
    });
  }

  // Skip only an explicitly confirmed revision under the same account and settings.
  // Untimed chats, ambiguous accounts and pre-3.0.2 boolean records stay eligible.
  function revisionOf(chat, opts) {
    if (!historyScope || !chat.id) return null;
    var updated = getTimestamp({ update_time: chat.update_time, updated_at: chat.updated_at });
    if (!Number.isFinite(updated) || updated <= 0) return null;
    var key = JSON.stringify([historyScope, chat.id, !!chat._shared,
      opts.includeBranches !== false, opts.includeThinking !== false]);
    return { key: key, revision: updated };
  }

  function alreadySaved(chat, history, opts) {
    var record = revisionOf(chat, opts || {});
    return !!(record && history && history[record.key] === record.revision);
  }

  function checkCancelled(signal) {
    if (signal && signal.aborted) throw new DOMException("Download cancelled", "AbortError");
  }

  function pause(ms, signal) {
    checkCancelled(signal);
    if (!signal) return delay(ms);
    return new Promise(function(resolve, reject) {
      function cancel() {
        clearTimeout(timer);
        reject(new DOMException("Download cancelled", "AbortError"));
      }
      var timer = setTimeout(function() {
        signal.removeEventListener("abort", cancel);
        resolve();
      }, ms);
      signal.addEventListener("abort", cancel, { once: true });
    });
  }

  // ── Rate limits ──
  // A 429 is a request to wait, not a reason to throw away what is already downloaded.
  // Each request waits a few times by itself; after that the export pauses with its work kept.
  var RATE_WAITS = 3;
  var RATE_WAIT_MS = [30000, 60000, 120000];

  var RATE_ASK_LIMIT_MS = 3600000; // a server asking for more than an hour pauses the export instead

  // The wait the server asks for, in full. 0 when it gives none.
  function retryAfterMs(response) {
    try {
      var value = response.headers && response.headers.get ? response.headers.get("Retry-After") : null;
      if (!value) return 0;
      var seconds = Number(value);
      if (!isFinite(seconds)) {
        var when = Date.parse(value);
        seconds = isNaN(when) ? 0 : (when - Date.now()) / 1000;
      }
      if (!(seconds > 0)) return 0;
      return Math.ceil(seconds) * 1000;
    } catch (_) { return 0; }
  }

  function exportStop(reason, message) {
    var stop = new Error(message || reason);
    stop.name = "ExportStop";
    stop.reason = reason;
    return stop;
  }

  function rateLimitError(message, askedMs) {
    var limit = new Error(message);
    limit.name = "RateLimitError";
    limit.retryAfterMs = askedMs || 0;
    return limit;
  }

  async function requestChat(request, signal, onWait) {
    for (var attempt = 0; ; attempt++) {
      checkCancelled(signal);
      var response = await request();
      if (response.status !== 429) return response;
      var asked = retryAfterMs(response);
      if (attempt >= RATE_WAITS) {
        event("rate_limit_stop", { waits: attempt, retry_after_s: asked / 1000 });
        throw rateLimitError("ChatGPT is still rate limiting after " + attempt + " waits.", asked);
      }
      if (asked > RATE_ASK_LIMIT_MS) {
        event("rate_limit_stop", { waits: attempt, retry_after_s: asked / 1000, too_long: true });
        throw rateLimitError("ChatGPT asked for a wait of more than an hour.", asked);
      }
      // Never retry sooner than the server asks.
      var wait = asked || RATE_WAIT_MS[attempt] || 120000;
      diag.rateWaits = (diag.rateWaits || 0) + 1;
      event("rate_limit", { attempt: attempt + 1, wait_s: wait / 1000, server_asked: !!asked });
      log("Rate limited. Waiting " + waitText(wait) + " before retry " + (attempt + 1) + " of " + RATE_WAITS +
        (asked ? ", as ChatGPT asked." : "."), "error");
      if (onWait) { try { onWait(wait); } catch (_) {} }
      await pause(wait, signal);
      if (onWait) { try { onWait(0); } catch (_) {} }
    }
  }

  function waitText(ms) {
    var seconds = Math.round(ms / 1000);
    return seconds < 120 ? seconds + " seconds" : Math.round(seconds / 60) + " minutes";
  }

  function stopIfNeeded(error, signal) {
    checkCancelled(signal);
    if (error.name === "RateLimitError" || error.name === "AbortError" || error.name === "ExportStop") throw error;
  }

  function needsVerification(conv) {
    if (!conv.create_time || !conv.update_time) return false;
    var age = (conv.update_time - conv.create_time) / 86400;
    return (age > 30 && conv._mapping_node_count < 40) ||
      (age > 7 && conv._mapping_node_count < 20) || (age > 1 && conv.message_count < 4);
  }

  var STOP_TEXT = {
    rate_limit: "ChatGPT kept rate limiting the export",
    cancelled: "You stopped the export",
    connection: "The connection to ChatGPT failed several times in a row",
    signed_out: "ChatGPT stopped accepting the sign-in",
    error: "The export hit an unexpected error"
  };
  var TROUBLE_LIMIT = 5;        // failed chats in a row, with no data at all, before the export pauses
  var BATCH_TRIES = 3;          // attempts for one batch before its chats are fetched one at a time
  var BATCH_RETRY_MS = [2000, 5000];
  var BATCH_GONE = { 404: 1, 405: 1, 410: 1, 501: 1 }; // the batch endpoint itself is missing

  async function downloadConversations(conversations, history, onProgress, opts) {
    await authenticate();
    opts = opts || {};
    var signal = opts.signal;
    var options = { includeBranches: opts.includeBranches !== false, includeThinking: opts.includeThinking !== false };
    exportOpts.includeThinking = options.includeThinking;
    var pending = conversations.filter(function(chat) { return !alreadySaved(chat, history, options); });
    // One queue, in download order. `cursor` is the first chat not dealt with yet, so a stop
    // at any point knows exactly which chats are still missing.
    var queue = pending.filter(function(chat) { return !chat._shared; })
      .concat(pending.filter(function(chat) { return chat._shared; }));
    var total = queue.length, startTime = Date.now(), exportDate = new Date().toISOString();
    var records = [], cursor = 0;
    var success = 0, failed = [], revisions = [];
    var checked = 0, recovered = 0;
    var batchEnabled = true, batchStreak = 0, goneStreak = 0, batchCalls = 0, batchFailures = 0;
    var trouble = 0, stops = 0, running = true;
    var credited = 0, creditedSuccess = 0, warnedFailed = 0, lastFileCursor = -1;
    var owner = identity;         // the account this export belongs to
    // Queue entries remain stable across retries. Keep readable copies until resolved.
    var unchecked = new Map(), copiesChanged = false;
    var retryAt = 0, onWait = typeof opts.onWait === "function" ? opts.onWait : null;
    event("download_start", { selected: conversations.length, to_fetch: total, batch_size: BATCH_SIZE });

    function parse(detail, meta) {
      if (!detail || (!meta._shared && (detail.conversation_id || detail.id) &&
          (detail.conversation_id || detail.id) !== meta.id)) throw new Error("Unexpected chat record");
      var conv = processConversation(detail, meta, options);
      if (!conv.message_count) throw new Error("No readable messages");
      if (meta._shared) { conv.shared = true; conv.share_id = meta._share_id; }
      return conv;
    }

    async function single(meta) {
      var res = await requestChat(function() {
        if (!meta._shared) return fetchOne(meta.id, signal);
        return fetch("https://chatgpt.com/backend-api/share/" + encodeURIComponent(meta._share_id), {
          credentials: "include", headers: headers(), signal: signal
        });
      }, signal, onWait);
      if (res.status !== 200) throw new Error("HTTP " + res.status);
      return parse(await res.json(), meta);
    }

    // The server or the network failing is different from one chat being unreadable.
    function transportStatus(error) {
      if (error && error.name === "TypeError") return -1; // fetch itself failed: offline, DNS, reset
      var m = error && /^HTTP (\d{3})$/.exec(error.message || "");
      if (!m) return 0;
      var status = Number(m[1]);
      return status === 401 || status === 403 || status === 408 || status >= 500 ? status : 0;
    }

    // A missing, empty or suspect batch entry gets one individual verification.
    // Preserve readable partial data on failure, but never advance its history.
    async function collect(meta, detail) {
      checkCancelled(signal);
      var conv = null, problem = null, counted = false, askedAgain = false;
      if (detail) {
        try { conv = parse(detail, meta); } catch (_) { /* retry individually */ }
      }
      if (!conv || needsVerification(conv)) {
        if (detail) checked++;
        try {
          var verified = await single(meta);
          if (conv && verified.message_count < conv.message_count) {
            problem = "Individual and batch responses disagree";
            event("verify", { result: "disagree" });
          } else {
            if (detail && (!conv || verified.message_count > conv.message_count)) {
              recovered++;
              verified._truncation_recovered = true;
              event("verify", { result: "recovered" });
            }
            conv = verified;
          }
        } catch (error) {
          stopIfNeeded(error, signal);
          var status = transportStatus(error);
          event("chat_failed", { status: status > 0 ? status : 0, network: status === -1, had_batch_copy: !!conv });
          if (!conv && status) {
            // Several chats in a row with nothing to show for them means the service or the
            // sign-in is gone. Pause here and hand those chats back, not thousands of error rows.
            trouble++; counted = true;
            if (trouble >= TROUBLE_LIMIT) {
              var undo = trouble - 1;
              records.splice(records.length - undo, undo);
              failed.splice(failed.length - undo, undo);
              cursor -= undo;
              trouble = 0;
              throw exportStop(status === 401 || status === 403 ? "signed_out" : "connection");
            }
          }
          problem = conv ? "Could not verify completeness" : "No readable messages or response";
          if (/^HTTP \d{3}$/.test(error.message)) problem += " (" + error.message + ")";
        }
        askedAgain = true;
      }
      if (problem) {
        if (!counted) trouble = 0;
        var earlier = unchecked.get(meta);
        var entry = earlier && (!conv || earlier.message_count >= conv.message_count)
          ? Object.assign({}, earlier)
          : conv || { id: meta.id, title: meta.title || "Untitled", message_count: 0, messages: [] };
        entry.error = problem;
        records.push(entry);
        failed.push({ id: entry.id, title: entry.title, reason: problem });
      } else {
        trouble = 0;
        records.push(conv);
        success++;
        var record = revisionOf(meta, options);
        if (record) revisions.push(record);
      }
      if (records.length % 100 === 0) event("progress", { done: records.length, total: total, ok: success, failed: failed.length });
      if (onProgress) onProgress(records.length, total, meta.title || "Untitled", startTime);
      // The caller pauses after an extra request, once this chat is safely recorded.
      return askedAgain;
    }

    // One batch of up to ten chats. A temporary failure is retried, then only this batch falls
    // back to single requests. Batching is switched off for the run only when the endpoint
    // looks gone: the same refusal on batch after batch.
    async function fetchBatch(batch) {
      var byId = new Map();
      if (!batchEnabled) return byId;
      var lastStatus = 0;
      for (var attempt = 0; attempt < BATCH_TRIES; attempt++) {
        var began = Date.now();
        try {
          batchCalls++;
          var response = await requestChat(function() {
            return fetch("https://chatgpt.com/backend-api/conversations/batch", {
              method: "POST", credentials: "include", signal: signal,
              headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
              body: JSON.stringify({ conversation_ids: batch.map(function(c) { return c.id; }) })
            });
          }, signal, onWait);
          lastStatus = response.status;
          if (response.status === 200) {
            var data = await response.json();
            Object.values(data || {}).forEach(function(item) {
              if (item && (item.conversation_id || item.id)) byId.set(item.conversation_id || item.id, item);
            });
            if (byId.size) {
              if (attempt > 0) event("batch_recovered", { attempt: attempt + 1 });
              batchStreak = 0; goneStreak = 0;
              return byId;
            }
            lastStatus = 0; // answered, but with nothing usable
          }
        } catch (error) {
          stopIfNeeded(error, signal);
          lastStatus = error && error.name === "TypeError" ? -1 : 0;
        }
        batchFailures++;
        event("batch_failed", { attempt: attempt + 1, status: lastStatus > 0 ? lastStatus : 0, network: lastStatus === -1,
          size: batch.length, ms: Date.now() - began });
        // Refusals that will not change on a retry: the endpoint is missing, or the request is not allowed.
        if (BATCH_GONE[lastStatus] || lastStatus === 400 || lastStatus === 401 || lastStatus === 403 ||
            lastStatus === 413 || lastStatus === 422) break;
        if (attempt + 1 < BATCH_TRIES) await pause(BATCH_RETRY_MS[attempt] || 5000, signal);
      }
      batchStreak++;
      goneStreak = BATCH_GONE[lastStatus] ? goneStreak + 1 : 0;
      if (goneStreak >= 2 || batchStreak >= 3) {
        batchEnabled = false;
        event("batch_disabled", { failed_batches: batchStreak, endpoint_missing: goneStreak >= 2 });
        log("The batch endpoint is not answering. Continuing one chat at a time.", "error");
      } else {
        event("batch_fallback", { size: batch.length });
        log("One batch failed. Fetching its " + batch.length + " chats one at a time, then batching again.", "error");
      }
      return new Map();
    }

    // The export is stopping while chats from the current batch are already in memory.
    // Keep every readable one in the file, marked as not checked. They stay on the missing
    // list, get no history credit and are fetched again when the export continues.
    function salvage(batch, from, byId) {
      for (var k = from; k < batch.length; k++) {
        var detail = byId.get(batch[k].id);
        if (!detail) continue;
        try {
          var copy = parse(detail, batch[k]);
          copy.unverified = true;
          copy.error = "Not checked: the export stopped before this chat was verified. It will be downloaded again.";
          var prior = unchecked.get(batch[k]);
          if (prior && (prior.message_count > copy.message_count || JSON.stringify(prior) === JSON.stringify(copy))) continue;
          unchecked.set(batch[k], copy);
          copiesChanged = true;
        } catch (_) { /* nothing readable to keep */ }
      }
    }

    async function run() {
      var stop = null;
      copiesChanged = false;
      retryAt = 0;
      try {
        while (cursor < queue.length) {
          checkCancelled(signal);
          if (queue[cursor]._shared) {
            var sharedAsked = await collect(queue[cursor], null);
            cursor++;
            if (sharedAsked && cursor < queue.length) await pause(500, signal);
            continue;
          }
          var batch = [];
          for (var b = cursor; b < queue.length && batch.length < BATCH_SIZE && !queue[b]._shared; b++) batch.push(queue[b]);
          var byId = await fetchBatch(batch);
          for (var r = 0; r < batch.length; r++) {
            var asked;
            try { asked = await collect(batch[r], byId.get(batch[r].id)); }
            catch (error) { salvage(batch, r, byId); throw error; }
            cursor++;
            if (asked && cursor < queue.length) {
              try { await pause(500, signal); }
              catch (error) { salvage(batch, r + 1, byId); throw error; }
            }
          }
          if (cursor < queue.length) await pause(500, signal);
        }
      } catch (error) {
        if (error.name === "AbortError") stop = "cancelled";
        else if (error.name === "RateLimitError") { stop = "rate_limit"; if (error.retryAfterMs) retryAt = Date.now() + error.retryAfterMs; }
        else if (error.name === "ExportStop") stop = error.reason;
        else { stop = "error"; log("The export stopped: " + error.message, "error"); }
      }
      return finish(stop);
    }

    // Build the file from whatever has been collected. A stopped export is saved too,
    // marked as incomplete and listing the chats it does not contain.
    function finish(stop) {
      running = false;
      var missing = queue.slice(cursor);
      // Only emit copies that are still pending, once each and in queue order.
      var provisional = [];
      if (unchecked.size) {
        var retained = new Map();
        missing.forEach(function(meta) {
          if (!unchecked.has(meta)) return;
          retained.set(meta, unchecked.get(meta));
          provisional.push(unchecked.get(meta));
        });
        unchecked = retained;
      }
      if (provisional.length) event("kept_unchecked", { chats: provisional.length });
      var branches = { conversations_with_branches: 0, branches: 0, branch_messages: 0, included: options.includeBranches };
      records.forEach(function(item) {
        if (!item.branch_count) return;
        branches.conversations_with_branches++;
        branches.branches += item.branch_count;
        branches.branch_messages += item.branch_message_count || 0;
      });
      if (failed.length > warnedFailed) {
        warn(failed.length + " chat(s) were unreadable or unverified. Look for the error field and retry them.");
        warnedFailed = failed.length;
      }
      var notes = getWarnings();
      var file = {
        export_date: exportDate, tool: "GPT2Claude Migration Kit v" + VERSION,
        format_version: 8, complete: !stop
      };
      var held = records.length + (stop ? provisional.length : 0);
      if (stop) {
        stops++;
        file.incomplete = {
          reason: stop, stopped_at: new Date().toISOString(),
          selected: total, included: records.length, missing: missing.length, unverified: provisional.length,
          missing_ids: missing.map(function(chat) { return chat.id; }),
          note: "This export stopped early. The chats listed in missing_ids still have to be downloaded." +
            (provisional.length ? " " + provisional.length + " of them are in this file as unchecked copies, marked \"unverified\"." : "")
        };
        notes = notes.concat(["INCOMPLETE EXPORT: " + held + " of " + total + " selected chats are in this file" +
          (provisional.length ? " (including " + provisional.length + (provisional.length === 1 ? " unchecked copy)" : " unchecked copies)") : "") + ". " +
          "The next attempt will check " + missing.length + " again. " + STOP_TEXT[stop] + "."]);
        log(STOP_TEXT[stop] + ". " + held + " of " + total + " chats are kept.", "error");
      }
      file.options = { include_branches: options.includeBranches, include_thinking: options.includeThinking };
      file.warnings = notes;
      file.total_conversations = total;
      file.branch_summary = branches;
      file.conversations = stop ? records.concat(provisional) : records.slice();
      diag.download = { requested: total, success: success, errors: failed.length,
        skipped_incremental: conversations.length - total, truncation_candidates: checked, truncation_recovered: recovered,
        missing: missing.length, stops: stops, batch_requests: batchCalls, batch_failures: batchFailures,
        rate_limit_waits: diag.rateWaits || 0 };
      var json = JSON.stringify(file, null, 2);
      var bytes = new Blob([json]).size, size = fmtBytes(bytes);
      var filename = stop ? "chatgpt_conversations_INCOMPLETE.json" : "chatgpt_all_conversations.json";
      // A stop before anything was collected has nothing worth a file.
      var worthSaving = stop ? held > 0 : total > 0;
      function downloadAgain() {
        if (worthSaving) downloadFile(json, filename, "application/json");
      }
      event(stop ? "stopped" : "finished", { reason: stop || "complete", done: records.length, total: total, ok: success,
        failed: failed.length, missing: missing.length, unchecked: stop ? provisional.length : 0 });
      // A verified replacement can contain new messages without changing the file's chat count.
      if (worthSaving && (!stop || cursor !== lastFileCursor || copiesChanged)) {
        downloadAgain();
        lastFileCursor = cursor;
        event("file_requested", { complete: !stop, chats: held, kb: Math.round(bytes / 1024) });
      }

      // History is credited only for what this file holds, and only once the user says it is saved.
      var upTo = revisions.length, successNow = success, confirmation = null;
      function confirmSaved() {
        if (!worthSaving || !successNow) return Promise.resolve(false);
        if (upTo <= credited && successNow <= creditedSuccess) return Promise.resolve(true);
        if (!confirmation) {
          confirmation = browser.runtime.sendMessage({
            type: "saveExport", revisions: revisions.slice(credited, upTo), count: successNow - creditedSuccess,
            errors: failed.length, size: size,
            exportType: stop ? "Incomplete" : total < conversations.length ? "Incremental" : "Full export"
          }).then(function(result) {
            if (!result || !result.success) throw new Error("Could not update local history");
            event("history_confirmed", { chats: successNow - creditedSuccess });
            credited = Math.max(credited, upTo);
            creditedSuccess = Math.max(creditedSuccess, successNow);
            return true;
          }).catch(function(error) { confirmation = null; throw error; });
        }
        return confirmation;
      }

      // Carry on from the first missing chat, in this tab, with everything collected so far.
      // Only for the account the export started under: before any chat is requested, the
      // sign-in is read again and compared. On a mismatch nothing is fetched, saved or credited.
      function resume(nextSignal, allow) {
        if (!stop || !missing.length) return Promise.reject(new Error("Nothing left to continue"));
        if (running) return Promise.reject(new Error("The export is already running"));
        running = true;
        return (async function() {
          try {
            token = null; // the sign-in may have expired, or changed, while paused
            await authenticate();
            var now = identity;
            if (owner && now && owner.mark !== now.mark) {
              event("resume_blocked", { account_changed: true });
              var changed = new Error("You are signed in to a different ChatGPT account than the one this export started with. " +
                "Switch back to that account, then continue. Nothing was requested or changed.");
              changed.name = "AccountChanged";
              throw changed;
            }
            if (!(owner && now && owner.exact && now.exact) && !(allow && allow.sameAccountConfirmed)) {
              event("resume_blocked", { account_changed: false });
              var unsure = new Error("The kit could not confirm that this is the same ChatGPT account and workspace the export started with.");
              unsure.name = "AccountUnconfirmed";
              throw unsure;
            }
          } catch (error) { running = false; throw error; }
          signal = nextSignal;
          trouble = 0;
          event("resumed", { done: records.length, remaining: queue.length - cursor });
          log("Continuing the export: " + (queue.length - cursor) + " chats left.");
          return run();
        })();
      }

      var seconds = Math.round((Date.now() - startTime) / 1000);
      return { success: success, errors: failed.length, failed: failed.slice(), size: size,
        elapsed: seconds < 60 ? seconds + "s" : Math.floor(seconds / 60) + "m " + seconds % 60 + "s",
        branches: branches, warnings: file.warnings, output: file, confirmSaved: confirmSaved, downloadAgain: downloadAgain,
        filename: filename, incomplete: !!stop,
        stop: stop ? { reason: stop, text: STOP_TEXT[stop], included: records.length, selected: total, missing: missing.length,
          unverified: provisional.length, retryAt: retryAt || null } : null,
        resume: stop && missing.length ? resume : null };
    }

    return run();
  }

  // ── Export Instructions ──
  // Two parts: what the user wrote (always), and ChatGPT's own account and
  // model details (only on request, in a separate file).
  async function exportInstructions(opts) {
    await authenticate();
    var B = "https://chatgpt.com/backend-api";
    var withDetails = !!(opts && opts.includeAccountDetails);
    var get = async function(name, url) {
      log("Fetching " + name + "...");
      try {
        var resp = await fetch(url, { credentials: "include", headers: headers() });
        if (resp.status === 200) { log("Got: " + name); return await resp.json(); }
        if (resp.status === 404) return { note: "Not available" };
        warn("Could not read " + name + " (HTTP " + resp.status + ").");
        return { error: "HTTP " + resp.status };
      } catch (e) { warn("Could not read " + name + " (" + e.message + ")."); return { error: e.message }; }
    };
    var ci = await get("custom_instructions", B + "/user_system_messages");
    var active = await get("scheduled_tasks_active", B + "/automations?filter=scheduled&include_dot_context=false&limit=100");
    var paused = await get("scheduled_tasks_paused", B + "/automations?filter=paused&include_dot_context=false&limit=100");

    var textFields = ["about_user_message", "about_model_message", "name_user_message", "role_user_message", "traits_model_message", "other_user_message"];
    var filled = [];
    if (ci && !ci.error && !ci.note) for (var i = 0; i < textFields.length; i++) if (typeof ci[textFields[i]] === "string" && ci[textFields[i]].trim()) filled.push(textFields[i]);
    var nTasks = ((active && active.items) ? active.items.length : 0) + ((paused && paused.items) ? paused.items.length : 0);
    var readFailed = !!(ci && ci.error);
    var result = {
      export_date: new Date().toISOString(), tool: "GPT2Claude Migration Kit v" + VERSION,
      summary: {
        has_custom_instructions: readFailed ? null : filled.length > 0,
        custom_instruction_fields_filled: filled,
        scheduled_tasks: nTasks,
        note: readFailed ? "Custom instructions could not be read." : (filled.length ? "Custom instructions found." : "No custom instructions set.")
      },
      data: { custom_instructions: ci, scheduled_tasks_active: active, scheduled_tasks_paused: paused }
    };
    downloadFile(JSON.stringify(result, null, 2), "chatgpt_instructions.json", "application/json");
    log(result.summary.note + " " + nTasks + " scheduled task(s).", "success");

    if (withDetails) {
      var det = { export_date: result.export_date, tool: result.tool,
        note: "ChatGPT's own account, feature and model details. Rarely useful outside ChatGPT. This optional file may contain identifiers. Keep it private.", data: {} };
      det.data.account = await get("account", B + "/accounts/check/v4-2023-04-27");
      det.data.beta_features = await get("beta_features", B + "/settings/beta_features");
      det.data.models = await get("models", B + "/models");
      det.data.compliance = await get("compliance", B + "/compliance");
      var cu = await get("codex_usage", B + "/codex/usage");
      if (cu && typeof cu === "object") { delete cu.email; delete cu.user_id; delete cu.account_id; }
      det.data.codex_usage = cu;
      downloadFile(JSON.stringify(det, null, 2), "chatgpt_account_details.json", "application/json");
      log("Account details exported", "success");
    }
    return result;
  }

  // ══════════════════════════════════════════════════════════════
  // v2.8: Library files and generated images
  // ══════════════════════════════════════════════════════════════

  // ── Minimal ZIP writer (store only, no compression, UTF-8 names) ──
  var CRC_TABLE = null;
  function crc32(u8) {
    if (!CRC_TABLE) {
      CRC_TABLE = new Uint32Array(256);
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        CRC_TABLE[n] = c >>> 0;
      }
    }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < u8.length; i++) crc = CRC_TABLE[(crc ^ u8[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function ZipWriter() {
    this.chunks = []; this.entries = []; this.offset = 0; this.count = 0;
  }
  ZipWriter.prototype.add = function(name, u8, when) {
    var nameBytes = new TextEncoder().encode(name);
    var d = when instanceof Date && !isNaN(when.getTime()) ? when : new Date();
    var year = Math.max(d.getFullYear(), 1980);
    var dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    var dosDate = ((year - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    var crc = crc32(u8);
    var h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint16(10, dosTime, true); h.setUint16(12, dosDate, true); h.setUint32(14, crc, true);
    h.setUint32(18, u8.length, true); h.setUint32(22, u8.length, true); h.setUint16(26, nameBytes.length, true); h.setUint16(28, 0, true);
    this.chunks.push(new Uint8Array(h.buffer), nameBytes, u8);
    this.entries.push({ name: nameBytes, crc: crc, size: u8.length, offset: this.offset, time: dosTime, date: dosDate });
    this.offset += 30 + nameBytes.length + u8.length;
    this.count++;
  };
  ZipWriter.prototype.finish = function() {
    var cdStart = this.offset, cdSize = 0;
    for (var i = 0; i < this.entries.length; i++) {
      var e = this.entries[i];
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, e.time, true); c.setUint16(14, e.date, true); c.setUint32(16, e.crc, true);
      c.setUint32(20, e.size, true); c.setUint32(24, e.size, true); c.setUint16(28, e.name.length, true);
      c.setUint16(30, 0, true); c.setUint16(32, 0, true); c.setUint16(34, 0, true); c.setUint16(36, 0, true);
      c.setUint32(38, 0, true); c.setUint32(42, e.offset, true);
      this.chunks.push(new Uint8Array(c.buffer), e.name);
      cdSize += 46 + e.name.length;
    }
    var end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(4, 0, true); end.setUint16(6, 0, true);
    end.setUint16(8, this.entries.length, true); end.setUint16(10, this.entries.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, cdStart, true); end.setUint16(20, 0, true);
    this.chunks.push(new Uint8Array(end.buffer));
    return new Blob(this.chunks, { type: "application/zip" });
  };

  function safeName(n) {
    var s = String(n == null ? "" : n).replace(/[\\\/:*?"<>|\u0000-\u001f]/g, "_").replace(/^\.+/, "_").trim();
    if (s.length > 150) {
      var dot = s.lastIndexOf(".");
      var ext = dot > 0 && s.length - dot <= 12 ? s.substring(dot) : "";
      s = s.substring(0, 150 - ext.length) + ext;
    }
    return s || "file";
  }

  function toDate(v) {
    if (v == null) return null;
    var d = typeof v === "number" ? new Date(v > 1e12 ? v : v * 1000) : new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }

  function fmtBytes(b) {
    if (!b) return "0 KB";
    if (b < 1048576) return Math.max(1, Math.round(b / 1024)) + " KB";
    if (b < 1073741824) return (b / 1048576).toFixed(1) + " MB";
    return (b / 1073741824).toFixed(2) + " GB";
  }

  // Fetch a file as bytes. Returns { bytes, type } or { error }.
  // The login token is only sent if the plain request is refused, and only to chatgpt.com.
  async function fetchBinary(url) {
    var tries = 0, withToken = false;
    while (true) {
      try {
        var sameSite = false;
        try { sameSite = /(^|\.)chatgpt\.com$/.test(new URL(url, "https://chatgpt.com").hostname); } catch (e) {}
        var init = sameSite ? { credentials: "include" } : {};
        if (sameSite && withToken) init.headers = headers();
        var resp = await fetch(url, init);
        if (resp.status === 429 && tries < 3) { tries++; log("Rate limited, waiting 30s…", "error"); await delay(30000); continue; }
        if ((resp.status === 401 || resp.status === 403) && sameSite && !withToken) { withToken = true; continue; }
        if (resp.status !== 200) return { error: "HTTP " + resp.status };
        return { bytes: new Uint8Array(await resp.arrayBuffer()), type: resp.headers.get("content-type") || "" };
      } catch (e) {
        if (tries < 2) { tries++; await delay(2000); continue; }
        return { error: e.message };
      }
    }
  }

  // Download a list of entries into one or more zip files of ~400 MB each.
  // entry: { zipPath, when, index (object written to the index file), getUrl: async () => url|null }
  async function downloadAsZips(baseName, indexName, entries, onProgress) {
    var PART_BYTES = 400 * 1048576;
    var zip = new ZipWriter(), part = 1, partBytes = 0;
    var ok = 0, failed = [], totalBytes = 0, used = {}, index = [];
    var declaredBytes = 0, sizeMismatch = 0, noDeclaredSize = 0;
    var startTime = Date.now();

    function flush(isLast) {
      var name = (isLast && part === 1) ? baseName + ".zip" : baseName + "_part" + part + ".zip";
      downloadFile(zip.finish(), name, "application/zip");
      zip = new ZipWriter(); partBytes = 0; part++;
    }
    function unique(path) {
      var key = path.toLowerCase();
      if (!used[key]) { used[key] = 1; return path; }
      var dot = path.lastIndexOf("."), slash = path.lastIndexOf("/");
      var stem = dot > slash ? path.substring(0, dot) : path, ext = dot > slash ? path.substring(dot) : "";
      var n = 2;
      while (used[(stem + "_" + n + ext).toLowerCase()]) n++;
      used[(stem + "_" + n + ext).toLowerCase()] = 1;
      return stem + "_" + n + ext;
    }

    for (var i = 0; i < entries.length; i++) {
      var en = entries[i];
      var rec = en.index || {};
      try {
        var url = await en.getUrl();
        if (!url) throw new Error("no download link");
        var got = await fetchBinary(url);
        if (got.error) throw new Error(got.error);
        var path = en.zipPath;
        if (en.addExtFromType && !/\.[A-Za-z0-9]{2,5}$/.test(path)) {
          var t = got.type.toLowerCase();
          path += t.indexOf("jpeg") > -1 ? ".jpg" : t.indexOf("webp") > -1 ? ".webp" : t.indexOf("gif") > -1 ? ".gif" : ".png";
        }
        path = unique(path);
        if (partBytes > 0 && partBytes + got.bytes.length > PART_BYTES) flush(false);
        zip.add(path, got.bytes, en.when || null);
        partBytes += got.bytes.length; totalBytes += got.bytes.length; ok++;
        var declared = Number(rec.size) || 0;
        declaredBytes += declared;
        if (declared && Math.abs(declared - got.bytes.length) > 1024) sizeMismatch++;
        if (!declared) noDeclaredSize++;
        rec.zip_path = path; rec.zip_part = part; rec.status = "ok";
      } catch (e) {
        rec.status = "failed"; rec.error = e.message;
        failed.push({ name: en.zipPath, reason: e.message });
      }
      index.push(rec);
      if (onProgress) onProgress(i + 1, entries.length, en.label || en.zipPath, startTime);
      await delay(150);
    }

    var indexDoc = { export_date: new Date().toISOString(), tool: "GPT2Claude Migration Kit v" + VERSION, total: entries.length, downloaded: ok, failed: failed.length, items: index };
    zip.add(indexName, new TextEncoder().encode(JSON.stringify(indexDoc, null, 2)), new Date());
    flush(true);

    try {
      var fReasons = {};
      for (var fi2 = 0; fi2 < failed.length; fi2++) bump(fReasons, String(failed[fi2].reason).substring(0, 60));
      diag.file_downloads.push({ kind: baseName, requested: entries.length, ok: ok, failed: failed.length, fail_reasons: fReasons,
        bytes: totalBytes, declared_bytes: declaredBytes, size_mismatch: sizeMismatch, no_declared_size: noDeclaredSize, zip_parts: part - 1, seconds: Math.round((Date.now() - startTime) / 1000) });
    } catch (e) {}
    if (failed.length > 0) warn(failed.length + " of " + entries.length + " file(s) could not be downloaded. See " + indexName + " inside the zip for the list.");
    var elapsed = Math.round((Date.now() - startTime) / 1000);
    return { success: ok, errors: failed.length, failed: failed, parts: part - 1, size: fmtBytes(totalBytes),
      elapsed: elapsed < 60 ? elapsed + "s" : Math.round(elapsed / 60) + "m " + (elapsed % 60) + "s" };
  }

  // ── Library: scan ──
  async function scanLibrary(onCount) {
    clearWarnings();
    await authenticate();
    log("Scanning Library…");
    var base = "https://chatgpt.com/backend-api/files/library/nodes";
    var dirs = {}, files = {}, queue = [null], queued = {}, requests = 0;
    var skipped = { trashed: 0, external: 0 };
    var listings = [], nodesSeen = 0, dirNodesSeen = 0, notQueued = {};

    while (queue.length > 0 && requests < 5000) {
      var dir = queue.shift();
      var cur = null, seenCur = {};
      var lst = { root_call: !dir, pages: 0, nodes: 0, new_files: 0, repeat_files: 0, dir_nodes: 0, stop: "" };
      listings.push(lst);
      while (requests < 5000) {
        var q = [];
        if (dir) q.push("parent_directory_id=" + encodeURIComponent(dir));
        if (cur) q.push("cursor=" + encodeURIComponent(cur));
        var r = await apiGet(base + (q.length ? "?" + q.join("&") : ""), accountHeaders());
        requests++;
        if (r.status !== 200 || !r.json) {
          if (requests === 1) throw new Error("Library is not available on this account (HTTP " + r.status + ")");
          warn("A Library folder could not be listed (HTTP " + r.status + "). Some files may be missing.");
          break;
        }
        var items = r.json.items || [];
        for (var i = 0; i < items.length; i++) {
          var n = items[i];
          if (!n || !n.id) continue;
          nodesSeen++; lst.nodes++;
          if (n.kind === "directory") {
            dirNodesSeen++; lst.dir_nodes++;
            dirs[n.id] = n;
            var ext = n.access_kind === "mounted" || String(n.id).indexOf("external-") === 0 || String(n.id).indexOf("library:") === 0;
            if (ext) notQueued[String(n.id).indexOf("library:") === 0 ? "library:" + String(n.id).substring(8, 40).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/gi, "{uuid}") : (n.access_kind === "mounted" ? "mounted" : "external")] = true;
            if (!ext && !queued[n.id]) { queued[n.id] = true; queue.push(n.id); }
          } else {
            if (n.trashed_at) { if (!files[n.id]) skipped.trashed++; continue; }
            if (files[n.id]) lst.repeat_files++; else lst.new_files++;
            files[n.id] = n;
          }
        }
        if (onCount) onCount(Object.keys(files).length, Object.keys(dirs).length);
        lst.pages++;
        cur = r.json.cursor;
        if (!cur) { lst.stop = "no cursor"; break; }
        if (seenCur[cur]) { lst.stop = "cursor repeated"; break; }
        if (items.length === 0) { lst.stop = "empty page"; break; }
        seenCur[cur] = true;
        await delay(200);
      }
    }
    if (requests >= 5000) warn("Library scan stopped after 5000 requests. Some files may be missing.");
    var libWalk = { listings: listings.slice(0, 200), nodes_seen: nodesSeen, dir_nodes_seen: dirNodesSeen, unique_dirs: Object.keys(dirs).length,
      folders_not_opened: Object.keys(notQueued), kinds: {}, root_level: { yes: 0, no: 0, unknown: 0 }, zero_size: 0, states: {} };

    function dirPath(id) {
      var parts = [], guard = 0;
      while (id && dirs[id] && !dirs[id].is_root && guard < 40) { parts.unshift(safeName(dirs[id].name)); id = dirs[id].parent_directory_id; guard++; }
      return parts.join("/");
    }

    var list = [], totalBytes = 0;
    var ids = Object.keys(files);
    for (var f = 0; f < ids.length; f++) {
      var fn = files[ids[f]];
      var mime = fn.mime_type || "";
      var name = safeName(fn.name || fn.id);
      var fext = fn.file_extension ? String(fn.file_extension).replace(/^\./, "").toLowerCase() : "";
      if (fext && name.toLowerCase().slice(-(fext.length + 1)) !== "." + fext) name += "." + fext;
      var external = fn.access_kind === "mounted" || mime.indexOf("application/vnd.google-apps") === 0;
      if (external) skipped.external++;
      var folder = dirPath(fn.parent_directory_id);
      var size = Number(fn.file_size_bytes) || 0;
      if (!external) totalBytes += size;
      list.push({
        id: fn.id, file_id: fn.file_id || null, name: name, folder: folder, path: (folder ? folder + "/" : "") + name, size: size, mime: mime,
        category: fn.library_file_category || null, created: fn.file_upload_time || fn.record_creation_time || fn.updated_at || null,
        conversation_id: fn.origination_thread_id || null, message_id: fn.origination_message_id || null,
        project_id: fn.gizmo_id || null, downloadable: !external
      });
    }
    list.sort(function(a, b) { return a.path < b.path ? -1 : a.path > b.path ? 1 : 0; });
    try {
      var dl2 = { files: list.length, folders: Object.keys(dirs).length, bytes: totalBytes, requests: requests, skipped: skipped,
        by_mime: {}, by_category: {}, by_access_kind: {}, size_buckets: {}, max_depth: 0, biggest_bytes: 0, node_keys: null };
      for (var lf = 0; lf < list.length; lf++) {
        bump(dl2.by_mime, list[lf].mime || "?"); bump(dl2.by_category, list[lf].category || "?");
        bump(dl2.by_access_kind, files[list[lf].id].access_kind || "?");
        var sz2 = list[lf].size;
        bump(dl2.size_buckets, sz2 === 0 ? "0" : sz2 < 1048576 ? "<1MB" : sz2 < 10485760 ? "1-10MB" : sz2 < 104857600 ? "10-100MB" : "100MB+");
        if (sz2 > dl2.biggest_bytes) dl2.biggest_bytes = sz2;
        var depth = list[lf].folder ? list[lf].folder.split("/").length : 0;
        if (depth > dl2.max_depth) dl2.max_depth = depth;
      }
      if (ids.length > 0) dl2.node_keys = Object.keys(files[ids[0]]);
      for (var lw = 0; lw < ids.length; lw++) {
        var wn = files[ids[lw]];
        bump(libWalk.kinds, wn.kind || "?"); bump(libWalk.states, wn.state || "?");
        if (wn.is_root_level === true) libWalk.root_level.yes++; else if (wn.is_root_level === false) libWalk.root_level.no++; else libWalk.root_level.unknown++;
        if (!Number(wn.file_size_bytes)) libWalk.zero_size++;
      }
      dl2.walk = libWalk;
      diag.library = dl2;
    } catch (e) {}
    var dl = list.filter(function(x) { return x.downloadable; }).length;
    var noSize = list.filter(function(x) { return x.downloadable && !x.size; }).length;
    var sizeLabel = (noSize ? "at least " : "") + fmtBytes(totalBytes);
    var ownFolders = 0, driveFolders = 0;
    for (var dk2 in dirs) {
      var dd = dirs[dk2];
      if (dd.access_kind === "mounted" || String(dd.id).indexOf("external-") === 0) driveFolders++;
      else if (!dd.is_root && String(dd.id).indexOf("library:") !== 0) ownFolders++;
    }
    log("Library: " + dl + " file(s), " + sizeLabel + (noSize ? " (" + noSize + " file(s) have no size listed)" : "") + (ownFolders ? " in " + ownFolders + " folder(s)" : "") +
      (driveFolders ? " · connected cloud drive not included" : "") +
      (skipped.external ? " · " + skipped.external + " linked from Google Drive or similar (not downloadable)" : "") +
      (skipped.trashed ? " · " + skipped.trashed + " in trash (skipped)" : ""));
    return { files: list, downloadable: dl, folders: ownFolders, driveFolders: driveFolders, totalBytes: totalBytes, totalSize: sizeLabel, filesWithoutSize: noSize, skipped: skipped };
  }

  // ── Library: download ──
  async function downloadLibrary(lib, onProgress) {
    await authenticate();
    var entries = [];
    for (var i = 0; i < lib.files.length; i++) {
      (function(f) {
        if (!f.downloadable) return;
        entries.push({
          zipPath: "library/" + f.path, label: f.name, when: toDate(f.created),
          index: { id: f.id, file_id: f.file_id, name: f.name, folder: f.folder, size: f.size, mime: f.mime, category: f.category, created: f.created,
                   conversation_id: f.conversation_id, message_id: f.message_id, project_id: f.project_id },
          getUrl: async function() {
            var r = await apiGet("https://chatgpt.com/backend-api/files/library/files/" + encodeURIComponent(f.id) + "/content_url", accountHeaders());
            if (r.status !== 200 || !r.json) throw new Error("link request HTTP " + r.status);
            return r.json.content_url || r.json.download_url || r.json.url || null;
          }
        });
      })(lib.files[i]);
    }
    log("Downloading " + entries.length + " Library file(s)…");
    var res = await downloadAsZips("chatgpt_library", "library_index.json", entries, onProgress);
    log("Library DONE! " + res.success + " files, " + res.errors + " errors, " + res.size + " in " + res.parts + " zip file(s)", "success");
    return res;
  }

  // ── Generated images: scan ──
  async function scanImages(onCount) {
    clearWarnings();
    await authenticate();
    log("Scanning generated images…");
    var seen = {}, list = [], cur = null, seenCur = {}, pages = 0;
    while (pages < 1000) {
      var r = await apiGet("https://chatgpt.com/backend-api/my/recent/image_gen?limit=100" + (cur ? "&after=" + encodeURIComponent(cur) : ""));
      if (r.status !== 200 || !r.json) {
        if (pages === 0) throw new Error("Generated images are not available on this account (HTTP " + r.status + ")");
        warn("Image list stopped early (HTTP " + r.status + "). Some images may be missing.");
        break;
      }
      pages++;
      var items = r.json.items || [];
      var fresh = 0;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (!it || !it.id || seen[it.id]) continue;
        seen[it.id] = true; fresh++;
        if (it.output_blocked || !it.url) continue;
        list.push({ id: it.id, url: it.url, title: it.title || null, prompt: it.prompt || null, conversation_id: it.conversation_id || null,
          message_id: it.message_id || null, created: it.created_at || null, width: it.width || null, height: it.height || null });
      }
      if (onCount) onCount(list.length);
      cur = r.json.cursor;
      if (!cur || seenCur[cur] || items.length === 0 || fresh === 0) break;
      seenCur[cur] = true;
      await delay(300);
    }
    log("Generated images: " + list.length);
    try {
      var hosts = {};
      for (var hi = 0; hi < list.length; hi++) { try { bump(hosts, new URL(list[hi].url, "https://chatgpt.com").hostname); } catch (e) {} }
      diag.images = { count: list.length, pages: pages, seen_ids: Object.keys(seen).length, link_hosts: hosts };
    } catch (e) {}
    return { images: list };
  }

  // ── Generated images: download ──
  async function downloadImages(scan, onProgress) {
    await authenticate();
    var entries = [];
    for (var i = 0; i < scan.images.length; i++) {
      (function(im) {
        var d = toDate(im.created);
        var day = d ? d.toISOString().substring(0, 10) : "undated";
        var stem = safeName((im.title || "image").substring(0, 60)) + "_" + String(im.id).replace(/[^A-Za-z0-9]/g, "").slice(-8);
        entries.push({
          zipPath: "images/" + day + "_" + stem, addExtFromType: true, label: im.title || im.id, when: d,
          index: { id: im.id, title: im.title, prompt: im.prompt, created: im.created, width: im.width, height: im.height,
                   conversation_id: im.conversation_id, message_id: im.message_id },
          getUrl: async function() { return im.url; }
        });
      })(scan.images[i]);
    }
    log("Downloading " + entries.length + " generated image(s)…");
    var res = await downloadAsZips("chatgpt_images", "images_index.json", entries, onProgress);
    log("Images DONE! " + res.success + " images, " + res.errors + " errors, " + res.size + " in " + res.parts + " zip file(s)", "success");
    return res;
  }

  // ══ Diagnostics: API check, page snapshot, report ══

  // What each call returned on 30 Dec 2026. A different status today means ChatGPT changed.
  var API_BASELINE = {
    "chat list": 200, "chat list, projects hidden": 200, "chat list, work mode only": 200, "archived list": 200, "shared list": 200,
    "project list (page size 1)": 200, "project list, next page": 200, "project list (page size 50)": 200, "project list (page size 100)": 422,
    "pinned projects": 200, "old /projects": 405, "old /gizmos/discovery/mine": 404, "project details": 200, "project chats": 200,
    "chat, tree format": 200, "chat, new flat format": 200, "batch download": 200, "memories": 200, "custom instructions": 200,
    "scheduled tasks (active)": 200, "scheduled tasks (paused)": 200, "library listing": 200, "generated images": 200
  };

  async function runApiCheck(onStep) {
    await authenticate();
    log("--- API CHECK ---");
    var B = "https://chatgpt.com/backend-api", results = [];
    async function check(name, url, hdrs, note) {
      if (onStep) onStep(name);
      var r = await apiGet(url, hdrs);
      var row = { name: name, status: r.status, expected: API_BASELINE[name] || null, shape: shapeOf(r.json) };
      if (r.status !== 200 && r.json && r.json.detail) row.error = JSON.stringify(r.json.detail).substring(0, 200);
      if (note) { try { row.note = note(r); } catch (e) {} }
      row.changed = row.expected != null && row.expected !== r.status;
      results.push(row);
      log("API check: " + name + " → HTTP " + r.status + (row.changed ? "  (was " + row.expected + ", CHANGED)" : ""), row.changed ? "error" : "");
      await delay(250);
      return r;
    }
    var first = await check("chat list", B + "/conversations?offset=0&limit=5&order=updated", null, function(r) {
      var it = (r.json && r.json.items) || []; var withProject = 0;
      for (var i = 0; i < it.length; i++) if ((it[i].gizmo_id || "").indexOf("g-p-") === 0) withProject++;
      return { returned: it.length, with_project_id: withProject };
    });
    var sampleId = first.json && first.json.items && first.json.items[0] ? first.json.items[0].id : null;
    await check("chat list, projects hidden", B + "/conversations?offset=0&limit=5&order=updated&hide_snorlax=true");
    await check("chat list, work mode only", B + "/conversations?offset=0&limit=5&order=updated&conversation_origin=tpp");
    await check("archived list", B + "/conversations?is_archived=true&limit=5&offset=0");
    await check("shared list", B + "/shared_conversations?order=updated&limit=5&offset=0");

    var sb1 = await check("project list (page size 1)", B + "/gizmos/snorlax/sidebar?conversations_per_gizmo=1&owned_only=false&limit=1");
    var firstProject = null;
    try { var g0 = sb1.json.items[0]; firstProject = ((g0.gizmo && g0.gizmo.gizmo) || g0.gizmo || g0).id; } catch (e) {}
    if (sb1.json && sb1.json.cursor) {
      await check("project list, next page", B + "/gizmos/snorlax/sidebar?conversations_per_gizmo=1&owned_only=false&limit=1&cursor=" + encodeURIComponent(sb1.json.cursor), null, function(r) {
        var id2 = null; try { var g1 = r.json.items[0]; id2 = ((g1.gizmo && g1.gizmo.gizmo) || g1.gizmo || g1).id; } catch (e) {}
        return { items: r.json && r.json.items ? r.json.items.length : null, different_project: !!(id2 && id2 !== firstProject), has_next_cursor: !!(r.json && r.json.cursor) };
      });
    }
    await check("project list (page size 50)", B + "/gizmos/snorlax/sidebar?conversations_per_gizmo=0&owned_only=false&limit=50");
    await check("project list (page size 100)", B + "/gizmos/snorlax/sidebar?conversations_per_gizmo=0&owned_only=false&limit=100");
    await check("pinned projects", B + "/pins?item_type=project");
    await check("old /projects", B + "/projects");
    await check("old /gizmos/discovery/mine", B + "/gizmos/discovery/mine");
    if (firstProject) {
      await check("project details", B + "/gizmos/" + firstProject);
      await check("project chats", B + "/gizmos/" + firstProject + "/conversations?cursor=0");
    }
    if (sampleId) {
      await check("chat, tree format", B + "/conversation/" + sampleId, null, function(r) {
        return { has_mapping: !!(r.json && r.json.mapping), nodes: r.json && r.json.mapping ? Object.keys(r.json.mapping).length : 0, has_current_node: !!(r.json && r.json.current_node) };
      });
      await check("chat, new flat format", B + "/conversations/" + sampleId + "?num_turns=10&include_has_versions=true&include_model_switcher_metadata=false", null, function(r) {
        var ms = (r.json && r.json.messages) || [];
        return { messages: ms.length, page_info: r.json && r.json.page_info ? Object.keys(r.json.page_info) : null, message_keys: ms[0] ? Object.keys(ms[0]) : null };
      });
      if (onStep) onStep("batch download");
      try {
        var br = await fetch(B + "/conversations/batch", { method: "POST", credentials: "include",
          headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify({ conversation_ids: [sampleId] }) });
        var bj = null; try { bj = await br.json(); } catch (e) {}
        var bl = Array.isArray(bj) ? bj : (bj && typeof bj === "object" ? Object.values(bj) : []);
        results.push({ name: "batch download", status: br.status, expected: 200, changed: br.status !== 200,
          note: { returned: bl.length, top: Array.isArray(bj) ? "array" : "object", has_mapping: !!(bl[0] && bl[0].mapping), item_keys: bl[0] ? Object.keys(bl[0]) : null } });
        log("API check: batch download → HTTP " + br.status + (br.status !== 200 ? "  (was 200, CHANGED)" : ""), br.status !== 200 ? "error" : "");
      } catch (e) { results.push({ name: "batch download", status: 0, expected: 200, changed: true, error: e.message }); }
    }
    await check("memories", B + "/memories?include_memory_entries=true", null, function(r) {
      var ml = r.json && (r.json.memories || r.json.results); var st = {};
      if (Array.isArray(ml)) for (var i = 0; i < ml.length; i++) bump(st, ml[i].status || "?");
      return { count: Array.isArray(ml) ? ml.length : null, by_status: st, project_scoped: Array.isArray(ml) ? ml.filter(function(x) { return x.gizmo_id; }).length : null };
    });
    await check("custom instructions", B + "/user_system_messages");
    await check("scheduled tasks (active)", B + "/automations?filter=scheduled&include_dot_context=false&limit=100");
    await check("scheduled tasks (paused)", B + "/automations?filter=paused&include_dot_context=false&limit=100");
    await check("library listing", B + "/files/library/nodes", accountHeaders(), function(r) {
      var it = (r.json && r.json.items) || [], kinds = {};
      for (var i = 0; i < it.length; i++) bump(kinds, it[i].kind || "?");
      return { returned: it.length, kinds: kinds };
    });
    await check("generated images", B + "/my/recent/image_gen?limit=5");

    var changed = results.filter(function(r) { return r.changed; }).length;
    diag.api_check = { ran: new Date().toISOString(), checks: results.length, changed: changed, results: results };
    log("API check done: " + results.length + " checks, " + changed + " changed since 30 Dec 2026", changed ? "error" : "success");
    return diag.api_check;
  }

  // Never spread diag, input settings, response bodies or DOM data into this report.
  function counts(source, keys) {
    if (!source) return null;
    var result = {};
    keys.forEach(function(key) {
      if (Number.isSafeInteger(source[key]) && source[key] >= 0) result[key] = source[key];
    });
    return result;
  }

  function getDiagSummary() {
    return { calls: diag.calls, not_ok: diag.failed, warnings: diag.warningCount, log_lines: diag.logCount,
      api_check: counts(diag.api_check, ["checks", "changed"]) };
  }

  function buildDiagnosticReport() {
    return {
      report: "GPT2Claude diagnostic report", report_version: 3, tool_version: VERSION,
      summary: getDiagSummary(),
      endpoints: JSON.parse(JSON.stringify(diag.endpoints)),
      scan: counts(diag.scan, ["total", "short_pages", "repeated_entries", "in_projects", "archived", "shared_only"]),
      download: counts(diag.download, ["requested", "success", "errors", "skipped_incremental", "truncation_candidates", "truncation_recovered",
        "missing", "stops", "batch_requests", "batch_failures", "rate_limit_waits"]),
      conversations: counts(diag.conversations, ["processed", "no_mapping", "zero_messages", "with_branches"]),
      // What happened, in order. "t" is seconds since the panel loaded.
      events_started: new Date(diag.started).toISOString(),
      events_dropped: diag.eventsDropped,
      events: diag.events.map(function(row) { return Object.assign({}, row); })
    };
  }

  function downloadDiagnosticReport(preview) {
    var report = preview || buildDiagnosticReport();
    downloadFile(JSON.stringify(report, null, 2), "gpt2claude_diagnostics.json", "application/json");
    return report;
  }

  // Debug: save one conversation exactly as ChatGPT returns it, for working out new fields.
  function openConversationId() {
    var m = String(location.pathname || location.href || "").match(/\/c\/([0-9a-f]{8}-[0-9a-f-]{27})/i);
    return m ? m[1] : null;
  }
  async function downloadRawConversation(id) {
    id = id || openConversationId();
    if (!id) throw new Error("Open the chat you want first (its address contains /c/…)");
    await authenticate();
    var r = await fetchOne(id);
    if (r.status !== 200) throw new Error("Could not fetch the chat (HTTP " + r.status + ")");
    var text = JSON.stringify(await r.json(), null, 1);
    downloadFile(text, "chatgpt_raw_conversation.json", "application/json");
    log("Saved the open chat as ChatGPT stores it (" + fmtBytes(text.length) + ")");
    return { bytes: text.length };
  }

  // ── Public API ──
  return {
    downloadRawConversation: downloadRawConversation,
    VERSION: VERSION,
    BUILD: BUILD,
    setCallbacks: setCallbacks,
    authenticate: authenticate,
    exportMemories: exportMemories,
    scanConversations: scanConversations,
    downloadConversations: downloadConversations,
    alreadySaved: alreadySaved,
    exportInstructions: exportInstructions,
    scanLibrary: scanLibrary,
    downloadLibrary: downloadLibrary,
    scanImages: scanImages,
    downloadImages: downloadImages,
    getWarnings: getWarnings,
    fmtBytes: fmtBytes,
    toDate: toDate,
    runApiCheck: runApiCheck,
    buildDiagnosticReport: buildDiagnosticReport,
    downloadDiagnosticReport: downloadDiagnosticReport,
    getDiagSummary: getDiagSummary,
    processConversation: processConversation,
    _zip: ZipWriter,
    getModel: getModel,
    getTimestamp: getTimestamp,
    estimateTime: estimateTime
  };
})();

// GPT2Claude Migration Kit — Panel UI Controller v3.0.5
// Fixes: wired settings, error display, notifications, model filter
// v2.8: branch toggle, visible warnings, Library and generated-image export

(function() {
  "use strict";

  var panelOpen = false;
  var scannedConversations = null;
  var modelCounts = {};
  var currentDownload = null;
  var settings = {
    autoIncrement: true,
    includeArchived: true,
    includeShared: true,
    includeBranches: true,
    includeThinking: true,
    includeAccountDetails: false,
    notifyComplete: true
  };
  var libraryScan = null;
  var imageScan = null;

  function normalizeSettings() {
    if (settings.includeBranches === undefined) settings.includeBranches = true;
    if (settings.includeThinking === undefined) settings.includeThinking = true;
    if (settings.includeAccountDetails === undefined) settings.includeAccountDetails = false;
  }

  // Line icons (static markup, no user data)
  var ICONS = {
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    folder: '<path d="M3 6h6l2 2h10v11H3z"/>',
    image: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
    check: '<path d="M4 12l5 5L20 6"/>',
    cross: '<path d="M6 6l12 12M18 6L6 18"/>',
    warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
    pulse: '<path d="M2 12h5l3-7 4 14 3-7h5"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>'
  };
  function ico(name, size) {
    var z = size || 20;
    return '<svg aria-hidden="true" width="' + z + '" height="' + z + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || "") + '</svg>';
  }

  // Put markup into an element without innerHTML: parse it in an inert document
  // (scripts never run there) and move the resulting nodes across.
  function setHTML(el, html) {
    if (!el) return;
    var doc = new DOMParser().parseFromString("<!DOCTYPE html><body>" + String(html == null ? "" : html), "text/html");
    var frag = document.createDocumentFragment();
    while (doc.body.firstChild) frag.appendChild(document.adoptNode(doc.body.firstChild));
    el.replaceChildren(frag);
  }

  function esc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function warningsHtml(list) {
    if (!list || list.length === 0) return "";
    var html = '<div class="g2c-warnbox">' +
      '<div class="g2c-warnbox-title">' + ico("warn", 14) + ' ' + list.length + ' warning' + (list.length > 1 ? 's' : '') + ' — your export may be incomplete</div>';
    for (var i = 0; i < list.length; i++) html += '<div class="g2c-warnbox-item">' + esc(list[i]) + '</div>';
    return html + '</div>';
  }

  // Load settings
  try {
    browser.runtime.sendMessage({ type: "getSettings" }).then(function(s) { if (s) settings = s; normalizeSettings(); });
  } catch (e) {}

  // ── Message Listener ──
  browser.runtime.onMessage.addListener(function(message) {
    if (message.action === "openPanel") togglePanel();
    if (message.action === "quickMemories") { togglePanel(); setTimeout(doExportMemories, 300); }
    if (message.action === "quickInstructions") { togglePanel(); setTimeout(doExportInstructions, 300); }
  });

  // ── Panel Toggle ──
  function togglePanel() {
    var existing = document.getElementById("g2c-panel");
    if (existing) {
      existing.style.animation = "g2c-shake 0.3s ease-in-out";
      setTimeout(function() { existing.style.animation = ""; }, 300);
      return;
    }
    createPanel();
  }

  function createPanel() {
    var panel = document.createElement("div");
    panel.id = "g2c-panel";
    setHTML(panel, buildPanelHTML());
    document.body.appendChild(panel);
    panelOpen = true;
    G2C.setCallbacks(addLog);
    wireEvents(panel);
    makeDraggable(panel);
    switchTab("export");
    refreshStats();
    addLog("Ready. Click a button to start exporting.");
  }

  // Small readout above the export tiles: last export and warnings this session
  function refreshStats() {
    try {
      var w = document.getElementById("g2c-stat-warn");
      if (w) { var n = G2C.getWarnings().length; w.textContent = String(n); w.className = "g2c-stat-value " + (n ? "bad" : "ok"); }
      browser.runtime.sendMessage({ type: "getLastExport" }).then(function(last) {
        if (!last) return;
        var d = document.getElementById("g2c-stat-date"), c = document.getElementById("g2c-stat-count");
        if (d) d.textContent = new Date(last.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase();
        if (c) c.textContent = (last.conversations || 0).toLocaleString();
      }).catch(function() {});
    } catch (e) {}
  }

  function buildPanelHTML() {
    return '<div class="g2c-header">' +
      '<div>' +
        '<div class="g2c-brand"><span class="gpt">GPT</span><span class="arrow">&gt;&gt;</span><span class="claude">CLAUDE</span></div>' +
      '</div>' +
      '<div class="g2c-headright"><span class="g2c-led"></span><span class="g2c-version">MIGRATION KIT v' + G2C.VERSION + (G2C.BUILD ? ' ' + G2C.BUILD : '') + '</span>' +
      '<button class="g2c-close" id="g2c-close" aria-label="Close panel">' + ico("cross", 16) + '</button></div>' +
    '</div>' +
    '<div>' +
      '<div class="g2c-tabs">' +
        '<button class="g2c-tab active" data-tab="export">Export</button>' +
        '<button class="g2c-tab" data-tab="history">History</button>' +
        '<button class="g2c-tab" data-tab="settings">Settings</button>' +
        '<button class="g2c-tab" data-tab="diag">Debug</button>' +
      '</div>' +
    '</div>' +
    '<div class="g2c-body">' +
      '<div id="g2c-tab-export">' +
        '<div class="g2c-stats">' +
          '<div class="g2c-stat"><div class="g2c-stat-label">LAST EXPORT</div><div class="g2c-stat-value" id="g2c-stat-date">NEVER</div></div>' +
          '<div class="g2c-stat"><div class="g2c-stat-label">SAVED</div><div class="g2c-stat-value" id="g2c-stat-count">0</div></div>' +
          '<div class="g2c-stat"><div class="g2c-stat-label">WARNINGS</div><div class="g2c-stat-value ok" id="g2c-stat-warn">0</div></div>' +
        '</div>' +
        '<div class="g2c-tiles">' +
        '<button class="g2c-export-btn" id="g2c-btn-memory"><div class="g2c-btn-icon">' + ico("chip") + '</div><div class="g2c-btn-text">Memories<div class="g2c-btn-sub">Facts ChatGPT learned about you</div></div></button>' +
        '<button class="g2c-export-btn" id="g2c-btn-convos"><div class="g2c-btn-icon">' + ico("chat") + '</div><div class="g2c-btn-text">Conversations<div class="g2c-btn-sub">Scan first, then choose</div></div></button>' +
        '<button class="g2c-export-btn" id="g2c-btn-instructions"><div class="g2c-btn-icon">' + ico("sliders") + '</div><div class="g2c-btn-text">Instructions<div class="g2c-btn-sub">Your custom instructions and scheduled tasks</div></div></button>' +
        '<button class="g2c-export-btn" id="g2c-btn-library"><div class="g2c-btn-icon">' + ico("folder") + '</div><div class="g2c-btn-text">Library files<div class="g2c-btn-sub">Scan first, then choose</div></div></button>' +
        '<button class="g2c-export-btn" id="g2c-btn-images"><div class="g2c-btn-icon">' + ico("image") + '</div><div class="g2c-btn-text">Generated images<div class="g2c-btn-sub">Scan first, then choose</div></div></button>' +
        '<button class="g2c-export-btn accent" id="g2c-btn-all"><div class="g2c-btn-icon">' + ico("download") + '</div><div class="g2c-btn-text"><span>Core export</span><div class="g2c-btn-sub">Memories, instructions and conversations</div></div></button>' +
        '</div>' +
      '</div>' +
      '<div id="g2c-tab-history" style="display:none"></div>' +
      '<div id="g2c-tab-settings" style="display:none"></div>' +
      '<div id="g2c-tab-diag" style="display:none"></div>' +
      '<div id="g2c-scan-area" style="display:none"></div>' +
      '<div id="g2c-filter-area" style="display:none"></div>' +
      '<div id="g2c-download-area" style="display:none"></div>' +
      '<div id="g2c-complete-area" style="display:none"></div>' +
      '<button class="g2c-toggle-log" id="g2c-toggle-log">Show log</button>' +
      '<button class="g2c-copy-log" id="g2c-copy-log">Copy log</button>' +
      '<div class="g2c-log" id="g2c-log"></div>' +
    '</div>' +
    '<div class="g2c-footer">' +
      '<span class="g2c-footer-text">Exports saved locally</span>' +
      '<div class="g2c-footer-links">' +
        '<a href="' + browser.runtime.getURL("help/help.html") + '" target="_blank" rel="noopener noreferrer">Help</a>' +
        '<a href="https://github.com/siamsnus/GPT2Claude-Migration-Kit" target="_blank" rel="noopener noreferrer">GitHub</a>' +
      '</div>' +
    '</div>';
  }

  // ── Event Wiring ──
  function wireEvents(panel) {
    panel.querySelector("#g2c-close").addEventListener("click", function() {
      if (currentDownload) currentDownload.abort();
      panel.style.animation = "g2c-fadein 0.2s ease-out reverse";
      setTimeout(function() { panel.remove(); panelOpen = false; }, 200);
    });
    var tabs = panel.querySelectorAll(".g2c-tab");
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener("click", function() { switchTab(this.getAttribute("data-tab")); });
    }
    panel.querySelector("#g2c-btn-memory").addEventListener("click", doExportMemories);
    panel.querySelector("#g2c-btn-convos").addEventListener("click", doScanConversations);
    panel.querySelector("#g2c-btn-instructions").addEventListener("click", doExportInstructions);
    panel.querySelector("#g2c-btn-all").addEventListener("click", doExportAll);
    panel.querySelector("#g2c-btn-library").addEventListener("click", doLibrary);
    panel.querySelector("#g2c-btn-images").addEventListener("click", doImages);
    panel.querySelector("#g2c-toggle-log").addEventListener("click", function() {
      var log = document.getElementById("g2c-log");
      var visible = log.classList.contains("visible");
      log.classList.toggle("visible");
      this.textContent = visible ? "Show log" : "Hide log";
    });
    panel.querySelector("#g2c-copy-log").addEventListener("click", function() {
      var entries = document.querySelectorAll(".g2c-log-entry");
      var text = "";
      for (var i = 0; i < entries.length; i++) text += entries[i].textContent + "\n";
      navigator.clipboard.writeText(text).then(function() {
        document.getElementById("g2c-copy-log").textContent = "Copied";
        setTimeout(function() { document.getElementById("g2c-copy-log").textContent = "Copy log"; }, 2000);
      });
    });
  }

  // ── Tab Switching ──
  function switchTab(tab) {
    var tabs = document.querySelectorAll(".g2c-tab");
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].classList.toggle("active", tabs[i].getAttribute("data-tab") === tab);
    }
    ["export", "history", "settings", "diag"].forEach(function(t) {
      var el = document.getElementById("g2c-tab-" + t);
      if (el) el.style.display = t === tab ? "block" : "none";
    });
    if (tab === "export") refreshStats();
    if (tab === "history") loadHistory();
    if (tab === "settings") loadSettings();
    if (tab === "diag") loadDiag();
  }

  // ── Debug Tab: API check and diagnostic report ──
  function loadDiag() {
    var container = document.getElementById("g2c-tab-diag");
    if (!container) return;
    var sum = G2C.getDiagSummary();
    var check = sum.api_check ? (sum.api_check.checks + " checks, " + sum.api_check.changed + " changed") : "not run yet";
    setHTML(container, '<div class="g2c-filter-label">This session</div>' +
      '<div style="font-size:12px;color:#d8d4c8;line-height:1.7;margin-bottom:12px">' +
        'Requests recorded: <b>' + sum.calls + '</b> (' + sum.not_ok + ' not OK)<br>' +
        'Warnings: <b>' + sum.warnings + '</b> · Log lines: <b>' + sum.log_lines + '</b><br>' +
        'API check: <b id="g2c-diag-check">' + esc(check) + '</b>' +
      '</div>' +
      '<button class="g2c-export-btn" id="g2c-btn-apicheck"><div class="g2c-btn-icon">' + ico("pulse") + '</div><div class="g2c-btn-text">Run API check<div class="g2c-btn-sub">Tests every ChatGPT call the tool relies on. Read-only, about 20 seconds</div></div></button>' +
      '<button class="g2c-export-btn" id="g2c-btn-rawchat"><div class="g2c-btn-icon">' + ico("file") + '</div><div class="g2c-btn-text"><span>Save the open chat, raw</span><div class="g2c-btn-sub">Private file, including chat text. Keep it off public issue trackers.</div></div></button>' +
      '<button class="g2c-export-btn accent" id="g2c-btn-diagreport"><div class="g2c-btn-icon">' + ico("file") + '</div><div class="g2c-btn-text"><span>Preview diagnostic report</span><div class="g2c-btn-sub">Review the exact JSON before downloading</div></div></button>' +
      '<div id="g2c-report-review" hidden>' +
        '<pre style="overflow:auto;max-height:200px;font:11px/1.5 monospace;color:#d8d4c8"></pre>' +
        '<button class="g2c-export-btn" id="g2c-save-report">Save reviewed report</button>' +
      '</div>' +
      '<div style="font-size:11px;color:#a39f94;line-height:1.6;margin-top:10px">' +
        'The report summarizes request categories, statuses, timings and counts. Review it before sharing. Raw chats and account files contain private information.' +
      '</div>');
    container.querySelector("#g2c-btn-apicheck").addEventListener("click", doApiCheck);
    container.querySelector("#g2c-btn-rawchat").addEventListener("click", async function() {
      setButtonState("g2c-btn-rawchat", "running", "Fetching…");
      try {
        var raw = await G2C.downloadRawConversation();
        setButtonState("g2c-btn-rawchat", "done", "Saved as chatgpt_raw_conversation.json (" + G2C.fmtBytes(raw.bytes) + ")");
      } catch (e) { addLog("Raw save failed: " + e.message, "error"); setButtonState("g2c-btn-rawchat", "error", e.message); }
    });
    container.querySelector("#g2c-btn-diagreport").addEventListener("click", function() {
      var section = container.querySelector("#g2c-report-review");
      var report = G2C.buildDiagnosticReport();
      section.querySelector("pre").textContent = JSON.stringify(report, null, 2);
      section.hidden = false;
      section.querySelector("button").onclick = function() {
        G2C.downloadDiagnosticReport(report);
      };
    });
  }

  async function doApiCheck() {
    var btn = document.getElementById("g2c-btn-apicheck");
    if (btn && btn.classList.contains("running")) return;
    setButtonState("g2c-btn-apicheck", "running", "Starting…");
    try {
      var res = await G2C.runApiCheck(function(name) {
        var sub = document.querySelector("#g2c-btn-apicheck .g2c-btn-sub");
        if (sub) sub.textContent = "Checking: " + name;
      });
      setButtonState("g2c-btn-apicheck", res.changed > 0 ? "error" : "done",
        res.checks + " checks · " + (res.changed > 0 ? res.changed + " changed since 30 Dec 2026 (see log)" : "all as expected"));
      var el = document.getElementById("g2c-diag-check");
      if (el) el.textContent = res.checks + " checks, " + res.changed + " changed";
    } catch (e) {
      addLog("API check failed: " + e.message, "error");
      setButtonState("g2c-btn-apicheck", "error", e.message);
    }
  }

  // ── History Tab ──
  function loadHistory() {
    var container = document.getElementById("g2c-tab-history");
    if (!container) return;
    browser.runtime.sendMessage({ type: "getHistory" }).then(function(history) {
      if (!history || history.length === 0) {
        setHTML(container, '<div class="g2c-empty">No exports yet.</div>');
        return;
      }
      var html = '<div class="g2c-filter-label">Export History</div>';
      for (var i = 0; i < history.length; i++) {
        var h = history[i];
        var d = new Date(h.date);
        var dateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
        var isInc = h.type === "Incremental" || h.type === "Incomplete";
        var errText = h.errors > 0 ? " · " + h.errors + " errors" : "";
        html += '<div class="g2c-history-item"><div>' +
          '<div class="g2c-history-date">' + dateStr + '</div>' +
          '<div class="g2c-history-meta">' + chatCount(h.conversations || 0) + ' · ' + esc(h.size || "?") + esc(errText) + '</div>' +
        '</div><span class="g2c-history-badge ' + (isInc ? 'incremental' : 'full') + '">' + esc(h.type || "Full export") + '</span></div>';
      }
      setHTML(container, html);
    });
  }

  // ── Settings Tab (fix #6: remove cameraToggle, all settings functional) ──
  function loadSettings() {
    var container = document.getElementById("g2c-tab-settings");
    if (!container) return;
    browser.runtime.sendMessage({ type: "getSettings" }).then(function(s) {
      if (s) settings = s;
      normalizeSettings();
      setHTML(container, '<div class="g2c-filter-label">Export defaults</div>' +
        buildToggle("autoIncrement", "Skip unchanged chats after I confirm saving", settings.autoIncrement) +
        buildToggle("includeArchived", "Include archived conversations", settings.includeArchived) +
        buildToggle("includeShared", "Include shared conversations", settings.includeShared) +
        buildToggle("includeBranches", "Include regenerated replies and edited branches", settings.includeBranches) +
        buildToggle("includeThinking", "Include the model's reasoning summaries", settings.includeThinking) +
        buildToggle("includeAccountDetails", "Include a separate private account file (may contain IDs)", settings.includeAccountDetails) +
        '<div class="g2c-filter-label" style="margin-top:16px">Notifications</div>' +
        buildToggle("notifyComplete", "Notify when export completes", settings.notifyComplete) +
        '<div class="g2c-filter-label" style="margin-top:16px">Data</div>' +
        '<button class="g2c-btn-danger" id="g2c-clear-history">Clear export history and incremental data</button>');
      wireSettingsEvents(container);
    });
  }

  function buildToggle(key, label, isOn) {
    return '<div class="g2c-setting-row" data-setting="' + key + '">' +
      '<span class="g2c-setting-label" style="color:' + (isOn ? '#f2efe6' : '#a39f94') + '">' + label + '</span>' +
      '<div class="g2c-toggle ' + (isOn ? 'on' : 'off') + '"><div class="g2c-toggle-knob"></div></div></div>';
  }

  function wireSettingsEvents(container) {
    var rows = container.querySelectorAll(".g2c-setting-row");
    for (var i = 0; i < rows.length; i++) {
      rows[i].addEventListener("click", function() {
        var key = this.getAttribute("data-setting");
        settings[key] = !settings[key];
        this.querySelector(".g2c-toggle").className = "g2c-toggle " + (settings[key] ? "on" : "off");
        this.querySelector(".g2c-setting-label").style.color = settings[key] ? "#f2efe6" : "#a39f94";
        browser.runtime.sendMessage({ type: "saveSettings", settings: settings });
      });
    }
    var clearBtn = container.querySelector("#g2c-clear-history");
    if (clearBtn) {
      clearBtn.addEventListener("click", function() {
        browser.runtime.sendMessage({ type: "clearHistory" }).then(function() {
          clearBtn.textContent = "Cleared";
          setTimeout(function() { clearBtn.textContent = "Clear export history and incremental data"; }, 2000);
        });
      });
    }
  }

  // ── Export Actions ──
  function setButtonState(id, state, sub) {
    var btn = document.getElementById(id);
    if (!btn) return;
    btn.className = "g2c-export-btn " + state;
    var icon = btn.querySelector(".g2c-btn-icon");
    if (state === "running") setHTML(icon, '<div class="g2c-spinner"></div>');
    else if (state === "done") setHTML(icon, ico("check"));
    else if (state === "error") setHTML(icon, ico("cross"));
    if (sub) btn.querySelector(".g2c-btn-sub").textContent = sub;
  }

  async function doExportMemories() {
    setButtonState("g2c-btn-memory", "running", "Exporting...");
    try {
      var result = await G2C.exportMemories();
      setButtonState("g2c-btn-memory", "done", result.summary);
    } catch (e) {
      addLog("Memory export failed: " + e.message, "error");
      setButtonState("g2c-btn-memory", "error", e.message);
    }
  }

  async function doExportInstructions() {
    setButtonState("g2c-btn-instructions", "running", "Exporting...");
    try {
      var ir = await G2C.exportInstructions({ includeAccountDetails: settings.includeAccountDetails === true });
      var isum = (ir && ir.summary) || {};
      setButtonState("g2c-btn-instructions", "done", (isum.has_custom_instructions ? "Custom instructions" : (isum.has_custom_instructions === false ? "No custom instructions set" : "Instructions not readable")) + " · " + (isum.scheduled_tasks || 0) + " scheduled task(s)");
    } catch (e) {
      addLog("Instructions export failed: " + e.message, "error");
      setButtonState("g2c-btn-instructions", "error", e.message);
    }
  }

  async function doScanConversations() {
    if (currentDownload) return;
    setButtonState("g2c-btn-convos", "running", "Scanning...");
    showArea("scan");
    setHTML(document.getElementById("g2c-scan-area"), '<div class="g2c-scan-hero">' +
        '<div class="g2c-scan-count" id="g2c-scan-count">0</div>' +
        '<div class="g2c-scan-label">conversations found</div>' +
        '<div class="g2c-scan-status"><span class="g2c-scan-dots"><span></span><span></span><span></span></span> Scanning…</div>' +
        '<div class="g2c-model-tags" id="g2c-scan-models"></div>' +
      '</div>');
    try {
      // Pass settings to scan so it respects include/exclude (fix #6)
      scannedConversations = await G2C.scanConversations(function(count, models) {
        var el = document.getElementById("g2c-scan-count");
        if (el) el.textContent = count.toLocaleString();
        var modelsEl = document.getElementById("g2c-scan-models");
        if (modelsEl) {
          var sorted = Object.keys(models).filter(function(k) { return k !== "unknown"; }).sort(function(a, b) { return models[b] - models[a]; });
          setHTML(modelsEl, sorted.map(function(m) {
            return '<span class="g2c-model-tag">' + esc(m) + ' (' + models[m] + ')</span>';
          }).join(""));
        }
        modelCounts = models;
      }, { includeArchived: settings.includeArchived, includeShared: settings.includeShared });

      setButtonState("g2c-btn-convos", "done", chatCount(scannedConversations.length) + " found");
      showFilterPanel();
    } catch (e) {
      addLog("Scan failed: " + e.message, "error");
      setButtonState("g2c-btn-convos", "error", e.message);
    }
  }

  // ── Filter Panel (with model filter) ──
  function showFilterPanel() {
    showArea("filter");
    var filterArea = document.getElementById("g2c-filter-area");
    var count = scannedConversations.length;

    // Hide export buttons
    ["g2c-btn-memory", "g2c-btn-convos", "g2c-btn-instructions", "g2c-btn-library", "g2c-btn-images", "g2c-btn-all"].forEach(function(id) {
      var el = document.getElementById(id); if (el) el.style.display = "none";
    });
    var divider = document.querySelector(".g2c-divider"); if (divider) divider.style.display = "none";
    ["g2c-btn-library-pick", "g2c-btn-images-pick"].forEach(function(id) { var el = document.getElementById(id); if (el) el.style.display = "none"; });

    // Recompute model counts from ALL scanned conversations (fix: includes project/shared/archived)
    modelCounts = {};
    for (var mc = 0; mc < scannedConversations.length; mc++) {
      var m = G2C.getModel(scannedConversations[mc]);
      modelCounts[m] = (modelCounts[m] || 0) + 1;
    }

    // Build model filter checkboxes
    var sorted = Object.keys(modelCounts).sort(function(a, b) { return modelCounts[b] - modelCounts[a]; });
    var modelHtml = "";
    if (sorted.length > 1 || (sorted.length === 1 && sorted[0] !== "unknown")) {
      modelHtml = '<div class="g2c-filter-section"><div class="g2c-filter-label">Models</div>' +
        '<div style="max-height:120px;overflow-y:auto;background:#0c0c0c;border:1px solid #3a372f;border-radius:2px;padding:6px 8px">';
      for (var mi = 0; mi < sorted.length; mi++) {
        modelHtml += '<label style="display:flex;align-items:center;padding:3px 0;font-size:12px;color:#d8d4c8;cursor:pointer">' +
          '<input type="checkbox" checked data-model="' + esc(sorted[mi]) + '" style="margin-right:8px;accent-color:#ffb224"> ' +
          esc(sorted[mi]) + '<span style="color:#a39f94;margin-left:auto;font-size:10px;font-family:monospace">' + modelCounts[sorted[mi]] + '</span></label>';
      }
      modelHtml += '</div></div>';
    }

    setHTML(filterArea, '<div style="text-align:center;margin-bottom:14px">' +
        '<span style="font-size:28px;font-weight:800;color:#6fe08a">' + count.toLocaleString() + '</span>' +
        '<span style="font-size:12px;color:#a39f94"> ' + (count === 1 ? 'conversation' : 'conversations') + ' scanned</span>' +
      '</div>' +
      warningsHtml(G2C.getWarnings()) +
      '<div class="g2c-filter-section"><div class="g2c-filter-label">Search conversations</div>' +
        '<input type="text" class="g2c-filter-input" id="g2c-search" placeholder="Filter by title…">' +
      '</div>' +
      modelHtml +
      '<div class="g2c-filter-summary" id="g2c-filter-summary">' + chatCount(count) + ' selected</div>' +
      '<button class="g2c-export-btn accent" id="g2c-btn-download" style="margin-bottom:0">' +
        '<div class="g2c-btn-icon">' + ico("download") + '</div>' +
        '<div class="g2c-btn-text"><span>Download ' + chatCount(count) + '</span>' +
          '<div class="g2c-btn-sub">' + G2C.estimateTime(count) + '</div></div></button>');

    // Wire filter events
    var inputs = filterArea.querySelectorAll("#g2c-search, input[data-model]");
    for (var fi = 0; fi < inputs.length; fi++) {
      inputs[fi].addEventListener(inputs[fi].type === "text" ? "input" : "change", updateFilterCount);
    }
    document.getElementById("g2c-btn-download").addEventListener("click", doDownload);
  }

  function getFilteredConversations() {
    var query = (document.getElementById("g2c-search") || {}).value || "";
    query = query.trim().toLowerCase();
    var checkedModels = {};
    var modelCheckboxes = document.querySelectorAll("input[data-model]");
    for (var i = 0; i < modelCheckboxes.length; i++) {
      if (modelCheckboxes[i].checked) checkedModels[modelCheckboxes[i].getAttribute("data-model")] = true;
    }
    var hasModelFilter = modelCheckboxes.length > 0;
    return scannedConversations.filter(function(c) {
      if (query && (c.title || "").toLowerCase().indexOf(query) === -1) return false;
      if (hasModelFilter && !checkedModels[G2C.getModel(c)]) return false;
      return true;
    });
  }

  function chatCount(n) {
    return n.toLocaleString() + (n === 1 ? " conversation" : " conversations");
  }

  function updateFilterCount() {
    var filtered = getFilteredConversations();
    var summary = document.getElementById("g2c-filter-summary");
    if (summary) summary.textContent = chatCount(filtered.length) + " selected";
    var dlBtn = document.getElementById("g2c-btn-download");
    if (dlBtn) {
      var text = dlBtn.querySelector(".g2c-btn-text span");
      if (text) text.textContent = "Download " + chatCount(filtered.length);
      var sub = dlBtn.querySelector(".g2c-btn-sub");
      if (sub) sub.textContent = G2C.estimateTime(filtered.length);
    }
  }

  // ── Download ──
  async function doDownload() {
    if (currentDownload) return;
    var toDownload = getFilteredConversations();
    if (toDownload.length === 0) { alert("No conversations selected."); return; }

    var skipIds = {};
    if (settings.autoIncrement) {
      try { skipIds = await browser.runtime.sendMessage({ type: "getPreviousIds" }); } catch (e) {}
    }
    // Never hand back an empty file: say so when everything selected was exported before.
    var fresh = 0;
    for (var fi = 0; fi < toDownload.length; fi++) if (!G2C.alreadySaved(toDownload[fi], skipIds, settings)) fresh++;
    if (fresh === 0) {
      if (!confirm("All " + toDownload.length + " selected conversations were unchanged since your last confirmed save.\n\nDownload them again anyway?")) return;
      skipIds = {};
    } else if (fresh < toDownload.length) {
      addLog((toDownload.length - fresh) + " unchanged chats skipped. Preparing " + fresh + " new or updated chats. Turn off skipping in Settings for a full export.");
    }

    if (currentDownload) return;
    currentDownload = new AbortController();
    showProgress(toDownload.length);
    try {
      var result = await G2C.downloadConversations(toDownload, skipIds, onDownloadProgress,
        { signal: currentDownload.signal, includeBranches: settings.includeBranches !== false, includeThinking: settings.includeThinking !== false,
          onWait: onDownloadWait });
      afterDownload(result);
    } catch (e) {
      // Nothing was collected (for example the sign-in failed before the first chat).
      showArea("filter");
      var message = "Download failed. " + e.message;
      addLog(message, "error");
      var summary = document.getElementById("g2c-filter-summary");
      if (summary) summary.textContent = message;
    } finally {
      currentDownload = null;
    }
  }

  function showProgress(total, done) {
    showArea("download");
    setHTML(document.getElementById("g2c-download-area"), '<div style="text-align:center;padding:16px 0 8px">' +
        '<span style="font-size:28px;font-weight:700;color:#6fe08a" id="g2c-dl-done">' + (done || 0) + '</span>' +
        '<span style="font-size:14px;color:#a39f94" id="g2c-dl-total"> / ' + total + '</span>' +
        '<div class="g2c-dl-title" id="g2c-dl-title">' + (done ? 'Continuing…' : 'Starting download…') + '</div>' +
      '</div>' +
      '<div style="margin:10px 0"><div class="g2c-progress-bar"><div class="g2c-progress-fill" id="g2c-dl-fill"></div></div>' +
      '<div class="g2c-progress-pct" id="g2c-dl-pct">' + (total ? Math.round((done || 0) / total * 100) : 0) + '%</div></div>' +
      '<div class="g2c-dl-remaining" id="g2c-dl-remaining"></div>' +
      '<button class="g2c-btn-danger" id="g2c-stop">Stop and keep what is downloaded</button>');
    var fill = document.getElementById("g2c-dl-fill");
    if (fill && total) fill.style.width = Math.round((done || 0) / total * 100) + "%";
    document.getElementById("g2c-stop").addEventListener("click", function() {
      if (currentDownload) currentDownload.abort();
    });
    downloadMark = { at: Date.now(), done: done || 0 };
  }

  // Time left is measured from the last start or continue, so a pause does not distort it.
  var downloadMark = { at: 0, done: 0 };
  function onDownloadProgress(done, total, title) {
    var pct = total ? Math.round(done / total * 100) : 0;
    var el = function(id) { return document.getElementById(id); };
    if (el("g2c-dl-done")) el("g2c-dl-done").textContent = done;
    if (el("g2c-dl-total")) el("g2c-dl-total").textContent = " / " + total;
    if (el("g2c-dl-title")) el("g2c-dl-title").textContent = title;
    if (el("g2c-dl-fill")) el("g2c-dl-fill").style.width = pct + "%";
    if (el("g2c-dl-pct")) el("g2c-dl-pct").textContent = pct + "%";
    var since = done - downloadMark.done;
    if (el("g2c-dl-remaining") && since > 0) {
      var secPerItem = (Date.now() - downloadMark.at) / 1000 / since;
      var remaining = Math.round(secPerItem * (total - done));
      el("g2c-dl-remaining").textContent = remaining < 60 ? "~" + remaining + "s remaining" : "~" + Math.round(remaining / 60) + "m remaining";
    }
  }

  function clockTime(ms) {
    return new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  // ChatGPT asked the export to wait. Say until when, so a long wait does not look like a hang.
  function onDownloadWait(ms) {
    var title = document.getElementById("g2c-dl-title"), left = document.getElementById("g2c-dl-remaining");
    if (!title) return;
    if (ms > 0) {
      title.textContent = "ChatGPT asked the export to wait";
      if (left) left.textContent = "Trying again at " + clockTime(Date.now() + ms) + ". Keep this tab open.";
    } else {
      title.textContent = "Continuing…";
      if (left) left.textContent = "";
      downloadMark = { at: Date.now(), done: Number((document.getElementById("g2c-dl-done") || {}).textContent) || 0 };
    }
  }

  function afterDownload(result) {
    // Stopped before a single chat was collected: nothing to keep, nothing to show.
    if (result.incomplete && !result.stop.included && !result.stop.unverified && result.stop.reason === "cancelled") {
      showArea("filter");
      addLog("Cancelled before any chat was downloaded. Export history is unchanged.", "error");
      var summary = document.getElementById("g2c-filter-summary");
      if (summary) summary.textContent = "Cancelled. Nothing was downloaded.";
      return;
    }
    showComplete(result);
    if (settings.notifyComplete) {
      try {
        browser.runtime.sendMessage({
          type: "notify",
          title: result.incomplete ? "Export paused" : "Check your download",
          message: result.incomplete
            ? (result.stop.included + (result.stop.unverified || 0)) + " of " + result.stop.selected + " chats kept. " + result.stop.missing + " still need checking."
            : chatCount(result.success) + " prepared (" + result.size + ")" + (result.errors > 0 ? " — " + result.errors + " errors" : "")
        });
      } catch (e) {}
    }
  }

  // Carry on with a paused export in this tab. The chats already collected stay in memory.
  async function continueDownload(result, allow) {
    if (currentDownload || !result.resume) return;
    currentDownload = new AbortController();
    var again = false;
    try {
      // The engine checks the account before it shows progress or requests anything.
      var pending = result.resume(currentDownload.signal, allow);
      showProgress(result.stop.selected, result.stop.included);
      afterDownload(await pending);
    } catch (e) {
      if (e.name === "AccountUnconfirmed" && !allow) {
        again = confirm("The kit could not confirm that you are in the same ChatGPT account and workspace as when this export started.\n\n" +
          "Continue only if you have not switched account or workspace. Otherwise press Cancel and switch back first.");
        if (!again) showComplete(result, "Not continued. Switch back to the account and workspace this export started with, then continue.");
      } else {
        addLog("Could not continue. " + e.message, "error");
        showComplete(result, e.name === "AccountChanged" ? e.message : "Could not continue: " + e.message);
      }
    } finally {
      currentDownload = null;
    }
    if (again) return continueDownload(result, { sameAccountConfirmed: true });
  }

  // ── Completion (fix #8: show errors and failed list) ──
  function showComplete(result, notice) {
    showArea("complete");
    var paused = !!result.incomplete, stop = result.stop || {};
    var area = document.getElementById("g2c-complete-area");
    var errorHtml = "";
    if (result.errors > 0) {
      errorHtml = '<div style="color:#ff7a6b;font-size:12px;margin-top:6px">' +
        result.errors + ' conversation(s) failed</div>';
      if (result.failed && result.failed.length > 0) {
        errorHtml += '<div style="margin-top:8px;max-height:80px;overflow-y:auto;background:#0c0c0c;border:1px solid #3a372f;border-radius:2px;padding:8px 10px;font-size:11px;color:#a39f94">';
        for (var i = 0; i < Math.min(result.failed.length, 10); i++) {
          errorHtml += '<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#ff7a6b">' +
            esc(result.failed[i].title || result.failed[i].id) + ' — ' + esc(result.failed[i].reason) + '</div>';
        }
        if (result.failed.length > 10) errorHtml += '<div style="color:#a39f94">…and ' + (result.failed.length - 10) + ' more</div>';
        errorHtml += '</div>';
      }
    }
    var branchHtml = "";
    if (result.branches && result.branches.branches > 0) {
      branchHtml = '<div style="font-size:12px;margin-top:6px;color:' + (result.branches.included ? '#6fe08a' : '#ffb224') + '">' +
        result.branches.branches + ' regenerated/edited branch' + (result.branches.branches > 1 ? 'es' : '') + ' (' + result.branches.branch_messages + ' messages) ' +
        (result.branches.included ? 'included' : 'NOT included — turn on in Settings') + '</div>';
    }
    var hasWarn = result.warnings && result.warnings.length > 0;
    setHTML(area, '<div class="g2c-complete">' +
        '<div class="g2c-complete-icon"' + (paused ? ' style="color:#ffb224"' : '') + '>' + ico(paused || result.errors > 0 || hasWarn ? 'warn' : 'check', 34) + '</div>' +
        '<div class="g2c-complete-title">' + (paused ? 'Export paused' : result.errors > 0 ? 'Check incomplete chats' : hasWarn ? 'Review export warnings' : 'Check your download') + '</div>' +
        (paused
          ? '<div class="g2c-complete-sub">' + (stop.included + (stop.unverified || 0)) + ' of ' + stop.selected + ' chats kept · ' + stop.missing + ' still to check</div>' +
            (stop.unverified ? '<div style="font-size:12px;margin-top:6px;color:#a39f94">' + stop.unverified + ' ' + (stop.unverified === 1 ? 'chat is' : 'chats are') +
              ' in the file as unchecked ' + (stop.unverified === 1 ? 'copy' : 'copies') + ' and will be downloaded again.</div>' : '') +
            (stop.retryAt && stop.retryAt > Date.now() + 60000 ? '<div style="font-size:12px;margin-top:6px;color:#ffb224">ChatGPT asked to wait until ' + esc(clockTime(stop.retryAt)) + ' before trying again.</div>' : '') +
            '<div style="font-size:12px;margin-top:6px;color:#ffb224">' + esc(stop.text) + '. ' +
              (stop.included || stop.unverified
                ? 'Check Downloads for <b>' + esc(result.filename) + '</b> (' + esc(result.size) + '). If it is missing, choose Download again.'
                : 'No chat was downloaded yet, so no file was saved.') + '</div>'
          : '<div class="g2c-complete-sub">' + chatCount(result.success) + ' · ' + esc(result.size) + ' · ' + esc(result.elapsed) + '</div>') +
        (notice ? '<div style="font-size:12px;margin-top:6px;color:#ff7a6b">' + esc(notice) + '</div>' : '') +
        branchHtml +
        errorHtml +
        warningsHtml(result.warnings) +
      '</div>' +
      '<div style="padding:10px 0">' +
        (paused && result.resume ? '<button class="g2c-export-btn accent" id="g2c-continue">Continue export (' + stop.missing + ' left)</button>' +
        '<div class="g2c-btn-sub">Carries on in this tab and ends with one complete file. If ChatGPT is rate limiting, wait a few minutes first.</div>' : '') +
        (result.success ? '<button class="g2c-export-btn' + (paused ? '' : ' accent') + '" id="g2c-confirm-save">' + (paused ? 'I saved the incomplete file' : 'I saved the file') + '</button>' +
        '<div class="g2c-btn-sub" role="status" id="g2c-save-status">' + (paused
          ? 'Confirm to skip these ' + result.success + ' chats next time. The missing chats stay selected. Keep this tab open if you want to continue here.'
          : 'Confirm after checking Downloads to update history. Only readable, verified chats count.') + '</div>' : '') +
        (!paused || stop.included + (stop.unverified || 0) > 0 ? '<button class="g2c-export-btn" id="g2c-redownload">Download again</button>' : '') +
        '<button class="g2c-export-btn" id="g2c-reselect">Return to selection</button>' +
      '</div>' +
      '<div class="g2c-whatsnext">' +
        '<div class="g2c-whatsnext-title">What\'s next?</div>' +
        '<div class="g2c-whatsnext-item"><span class="g2c-next-head">Browse your data</span><br>' +
          '<span style="color:#a39f94">Open the <a href="https://gpt2claude.com/viewer" target="_blank" rel="noopener noreferrer">Conversation Viewer</a> to explore your chats.</span></div>' +
        '<div class="g2c-whatsnext-item"><span class="g2c-next-head">Import to Claude</span> ' +
          '<span class="g2c-tag">RECOMMENDED</span><br>' +
          '<span style="color:#a39f94">Follow the <a href="https://gpt2claude.com/#import" target="_blank" rel="noopener noreferrer">import guide</a>.</span></div>' +
      '</div>');
    var again = area.querySelector("#g2c-redownload");
    if (again) again.addEventListener("click", result.downloadAgain);
    var carryOn = area.querySelector("#g2c-continue");
    if (carryOn) carryOn.addEventListener("click", function() { continueDownload(result); });
    area.querySelector("#g2c-reselect").addEventListener("click", function() {
      if (paused && result.resume && !confirm("Leave the paused export?\n\nThe incomplete file stays in your Downloads, but you will not be able to continue this run here. " +
          stop.missing + " chats are still missing.")) return;
      showArea("filter");
      area.replaceChildren();
    });
    var save = area.querySelector("#g2c-confirm-save");
    if (save) save.addEventListener("click", async function() {
      if (save.disabled) return;
      save.disabled = true;
      var status = area.querySelector("#g2c-save-status");
      try {
        await result.confirmSaved();
        save.textContent = "Saved to history";
        status.textContent = "Unchanged chats with a known revision can be skipped next time.";
        refreshStats();
      } catch (error) {
        status.textContent = "Could not update history. You can retry safely.";
        save.disabled = false;
      }
    });
  }

  async function doExportAll() {
    setButtonState("g2c-btn-all", "running", "Exporting everything...");
    addLog("--- EXPORT ALL ---");
    await doExportMemories();
    await doExportInstructions();
    addLog("Memories & instructions done. Scanning conversations...");
    await doScanConversations();
  }

  // ── Library and generated images: first click scans, second click downloads ──
  function fileProgress(btnId) {
    return function(done, total, name) {
      var btn = document.getElementById(btnId);
      if (!btn) return;
      var sub = btn.querySelector(".g2c-btn-sub");
      if (sub) sub.textContent = done + " / " + total + " · " + String(name || "").substring(0, 40);
    };
  }

  function fileResultText(res, noun) {
    return res.success + " " + (res.success === 1 ? noun.replace(/s$/, "") : noun) + " · " + res.size + " · " + res.parts + " zip file" + (res.parts > 1 ? "s" : "") +
      (res.errors > 0 ? " · " + res.errors + " failed (see log)" : "");
  }

  // ── Selection box shown under a button after its scan ──
  var PICK_STYLE = "margin:-4px 0 12px;padding:10px 12px;background:#0c0c0c;border:1px solid #3a372f;border-radius:2px;font-size:12px;color:#d8d4c8;line-height:1.6";
  var IN_STYLE = "background:#131313;border:1px solid #3a372f;border-radius:2px;color:#f2efe6;font:inherit;font-size:12px;padding:3px 6px";

  function pickerEl(btnId, create) {
    var id = btnId + "-pick", el = document.getElementById(id);
    if (!el && create) {
      el = document.createElement("div");
      el.id = id; el.style.cssText = PICK_STYLE;
      var btn = document.getElementById(btnId);
      btn.parentNode.insertBefore(el, btn.nextSibling);
    }
    return el;
  }
  function removePicker(btnId) { var el = pickerEl(btnId, false); if (el) el.remove(); }
  function val(id) { var el = document.getElementById(id); return el ? el.value : ""; }
  function inRange(created, from, to) {
    if (!from && !to) return true;
    var d = G2C.toDate(created);
    if (!d) return false;
    if (from && d < new Date(from + "T00:00:00")) return false;
    if (to && d > new Date(to + "T23:59:59")) return false;
    return true;
  }
  function resetFileButton(id, icon, sub) {
    var b = document.getElementById(id);
    if (!b) return;
    b.className = "g2c-export-btn";
    setHTML(b.querySelector(".g2c-btn-icon"), ico(icon));
    b.querySelector(".g2c-btn-sub").textContent = sub;
  }

  // ── Library ──
  var CAT_NAMES = { image: "Images", text: "Text and code", pdf: "PDF", other: "Other files" };

  function librarySelection() {
    var cats = {}, boxes = document.querySelectorAll("input[data-libcat]");
    for (var i = 0; i < boxes.length; i++) if (boxes[i].checked) cats[boxes[i].getAttribute("data-libcat")] = true;
    var maxMb = parseFloat(val("g2c-lib-max")), from = val("g2c-lib-from"), to = val("g2c-lib-to");
    var q = val("g2c-lib-name").trim().toLowerCase();
    return libraryScan.files.filter(function(f) {
      if (!f.downloadable) return false;
      if (!cats[f.category || "other"]) return false;
      if (maxMb > 0 && f.size > maxMb * 1048576) return false;
      if (!inRange(f.created, from, to)) return false;
      if (q && f.path.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  }

  function updateLibrarySummary() {
    var sel = librarySelection(), bytes = 0, unknown = 0;
    for (var i = 0; i < sel.length; i++) { bytes += sel[i].size || 0; if (!sel[i].size) unknown++; }
    var txt = sel.length + " of " + libraryScan.downloadable + " files · " + (unknown ? "at least " : "") + G2C.fmtBytes(bytes);
    var el = document.getElementById("g2c-lib-summary");
    if (el) el.textContent = "Selected: " + txt + (unknown ? " (" + unknown + " with no size listed)" : "");
    var sub = document.querySelector("#g2c-btn-library .g2c-btn-sub");
    if (sub) sub.textContent = sel.length ? "Download " + txt : "Nothing selected";
  }

  function showLibraryPicker() {
    var byCat = {};
    for (var i = 0; i < libraryScan.files.length; i++) {
      var f = libraryScan.files[i];
      if (!f.downloadable) continue;
      var c = f.category || "other";
      byCat[c] = byCat[c] || { n: 0, bytes: 0 };
      byCat[c].n++; byCat[c].bytes += f.size || 0;
    }
    var html = '<div class="g2c-filter-label">Choose what to download</div>';
    Object.keys(byCat).sort(function(a, b) { return byCat[b].n - byCat[a].n; }).forEach(function(c) {
      html += '<label style="display:flex;align-items:center;cursor:pointer"><input type="checkbox" checked data-libcat="' + esc(c) +
        '" style="margin-right:8px;accent-color:#ffb224">' + esc(CAT_NAMES[c] || c) +
        '<span style="color:#a39f94;margin-left:auto;font-size:11px">' + byCat[c].n + ' · ' + esc(G2C.fmtBytes(byCat[c].bytes)) + '</span></label>';
    });
    html += '<div style="margin-top:8px">Skip files larger than <input id="g2c-lib-max" type="number" min="0" step="1" style="' + IN_STYLE + ';width:64px"> MB</div>' +
      '<div style="margin-top:6px">Added from <input id="g2c-lib-from" type="date" style="' + IN_STYLE + '"> to <input id="g2c-lib-to" type="date" style="' + IN_STYLE + '"></div>' +
      '<div style="margin-top:6px">Name contains <input id="g2c-lib-name" type="text" style="' + IN_STYLE + ';width:170px"></div>' +
      '<div id="g2c-lib-summary" style="margin-top:8px;color:#6fe08a;font-weight:600"></div>' +
      '<div style="margin-top:4px;color:#a39f94">Click the button above to download. <a href="#" id="g2c-lib-cancel" style="color:#a39f94">Cancel</a></div>';
    var box = pickerEl("g2c-btn-library", true);
    setHTML(box, html);
    var inputs = box.querySelectorAll("input");
    for (var j = 0; j < inputs.length; j++) inputs[j].addEventListener(inputs[j].type === "checkbox" ? "change" : "input", updateLibrarySummary);
    box.querySelector("#g2c-lib-cancel").addEventListener("click", function(e) {
      e.preventDefault(); libraryScan = null; removePicker("g2c-btn-library");
      resetFileButton("g2c-btn-library", "folder", "Scan first, then choose");
    });
    var b = document.getElementById("g2c-btn-library");
    b.className = "g2c-export-btn accent";
    setHTML(b.querySelector(".g2c-btn-icon"), ico("folder"));
    updateLibrarySummary();
  }

  async function doLibrary() {
    var id = "g2c-btn-library";
    var btn = document.getElementById(id);
    if (btn && btn.classList.contains("running")) return;
    if (!libraryScan) {
      setButtonState(id, "running", "Scanning Library…");
      try {
        libraryScan = await G2C.scanLibrary(function(files) {
          var sub = document.querySelector("#" + id + " .g2c-btn-sub");
          if (sub) sub.textContent = "Scanning… " + files + " files";
        });
        if (libraryScan.downloadable === 0) {
          setButtonState(id, "done", "No downloadable files in your Library");
          libraryScan = null; return;
        }
        showLibraryPicker();
      } catch (e) {
        addLog("Library scan failed: " + e.message, "error");
        setButtonState(id, "error", e.message);
      }
      return;
    }
    var sel = librarySelection();
    if (sel.length === 0) return;
    removePicker(id);
    setButtonState(id, "running", "Starting download…");
    try {
      var res = await G2C.downloadLibrary({ files: sel }, fileProgress(id));
      setButtonState(id, res.errors > 0 ? "error" : "done", fileResultText(res, "files"));
      notifyDone("Library export complete", fileResultText(res, "files"));
    } catch (e) {
      addLog("Library download failed: " + e.message, "error");
      setButtonState(id, "error", e.message);
    }
    libraryScan = null;
  }

  // ── Generated images ──
  function imageSelection() {
    var from = val("g2c-img-from"), to = val("g2c-img-to"), q = val("g2c-img-name").trim().toLowerCase();
    var newest = parseInt(val("g2c-img-newest"), 10);
    var list = imageScan.images.filter(function(im) {
      if (!inRange(im.created, from, to)) return false;
      if (q && ((im.title || "") + " " + (im.prompt || "")).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    if (newest > 0 && list.length > newest) {
      list = list.slice().sort(function(a, b) { return (G2C.toDate(b.created) || 0) - (G2C.toDate(a.created) || 0); }).slice(0, newest);
    }
    return list;
  }

  function updateImageSummary() {
    var sel = imageSelection();
    var txt = sel.length + " of " + imageScan.images.length + " images";
    var el = document.getElementById("g2c-img-summary");
    if (el) el.textContent = "Selected: " + txt;
    var sub = document.querySelector("#g2c-btn-images .g2c-btn-sub");
    if (sub) sub.textContent = sel.length ? "Download " + txt : "Nothing selected";
  }

  function showImagePicker() {
    var box = pickerEl("g2c-btn-images", true);
    setHTML(box, '<div class="g2c-filter-label">Choose what to download</div>' +
      '<div>Only the newest <input id="g2c-img-newest" type="number" min="0" step="1" style="' + IN_STYLE + ';width:64px"> images</div>' +
      '<div style="margin-top:6px">Made from <input id="g2c-img-from" type="date" style="' + IN_STYLE + '"> to <input id="g2c-img-to" type="date" style="' + IN_STYLE + '"></div>' +
      '<div style="margin-top:6px">Title or prompt contains <input id="g2c-img-name" type="text" style="' + IN_STYLE + ';width:130px"></div>' +
      '<div id="g2c-img-summary" style="margin-top:8px;color:#6fe08a;font-weight:600"></div>' +
      '<div style="margin-top:4px;color:#a39f94">Images are typically 1–3 MB each. Click the button above to download. <a href="#" id="g2c-img-cancel" style="color:#a39f94">Cancel</a></div>');
    var inputs = box.querySelectorAll("input");
    for (var j = 0; j < inputs.length; j++) inputs[j].addEventListener("input", updateImageSummary);
    box.querySelector("#g2c-img-cancel").addEventListener("click", function(e) {
      e.preventDefault(); imageScan = null; removePicker("g2c-btn-images");
      resetFileButton("g2c-btn-images", "image", "Scan first, then choose");
    });
    var b = document.getElementById("g2c-btn-images");
    b.className = "g2c-export-btn accent";
    setHTML(b.querySelector(".g2c-btn-icon"), ico("image"));
    updateImageSummary();
  }

  async function doImages() {
    var id = "g2c-btn-images";
    var btn = document.getElementById(id);
    if (btn && btn.classList.contains("running")) return;
    if (!imageScan) {
      setButtonState(id, "running", "Scanning images…");
      try {
        imageScan = await G2C.scanImages(function(n) {
          var sub = document.querySelector("#" + id + " .g2c-btn-sub");
          if (sub) sub.textContent = "Scanning… " + n + " images";
        });
        if (imageScan.images.length === 0) {
          setButtonState(id, "done", "No generated images found");
          imageScan = null; return;
        }
        showImagePicker();
      } catch (e) {
        addLog("Image scan failed: " + e.message, "error");
        setButtonState(id, "error", e.message);
      }
      return;
    }
    var sel = imageSelection();
    if (sel.length === 0) return;
    removePicker(id);
    setButtonState(id, "running", "Starting download…");
    try {
      var res = await G2C.downloadImages({ images: sel }, fileProgress(id));
      setButtonState(id, res.errors > 0 ? "error" : "done", fileResultText(res, "images"));
      notifyDone("Image export complete", fileResultText(res, "images"));
    } catch (e) {
      addLog("Image download failed: " + e.message, "error");
      setButtonState(id, "error", e.message);
    }
    imageScan = null;
  }

  function notifyDone(title, message) {
    if (!settings.notifyComplete) return;
    try { browser.runtime.sendMessage({ type: "notify", title: title, message: message }); } catch (e) {}
  }

  // ── Area Visibility ──
  function showArea(name) {
    ["scan", "filter", "download", "complete"].forEach(function(a) {
      var el = document.getElementById("g2c-" + a + "-area");
      if (el) el.style.display = a === name ? "block" : "none";
    });
  }

  // ── Logging ──
  function addLog(msg, type) {
    var log = document.getElementById("g2c-log");
    if (!log) return;
    var entry = document.createElement("div");
    entry.className = "g2c-log-entry" + (type ? " " + type : "");
    entry.textContent = msg;
    log.appendChild(entry);
    log.scrollTop = log.scrollHeight;
  }

  // ── Draggable ──
  function makeDraggable(panel) {
    var dragging = false, ox = 0, oy = 0;
    panel.querySelector(".g2c-header").addEventListener("mousedown", function(e) {
      if (e.target.classList.contains("g2c-close")) return;
      dragging = true;
      var r = panel.getBoundingClientRect();
      ox = e.clientX - r.left; oy = e.clientY - r.top;
      panel.style.transition = "none"; e.preventDefault();
    });
    document.addEventListener("mousemove", function(e) {
      if (!dragging) return;
      panel.style.right = "auto"; panel.style.transform = "none";
      panel.style.left = (e.clientX - ox) + "px"; panel.style.top = (e.clientY - oy) + "px";
    });
    document.addEventListener("mouseup", function() { dragging = false; panel.style.transition = ""; });
  }
})();

  browser.runtime._open();
  return "GPT2Claude Migration Kit v3.0.5: panel opened.";
})();
