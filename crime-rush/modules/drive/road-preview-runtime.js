/* Engine 2.0 road preview adapter. Legacy game loop remains unchanged. */
(function(root){'use strict';
let engine=null,world=null,fleet=null,initializing=null,simulationMs=0,visualDelta=0,lastRender=null,disposed=false;
async function start(){
 if(disposed)throw Error('Road preview disposed');
 if(!engine){
  world=root.CrimeRushRoadState.create({time:t,distance});fleet=root.CrimeRushVehicleFleet.create({open:root.CrimeRushVehicleRuntime.open,library:new URL('../../../crime-rush-library/',location.href)});
  engine=root.CrimeRushEngine.create({canvas:cv,library:new URL('../../../crime-rush-library/',location.href),clock:{step:1/60,maxFrame:8/60,maxSteps:8,renderInterval:1000/60-1,onError:e=>{reportDriveError(e);root.FailrunLoading?.fail('Ошибка отрисовки сцены: '+e.message);}},adapter:()=>({
   update:dt=>{
    const mark=performance.now();visualDelta+=dt;
    if(root.CrimeRushOrientation?.blocked()!==true&&root.CrimeRushRoadLab.moving()){
     prepareRoadFrame();DriveCrossroads.prepareFrame(distance-3000,distance+FOG_DEPTH+4000);
     const experimental=root.CrimeRushDrivingLab.active()&&root.CrimeRushRoadLab.driveMode()==='manual';
     const command=root.CrimeRushDriveInput.sample();
     const travel=experimental?root.CrimeRushDrivingLab.advance(dt,command.gas,command.brake):dt*driveVelocity*3*DRIVE_WORLD_SPEED;
     const next=world.advance(dt,travel);t=next.time;distance=next.distance;
     root.CrimeRushRoadLab.tickDrive(dt);
     root.CrimeRushDrivingLab.publishVehicleState();fleet.step(dt);
    }
    simulationMs+=performance.now()-mark;
   },
   render:f=>{
    const mark=performance.now(),interval=lastRender===null?0:f.now-lastRender;lastRender=f.now;root.CrimeRushPerformance?.begin();
    prepareRoadFrame();DriveCrossroads.prepareFrame(distance-3000,distance+FOG_DEPTH+4000);
    if(paused)CrimeRushSystems.clearWarnings();DriveHUD.update(driveVelocity);c.imageSmoothingEnabled=false;
    racing(Math.min(.05,visualDelta));root.FailrunLoading?.ready();
    root.CrimeRushPerformance?.record(interval,simulationMs,performance.now()-mark);simulationMs=0;visualDelta=0;
   },
   snapshot:()=>world.snapshot(),
   pause:()=>{root.CrimeRushDriveInput.clear();simulationMs=0;visualDelta=0;lastRender=null;},
   dispose:()=>{root.CrimeRushDriveInput.clear();root.CrimeRushT1R13Drive?.dispose();roadProjection.clear();fleet.dispose();}
  })});
  initializing=engine.initialize();
 }
 await initializing;if(!disposed&&!document.hidden)engine.resume();
}
function pause(){root.CrimeRushDriveInput.clear();if(engine?.snapshot().status==='running')engine.pause();simulationMs=0;visualDelta=0;lastRender=null;}
function dispose(){if(disposed)return;disposed=true;root.CrimeRushDriveInput.clear();engine?.dispose();}
document.addEventListener('visibilitychange',()=>{if(!engine||disposed)return;if(document.hidden)pause();else start().catch(e=>{if(!disposed)reportDriveError(e);});});
root.addEventListener('pagehide',e=>{if(e.persisted)pause();else if(engine)dispose();});
root.addEventListener('pageshow',e=>{if(e.persisted&&engine&&!disposed)start().catch(e=>{if(!disposed)reportDriveError(e);});});
function resetWorld(next){if(!world)return;const s=world.reset(next);fleet?.clear();t=s.time;distance=s.distance;}
root.CrimeRushRoadRuntime=Object.freeze({start,pause,dispose,resetWorld,world:()=>world?.snapshot()??null,stats:()=>engine?.stats()??null,snapshot:()=>engine?.snapshot()??null,addVehicle:options=>{if(!fleet||disposed)throw Error('Road fleet unavailable');return fleet.add(options);},removeVehicle:id=>fleet?.remove(id)??false,setVehicleInput:(id,value)=>fleet?.setInput(id,value),vehicles:()=>fleet?.snapshot()??[],fleetStats:()=>fleet?.stats()??null,queueVehicles:enqueue=>fleet?.queue({ctx:c,project,worldDistance:distance,physicalLane:(z,lane)=>motorwayLabActive()?lane+Math.sign(lane)*routeRoadGeometry(distance+z).inner:lane,referenceHeight:SpriteLibrary.driveReferenceHeight(I),scale:TRAFFIC_CAR_SCALE,enqueue})});
})(globalThis);
