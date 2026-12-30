// GPT2Claude Migration Kit — Background Script v3.0.0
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
    // 1. Save to UI history (capped at 20, no IDs stored here)
    browser.storage.local.get("exportHistory").then(function(data) {
      var history = data.exportHistory || [];
      history.unshift({
        date: new Date().toISOString(),
        conversations: message.count || 0,
        errors: message.errors || 0,
        size: message.size || "0 KB",
        type: message.exportType || "Full export"
      });
      if (history.length > 20) history = history.slice(0, 20);
      return browser.storage.local.set({ exportHistory: history });
    }).then(function() {
      // 2. Save ONLY successful IDs to persistent incremental store
      if (message.successfulIds && message.successfulIds.length > 0) {
        return browser.storage.local.get("exportedIds").then(function(data) {
          var existing = data.exportedIds || {};
          for (var i = 0; i < message.successfulIds.length; i++) {
            existing[message.successfulIds[i]] = true;
          }
          return browser.storage.local.set({ exportedIds: existing });
        });
      }
    }).then(function() {
      sendResponse({ success: true });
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
      var history = data.exportHistory || [];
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
    browser.browserAction.setBadgeBackgroundColor({ color: "#e0825a", tabId: tabId });
  }
});
