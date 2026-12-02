import {chromium} from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import {createLandingServer} from '../server.mjs';
import assert from 'node:assert/strict';
const server=createLandingServer({apiKey:null,sendContact:null});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({channel:'msedge',headless:true});
try {
  for(const [width,height] of [[1440,900],[390,844],[320,568],[844,390]]) {
    const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
    await context.route('https://**/*',route=>route.fulfill({status:200,body:''}));
    const page=await context.newPage();const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    const panel=page.locator('#serviceDetails');
    for(const lang of ['es','en']) for(const key of ['connectivity','ot','security','energy','datacenter','engineering','software','commercial']) {
      await page.goto(`${base}/?servicio=${key}&idioma=${lang}`);
      await panel.waitFor({state:'visible'});
      assert.equal(await page.locator('.slide').count(),9);
      assert.equal(await panel.locator('.service-catalog,[role="tablist"],.service-panel-note').count(),0);
      assert.doesNotMatch(await panel.textContent(),/Explorar los 8|Explore all 8|Selecciona para descubrir|En pocas palabras/);
      assert.equal(await panel.locator('.service-main-description').textContent(),await page.evaluate(({key,lang})=>naitelBrochures.services[key][lang].lead,{key,lang}));
      assert.equal(await panel.locator('.capability-card').count(),key==='connectivity'?4:3);
      const capability=panel.locator('[data-capability-toggle="0"]');
      await capability.focus();await page.keyboard.press('Enter');
      assert.equal(await capability.getAttribute('aria-expanded'),'true');
      assert.equal(await panel.locator('#capability-main-0').getAttribute('aria-hidden'),'false');
      await page.keyboard.press('Space');
      assert.equal(await capability.getAttribute('aria-expanded'),'false');
      await panel.locator('[data-service-scenario="2"]').click();
      assert.equal(await panel.locator('[data-service-scenario][aria-pressed="true"]').count(),1);
      await panel.locator('.scenario-capability-link').click();
      assert.equal(await panel.locator('[data-capability-toggle][aria-expanded="true"]').count(),1);
      assert.equal(await panel.evaluate(node=>node.scrollWidth>node.clientWidth),false);
      const box=await panel.boundingBox();assert.equal(box.width,Math.min(650,width));
      const footer=await panel.locator('.service-panel-footer').boundingBox();assert.equal(footer.y+footer.height,height);
    }
    await page.goto(`${base}/?servicio=engineering&idioma=es`);
    await panel.waitFor({state:'visible'});
    const previousLength=await page.evaluate(()=>history.length);
    await panel.locator('[data-brochure-service="software"]').click();
    assert.match(await panel.locator('#serviceDetailsTitle').textContent(),/Desarrollo de software/);
    assert.equal(await page.evaluate(()=>history.length),previousLength);
    await panel.locator('.service-panel-contact').click();
    assert.equal(await page.locator('#contactReason').inputValue(),'software');
    assert.equal(await page.locator('#contactName').evaluate(node=>node===document.activeElement),true);
    await page.goto(`${base}/#inicio`);
    if(await page.locator('#cookieReject').isVisible())await page.locator('#cookieReject').click();
    await page.locator('[data-service-details="connectivity"]').click();
    await panel.locator('[data-brochure-service="engineering"]').click();
    await panel.locator('[data-brochure-service="software"]').click();
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!location.search.includes('servicio='));
    await page.waitForFunction(()=>document.activeElement?.dataset.serviceDetails==='connectivity');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errors,[]);
    console.log(`PASS ${width}x${height}: 8 concise sheets, original summaries, no catalog/helper copy/tabs, keyboard capabilities, applications, related software, contact and focus, both languages, unchanged dimensions, no errors/overflow.`);
    await context.close();
  }
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
