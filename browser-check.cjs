const assert=require('node:assert/strict');
const {existsSync}=require('node:fs');
const {spawn}=require('node:child_process');
const {chromium}=require('playwright');
const root=existsSync('dist/index.html')?'dist':'.';
const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
(async()=>{
 let browser;
 try{
  for(let i=0;i<50;i++){try{await fetch('http://127.0.0.1:8765');break;}catch{await new Promise(r=>setTimeout(r,100));}}
  browser=await chromium.launch();
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:8765');await page.waitForSelector('.college-card');
  assert.equal(await page.locator('.college-card').count(),25);
  assert.equal(await page.locator('[download]').count(),0);
  assert.deepEqual(await page.locator('.college-card').first().locator('dt').allTextContents(),['ED I','ED II','EA I','EA II','RD']);
  await page.click('#school-types a[href="#universities"]');
  await page.waitForSelector('#uni-list summary');
  assert.equal(await page.locator('#uni-list summary').count(),25);
  await page.click('#uni-more');
  assert.equal(await page.locator('#uni-list summary').count(),50);
  assert.equal(await page.locator('#uni-advanced').getAttribute('open'),null);
  await page.locator('#uni-advanced summary').click();
  await page.selectOption('#uni-evidence','aid');
  assert.ok((await page.locator('#uni-list summary').count())>0);
  assert.match(page.url(),/u-evidence=aid/);
  await page.reload();await page.waitForSelector('#uni-list summary');
  assert.equal(await page.locator('#uni-advanced').evaluate(el=>el.open),true,'Applied filters remain visible after reload');
  assert.equal(await page.inputValue('#uni-evidence'),'aid');
  await page.selectOption('#uni-evidence','');
  await page.fill('#uni-search','MIT');
  assert.equal(await page.locator('#uni-list summary').count(),1);
  await page.fill('#uni-search','Princeton');
  assert.ok(await page.locator('#uni-more').isHidden());
  assert.ok(await page.locator('#budget').isHidden());
  assert.ok(await page.locator('#about').isHidden());
  await page.click('#uni-list summary');
  assert.match(await page.innerText('#uni-list'),/REA\s+11\/1\/2026/);
  await page.setViewportSize({width:320,height:844});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.setViewportSize({width:1440,height:1000});
  await page.click('#school-types a[href="#colleges"]');
  await page.click('nav a[href="#shortlist"]');
  await page.waitForSelector('.empty-tracker');
  assert.ok(await page.locator('#order').isHidden());
  await page.click('[data-empty-reset]');
  await page.waitForSelector('.college-card');
  await page.locator('[data-college="1"]').click();
  assert.deepEqual(await page.locator('.facts dt').allTextContents(),['SAT','International aid']);
  await page.keyboard.press('Escape');
  await page.click('nav a[href="#deadlines"]');
  await page.waitForSelector('.deadlines-table');
  await page.waitForFunction(()=>{
    const el=document.querySelector('.deadlines-table tbody td');
    if(!el?.offsetWidth)return false;
    const range=document.createRange();
    range.selectNodeContents(el);
    return range.getClientRects().length===1;
  },null,{timeout:5000});
  await page.click('nav a[href="#colleges"]');
  await page.waitForSelector('.college-card');
  const pomona=page.locator('[data-college="2"]');
  await page.evaluate(()=>document.fonts.ready);
  assert.ok(await page.evaluate(()=>[...document.fonts].some(f=>f.family.includes('Shavora Tulip')&&f.style==='normal'&&f.status==='loaded')));
  assert.equal(await pomona.locator('xpath=ancestor::article').locator('.card-dates .round-off').count(),2);
  await page.click('#spread');
  assert.equal(await page.getAttribute('#spread','aria-pressed'),'true');
  const [first,second]=await page.locator('.college-card').evaluateAll(cards=>cards.slice(0,2).map(el=>el.getBoundingClientRect().top));
  assert.equal(first,second);
  assert.ok(await page.locator('.card-dates dt').first().isVisible());
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.click('#spread');
  assert.ok(await page.locator('.column-head').isVisible());
  const checkedMarks=new Set();
  const markOffset=button=>{
    const name=button.getBoundingClientRect();
    const logo=button.querySelector('.campus-mark').getBoundingClientRect();
    return [logo.left-name.left,logo.top-name.top,logo.width,logo.height];
  };
  await page.addStyleTag({content:'html{scroll-behavior:auto!important}'});
  for(;;){
    for(const button of await page.locator('.college-card .college-title').all()){
      const rank=await button.getAttribute('data-college');
      const start=await button.evaluate(markOffset);
      await button.hover();
      assert.deepEqual(await button.evaluate(markOffset),start,'Logo moved on hover at rank '+rank);
      assert.ok(start[0]+start[2]<=0,'Logo overlaps title at rank '+rank);
      checkedMarks.add(rank);
    }
    if(await page.locator('#next').isDisabled())break;
    await page.locator('#next').click();
  }
  assert.equal(checkedMarks.size,200);
  console.log('Passed hover and logo spacing checks for all 200 colleges.');
  await page.locator('#filter-toggle').click();
  await page.locator('#city').selectOption('Lewiston');
  await page.waitForSelector('[data-college="19"]');assert.equal(await page.locator('.college-card').count(),1);
  await page.locator('.college-card .card-dates dd').first().click();
  assert.equal(await page.locator('.masthead nav .motif').count(),5);
  assert.equal(await page.locator('.filters .motif').count(),4);
  await page.locator('.plan-english summary').click();
  assert.match(await page.locator('.plan-english').innerText(),/Duolingo/);
  assert.match(await page.locator('.language-waiver').innerText(),/native language/);
  const visa=page.locator('summary').filter({hasText:'Visa & I-20'});
  await visa.click();
  assert.match(await visa.locator('..').innerText(),/international office/);
  await page.locator('summary').filter({hasText:'Estimate family costs'}).click();
  await page.fill('#family-cost [name=cost]','90000');
  await page.fill('#family-cost [name=grants]','60000');
  await page.click('#family-cost button');
  assert.match(await page.innerText('#family-cost output'),/30,000/);
  await page.waitForSelector('dialog[open]');
  assert.match(await page.locator('#college-content').innerText(),/By February 6/);
  assert.ok(await page.locator('.detail-actions a').filter({hasText:'Common Data Set'}).count());
  await page.keyboard.press('Escape');
  await page.locator('#reset').click();
  await page.locator('[aria-controls="profile-panel"]').click();
  await page.fill('#my-profile [name=gpa]','4');
  await page.check('#my-profile [name=strict]');
  await page.click('#my-profile [type=submit]');
  assert.equal(await page.locator('.college-card').count(),25);
  assert.match(await page.innerText('#match-count'),/^37 meet all benchmarks/);
  assert.ok(!page.url().includes('gpa'));
  await page.click('#my-profile [type=reset]');
  await page.locator('[aria-controls="profile-panel"]').click();
  assert.ok(await page.locator('#subject-search').isHidden());
  await page.locator('[aria-controls="major-panel"]').click();
  await page.fill('#subject-search','computer sci');
  await page.locator('#major').selectOption('Computer Science');
  assert.ok(await page.locator('[data-college="1"]').count());
  await page.locator('#reset').click();
  await page.locator('[data-save="1"]').click();
  await page.waitForSelector('.tracker-card');
  assert.equal(new URL(page.url()).hash,'#shortlist');
  assert.equal(await page.innerText('#page-title'),'My applications');
  await page.locator('[data-track="round"]').selectOption('regular_or_other');
  await page.locator('[data-track="stage"]').selectOption('Submitted');
  await page.locator('[data-track="due"]').fill('2027-01-01');
  await page.locator('[data-track="due"]').blur();
  await page.locator('[data-track="notes"]').fill('Check scholarship essay');
  await page.locator('[data-track="notes"]').blur();
  await page.locator('[data-track="tasks"]').first().check();
  await page.reload();await page.waitForSelector('.tracker-card');
  assert.equal(await page.locator('[data-track="stage"]').inputValue(),'Submitted');
  assert.equal(await page.locator('[data-track="round"]').inputValue(),'regular_or_other');
  assert.equal(await page.locator('[data-track="due"]').inputValue(),'2027-01-01');
  assert.equal(await page.locator('[data-track="notes"]').inputValue(),'Check scholarship essay');
  assert.ok(await page.locator('[data-track="tasks"]').first().isChecked());
  await page.goto('http://127.0.0.1:8765/?college=pomona-college');
  await page.waitForSelector('dialog[open]');
  assert.match(await page.title(),/Pomona College/);
  assert.equal(await page.locator('.facts dt').count(),0);
  assert.match(await page.innerText('.missing-data'),/SAT, GPA, International aid/);
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!location.search.includes('college='));
  await page.keyboard.press('Control+k');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'search');
  await page.fill('#search','CS Pomona');
  await page.locator('[data-save="2"]').click();
  await page.locator('#reset').click();
  await page.locator('[data-compare]').first().check();
  await page.locator('[data-compare]').last().check();
  assert.equal(await page.locator('.match-table thead th').count(),3);
  await page.locator('.masthead a[href="#colleges"]').last().click();
  await page.waitForSelector('.college-card');
  await page.selectOption('#order','name');
  assert.ok(new URL(page.url()).searchParams.get('order')==='name');
  await page.click('#filter-toggle');
  await page.check('#complete');
  assert.equal(await page.locator('.college-card').count(),17);
  await page.click('[data-clear="complete"]');
  await page.selectOption('#rank','25');
  await page.click('[data-clear="rank"]');
  assert.equal(await page.inputValue('#rank'),'');
  await page.click('#reset');
  const colorOf=(selector,prop='color')=>page.locator(selector).first().evaluate(async(e,k)=>{
    await Promise.all(e.getAnimations().filter(a=>a instanceof CSSTransition).map(a=>a.finished));
    return getComputedStyle(e)[k];
  },prop);
  const contrast=(a,b)=>{
   const luminance=color=>color.match(/\d+/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
   const [x,y]=[luminance(a),luminance(b)].sort((x,y)=>y-x);return (x+.05)/(y+.05);
  };
  const pageBackground=await colorOf('body','backgroundColor');
  assert.ok(contrast(await colorOf('.masthead nav a[aria-current]'),pageBackground)>=4.5,'Navigation text contrast');
  assert.ok(contrast(await colorOf('.budget-form button'),await colorOf('.budget-form button','backgroundColor'))>=4.5,'Action text contrast');
  assert.equal(await colorOf('body','backgroundImage'),'none','Quiet reading background');
  for(const width of [390,320]){
   await page.setViewportSize({width,height:844});
   for(const path of ['#funding','#deadlines','#data','directory.html']){
     await page.goto('http://127.0.0.1:8765/'+path);
     await page.waitForSelector(path==='directory.html'?'article':'#results[aria-busy="false"]');
     await page.evaluate(()=>document.fonts.ready);
     if(path==='#data'||path==='#funding'){
       const logo=page.locator('#results .college-title .campus-mark').first();
       assert.ok(await logo.evaluate(el=>el.offsetWidth>=32 && el.offsetHeight>=32));
     }
     const overflow=await page.evaluate(()=>{
       if(document.documentElement.scrollWidth<=innerWidth)return [];
       return [...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1)
         .slice(0,5).map(e=>[e.tagName,e.className,e.getBoundingClientRect().right]);
     });
     assert.deepEqual(overflow,[],path+' overflow at '+width+': '+JSON.stringify(overflow));
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,path+' overflow at '+width);
   }
   await page.goto('http://127.0.0.1:8765/#shortlist');await page.waitForSelector('.tracker-card');
   assert.ok(await page.locator('#saved-count').evaluate(el=>getComputedStyle(el).position==='static'));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`Tracker overflow at ${width}`);
   await page.goto('http://127.0.0.1:8765/#colleges');await page.waitForSelector('.college-card');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`Directory overflow at ${width}`);
   assert.ok(await page.locator('#spread').isHidden());
   assert.ok(await page.locator('.card-dates dt').first().isVisible());
   await page.locator('#filter-toggle').click();
   assert.ok(await page.locator('#round').isVisible());
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Expanded filters overflow');
   assert.ok(contrast(await colorOf('#filter-toggle'),pageBackground)>=4.5,'Filter text contrast');
   assert.ok(await page.locator('.college-card .save-button').first().evaluate(e=>e.offsetHeight>=44));
   await page.locator('#apply-filters').click();
   assert.equal(await page.locator('#filter-toggle').getAttribute('aria-expanded'),'false');
   await page.locator('[data-college="2"]').click();
   await page.waitForSelector('dialog[open]');
   assert.ok(await page.locator('#college-dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1),'Mobile profile overflow');
   for(const [label,selector]of [['English','.plan-english'],['Documents','.applicant-guide>.detail-section'],['CDS','#college-content>details.detail-section'],['Sources','#college-content>details.detail-section:last-child']]){
    await page.locator('[data-profile-jump="'+label+'"]').click();
    assert.ok(await page.locator(selector).first().evaluate(el=>el.open),'Profile jump opens '+label);
    assert.ok(await page.locator(selector).first().locator('summary').evaluate(el=>el===document.activeElement),'Profile jump focuses '+label);
   }
   await page.keyboard.press('Escape');
   await page.goto('http://127.0.0.1:8765/colleges/pomona-college/');
   assert.match(await page.locator('h1').innerText(),/Pomona College/);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Standalone profile overflow');
   await page.goto('http://127.0.0.1:8765/#colleges');await page.waitForSelector('.college-card');
   await page.screenshot({path:`navora-mobile-${width}.png`,fullPage:true});
  }
  assert.match(await page.locator('.filters').evaluate(e=>getComputedStyle(e).backdropFilter),/blur\(18px\)/);
  await page.locator('#filter-toggle').click();
  await page.locator('#round').selectOption('ed_ii');
  await page.reload();await page.waitForSelector('.college-card');assert.equal(await page.locator('#round').inputValue(),'ed_ii');
  await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('.intro-main h1').evaluate(e=>getComputedStyle(e).animationName),'none');
  assert.deepEqual(errors,[]);
  // Isolate profile UI tests from production credentials and student records.
  const student=await browser.newPage({viewport:{width:320,height:800}});
  await student.route('**/booboo-cloud-config.mjs*',r=>r.fulfill({contentType:'text/javascript',body:"export const endpoint='';"}));
  await student.route('**/firebase-config.mjs*',route=>route.fulfill({contentType:'text/javascript',body:'export const firebaseConfig={};'}));
  await student.route('**/firebase-account.mjs*',route=>route.fulfill({contentType:'text/javascript',body:`
    export function connect(){
      let notify,record;const receives=new Set(),plans={};
      return {
        observe(fn){notify=fn;fn(null)},
        watch(user,callback){receives.add(callback);callback(plans,false);return ()=>receives.delete(callback)},
        async add(user,id,plan){if(plans[id])return false;plans[id]=plan;receives.forEach(fn=>fn(plans,false));return true},
        async edit(user,id,patch){Object.assign(plans[id],patch);receives.forEach(fn=>fn(plans,false))},
        async drop(user,id){delete plans[id];receives.forEach(fn=>fn(plans,false))},
        login(){return notify({uid:'test',displayName:'Alex',email:'alex@example.org'})},
        async read(){return record},
        async save(user,data){record=data},
        logout(){return notify(null)},
        remove(){record=null;return notify(null)}
      }
    }
  `}));
  await student.goto('http://127.0.0.1:8765/');
  await student.click('#account-launch');
  await student.click('#google-login');
  await student.waitForSelector('#student-profile');
  assert.equal(await student.inputValue('#student-profile [name=name]'),'Alex');
  assert.ok(await student.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.querySelector('#account').scrollWidth<=document.querySelector('#account').clientWidth));
  await student.fill('#student-profile [name=major]','Biology');
  await student.click('#student-profile [type=submit]');
  await student.getByText('Profile saved.').waitFor();
  await student.click('#account-close');
  await student.click('[data-save="1"]');
  await student.fill('[data-track=notes]','Account only');
  await student.locator('[data-track=notes]').blur();
  await student.selectOption('[data-track=stage]','Submitted');
  assert.equal(await student.evaluate(()=>localStorage.getItem('navora-applications')),null);
  assert.equal(await student.evaluate(()=>localStorage.getItem('navora-shortlist')),'[]');
  await student.evaluate(()=>Object.defineProperty(window,'LanguageModel',{configurable:true,value:{
   availability:async()=>'available',
   create:async()=>({async *promptStreaming(question){window.coachPrompt=question;yield 'Absolutely! **Test coaching**';await new Promise(done=>window.finishReply=done);yield ' reply';yield '{"review_focus":"example"}'},destroy(){window.destroyed=true}})
  }}));
  await student.click('#ask-booboo');
  await student.getByText(/Hi Alex!.*Biology/).waitFor();
  await student.click('#booboo-starters button:first-child');
  await student.locator('#booboo-log').getByText(/Submitted/).waitFor();
  assert.ok(!(await student.innerText('#booboo-log')).includes('Account only'));
  await student.fill('#booboo textarea','Pomona deadlines');
  await student.press('#booboo textarea','Enter');
  await student.locator('#booboo-log').getByText(/Pomona College/).waitFor();
  assert.ok(await student.locator('#booboo').evaluate(el=>el.scrollWidth<=el.clientWidth));
  for(const selector of ['#booboo-log .question','#booboo-log p:not(.question)','#booboo-log a']){
   assert.equal(await student.locator(selector).first().evaluate(el=>getComputedStyle(el).fontSize),'12px');
  }
  assert.equal(await student.locator('#booboo-coach,#booboo-clear').count(),0);
  await student.fill('#booboo textarea','can u help to review my essay');
  await student.press('#booboo textarea','Enter');
  await student.getByText(/Paste your draft here/).waitFor();
  await student.fill('#booboo textarea','My first attempt to grow basil failed. I went back to the garden each morning and kept a notebook about the soil.');

  await student.press('#booboo textarea','Enter');
  await student.getByText(/Test coaching/).waitFor();
  await student.evaluate(()=>window.finishReply());
  await student.getByText(/Test coaching reply/).waitFor();
  assert.doesNotMatch(await student.innerText('#booboo-log'),/review_focus|Absolutely!|On-device AI ·|\*\*|Pick a moment when/);
  const promptText=await student.evaluate(()=>window.coachPrompt);
  assert.match(promptText,/Biology/);
  assert.match(promptText,/Student: /,'Writing coach receives prior student turns');
  assert.match(promptText,/Booboo: /,'Writing coach receives prior assistant turns');
  assert.doesNotMatch(promptText,/Account only|Alex|example.org/);
  await student.click('#booboo-history');
  await student.click('#booboo-threads button');
  assert.equal(await student.innerText('#booboo-log'),'');
  await student.click('#booboo-history');
  await student.locator('#booboo-threads button').last().click();
  assert.match(await student.innerText('#booboo-log'),/Test coaching reply/);
  await student.click('#booboo-close');
  await student.click('#account-launch');
  await student.click('#logout');
  assert.equal(await student.innerText('#booboo-log'),'');
  assert.ok(await student.evaluate(()=>window.destroyed));
  assert.equal(await student.locator('.tracker-card').count(),0);
  await student.click('#google-login');
  assert.equal(await student.inputValue('#student-profile [name=major]'),'Biology');
  assert.equal(await student.inputValue('[data-track=notes]'),'Account only');
  assert.equal(await student.inputValue('[data-track=stage]'),'Submitted');
  await student.click('#account-close');
  student.once('dialog',prompt=>prompt.accept());
  await student.click('[data-remove]');
  await student.waitForSelector('.empty-tracker');
  await student.click('#account-launch');
  await student.click('#logout');
  await student.click('#account-close');
  await student.click('[data-empty-reset]');
  await student.click('[data-save="2"]');
  await student.fill('[data-track=notes]','Guest note');
  await student.locator('[data-track=notes]').blur();
  await student.click('#account-launch');
  await student.click('#google-login');
  assert.equal(await student.locator('.tracker-card').count(),0);
  student.once('dialog',prompt=>prompt.accept());
  await student.click('#move-guest');
  await student.getByText('Guest plans moved.').waitFor();
  assert.equal(await student.inputValue('[data-track=notes]'),'Guest note');
  assert.equal(await student.evaluate(()=>localStorage.getItem('navora-applications')),'{}');
  await student.fill('#student-profile [name=name]','Alexandra');
  await student.click('#student-profile [type=submit]');
  await student.getByText('Profile saved.').waitFor();
  student.once('dialog',prompt=>prompt.accept());
  await student.click('#delete-account');
  await student.waitForSelector('#google-login');
  await student.close();
  console.log('Passed browser checks: cards, city/round filters, CDS links, modal, tracker persistence, no downloads, mobile bounds, glass and reduced motion.');
 }finally{await browser?.close();server.kill();}
})().catch(error=>{console.error(error);process.exitCode=1;});
