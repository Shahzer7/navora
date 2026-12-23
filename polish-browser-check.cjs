const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{existsSync}=require('node:fs'),{chromium}=require('playwright');
const server=spawn('python3',['-m','http.server','8767','--bind','127.0.0.1','--directory',existsSync('dist/index.html')?'dist':'.'],{stdio:'ignore'});
(async()=>{let browser;try{
 for(let i=0;i<50;i++){try{await fetch('http://127.0.0.1:8767');break}catch{await new Promise(r=>setTimeout(r,100))}}
 browser=await chromium.launch();const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
 await page.route('**/booboo-cloud-config.mjs*',r=>r.fulfill({contentType:'text/javascript',body:"export const endpoint='';"}));
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/firebase-config.mjs*',r=>r.fulfill({contentType:'text/javascript',body:'export const firebaseConfig={};'}));
 await page.route('**/firebase-account.mjs*',r=>r.fulfill({contentType:'text/javascript',body:'export function connect(){return {observe(fn){fn(null)}}}'}));
 // Deterministic replies isolate presentation from changing admissions data and model availability.
 await page.route('**/booboo.mjs*',r=>r.fulfill({contentType:'text/javascript',body:`export function answer(q){return [{text:q==='Long response'?'Detailed application planning. '.repeat(35):'Short answer.',urls:[]}]}`}));
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8767/');await page.locator('.college-card').first().waitFor();
 assert.equal(await page.locator('#booboo-pet').evaluate(el=>el.getAnimations({subtree:true}).length),0,'Reduced motion stops body and tail animation');
 await page.getByRole('button',{name:'Hide cat',exact:true}).click();assert.equal(await page.locator('#booboo-pet').isVisible(),false);
 await page.reload();await page.locator('.college-card').first().waitFor();assert.equal(await page.locator('#booboo-pet').isVisible(),false);
 await page.getByRole('button',{name:'Show cat',exact:true}).click();assert.ok(await page.locator('#booboo-pet').isVisible());
 await page.emulateMedia({reducedMotion:'no-preference'});
 const motion=await page.locator('#booboo-pet').evaluate(el=>el.getAnimations({subtree:true}).map(a=>a.animationName));
 assert.ok(motion.includes('cat-breathe')&&motion.includes('cat-tail'),'Body and tail use separate motion');
 assert.ok(motion.includes('cat-peek'),'The sleepy cat occasionally opens its eyes');
 await page.locator('#booboo-pet').hover();
 await page.waitForFunction(()=>getComputedStyle(document.getElementById('booboo-pet'),'::before').opacity==='1');
 assert.equal(await page.locator('#booboo-pet').evaluate(el=>getComputedStyle(el,'::before').opacity),'1','Hover wakes the cat');
 assert.equal(await page.locator('#booboo-pet').evaluate(el=>getComputedStyle(el,'::before').animationName),'none');
 await page.locator('#perch-booboo').hover();
 assert.ok(await page.locator('#booboo-pet').evaluate(el=>el.getAnimations({subtree:true}).every(a=>a.playState==='paused')),'Hover pauses both layers');
 await page.dispatchEvent('#booboo-pet','pointerdown');
 assert.ok(await page.locator('#booboo-pet').evaluate(el=>el.classList.contains('cat-awake')),'Touch feedback wakes the cat');
 await page.waitForFunction(()=>!document.getElementById('booboo-pet').classList.contains('cat-awake'));
 await page.mouse.move(388,842);
 for(const [width,height]of [[320,760],[390,844],[844,390],[768,1024],[1024,768],[1440,900]]){
  await page.setViewportSize({width,height});
  const dock=await page.locator('#ask-booboo').boundingBox();
  assert.ok(dock.x>=0&&dock.x+dock.width<=width&&dock.y+dock.height<=height&&dock.x>width/2&&dock.y>height/2,'Chat icon stays in the bottom-right at '+width+'px');
  const toggle=await page.locator('#cat-toggle').boundingBox();assert.ok(toggle.x>=0&&toggle.x+toggle.width<=width,'Cat visibility control stays inside the viewport');
  for(const time of [0,2900,3400,12580,13600,14620,15640,17000,25500]){
   const collision=await page.locator('#booboo-pet').evaluate(async(el,time)=>{
    for(const animation of el.getAnimations({subtree:true})){animation.pause();animation.currentTime=time;}await new Promise(requestAnimationFrame);
    const r=el.getBoundingClientRect(),perch=el.parentElement.getBoundingClientRect();
    const overlaps=other=>{const b=other.getBoundingClientRect();return Math.min(r.right,b.right)>Math.max(r.left,b.left)&&Math.min(r.bottom,b.bottom)>Math.max(r.top,b.top)};
    return {outside:r.left<perch.left||r.right>perch.right||r.top<perch.top||r.bottom>perch.bottom||r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight,covered:[...document.querySelectorAll('.wordmark,#cat-toggle,.masthead nav a,#account-launch,main')].filter(overlaps).map(x=>x.id||x.className||x.tagName)};
   },time);
   assert.deepEqual(collision,{outside:false,covered:[]},'Perched cat clears content at '+width+'px / '+time+'ms');
  }
 }
 await page.locator('.college-card').last().scrollIntoViewIfNeeded();
 assert.ok(await page.locator('#booboo-pet').evaluate(el=>el.getBoundingClientRect().bottom<0),'The cat scrolls away with the header instead of covering reading content');
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:844});
 await page.evaluate(()=>location.hash='shortlist');await page.getByText('No tracked applications yet',{exact:true}).waitFor();
 assert.equal(await page.locator('#university-tracker').isVisible(),false,'No duplicate empty tracker');
 assert.ok(await page.getByRole('link',{name:'Browse universities',exact:true}).isVisible());
 await page.evaluate(()=>location.hash='colleges');await page.click('[aria-controls=profile-panel]');
 assert.equal(await page.locator('#apply-filters').innerText(),'Apply & show results');
 assert.equal(await page.locator('#my-profile [type=submit]').isVisible(),false,'One primary profile action on mobile');
 await page.fill('#my-profile [name=sat]','2000');await page.click('#apply-filters');
 assert.equal(await page.getAttribute('[aria-controls=profile-panel]','aria-expanded'),'true','Invalid profile remains editable');
 await page.fill('#my-profile [name=sat]','1500');await page.click('#apply-filters');
 assert.equal(await page.getAttribute('[aria-controls=profile-panel]','aria-expanded'),'false');assert.match(await page.innerText('#match-count'),/meet all benchmarks/);
 await page.click('#account-launch');assert.ok(await page.locator('#google-login img').evaluate(img=>img.complete&&img.naturalWidth>0));assert.equal(await page.locator('#booboo-pet').isVisible(),false);assert.equal(await page.locator('#ask-booboo').isVisible(),false);
 await page.click('#account-close');await page.click('#booboo-pet');await page.locator('#booboo[open]').waitFor();
 assert.ok(await page.locator('#booboo .boo-cat').evaluate(img=>img.complete&&img.naturalWidth===256));
 assert.equal(await page.locator('#booboo header').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(233, 221, 250)');
 await page.evaluate(()=>{window.preparingSeen=false;new MutationObserver(()=>{const pending=document.querySelector('.reply-pending');if(pending){window.preparingSeen=true;window.pendingAnimation=getComputedStyle(pending).animationName}}).observe(document.querySelector('#booboo-log'),{childList:true,subtree:true})});
 await page.fill('#booboo textarea','Short response');await page.press('#booboo textarea','Enter');await page.getByText('Short answer.',{exact:true}).waitFor();assert.equal(await page.evaluate(()=>window.preparingSeen),false,'Short replies remain immediate');
 await page.fill('#booboo textarea','Long response');await page.press('#booboo textarea','Enter');await page.locator('#booboo-log p').filter({hasText:'Detailed application planning.'}).waitFor();assert.ok(await page.evaluate(()=>window.preparingSeen));assert.equal(await page.evaluate(()=>window.pendingAnimation),'none','No shimmer for reduced motion');
 await page.evaluate(()=>{document.dispatchEvent(new Event('navora-identity'))});await page.click('#ask-booboo');
 await page.evaluate(()=>{const observer=new MutationObserver(()=>{if(document.querySelector('.reply-pending')){observer.disconnect();document.dispatchEvent(new Event('navora-identity'))}});observer.observe(document.querySelector('#booboo-log'),{childList:true})});
 await page.fill('#booboo textarea','Long response');await page.press('#booboo textarea','Enter');await page.waitForTimeout(400);
 assert.equal(await page.innerText('#booboo-log'),'','Cancelled responses do not reappear after an identity reset');
 for(const action of ['booboo-nudge-open','booboo-nudge-dismiss']){
  const intro=await browser.newPage({viewport:{width:320,height:760}});
  await intro.clock.install();
  await intro.route('**/firebase-config.mjs*',r=>r.fulfill({contentType:'text/javascript',body:'export const firebaseConfig=null;'}));
  await intro.route('**/booboo-cloud-config.mjs*',r=>r.fulfill({contentType:'text/javascript',body:"export const endpoint='';"}));
  await intro.goto('http://127.0.0.1:8767/');await intro.locator('.college-card').first().waitFor();
  assert.equal(await intro.locator('#booboo-nudge').isVisible(),false);
  await intro.clock.fastForward(4500);
  assert.ok(await intro.locator('#booboo-nudge').isVisible(),'A first-visit help prompt appears');
  const box=await intro.locator('#booboo-nudge').boundingBox();assert.ok(box.x>=0&&box.x+box.width<=320);
  await intro.click('#'+action);
  assert.equal(await intro.locator('#booboo-nudge').isVisible(),false);
  if(action==='booboo-nudge-open')await intro.locator('#booboo[open]').waitFor();
  await intro.reload();await intro.locator('.college-card').first().waitFor();await intro.clock.fastForward(4500);
  assert.equal(await intro.locator('#booboo-nudge').isVisible(),false,'The help prompt does not repeat in the same tab');
  await intro.close();
 }
 assert.deepEqual(errors,[]);console.log('Passed polished UI: sleepy cat, bottom-right chat, first-visit prompt dismissal, mobile bounds, forms, reduced motion and reply cancellation.');
}finally{await browser?.close();server.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
