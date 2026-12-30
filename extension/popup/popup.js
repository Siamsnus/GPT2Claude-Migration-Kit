(function() {
  var statusEl = document.getElementById("status");
  var lastExportEl = document.getElementById("last-export");
  var lastCountEl = document.getElementById("last-count");
  var notOnChatgpt = document.getElementById("not-on-chatgpt");
  var mainButtons = [document.getElementById("btn-open-panel"), document.getElementById("btn-quick-memories"), document.getElementById("btn-quick-instructions")];
  browser.tabs.query({ active: true, currentWindow: true }).then(function(tabs) {
    var tab = tabs[0];
    var on = tab && tab.url && (tab.url.indexOf("chatgpt.com") > -1 || tab.url.indexOf("chat.openai.com") > -1);
    if (on) { statusEl.textContent = "CONNECTED"; statusEl.className = "popup-status connected"; }
    else {
      statusEl.textContent = "NOT ON CHATGPT"; statusEl.className = "popup-status disconnected";
      notOnChatgpt.style.display = "block";
      for (var i = 0; i < mainButtons.length; i++) { if (mainButtons[i]) { mainButtons[i].style.opacity = "0.4"; mainButtons[i].style.pointerEvents = "none"; } }
    }
  });
  browser.runtime.sendMessage({ type: "getLastExport" }).then(function(last) {
    if (last) {
      var d = new Date(last.date);
      lastExportEl.textContent = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      lastCountEl.textContent = (last.conversations || 0).toLocaleString();
    }
  });
  document.getElementById("btn-open-panel").addEventListener("click", function() { sendToContent({ action: "openPanel" }); });
  document.getElementById("btn-quick-memories").addEventListener("click", function() { sendToContent({ action: "quickMemories" }); });
  document.getElementById("btn-quick-instructions").addEventListener("click", function() { sendToContent({ action: "quickInstructions" }); });
  document.getElementById("link-help").addEventListener("click", function(e) { e.preventDefault(); browser.tabs.create({ url: browser.runtime.getURL("help/help.html") }); });
  function sendToContent(msg) {
    browser.tabs.query({ active: true, currentWindow: true }).then(function(tabs) {
      if (tabs[0]) browser.tabs.sendMessage(tabs[0].id, msg).then(function() { window.close(); }).catch(function(e) { console.error(e); });
    });
  }
})();
