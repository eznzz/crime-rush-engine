/* Engine 2.0 road preview adapter. Legacy game loop remains unchanged. */
(function(root){'use strict';
let engine=null,world=null,simulationMs=0,visualDelta=0,lastRender=null,disposed=false;
function start(){
 if(disposed)throw Error('Road preview disposed');
 if(!engine){
  world=root.CrimeRushRoadState.create({time:t,distance});
  engine=root.CrimeRushEngine.create({state:world,step:1/60,maxFrame:8/60,maxSteps:8,renderInterval:1000/60-1,
   update:(state,dt)=>{
    const mark=performance.now();visualDelta+=dt;
    if(root.CrimeRushOrientation?.blocked()!==true&&root.CrimeRushRoadLab.moving()){
     prepareRoadFrame();DriveCrossroads.prepareFrame(distance-3000,distance+FOG_DEPTH+4000);
     const experimental=root.CrimeRushDrivingLab.active()&&root.CrimeRushRoadLab.driveMode()==='manual';
     const command=root.CrimeRushDriveInput.sample();
     const travel=experimental?root.CrimeRushDrivingLab.advance(dt,command.gas,command.brake):dt*driveVelocity*3*DRIVE_WORLD_SPEED;
     const next=state.advance(dt,travel);t=next.time;distance=next.distance;
     root.CrimeRushRoadLab.tickDrive(dt);
    }
    simulationMs+=performance.now()-mark;
   },
   render:(_,f)=>{
    const mark=performance.now(),interval=lastRender===null?0:f.now-lastRender;lastRender=f.now;root.CrimeRushPerformance?.begin();
    prepareRoadFrame();DriveCrossroads.prepareFrame(distance-3000,distance+FOG_DEPTH+4000);
    if(paused)CrimeRushSystems.clearWarnings();DriveHUD.update(driveVelocity);c.imageSmoothingEnabled=false;
    racing(Math.min(.05,visualDelta));root.FailrunLoading?.ready();
    root.CrimeRushPerformance?.record(interval,simulationMs,performance.now()-mark);simulationMs=0;visualDelta=0;
   },
   onError:e=>{reportDriveError(e);root.FailrunLoading?.fail('Ошибка отрисовки сцены: '+e.message);}
  });
 }
 if(!document.hidden)engine.start();
}
function pause(){root.CrimeRushDriveInput.clear();engine?.pause();simulationMs=0;visualDelta=0;lastRender=null;}
function dispose(){if(disposed)return;disposed=true;root.CrimeRushDriveInput.clear();engine?.dispose();root.CrimeRushT1R13Drive?.dispose();}
document.addEventListener('visibilitychange',()=>{if(!engine||disposed)return;if(document.hidden)pause();else start();});
root.addEventListener('pagehide',e=>{if(e.persisted)pause();else if(engine)dispose();});
root.addEventListener('pageshow',e=>{if(e.persisted&&engine&&!disposed)start();});
function resetWorld(next){if(!world)return;const s=world.reset(next);t=s.time;distance=s.distance;}
root.CrimeRushRoadRuntime=Object.freeze({start,pause,dispose,resetWorld,world:()=>world?.snapshot()??null,stats:()=>engine?.stats()??null});
})(globalThis);
