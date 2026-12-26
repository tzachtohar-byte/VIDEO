import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const URL = 'https://yeled-gadol.tzachtohar.workers.dev/';
const out = 'results';
await fs.mkdir(out,{recursive:true});
const report={source:URL,startedAt:new Date().toISOString(),mode:'Chromium / SwiftShader (software)',audio:'Original song request replaced in the isolated test browser by silent WAV; audio and rhythm are not validated.',status:'running',steps:[],errors:[],renderer:null};
let browser,page;
const delay=ms=>page.waitForTimeout(ms);
const silentWav=()=>{const n=204*8000,b=Buffer.alloc(44+n,128);b.write('RIFF',0);b.writeUInt32LE(36+n,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(8000,28);b.writeUInt16LE(1,32);b.writeUInt16LE(8,34);b.write('data',36);b.writeUInt32LE(n,40);return b};
async function snap(id,label,action='') {
  const record={id,label,action,at:new Date().toISOString()};
  try {
    record.state=await page.evaluate(()=>{const g=window.__g,c=document.querySelector('#c');const visible=e=>!e.hidden&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';return {ready:!!window.__ready,chapterIndex:g?.S?.max??null,sceneIndex:g?.S?.at??null,paused:g?.pause??null,mode:g?.mode?.constructor?.name??null,canvas:c?{width:c.width,height:c.height}:null,text:document.body.innerText.slice(0,2000),buttons:[...document.querySelectorAll('button')].filter(visible).map(x=>({text:x.innerText||x.getAttribute('aria-label')||x.id,disabled:x.disabled}))}}); 
    await page.screenshot({path:out+'/'+id+'.jpg',type:'jpeg',quality:75,timeout:15000});
    record.image=id+'.jpg';
  } catch(e){record.error=String(e).slice(0,400)}
  report.steps.push(record);
}
async function action(id,label,fn,wait=700){
  try {await fn();await delay(wait);await snap(id,label,'Input delivered')}
  catch(e){report.steps.push({id,label,action:'Input failed',error:String(e).slice(0,450)})}
}
try {
  browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--mute-audio','--no-sandbox']});
  const ctx=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1});
  await ctx.route('**/d/song.json',route=>route.fulfill({json:{b:silentWav().toString('base64')}}));
  await ctx.route(/\.(mp3|ogg|m4a|wav|flac)(\?|$)/i,route=>route.abort());
  page=await ctx.newPage();
  page.on('pageerror',e=>{if(report.errors.length<20)report.errors.push('JS: '+e.message.slice(0,300))});
  page.on('console',m=>{if(m.type()==='error'&&report.errors.length<20)report.errors.push('Console: '+m.text().slice(0,300))});
  page.on('requestfailed',r=>{if(report.errors.length<20)report.errors.push('Request: '+r.url().split('?')[0]+' '+r.failure()?.errorText)});
  await page.goto(URL,{waitUntil:'domcontentloaded',timeout:40000});
  await page.waitForFunction(()=>!!window.__ready,{},{timeout:100000});
  report.renderer=await page.evaluate(()=>{const gl=document.querySelector('#c').getContext('webgl2');if(!gl)return null;const ext=gl.getExtension('WEBGL_debug_renderer_info');return {version:gl.getParameter(gl.VERSION),renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),vendor:ext?gl.getParameter(ext.UNMASKED_VENDOR_WEBGL):null}});
  await snap('01-home','מסך פתיחה');
  await action('02-options','הגדרות',()=>page.locator('#ops').click());
  await action('03-chapters','רשימת פרקים',async()=>{await page.locator('#card [data-x]').last().click();await page.locator('#chs').click()});
  await action('04-start','כניסה למשחק',async()=>{await page.locator('#card [data-x]').last().click();await page.locator('#go').click()},4000);
  await action('05-forward','לחיצה על W לשתי שניות',async()=>{await page.keyboard.down('w');await delay(2000);await page.keyboard.up('w')},500);
  await action('06-left','לחיצה על A לשתי שניות',async()=>{await page.keyboard.down('a');await delay(2000);await page.keyboard.up('a')},500);
  await action('07-space','לחיצה על רווח',()=>page.keyboard.press('Space'),900);
  await action('08-pause','פתיחת תפריט הפסקה',()=>page.keyboard.press('Escape'),500);
  await action('09-resume','חזרה למשחק',()=>page.keyboard.press('Escape'),1000);
  report.status=report.steps.some(s=>s.error)?'partial':'captured';
} catch(e) {
  report.status='failed';report.errors.push(String(e).slice(0,700));
  if(page) await snap('00-error','מצב אחרון לפני שגיאה');
} finally {
  report.finishedAt=new Date().toISOString();
  await fs.writeFile(out+'/report.json',JSON.stringify(report,null,2));
  await browser?.close();
  console.log(JSON.stringify({status:report.status,renderer:report.renderer,steps:report.steps.map(s=>({id:s.id,error:s.error,scene:s.state?.sceneIndex})),errors:report.errors},null,2));
}
