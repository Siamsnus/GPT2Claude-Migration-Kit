import json,re
import os
EXT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','extension','')
engine=open(EXT+'content/engine.js',encoding='utf-8').read()
panel=open(EXT+'content/panel.js',encoding='utf-8').read()
css=open(EXT+'content/panel.css',encoding='utf-8').read()
ver=re.search(r'var VERSION = "([^"]+)"',engine).group(1)
shim=r'''
  if (document.getElementById("g2c-panel")) { return "GPT2Claude: the panel is already open."; }
  if (!/(^|\.)chatgpt\.com$|(^|\.)chat\.openai\.com$/.test(location.hostname)) {
    alert("GPT2Claude: open chatgpt.com, log in, and paste the script there.");
    return "GPT2Claude: not on chatgpt.com.";
  }
  if (!document.getElementById("g2c-style")) {
    var st = document.createElement("style"); st.id = "g2c-style"; st.textContent = __CSS__;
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
'''.replace('__CSS__',json.dumps(css))
out=('// GPT2Claude Migration Kit v%s, console version. https://gpt2claude.com\n'
     '// Paste into the browser console on chatgpt.com while logged in. Same code as the Firefox extension.\n'
     '// Runs only in this tab, talks only to chatgpt.com, sends nothing anywhere. MIT License.\n'
     '(function() {\n'%ver + shim + '\n' + engine + '\n' + panel + '\n  browser.runtime._open();\n  return "GPT2Claude Migration Kit v%s: panel opened.";\n})();\n'%ver)
open(os.path.join(EXT,'..','gpt2claude-console.js'),'w',encoding='utf-8').write(out)
print(len(out))
