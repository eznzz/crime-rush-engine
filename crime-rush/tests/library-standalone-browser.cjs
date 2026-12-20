const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const base=process.env.BASE_URL||'http://127.0.0.1:8002';
 for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 try{
  for(const [width,height,dpr] of [[1280,720,1],[1920,1080,1],[640,360,2],[960,540,2],[360,640,2],[540,960,2]]){
  const page=await browser.newPage({viewport:{width,height},screen:{width,height},deviceScaleFactor:dpr,isMobile:dpr===2,hasTouch:dpr===2});
  const errors=[],engineRequests=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/crime-rush/'))engineRequests.push(r.url());});
  await page.goto(base+'/');
  await page.waitForURL('**/crime-rush-library/?standalone=1');
  await page.waitForFunction(()=>Array.isArray(window.CrimeRushResourceManifest)&&document.querySelectorAll('#grid article').length===window.CrimeRushResourceManifest.length);
  const manifest=await page.evaluate(()=>[...CrimeRushResourceManifest]);
  assert.equal(manifest.length,584,'complete manifest including non-visual resources');
  assert.equal(new Set(manifest).size,manifest.length,'unique manifest paths');
  assert.deepEqual(await page.evaluate(()=>CrimeRushResourceManifest.filter(p=>/^assets\/sprites\/(vehicles|traffic)\//.test(p))),[]);
  assert.equal(await page.locator('#engineLink').isVisible(),false);
  assert.equal(await page.evaluate(()=>window.CrimeRushTouchGuard),true);
  await page.locator('#motorwayFilter').click();
  assert.ok(await page.locator('#grid article').count()>0);
  assert.equal(await page.locator('#grid article').count(),manifest.filter(p=>p.toLowerCase().includes('motorway-')).length);
  await page.locator('#filter').fill('vehicles/models/classic/sprites/body-side-90.webp');
  assert.equal(await page.locator('#grid article').count(),1);
  await page.locator('#grid img').evaluate(img=>img.decode());
  assert.equal(await page.locator('#grid img').evaluate(img=>img.naturalWidth),600);
  await page.locator('#filter').fill('vehicles/models/classic/vehicle.json');
  assert.equal(await page.locator('#grid article').count(),1);
  const href=await page.locator('#grid a').getAttribute('href');
  const response=await page.request.get(new URL(href,page.url()).href);
  assert.equal(response.status(),200);
  assert.equal((await response.json()).id,'classic');
  await page.locator('#filter').fill('support/phone-states.webp');
  assert.equal(await page.locator('#grid article').count(),1);
  assert.deepEqual(await page.locator('#grid img').evaluate(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight];}),[312,124]);
  await page.locator('#filter').fill('support/inventory-items.webp');
  assert.equal(await page.locator('#grid article').count(),1);
  assert.deepEqual(await page.locator('#grid img').evaluate(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight];}),[192,64]);
  await page.locator('#filter').fill('support/loading_1.webp');
  assert.equal(await page.locator('#grid article').count(),1);
  assert.deepEqual(await page.locator('#grid img').evaluate(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight];}),[1920,1080]);
  assert.deepEqual(engineRequests,[]);
  assert.deepEqual(errors,[]);
  console.log('Extracted standalone LIBRARY',engine.name(),width,height,dpr,'PASS');
  await page.close();
  }
 }finally{await browser.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
