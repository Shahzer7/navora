// Browser lab measurements, not field metrics or a production capacity guarantee.
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const {writeFileSync,existsSync}=require('node:fs');
const output=process.argv[2],remote=process.argv[3];
const server=remote?null:spawn('python3',['-m','http.server','8771','--bind','127.0.0.1','--directory',existsSync('dist/index.html')?'dist':'.'],{stdio:'ignore'});
(async()=>{
 let browser;
 try{
  const url=remote||'http://127.0.0.1:8771/';
  if(!remote)for(let i=0;i<50;i++){try{await fetch(url);break}catch{await new Promise(r=>setTimeout(r,100))}}
  browser=await chromium.launch();const samples=[];
  for(const width of [375,1280])for(let run=0;run<3;run++){
   const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
   const page=await context.newPage();
   // No signed-in data, writes, Google popup or live AI inference.
   await page.route('**/firebase-config.mjs*',r=>r.fulfill({contentType:'text/javascript',body:'export const firebaseConfig=null;'}));
   await page.addInitScript(()=>{
    window.lab={lcp:0,cls:0,longTasks:0};
    new PerformanceObserver(list=>{for(const e of list.getEntries())window.lab.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});
    new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.lab.cls+=e.value}).observe({type:'layout-shift',buffered:true});
    new PerformanceObserver(list=>window.lab.longTasks+=list.getEntries().length).observe({type:'longtask',buffered:true});
   });
   const cdp=await context.newCDPSession(page);
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
   await cdp.send('Network.enable');
   await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750});
   await page.goto(url);await page.locator('.college-card').first().waitFor();
   const directoryReadyMs=Math.round(await page.evaluate(()=>performance.now()));
   await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1000);
   const values=await page.evaluate(()=>({...window.lab,resources:performance.getEntriesByType('resource').length,decodedBytes:performance.getEntriesByType('resource').reduce((n,r)=>n+r.decodedBodySize,0)}));
   const start=performance.now();await page.fill('#search','Pomona');
   await page.waitForFunction(()=>document.querySelectorAll('.college-card').length===1);
   samples.push({width,run,directoryReadyMs,searchWallMs:Math.round(performance.now()-start),...values});
   await context.close();
  }
  const report={test:'chromium-lab',date:new Date().toISOString(),network:'150ms latency, 200000 bytes/s download, CPU 4x slowdown',
   origin:remote?'production sample':'local Python fixture (uncompressed)',samples,
   limits:'Fresh browser contexts; no physical device, field INP, authenticated workload or concurrency test. Search wall time is an automated interaction, not INP.'};
  if(output)writeFileSync(output,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
 }finally{await browser?.close();server?.kill()}
})().catch(error=>{console.error(error);process.exitCode=1});
