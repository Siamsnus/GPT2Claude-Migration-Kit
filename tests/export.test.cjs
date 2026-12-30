// Offline tests. The only fetch implementation in the VM is the fixture below.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { webcrypto } = require("node:crypto");
const path = require("node:path");
const read = name => fs.readFileSync(path.join(__dirname, "..", name), "utf8");
const engine = read("extension/content/engine.js");
const bundle = read("gpt2claude-console.js");
const both = [["Firefox", engine], ["console", bundle.slice(bundle.indexOf("var G2C ="), bundle.indexOf("// GPT2Claude Migration Kit — Panel UI"))]];
const item = (id, update_time = 1750000010) => ({ id, update_time, title: "PRIVATE-title" });
function chat(id) {
  const msg = (role, text) => ({ author: {role}, content: {content_type:"text",parts:[text]} });
  return { ...item(id), create_time: 1750000000, current_node:"answer", mapping:{
    root:{parent:null,children:["q"]},
    q:{parent:"root",children:["answer","alt"],message:msg("user","PRIVATE-question")},
    answer:{parent:"q",children:[],message:msg("assistant","First")},
    alt:{parent:"q",children:[],message:msg("assistant","Other")}
  }};
}
function fixture(code, handler, account="PRIVATE-account") {
  const downloads = [], history = [], calls = [];
  const context = {
    URL:class extends URL {
      static createObjectURL(blob) { downloads.push(blob); return "blob:fixture"; }
      static revokeObjectURL() {}
    },
    TextEncoder, Blob, DOMException, crypto:webcrypto, clearTimeout,
    setTimeout: fn => setTimeout(fn, 0),
    location:{href:"https://chatgpt.com/g/g-p-abc-PRIVATE-project?q=PRIVATE-query"},
    browser:{runtime:{sendMessage:async msg => {history.push(msg); return {success:true};}}},
    document:{querySelectorAll:()=>[],createElement:()=>({click(){}}),body:{appendChild(){},removeChild(){}}},
    fetch:async (url, opts) => {
      const u = new URL(url), p = u.pathname;
      calls.push(p);
      if (p === "/api/auth/session") return Response.json({accessToken:"PRIVATE-token"});
      if (p.includes("/accounts/check/")) return Response.json({accounts:{a:{account:{account_id:account}}}});
      const reply = await handler(p, u.searchParams, opts);
      if (reply instanceof Response) return reply;
      return Response.json(reply || {items:[]});
    }
  };
  vm.runInNewContext(code,context);
  return {api:context.G2C,downloads,history,calls};
}
for (const [name,code] of both) {
  test(name+" scans short pages, deduplicates and reports missing entries",async () => {
    const {api}=fixture(code,(p,q)=>{
      const off=Number(q.get("offset"));
      if (p.endsWith("/shared_conversations")) return {items:off===0?[item("d")]:off===1?[item("e")]:[]};
      if (!p.endsWith("/conversations")) return;
      if (q.has("is_archived")) return {items:[item("f")]}; // repeats
      return {total:4,items:off===0?[item("a"),item("b")]:off===2?[item("b"),item("c")]:[]};
    });
    const chats=await api.scanConversations();
    assert.deepEqual(Array.from(chats,c=>c.id),["a","b","c","d","e","f"]);
    assert.match(api.getWarnings().join(" "),/reported 4/);
    assert.match(api.getWarnings().join(" "),/repeated/);
  });
  test(name+" retries empty responses and only records confirmed, readable revisions",async ()=>{
    const {api,history,downloads}=fixture(code,(p,q,o)=>{
      if(p.endsWith("/batch"))return JSON.parse(o.body).conversation_ids.map(id=>id==="a"?chat(id):item(id)).reverse();
      if(p.endsWith("/b"))return chat("b");
      if(p.endsWith("/empty"))return item("empty");
    });
    const selection=[item("a"),item("b"),item("empty")];
    const result=await api.downloadConversations(selection,{a:true});
    assert.equal(result.success,2);
    assert.equal(result.errors,1);
    assert.equal(result.output.conversations[1]._truncation_recovered,true);
    assert.ok(result.output.conversations[2].error);
    assert.ok(result.warnings.length);
    assert.equal(result.branches.branches,2);
    assert.equal(history.length,0);
    assert.equal(downloads.length,1);
    assert.doesNotMatch(await downloads[0].text(),/PRIVATE-account|"account":/);
    result.downloadAgain();
    assert.equal(downloads.length,2);
    assert.equal(history.length,0);
    await Promise.all([result.confirmSaved(),result.confirmSaved()]);
    assert.equal(history.length,1);
    assert.equal(history[0].revisions.length,2);
    const stored=Object.fromEntries(history[0].revisions.map(r=>[r.key,r.revision]));
    assert.equal(api.alreadySaved(item("a"),stored),true);
    assert.equal(api.alreadySaved(item("empty"),stored),false);
    assert.equal(api.alreadySaved(item("a",1750000011),stored),false);
    assert.equal(api.alreadySaved({id:"a"},stored),false);
    assert.equal(api.alreadySaved(item("a"),stored,{includeBranches:false}),false);
    assert.equal(api.alreadySaved(item("a"),stored,{includeThinking:false}),false);
    const other=fixture(code,()=>{},"OTHER-account").api;
    await other.authenticate();
    assert.equal(other.alreadySaved(item("a"),stored),false);
    const changed=await api.downloadConversations([item("a",1750000020),item("b")],stored);
    assert.deepEqual(Array.from(changed.output.conversations,c=>c.id),["a"]);
  });
  test(name+" keeps partial messages on failed verification without marking them saved",async ()=>{
    const {api,history}=fixture(code,p=>p.endsWith("/batch")?[{...chat("a"),create_time:1700000000}]:new Response("",{status:503}));
    const result=await api.downloadConversations([item("a")]);
    assert.equal(result.success,0);
    assert.equal(result.errors,1);
    assert.equal(result.output.conversations[0].messages.length,2);
    assert.equal(await result.confirmSaved(),false);
    assert.equal(history.length,0);
  });
  test(name+" excludes private markers, request details, settings, URLs and error text from reports",async ()=>{
    const {api}=fixture(code,()=>Response.json({detail:"PRIVATE-detail"},{status:400}));
    await assert.rejects(api.exportMemories());
    await api.downloadConversations([item("PRIVATE-id")]);
    const report=api.buildDiagnosticReport({extra:"PRIVATE-setting"});
    assert.doesNotMatch(JSON.stringify(report),/PRIVATE|https:|Bearer|chatgpt\.com/);
    assert.equal(report.endpoints.memories.status[400],1);
    assert.equal(report.download.errors,1);
  });
  test(name+" respects cancellation and stops on persistent rate limits",async ()=>{
    const {api,calls,downloads,history}=fixture(code,()=>new Response("",{status:429}));
    const controller=new AbortController();
    controller.abort();
    await assert.rejects(api.downloadConversations([item("a")],{},null,{signal:controller.signal}),{name:"AbortError"});
    await assert.rejects(api.downloadConversations([item("a")]),{name:"RateLimitError"});
    assert.equal(calls.filter(p=>p.endsWith("/batch")).length,4);
    assert.equal(downloads.length+history.length,0);
  });
  test(name+" supports dates in seconds, milliseconds, ISO and undated memories", async ()=>{
    const {api}=fixture(code,()=>({memories:[
      {content:"First",created_timestamp:1704067200},{content:"Second",created_at:1735689600000},
      {content:"Third",created_at:"2025-04-12T12:00:00Z"},{content:"No date",created_at:"invalid"}
    ]}));
    const data=await api.exportMemories();
    assert.equal(data.dated,3);
    assert.equal(data.oldest,"2024-01-01");
    assert.equal(data.newest,"2025-04-12");
  });
}
test("bundled export engine, panel and styling are current",()=>{
  assert.ok(bundle.includes(engine));
  assert.ok(bundle.includes(read("extension/content/panel.js")));
  const css=bundle.match(/st\.textContent = (".*?");\s*\(document/)[1];
  assert.equal(JSON.parse(css),read("extension/content/panel.css"));
});

test("Firefox background keeps confirmed revisions, reports storage errors and clears history",async()=>{
  const store={};
  let listen,fail=false;
  const browser={
    runtime:{onMessage:{addListener:fn=>listen=fn}},
    storage:{local:{
      get:async keys=>Object.fromEntries([keys].flat().map(key=>[key,store[key]])),
      set:async data=>{ if(fail)throw new Error("quota");Object.assign(store,data); }
    }},
    tabs:{onUpdated:{addListener(){}}}
  };
  vm.runInNewContext(read("extension/background.js"),{browser});
  const send=msg=>new Promise(resolve=>listen(msg,{},resolve));
  const record={type:"saveExport",count:1,size:"1 KB",revisions:[{key:"test",revision:12}]};
  assert.ok((await send(record)).success);
  assert.equal((await send({type:"getPreviousIds"})).test,12);
  assert.equal((await send({type:"getHistory"})).length,1);
  fail=true;
  assert.equal((await send(record)).success,false);
  fail=false;
  assert.equal((await send({type:"getHistory"})).length,1);
  await send({type:"clearHistory"});
  assert.equal((await send({type:"getHistory"})).length,0);
  assert.equal(Object.keys(await send({type:"getPreviousIds"})).length,0);
});
