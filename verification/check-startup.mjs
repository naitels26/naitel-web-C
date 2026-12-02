import {chromium} from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import {createLandingServer} from '../server.mjs';
import assert from 'node:assert/strict';
const server=createLandingServer({apiKey:null,sendContact:null});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({channel:'msedge',headless:true});
try {
 const open=async options=>{const context=await browser.newContext(options);await context.route('https://**/*',r=>r.fulfill({status:200,body:''}));const page=await context.newPage();return {context,page};};
 for(const [width,height] of [[1440,900],[390,844],[320,568]]) {
  const {context,page}=await open({viewport:{width,height}});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.locator('#startupIntro').waitFor({state:'visible'});assert.equal(await page.locator('.hero').evaluate(e=>e.inert),true);assert.equal(await page.locator('.hero').getAttribute('data-autoplay-state'),'paused');
  await page.waitForTimeout(650);await page.screenshot({path:`verification/startup-${width}.png`});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.waitForFunction(()=>document.querySelector('#startupIntro').classList.contains('is-leaving'));
  await page.waitForTimeout(420);
  assert.equal(await page.locator('.hero').evaluate(e=>e.inert),true);
  assert.match(await page.locator('#startupIntro').evaluate(e=>getComputedStyle(e).clipPath),/^polygon\(/);
  assert.match(await page.locator('.startup-wave-front').getAttribute('d'),/^M.*L/);
  assert.equal(await page.locator('.header').isVisible(),true);
  await page.screenshot({path:`verification/startup-transition-${width}.png`});
  await page.locator('#startupIntro').waitFor({state:'hidden'});assert.equal(await page.locator('.hero').evaluate(e=>e.inert),false);assert.equal(await page.locator('.hero').getAttribute('data-autoplay-state'),'running');
  assert.equal(await page.locator('.slide.active').getAttribute('data-slide'),'0');await page.locator('#cookieReject').click();await page.locator('.slide.active .cta').click();assert.equal(await page.locator('#contactReason').inputValue(),'connectivity');assert.deepEqual(errors,[]);
  console.log(`PASS ${width}x${height}: dark intro, paused carousel, automatic dismissal, contact, no overflow/errors`);await context.close();
 }
 for(const action of ['skip','escape','reduce','reduce-during-exit']) {
  const {context,page}=await open({viewport:{width:390,height:844}});await page.goto(base,{waitUntil:'domcontentloaded'});await page.locator('#startupIntro').waitFor({state:'visible'});
  if(action==='skip')await page.locator('#startupSkip').click();else if(action==='escape')await page.keyboard.press('Escape');else {if(action==='reduce-during-exit')await page.waitForFunction(()=>document.querySelector('#startupIntro').classList.contains('is-leaving'));await page.emulateMedia({reducedMotion:'reduce'});}
  await page.locator('#startupIntro').waitFor({state:'hidden'});assert.equal(await page.locator('.hero').evaluate(e=>e.inert),false);console.log('PASS intro dismissal: '+action);await context.close();
 }
 for(const options of [{reducedMotion:'reduce'},{javaScriptEnabled:false}]) {
  const {context,page}=await open(options);await page.goto(base,{waitUntil:'domcontentloaded'});assert.equal(await page.locator('#startupIntro').isVisible(),false);assert.equal(await page.locator('.header').isVisible(),true);assert.equal(await page.locator('.hero').evaluate(e=>e.inert),false);await context.close();
 }
 const {context,page}=await open({});await page.goto(base+'/#contacto');assert.equal(await page.locator('#startupIntro').isVisible(),false);assert.equal(await page.locator('#contacto').getAttribute('aria-hidden'),'false');await context.close();console.log('PASS reduced motion, no-JS fallback, contact deep link');
}finally{await browser.close();await new Promise(r=>server.close(r));}
