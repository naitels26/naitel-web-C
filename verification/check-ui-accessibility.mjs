import { chromium } from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import { createLandingServer } from '../server.mjs';
import assert from 'node:assert/strict';

const server = createLandingServer({ apiKey: null, sendContact: async () => {} });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  for (const [width, height] of [[1440, 900], [390, 844], [320, 568], [844, 390]]) {
    const context = await browser.newContext({ viewport: { width, height } });
    await context.route('https://**/*', route => route.fulfill({ status: 200, body: '' }));
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/#inicio`);
    await page.locator('#cookieReject').click();
    assert.equal(await page.locator('.slide').count(), 9);

    // Keyboard entry bypasses chrome, and navigation never leaves focus inert.
    await page.locator('#skipContent').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('.slide.active h1').evaluate(node => node === document.activeElement), true);
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('.slide.active').getAttribute('data-slide'), '1');
    assert.equal(await page.locator('.slide.active h2').evaluate(node => node === document.activeElement), true);
    assert.match(await page.locator('#slideAnnouncement').textContent(), /2 \/ 9/);
    assert.equal(await page.locator('.hero').getAttribute('data-autoplay-state'), 'paused');

    assert.equal(await page.locator('#motionToggle').count(), 0);

    // All modal types pause the carousel; Escape returns to the opener.
    await page.locator('#openAssistant').click();
    assert.equal(await page.locator('#openAssistant').getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('#openAssistant').getAttribute('aria-expanded') === 'false');
    assert.equal(await page.locator('#openAssistant').evaluate(node => node === document.activeElement), true);
    await page.evaluate(() => { document.activeElement.blur(); cookieDialog.showModal(); });
    await page.waitForFunction(() => document.querySelector('.hero').dataset.autoplayState === 'paused');
    assert.equal(await page.locator('.slide.active video').evaluate(video => video.paused), true);
    await page.keyboard.press('Escape');

    await page.locator('#openContact').click();
    await page.locator('#contactName').fill('');
    await page.locator('#contactEmail').focus();
    assert.equal(await page.locator('#contactName').getAttribute('aria-invalid'), 'true');
    await page.locator('#contactName').fill('Persona de prueba');
    assert.equal(await page.locator('#contactNameError').isVisible(), false);
    await page.locator('#contactEmail').fill('correo-invalido');
    await page.locator('#contactCompany').focus();
    assert.match(await page.locator('#contactEmailError').textContent(), /correo/);
    await page.locator('[data-lang="en"]').click();
    assert.match(await page.locator('#contactEmailError').textContent(), /email/);
    await page.locator('#contactEmail').fill('prueba@example.com');
    assert.equal(await page.locator('#contactEmail').getAttribute('aria-invalid'), null);

    await page.locator('#contactAppointment summary').click();
    assert.equal(await page.locator('#appointmentDays button[tabindex="0"]').count(), 1);
    await page.locator('#appointmentDays button[tabindex="0"]').focus();
    const firstDate = await page.locator('#appointmentDays button:focus').getAttribute('data-date');
    await page.keyboard.press('ArrowRight');
    const nextDate = await page.locator('#appointmentDays button:focus').getAttribute('data-date');
    assert.notEqual(nextDate, firstDate);
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#appointmentDays button[aria-pressed="true"]').getAttribute('data-date'), nextDate);
    // Crossing a month keeps the focused day and a single calendar Tab stop.
    await page.evaluate(() => {
      const days = [...document.querySelectorAll('#appointmentDays button:not(:disabled)')];
      days.at(-1).focus();
    });
    const lastDate = await page.locator('#appointmentDays button:focus').getAttribute('data-date');
    await page.keyboard.press('ArrowRight');
    assert.notEqual((await page.locator('#appointmentDays button:focus').getAttribute('data-date')).slice(0, 7), lastDate.slice(0, 7));
    assert.equal(await page.locator('#appointmentDays button[tabindex="0"]').count(), 1);

    // Existing form payload and successful submission still work.
    await page.locator('#appointmentClear').click();
    await page.locator('#contactCompany').fill('Empresa de prueba');
    await page.locator('#contactPhone').fill('6561234567');
    await page.locator('#contactReason').selectOption('connectivity');
    await page.locator('#privacyConsent').check();
    await page.locator('#contactSend').click();
    await page.waitForFunction(() => document.querySelector('#contactStatus').dataset.state === 'contactSent');
    assert.equal(await page.locator('#contactForm').getAttribute('aria-busy'), 'false');
    assert.equal(await page.locator('[aria-invalid="true"]').count(), 0);
    await page.screenshot({ path: `verification/ui-accessibility-${width}.png` });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await page.locator('.hero').getAttribute('data-autoplay-state'), 'paused');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    assert.deepEqual(errors, []);
    console.log(`PASS ${width}x${height}: keyboard navigation, modal focus, bilingual validation, calendar navigation, successful form, reduced motion, no overflow/errors.`);
    await context.close();
  }
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
