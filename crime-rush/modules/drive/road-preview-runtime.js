/* Engine 2.0 road preview adapter. Legacy game loop remains unchanged. */
(function(root){'use strict';
let engine=null,world=null,fleet=null,initializing=null,simulationMs=0,suspensionMs=0,visualDelta=0,lastRender=null,disposed=false,suspensionSettings=null,surfaceEnabled=false,wheelContactsEnabled=false,lastSurface=null,lateralEnabled=false,lastLateral=null,rollEnabled=false;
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
     const command=root.CrimeRushDriveInput.sample(),beforeKmh=CrimeRushSpeed.toDisplaySpeed(driveVelocity),beforeDistance=distance,beforeLateral=lateralEnabled&&experimental?root.CrimeRushDrivingLab.lateralSample():null,beforeContact=surfaceEnabled&&wheelContactsEnabled&&experimental?(()=>{const z=playerDepth(),p=project(z);return {world:distance+z,lane:(W/2+x*450-p.center)/p.half};})():null;
     const travel=experimental?root.CrimeRushDrivingLab.advance(dt,command.gas,command.brake):dt*driveVelocity*3*DRIVE_WORLD_SPEED;
     const next=world.advance(dt,travel);t=next.time;distance=next.distance;
     root.CrimeRushRoadLab.tickDrive(dt);
     const suspensionMark=suspensionSettings?performance.now():0;lastLateral=beforeLateral?root.CrimeRushSuspensionDynamics.estimateLateral(beforeLateral,root.CrimeRushDrivingLab.lateralSample(),dt,{roadUnit:root.CrimeRushRoadCurvature.roadUnit,worldPerKmh:root.CrimeRushSpeedExperience.WORLD_PER_KMH}):null;
     if(suspensionSettings){const native=root.CrimeRushT1R13Drive;if(!native.hasRoadSuspension()){native.configureRoadSuspension(true,suspensionSettings);native.configureBodyRoll(rollEnabled);}const z=playerDepth(),p=project(z),lane=(W/2+x*450-p.center)/p.half;const surface=root.CrimeRushSurfaceState,options={from:beforeDistance+z,to:distance+z,lane,environment:root.CrimeRushEnvironment.get(),shoulderAt:world=>root.CrimeRushEnvironmentModel.allowsShoulderExit(root.CrimeRushEnvironment.get())&&sceneryControls.soil.checked&&root.CrimeRushEnvironment.layerAt('soil',world,true)!==false&&!DriveCrossroads.blocked(world)};lastSurface=surfaceEnabled&&experimental&&distance>beforeDistance?(wheelContactsEnabled?surface.wheelContacts({...options,from:beforeContact?.world??options.from,fromLane:beforeContact?.lane??lane,geometry:native.contactGeometry()}):surface.axles(options)):null;native.stepRoadSuspension(dt,experimental?(CrimeRushSpeed.toDisplaySpeed(driveVelocity)-beforeKmh)/(3.6*dt):0,{front:lastSurface?.front.load??0,rear:lastSurface?.rear.load??0,...(wheelContactsEnabled?{wheels:Object.fromEntries(root.CrimeRushSuspensionDynamics.wheelIds.map(id=>[id,lastSurface?.wheels?.[id]?.load??0]))}:{})},lastLateral?.accelerationMps2??0);suspensionMs+=performance.now()-suspensionMark;}
     root.CrimeRushT1R13Drive?.stepLighting(dt);root.CrimeRushDrivingLab.publishVehicleState();fleet.step(dt);
    }
    simulationMs+=performance.now()-mark;
   },
   render:f=>{
    const mark=performance.now(),interval=lastRender===null?0:f.now-lastRender;lastRender=f.now;root.CrimeRushPerformance?.begin();
    prepareRoadFrame();DriveCrossroads.prepareFrame(distance-3000,distance+FOG_DEPTH+4000);
    if(paused)CrimeRushSystems.clearWarnings();DriveHUD.update(driveVelocity);c.imageSmoothingEnabled=false;
    racing(Math.min(.05,visualDelta));root.FailrunLoading?.ready();
    root.CrimeRushPerformance?.record(interval,simulationMs,performance.now()-mark,suspensionMs);simulationMs=0;suspensionMs=0;visualDelta=0;
   },
   snapshot:()=>world.snapshot(),
   pause:()=>{root.CrimeRushDriveInput.clear();simulationMs=0;suspensionMs=0;visualDelta=0;lastRender=null;},
   dispose:()=>{root.CrimeRushDriveInput.clear();root.CrimeRushT1R13Drive?.dispose();roadProjection.clear();fleet.dispose();}
  })});
  initializing=engine.initialize();
 }
 await initializing;if(!disposed&&!document.hidden)engine.resume();
}
function pause(){root.CrimeRushDriveInput.clear();if(engine?.snapshot().status==='running')engine.pause();simulationMs=0;suspensionMs=0;visualDelta=0;lastRender=null;}
function clearSuspension(){suspensionSettings=null;surfaceEnabled=false;wheelContactsEnabled=false;lastSurface=null;lateralEnabled=false;lastLateral=null;rollEnabled=false;root.CrimeRushT1R13Drive?.resetRoadSuspension();}
function requireRoad(){if(!engine||disposed)throw Error('Road suspension unavailable');}
function suspensionAvailable(){return !disposed&&!!root.CrimeRushSuspensionDynamics;}
function dispose(){if(disposed)return;disposed=true;clearSuspension();root.CrimeRushDriveInput.clear();engine?.dispose();}
document.addEventListener('visibilitychange',()=>{if(!engine||disposed)return;if(document.hidden)pause();else start().catch(e=>{if(!disposed)reportDriveError(e);});});
root.addEventListener('pagehide',e=>{if(e.persisted)pause();else if(engine)dispose();});
root.addEventListener('pageshow',e=>{if(e.persisted&&engine&&!disposed)start().catch(e=>{if(!disposed)reportDriveError(e);});});
function resetWorld(next){if(disposed)throw Error('Road preview disposed');if(!world)return;const s=world.reset(next);fleet?.clear();lastSurface=null;lastLateral=null;root.CrimeRushT1R13Drive?.resetRoadSuspension();if(suspensionSettings){root.CrimeRushT1R13Drive?.configureRoadSuspension(true,suspensionSettings);root.CrimeRushT1R13Drive?.configureBodyRoll(rollEnabled);}t=s.time;distance=s.distance;}
function configureSuspension(enabled,settings={}){requireRoad();if(typeof enabled!=='boolean')throw Error('Invalid suspension enabled flag');const native=root.CrimeRushT1R13Drive;if(enabled){if(!suspensionAvailable())throw Error('Suspension dynamics module unavailable');root.CrimeRushSuspensionDynamics.validateOverrides(root.CrimeRushVehicleRegistry.typeProfiles.t1,settings);}const next=enabled?JSON.parse(JSON.stringify(settings)):null;native.configureRoadSuspension(enabled,next??{});suspensionSettings=next;if(!enabled)clearSuspension();else native.configureBodyRoll(rollEnabled);return suspensionSnapshot();}
function configureSurface(enabled){requireRoad();if(typeof enabled!=='boolean'||enabled&&!suspensionSettings)throw Error('Enable suspension first');surfaceEnabled=enabled;if(!enabled)wheelContactsEnabled=false;lastSurface=null;return surfaceSnapshot();}
function configureWheelContacts(enabled){requireRoad();if(typeof enabled!=='boolean'||enabled&&!surfaceEnabled)throw Error('Enable road surface first');wheelContactsEnabled=enabled;lastSurface=null;return surfaceSnapshot();}
function surfaceSnapshot(){return {enabled:surfaceEnabled,mode:wheelContactsEnabled?'wheels':'axles',contact:lastSurface?{front:{...lastSurface.front},rear:{...lastSurface.rear},...(lastSurface.wheels?{wheels:Object.fromEntries(Object.entries(lastSurface.wheels).map(([k,v])=>[k,{...v}]))}:{})}:null};}
function configureRoll(enabled){requireRoad();if(typeof enabled!=='boolean'||enabled&&!suspensionSettings)throw Error('Enable suspension first');root.CrimeRushT1R13Drive.configureBodyRoll(enabled);rollEnabled=enabled;return rollSnapshot();}
function rollSnapshot(){return {enabled:rollEnabled,pose:rollEnabled?root.CrimeRushT1R13Drive.roadBodyRollSnapshot().pose:null};}
function configureLateral(enabled){requireRoad();if(typeof enabled!=='boolean'||enabled&&!suspensionSettings)throw Error('Enable suspension first');lateralEnabled=enabled;lastLateral=null;return lateralSnapshot();}
function lateralSnapshot(){return {enabled:lateralEnabled,sample:lastLateral?{...lastLateral}:null};}
function suspensionSnapshot(){return {enabled:suspensionSettings!==null,state:root.CrimeRushT1R13Drive?.roadSuspensionSnapshot()??null};}
root.CrimeRushRoadRuntime=Object.freeze({configureSuspension,suspensionSnapshot,suspensionAvailable,configureLateral,lateralSnapshot,configureRoll,rollSnapshot,configureSurface,configureWheelContacts,surfaceSnapshot,start,pause,dispose,resetWorld,world:()=>world?.snapshot()??null,stats:()=>engine?.stats()??null,snapshot:()=>engine?.snapshot()??null,addVehicle:options=>{if(!fleet||disposed)throw Error('Road fleet unavailable');return fleet.add(options);},removeVehicle:id=>fleet?.remove(id)??false,setVehicleInput:(id,value)=>fleet?.setInput(id,value),vehicles:()=>fleet?.snapshot()??[],fleetStats:()=>fleet?.stats()??null,queueVehicles:enqueue=>fleet?.queue({ctx:c,project,worldDistance:distance,physicalLane:(z,lane)=>motorwayLabActive()?lane+Math.sign(lane)*routeRoadGeometry(distance+z).inner:lane,referenceHeight:SpriteLibrary.driveReferenceHeight(I),scale:TRAFFIC_CAR_SCALE,enqueue})});
})(globalThis);
