import {chromium} from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import {createLandingServer} from '../server.mjs';
import {readFile,writeFile} from 'node:fs/promises';
const server=createLandingServer({apiKey:null,sendContact:null});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:'msedge',headless:true});
try {
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.route('https://**/*',r=>r.fulfill({status:200,body:''}));
 await page.goto(`http://127.0.0.1:${server.address().port}`);
 await page.locator('#cookieReject').click();await page.locator('#solutionsToggle').click();await page.locator('#solutionsList [data-target-slide="5"]').click();
 await page.locator('.engineering-building-slide .cta').focus();
 const files={};for(const name of ['engineering-campus-v3.webp','engineering-industrial-v4.webp'])files['assets/'+name]='data:image/webp;base64,'+(await readFile('assets/'+name)).toString('base64');
 const video=await page.evaluate(async files=>{
  const svg=document.querySelector('.engineering-exploded-media');const original=[...svg.querySelectorAll('.exploded-storey')];
  original.forEach(e=>e.getAnimations().forEach(a=>{a.pause();a.currentTime=0}));
  const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;const ctx=canvas.getContext('2d');
  const recorder=new MediaRecorder(canvas.captureStream(24),{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:3000000});const chunks=[];recorder.ondataavailable=e=>chunks.push(e.data);
  const stopped=new Promise(r=>recorder.onstop=r);
  const draw=async time=>{
   original.forEach(e=>e.getAnimations().forEach(a=>a.currentTime=time));
   const copy=svg.cloneNode(true);copy.setAttribute('width','1280');copy.setAttribute('height','720');
   copy.querySelectorAll('image').forEach(e=>{const href=e.getAttribute('href');if(files[href])e.setAttribute('href',files[href]);});
   copy.querySelectorAll('.exploded-storey').forEach((e,i)=>e.setAttribute('style','transform:'+getComputedStyle(original[i]).transform));
   const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml'}));const image=new Image();image.src=url;await image.decode();ctx.drawImage(image,0,0,1280,720);URL.revokeObjectURL(url);
  };
  await draw(0);recorder.start();const start=performance.now();
  while(performance.now()-start<9000){await draw(Math.min(9000,performance.now()-start));await new Promise(r=>setTimeout(r,40));}
  await draw(9000);recorder.stop();await stopped;
  const blob=new Blob(chunks,{type:'video/webm'});const bytes=new Uint8Array(await blob.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(binary);
 },files);
 await writeFile('verification/industrial-exploded-preview.webm',Buffer.from(video,'base64'));
 console.log('Saved actual building-layer animation preview, 9 seconds; closing takes 1.08 seconds.');
} finally {await browser.close();await new Promise(r=>server.close(r));}
