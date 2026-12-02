import { chromium } from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import { createLandingServer } from '../server.mjs';
import {readFile,writeFile,access} from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'msedge',headless:true});
const server=createLandingServer({apiKey:null,sendContact:null});
try {
 const input=new URL('../assets/engineering-industrial-v4.png',import.meta.url);
 if(await access(input).then(()=>true,()=>false)) {
  const conversion=await browser.newPage();const bytes=await readFile(input);
  const webp=await conversion.evaluate(async data=>{const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);return c.toDataURL('image/webp',.88).split(',')[1];},bytes.toString('base64'));
  await writeFile(new URL('../assets/engineering-industrial-v4.webp',import.meta.url),Buffer.from(webp,'base64'));await conversion.close();
 }
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 for(const [width,height] of [[1440,900],[390,844],[320,568],[844,390]]) {
  const context=await browser.newContext({viewport:{width,height}});
  await context.route('https://**/*',r=>r.fulfill({status:200,body:''}));
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.locator('#cookieReject').click();
  assert.equal(await page.locator('.overview-slide,.software-slide').count(),0);
  await page.locator('#solutionsToggle').click();await page.locator('#solutionsList [data-target-slide="5"]').click();
  await page.locator('.engineering-building-slide').waitFor({state:'visible'});
  await page.waitForTimeout(1100);
  assert.equal(await page.locator('.exploded-storey').count(),6);
  const cycle=await page.locator('.exploded-storey').first().evaluate(e=>e.getAnimations()[0].effect.getTiming().duration);
  assert.equal(cycle,9000);
  assert.equal(await page.locator('.exploded-storey').first().evaluate(e=>e.getAnimations()[0].effect.getTiming().iterations),1);
  assert.match(await page.locator('#exploded-photo').getAttribute('href'),/industrial-v4/);
  // Freeze the actual CSS timeline at assembly, maximum separation, and reassembly.
  const freeze=async ms=>page.locator('.exploded-storey').evaluateAll((nodes,t)=>nodes.forEach(e=>e.getAnimations().forEach(a=>{a.pause();a.currentTime=t;})),ms);
  const offsets=()=>page.locator('.exploded-storey').evaluateAll(nodes=>nodes.map(e=>new DOMMatrix(getComputedStyle(e).transform).m42));
  await freeze(0);const assembled=await offsets();assert.ok(assembled.every(v=>v===0));
  await page.screenshot({path:`verification/industrial-assembled-${width}.png`});
  await freeze(cycle*.5);const exploded=await offsets();assert.ok(exploded[0] < -149);assert.ok(exploded[5]<-24);assert.ok(exploded.every((v,i)=>i===0||v>exploded[i-1]));
  await page.screenshot({path:`verification/improvements-${width}.png`});
  await freeze(cycle*.65);assert.deepEqual(await offsets(),exploded);
  await freeze(cycle*.71);const closing=await offsets();assert.ok(closing[0]>-60&&closing[0]<0,'Closing moves promptly toward assembly');
  await freeze(cycle*.77);assert.deepEqual(await offsets(),assembled,'Closing finishes in 1.08 seconds');
  await freeze(cycle);assert.deepEqual(await offsets(),assembled);
  await freeze(cycle*2);assert.deepEqual(await offsets(),assembled,'Completed animation never restarts');
  await page.emulateMedia({reducedMotion:'reduce'});assert.ok((await offsets()).every(v=>v===0));
  assert.equal(await page.locator('.exploded-storey').first().evaluate(e=>getComputedStyle(e).animationName),'none');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.deepEqual(errors,[]);
  console.log(`PASS ${width}x${height}: 6 independent layers separate by different amounts, reassemble, reduced motion, no overflow/errors`);
  await context.close();
 }
} finally {await browser.close();if(server.listening)await new Promise(r=>server.close(r));}
