const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const cases=[['clear','off'],['clear','low'],['clear','high'],['storm','off'],['storm','high']];
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']}),results=[];try{
 for(const model of ['classic']){
  const page=await browser.newPage({viewport:{width:1280,height:900},deviceScaleFactor:1}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Drive scene:'))errors.push(m.text());});
  try{
   await page.goto((process.env.BASE_URL||'http://127.0.0.1:8000')+'/crime-rush/scene-lab/driving/');await page.waitForFunction(()=>!document.getElementById('car').disabled,{},{timeout:120000});
   const frame=page.frames().find(f=>f.url().includes('vehicleLab=1'));assert.ok(frame);
   await page.uncheck('#moving');await page.selectOption('#car',model);await page.waitForFunction(()=>!document.getElementById('car').disabled);await frame.waitForFunction(id=>CrimeRushDrivingLab.snapshot().renderedVehicleId===id,model,{timeout:60000});await page.selectOption('#environment','rural');
   await page.waitForFunction(()=>!document.getElementById('r13Panel').hidden&&document.getElementById('r13View').options.length===5);await page.locator('#r13Panel').evaluate(e=>e.open=true);await page.check('#r13RoadBeam');await page.uncheck('#r13LightSmooth');await page.selectOption('#r13LightTime','night');
   const revisions=await frame.evaluate(()=>Object.fromEntries(CrimeRushVehicleRenderer.ids.map(id=>[id,CrimeRushVehicleRenderer.lightingMaskSnapshot(id).revision])));
   for(const [weather,mode] of cases){
    await page.uncheck('#moving');await page.selectOption('#r13LightWeather',weather);await page.selectOption('#r13RoadMode',mode);
    await frame.waitForFunction(({weather,mode})=>CrimeRushAtmosphere.get()?.weather===weather&&CrimeRushAtmosphere.get().time==='night'&&CrimeRushVehicleRenderer.roadBeamState(CrimeRushAtmosphere.get())?.mode===mode,{weather,mode});
    await frame.evaluate(()=>{CrimeRushDrivingLab.restart(14000,66);CrimeRushPerformance.beginCapture(45);});await page.check('#moving');await frame.waitForFunction(()=>CrimeRushPerformance.captureReport()?.complete,{},{timeout:30000});
    const start=await frame.evaluate(()=>{CrimeRushPerformance.beginCapture(120);return CrimeRushRoadRuntime.world();});await frame.waitForFunction(()=>CrimeRushPerformance.captureReport()?.complete,{},{timeout:60000});
    const r=await frame.evaluate(()=>{const metrics=CrimeRushPerformance.captureReport(),world=CrimeRushRoadRuntime.world(),atmosphere=CrimeRushAtmosphere.get();return {metrics,world,weather:atmosphere.weather,time:atmosphere.time,mode:CrimeRushVehicleRenderer.roadBeamState(atmosphere).mode,revisions:Object.fromEntries(CrimeRushVehicleRenderer.ids.map(id=>[id,CrimeRushVehicleRenderer.lightingMaskSnapshot(id).revision]))};});
    assert.equal(r.metrics.frames,120);assert.ok(r.world.distance>start.distance);assert.equal(r.weather,weather);assert.equal(r.time,'night');assert.equal(r.mode,mode);assert.deepEqual(r.revisions,revisions);
    for(const k of ['fps','frameP50','frameP95','frameP99','renderP95','simulationP95','roadLightP95','roadLightMean'])assert.ok(Number.isFinite(r.metrics[k])&&r.metrics[k]>=0,k);assert.ok(r.metrics.fps>0);assert.ok(r.metrics.frameP50<=r.metrics.frameP95&&r.metrics.frameP95<=r.metrics.frameP99);
    assert.equal(r.metrics.roadLightBeamsMax,mode==='off'?0:2);assert.equal(r.metrics.roadLightActiveFrames,mode==='off'?0:120);assert.deepEqual(errors,[]);
    const row={model,weather,mode,...r.metrics,worldTravel:r.world.distance-start.distance,cacheUnchanged:true};results.push(row);console.log('LIGHTING_PERF '+JSON.stringify(row));
   }
   await page.uncheck('#moving');await page.uncheck('#r13RoadBeam');assert.equal(await frame.evaluate(()=>CrimeRushVehicleRenderer.roadBeamState()),null);
  }finally{await page.close();}
 }
 assert.equal(results.length,5);assert.deepEqual(results.map(r=>[r.model,r.weather,r.mode]),cases.map(([weather,mode])=>['classic',weather,mode]));
}finally{fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync('artifacts/lighting-performance.json',JSON.stringify({browser:'chromium',version:browser.version(),warmupFrames:45,captureFrames:120,baseline:'experimental OFF, same atmosphere',roadTiming:'CPU Canvas submission only',results},null,2)+'\n');await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
