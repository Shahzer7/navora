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
  // Temporary visual audit of the public Pages deployment, using fresh contexts.
  for(const width of [1366,390]){
   const live=await browser.newPage({viewport:{width,height:850},isMobile:width<600,hasTouch:width<600,deviceScaleFactor:width<600?1:0.68,reducedMotion:'reduce'});
   await live.goto('https://shahzer7.github.io/navora/?audit='+Date.now(),{waitUntil:'networkidle'});
   for(let attempt=0;attempt<15&&!await live.locator('script[src*="live2"]').count();attempt++){
    await live.waitForTimeout(5000);
    await live.goto('https://shahzer7.github.io/navora/?audit='+Date.now(),{waitUntil:'networkidle'});
   }
   console.log('Public revision',await live.locator('script[type=module]').first().getAttribute('src'));
   await live.waitForSelector('.college-card');
   await live.evaluate(()=>document.fonts.ready);
   async function capture(label){
    const shot=await live.screenshot({type:'jpeg',quality:65,animations:'disabled'});
    console.log('VIEW'+width+label+' '+shot.toString('base64'));
   }
   await capture('home');
   await live.locator('[data-college="2"]').click();
   await capture('profile');
   await live.keyboard.press('Escape');
   for(const id of ['funding','data','deadlines','shortlist']){
    await live.locator('nav a[href="#'+id+'"]').click();
    await live.waitForSelector('nav a[href="#'+id+'"][aria-current]');
    console.log('WIDTH',width,id,await live.evaluate(()=>document.documentElement.scrollWidth));
    await capture(id);
   }
   await live.close();
  }
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:8765');await page.waitForSelector('.college-card');
  assert.equal(await page.locator('.college-card').count(),25);
  assert.equal(await page.locator('[download]').count(),0);
  assert.deepEqual(await page.locator('.college-card').first().locator('dt').allTextContents(),['ED I','ED II','EA I','EA II','RD']);
  await page.click('nav a[href="#shortlist"]');
  await page.waitForSelector('.empty-tracker');
  assert.ok(await page.locator('#order').isHidden());
  await page.click('[data-empty-reset]');
  await page.waitForSelector('.college-card');
  const pomona=page.locator('[data-college="2"]');
  await page.evaluate(()=>document.fonts.ready);
  assert.ok(await page.evaluate(()=>[...document.fonts].some(f=>f.family.includes('Navora Tulip')&&f.style==='normal'&&f.status==='loaded')));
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
  const berry='rgb(162, 29, 104)';
  assert.equal(await colorOf('.masthead nav a[aria-current]'),berry);
  assert.equal(await colorOf('.budget-form button','backgroundColor'),berry);
  assert.equal(await colorOf('body','backgroundColor'),'rgb(255, 250, 252)');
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
   assert.equal(await colorOf('#filter-toggle'),berry);
   assert.ok(await page.locator('.college-card .save-button').first().evaluate(e=>e.offsetHeight>=44));
   await page.locator('#filter-toggle').click();
   await page.locator('[data-college="2"]').click();
   await page.waitForSelector('dialog[open]');
   assert.ok(await page.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1),'Mobile profile overflow');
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
  console.log('Passed browser checks: cards, city/round filters, CDS links, modal, tracker persistence, no downloads, mobile bounds, glass and reduced motion.');
 }finally{await browser?.close();server.kill();}
})().catch(error=>{console.error(error);process.exitCode=1;});
