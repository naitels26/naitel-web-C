import { chromium } from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import { createLandingServer } from '../server.mjs';
import assert from 'node:assert/strict';

const server = createLandingServer({ apiKey:null, sendContact:null });
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({channel:'msedge',headless:true});
const requestedWidths = new Set(process.argv.slice(2).map(Number));
try {
  for (const [width,height] of [[1440,900],[390,844],[320,568],[844,390]].filter(([width]) => !requestedWidths.size || requestedWidths.has(width))) {
    const context = await browser.newContext({viewport:{width,height}});
    await context.route('https://**/*',route => route.fulfill({status:200,body:''}));
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror',error => errors.push(error.message));
    await page.goto(`${base}/#inicio`);
    await page.locator('#cookieReject').click();
    const panel = page.locator('#serviceDetails');
    assert.equal(await page.locator('.slide').count(),9);
    assert.equal(await page.locator('.service-details-trigger').count(),7);
    for (const lang of ['es','en']) {
      await page.locator(`[data-lang="${lang}"]`).click();
      for (const [index,key] of ['connectivity','ot','security','energy','datacenter','engineering'].entries()) {
        await page.locator('#solutionsToggle').click();
        await page.locator(`#solutionsList [data-target-slide="${index}"]`).click();
        const trigger = page.locator(`[data-service-details="${key}"]`);
        await trigger.click();
        assert.equal(await panel.evaluate(node => node.open),true);
        await panel.evaluate(node => Promise.all(node.getAnimations().map(animation => animation.finished.catch(() => {}))));
        assert.match(page.url(),new RegExp(`servicio=${key}`));
        assert.equal(await panel.locator('.service-capability-deck .capability-card').count(),key==='connectivity'?4:3);
        assert.equal(await panel.locator('#serviceDetailsTitle').evaluate(node => node === document.activeElement),true);
        assert.equal(await page.locator('.hero').getAttribute('data-autoplay-state'),'paused');
        assert.equal(await panel.evaluate(node => node.scrollWidth > node.clientWidth),false);
        const [bounds,footer] = await Promise.all([panel.boundingBox(),panel.locator('.service-panel-footer').boundingBox()]);
        assert.ok(bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= width + 1 && bounds.y + bounds.height <= height + 1);
        assert.ok(footer.y + footer.height <= height + 1,'Footer remains available');
        await panel.locator('[data-capability-toggle="0"]').click();
        assert.equal(await panel.locator('[data-capability-toggle="0"]').getAttribute('aria-expanded'),'true');
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => !location.search.includes('servicio='));
        await page.waitForFunction(key => document.activeElement?.dataset.serviceDetails === key,key);
        assert.equal(await trigger.evaluate(node => node === document.activeElement),true,`${lang}/${key} close focus: ${await page.evaluate(() => document.activeElement.outerHTML.slice(0,250))}`);
      }
    }
    // History, live language changes, copied links, and direct contact context.
    await page.locator('#solutionsToggle').click();
    await page.locator('#solutionsList [data-target-slide="3"]').click();
    await page.locator('[data-service-details="energy"]').click();
    await page.goBack();
    await page.waitForFunction(() => !document.querySelector('#serviceDetails').open);
    await page.goForward();
    await page.waitForFunction(() => document.querySelector('#serviceDetails').open);
    await panel.locator('[data-service-lang="es"]').click();
    await page.waitForFunction(() => document.querySelector('#serviceDetailsTitle').textContent.includes('Energía'));
    await panel.locator('.service-panel-share').evaluate(node => {
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value => { window.testServiceLink = value; }}});
    });
    await panel.locator('.service-panel-share').click();
    assert.match(await page.evaluate(() => window.testServiceLink),/servicio=energy&idioma=es/);
    await panel.locator('.service-panel-share').evaluate(() => {
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async () => { throw new Error('Unavailable'); }}});
    });
    await panel.locator('.service-panel-share').click();
    assert.equal(await panel.locator('.service-share-link').isVisible(),true);
    assert.match(await panel.locator('.service-share-link').inputValue(),/servicio=energy/);
    await panel.locator('[data-service-lang="en"]').click();
    await page.waitForFunction(() => document.querySelector('#serviceDetailsTitle').textContent.includes('Critical power'));
    await panel.locator('.service-panel-body').evaluate(node => {node.scrollTop=0;});
    await page.waitForTimeout(350);
    await page.screenshot({path:`verification/service-details-${width}.png`});
    await panel.locator('.service-panel-contact').click();
    await page.waitForFunction(() => !location.search.includes('servicio='));
    assert.equal(await page.locator('#contactReason').inputValue(),'energy');
    assert.equal(await page.locator('#contacto').getAttribute('aria-hidden'),'false');
    assert.equal(await page.locator('#contactName').evaluate(node => node === document.activeElement),true);
    // A shared URL opens the requested service and language on a fresh load.
    await page.goto(`${base}/?servicio=datacenter&idioma=en`);
    await page.waitForFunction(() => document.querySelector('#serviceDetails')?.open);
    assert.match(await panel.locator('#serviceDetailsTitle').textContent(),/Data center/);
    assert.equal(await page.locator('html').getAttribute('lang'),'en');
    assert.equal(await page.locator('#startupIntro').isVisible(),false);
    await panel.locator('.service-panel-share').focus();
    await page.keyboard.press('Tab');
    assert.equal(await panel.locator('[data-service-lang="es"]').evaluate(node => node === document.activeElement),true);
    await page.keyboard.press('Shift+Tab');
    assert.equal(await panel.locator('.service-panel-share').evaluate(node => node === document.activeElement),true);
    await panel.locator('.service-panel-close').click();
    assert.equal(await panel.evaluate(node => node.open),false);
    assert.equal(new URL(page.url()).searchParams.has('servicio'),false);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('[data-service-details="datacenter"]').click();
    assert.equal(await panel.evaluate(node => getComputedStyle(node).animationName),'none');
    await panel.locator('.service-panel-close').click();
    await page.waitForFunction(() => !location.search.includes('servicio='));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),false);
    assert.deepEqual(errors,[]);
    console.log(`PASS ${width}x${height}: all 6 services in both languages, accordions, history, share and fallback, deep links, context to contact, focus return, reduced motion, no errors/overflow.`);
    await context.close();
  }
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
