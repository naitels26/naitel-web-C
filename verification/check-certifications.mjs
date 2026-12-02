import { chromium } from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import { createLandingServer } from '../server.mjs';
import assert from 'node:assert/strict';

const server = createLandingServer({ apiKey: null, sendContact: null });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  for (const [width, height] of [[1440,900],[390,844],[320,568],[844,390]]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', hasTouch: width < 600 });
    await context.route('https://**/*', route => route.fulfill({ status: 200, body: '' }));
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/#inicio`);
    await page.locator('#cookieReject').click();
    assert.equal(await page.locator('#motionToggle').count(), 0);
    const card = page.locator('#brandCertifications');
    const cisco = page.locator('.carousel-brand[data-brand="Cisco"]').first();
    await cisco.click();
    assert.equal(await card.isVisible(), true);
    assert.equal(await card.locator('[data-certification]').getAttribute('aria-label'), 'Cisco Certified Partner');
    assert.equal(await card.locator('[data-certification]').textContent(), 'Certified Partner');
    assert.equal(await card.locator('.certification-logo img').evaluate(img => img.complete && img.naturalWidth > 0), true);
    await page.mouse.move(width / 2, 100);
    await page.waitForTimeout(400);
    assert.equal(await card.isVisible(), true, 'Click/touch keeps the card available for reading');
    await page.screenshot({ path: `verification/certifications-blue-${width}.png` });
    const box = await card.boundingBox();
    assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height);
    await card.locator('.certification-close').click();
    assert.equal(await card.isVisible(), false);
    assert.equal(await cisco.getAttribute('aria-expanded'), 'false');
    assert.equal(await cisco.evaluate(node => node === document.activeElement), true);

    // Hover/focus and Tab let keyboard users reach and leave the close control.
    await cisco.evaluate(node => node.blur());
    await cisco.focus();
    assert.equal(await card.isVisible(), true);
    await page.keyboard.press('Tab');
    assert.equal(await card.locator('.certification-close').evaluate(node => node === document.activeElement), true);
    await page.keyboard.press('Escape');
    assert.equal(await card.isVisible(), false);
    assert.equal(await cisco.evaluate(node => node === document.activeElement), true);

    const gold = page.locator('.carousel-brand[data-brand="Panduit"]').first();
    await gold.scrollIntoViewIfNeeded();
    await gold.click();
    assert.equal(await card.locator('[data-certification]').getAttribute('aria-label'), 'Panduit Gold Partner');
    assert.equal(await card.locator('[data-certification]').textContent(), 'Gold Partner');
    assert.ok((await card.getAttribute('class')).includes('is-gold'));
    await page.screenshot({ path: `verification/certifications-gold-${width}.png` });
    await page.locator('[data-lang="en"]').click();
    await gold.click();
    assert.equal(await card.locator('.certification-close').getAttribute('aria-label'), 'Close certification');
    await page.locator('.brand').click();
    assert.equal(await card.isVisible(), false);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    assert.deepEqual(errors, []);
    console.log(`PASS ${width}x${height}: no pause button; blue/gold cards, logos, viewport bounds, touch persistence, keyboard close/focus, outside dismissal, both languages.`);
    await context.close();
  }
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
