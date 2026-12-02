import {chromium} from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import {createLandingServer} from '../server.mjs';
import assert from 'node:assert/strict';
const server=createLandingServer({apiKey:null,sendContact:null});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({channel:'msedge',headless:true});
try {
  for(const [width,height] of [[1440,900],[390,844],[320,568],[844,390]]) {
    const context=await browser.newContext({viewport:{width,height}});
    await context.route('https://**/*',route=>route.fulfill({status:200,body:''}));
    const page=await context.newPage();const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/?servicio=connectivity&idioma=es`);
    const panel=page.locator('#serviceDetails');await panel.waitFor({state:'visible'});
    await panel.evaluate(node=>Promise.all(node.getAnimations().map(animation=>animation.finished.catch(()=>{}))));
    for(const key of ['connectivity','ot','security','energy','datacenter','engineering','software','commercial']) {
      await page.goto(`http://127.0.0.1:${server.address().port}/?servicio=${key}&idioma=es`);
      await panel.waitFor({state:'visible'});
      assert.equal(await panel.locator('[data-exploded-view],.service-visual-caption').count(),0);
      assert.equal(await panel.locator('.exploded-layer').count(),3);
      assert.equal(await panel.locator('.service-panel-scene video').evaluate(node=>node.muted && node.loop),true);
      await panel.locator('.exploded-layer').evaluateAll(nodes=>nodes.forEach(node=>node.getAnimations().filter(animation=>animation.animationName==='service-auto-explode').forEach(animation=>{animation.pause();animation.currentTime=100;})));
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('.exploded-layer-upper')).translate==='0px');
      await panel.locator('.exploded-layer').evaluateAll(nodes=>nodes.forEach(node=>node.getAnimations().filter(animation=>animation.animationName==='service-auto-explode').forEach(animation=>{animation.pause();animation.currentTime=6000;})));
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('.exploded-layer-upper')).translate==='0px -30px');
      await page.waitForFunction(()=>document.querySelector('.service-panel-scene video').readyState>=2);
      if(width===1440 || key==='connectivity') await page.screenshot({path:`verification/exploded-${key}-${width}.png`});
      const box=await panel.boundingBox();assert.equal(box.width,Math.min(650,width));
      assert.equal(await panel.evaluate(node=>node.scrollWidth>node.clientWidth),false);
    }
    await panel.locator('[data-service-lang="en"]').click();
    assert.equal(await panel.locator('[data-exploded-view],.service-visual-caption').count(),0);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('.exploded-layer-upper')).animationName==='none');
    assert.equal(await panel.locator('.exploded-layer-upper').evaluate(node=>getComputedStyle(node).translate),'0px -30px');
    assert.equal(await panel.locator('.service-panel-scene video').evaluate(node=>node.paused && !node.hasAttribute('src')),true);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.waitForFunction(()=>!document.querySelector('.service-panel-scene video').paused);
    await page.keyboard.press('Escape');
    assert.equal(await panel.locator('.service-panel-scene video').evaluate(node=>node.paused),true);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errors,[]);
    console.log(`PASS ${width}x${height}: 8 automatic exploded diagrams, no caption/controls, service videos, EN/ES, original panel width, static reduced-motion fallback, pause on close, no overflow/errors.`);
    await context.close();
  }
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
