const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{existsSync}=require('node:fs'),{chromium}=require('playwright');
const server=spawn('python3',['-m','http.server','8767','--bind','127.0.0.1','--directory',existsSync('dist/index.html')?'dist':'.'],{stdio:'ignore'});
(async()=>{let browser;try{
 for(let i=0;i<50;i++){try{await fetch('http://127.0.0.1:8767');break}catch{await new Promise(r=>setTimeout(r,100))}}
 browser=await chromium.launch();const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/firebase-config.mjs*',r=>r.fulfill({contentType:'text/javascript',body:'export const firebaseConfig={};'}));
 await page.route('**/firebase-account.mjs*',r=>r.fulfill({contentType:'text/javascript',body:'export function connect(){return {observe(fn){fn(null)}}}'}));
 // Deterministic replies isolate presentation from changing admissions data and model availability.
 await page.route('**/booboo.mjs*',r=>r.fulfill({contentType:'text/javascript',body:`export function answer(q){return [{text:q==='Long response'?'Detailed application planning. '.repeat(35):'Short answer.',urls:[]}]}`}));
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8767/');await page.locator('.college-card').first().waitFor();
 assert.equal(await page.locator('#booboo-pet').evaluate(el=>getComputedStyle(el).animationName),'none');
 await page.getByRole('button',{name:'Hide cat',exact:true}).click();assert.equal(await page.locator('#booboo-pet').isVisible(),false);
 await page.reload();await page.locator('.college-card').first().waitFor();assert.equal(await page.locator('#booboo-pet').isVisible(),false);
 await page.getByRole('button',{name:'Show cat',exact:true}).click();assert.ok(await page.locator('#booboo-pet').isVisible());
 await page.emulateMedia({reducedMotion:'no-preference'});
 for(const width of [320,1440]){
  await page.setViewportSize({width,height:900});
  await page.locator('#booboo-pet').evaluate(async el=>{const animation=el.getAnimations()[0];animation.pause();animation.currentTime=14000;await new Promise(requestAnimationFrame)});
  assert.ok(await page.locator('#booboo-pet').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight}),'Cat remains in viewport');
 }
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:844});
 await page.evaluate(()=>location.hash='shortlist');await page.getByText('No tracked applications yet',{exact:true}).waitFor();
 assert.equal(await page.locator('#university-tracker').isVisible(),false,'No duplicate empty tracker');
 assert.ok(await page.getByRole('link',{name:'Browse universities',exact:true}).isVisible());
 await page.evaluate(()=>location.hash='colleges');await page.click('[aria-controls=profile-panel]');
 await page.fill('#my-profile [name=sat]','2000');await page.click('#apply-filters');
 assert.equal(await page.getAttribute('[aria-controls=profile-panel]','aria-expanded'),'true','Invalid profile remains editable');
 await page.fill('#my-profile [name=sat]','1500');await page.click('#apply-filters');
 assert.equal(await page.getAttribute('[aria-controls=profile-panel]','aria-expanded'),'false');assert.match(await page.innerText('#match-count'),/meet all benchmarks/);
 await page.click('#account-launch');assert.ok(await page.locator('#google-login img').evaluate(img=>img.complete&&img.naturalWidth>0));assert.equal(await page.locator('#booboo-pet').isVisible(),false);
 await page.click('#account-close');await page.click('#booboo-pet');await page.locator('#booboo[open]').waitFor();
 await page.evaluate(()=>{window.preparingSeen=false;new MutationObserver(()=>{const pending=document.querySelector('.reply-pending');if(pending){window.preparingSeen=true;window.pendingAnimation=getComputedStyle(pending).animationName}}).observe(document.querySelector('#booboo-log'),{childList:true,subtree:true})});
 await page.fill('#booboo textarea','Short response');await page.press('#booboo textarea','Enter');await page.getByText('Short answer.',{exact:true}).waitFor();assert.equal(await page.evaluate(()=>window.preparingSeen),false,'Short replies remain immediate');
 await page.fill('#booboo textarea','Long response');await page.press('#booboo textarea','Enter');await page.locator('#booboo-log p').filter({hasText:'Detailed application planning.'}).waitFor();assert.ok(await page.evaluate(()=>window.preparingSeen));assert.equal(await page.evaluate(()=>window.pendingAnimation),'none','No shimmer for reduced motion');
 await page.evaluate(()=>{document.dispatchEvent(new Event('navora-identity'))});await page.click('#ask-booboo');
 await page.evaluate(()=>{const observer=new MutationObserver(()=>{if(document.querySelector('.reply-pending')){observer.disconnect();document.dispatchEvent(new Event('navora-identity'))}});observer.observe(document.querySelector('#booboo-log'),{childList:true})});
 await page.fill('#booboo textarea','Long response');await page.press('#booboo textarea','Enter');await page.waitForTimeout(400);
 assert.equal(await page.innerText('#booboo-log'),'','Cancelled responses do not reappear after an identity reset');
 assert.deepEqual(errors,[]);console.log('Passed polished UI: cat preference/motion/bounds, single tracker empty state, profile validation/application, Google logo, short/long reply presentation and cancellation.');
}finally{await browser?.close();server.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
