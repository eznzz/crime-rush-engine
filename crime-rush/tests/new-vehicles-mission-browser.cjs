'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE_URL||'http://127.0.0.1:8000';
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']});
 try{for(const [id,owner] of [['juls','juls'],['x-car','no-face']]){
  const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  try{
   await page.goto(base+'/crime-rush/mission.html?id=t1-native-mission&nativeVehicle='+id+'&nativeCharacter='+owner);
   const garage=await page.locator('iframe').elementHandle().then(e=>e.contentFrame());
   await garage.waitForFunction(()=>!!document.getElementById('missionStart')&&document.getElementById('failrunLoading')?.hidden,{},{timeout:90000});
   assert.equal(await garage.evaluate(()=>t1Garage.id),id);
   assert.equal(await garage.locator('#missionVehicleChoice').inputValue(),id);
   assert.equal(await garage.locator('#manChoice').inputValue(),owner);
   await garage.locator('#missionStart').click({timeout:60000});
   await page.waitForFunction(()=>document.querySelector('iframe')?.src.includes('stage=drive'),{},{timeout:120000});
   const f=page.frames().find(f=>f.url().includes('stage=drive'))||await page.waitForEvent('framenavigated',f=>f.url().includes('stage=drive'));
   await f.waitForFunction(()=>window.CrimeRushDriveInitialization?.status==='failed'||document.getElementById('failrunLoading')?.hidden&&CrimeRushRoadRuntime.trafficSnapshot().enabled&&CrimeRushRoadRuntime.trafficSnapshot().drawn>0,{},{timeout:120000});
   assert.equal(await f.evaluate(()=>CrimeRushDriveInitialization.status),'started');
   assert.equal(new URL(f.url()).searchParams.get('car'),id);
   assert.equal(new URL(f.url()).searchParams.get('man'),owner);
   const state=await f.evaluate(()=>({id:CrimeRushVehicleRenderer.selectedId(),physics:CrimeRushDrivingLab.snapshot().physicsProfile,distance}));
   assert.equal(state.id,id);assert.equal(state.physics,id);
   await f.waitForFunction(d=>distance>d+20,state.distance,{timeout:15000});
   await f.evaluate(()=>{t=360;});
   await page.getByRole('heading',{name:'Миссия выполнена',exact:true}).waitFor({timeout:20000});
   assert.deepEqual(errors,[]);console.log('Native mission PASS',id,owner);
  }finally{await page.close();}
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
