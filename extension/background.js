// GPT2Claude Migration Kit — Background Script v3.0.5
// Manages export history, persistent incremental IDs, settings, and notifications

browser.runtime.onMessage.addListener(function(message, sender, sendResponse) {

  // ── UI History (capped at 20 for display) ──
  if (message.type === "getHistory") {
    browser.storage.local.get("exportHistory").then(function(data) {
      sendResponse(data.exportHistory || []);
    });
    return true;
  }

  if (message.type === "saveExport") {
    browser.storage.local.get(["exportHistory", "exportedIds"]).then(function(data) {
      var history = (data.exportHistory || []).slice();
      history.unshift({
        date: new Date().toISOString(),
        conversations: message.count || 0,
        errors: message.errors || 0,
        size: message.size || "0 KB",
        type: message.exportType || "Full export"
      });
      var saved = Object.assign(Object.create(null), data.exportedIds || {});
      (message.revisions || []).forEach(function(row) {
        saved[row.key] = row.revision;
      });
      return browser.storage.local.set({ exportHistory: history.slice(0, 20), exportedIds: saved });
    }).then(function() {
      sendResponse({ success: true });
    }).catch(function() {
      sendResponse({ success: false });
    });
    return true;
  }

  // ── Incremental Skip IDs (persistent, never truncated) ──
  if (message.type === "getPreviousIds") {
    browser.storage.local.get("exportedIds").then(function(data) {
      sendResponse(data.exportedIds || {});
    });
    return true;
  }

  // ── Settings ──
  if (message.type === "getSettings") {
    browser.storage.local.get("settings").then(function(data) {
      sendResponse(data.settings || {
        autoIncrement: true,
        includeArchived: true,
        includeShared: true,
        includeBranches: true,
        includeThinking: true,
        includeAccountDetails: false,
        notifyComplete: true
      });
    });
    return true;
  }

  if (message.type === "saveSettings") {
    browser.storage.local.set({ settings: message.settings }).then(function() {
      sendResponse({ success: true });
    });
    return true;
  }

  // ── Last Export (for popup) ──
  if (message.type === "getLastExport") {
    browser.storage.local.get("exportHistory").then(function(data) {
      var history = (data.exportHistory || []).slice();
      sendResponse(history.length > 0 ? history[0] : null);
    });
    return true;
  }

  // ── Notifications ──
  if (message.type === "notify") {
    browser.notifications.create({
      type: "basic",
      iconUrl: browser.runtime.getURL("icons/icon-128.png"),
      title: message.title || "GPT2Claude",
      message: message.message || "Export complete"
    });
    return false;
  }

  // ── Clear Data ──
  if (message.type === "clearHistory") {
    browser.storage.local.set({ exportHistory: [], exportedIds: {} }).then(function() {
      sendResponse({ success: true });
    });
    return true;
  }
});

// Badge color when on ChatGPT
browser.tabs.onUpdated.addListener(function(tabId, changeInfo, tab) {
  if (changeInfo.status === "complete" && tab.url && tab.url.indexOf("chatgpt.com") > -1) {
    browser.browserAction.setBadgeBackgroundColor({ color: "#ffb224", tabId: tabId });
  }
});
