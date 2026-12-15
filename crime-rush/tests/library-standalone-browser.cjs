const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const base=process.env.BASE_URL||'http://127.0.0.1:8002';
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  const errors=[],engineRequests=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/crime-rush/'))engineRequests.push(r.url());});
  await page.goto(base+'/');
  await page.waitForURL('**/crime-rush-library/?standalone=1');
  await page.waitForFunction(()=>Array.isArray(window.CrimeRushResourceManifest)&&document.querySelectorAll('#grid article').length===window.CrimeRushResourceManifest.length);
  const manifest=await page.evaluate(()=>[...CrimeRushResourceManifest]);
  assert.equal(manifest.length,568,'complete manifest including non-visual resources');
  assert.equal(new Set(manifest).size,manifest.length,'unique manifest paths');
  assert.deepEqual(await page.evaluate(()=>CrimeRushResourceManifest.filter(p=>/^assets\/sprites\/(vehicles|traffic)\//.test(p))),['assets/sprites/vehicles/pobeditel/side.webp']);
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
  assert.deepEqual(engineRequests,[]);
  assert.deepEqual(errors,[]);
  console.log('Extracted standalone LIBRARY: catalogue, filters, image, passport and independence OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
