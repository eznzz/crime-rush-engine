const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']});try{
 const page=await browser.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto((process.env.BASE_URL||'http://127.0.0.1:8000')+'/crime-rush/mission.html?id=t1-native-mission&nativeVehicle=yaichnitsa&nativeCharacter=alex-vo&seed=8');
 const garage=await page.locator('iframe').elementHandle().then(e=>e.contentFrame());assert.ok(garage);
 await garage.locator('#missionStart').waitFor({timeout:120000});await garage.locator('#missionStart').click();
 await page.waitForFunction(()=>document.querySelector('iframe')?.src.includes('stage=drive'),{},{timeout:120000});
 const frame=page.frames().find(f=>f.url().includes('stage=drive'));
 await frame.waitForFunction(()=>document.getElementById('failrunLoading')?.hidden&&CrimeRushRoadRuntime.trafficSnapshot().drawn>0,{},{timeout:120000});
 const site=await frame.evaluate(()=>{paused=true;const route=CrimeRushMissionBridge.worldRoute();if(route.segments().length===1)route.plan(38,1000);const s=CrimeRushRoadsideSites.allSites(0,20000).find(x=>x.id==='route-fuel:1');return s&&{id:s.id,world:s.world,lead:s.world-1000,revision:route.revision()};});
 assert.ok(site,'Town transition station must be committed');const boundary=await frame.evaluate(()=>CrimeRushMissionBridge.worldRoute().segments()[1].world);assert.ok(site.world>boundary,'Station must be after the town junction: '+JSON.stringify({site,boundary}));assert.ok(site.lead>3360,'Station must be committed beyond its render horizon: '+JSON.stringify(site));
 fs.mkdirSync('artifacts/city-station',{recursive:true});const rows=[];
 for(const [label,z] of [['approach',4000],['station',2200]]){
  const result=await frame.evaluate(({world,z})=>{paused=true;distance=world-z;const perf=CrimeRushPerformance;for(let i=0;i<4;i++){prepareRoadFrame();DriveCrossroads.prepareFrame(distance-3000,distance+FOG_DEPTH+4000);perf.begin();racing(0);}perf.beginCapture(30,{fixedQuality:true});for(let i=0;i<30;i++){prepareRoadFrame();DriveCrossroads.prepareFrame(distance-3000,distance+FOG_DEPTH+4000);perf.begin();const start=performance.now();racing(0);perf.record(16,0,performance.now()-start);}const row={distance,zone:CrimeRushEnvironment.zoneSnapshot(),metrics:perf.captureReport(),integrity:CrimeRushRenderIntegrity.snapshot()};perf.cancelCapture();return row;},{world:site.world,z});
  assert.ok(result.zone?.stations.some(s=>s.id===site.id),JSON.stringify(result.zone));assert.ok(result.zone.objects>0&&result.zone.hits>=30);assert.equal(result.integrity.errors,0,result.integrity.lastError);
  for(const key of ['landscapeP95','townLotsP95','roadsideQueueP95','painterP95'])assert.ok(Number.isFinite(result.metrics[key])&&result.metrics[key]>=0,key);
  rows.push({label,z,...result});await frame.locator('#cv').screenshot({path:'artifacts/city-station/'+label+'.png'});
 }
 assert.deepEqual(errors,[]);fs.writeFileSync('artifacts/city-station/transition.json',JSON.stringify({site,rows},null,2));console.log('CITY_STATION_TRANSITION '+JSON.stringify({site,rows:rows.map(({label,z,zone,metrics})=>({label,z,objects:zone.objects,stations:zone.stations.length,townLotsP95:metrics.townLotsP95,grainP95:metrics.grainP95,skyP95:metrics.skyP95,roadsideQueueP95:metrics.roadsideQueueP95,landscapeP95:metrics.landscapeP95,renderP95:metrics.renderP95}))}));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
