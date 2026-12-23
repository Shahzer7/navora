const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const server=spawn('python3',['-m','http.server','8768','--bind','127.0.0.1'],{stdio:'ignore'});
(async()=>{
 let browser;
 try{
  browser=await chromium.launch();
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const target='https://navora-booboo.test.workers.dev/chat';
  await page.route('**/booboo-cloud-config.mjs*',r=>r.fulfill({contentType:'text/javascript',body:`export const endpoint=${JSON.stringify(target)}`}));
  await page.route('**/firebase-config.mjs*',r=>r.fulfill({contentType:'text/javascript',body:'export const firebaseConfig={};'}));
  await page.route('**/firebase-account.mjs*',r=>r.fulfill({contentType:'text/javascript',body:`export function connect(){let notify;return {
   observe(fn){notify=fn;window.finishGuestAuth=()=>fn(null)},
   login(){notify({uid:'mock-student',emailVerified:true,email:'private@example.invalid',displayName:'Private name',getIdToken:async()=>'test-only-id-token'})},
   logout(){notify(null)},async read(){return {name:'Private name',major:'Physics',year:'2027'}},
   watch(user,fn){fn({},false);return ()=>{}},async save(){}
  }}`}));
  let status=200,calls=0,payload,hold=false,finish,shared=false;
  await page.route(target,async r=>{
   calls++;assert.equal(r.request().headers().authorization,'Bearer test-only-id-token');
   payload=r.request().postDataJSON();
   assert.doesNotMatch(JSON.stringify(payload),/private@example|Private name|test-only-id-token/);if(!shared)assert.doesNotMatch(JSON.stringify(payload),/Physics|2027/);
   if(hold)await new Promise(resolve=>finish=resolve);
   await r.fulfill({status,contentType:'application/json',body:JSON.stringify(status===200?{text:'Keep the radio detail. <script>window.unsafe=true</script>',urls:['https://www.pomona.edu/admissions/paths-apply','https://www.hmc.edu/admission/apply/','https://www.amherst.edu/academiclife/departments','https://www.swarthmore.edu/academics','javascript:alert(1)']}:{error:'Internal secret must never appear'})}).catch(()=>{});
  });
  await page.goto('http://127.0.0.1:8768/');await page.locator('.college-card').first().waitFor();
  await page.click('#ask-booboo');await page.locator('#booboo[open]').waitFor();
  assert.equal(await page.locator('#booboo-cloud,#booboo-cloud-label').count(),0);
  assert.equal(await page.getAttribute('#booboo .boo-cat','src'),'booboo-avatar.webp');
  await page.evaluate(()=>window.finishGuestAuth());
  assert.ok(await page.locator('#booboo').evaluate(e=>e.open),'Resolving initial guest auth must not close the chat');
  const ask=async text=>{await page.fill('#booboo textarea',text);await page.press('#booboo textarea','Enter')};
  await ask('I am stuck on my essay.');
  await page.getByText('Sign in with Google to chat with Booboo.').waitFor();assert.equal(calls,0);
  await page.click('#booboo-close');await page.click('#account-launch');await page.click('#google-login');await page.locator('#student-profile').waitFor();await page.click('#account-close');
  await page.click('#ask-booboo');await ask('I repaired a radio. How should I start?');
  await page.getByText(/Keep the radio detail/).waitFor();assert.equal(calls,1);assert.equal(payload.consent,true);
  assert.equal(await page.evaluate(()=>window.unsafe),undefined,'Model text cannot execute markup');
  assert.equal(await page.getAttribute('#booboo-log a >> nth=0','href'),'https://www.pomona.edu/admissions/paths-apply');assert.equal(await page.locator('#booboo-log a').count(),4,'Both schools can show funding and program sources');
  await ask('What about the ending?');await page.waitForFunction(()=>!document.querySelector('#booboo-form button[type=submit]').disabled);
  assert.equal(payload.messages.length,3);assert.match(payload.messages[0].content,/repaired a radio/);assert.equal(payload.messages[1].role,'assistant');assert.doesNotMatch(payload.messages[1].content,/Admissions · pomona.edu/,'Source labels are not adviser conversation text');
  const beforeSharing=calls;await page.click('#booboo-preferences');
  assert.equal(calls,beforeSharing,'Adding preferences only edits the draft');
  const draft=await page.inputValue('#booboo-input');assert.match(draft,/Physics/);assert.match(draft,/2027/);assert.doesNotMatch(draft,/Private name|private@example/);
  shared=true;await page.press('#booboo-input','Enter');await page.waitForFunction(()=>!document.querySelector('#booboo-form button[type=submit]').disabled);
  assert.match(payload.messages.at(-1).content,/Physics/);
  status=429;await ask('One more question');await page.getByText(/Booboo is busy/).waitFor();
  assert.doesNotMatch(await page.innerText('#booboo-log'),/Internal secret/);
  status=503;await ask('Can you help now?');await page.getByText(/free daily allowance is used up/).waitFor();
  assert.doesNotMatch(JSON.stringify(payload.messages),/Booboo is busy|Sign in with Google to chat|free daily allowance is used up/,'Service errors must not become the adviser’s conversation context');
  assert.ok(await page.locator('#booboo').evaluate(e=>e.scrollWidth<=e.clientWidth));
  await page.setViewportSize({width:1440,height:900});assert.ok(await page.locator('#booboo').evaluate(e=>e.scrollWidth<=e.clientWidth));
  status=200;hold=true;await ask('A pending question');await page.waitForFunction(()=>!!document.querySelector('.reply-pending'));
  await page.click('#booboo-close');await page.click('#account-launch');await page.click('#logout');
  assert.equal(await page.innerText('#booboo-log'),'');finish?.();
  assert.deepEqual(errors,[]);
  console.log('Passed simplified signed-in chat, avatar, isolated payload, conversation continuity, safe text, quota errors, desktop/mobile bounds and cancellation on identity change. Network/model mocked; no live capacity claim.');
 }finally{await browser?.close();server.kill()}
})().catch(error=>{console.error(error);process.exitCode=1});
