const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/glyph-length-press/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[],requests=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>requests.push(r));
  assert.equal((await p.goto(url)).status(),200);
  await p.getByRole("link",{name:"Enter the length bench ↗"}).click();
  const read=id=>p.locator("#"+id).textContent(),l=id=>p.locator("#"+id);
  const click=async id=>{
    if(width<=390)await l(id).tap();else await l(id).click();
  };
  const native=id=>l(id).evaluate(el=>[el.value,el.maxLength,el.validity.tooLong]);
  const cells=id=>l(id).locator("[data-unit]").evaluateAll(els=>els.map(el=>el.getAttribute("data-hex")));
  const clusters=id=>l(id).locator("[data-cluster]").evaluateAll(els=>
    els.map(el=>["data-start","data-end"].map(k=>el.getAttribute(k))));
  await p.waitForFunction(()=>document.querySelector("#line-proof [data-unit]"));
  assert.deepEqual(await native("line"),["AB",8,false]);
  assert.deepEqual(await native("area"),["AB",8,false]);
  assert.deepEqual(await cells("applied-line-proof"),["0041","0042"]);
  await l("limit").selectOption("4");
  assert.equal(await l("line").evaluate(el=>el.maxLength),4);
  assert.equal(await l("area").evaluate(el=>el.maxLength),4);
  await l("line").fill("");await l("line").focus();
  await p.keyboard.type("ABCDE");assert.deepEqual(await native("line"),["ABCD",4,false]);
  assert.deepEqual(await cells("line-proof"),["0041","0042","0043","0044"]);
  await l("area").fill("");await l("area").focus();await p.keyboard.insertText("🙂🙂🙂");
  assert.deepEqual(await native("area"),["🙂🙂",4,false]);
  assert.deepEqual(await cells("area-proof"),["D83D","DE42","D83D","DE42"]);
  assert.deepEqual(await clusters("area-proof"),[["0","2"],["2","4"]]);
  // Isolated test-runner clipboard contains only this made-up fixture.
  await c.grantPermissions(["clipboard-read","clipboard-write"],{origin:new URL(url).origin});
  await p.evaluate(()=>{
    window.pasteEvents=[];
    document.querySelector("#line").addEventListener("input",e=>window.pasteEvents.push(e.inputType));
  });
  await l("line").fill("");await l("line").focus();
  await p.evaluate(()=>navigator.clipboard.writeText("QRSTU"));
  await p.keyboard.press("Control+V");
  await p.waitForFunction(()=>document.querySelector("#line").value==="QRST");
  assert.deepEqual(await native("line"),["QRST",4,false]);
  assert.ok(await p.evaluate(()=>window.pasteEvents.includes("insertFromPaste")));
  assert.deepEqual(await cells("applied-line-proof"),["0041","0042"]);
  await click("apply");assert.equal(await read("history"),"1");
  assert.deepEqual(await cells("applied-line-proof"),["0051","0052","0053","0054"]);
  await click("fixture-4");assert.deepEqual(await native("line"),["👩‍💻",4,false]);
  assert.equal(await read("line-receipt"),"5 UTF-16 · 3 scalars · 1 clusters");
  assert.deepEqual(await clusters("line-proof"),[["0","5"]]);
  assert.equal(await l("line-proof").locator('[data-unit="4"]').getAttribute("stroke"),"#a23c2c");
  assert.equal(await read("gate"),"Draft rejected by application limit or format.");
  await click("apply");assert.equal(await read("history"),"1");
  assert.deepEqual(await cells("applied-line-proof"),["0051","0052","0053","0054"]);
  await l("limit").selectOption("8");assert.equal((await native("line"))[0],"👩‍💻");
  assert.equal(await read("gate"),"Draft within application limit.");
  await click("apply");assert.equal(await read("history"),"2");
  assert.deepEqual(await clusters("applied-area-proof"),[["0","5"]]);
  await l("limit").selectOption("4");
  assert.equal((await native("line"))[0],"👩‍💻");assert.equal((await native("area"))[0],"👩‍💻");
  assert.equal(await read("gate"),"Draft rejected by application limit or format.");
  assert.equal(await read("line-native"),"Native maxlength 4 · tooLong "+(await native("line"))[2]);
  await l("limit").selectOption("8");
  await click("fixture-6");assert.deepEqual(await native("line"),["AB",8,false]);
  assert.deepEqual(await native("area"),["A\nB",8,false]);
  assert.deepEqual(await cells("area-proof"),["0041","000A","0042"]);
  await click("fixture-1");assert.deepEqual(await clusters("line-proof"),[["0","2"]]);
  await click("fixture-3");assert.equal(await read("area-receipt"),"4 UTF-16 · 2 scalars · 1 clusters");
  await click("fixture-5");assert.deepEqual(await cells("line-proof"),["0915","093F"]);
  assert.deepEqual(await clusters("line-proof"),[["0","2"]]);
  await click("fixture-7");assert.equal((await native("area"))[0],"ABCDEFGHIJKLM");
  assert.equal(await read("gate"),"Draft rejected by application limit or format.");
  await click("undo");assert.equal(await read("history"),"1");
  assert.deepEqual(await native("line"),["QRST",4,false]);
  assert.deepEqual(await native("area"),["🙂🙂",4,false]);
  await click("reset");assert.deepEqual(await native("line"),["AB",8,false]);
  assert.deepEqual(await native("area"),["AB",8,false]);assert.equal(await read("history"),"0");
  const layout=await p.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth}));
  assert.ok(layout.width<=layout.viewport,JSON.stringify({width,motion,layout}));
  for(const route of ["","work.html","notes.html"]){
    assert.equal((await p.goto(url+route)).status(),200);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  assert.ok(requests.every(r=>r.method()==="GET"&&r.url().startsWith(url)));
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
