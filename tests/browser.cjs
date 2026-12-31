// Runs against a synthetic, offline page in a temporary Playwright profile.
const {chromium}=require("playwright");
const fs=require("node:fs");
const path=require("node:path");
const assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
const read=name=>fs.readFileSync(path.join(root,name),"utf8");
async function checkSchema(page,selector,count){
  const graph=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())["@graph"];
  const one=type=>{
    const matches=graph.filter(item=>item["@type"]===type);
    assert.equal(matches.length,1,type);
    return matches[0];
  };
  const canonical=await page.locator('link[rel="canonical"]').getAttribute("href");
  const site=one("WebSite"), webPage=one("WebPage"), faq=one("FAQPage"), publisher=one("Organization");
  assert.equal(site.name,"GPT2Claude");
  assert.equal(site.url,"https://gpt2claude.com/");
  assert.equal(site.publisher["@id"],publisher["@id"]);
  assert.equal(webPage.isPartOf["@id"],site["@id"]);
  assert.equal(webPage.url,canonical);
  assert.equal(webPage.hasPart["@id"],faq["@id"]);
  assert.equal(faq.url,canonical+selector);
  const questions=await page.locator(selector+" details").evaluateAll(items=>items.map(item=>({
    "@type":"Question",name:item.querySelector("summary").textContent.trim(),
    acceptedAnswer:{"@type":"Answer",text:item.querySelector("p").textContent.trim()}
  })));
  assert.equal(questions.length,count);
  assert.deepEqual(faq.mainEntity,questions);
  const app=one(canonical===site.url?"SoftwareApplication":"WebApplication");
  assert.equal(app.publisher["@id"],publisher["@id"]);
  assert.equal(webPage.mainEntity["@id"],app["@id"]);
  assert.ok(!("codeRepository" in app));
  if(canonical===site.url){
    const source=one("SoftwareSourceCode");
    assert.equal(source.codeRepository,"https://github.com/Siamsnus/GPT2Claude-Migration-Kit");
    assert.ok(source.targetProduct.some(item=>item["@id"]===app["@id"]));
    assert.ok(publisher.logo.url.startsWith("https://"));
    assert.ok(publisher.sameAs.includes("https://github.com/Siamsnus"));
  }else{
    const trail=one("BreadcrumbList");
    assert.equal(trail["@id"],webPage.breadcrumb["@id"]);
    const names=await page.locator('.crumbs a, .crumbs [aria-current="page"]').allTextContents();
    assert.deepEqual(trail.itemListElement.map(i=>i.name),names);
    assert.deepEqual(trail.itemListElement.map(i=>i.item["@id"]),[site.url,canonical]);
  }
}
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
    if([web,"https://gpt2claude.com"].includes(url.origin) && /^\/docs\/img\/(viewer-(448|576|672|1120)|browsers\/(firefox|chrome|edge|brave|safari))\.webp$/.test(url.pathname)){
      return route.fulfill({path:path.join(root,url.pathname),contentType:"image/webp"});
    }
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
  await page.goto(web+"/viewer");
  const viewerTitle=await page.title();
  assert.match(viewerTitle,/ChatGPT Export Viewer/);
  assert.equal(await page.locator('link[rel=canonical]').getAttribute("href"),"https://gpt2claude.com/viewer");
  const viewerDescription=await page.locator('meta[name=description]').getAttribute("content");
  assert.match(viewerDescription,/offline/i);
  for(const [field,expected] of [["title",viewerTitle],["description",viewerDescription]]){
    for(const attr of ['property="og:'+field+'"','name="twitter:'+field+'"']){
      assert.equal(await page.locator("meta["+attr+"]").getAttribute("content"),expected);
    }
  }
  assert.equal(await page.locator("h1").count(),1);
  assert.match(await page.locator("#open-json h2").innerText(),/conversations\.json/);
  await checkSchema(page,"#viewer-faq",6);
  assert.equal(await page.locator('#viewer-faq a[href="https://gpt2claude.com/persona#transfer"]').count(),1);
  await page.setViewportSize({width:320,height:740});
  await page.locator("#viewer-faq details").evaluateAll(items=>items.forEach(item=>item.open=true));
  assert.ok(await page.locator("#drop-zone").evaluate(el=>el.scrollWidth<=el.clientWidth));
  await page.setViewportSize({width:1120,height:740});
  const load=async(selector,input)=>{
    await page.locator(selector).setInputFiles(input);
    await page.evaluate(()=>readQueue);
  };
  await load("#file-input",file("broken.json",'{"conversations":['));
  assert.match(alerts.pop(),/Invalid JSON/);
  assert.ok(await page.locator(".file-btn").isVisible());
  await load("#file-input",file("chats.json",data));
  assert.ok(await page.locator("#open-json").isHidden());
  assert.equal(await page.locator(".convo-item").count(),5);
  assert.equal(await page.locator(".convo-item[onclick]").count(),0);
  await page.locator(".convo-item").first().click();
  assert.equal(await page.locator("#chat-title").innerText(),data.conversations[0].title);
  if(capture)await page.screenshot({path:screenshot("viewer"),animations:"disabled"});
  await page.locator("#search-box").fill("bookshops");
  await page.locator(".search-result").first().press("Enter");
  assert.equal(await page.locator("#chat-title").innerText(),data.conversations[0].title);
  const fresh=fixture("second","Updated title",[["user","Updated message"]],1767142910);
  const next=fixture("new","New chat",[["user","Another note"]]);
  await load("#file-input-more",[file("more.json",[fresh,next]),file("older.json",[data.conversations[1]])]);
  assert.equal(await page.locator(".convo-item").count(),6);
  assert.ok(await page.locator("#convo-list").getByText("Updated title").isVisible());
  await load("#file-input-more",file("invalid.json","not json"));
  assert.match(alerts.pop(),/Invalid JSON/);
  assert.equal(await page.locator(".convo-item").count(),6);
  console.log("Viewer passed. Invalid JSON, selection, search, keyboard, multi-file merge and revision ordering.");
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
          result={items:[{id:"sample",title:"Kyoto",update_time:1767142800}],total:1};
        }
        if(p.endsWith("/batch")){
          if(window.blockBatch)return new Promise((resolve,reject)=>init.signal.addEventListener("abort",()=>reject(new DOMException("Cancelled","AbortError"))));
          result=[{id:"sample",current_node:"q",mapping:{q:{parent:null,children:[],message:{author:{role:"user"},content:{content_type:"text",parts:["Weekend in Kyoto"]}}}}}];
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
    if(variant==="extension")await guideShot("export","#g2c-panel","#g2c-btn-memory",305);
    else await guideShot("panel","#g2c-panel",'[data-tab="export"]',182);
    await page.locator("#g2c-btn-memory").click();
    await page.waitForFunction(()=>blobs.length===1);
    firstExport=await page.evaluate(()=>blobs.pop().text());
    assert.match(firstExport,/I prefer metric units in recipes/);
    if(capture && variant==="extension")await panel.screenshot({path:screenshot("panel"),animations:"disabled"});
    if(capture && variant==="console"){
      await page.evaluate(()=>document.body.style.background="#101010");
      await page.locator("#g2c-btn-convos").click();
      await page.locator("#g2c-btn-download").waitFor();
      await panel.screenshot({path:path.join(root,"console.png"),animations:"disabled"});
    }
    if(!capture || variant!=="console")await page.locator("#g2c-btn-convos").click();
    await page.evaluate(()=>window.blockBatch=true);
    await page.locator("#g2c-btn-download").click();
    await page.locator("#g2c-stop").click();
    await page.locator("#g2c-filter-summary").getByText("Cancelled.",{exact:false}).waitFor();
    await page.evaluate(()=>window.blockBatch=false);
    await page.locator("#g2c-btn-download").click();
    await page.locator("#g2c-confirm-save").waitFor();
    const historySize=()=>page.evaluate(v=>v==="extension"?saved.length:(JSON.parse(localStorage.getItem("gpt2claude_kit")||"{}").exportHistory||[]).length,variant);
    assert.equal(await historySize(),0);
    await page.locator("#g2c-redownload").click();
    assert.equal(await historySize(),0);
    assert.equal(await page.evaluate(()=>blobs.length),2);
    await page.locator("#g2c-confirm-save").click();
    await page.getByText("Saved to history").waitFor();
    assert.equal(await historySize(),1);
    await page.locator('[data-tab="diag"]').click();
    await page.locator("#g2c-btn-diagreport").click();
    const report=await page.locator("#g2c-report-review pre").innerText();
    await page.locator("#g2c-save-report").click();
    assert.equal(await page.evaluate(()=>blobs.at(-1).text()),report);
    console.log(variant+" passed. Cancel, retry, confirm once and save exact diagnostic preview.");
  }
  await page.setViewportSize({width:900,height:860});
  await page.goto(web+"/viewer");
  await guideShot("files",".drop-zone-inner",".file-btn");
  await page.setViewportSize({width:500,height:860});
  await load("#file-input",file("chatgpt_memories.md",firstExport));
  assert.equal(await page.locator("#memory-list .memory-item").count(),2);
  await guideShot("review","#panel-memories",".memory-item:first-child",278);
  await page.locator("#memory-search").fill("metric");
  await page.locator("#memory-list .memory-item mark").waitFor();
  assert.equal(await page.locator("#memory-list .memory-item").count(),1);
  await guideShot("check","#panel-memories","#memory-search",190);
  console.log("Sample memories passed. Export, viewer and search.");
  // Exercise the instructions for people who already have an OpenAI ZIP.
  await page.goto(web+"/viewer");
  const archiveChat=(id,title,content)=>({id,title,mapping:{
    root:{parent:null,children:["message"]},
    message:{parent:"root",children:[],message:{author:{role:"user"},content:{content_type:"text",parts:[content]}}}
  }});
  await load("#file-input",[
    file("conversations-001.json",[archiveChat("trip","Kyoto","Which bookshops are near the river?")]),
    file("conversations-002.json",[archiveChat("packing","Packing","Can I pack two cameras?")])
  ]);
  assert.equal(await page.locator(".convo-item").count(),2);
  await page.locator("#search-box").fill("bookshops");
  await page.locator(".search-result").first().press("Enter");
  assert.equal(await page.locator("#chat-title").innerText(),"Kyoto");
  console.log("Two sample OpenAI conversation files opened and searched together.");
  if (capture) {
    await page.goto(web+"/build/artwork.html");
    await page.locator("figure img").evaluate(img=>img.decode());
    await page.setViewportSize({width:1280,height:360});
    await page.screenshot({path:screenshot("banner")});
    await page.setViewportSize({width:1200,height:630});
    await page.screenshot({path:path.join(root,"og-image.png")});
  }
  const version=JSON.parse(read("extension/manifest.json")).version;
  const xpi="gpt2claude-migration-kit-"+version+".xpi";
  const release="https://github.com/Siamsnus/GPT2Claude-Migration-Kit/releases/download/v"+version+"/"+xpi;
  for(const url of ["https://gpt2claude.com/",web+"/"]){
    await page.goto(url);
    assert.equal(await page.locator("#firefox-download").getAttribute("href"),release);
  }
  assert.equal(await page.locator(".pending").count(),0);
  await checkSchema(page,"#faq",9);
  assert.equal(await page.locator("figure .tip-toggle").count(),7);
  assert.ok(await page.locator("figure img, .pick img, .browser-list img").evaluateAll(images=>images.every(img=>{
    const id=img.closest("a").getAttribute("aria-describedby");
    const tip=document.getElementById(id);
    return tip?.getAttribute("role")==="tooltip" && tip.textContent.trim();
  })));
  const preview=page.locator(".preview > a"),toggle=page.locator(".preview .tip-toggle");
  const heroImage=preview.locator("img");
  assert.equal(await heroImage.getAttribute("fetchpriority"),"high");
  assert.equal(await preview.getAttribute("href"),await heroImage.getAttribute("src"));
  assert.ok(await heroImage.evaluate(img=>/viewer-\d+\.webp$/.test(img.currentSrc)&&img.naturalWidth>0));
  assert.ok(await page.locator(".pick img").evaluateAll(images=>images.every(img=>img.currentSrc.endsWith(".webp") && img.naturalWidth===64)));
  const hint=page.locator("#"+await preview.getAttribute("aria-describedby"));
  await preview.hover();
  await hint.waitFor({state:"visible"});
  await page.keyboard.press("Escape");
  assert.ok(await hint.isHidden());
  await toggle.press("Enter");
  assert.ok(await hint.isVisible());
  assert.equal(await toggle.getAttribute("aria-expanded"),"true");
  await page.keyboard.press("Escape");
  assert.equal(await toggle.getAttribute("aria-expanded"),"false");
  await page.keyboard.press("Shift+Tab");
  assert.ok(await hint.isVisible());
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("h1").count(),1);
  assert.equal(await page.locator('link[rel=canonical]').getAttribute("href"),"https://gpt2claude.com/");
  assert.notEqual(await page.title(),viewerTitle);
  assert.notEqual(await page.locator('meta[name=description]').getAttribute("content"),viewerDescription);
  for(const link of await page.locator(".hero .stat").all()){
    const target=await link.getAttribute("href");
    await link.click();
    assert.ok(await page.locator(target).isVisible());
  }
  console.log("Homepage headings, canonical URL, shortcuts and visible FAQ parity passed.");
  assert.ok(await page.locator("#start").isVisible());
  await page.locator('.hero [href="#install"]').click();
  await page.locator("#install:visible").waitFor();
  const guides=["firefox","chrome","edge","brave","safari"];
  const selected=()=>page.locator('[role="tab"][aria-selected="true"]').getAttribute("id");
  console.log("Default browser guide:",await selected());
  await page.emulateMedia({reducedMotion:"reduce"});
  assert.equal(await page.locator(".browser-list img").count(),guides.length);
  assert.ok(await page.locator(".browser-list img").evaluateAll(images=>images.every(img=>img.naturalWidth===64)));
  await page.goto(web+"/#install-edge");
  assert.equal(await selected(),"install-edge");
  await page.locator("#install-edge").press("ArrowRight");
  assert.equal(await selected(),"install-brave");
  await page.keyboard.press("Home");
  assert.equal(await selected(),"install-firefox");
  await page.keyboard.press("ArrowLeft");
  assert.equal(await selected(),"install-safari");
  assert.ok(await page.locator("#steps-safari .untested").isVisible());
  assert.match(await page.locator("#steps-safari").innerText(),/Web Inspector/);
  await page.reload();
  assert.equal(await selected(),"install-safari");
  for(const width of [1366,390,320]){
    await page.setViewportSize({width,height:844});
    await page.locator("#faq details").evaluateAll(items=>items.forEach(item=>item.open=true));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,"Expanded FAQ overflow at "+width);
    await page.locator("#faq details").evaluateAll(items=>items.forEach(item=>item.open=false));
    if(process.env.PREVIEW_DIR) {
      await page.locator('.hero a[href="#start"]').click();
      await page.locator("#start:visible").waitFor();
      await page.evaluate(()=>window.scrollTo(0,0));
      await page.screenshot({path:path.join(process.env.PREVIEW_DIR,"homepage-"+width+".png")});
      for(const name of ["exports","history","import","archive","faq"]){
        await page.locator("#"+name).screenshot({path:path.join(process.env.PREVIEW_DIR,name+"-"+width+".png")});
      }
      await page.locator('.hero a[href="#install"]').click();
    }
    for(const name of guides){
      await page.locator("#install-"+name).click();
      assert.equal(await selected(),"install-"+name);
      assert.equal(new URL(page.url()).hash,"#install-"+name);
      assert.equal(await page.locator('[role="tabpanel"]:visible').getAttribute("id"),"steps-"+name);
      assert.equal(await page.locator("#firefox-download").isVisible(),name==="firefox");
      assert.equal(await page.locator("#copy-script").isVisible(),name!=="firefox");
      assert.equal(await page.locator("#console-safety").isVisible(),name!=="firefox");
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,name+" width at "+width);
      if(process.env.PREVIEW_DIR && width!==320) await page.locator("#install").screenshot({
        path:path.join(process.env.PREVIEW_DIR,name+"-"+width+".png")
      });
    }
  }
  await page.evaluate(()=>Object.defineProperty(navigator,"clipboard",{configurable:true,value:{
    write:async ([item])=>{window.copied=await (await item.getType("text/plain")).text();}
  }}));
  await page.locator("#copy-script").click();
  await page.waitForFunction(()=>window.copied);
  assert.equal(await page.evaluate(()=>window.copied),read("gpt2claude-console.js"));
  await page.locator("#install-chrome").click();
  await page.evaluate(()=>{
    window.copied=null;
    Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async s=>window.copied=s}});
  });
  await page.locator("#copy-script").click();
  await page.waitForFunction(()=>window.copied);
  assert.equal(await page.evaluate(()=>window.copied),read("gpt2claude-console.js"));
  await page.locator("#copy-template").click();
  assert.equal(await page.evaluate(()=>window.copied),await page.locator("#brief-template").textContent());
  await page.route(web+"/gpt2claude-console.js?**",route=>route.fulfill({status:200,body:"<html>Unavailable</html>"}));
  await page.evaluate(()=>window.copied=null);
  await page.locator("#copy-script").click();
  await page.locator("#copy-status[data-error]").waitFor();
  assert.equal(await page.evaluate(()=>window.copied),null);
  await page.unroute(web+"/gpt2claude-console.js?**");
  await page.evaluate(()=>Object.defineProperty(navigator,"clipboard",{value:undefined}));
  await page.locator("#copy-script").click();
  assert.ok(await page.locator("#copy-status[data-error]").isVisible());
  assert.equal(await page.locator("#script-source").getAttribute("href"),"gpt2claude-console.js?v="+version);
  const steps=["start","install","save","find","share","check"];
  async function atStep(step,width){
    await page.locator("#"+step+":visible").waitFor();
    assert.equal(await page.locator(".lesson:visible").count(),1);
    assert.equal(await page.locator('.route [aria-current="step"]').getAttribute("href"),"#"+step);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,"Overflow at "+step);
    for(const photo of await page.locator(".lesson:visible .example img:visible").all()){
      await photo.evaluate(img=>{img.loading="eager";return img.decode();});
      assert.ok(await photo.evaluate(img=>img.naturalWidth===Number(img.getAttribute("width"))));
    }
    if(process.env.PREVIEW_DIR && width!==320)await page.locator("#walkthrough").screenshot({
      path:path.join(process.env.PREVIEW_DIR,"lesson-"+step+"-"+width+".png")
    });
  }
  for(const width of [1366,390,320]){
    await page.setViewportSize({width,height:844});
    await page.locator('.hero a[href="#start"]').click();
    await atStep("start",width);
    await page.locator('.pick a[href="#install-firefox"]').click();
    await page.locator('#install-firefox[aria-selected="true"]').waitFor();
    assert.equal(await selected(),"install-firefox");
    for(const step of steps.slice(1)){
      await atStep(step,width);
      await page.locator("#"+step+" summary").first().click();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      await page.locator("#"+step+" summary").first().click();
      if(step!=="check")await page.locator("#"+step+" .move .btn").click();
    }
    await page.locator("#check .prev").click();
    await page.locator("#share:visible").waitFor();
    await page.goBack();
    await page.locator("#check:visible").waitFor();
    await page.reload();
    await page.locator("#check:visible").waitFor();
  }
  for(const name of guides){
    await page.locator('.route [href="#start"]').click();
    await page.locator('.pick a[href="#install-'+name+'"]').press("Enter");
    await page.locator("#steps-"+name+":visible").waitFor();
    assert.equal(await selected(),"install-"+name);
  }
  await page.locator('#script-option a[href="#install-firefox"]').click();
  await page.locator("#firefox-download:visible").waitFor();
  await page.locator('.route [href="#share"]').click();
  await page.locator("#share:visible").waitFor();
  assert.equal(await page.locator("#share a").first().getAttribute("href"),"https://claude.ai/");
  console.log("Walkthrough passed. Five browsers, all steps, images, help, reload and history at three widths.");
  assert.deepEqual(errors,[]);
  assert.deepEqual(alerts,[]);
  console.log("Homepage passed. Five browser guides, keyboard navigation, clipboard parity and fallback, three widths.");
}
(async()=>{
  const browser=await chromium.launch({headless:true,chromiumSandbox:true,executablePath:process.env.BROWSER_PATH});
  try { await run(browser); } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
