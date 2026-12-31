// GPT2Claude Migration Kit — Panel UI Controller v3.0.4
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
    if (result.incomplete && result.stop.included === 0 && result.stop.reason === "cancelled") {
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
            ? result.stop.included + " of " + result.stop.selected + " chats kept. " + result.stop.missing + " left."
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
          ? '<div class="g2c-complete-sub">' + stop.included + ' of ' + stop.selected + ' chats kept · ' + stop.missing + ' still to download</div>' +
            (stop.unverified ? '<div style="font-size:12px;margin-top:6px;color:#a39f94">' + stop.unverified + ' more ' + (stop.unverified === 1 ? 'chat is' : 'chats are') +
              ' in the file as unchecked ' + (stop.unverified === 1 ? 'copy' : 'copies') + ' and will be downloaded again.</div>' : '') +
            (stop.retryAt && stop.retryAt > Date.now() + 60000 ? '<div style="font-size:12px;margin-top:6px;color:#ffb224">ChatGPT asked to wait until ' + esc(clockTime(stop.retryAt)) + ' before trying again.</div>' : '') +
            '<div style="font-size:12px;margin-top:6px;color:#ffb224">' + esc(stop.text) + '. ' +
              (stop.included > 0
                ? 'What was downloaded is saved as <b>' + esc(result.filename) + '</b> (' + esc(result.size) + '), marked as incomplete.'
                : stop.unverified > 0
                  ? 'The unchecked copies are saved as <b>' + esc(result.filename) + '</b> (' + esc(result.size) + '), marked as incomplete.'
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
