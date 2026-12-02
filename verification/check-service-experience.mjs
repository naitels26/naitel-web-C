import { chromium } from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import { createLandingServer } from '../server.mjs';
import assert from 'node:assert/strict';

const server = createLandingServer({apiKey:null,sendContact:null});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({channel:'msedge',headless:true});
const widths = new Set(process.argv.slice(2).map(Number));
try {
  for (const [width,height] of [[1440,900],[390,844],[320,568],[844,390]].filter(([width])=>!widths.size||widths.has(width))) {
    const context = await browser.newContext({viewport:{width,height},hasTouch:width<600});
    await context.route('https://**/*',route=>route.fulfill({status:200,body:''}));
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(`${base}/?servicio=connectivity&idioma=es`);
    const panel = page.locator('#serviceDetails');
    await panel.waitFor({state:'visible'});
    await panel.evaluate(node=>Promise.all(node.getAnimations().map(animation=>animation.finished.catch(()=>{}))));
    const visuals = new Set();
    for (const lang of ['es','en']) {
      await panel.locator(`[data-service-lang="${lang}"]`).click();
      for (const key of ['connectivity','ot','security','energy','datacenter','engineering','software','commercial']) {
        await page.goto(`${base}/?servicio=${key}&idioma=${lang}`);
        await panel.waitFor({state:'visible'});
        await panel.evaluate(node=>Promise.all(node.getAnimations().map(animation=>animation.finished.catch(()=>{}))));
        assert.equal(await panel.locator('.service-visual').getAttribute('data-service-visual'),key);
        assert.equal(await panel.locator('.service-concept-svg').count(),1);
        visuals.add(await panel.locator('.service-concept-svg').innerHTML());
        const rect = await panel.boundingBox();
        assert.ok(Math.abs(rect.width-Math.min(650,width))<1 && Math.abs(rect.x-Math.max(0,width-650))<1 && Math.abs(rect.height-height)<1,'Original panel geometry');
        const footer = await panel.locator('.service-panel-footer').boundingBox();
        assert.ok(Math.abs(footer.y+footer.height-height)<1,'Contact footer stays at the bottom');
        if (lang==='es' && (width===1440 || key==='connectivity')) {
          await page.screenshot({path:`verification/experience-${key}-${width}.png`});
        }
        // The complete original description remains available on demand.
        assert.equal(await panel.locator('.service-main-description').textContent(),await page.evaluate(({key,lang})=>naitelBrochures.services[key][lang].lead,{key,lang}));
        const count = key==='connectivity'?4:3;
        assert.equal(await panel.locator('.service-capability-deck .capability-card').count(),count);
        const first = panel.locator('.service-capability-deck [data-capability-toggle="0"]');
        await first.focus();
        await page.keyboard.press('Enter');
        assert.equal(await first.getAttribute('aria-expanded'),'true');
        const reveal = panel.locator('#capability-main-0');
        assert.equal(await reveal.getAttribute('aria-hidden'),'false');
        await page.waitForFunction(()=>document.querySelector('#capability-main-0').getBoundingClientRect().height>20);
        await page.keyboard.press('Space');
        assert.equal(await first.getAttribute('aria-expanded'),'false');
        // Every application selects a distinct, source-backed explanation.
        const titles = new Set();
        for (let index=0;index<3;index++) {
          await panel.locator(`[data-service-scenario="${index}"]`).click();
          assert.equal(await panel.locator('[data-service-scenario][aria-pressed="true"]').count(),1);
          assert.equal(await panel.locator(`[data-service-scenario="${index}"]`).getAttribute('aria-pressed'),'true');
          titles.add(await panel.locator('.service-scenario-response p').textContent());
        }
        assert.equal(titles.size,3);
        if (lang==='es' && key==='connectivity') await page.screenshot({path:`verification/experience-applications-${width}.png`});
        await panel.locator('.scenario-capability-link').click();
        assert.equal(await panel.locator('.service-capability-deck [aria-expanded="true"]').count(),1);
        assert.equal(await panel.evaluate(node=>node.scrollWidth>node.clientWidth),false);
        assert.equal(await panel.locator('.service-capability-deck [aria-expanded="true"]').count(),1,'Capability selection is retained');
      }
    }
    assert.equal(visuals.size,8,'Eight distinct service illustrations');
    await page.goto(`${base}/?servicio=connectivity&idioma=es`);
    await panel.waitFor({state:'visible'});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('.sv-flow')).animationName==='none');
    assert.equal(await panel.locator('.capability-reveal').first().evaluate(node=>getComputedStyle(node).transitionDuration),'0s');
    await panel.locator('.service-capability-deck [data-capability-toggle="0"]').click();
    assert.equal(await panel.locator('#capability-main-0').getAttribute('aria-hidden'),'false');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errors,[]);
    await context.close();
  }
} finally {
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
