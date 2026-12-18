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
  await page.locator('#city').selectOption('Lewiston');
  await page.waitForSelector('[data-college="19"]');assert.equal(await page.locator('.college-card').count(),1);
  await page.locator('.college-card .card-dates dd').first().click();
  assert.equal(await page.locator('.masthead nav .motif').count(),5);
  assert.equal(await page.locator('.filters .motif').count(),4);
  await page.locator('.plan-english summary').click();
  assert.match(await page.locator('.plan-english').innerText(),/Duolingo/);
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
  await page.locator('[data-save="1"]').click();
  await page.waitForSelector('.tracker-card');
  assert.equal(new URL(page.url()).hash,'#shortlist');
  await page.locator('[data-track="round"]').selectOption('regular_or_other');
  await page.locator('[data-track="stage"]').selectOption('Submitted');
  await page.locator('[data-track="due"]').fill('2027-01-01');
  await page.locator('[data-track="due"]').blur();
  await page.locator('[data-track="notes"]').fill('Check scholarship essay');
  await page.locator('[data-track="notes"]').blur();
  await page.reload();await page.waitForSelector('.tracker-card');
  assert.equal(await page.locator('[data-track="stage"]').inputValue(),'Submitted');
  assert.equal(await page.locator('[data-track="round"]').inputValue(),'regular_or_other');
  assert.equal(await page.locator('[data-track="due"]').inputValue(),'2027-01-01');
  assert.equal(await page.locator('[data-track="notes"]').inputValue(),'Check scholarship essay');
  for(const width of [390,320]){
   await page.setViewportSize({width,height:844});
   await page.goto('http://127.0.0.1:8765/#shortlist');await page.waitForSelector('.tracker-card');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`Tracker overflow at ${width}`);
   await page.goto('http://127.0.0.1:8765/#colleges');await page.waitForSelector('.college-card');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`Directory overflow at ${width}`);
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
