const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.NAVORA_URL||'http://127.0.0.1:8781/';
(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'});
 try{
  for(const width of [320,390,768,1440]){
   const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   for(const route of ['#colleges','#deadlines','#funding','#data','#shortlist','#universities','colleges/pomona-college/','universities/186131/','privacy.html']){
    const response=await page.goto(new URL(route,base).href);
    assert.ok(!response||response.ok(),route+' responds');
    await page.evaluate(()=>document.fonts.ready);
    if(route==='#universities'){
     await page.locator('#uni-list summary').first().waitFor();
     await page.fill('#uni-search','Princeton');
     await page.locator('#uni-list summary').first().click();
     assert.match(await page.locator('#uni-list').innerText(),/International funding/);
     await page.fill('#uni-search','nonexistent-school-zzzz');
     assert.ok(await page.locator('#uni-empty').isVisible());
     await page.click('#uni-reset');
     assert.match(await page.locator('#uni-count').innerText(),/^200 universities/);
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' fits '+width);
   }
   await page.goto(base+'#universities');await page.locator('#uni-list summary').first().waitFor();
   if(width<=720){
    await page.click('#navigation-toggle');assert.ok(await page.locator('#main-navigation').isVisible());
    await page.keyboard.press('Escape');assert.equal(await page.getAttribute('#navigation-toggle','aria-expanded'),'false');
    await page.click('#navigation-toggle');
   }
   await page.click('#mentor-help');await page.locator('#booboo[open]').waitFor();
   assert.ok(await page.locator('#booboo').evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1}),'chat fits '+width);
   await page.click('#booboo-close');
   if(width<=720)await page.click('#navigation-toggle');
   await page.click('#account-launch');
   assert.ok(await page.locator('dialog[open]').count(),'account opens');
   await page.keyboard.press('Escape');
   assert.deepEqual(errors,[],'No JavaScript errors at '+width);
   await page.screenshot({path:'/tmp/navora-design-'+width+'.png'});
   await page.close();console.log('Passed directory, profiles, empty/reset, navigation, account and chat at '+width+'px');
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
