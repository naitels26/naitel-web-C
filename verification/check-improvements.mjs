import {chromium} from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import {createLandingServer} from '../server.mjs';
import assert from 'node:assert/strict';
const server=createLandingServer({apiKey:null,sendContact:null});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:'msedge',headless:true});
try {
 for(const [width,height] of [[1440,900],[390,844],[320,568],[844,390]]) {
  const context=await browser.newContext({viewport:{width,height}});await context.route('https://**/*',r=>r.fulfill({status:200,body:''}));const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}`);await page.locator('#cookieReject').click();
  assert.equal(await page.locator('.slide').count(),9);assert.equal(await page.locator('.growth-slide,.overview-slide,.software-slide').count(),0);
  const visit=async index=>{await page.locator('#solutionsToggle').click();await page.locator(`#solutionsList [data-target-slide="${index}"]`).click();};
  for(const lang of ['es','en']) {
   await page.locator(`[data-lang="${lang}"]`).click();
   for(const [index,service] of ['connectivity','ot','security','energy','datacenter','engineering'].entries()) {
    await visit(index);await page.locator('.slide.active .cta').click();
    assert.equal(await page.locator('#contacto').getAttribute('aria-hidden'),'false');assert.equal(await page.locator('#contactReason').inputValue(),service);assert.equal(await page.locator('#siteAssistant').evaluate(e=>e.open),false);
   }
  }
  await page.locator('[data-lang="es"]').click();await visit(5);await page.locator('.engineering-building-slide .cta').focus();await page.waitForTimeout(400);
  const roof=page.locator('.exploded-storey').first();assert.equal(await roof.evaluate(e=>e.getAnimations()[0].effect.getTiming().iterations),1);
  await page.locator('.exploded-storey').evaluateAll(nodes=>nodes.forEach(e=>e.getAnimations().forEach(a=>{a.pause();a.currentTime=4500;})));
  assert.ok(await roof.evaluate(e=>new DOMMatrix(getComputedStyle(e).transform).m42 < -149));
  assert.deepEqual(await page.locator('.hero').evaluate(e=>[e.scrollLeft,e.scrollTop]),[0,0],'Focus never shifts the slide canvas');
  await page.screenshot({path:`verification/improvements-${width}.png`});
  await page.locator('.exploded-storey').evaluateAll(nodes=>nodes.forEach(e=>e.getAnimations().forEach(a=>a.currentTime=15000)));
  assert.ok(await page.locator('.exploded-storey').evaluateAll(nodes=>nodes.every(e=>new DOMMatrix(getComputedStyle(e).transform).m42===0)),'Building stays assembled after one playback');
  if(width<=620&&height>width) {
   assert.equal(await page.locator('.engineering-exploded-media').getAttribute('viewBox'),'650 0 1022 941');
   const bounds=await page.evaluate(()=>{const svg=document.querySelector('.engineering-exploded-media');const p=svg.createSVGPoint();p.x=802;p.y=54;const roof=p.matrixTransform(svg.getScreenCTM());return {roof:roof.y,copy:document.querySelector('.engineering-building-slide .copy').getBoundingClientRect().bottom};});
   assert.ok(bounds.copy<bounds.roof,`Mobile text and roof do not overlap: ${JSON.stringify(bounds)}`);
  }
  await page.locator('#openAssistant').click();assert.equal(await page.locator('#siteAssistant').evaluate(e=>e.open),true);await page.locator('#closeAssistant').click();
  await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await roof.evaluate(e=>getComputedStyle(e).animationName),'none');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
  console.log(`PASS ${width}x${height}: 6 direct service contacts in both languages, merged slides, single animation, mobile framing, chat, no overflow/errors`);await context.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
