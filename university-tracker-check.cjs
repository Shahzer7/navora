const assert=require('node:assert/strict');
const {existsSync}=require('node:fs');
const {spawn}=require('node:child_process');
const {chromium}=require('playwright');
const server=spawn('python3',['-m','http.server','8766','--bind','127.0.0.1','--directory',existsSync('dist/index.html')?'dist':'.'],{stdio:'ignore'});
(async()=>{
 let browser;
 try{
  for(let i=0;i<50;i++){try{await fetch('http://127.0.0.1:8766');break}catch{await new Promise(r=>setTimeout(r,100))}}
  browser=await chromium.launch();
  const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
  await page.route('**/booboo-cloud-config.mjs*',r=>r.fulfill({contentType:'text/javascript',body:"export const endpoint='';"}));
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/firebase-config.mjs*',r=>r.fulfill({contentType:'text/javascript',body:'export const firebaseConfig={};'}));
  await page.route('**/firebase-account.mjs*',r=>r.fulfill({contentType:'text/javascript',body:`
   export function connect(){
    let notify;const watchers=new Set(),accounts={first:{},second:{}};
    window.testPlans=accounts;window.testUser=id=>notify(id?{uid:id,displayName:id}:null);
    const publish=user=>watchers.forEach(w=>{if(w.user.uid===user.uid)w.fn(accounts[user.uid],false)});
    return {
     observe(fn){notify=fn;fn(null)},watch(user,fn){const w={user,fn};watchers.add(w);fn(accounts[user.uid],false);return ()=>watchers.delete(w)},
     async add(user,id,plan){if(accounts[user.uid][id])return false;accounts[user.uid][id]=structuredClone(plan);publish(user);return true},
     async edit(user,id,patch){if(window.failSave)throw Error('offline');Object.assign(accounts[user.uid][id],patch);publish(user)},
     async drop(user,id){if(window.failSave)throw Error('offline');delete accounts[user.uid][id];publish(user)},
     login(){window.testUser('first')},logout(){notify(null)},async read(){return {name:'Test student'}},async save(){},async remove(){notify(null)}
    }
   }
  `}));
  await page.goto('http://127.0.0.1:8766/#universities');
  await page.locator('#uni-list details').first().locator('summary').click();
  const name=(await page.locator('#uni-list details').first().locator('strong').innerText()).trim().split('\n')[0];
  const button=page.locator('#uni-list [data-university]').first(),unit=await button.getAttribute('data-university'),id='university-'+unit;
  await button.click();
  const notes=page.locator('[data-uni-track=notes]');
  await notes.fill('Private guest university note');await notes.blur();
  await page.locator('[data-uni-track=stage]').selectOption('Submitted');
  await page.reload();
  await notes.waitFor();assert.equal(await notes.inputValue(),'Private guest university note');
  assert.equal(await page.locator('[data-uni-track=stage]').inputValue(),'Submitted');
  await page.evaluate(()=>location.hash='universities');await page.fill('#uni-search',name);
  await page.locator('#uni-list details').first().locator('summary').click();
  assert.equal(await page.locator('#uni-list [data-university="'+unit+'"]').innerText(),'View plan');
  await page.locator('#uni-list [data-university="'+unit+'"]').click();await notes.waitFor();
  assert.equal(await notes.inputValue(),'Private guest university note');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(()=>{document.activeElement.blur();scrollTo(0,0)});
  for(const width of [320,1440]){await page.setViewportSize({width,height:900});await page.evaluate(()=>{document.activeElement.blur();scrollTo({top:0,behavior:'instant'})});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:'navora-university-tracker-'+width+'.png',fullPage:false,animations:'disabled'})}
  await page.setViewportSize({width:390,height:844});
  await page.click('#account-launch');await page.click('#google-login');await page.waitForSelector('#student-profile');await page.click('#account-close');
  assert.equal(await notes.count(),0,'Guest notes hidden on sign-in');
  page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Move guest university plans',exact:true}).click();
  await notes.waitFor();assert.equal(await notes.inputValue(),'Private guest university note');
  assert.equal(await page.evaluate(()=>localStorage.getItem('navora-university-applications')),'{}');
  await notes.fill('Only first account');await notes.blur();
  await page.waitForFunction(id=>window.testPlans.first[id]?.notes==='Only first account',id);
  await page.evaluate(()=>location.hash='colleges');await page.locator('[data-save="1"]').click();
  await page.locator('[data-uni-track=notes]').waitFor();
  assert.equal(await page.locator('.tracker-card').count(),2,'University and college plans coexist');
  await page.waitForFunction(()=>Object.keys(window.testPlans.first).length===2);
  await page.click('#ask-booboo');await page.fill('#booboo textarea','MIT aid');await page.press('#booboo textarea','Enter');await page.locator('#booboo-log').getByText(/Massachusetts Institute of Technology/).waitFor();
  await page.fill('#booboo textarea','What is next in my tracker?');await page.press('#booboo textarea','Enter');
  await page.locator('#booboo-log').getByText(name,{exact:false}).waitFor();
  assert.doesNotMatch(await page.innerText('#booboo-log'),/Only first account|Private guest university note|Choose Track on a college first/);
  await page.click('#booboo-close');
  await page.evaluate(()=>window.testUser('second'));
  await page.waitForFunction(()=>!document.querySelector('[data-uni-track=notes]'));
  assert.doesNotMatch(await page.locator('#university-tracker').innerText(),/Only first account/);
  await page.evaluate(()=>window.testUser('first'));await notes.waitFor();assert.equal(await notes.inputValue(),'Only first account');
  await page.evaluate(()=>window.failSave=true);await notes.fill('Retry this note');await notes.blur();
  await page.getByRole('button',{name:'Retry university sync',exact:true}).waitFor();
  assert.equal(await notes.inputValue(),'Retry this note');
  await page.evaluate(()=>window.failSave=false);await page.getByRole('button',{name:'Retry university sync',exact:true}).click();
  await page.waitForFunction(id=>window.testPlans.first[id]?.notes==='Retry this note',id);
  // Failed removals retain a readable copy of notes until retry succeeds.
  await page.evaluate(()=>window.failSave=true);page.once('dialog',d=>d.accept());await page.locator('#university-tracker').getByRole('button',{name:'Remove',exact:true}).click();
  await page.getByRole('button',{name:'Retry university sync',exact:true}).waitFor();assert.equal(await notes.inputValue(),'Retry this note');
  await page.evaluate(()=>window.failSave=false);await page.getByRole('button',{name:'Retry university sync',exact:true}).click();
  await page.waitForFunction(()=>!document.querySelector('[data-uni-track=notes]'));
  assert.deepEqual(errors,[]);
  console.log('Passed university tracking: guest persistence, account isolation, cloud writes, migration, retry, removal, private notes, Booboo context and mobile bounds.');
 }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
