// GPT2Claude Migration Kit v3.0.1, console version. https://gpt2claude.com
// Paste into the browser console on chatgpt.com while logged in. Same code as the Firefox extension.
// Runs only in this tab, talks only to chatgpt.com, sends nothing anywhere. MIT License.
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
    function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
    var DEFAULTS = { autoIncrement: true, includeArchived: true, includeShared: true, includeBranches: true, includeThinking: true, includeAccountDetails: false, notifyComplete: false };
    function handle(m) {
      var d = load();
      if (m.type === "getHistory") return d.exportHistory || [];
      if (m.type === "getPreviousIds") return d.exportedIds || {};
      if (m.type === "getSettings") return d.settings || DEFAULTS;
      if (m.type === "getLastExport") return (d.exportHistory && d.exportHistory[0]) || null;
      if (m.type === "saveSettings") { d.settings = m.settings; save(); return { success: true }; }
      if (m.type === "clearHistory") { d.exportHistory = []; d.exportedIds = {}; save(); return { success: true }; }
      if (m.type === "saveExport") {
        var h = d.exportHistory || [];
        h.unshift({ date: new Date().toISOString(), conversations: m.count || 0, errors: m.errors || 0, size: m.size || "0 KB", type: m.exportType || "Full export" });
        d.exportHistory = h.slice(0, 20);
        var ids = d.exportedIds || {};
        for (var i = 0; m.successfulIds && i < m.successfulIds.length; i++) ids[m.successfulIds[i]] = true;
        d.exportedIds = ids; save(); return { success: true };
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

// GPT2Claude Migration Kit — Export Engine v3.0.1
// Core export logic — all API interaction happens here
// Fixes: current_node traversal, batch ID matching, shared pagination,
//        rich content handling, successfulIds tracking, truncation recovery
// v2.8:  sidebar project discovery (paged), full branch export, visible warnings,
//        scheduled tasks, Library files and generated images (zip)

var G2C = (function() {
  "use strict";

  var VERSION = "3.0.1";
  var BUILD = "";
  var _curMapping = null, _curPath = null, _inBranch = 0; // mapping of the chat being processed, for fragment checks
  var BATCH_SIZE = 10;
  var token = null;
  var accountInfo = null;
  var logCallback = null;
  var warnings = [];
  var exportOpts = { includeThinking: true };

  function setCallbacks(onLog) {
    logCallback = onLog;
  }

  // ══ Diagnostics recorder ══
  // Records what the tool did so problems can be analysed from a report.
  // It stores endpoint names, status codes, timings, counts and field names.
  // It never stores chat text, titles, project names, file names, links or tokens.
  var PM = "\u2063"; // invisible marker around private text inside log lines
  function priv(v) { return PM + String(v == null ? "" : v).split(PM).join("") + PM; }
  function showText(v) { return String(v).split(PM).join(""); }
  function redactText(v) {
    var parts = String(v).split(PM);
    for (var i = 1; i < parts.length; i += 2) parts[i] = "\u2039" + parts[i].length + " chars\u203a";
    return parts.join("");
  }
  function bump(obj, key, by) { key = String(key); obj[key] = (obj[key] || 0) + (by || 1); }
  function newDiag() {
    return {
      started: new Date().toISOString(), t0: Date.now(), calls: [], calls_dropped: 0, endpoints: {}, log: [], warnings: [],
      content: { nodes: 0, content_types: {}, empty_by_type: {}, part_types: {}, roles: {}, recipients: {}, metadata_keys: {},
                 fallback_structured: 0, fallback_json: 0, fallback_text_field: 0, fallback_json_types: {}, unknown_part_keys: {},
                 content_keys_by_type: {}, part_keys_by_type: {}, placeholder_thinking: 0,
                 attachment_keys: {}, content_reference_types: {}, content_reference_keys: {}, content_reference_item_keys: {},
                 citation_metadata_keys: {}, paragen_keys: {} },
      conversations: { processed: 0, keys: {}, no_mapping: 0, no_current_node: 0, zero_messages: 0, node_buckets: {},
                       with_branches: 0, branches: 0, branch_messages: 0, max_branch_messages: 0 },
      scan: null, download: null, library: null, images: null, file_downloads: [], api_check: null, dom: null
    };
  }
  var diag = newDiag();

  function scrubUrl(u) {
    try {
      var x = new URL(String(u), "https://chatgpt.com");
      var mask = function(v) {
        return String(v).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, "{uuid}")
          .replace(/g-p-[0-9a-f]+/g, "{project}").replace(/g-[A-Za-z0-9]{6,}/g, "{gizmo}")
          .replace(/file[-_][A-Za-z0-9]{8,}/g, "{file}").replace(/user-[A-Za-z0-9]{8,}/g, "{user}");
      };
      var path = mask(x.pathname).split("/").map(function(seg) { return seg.length > 28 && seg.indexOf("{") === -1 ? "{id}" : seg; }).join("/");
      var qs = [];
      x.searchParams.forEach(function(v, k) {
        var mv = mask(v);
        qs.push(k + "=" + (mv.length <= 28 && /^[\w.{}\-]*$/.test(mv) ? mv : "<" + v.length + ">"));
      });
      return (x.hostname === "chatgpt.com" ? "" : x.hostname) + path + (qs.length ? "?" + qs.join("&") : "");
    } catch (e) { return "<url>"; }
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

  function recordCall(rec) {
    if (diag.calls.length < 4000) diag.calls.push(rec); else diag.calls_dropped++;
    var key = rec.m + " " + rec.u.replace(/=[^&]*/g, "");
    var ep = diag.endpoints[key] || (diag.endpoints[key] = { n: 0, status: {}, ms_total: 0, ms_max: 0 });
    ep.n++; bump(ep.status, rec.s); ep.ms_total += rec.ms || 0; if ((rec.ms || 0) > ep.ms_max) ep.ms_max = rec.ms;
  }

  // Every request the engine makes goes through here.
  var HEAVY = /\/conversations\/batch|\/backend-api\/conversation\/|\/backend-api\/share\//;
  // File contents (Library files, images) are the user's own data: record status and type, never look inside.
  function isFileContent(u) {
    try {
      var x = new URL(String(u), "https://chatgpt.com");
      if (!/(^|\.)chatgpt\.com$/.test(x.hostname)) return true;
      if (/\/estuary\//.test(x.pathname) || /\/content$/.test(x.pathname)) return true;
      return !(x.pathname.indexOf("/backend-api/") === 0 || x.pathname.indexOf("/api/") === 0);
    } catch (e) { return true; }
  }
  async function fetch(url, init) {
    var t0 = Date.now();
    var rec = { t: t0 - diag.t0, m: (init && init.method) || "GET", u: scrubUrl(url) };
    try {
      var resp = await globalThis.fetch(url, init);
      rec.s = resp.status; rec.ms = Date.now() - t0;
      recordCall(rec);
      try {
        var ct = (resp.headers && resp.headers.get && resp.headers.get("content-type")) || "";
        var len = resp.headers && resp.headers.get && resp.headers.get("content-length");
        if (len) rec.bytes = Number(len);
        if (ct.indexOf("json") > -1 && resp.clone && !HEAVY.test(String(url)) && !isFileContent(url)) {
          resp.clone().json().then(function(j) {
            rec.shape = shapeOf(j);
            if (resp.status !== 200 && j && j.detail) rec.err = JSON.stringify(j.detail).substring(0, 240);
          }).catch(function() {});
        } else if (ct) { rec.type = ct.split(";")[0]; }
      } catch (e) {}
      return resp;
    } catch (e) {
      rec.s = 0; rec.ms = Date.now() - t0; rec.err = String(e && e.message).substring(0, 240);
      recordCall(rec);
      throw e;
    }
  }

  function log(msg, type) {
    if (diag.log.length < 5000) diag.log.push({ t: Date.now() - diag.t0, type: type || "", m: redactText(msg) });
    if (logCallback) logCallback(showText(msg), type);
  }

  // A warning is something the user must see: data may be missing.
  function warn(msg) {
    warnings.push(showText(msg));
    diag.warnings.push(redactText(msg));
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
    log("Authenticated OK");
    await detectAccount();
    return token;
  }

  async function detectAccount() {
    try {
      var resp = await fetch("https://chatgpt.com/backend-api/accounts/check/v4-2023-04-27", {
        credentials: "include", headers: { Authorization: "Bearer " + token }
      });
      if (resp.status !== 200) return null;
      var data = await resp.json();
      var accounts = data.accounts || {};
      var keys = Object.keys(accounts).filter(function(k) { return k !== "default"; });
      if (keys.length === 0) return null;
      var acct = accounts[keys[0]].account || {};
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
    log("Downloaded: " + filename, "success");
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

  // ── Scan Conversations ──
  async function scanConversations(onCount, scanSettings) {
    clearWarnings();
    await authenticate();
    var conversations = [];
    var offset = 0;
    var modelCounts = {};
    log("Scanning conversation list...");

    // Main conversation list. ChatGPT sometimes returns a page with fewer than 100 items in the
    // middle of the list, so a short page is not the end. Only an empty page is.
    var seenIds = {}, dupes = 0, shortPages = 0, pages = 0;
    while (pages < 2000) {
      var resp = await fetch("https://chatgpt.com/backend-api/conversations?offset=" + offset + "&limit=100&order=updated", {
        credentials: "include", headers: headers()
      });
      if (resp.status !== 200) throw new Error("Could not get conversations (HTTP " + resp.status + ")");
      var items = (await resp.json()).items || [];
      pages++;
      log("Batch: " + items.length + " conversations (offset " + offset + ")");
      if (offset === 0 && items.length > 0) {
        log("API fields: " + Object.keys(items[0]).join(", "));
      }
      if (items.length === 0) break;
      for (var i = 0; i < items.length; i++) {
        if (!items[i] || !items[i].id) continue;
        if (seenIds[items[i].id]) { dupes++; continue; }
        seenIds[items[i].id] = true;
        conversations.push(items[i]);
        var model = getModel(items[i]);
        modelCounts[model] = (modelCounts[model] || 0) + 1;
      }
      if (onCount) onCount(conversations.length, modelCounts);
      if (items.length < 100) { shortPages++; log("Short page (" + items.length + " items) at offset " + offset + ", checking for more…"); }
      offset += items.length;
      await delay(500);
    }
    if (dupes > 0) log("Skipped " + dupes + " repeated list entries");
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
          if (!sbCursor || sbSeen[sbCursor]) break;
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
        projects: [], list_item_keys: conversations[0] ? Object.keys(conversations[0]) : []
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
        var existingIds = {};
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
          var projPages = 0;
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
            var pcItems = pcData.items || [];
            projTotal += pcItems.length;
            for (var pci = 0; pci < pcItems.length; pci++) {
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
        var sharedAll = [];
        var sharedOffset = 0;
        var sharedPage = 0;
        var sharedSeen = {};
        while (sharedPage < 50) {
          var shResp = await fetch("https://chatgpt.com/backend-api/shared_conversations?order=updated&limit=100&offset=" + sharedOffset, {
            credentials: "include", headers: headers()
          });
          if (shResp.status !== 200) break;
          var shItems = (await shResp.json()).items || [];
          if (shItems.length === 0) break;
          var dupes = 0;
          for (var shi = 0; shi < shItems.length; shi++) {
            if (sharedSeen[shItems[shi].id]) { dupes++; }
            else { sharedSeen[shItems[shi].id] = true; sharedAll.push(shItems[shi]); }
          }
          if (dupes === shItems.length) break; // this endpoint ignores paging and returned the same list again
          log("Shared: " + sharedAll.length + " fetched (page " + (sharedPage + 1) + ")");
          if (shItems.length < 100) break;
          if (dupes > shItems.length * 0.5) break;
          sharedOffset += shItems.length;
          sharedPage++;
          await delay(500);
        }
        if (sharedAll.length > 0) {
          var mainIds = {};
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
      } catch (e) { log("Shared check: " + e.message); }
    }

    // ── Archived Conversations ──
    if (!scanSettings || scanSettings.includeArchived !== false) {
      try {
        log("Checking archived conversations...");
        var archived = [];
        var archOffset = 0;
        while (true) {
          var archResp = await fetch("https://chatgpt.com/backend-api/conversations?is_archived=true&limit=100&offset=" + archOffset, {
            credentials: "include", headers: headers()
          });
          if (archResp.status !== 200) break;
          var archItems = (await archResp.json()).items || [];
          if (archItems.length === 0) break;
          for (var ai = 0; ai < archItems.length; ai++) { archItems[ai]._archived = true; archived.push(archItems[ai]); }
          if (archItems.length < 100) break;
          archOffset += archItems.length;
          await delay(500);
        }
        if (archived.length > 0) {
          var archIds = {};
          for (var ae = 0; ae < conversations.length; ae++) archIds[conversations[ae].id] = ae;
          var archNew = 0;
          for (var ar = 0; ar < archived.length; ar++) {
            if (archIds[archived[ar].id] !== undefined) {
              conversations[archIds[archived[ar].id]]._archived = true;
            } else { conversations.push(archived[ar]); archNew++; }
          }
          log("Archived: " + archived.length + " found (" + archNew + " new)");
        } else { log("No archived conversations"); }
      } catch (e) { log("Archived check: " + e.message); }
    }

    if (onCount) onCount(conversations.length, modelCounts);
    try {
      var ds = diag.scan || (diag.scan = { main_list: conversations.length, discovery: null, projects: [] });
      ds.short_pages = shortPages; ds.repeated_entries = dupes;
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

  // ── Fetch Individual Conversation ──
  async function fetchOne(id) {
    return await fetch("https://chatgpt.com/backend-api/conversation/" + id, {
      credentials: "include", headers: headers()
    });
  }

  async function fetchShared(shareId) {
    return await fetch("https://chatgpt.com/backend-api/share/" + shareId, {
      credentials: "include", headers: headers()
    });
  }

  // ── Download Conversations (fix #1,#3,#8: ID matching, successfulIds, error reporting) ──
  async function downloadConversations(conversations, skipIds, onProgress, opts) {
    await authenticate();
    var pOpts = { includeBranches: !opts || opts.includeBranches !== false };
    exportOpts.includeThinking = !opts || opts.includeThinking !== false;
    var metaMap = {};
    for (var i = 0; i < conversations.length; i++) metaMap[conversations[i].id] = conversations[i];

    var regular = [];
    var shared = [];
    for (var j = 0; j < conversations.length; j++) {
      if (skipIds && skipIds[conversations[j].id]) continue;
      if (conversations[j]._shared) shared.push(conversations[j]);
      else regular.push(conversations[j]);
    }

    var output = {
      export_date: new Date().toISOString(),
      tool: "GPT2Claude Migration Kit v" + VERSION,
      format_version: 8,
      options: { include_branches: pOpts.includeBranches, include_thinking: exportOpts.includeThinking },
      warnings: [],
      account: accountInfo || null,
      total_conversations: regular.length + shared.length,
      conversations: []
    };
    var success = 0, errors = 0;
    var successfulIds = [];
    var failed = [];
    var total = regular.length + shared.length;
    var startTime = Date.now();

    function pushSuccess(conv) {
      output.conversations.push(conv);
      if (conv && conv.id) successfulIds.push(conv.id);
      success++;
    }

    function pushError(id, title, reason) {
      errors++;
      failed.push({ id: id, title: title, reason: reason });
      output.conversations.push({ id: id, title: title, error: reason });
    }

    // ── Batch download (fix #3: match by ID, retry missing) ──
    if (regular.length > 0) {
      log("Using batch download (10 at a time)…");
      var batchFails = 0;
      var useBatch = true;

      for (var bi = 0; bi < regular.length && useBatch; bi += BATCH_SIZE) {
        var batch = regular.slice(bi, bi + BATCH_SIZE);
        var batchIds = batch.map(function(c) { return c.id; });

        try {
          var batchResp = await fetch("https://chatgpt.com/backend-api/conversations/batch", {
            method: "POST", credentials: "include",
            headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
            body: JSON.stringify({ conversation_ids: batchIds })
          });

          if (batchResp.status === 429) {
            log("Rate limited, waiting 30s…", "error");
            await delay(30000);
            bi -= BATCH_SIZE; continue;
          }

          if (batchResp.status === 200) {
            batchFails = 0;
            var batchData = await batchResp.json();
            var results = Array.isArray(batchData) ? batchData : Object.values(batchData);

            // Build result map keyed by conversation ID (fix #3)
            var resultMap = {};
            for (var r = 0; r < results.length; r++) {
              var rid = results[r].conversation_id || results[r].id;
              if (rid) resultMap[rid] = results[r];
            }

            // Process each requested ID
            for (var bi2 = 0; bi2 < batch.length; bi2++) {
              var reqId = batch[bi2].id;
              var detail = resultMap[reqId];
              if (detail) {
                try {
                  pushSuccess(processConversation(detail, metaMap[reqId] || batch[bi2], pOpts));
                } catch (e) {
                  pushError(reqId, batch[bi2].title || "Unknown", e.message);
                }
              } else {
                // Missing from batch — fetch individually (fix #3)
                log("Missing from batch: " + priv(batch[bi2].title || reqId) + ", fetching individually…");
                try {
                  var indResp = await fetchOne(reqId);
                  if (indResp.status === 200) {
                    pushSuccess(processConversation(await indResp.json(), batch[bi2], pOpts));
                  } else {
                    pushError(reqId, batch[bi2].title || "Unknown", "HTTP " + indResp.status);
                  }
                } catch (e2) {
                  pushError(reqId, batch[bi2].title || "Unknown", e2.message);
                }
                await delay(500);
              }
            }
          } else if (batchResp.status === 422 || batchResp.status === 405 || batchResp.status === 404) {
            log("Batch endpoint unavailable (HTTP " + batchResp.status + "), switching to individual…", "error");
            useBatch = false;
            bi -= BATCH_SIZE; continue;
          } else {
            batchFails++;
            if (batchFails >= 3) {
              log("Too many batch failures, switching to individual mode", "error");
              useBatch = false;
              bi -= BATCH_SIZE; continue;
            }
            log("Batch error (HTTP " + batchResp.status + "), retrying…", "error");
            await delay(3000);
            bi -= BATCH_SIZE; continue;
          }
        } catch (e) {
          batchFails++;
          if (batchFails >= 3) { useBatch = false; bi -= BATCH_SIZE; continue; }
          log("Batch exception: " + e.message, "error");
          await delay(3000);
          bi -= BATCH_SIZE; continue;
        }

        var done = success + errors;
        if (onProgress) onProgress(done, total, batch[batch.length - 1].title || "Untitled", startTime);
        await delay(500);
      }

      // Individual fallback for remaining conversations
      if (!useBatch) {
        log("Downloading individually…");
        var startIdx = success + errors;
        for (var ii = startIdx; ii < regular.length; ii++) {
          var conv = regular[ii];
          try {
            var iResp = await fetchOne(conv.id);
            if (iResp.status === 429) {
              log("Rate limited, waiting 30s…", "error");
              await delay(30000); ii--; continue;
            }
            if (iResp.status === 200) {
              pushSuccess(processConversation(await iResp.json(), conv, pOpts));
            } else {
              pushError(conv.id, conv.title || "Unknown", "HTTP " + iResp.status);
            }
          } catch (e) {
            pushError(conv.id, conv.title || "Unknown", e.message);
          }
          if (onProgress) onProgress(success + errors, total, conv.title || "Untitled", startTime);
          await delay(1000);
        }
      }
    }

    // ── Truncation Recovery ──
    var truncationCandidates = [];
    for (var ti = 0; ti < output.conversations.length; ti++) {
      var tc = output.conversations[ti];
      if (tc.error || !tc._mapping_node_count) continue;
      var age = 0;
      if (tc.create_time && tc.update_time) age = (tc.update_time - tc.create_time) / 86400;
      if ((tc.message_count === 0 && tc._mapping_node_count > 0) ||
          (age > 30 && tc._mapping_node_count < 40) ||
          (age > 7 && tc._mapping_node_count < 20) ||
          (age > 1 && tc.message_count < 4)) {
        truncationCandidates.push({ index: ti, conv: tc });
      }
    }
    if (truncationCandidates.length > 0) {
      log("Truncation check: " + truncationCandidates.length + " candidate(s), re-fetching…");
      var recovered = 0;
      for (var tri = 0; tri < truncationCandidates.length; tri++) {
        var tc2 = truncationCandidates[tri];
        try {
          var trResp = await fetchOne(tc2.conv.id);
          if (trResp.status === 429) { await delay(30000); tri--; continue; }
          if (trResp.status !== 200) continue;
          var trDetail = await trResp.json();
          var trNodes = trDetail.mapping ? Object.keys(trDetail.mapping).length : 0;
          if (trNodes > tc2.conv._mapping_node_count) {
            var fixed = processConversation(trDetail, metaMap[tc2.conv.id] || null, pOpts);
            fixed.project = tc2.conv.project;
            fixed.project_id = tc2.conv.project_id;
            fixed.archived = tc2.conv.archived;
            fixed._truncation_recovered = true;
            output.conversations[tc2.index] = fixed;
            recovered++;
            log("Recovered: " + priv(tc2.conv.title) + " (" + tc2.conv.message_count + " → " + fixed.message_count + " messages)");
          }
        } catch (e) { log("Re-fetch failed: " + priv(tc2.conv.title), "error"); }
        await delay(500);
      }
      log(recovered > 0 ? "Truncation recovery: " + recovered + " recovered" : "Truncation check: all verified OK");
    }

    // ── Download Shared Conversations ──
    if (shared.length > 0) {
      log("Downloading " + shared.length + " shared conversation(s)…");
      for (var si = 0; si < shared.length; si++) {
        var shareId = shared[si]._share_id;
        try {
          var sResp = await fetchShared(shareId);
          if (sResp.status === 429) { await delay(30000); si--; continue; }
          if (sResp.status === 200) {
            var proc = processConversation(await sResp.json(), shared[si], pOpts);
            proc.shared = true; proc.share_id = shareId;
            pushSuccess(proc);
          } else {
            pushError(shared[si].id, shared[si].title || "Shared", "HTTP " + sResp.status);
          }
        } catch (e) {
          pushError(shared[si].id, shared[si].title || "Shared", e.message);
        }
        if (onProgress) onProgress(success + errors, total, shared[si].title || "Shared", startTime);
        await delay(1000);
      }
    }

    // ── Finalize ──
    var brConvs = 0, brTotal = 0, brMsgs = 0;
    for (var bc = 0; bc < output.conversations.length; bc++) {
      var oc = output.conversations[bc];
      if (oc && oc.branch_count) { brConvs++; brTotal += oc.branch_count; brMsgs += oc.branch_message_count || 0; }
    }
    if (brTotal > 0) {
      log(brConvs + " conversation(s) have regenerated or edited branches: " + brTotal + " branch(es), " + brMsgs + " message(s) — " +
        (pOpts.includeBranches ? "included" : "NOT included (turned off in Settings)"));
    }
    if (errors > 0) warn(errors + " conversation(s) could not be downloaded. They are listed in the export with an \"error\" field.");
    output.branch_summary = { conversations_with_branches: brConvs, branches: brTotal, branch_messages: brMsgs, included: pOpts.includeBranches };
    output.warnings = getWarnings();
    var json = JSON.stringify(output, null, 2);
    try {
      var reasons = {};
      for (var fr = 0; fr < failed.length; fr++) bump(reasons, String(failed[fr].reason).substring(0, 60));
      diag.download = { requested: total, regular: regular.length, shared: shared.length, success: success, errors: errors, error_reasons: reasons,
        skipped_incremental: skipIds ? conversations.length - total : 0, used_batch_to_end: typeof useBatch === "undefined" ? null : useBatch,
        truncation_candidates: truncationCandidates.length, truncation_recovered: typeof recovered === "number" ? recovered : 0,
        branch_summary: output.branch_summary, json_bytes: json.length, seconds: Math.round((Date.now() - startTime) / 1000) };
    } catch (e) {}
    var sizeBytes = json.length;
    var sizeStr = sizeBytes < 1048576 ? (sizeBytes / 1024).toFixed(0) + " KB" : (sizeBytes / 1024 / 1024).toFixed(1) + " MB";
    downloadFile(json, "chatgpt_all_conversations.json", "application/json");

    var elapsed = Math.round((Date.now() - startTime) / 1000);
    var elapsedStr = elapsed < 60 ? elapsed + "s" : Math.round(elapsed / 60) + "m " + (elapsed % 60) + "s";
    log("DONE! " + success + " conversations, " + errors + " errors, ~" + sizeStr, "success");

    // Save to extension — only successful IDs (fix #1)
    try {
      var exportType = (skipIds && Object.keys(skipIds).length > 0) ? "Incremental" : "Full export";
      browser.runtime.sendMessage({
        type: "saveExport",
        count: success,
        errors: errors,
        size: sizeStr,
        exportType: exportType,
        successfulIds: successfulIds
      });
    } catch (e) {}

    return {
      success: success,
      errors: errors,
      failed: failed,
      size: sizeStr,
      elapsed: elapsedStr,
      branches: output.branch_summary,
      warnings: output.warnings,
      output: output
    };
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
        plan: accountInfo ? accountInfo.plan_type : null,
        note: readFailed ? "Custom instructions could not be read." : (filled.length ? "Custom instructions found." : "No custom instructions set.")
      },
      data: { custom_instructions: ci, scheduled_tasks_active: active, scheduled_tasks_paused: paused }
    };
    downloadFile(JSON.stringify(result, null, 2), "chatgpt_instructions.json", "application/json");
    log(result.summary.note + " " + nTasks + " scheduled task(s).", "success");

    if (withDetails) {
      var det = { export_date: result.export_date, tool: result.tool,
        note: "ChatGPT's own account, feature and model details. Rarely useful outside ChatGPT. Email and user id removed.", data: {} };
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
    diag.dom = domSnapshot();
    log("API check done: " + results.length + " checks, " + changed + " changed since 30 Dec 2026", changed ? "error" : "success");
    return diag.api_check;
  }

  // Structure of the page only: counts, link patterns and test ids. No text.
  function domSnapshot() {
    var snap = { taken: new Date().toISOString() };
    try {
      var d = document;
      var count = function(sel) { try { return d.querySelectorAll(sel).length; } catch (e) { return -1; } };
      snap.path = scrubUrl(location.href);
      snap.viewport = [window.innerWidth, window.innerHeight];
      snap.lang = d.documentElement && d.documentElement.lang;
      snap.selectors = {
        'a[href*="/g/g-p-"]': count('a[href*="/g/g-p-"]'), 'a[href*="/project/"]': count('a[href*="/project/"]'),
        'nav a[href*="g-p-"]': count('nav a[href*="g-p-"]'), 'nav': count("nav"), 'nav a': count("nav a"), 'aside': count("aside"),
        'a[href^="/c/"]': count('a[href^="/c/"]'), '[role="dialog"]': count('[role="dialog"]'), '[role="menu"]': count('[role="menu"]'),
        'button[aria-expanded="false"]': count('button[aria-expanded="false"]'), 'button[aria-expanded="true"]': count('button[aria-expanded="true"]'),
        '#__NEXT_DATA__': count("#__NEXT_DATA__"), 'script': count("script"), '#g2c-panel': count("#g2c-panel")
      };
      snap.link_patterns = {};
      var links = d.querySelectorAll("a[href]");
      for (var i = 0; i < links.length && i < 3000; i++) {
        var h = links[i].getAttribute("href") || "";
        if (h.charAt(0) !== "/") { bump(snap.link_patterns, "(external)"); continue; }
        bump(snap.link_patterns, scrubUrl(h).replace(/=[^&]*/g, ""));
      }
      snap.testids = {};
      var t = d.querySelectorAll("[data-testid]");
      for (var j = 0; j < t.length && j < 5000; j++) {
        bump(snap.testids, String(t[j].getAttribute("data-testid")).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/gi, "{uuid}").replace(/\d+/g, "#").substring(0, 60));
      }
      var top = Object.keys(snap.testids).sort(function(a, b) { return snap.testids[b] - snap.testids[a]; }).slice(0, 120), keep = {};
      for (var k = 0; k < top.length; k++) keep[top[k]] = snap.testids[top[k]];
      snap.testids = keep;
      snap.globals = {
        __NEXT_DATA__: !!d.getElementById("__NEXT_DATA__"),
        react_router_context: typeof window.wrappedJSObject !== "undefined" ? !!(window.wrappedJSObject.__reactRouterContext) : null,
        remix_context: typeof window.wrappedJSObject !== "undefined" ? !!(window.wrappedJSObject.__remixContext) : null
      };
    } catch (e) { snap.error = e.message; }
    return snap;
  }

  function buildDiagnosticReport(extra) {
    var eps = {};
    for (var k in diag.endpoints) {
      var e = diag.endpoints[k];
      eps[k] = { n: e.n, status: e.status, avg_ms: e.n ? Math.round(e.ms_total / e.n) : 0, max_ms: e.ms_max };
    }
    var nav = (typeof navigator !== "undefined") ? navigator : {};
    return {
      report: "GPT2Claude diagnostic report", report_version: 1, tool_version: VERSION, build: BUILD, generated: new Date().toISOString(),
      privacy: "Contains endpoint names, status codes, timings, counts and field names. Chat text, titles, project names, file names, links and tokens are not included. Ids are replaced by placeholders.",
      session_started: diag.started, session_seconds: Math.round((Date.now() - diag.t0) / 1000),
      environment: { user_agent: nav.userAgent || null, language: nav.language || null, plan_type: accountInfo ? accountInfo.plan_type : null,
        structure: accountInfo ? accountInfo.structure : null, workspace_type: accountInfo ? accountInfo.workspace_type : null,
        feature_count: accountInfo && accountInfo.features ? accountInfo.features.length : null },
      settings: extra || null,
      warnings: diag.warnings, api_check: diag.api_check, page: diag.dom || domSnapshot(),
      scan: diag.scan, download: diag.download, conversations: diag.conversations, content: diag.content,
      library: diag.library, images: diag.images, file_downloads: diag.file_downloads,
      endpoints: eps, calls_recorded: diag.calls.length, calls_dropped: diag.calls_dropped, calls: diag.calls, log: diag.log
    };
  }

  function downloadDiagnosticReport(extra) {
    var rep = buildDiagnosticReport(extra);
    downloadFile(JSON.stringify(rep, null, 1), "gpt2claude_diagnostics.json", "application/json");
    return rep;
  }

  function getDiagSummary() {
    var bad = 0;
    for (var i = 0; i < diag.calls.length; i++) if (diag.calls[i].s !== 200 && diag.calls[i].s !== 206) bad++;
    return { calls: diag.calls.length + diag.calls_dropped, not_ok: bad, warnings: diag.warnings.length, log_lines: diag.log.length,
      api_check: diag.api_check ? { checks: diag.api_check.checks, changed: diag.api_check.changed } : null };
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

// GPT2Claude Migration Kit — Panel UI Controller v3.0.1
// Fixes: wired settings, error display, notifications, model filter
// v2.8: branch toggle, visible warnings, Library and generated-image export

(function() {
  "use strict";

  var panelOpen = false;
  var scannedConversations = null;
  var modelCounts = {};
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
        '<button class="g2c-export-btn accent" id="g2c-btn-all"><div class="g2c-btn-icon">' + ico("download") + '</div><div class="g2c-btn-text"><span>Export everything</span><div class="g2c-btn-sub">Memories, instructions and conversations</div></div></button>' +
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
      '<span class="g2c-footer-text">All data stays in your browser</span>' +
      '<div class="g2c-footer-links">' +
        '<a href="' + browser.runtime.getURL("help/help.html") + '" target="_blank" rel="noopener noreferrer">Help</a>' +
        '<a href="https://github.com/siamsnus/GPT2Claude-Migration-Kit" target="_blank" rel="noopener noreferrer">GitHub</a>' +
      '</div>' +
    '</div>';
  }

  // ── Event Wiring ──
  function wireEvents(panel) {
    panel.querySelector("#g2c-close").addEventListener("click", function() {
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
      '<button class="g2c-export-btn" id="g2c-btn-rawchat"><div class="g2c-btn-icon">' + ico("file") + '</div><div class="g2c-btn-text"><span>Save the open chat, raw</span><div class="g2c-btn-sub">One chat exactly as ChatGPT stores it. For reporting a chat that exports wrongly</div></div></button>' +
      '<button class="g2c-export-btn accent" id="g2c-btn-diagreport"><div class="g2c-btn-icon">' + ico("file") + '</div><div class="g2c-btn-text"><span>Download diagnostic report</span><div class="g2c-btn-sub">Everything recorded so far, as one JSON file</div></div></button>' +
      '<div style="font-size:11px;color:#a39f94;line-height:1.6;margin-top:10px">' +
        '<b style="color:#d8d4c8">In the report:</b> endpoint names, status codes, timings, counts, field names, page structure.<br>' +
        '<b style="color:#d8d4c8">Never in the report:</b> chat text, titles, project names, file names, links, tokens. Ids are replaced by placeholders.<br>' +
        'Nothing is sent anywhere. The file is saved to your computer and you choose whether to share it.' +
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
      try {
        G2C.downloadDiagnosticReport(settings);
        setButtonState("g2c-btn-diagreport", "done", "Saved as gpt2claude_diagnostics.json");
      } catch (e) { addLog("Report failed: " + e.message, "error"); setButtonState("g2c-btn-diagreport", "error", e.message); }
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
        var isInc = h.type === "Incremental";
        var errText = h.errors > 0 ? " · " + h.errors + " errors" : "";
        html += '<div class="g2c-history-item"><div>' +
          '<div class="g2c-history-date">' + dateStr + '</div>' +
          '<div class="g2c-history-meta">' + (h.conversations || 0).toLocaleString() + ' conversations · ' + esc(h.size || "?") + esc(errText) + '</div>' +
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
        buildToggle("autoIncrement", "Auto-increment (skip previous exports)", settings.autoIncrement) +
        buildToggle("includeArchived", "Include archived conversations", settings.includeArchived) +
        buildToggle("includeShared", "Include shared conversations", settings.includeShared) +
        buildToggle("includeBranches", "Include regenerated replies and edited branches", settings.includeBranches) +
        buildToggle("includeThinking", "Include the model's reasoning summaries", settings.includeThinking) +
        buildToggle("includeAccountDetails", "Also save ChatGPT account and model details (separate file, rarely needed)", settings.includeAccountDetails) +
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

      setButtonState("g2c-btn-convos", "done", scannedConversations.length + " conversations found");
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
        '<span style="font-size:12px;color:#a39f94"> conversations scanned</span>' +
      '</div>' +
      warningsHtml(G2C.getWarnings()) +
      '<div class="g2c-filter-section"><div class="g2c-filter-label">Search conversations</div>' +
        '<input type="text" class="g2c-filter-input" id="g2c-search" placeholder="Filter by title…">' +
      '</div>' +
      modelHtml +
      '<div class="g2c-filter-summary" id="g2c-filter-summary">' + count + ' conversations selected</div>' +
      '<button class="g2c-export-btn accent" id="g2c-btn-download" style="margin-bottom:0">' +
        '<div class="g2c-btn-icon">' + ico("download") + '</div>' +
        '<div class="g2c-btn-text"><span>Download ' + count + ' conversations</span>' +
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

  function updateFilterCount() {
    var filtered = getFilteredConversations();
    var summary = document.getElementById("g2c-filter-summary");
    if (summary) summary.textContent = filtered.length + " conversations selected";
    var dlBtn = document.getElementById("g2c-btn-download");
    if (dlBtn) {
      var text = dlBtn.querySelector(".g2c-btn-text span");
      if (text) text.textContent = "Download " + filtered.length + " conversations";
      var sub = dlBtn.querySelector(".g2c-btn-sub");
      if (sub) sub.textContent = G2C.estimateTime(filtered.length);
    }
  }

  // ── Download ──
  async function doDownload() {
    var toDownload = getFilteredConversations();
    if (toDownload.length === 0) { alert("No conversations selected."); return; }

    var skipIds = {};
    if (settings.autoIncrement) {
      try { skipIds = await browser.runtime.sendMessage({ type: "getPreviousIds" }); } catch (e) {}
    }
    // Never hand back an empty file: say so when everything selected was exported before.
    var fresh = 0;
    for (var fi = 0; fi < toDownload.length; fi++) if (!skipIds || !skipIds[toDownload[fi].id]) fresh++;
    if (fresh === 0) {
      if (!confirm("All " + toDownload.length + " selected conversations were already exported, so there is nothing new to download.\n\nDownload them again anyway?")) return;
      skipIds = {};
    } else if (fresh < toDownload.length) {
      addLog((toDownload.length - fresh) + " already exported, skipped. Downloading " + fresh + " new. (Turn off Auto-increment in Settings to get all.)");
    }

    showArea("download");
    setHTML(document.getElementById("g2c-download-area"), '<div style="text-align:center;padding:16px 0 8px">' +
        '<span style="font-size:28px;font-weight:700;color:#6fe08a" id="g2c-dl-done">0</span>' +
        '<span style="font-size:14px;color:#a39f94" id="g2c-dl-total"> / ' + toDownload.length + '</span>' +
        '<div class="g2c-dl-title" id="g2c-dl-title">Starting download…</div>' +
      '</div>' +
      '<div style="margin:10px 0"><div class="g2c-progress-bar"><div class="g2c-progress-fill" id="g2c-dl-fill"></div></div>' +
      '<div class="g2c-progress-pct" id="g2c-dl-pct">0%</div></div>' +
      '<div class="g2c-dl-remaining" id="g2c-dl-remaining"></div>' +
      '<div class="g2c-dl-mode">BATCH MODE · 10 AT A TIME</div>');

    try {
      var result = await G2C.downloadConversations(toDownload, skipIds, function(done, total, title, startTime) {
        var pct = Math.round(done / total * 100);
        var el = function(id) { return document.getElementById(id); };
        if (el("g2c-dl-done")) el("g2c-dl-done").textContent = done;
        if (el("g2c-dl-total")) el("g2c-dl-total").textContent = " / " + total;
        if (el("g2c-dl-title")) el("g2c-dl-title").textContent = title;
        if (el("g2c-dl-fill")) el("g2c-dl-fill").style.width = pct + "%";
        if (el("g2c-dl-pct")) el("g2c-dl-pct").textContent = pct + "%";
        if (el("g2c-dl-remaining") && done > 0) {
          var secPerItem = (Date.now() - startTime) / 1000 / done;
          var remaining = Math.round(secPerItem * (total - done));
          el("g2c-dl-remaining").textContent = remaining < 60 ? "~" + remaining + "s remaining" : "~" + Math.round(remaining / 60) + "m remaining";
        }
      }, { includeBranches: settings.includeBranches !== false, includeThinking: settings.includeThinking !== false });

      showComplete(result);

      // Send notification if enabled (fix #6)
      if (settings.notifyComplete) {
        try {
          browser.runtime.sendMessage({
            type: "notify",
            title: "Export Complete!",
            message: result.success + " conversations exported (" + result.size + ")" +
              (result.errors > 0 ? " — " + result.errors + " errors" : "")
          });
        } catch (e) {}
      }
    } catch (e) {
      addLog("Download failed: " + e.message, "error");
    }
  }

  // ── Completion (fix #8: show errors and failed list) ──
  function showComplete(result) {
    showArea("complete");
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
        '<div class="g2c-complete-icon">' + ico(result.errors > 0 || hasWarn ? 'warn' : 'check', 34) + '</div>' +
        '<div class="g2c-complete-title">' + (result.errors > 0 ? 'Export complete, with errors' : hasWarn ? 'Export complete, with warnings' : 'Export complete') + '</div>' +
        '<div class="g2c-complete-sub">' + result.success + ' conversations · ' + esc(result.size) + ' · ' + esc(result.elapsed) + '</div>' +
        branchHtml +
        errorHtml +
        warningsHtml(result.warnings) +
      '</div>' +
      '<div class="g2c-whatsnext">' +
        '<div class="g2c-whatsnext-title">What\'s next?</div>' +
        '<div class="g2c-whatsnext-item"><span class="g2c-next-head">Browse your data</span><br>' +
          '<span style="color:#a39f94">Open the <a href="https://gpt2claude.com/viewer" target="_blank" rel="noopener noreferrer">Conversation Viewer</a> to explore your chats.</span></div>' +
        '<div class="g2c-whatsnext-item"><span class="g2c-next-head">Import to Claude</span> ' +
          '<span class="g2c-tag">RECOMMENDED</span><br>' +
          '<span style="color:#a39f94">Follow the <a href="https://gpt2claude.com/#importing" target="_blank" rel="noopener noreferrer">import guide</a>.</span></div>' +
      '</div>');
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
  return "GPT2Claude Migration Kit v3.0.1: panel opened.";
})();
