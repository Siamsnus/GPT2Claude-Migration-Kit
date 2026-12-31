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
  const downloads = [], history = [], calls = [], links = [], waits = [];
  const context = {
    URL:class extends URL {
      static createObjectURL(blob) { downloads.push(blob); return "blob:fixture"; }
      static revokeObjectURL() {}
    },
    TextEncoder, Blob, DOMException, crypto:webcrypto, clearTimeout,
    setTimeout: (fn, ms) => { waits.push(ms); return setTimeout(fn, 0); },
    location:{href:"https://chatgpt.com/g/g-p-abc-PRIVATE-project?q=PRIVATE-query"},
    browser:{runtime:{sendMessage:async msg => {history.push(msg); return {success:true};}}},
    document:{querySelectorAll:()=>[],createElement:()=>{const a={click(){}};links.push(a);return a;},body:{appendChild(){},removeChild(){}}},
    fetch:async (url, opts) => {
      const u = new URL(url), p = u.pathname;
      calls.push(p);
      if (p === "/api/auth/session") return Response.json({accessToken:"PRIVATE-token"});
      if (p.includes("/accounts/check/")) {
        const reply = typeof account === "function" ? account() : {accounts:{a:{account:{account_id:account}}}};
        return reply instanceof Response ? reply : Response.json(reply);
      }
      const reply = await handler(p, u.searchParams, opts);
      if (reply instanceof Response) return reply;
      return Response.json(reply || {items:[]});
    }
  };
  vm.runInNewContext(code,context);
  return {api:context.G2C,downloads,history,calls,links,waits};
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
  test(name+" writes no file and no history when a stop comes before any chat",async ()=>{
    const {api,calls,downloads,history}=fixture(code,()=>new Response("",{status:429}));
    const controller=new AbortController();
    controller.abort();
    const cancelled=await api.downloadConversations([item("a")],{},null,{signal:controller.signal});
    assert.equal(cancelled.incomplete,true);
    assert.equal(cancelled.stop.reason,"cancelled");
    assert.equal(cancelled.stop.included,0);
    const limited=await api.downloadConversations([item("a")]);
    assert.equal(limited.stop.reason,"rate_limit");
    assert.equal(limited.stop.missing,1);
    assert.equal(await limited.confirmSaved(),false);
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

// ── Interrupted exports (3.0.3) ──
// A stop late in a long run must leave the user with what was already downloaded.
const pad = n => "PRIVATE-id-" + String(n).padStart(4, "0");
const many = n => Array.from({length:n}, (_, i) => item(pad(i + 1)));
const marked = (id, marker) => { const c = chat(id); if (marker) c.mapping.answer.message.content.parts = [marker]; return c; };
const idsOf = opts => JSON.parse(opts.body).conversation_ids;
const fileOf = async blob => JSON.parse(await blob.text());
const eventsOf = (api, name) => api.buildDiagnosticReport().events.filter(row => row.e === name);
const historyMap = history => Object.assign({}, ...history.map(msg => Object.fromEntries(msg.revisions.map(r => [r.key, r.revision]))));

for (const [name,code] of both) {
  test(name+" keeps 3,500 downloaded chats when rate limits persist, then continues to a complete file",async ()=>{
    let limited=false, served=0, offline=false;
    const {api,downloads,history,calls,links}=fixture(code,(p,q,o)=>{
      if (offline) throw new TypeError("network disconnected");
      if (!p.endsWith("/batch")) return;
      if (limited) return new Response("",{status:429});
      const ids=idsOf(o);
      served+=ids.length;
      if (served===3500) limited=true;                      // every request after chat 3,500 is refused
      return ids.map(id=>marked(id,id===pad(3500)?"UNIQUE-LAST-LINE":null));
    });
    const selection=many(3816);
    const first=await api.downloadConversations(selection,{});
    assert.equal(first.incomplete,true);
    assert.equal(first.stop.reason,"rate_limit");
    assert.deepEqual([first.stop.included,first.stop.selected,first.stop.missing],[3500,3816,316]);
    assert.equal(downloads.length,1);
    assert.equal(links.at(-1).download,"chatgpt_conversations_INCOMPLETE.json");
    assert.equal(history.length,0);                          // no credit before the user confirms
    const partial=await fileOf(downloads[0]);
    assert.equal(partial.complete,false);
    assert.equal(partial.conversations.length,3500);
    assert.equal(partial.incomplete.missing,316);
    assert.deepEqual(partial.incomplete.missing_ids,selection.slice(3500).map(c=>c.id));
    assert.match(partial.warnings.join(" "),/INCOMPLETE EXPORT: 3500 of 3816/);
    assert.match(JSON.stringify(partial.conversations[3499]),/UNIQUE-LAST-LINE/);
    assert.ok(partial.conversations.every(c=>!c.error));

    // The browser blocked the first save: saving again needs no network at all.
    offline=true;
    const before=calls.length;
    first.downloadAgain();
    assert.equal(downloads.length,2);
    assert.equal(calls.length,before);
    assert.equal(await downloads[1].text(),await downloads[0].text());
    assert.equal(history.length,0);

    await first.confirmSaved();
    assert.equal(history.length,1);
    assert.equal(history[0].revisions.length,3500);
    assert.equal(history[0].exportType,"Incomplete");

    // Still offline: continuing stops again, loses nothing and does not save the same file twice.
    const stillDown=await first.resume();
    assert.equal(stillDown.stop.reason,"connection");
    assert.equal(stillDown.stop.included,3500);
    assert.equal(downloads.length,2);
    offline=false; limited=false;
    const batchesBefore=calls.filter(p=>p.endsWith("/batch")).length;
    const second=await stillDown.resume();
    assert.equal(second.incomplete,false);
    assert.equal(calls.filter(p=>p.endsWith("/batch")).length-batchesBefore,32);
    assert.equal(links.at(-1).download,"chatgpt_all_conversations.json");
    const whole=await fileOf(downloads.at(-1));
    assert.equal(whole.complete,true);
    assert.equal(whole.incomplete,undefined);
    assert.equal(whole.conversations.length,3816);
    assert.equal(new Set(whole.conversations.map(c=>c.id)).size,3816);
    assert.equal(history.length,1);
    await second.confirmSaved();
    assert.equal(history[1].revisions.length,316);           // only what the first confirmation did not cover
    assert.equal(history[1].count,316);
    assert.equal(eventsOf(api,"rate_limit").length,3);
    assert.equal(eventsOf(api,"stopped")[0].missing,316);
  });

  test(name+" keeps completed chats on a late cancel and can continue",async ()=>{
    const controller=new AbortController();
    let batches=0;
    const {api,downloads,history}=fixture(code,(p,q,o)=>{
      if (!p.endsWith("/batch")) return;
      if (++batches===3) controller.abort();                 // stop pressed while the third batch is on its way
      return idsOf(o).map(id=>chat(id));
    });
    const first=await api.downloadConversations(many(40),{},null,{signal:controller.signal});
    assert.equal(first.stop.reason,"cancelled");
    assert.equal(first.stop.included,20);
    assert.equal(first.stop.unverified,10);                  // the third batch arrived, but was not checked yet
    const partial=await fileOf(downloads[0]);
    assert.equal(partial.conversations.length,30);
    assert.equal(partial.conversations.filter(c=>c.unverified&&c.error&&c.messages.length).length,10);
    assert.equal(partial.incomplete.missing_ids.length,20);
    assert.equal(partial.incomplete.unverified,10);
    assert.equal(history.length,0);
    await first.confirmSaved();
    assert.equal(history[0].revisions.length,20);            // unchecked copies get no history credit
    const second=await first.resume(new AbortController().signal);
    assert.equal(second.incomplete,false);
    const whole=await fileOf(downloads.at(-1));
    assert.equal(whole.conversations.length,40);
    assert.equal(new Set(whole.conversations.map(c=>c.id)).size,40);   // the checked copy replaces the unchecked one
    assert.ok(whole.conversations.every(c=>!c.unverified&&!c.error));
  });

  test(name+" fetches only the missing chats on the next run after a confirmed partial save",async ()=>{
    let limited=false, served=0;
    const asked=[];
    const {api,history}=fixture(code,(p,q,o)=>{
      if (!p.endsWith("/batch")) return;
      if (limited) return new Response("",{status:429});
      const ids=idsOf(o);
      asked.push(...ids);
      served+=ids.length;
      if (served>=20) limited=true;
      return ids.map(id=>chat(id));
    });
    const selection=many(30);
    const first=await api.downloadConversations(selection,{});
    assert.equal(first.stop.included,20);
    await first.confirmSaved();
    limited=false; asked.length=0;
    const next=await api.downloadConversations(selection,historyMap(history));   // a new run, as after reopening the tab
    assert.equal(next.incomplete,false);
    assert.deepEqual(asked,selection.slice(20).map(c=>c.id));
    assert.equal(next.success,10);
  });

  test(name+" retries a failed batch and keeps batching afterwards",async ()=>{
    let batches=0;
    const {api,calls}=fixture(code,(p,q,o)=>{
      if (!p.endsWith("/batch")) return;
      if (++batches===2) return new Response("",{status:503}); // one temporary failure
      return idsOf(o).map(id=>chat(id));
    });
    const result=await api.downloadConversations(many(3816),{});
    assert.equal(result.success,3816);
    assert.equal(calls.filter(p=>p.endsWith("/batch")).length,383); // 382 batches plus one retry
    assert.equal(calls.filter(p=>p.includes("/conversation/")).length,0);
    assert.equal(eventsOf(api,"batch_recovered").length,1);
    assert.equal(eventsOf(api,"batch_disabled").length,0);
  });

  test(name+" falls back to single requests for one stubborn batch only",async ()=>{
    const {api,calls}=fixture(code,(p,q,o)=>{
      if (p.endsWith("/batch")) {
        const ids=idsOf(o);
        return ids.includes(pad(11))?new Response("",{status:503}):ids.map(id=>chat(id));
      }
      if (p.includes("/conversation/")) return chat(decodeURIComponent(p.split("/").pop()));
    });
    const result=await api.downloadConversations(many(30),{});
    assert.equal(result.success,30);
    assert.equal(calls.filter(p=>p.endsWith("/batch")).length,5);   // 1 + 3 tries + 1
    assert.equal(calls.filter(p=>p.includes("/conversation/")).length,10);
    assert.equal(eventsOf(api,"batch_fallback").length,1);
    assert.equal(eventsOf(api,"batch_disabled").length,0);
  });

  test(name+" stops batching only when the batch endpoint is gone",async ()=>{
    const {api,calls}=fixture(code,(p)=>{
      if (p.endsWith("/batch")) return new Response("",{status:404});
      if (p.includes("/conversation/")) return chat(decodeURIComponent(p.split("/").pop()));
    });
    const result=await api.downloadConversations(many(50),{});
    assert.equal(result.success,50);
    assert.equal(calls.filter(p=>p.endsWith("/batch")).length,2);
    assert.equal(calls.filter(p=>p.includes("/conversation/")).length,50);
    assert.equal(eventsOf(api,"batch_disabled")[0].endpoint_missing,true);
  });

  test(name+" survives a failed batch followed by a late rate limit",async ()=>{
    let limited=false, done=0;
    const {api,downloads}=fixture(code,(p,q,o)=>{
      if (limited) return new Response("",{status:429});
      if (p.endsWith("/batch")) {
        const ids=idsOf(o);
        if (ids.includes(pad(1))) return new Response("",{status:503});
        done+=ids.length; if (done>=30) limited=true;
        return ids.map(id=>chat(id));
      }
      if (p.includes("/conversation/")) return chat(decodeURIComponent(p.split("/").pop()));
    });
    const result=await api.downloadConversations(many(60),{});
    assert.equal(result.stop.reason,"rate_limit");
    assert.equal(result.stop.included,40);                    // 10 fetched singly, 30 in batches
    assert.equal((await fileOf(downloads[0])).conversations.length,40);
  });

  test(name+" waits as long as the server asks",async ()=>{
    let refused=0;
    const {api}=fixture(code,(p,q,o)=>{
      if (!p.endsWith("/batch")) return;
      if (refused++<1) return new Response("",{status:429,headers:{"Retry-After":"7"}});
      return idsOf(o).map(id=>chat(id));
    });
    const result=await api.downloadConversations(many(5),{});
    assert.equal(result.success,5);
    const waits=eventsOf(api,"rate_limit");
    assert.deepEqual([waits.length,waits[0].wait_s,waits[0].server_asked],[1,7,true]);
  });

  test(name+" pauses when the connection or the sign-in is lost, without a pile of error rows",async ()=>{
    for (const [failure,reason] of [[()=>{throw new TypeError("fetch failed");},"connection"],[()=>new Response("",{status:401}),"signed_out"]]) {
      let broken=false, done=0, sessions=0;
      const {api,downloads,calls}=fixture(code,(p,q,o)=>{
        if (broken) return failure();
        if (!p.endsWith("/batch")) return;
        const ids=idsOf(o);
        done+=ids.length; if (done===20) broken=true;
        return ids.map(id=>chat(id));
      });
      const first=await api.downloadConversations(many(40),{});
      assert.equal(first.stop.reason,reason);
      assert.equal(first.stop.included,20);
      assert.equal(first.errors,0);
      const partial=await fileOf(downloads[0]);
      assert.equal(partial.conversations.length,20);
      assert.equal(partial.incomplete.missing_ids.length,20);
      broken=false;
      const sessionsBefore=calls.filter(p=>p==="/api/auth/session").length;
      const second=await first.resume();
      assert.equal(second.success,40);
      assert.equal(calls.filter(p=>p==="/api/auth/session").length,sessionsBefore+1); // signs in again before continuing
    }
  });

  test(name+" continues only under the account the export started with",async ()=>{
    const one=id=>({accounts:{["PRIVATE-"+id]:{account:{account_id:"PRIVATE-"+id}}}});
    let who=()=>one("A"), batches=0, chatRequests=0;
    const controller=new AbortController();
    const {api,downloads,history}=fixture(code,(p,q,o)=>{
      chatRequests++;
      if (!p.endsWith("/batch")) return;
      if (++batches===2) controller.abort();
      return idsOf(o).map(id=>chat(id));
    },()=>who());
    const paused=await api.downloadConversations(many(12),{},null,{signal:controller.signal});
    assert.deepEqual([paused.stop.included,paused.stop.missing],[10,2]);
    const requestsAtPause=chatRequests;

    who=()=>one("B");                                         // signed in to another account while paused
    await assert.rejects(paused.resume(new AbortController().signal),{name:"AccountChanged"});
    who=()=>new Response("",{status:500});                    // the account lookup fails
    await assert.rejects(paused.resume(new AbortController().signal),{name:"AccountUnconfirmed"});
    assert.equal(chatRequests,requestsAtPause);               // nothing was requested
    assert.equal(downloads.length,1);                         // nothing was saved
    assert.equal(history.length,0);                           // nothing was credited
    const blocked=api.buildDiagnosticReport();
    assert.equal(blocked.events.filter(row=>row.e==="resume_blocked").length,2);
    assert.doesNotMatch(JSON.stringify(blocked),/PRIVATE/);

    who=()=>one("A");                                         // back on the original account
    const done=await paused.resume(new AbortController().signal);
    assert.equal(done.incomplete,false);
    const whole=await fileOf(downloads.at(-1));
    assert.equal(new Set(whole.conversations.map(c=>c.id)).size,12);
    assert.equal(downloads.length,2);
  });

  test(name+" lets the user vouch for the account when it cannot be confirmed, but never after a switch",async ()=>{
    const one=id=>({accounts:{[id]:{account:{account_id:id}}}});
    let who=()=>one("A"), batches=0;
    const controller=new AbortController();
    const {api}=fixture(code,(p,q,o)=>{
      if (!p.endsWith("/batch")) return;
      if (++batches===2) controller.abort();
      return idsOf(o).map(id=>chat(id));
    },()=>who());
    const paused=await api.downloadConversations(many(12),{},null,{signal:controller.signal});
    who=()=>one("B");
    await assert.rejects(paused.resume(new AbortController().signal,{sameAccountConfirmed:true}),{name:"AccountChanged"});
    who=()=>new Response("",{status:500});
    const done=await paused.resume(new AbortController().signal,{sameAccountConfirmed:true});
    assert.equal(done.success,12);

    // Several workspaces: the account list cannot say which one is open, so it is never treated as confirmed.
    const several=()=>({accounts:{x:{account:{account_id:"A"}},y:{account:{account_id:"W"}}}});
    const stopper=new AbortController();
    let count=0;
    const other=fixture(code,(p,q,o)=>{
      if (!p.endsWith("/batch")) return;
      if (++count===2) stopper.abort();
      return idsOf(o).map(id=>chat(id));
    },several);
    const held=await other.api.downloadConversations(many(12),{},null,{signal:stopper.signal});
    const requests=other.calls.filter(p=>p.includes("/conversation")).length;
    await assert.rejects(held.resume(new AbortController().signal),{name:"AccountUnconfirmed"});
    assert.equal(other.calls.filter(p=>p.includes("/conversation")).length,requests);
    assert.equal((await held.resume(new AbortController().signal,{sameAccountConfirmed:true})).incomplete,false);
  });

  test(name+" keeps readable chats when the export stops during a completeness check",async ()=>{
    for (const how of ["rate_limit","cancelled"]) {
      const controller=new AbortController();
      let refuse=true;
      const old=id=>({...chat(id),create_time:1700000000});   // old enough to need its own check
      const {api,downloads,history}=fixture(code,(p,q,o)=>{
        if (p.endsWith("/batch")) return idsOf(o).map((id,i)=>i===1?old(id):chat(id));
        if (how==="cancelled"&&refuse) { controller.abort(); return old(decodeURIComponent(p.split("/").pop())); }
        if (refuse) return new Response("",{status:429,headers:{"Retry-After":"1"}});
        return old(decodeURIComponent(p.split("/").pop()));
      });
      const first=await api.downloadConversations(many(4),{},null,{signal:controller.signal});
      assert.equal(first.stop.reason,how);
      // A cancel lands just after the check of chat 2 came back, so that chat counts as done.
      assert.equal(first.stop.included,how==="cancelled"?2:1);
      const partial=await fileOf(downloads[0]);
      assert.deepEqual(partial.conversations.map(c=>c.id),many(4).map(c=>c.id)); // none of the four is dropped
      assert.equal(partial.conversations.filter(c=>c.unverified&&c.error&&c.messages.length).length,how==="cancelled"?2:3);
      assert.equal(partial.incomplete.missing_ids.length,how==="cancelled"?2:3);
      assert.match(partial.warnings.join(" "),/unchecked copies/);
      await first.confirmSaved();
      assert.equal(history.at(-1).revisions.length,how==="cancelled"?2:1);
      assert.equal(first.stop.unverified,how==="cancelled"?2:3);
      refuse=false;
      const second=await first.resume(new AbortController().signal);
      const whole=await fileOf(downloads.at(-1));
      assert.equal(second.incomplete,false);
      assert.deepEqual(whole.conversations.map(c=>c.id),many(4).map(c=>c.id));
      assert.ok(whole.conversations.every(c=>!c.unverified&&!c.error));
      assert.doesNotMatch(whole.warnings.join(" "),/INCOMPLETE|unchecked/);
    }
  });

  // From the 3.0.4 review: repeated pauses.
  test(name+" saves the latest checked data on a second pause before crediting it",async ()=>{
    let phase=1;
    const aged=id=>({...chat(id),create_time:id===pad(1)?1750000000:1700000000}); // chats 2 and 3 need their own check
    const {api,downloads,history}=fixture(code,(p,q,o)=>{
      if (p.endsWith("/batch")) return idsOf(o).map(aged);
      if (phase===2&&p.endsWith("/"+pad(2))) {
        const full=aged(pad(2));
        full.current_node="followup";
        full.mapping.answer.children=["followup"];
        full.mapping.followup={parent:"answer",children:[],message:{author:{role:"user"},content:{content_type:"text",parts:["Verified extra message"]}}};
        return full;
      }
      if (phase===3&&p.endsWith("/"+pad(3))) return aged(pad(3));
      return new Response("",{status:429,headers:{"Retry-After":"2"}});
    });
    const credited=()=>history.flatMap(h=>h.revisions).map(r=>JSON.parse(r.key)[1]);
    const first=await api.downloadConversations(many(3),{});
    assert.deepEqual([first.stop.included,first.stop.unverified,downloads.length],[1,2,1]);
    await first.confirmSaved();
    phase=2;
    const second=await first.resume(new AbortController().signal);
    assert.deepEqual([second.stop.included,second.stop.unverified],[2,1]);
    assert.equal(downloads.length,2,"a chat was checked but no updated file was saved");
    const saved=await fileOf(downloads.at(-1));
    assert.match(JSON.stringify(saved),/Verified extra message/);
    await second.confirmSaved();
    assert.deepEqual(credited(),saved.conversations.filter(c=>!c.error&&!c.unverified).map(c=>c.id)); // history never runs ahead of the file
    phase=3;
    const last=await second.resume(new AbortController().signal);
    assert.equal(last.incomplete,false);
    await last.confirmSaved();
    const whole=await fileOf(downloads.at(-1));
    assert.equal(whole.conversations.length,3);
    assert.ok(whole.conversations.every(c=>!c.unverified&&!c.error));
    assert.match(JSON.stringify(whole),/Verified extra message/);
    assert.deepEqual(credited(),many(3).map(c=>c.id));         // each chat credited once
  });

  test(name+" keeps unchecked copies when a retry pauses before another batch arrives",async ()=>{
    let pass=1;
    const {api,downloads}=fixture(code,(p,q,o)=>{
      if (pass===1&&p.endsWith("/batch")) return idsOf(o).map((id,i)=>({...chat(id),create_time:i===0?1750000000:1700000000}));
      return new Response("",{status:429,headers:{"Retry-After":"2"}});
    });
    const first=await api.downloadConversations(many(3),{});
    assert.equal(first.stop.unverified,2);
    const original=await fileOf(downloads[0]);
    assert.equal(original.conversations.length,3);
    pass=2;
    const second=await first.resume(new AbortController().signal);
    assert.equal(downloads.length,1);                          // nothing changed, so the same file is not saved twice
    second.downloadAgain();
    const retry=await fileOf(downloads.at(-1));
    assert.deepEqual(retry.conversations.map(c=>c.id),original.conversations.map(c=>c.id));
    assert.equal(retry.conversations.filter(c=>c.unverified&&c.messages.length).length,2);
  });

  test(name+" offers recovery when the stop comes during the very first check",async ()=>{
    const controller=new AbortController();
    const {api,downloads,history}=fixture(code,(p,q,o)=>{
      if (p.endsWith("/batch")) return idsOf(o).map(id=>({...chat(id),create_time:1700000000}));
      controller.abort();
      return new Response("",{status:500});
    });
    const result=await api.downloadConversations(many(3),{},null,{signal:controller.signal});
    assert.deepEqual([result.stop.reason,result.stop.included,result.stop.unverified],["cancelled",0,3]);
    assert.equal(typeof result.resume,"function");
    assert.equal(downloads.length,1);
    assert.equal((await fileOf(downloads[0])).conversations.filter(c=>c.unverified&&c.messages.length).length,3);
    assert.equal(await result.confirmSaved(),false);           // nothing checked yet, so nothing to credit
    assert.equal(history.length,0);
  });

  test(name+" waits exactly as long as the server asks, in seconds or as a date",async ()=>{
    const run=async header=>{
      let refused=0;
      const {api,waits}=fixture(code,(p,q,o)=>{
        if (!p.endsWith("/batch")) return;
        if (refused++<1) return new Response("",{status:429,headers:header?{"Retry-After":header}:{}});
        return idsOf(o).map(id=>chat(id));
      });
      const result=await api.downloadConversations(many(3),{});
      return {result,long:waits.filter(ms=>ms>=10000&&ms!==60000)};   // 60000 is the saved file's URL cleanup
    };
    assert.deepEqual((await run("900")).long,[900000]);        // fifteen minutes, not cut to ten
    const dated=(await run(new Date(Date.now()+1200000).toUTCString())).long;
    assert.ok(dated.length===1&&dated[0]>1195000&&dated[0]<=1200000,"HTTP date gave "+dated);
    assert.deepEqual((await run("")).long,[30000]);            // no header: the usual first wait
    const tooLong=await run("7200");                           // more than an hour: pause and say when
    assert.equal(tooLong.result.stop.reason,"rate_limit");
    assert.deepEqual(tooLong.long,[]);
    assert.ok(tooLong.result.stop.retryAt>Date.now()+7000000);
  });

  test(name+" falls back to 30, 60 and 120 seconds without a Retry-After",async ()=>{
    const {api,waits}=fixture(code,p=>p.endsWith("/batch")?new Response("",{status:429}):undefined);
    const result=await api.downloadConversations(many(2),{});
    assert.equal(result.stop.reason,"rate_limit");
    assert.deepEqual(waits.filter(ms=>ms>=10000),[30000,60000,120000]);
  });

  test(name+" records the order of events without anything private",async ()=>{
    let limited=false, done=0, batches=0;
    const {api}=fixture(code,(p,q,o)=>{
      if (p.endsWith("/conversations")&&!q.has("is_archived")) return {items:Number(q.get("offset"))?[]:many(25)};
      if (limited) return new Response("",{status:429});
      if (p.endsWith("/batch")) {
        if (++batches===1) return new Response("",{status:503});
        const ids=idsOf(o);
        done+=ids.length; if (done>=20) limited=true;
        return ids.map(id=>chat(id));
      }
    });
    const chats=await api.scanConversations();
    const result=await api.downloadConversations(chats,{});
    assert.equal(result.stop.reason,"rate_limit");
    const report=api.buildDiagnosticReport();
    const text=JSON.stringify(report);
    assert.doesNotMatch(text,/PRIVATE|https:|Bearer|chatgpt\.com|First|Other/);
    const order=report.events.map(row=>row.e);
    for (const expected of ["list_page","list_done","download_start","batch_failed","batch_recovered","rate_limit","rate_limit_stop","stopped","file_requested"]) {
      assert.ok(order.includes(expected),"missing event "+expected);
    }
    assert.ok(order.indexOf("list_done")<order.indexOf("download_start"));
    assert.ok(order.indexOf("rate_limit")<order.indexOf("stopped"));
    assert.ok(report.events.every(row=>typeof row.t==="number"&&Object.values(row).every(v=>typeof v!=="string"||/^[a-z_]+$/.test(v))));
    assert.equal(report.events.find(row=>row.e==="stopped").reason,"rate_limit");
    assert.equal(report.download.missing,5);
    assert.match(report.events_started,/^\d{4}-\d\d-\d\dT/);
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
