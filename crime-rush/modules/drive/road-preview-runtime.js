/* Engine 2.0 road preview adapter. Legacy game loop remains unchanged. */
(function(root){'use strict';
let engine=null,simulationMs=0,visualDelta=0,lastRender=null,disposed=false;
function start(){
 if(disposed)throw Error('Road preview disposed');
 if(!engine){
  engine=root.CrimeRushEngine.create({step:1/60,maxFrame:8/60,maxSteps:8,renderInterval:1000/60-1,
   update:(_,dt)=>{
    const mark=performance.now();visualDelta+=dt;
    if(root.CrimeRushOrientation?.blocked()!==true&&root.CrimeRushRoadLab.moving()){
     prepareRoadFrame();DriveCrossroads.prepareFrame(distance-3000,distance+FOG_DEPTH+4000);
     t+=dt;const experimental=root.CrimeRushDrivingLab.active()&&root.CrimeRushRoadLab.driveMode()==='manual';
     distance+=experimental?root.CrimeRushDrivingLab.advance(dt,drivePressed('ArrowUp'),drivePressed('ArrowDown')):dt*driveVelocity*3*DRIVE_WORLD_SPEED;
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
function pause(){engine?.pause();simulationMs=0;visualDelta=0;lastRender=null;}
function dispose(){if(disposed)return;disposed=true;engine?.dispose();root.CrimeRushT1R13Drive?.dispose();}
document.addEventListener('visibilitychange',()=>{if(!engine||disposed)return;if(document.hidden)pause();else start();});
root.addEventListener('pagehide',e=>{if(e.persisted)pause();else if(engine)dispose();});
root.addEventListener('pageshow',e=>{if(e.persisted&&engine&&!disposed)start();});
root.CrimeRushRoadRuntime=Object.freeze({start,pause,dispose,stats:()=>engine?.stats()??null});
})(globalThis);
