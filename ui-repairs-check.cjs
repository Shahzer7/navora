const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{existsSync}=require('node:fs'),{chromium}=require('playwright');
const server=spawn('python3',['-m','http.server','8770','--bind','127.0.0.1','--directory',existsSync('dist/index.html')?'dist':'.'],{stdio:'ignore'});
(async()=>{let browser;try{
 for(let i=0;i<40;i++){try{await fetch('http://127.0.0.1:8770');break}catch{await new Promise(r=>setTimeout(r,100))}}
 browser=await chromium.launch();const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/firebase-config.mjs*',r=>r.fulfill({contentType:'text/javascript',body:'export const firebaseConfig=null;'}));
 await page.route('**/booboo-cloud-config.mjs*',r=>r.fulfill({contentType:'text/javascript',body:"export const endpoint='';"}));
 await page.goto('http://127.0.0.1:8770/#funding');await page.locator('.funding-row').first().waitFor();await page.evaluate(()=>document.fonts.ready);
 const before=await page.evaluate(()=>{document.querySelector('.funding-row').dataset.probe='keep';return document.querySelector('#budget').offsetTop});
 await page.locator('.funding-row .details-link').first().click();
 await page.locator('#college-dialog summary').filter({hasText:'Annual cost & funding gap'}).click();await page.click('#open-budget');
 await page.waitForFunction(()=>document.activeElement.id==='annual-cost');
 assert.equal(await page.locator('.funding-row').count(),25,'Opening Funding gap must preserve Funding view');
 assert.equal(await page.getAttribute('.funding-row','data-probe'),'keep','Calculator navigation must not rebuild the list');
 assert.equal(await page.locator('#budget').evaluate(el=>el.offsetTop),before,'The calculator must not jump when its link opens');
 assert.equal(await page.locator('#budget-form').evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
 assert.equal(await page.locator('#budget').evaluate(el=>el.classList.contains('reveal-pending')),false);
 await page.fill('#annual-cost','100000');await page.fill('#family-budget','5000');await page.locator('#budget-form button').click();assert.match(await page.innerText('#budget-result'),/95,000/);
 // Enlarged funding fields must stay inside their form, including the input's intrinsic width.
 await page.setViewportSize({width:768,height:900});await page.evaluate(()=>document.documentElement.style.zoom='2');
 assert.ok(await page.locator('#budget-form').evaluate(form=>{const box=form.getBoundingClientRect();return [...form.querySelectorAll('input')].every(input=>{const r=input.getBoundingClientRect();return r.left>=box.left-1&&r.right<=box.right+1})}),'Funding inputs fit at 200% CSS zoom');
 await page.evaluate(()=>document.documentElement.style.zoom='1');
 assert.equal(await page.locator('#mentor-help').evaluate(el=>el.previousElementSibling.getAttribute('href')),'#shortlist');
 for(const width of [320,390,768,1024,1440]){await page.setViewportSize({width,height:900});const fits=await page.locator('.masthead nav').evaluate(el=>{const b=el.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&el.scrollWidth<=el.clientWidth+1});assert.ok(fits,'Navigation fits at '+width+'px')}
 await page.click('#mentor-help');await page.locator('#booboo[open]').waitFor();assert.equal(await page.evaluate(()=>sessionStorage.getItem('navora-booboo-intro-seen')),'1');await page.click('#booboo-close');
 await page.click('#school-types a[href="#universities"]');await page.locator('#uni-list>details').first().waitFor();
 assert.equal(await page.getAttribute('#school-types a[href="#universities"]','aria-current'),'page');
 assert.equal(await page.getAttribute('#school-types a[href="#colleges"]','aria-current'),null);
 assert.equal(await page.locator('#school-types [aria-pressed]').count(),0,'Directory navigation uses link semantics');
 while(await page.locator('#uni-more').isVisible())await page.click('#uni-more');
 assert.equal(await page.locator('#uni-list summary b img').count(),200,'Every university has a packaged logo');
 const loaded=await page.locator('#uni-list').evaluate(async el=>{const images=[...el.querySelectorAll('summary b img')];images.forEach(img=>img.loading='eager');return Promise.all(images.map(img=>img.decode().then(()=>img.naturalWidth>0,()=>false)))});
 assert.ok(loaded.every(Boolean),'All 200 university logos decode successfully');
 assert.equal(await page.locator('link[href^="logos-"]').count(),0,'LAC logos no longer depend on delayed CSS batches');
 const {universityPrograms}=await import(process.cwd()+'/university-programs.mjs');
 await page.click('#uni-advanced-summary');await page.selectOption('#uni-evidence','programs');assert.match(await page.innerText('#uni-count'),new RegExp('^'+Object.keys(universityPrograms).length+' universities'));await page.selectOption('#uni-evidence','');
 await page.fill('#uni-search','Nursing');
 const penn=page.locator('#uni-list>details').filter({hasText:'University of Pennsylvania'});await penn.locator('summary').click();
 assert.match(await penn.innerText(),/Recorded majors · Nursing/);assert.equal(await penn.getByRole('link',{name:'Undergraduate program selections'}).getAttribute('href'),'https://www.nursing.upenn.edu/bachelor-of-science-in-nursing-bsn/');
 await page.goto('http://127.0.0.1:8770/universities/166683/');assert.match(await page.innerText('main'),/Computer Science and Engineering/);assert.match(await page.innerText('main'),/not a complete catalog/);

 const loading=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'});let release,seen;const requested=new Promise(resolve=>seen=resolve);
 await loading.route('**/firebase-config.mjs*',r=>r.fulfill({contentType:'text/javascript',body:'export const firebaseConfig=null;'}));
 await loading.route('**/colleges.json*',async r=>{await new Promise(resolve=>{release=resolve;seen()});await r.continue()});
 await loading.goto('http://127.0.0.1:8770/');await requested;await loading.evaluate(()=>document.fonts.ready);
 assert.ok(await loading.locator('#budget').evaluate(el=>el.getBoundingClientRect().top>=innerHeight),'Loading reserves directory space instead of flashing the funding form');
 release();await loading.locator('.college-card').first().waitFor();await loading.close();
 assert.deepEqual(errors,[]);console.log('Passed Funding gap stability, transparent calculator, mentor navigation, mobile bounds and all 200 university logo loads.');
}finally{await browser?.close();server.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
