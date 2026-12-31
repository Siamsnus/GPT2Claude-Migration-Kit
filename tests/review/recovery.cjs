// Runs against a synthetic, offline page in a temporary Playwright profile.
const {chromium}=require("playwright");
const fs=require("node:fs");
const path=require("node:path");
const assert=require("node:assert/strict");
const root=path.resolve(process.argv[2]||path.join(__dirname,"..",".."));
const shots=process.env.REVIEW_SHOTS||require("node:os").tmpdir();
const read=name=>fs.readFileSync(path.join(root,name),"utf8");
const capture=process.argv.includes("--screenshots");
const guideShots=process.argv.includes("--guide-screenshots");
const screenshot=name=>path.join(root,"docs/img",name+".png");
const fixture=(id,title,messages,update_time=1767142800)=>({id,title,update_time,model:"GPT-5",messages:messages.map(([role,content,alternatives])=>({role,content,alternatives}))});
const data={format_version:8,tool:"GPT2Claude Migration Kit v3.0.5",conversations:[
  fixture("team's-notes","A weekend in Kyoto",[
    ["user","We have two days in Kyoto. Can we fit a walk along the river between the bookshops and dinner?"],
    ["assistant","**Saturday · Along the Kamo River**\n\nStart at the used bookshops on Teramachi. Walk east to the river and follow the path south. Cross at Shijo before dinner in Gion.",[{content:"Try a quiet walk north from Sanjo instead."}]],
    ["user","What should we leave for Sunday morning?"],
    ["assistant","Visit the gardens at Nanzen-ji before the crowds arrive. Then follow the canal north toward the Philosopher’s Path."]
  ]),
  fixture("second","Film stocks for low light",[["user","Compare two film stocks for night photography."],["assistant","Which format are you shooting?"]],1767056400),
  fixture("third","Winter reading list",[["user","Find a short Japanese novel for the train."]],1766969999),
  fixture("fourth","Packing a carry-on",[["user","Help me pack a carry-on for four days."]],1766883599),
  fixture("fifth","A walking map of Gion",[["user","List three landmarks to look for."]],1766797199)
]};
const file=(name,body)=>({name,mimeType:"application/json",buffer:Buffer.from(typeof body==="string"?body:JSON.stringify(body))});
async function run(browser){
  const context=await browser.newContext({offline:true,serviceWorkers:"block",acceptDownloads:false,viewport:{width:1120,height:740},deviceScaleFactor:guideShots?2:1,timezoneId:"UTC",locale:"en-US"});
  const web="https://review.invalid";
  const routes=new Map([
    [web+"/",["text/html",read("index.html")]],
    [web+"/build/artwork.html",["text/html",read("build/artwork.html")]],
    ["https://gpt2claude.com/",["text/html",read("index.html")]],
    [web+"/viewer",["text/html",read("viewer.html")]],
    [web+"/popup.html",["text/html",read("extension/popup/popup.html")]],
    [web+"/popup.css",["text/css",read("extension/popup/popup.css")]],
    [web+"/popup.js",["application/javascript",read("extension/popup/popup.js")]],
    [web+"/gpt2claude-console.js",["application/javascript",read("gpt2claude-console.js")]],
    ["https://chatgpt.com/",["text/html","<html><body></body></html>"]]
  ]);
  await context.route("**/*",route=>{
    const url=new URL(route.request().url());
    const item=routes.get(url.origin+url.pathname);
    if(item)return route.fulfill({status:200,contentType:item[0]+"; charset=utf-8",body:item[1]});
    if([web,"https://gpt2claude.com"].includes(url.origin) && /^\/docs\/img\/(panel|viewer|banner|browsers\/(firefox|chrome|edge|brave|safari)|start\/(firefox|panel|export|files|review|check))\.png$/.test(url.pathname)){
      return route.fulfill({path:path.join(root,url.pathname),contentType:"image/png"});
    }
    return route.abort();
  });
  const page=await context.newPage();
  page.setDefaultTimeout(5500);
  const errors=[],alerts=[];
  // Highlight the real controls while capturing, without modifying shipped UI.
  async function guideShot(name,selector,highlight,height){
    if(!guideShots)return;
    const frame=page.locator(selector);
    await frame.waitFor();
    const bounds=await frame.boundingBox();
    const options={path:screenshot("start/"+name),animations:"disabled",
      style:highlight+"{outline:3px solid #ffb224 !important;outline-offset:3px}"};
    if(height)await page.screenshot({...options,clip:{...bounds,height}});
    else await frame.screenshot(options);
  }
  page.on("pageerror",error=>errors.push(error.message));
  page.on("dialog",async d=>{alerts.push(d.message());await d.dismiss();});
  if(guideShots){
    const popup=await context.newPage();
    await popup.addInitScript(()=>window.browser={
      tabs:{query:async()=>[{url:"https://chatgpt.com/"}]},runtime:{sendMessage:async()=>null}
    });
    await popup.goto(web+"/popup.html");
    await popup.locator(".connected").waitFor();
    await popup.locator(".popup").screenshot({path:screenshot("start/firefox"),style:"#btn-open-panel{outline:3px solid #ffb224;outline-offset:3px}"});
    await popup.close();
  }
  let firstExport;
  for(const variant of ["extension","console"]){
    await page.goto("https://chatgpt.com/");
    await page.setViewportSize({width:1120,height:1050});
    await page.evaluate(()=>{
      localStorage.clear();
      window.saved=[];
      window.blobs=[];
      URL.createObjectURL=blob=>{blobs.push(blob);return "blob:mock";};
      HTMLAnchorElement.prototype.click=function(){};
      let open;
      window.browser={runtime:{onMessage:{addListener:listener=>open=listener},
        sendMessage:async msg=>{if(msg.type==="saveExport")saved.push(msg);return msg.type==="saveExport"?{success:true}:null;},
        getURL:()=>"#"}};
      window.launch=()=>open({action:"openPanel"});
      window.fetch=async(url,init)=>{
        const u=new URL(url), p=u.pathname;
        let result={items:[]};
        if(p.includes("/auth/session"))result={accessToken:"test"};
        if(p.endsWith("/memories"))result={memories:[
          {content:"I prefer metric units in recipes.",status:"warm"},
          {content:"I am planning a trip to Kyoto.",status:"warm"}
        ]};
        if(p.includes("/accounts/check/"))result={accounts:{a:{account:{account_id:"test-account"}}}};
        if(p.endsWith("/conversations") && !u.searchParams.get("is_archived") && u.searchParams.get("offset")==="0"){
          result={items:Array.from({length:12},(_,i)=>({id:"test-"+i,title:"Example "+i,update_time:1767142800-i})),total:12};
        }
        if(p.endsWith("/batch")){
          const ids=JSON.parse(init.body).conversation_ids;
          if(ids.length===2 && !window.pausedOnce){
            window.pausedOnce=true;
            return new Promise((resolve,reject)=>init.signal.addEventListener("abort",()=>reject(new DOMException("Cancelled","AbortError"))));
          }
          result=ids.map(id=>({id,current_node:"q",mapping:{q:{parent:null,children:[],message:{author:{role:"user"},content:{content_type:"text",parts:["Example text "+id]}}}}}));
        }
        return Response.json(result);
      };
    });
    if(variant==="extension"){
      await page.addStyleTag({content:read("extension/content/panel.css")});
      for(const name of ["engine","panel"])await page.addScriptTag({content:read("extension/content/"+name+".js")});
      await page.evaluate(()=>launch());
    }else await page.addScriptTag({content:read("gpt2claude-console.js")});
    const panel=page.locator("#g2c-panel");
    await panel.waitFor();
    await panel.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
    const click=id=>page.locator("#g2c-"+id).click();
    await click("btn-convos");await click("btn-download");
    await page.waitForFunction(()=>window.pausedOnce);
    await click("stop");await page.locator("#g2c-continue").waitFor();
    const getJSON=async()=>JSON.parse(await page.evaluate(()=>blobs.at(-1).text()));
    const partial=await getJSON();
    assert.equal(partial.complete,false);
    assert.equal(partial.conversations.length,10);
    assert.equal(partial.incomplete.missing_ids.length,2);
    assert.equal(partial.incomplete.reason,"cancelled");
    const history=()=>page.evaluate(v=>v==="extension"?saved.map(s=>s.count):(JSON.parse(localStorage.getItem("gpt2claude_kit")||"{}").exportHistory||[]).map(s=>s.conversations).reverse(),variant);
    assert.deepEqual(await history(),[]);
    await click('redownload');assert.deepEqual(await getJSON(),partial);
    await click('confirm-save');await page.getByText("Saved to history").waitFor();
    assert.deepEqual(await history(),[10]);
    await click('continue');
    await page.waitForFunction(()=>blobs.length===3);
    const complete=await getJSON();
    assert.equal(complete.complete,true);
    assert.equal(complete.conversations.length,12);
    assert.equal(new Set(complete.conversations.map(item=>item.id)).size,12);
    await click("confirm-save");await page.getByText("Saved to history").waitFor();
    assert.deepEqual(await history(),[10,2]);
    console.log(variant, "recovered all 12 distinct chats, credited 10 then 2");
    for (const width of [1366,390]){
      await page.setViewportSize({width,height:820});
      await page.goto(web+"/viewer");
      const load=async (id,body)=>{await page.locator("#file-input"+id).setInputFiles(file("export.json",body));await page.evaluate(()=>readQueue);};
      await load("",partial);
      const banner=page.locator("#incomplete-banner");
      assert.match(await banner.innerText(),/2 selected chats/);
      await banner.locator("a").click();
      assert.deepEqual((await banner.locator("pre").innerText()).split("\n"),partial.incomplete.missing_ids);
      if(variant==='extension')await page.screenshot({path:path.join(shots,"partial-"+width+".png")});
      await load("-more",complete);
      assert.ok(await banner.isHidden());
      assert.equal(await page.locator(".convo-item").count(),12);
      await page.goto(web+"/viewer");
      await load("",complete);await load("-more",partial);
      assert.ok(await banner.isHidden());
      assert.equal(await page.locator(".convo-item").count(),12);
    }
    console.log(variant,"viewer missing IDs and both file orders passed on desktop and mobile");
  }
  assert.deepEqual(errors,[]);assert.deepEqual(alerts,[]);
}
(async()=>{
  const browser=await chromium.launch({headless:true,chromiumSandbox:true,executablePath:process.env.BROWSER_PATH});
  try { await run(browser); } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
