import {chromium} from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import {createLandingServer} from '../server.mjs';
import {writeFile} from 'node:fs/promises';
const server=createLandingServer({apiKey:null,sendContact:null});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}});await page.route('https://**/*',r=>r.fulfill({status:200,body:''}));
 await page.goto(`http://127.0.0.1:${server.address().port}`,{waitUntil:'domcontentloaded'});
 const frames=[];const start=Date.now();while(Date.now()-start<3200){const time=Date.now()-start;const bytes=await page.screenshot({type:'jpeg',quality:75,animations:'allow'});frames.push({time,data:bytes.toString('base64')});}
 const data=await page.evaluate(async frames=>{
  const images=await Promise.all(frames.map(async frame=>{const img=new Image();img.src='data:image/jpeg;base64,'+frame.data;await img.decode();return img;}));
  const c=document.createElement('canvas');c.width=1280;c.height=800;const ctx=c.getContext('2d');ctx.drawImage(images[0],0,0);
  const recorder=new MediaRecorder(c.captureStream(30),{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:3500000});const chunks=[];recorder.ondataavailable=e=>chunks.push(e.data);const stopped=new Promise(r=>recorder.onstop=r);recorder.start();const start=performance.now();
  for(let i=0;i<frames.length;i++){const delay=frames[i].time-(performance.now()-start);if(delay>0)await new Promise(r=>setTimeout(r,delay));ctx.drawImage(images[i],0,0);}
  await new Promise(r=>setTimeout(r,300));recorder.stop();await stopped;const bytes=new Uint8Array(await new Blob(chunks).arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(binary);
 },frames);
 await writeFile('verification/startup-transition-preview.webm',Buffer.from(data,'base64'));console.log(`Saved startup transition preview from ${frames.length} actual browser frames.`);
}finally{await browser.close();await new Promise(r=>server.close(r));}
