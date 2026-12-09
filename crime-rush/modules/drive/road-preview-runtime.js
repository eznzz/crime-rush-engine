/* Engine 2.0 road preview adapter. Legacy game loop remains unchanged. */
(function(root){'use strict';
let traffic=null,trafficRenderers=new Map(),trafficGeneration=0,trafficLoading=false,trafficDrawn=0;
let engine=null,world=null,fleet=null,initializing=null,simulationMs=0,suspensionMs=0,visualDelta=0,lastRender=null,disposed=false,suspensionSettings=null,surfaceEnabled=false,wheelContactsEnabled=false,lastSurface=null,lateralEnabled=false,lastLateral=null,rollEnabled=false;
function clearTraffic(){trafficGeneration++;traffic=null;trafficLoading=false;trafficDrawn=0;impactTime=0;for(const r of trafficRenderers.values())r.dispose();trafficRenderers.clear();}
async function configureTraffic(enabled){if(disposed||(!engine&&!root.CrimeRushMissionBridge?.nativeVehicle()))throw Error('Road traffic unavailable');if(typeof enabled!=='boolean')throw Error('Invalid traffic switch');if(!enabled){clearTraffic();return false;}if(traffic)return true;if(trafficLoading)return false;trafficLoading=true;const token=++trafficGeneration,opened=new Map();try{for(const id of root.CrimeRushSimpleTraffic.models){const r=await root.CrimeRushVehicleRuntime.open(new URL('../../../crime-rush-library/',location.href),id);opened.set(id,r);r.configureLighting({mode:'auto'});r.configureLightEmission(true);r.configureRoadBeam(true);if(disposed||token!==trafficGeneration)return false;}trafficRenderers=opened;traffic=root.CrimeRushSimpleTraffic.create(root.CrimeRushSpeedExperience.WORLD_PER_KMH);return true;}finally{if(trafficRenderers!==opened)for(const r of opened.values())r.dispose();if(token===trafficGeneration)trafficLoading=false;}}
function trafficSnapshot(){return {enabled:!!traffic,loading:trafficLoading,drawn:trafficDrawn,renderers:trafficRenderers.size,cars:traffic?.snapshot()??[],collisions:traffic?.collisionSnapshot()??{count:0,last:null}};}
function queueTraffic(enqueue,atmosphere=null){trafficDrawn=0;if(!traffic)return;for(const car of traffic.snapshot()){const z=car.z;if(z<0||z>=1800)continue;const p=project(z),inner=(motorwayLabActive()||routeGeometryActive())?routeRoadGeometry(distance+z).inner:0,lane=root.CrimeRushSimpleTraffic.physicalLane(car.lane,inner),r=trafficRenderers.get(car.modelId),h=SpriteLibrary.driveReferenceHeight(I)*TRAFFIC_CAR_SCALE*p.q;if(!r||h<1)continue;
const beam=r.roadBeamState(atmosphere);
if(beam?.mode!=='off'&&beam?.anchors.length){const roadBounds=depth=>{if(!motorwayLabActive()&&!routeGeometryActive())return [-1,1];const g=routeRoadGeometry(distance+depth);return g.inner>0?(lane<0?[-g.outer,-g.inner]:[g.inner,g.outer]):[-g.outer,g.outer];};root.CrimeRushRoadLightProjection.draw(c,project,{...beam,profile:{...beam.profile,low:{...beam.profile.low,range:beam.profile.low.range*.5},high:{...beam.profile.high,range:beam.profile.high.range*.5}},atmosphere,lane,z,direction:car.direction,roadBounds});}
enqueue(z,()=>{c.save();try{c.globalAlpha=Math.min(1,(1800-z)/250);const view=car.direction<0?'front-00':'rear-00',cx=p.center+p.half*lane,shadow=r.shadow({nativeId:view,mirror:false},cx,p.y,h);
if(car.direction>0)DriveWetFX.drawRearSpray(c,{x:cx,y:p.y,height:h,width:shadow?.rx?shadow.rx*2:h,speed:car.speedKmh,weather:DriveRain.current(),atmosphere,time:t,seed:car.id});
if(shadow){c.save();c.translate(shadow.x,shadow.y);c.scale(Math.max(1,shadow.rx),Math.max(1,shadow.ry));const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(0,0,0,0.48)');g.addColorStop(.55,'rgba(0,0,0,0.30)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();}
r.draw(c,view,cx,p.y,h*r.definition.canvas.width/r.definition.referenceHeight,{speed:car.speedKmh,phase:car.phase,atmosphere,fogAmount:RoadsideObjects.groundMist(z,project),fogColor:root.CrimeRushAtmosphere?.fogColor()??'#fafbfb'});trafficDrawn++;}finally{c.restore();}},3);}}
function stepTraffic(dt,travel,pp=playerTrafficPosition()){if(!traffic||dt<=0)return [];const hits=traffic.step(dt,travel,{z:pp.z,lane:pp.lane,halfWidth:pp.halfWidth});if(hits.length){if(root.CrimeRushDrivingLab.setSpeed)root.CrimeRushDrivingLab.setSpeed(CrimeRushSpeed.toDisplaySpeed(driveVelocity)*.65);else{driveVelocity*=.65;syncSpeed();}for(const hit of hits){if(gameOver)break;applyDriveImpact(hit.direction<0?'oncoming':'side',hit.lane<pp.lane?1:-1);}}return hits;}
function beginSuspensionStep(experimental=true){if(!suspensionSettings)return null;const z=playerDepth(),p=project(z);return {beforeKmh:CrimeRushSpeed.toDisplaySpeed(driveVelocity),beforeDistance:distance,beforeLateral:lateralEnabled&&experimental?root.CrimeRushDrivingLab.lateralSample():null,beforeContact:surfaceEnabled&&wheelContactsEnabled&&experimental?{world:distance+z,lane:(W/2+x*450-p.center)/p.half}:null,experimental};}
function finishSuspensionStep(dt,step){if(!step||dt<=0||!suspensionSettings)return 0;const {beforeKmh,beforeDistance,beforeLateral,beforeContact,experimental}=step;
const suspensionMark=suspensionSettings?performance.now():0;lastLateral=beforeLateral?root.CrimeRushSuspensionDynamics.estimateLateral(beforeLateral,root.CrimeRushDrivingLab.lateralSample(),dt,{roadUnit:root.CrimeRushRoadCurvature.roadUnit,worldPerKmh:root.CrimeRushSpeedExperience.WORLD_PER_KMH}):null;
     if(suspensionSettings){const native=root.CrimeRushT1R13Drive;if(!native.hasRoadSuspension()){native.configureRoadSuspension(true,suspensionSettings);native.configureBodyRoll(rollEnabled);}const z=playerDepth(),p=project(z),lane=(W/2+x*450-p.center)/p.half;const surface=root.CrimeRushSurfaceState,options={from:beforeDistance+z,to:distance+z,lane,environment:root.CrimeRushMissionBridge?.worldRoute?.()?.at(distance+z)??root.CrimeRushEnvironment.get(),shoulderAt:(world,side)=>root.CrimeRushEnvironment.shoulderClear(world,side)&&root.CrimeRushEnvironmentModel.allowsShoulderExit(root.CrimeRushMissionBridge?.worldRoute?.()?.at(world)??root.CrimeRushEnvironment.get())&&sceneryControls.soil.checked&&root.CrimeRushEnvironment.layerAt('soil',world,true)!==false&&!DriveCrossroads.blocked(world)};lastSurface=surfaceEnabled&&experimental&&distance>beforeDistance?(wheelContactsEnabled?surface.wheelContacts({...options,from:beforeContact?.world??options.from,fromLane:beforeContact?.lane??lane,geometry:native.contactGeometry()}):surface.axles(options)):null;const shoulderContacts=lastSurface?.wheels?Object.values(lastSurface.wheels):[lastSurface?.front,lastSurface?.rear],shoulderRoughness=distance>beforeDistance?Math.min(1,Math.max(0,...shoulderContacts.filter(v=>['edge','gravel','soil','grass'].includes(v?.type)).map(v=>v.load*2))):0;native.stepRoadSuspension(dt,experimental?(CrimeRushSpeed.toDisplaySpeed(driveVelocity)-beforeKmh)/(3.6*dt):0,{shoulderRoughness,front:lastSurface?.front.load??0,rear:lastSurface?.rear.load??0,...(wheelContactsEnabled?{wheels:Object.fromEntries(root.CrimeRushSuspensionDynamics.wheelIds.map(id=>[id,lastSurface?.wheels?.[id]?.load??0]))}:{})},lastLateral?.accelerationMps2??0);return performance.now()-suspensionMark;}
return 0;}
async function start(){
 if(disposed)throw Error('Road preview disposed');
 if(!engine){
  world=root.CrimeRushRoadState.create({time:t,distance});fleet=root.CrimeRushVehicleFleet.create({open:root.CrimeRushVehicleRuntime.open,library:new URL('../../../crime-rush-library/',location.href)});
  engine=root.CrimeRushEngine.create({canvas:cv,library:new URL('../../../crime-rush-library/',location.href),clock:{step:1/60,maxFrame:8/60,maxSteps:8,renderInterval:1000/60-1,onError:e=>{reportDriveError(e);root.FailrunLoading?.fail('Ошибка отрисовки сцены: '+e.message);}},adapter:()=>({
   update:dt=>{
    const mark=performance.now();if(root.CrimeRushOrientation?.blocked()!==true)visualDelta+=dt;
    if(root.CrimeRushOrientation?.blocked()!==true&&root.CrimeRushRoadLab.moving()&&!gameOver){
     prepareRoadFrame();DriveCrossroads.prepareFrame(distance-3000,distance+FOG_DEPTH+4000);
     const experimental=root.CrimeRushDrivingLab.active()&&root.CrimeRushRoadLab.driveMode()==='manual';
     const command=root.CrimeRushDriveInput.sample(),suspensionStep=beginSuspensionStep(experimental);
     const travel=experimental?root.CrimeRushDrivingLab.advance(dt,command.gas,command.brake):dt*driveVelocity*3*DRIVE_WORLD_SPEED;
     const next=world.advance(dt,travel);t=next.time;distance=next.distance;
     root.CrimeRushRoadLab.tickDrive(dt);
     suspensionMs+=finishSuspensionStep(dt,suspensionStep);
     root.CrimeRushT1R13Drive?.stepLighting(dt);fleet.step(dt);if(traffic){impactTime=Math.max(0,impactTime-dt);stepTraffic(dt,travel);}root.CrimeRushDrivingLab.publishVehicleState();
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
   dispose:()=>{root.CrimeRushDriveInput.clear();root.CrimeRushT1R13Drive?.dispose();roadProjection.clear();fleet.dispose();clearTraffic();}
  })});
  initializing=engine.initialize();
 }
 await initializing;if(!disposed&&!document.hidden)engine.resume();
}
function pause(){root.CrimeRushDriveInput.clear();if(engine?.snapshot().status==='running')engine.pause();simulationMs=0;suspensionMs=0;visualDelta=0;lastRender=null;}
function clearSuspension(){suspensionSettings=null;surfaceEnabled=false;wheelContactsEnabled=false;lastSurface=null;lateralEnabled=false;lastLateral=null;rollEnabled=false;root.CrimeRushT1R13Drive?.resetRoadSuspension();}
function requireRoad(){if((!engine&&!root.CrimeRushMissionBridge?.nativeVehicle())||disposed)throw Error('Road suspension unavailable');}
function suspensionAvailable(){return !disposed&&!!root.CrimeRushSuspensionDynamics;}
function dispose(){if(disposed)return;disposed=true;clearSuspension();root.CrimeRushDriveInput.clear();engine?.dispose();}
document.addEventListener('visibilitychange',()=>{if(!engine||disposed)return;if(document.hidden)pause();else start().catch(e=>{if(!disposed)reportDriveError(e);});});
root.addEventListener('pagehide',e=>{if(e.persisted)pause();else if(engine)dispose();else if(traffic||trafficLoading)clearTraffic();});
root.addEventListener('pageshow',e=>{if(e.persisted&&engine&&!disposed)start().catch(e=>{if(!disposed)reportDriveError(e);});});
function resetWorld(next){if(disposed)throw Error('Road preview disposed');if(!world)return;const s=world.reset(next);fleet?.clear();traffic?.reset();CrimeRushDamage.reset();DriveHUD.render();gameOver=false;impactTime=0;lastSurface=null;lastLateral=null;root.CrimeRushT1R13Drive?.resetRoadSuspension();if(suspensionSettings){root.CrimeRushT1R13Drive?.configureRoadSuspension(true,suspensionSettings);root.CrimeRushT1R13Drive?.configureBodyRoll(rollEnabled);}t=s.time;distance=s.distance;}
function configureSuspension(enabled,settings={}){requireRoad();if(typeof enabled!=='boolean')throw Error('Invalid suspension enabled flag');const native=root.CrimeRushT1R13Drive;if(enabled){if(!suspensionAvailable())throw Error('Suspension dynamics module unavailable');root.CrimeRushSuspensionDynamics.validateOverrides(root.CrimeRushVehicleRegistry.typeProfiles.t1,settings);}const next=enabled?JSON.parse(JSON.stringify(settings)):null;native.configureRoadSuspension(enabled,next??{});suspensionSettings=next;if(!enabled)clearSuspension();else native.configureBodyRoll(rollEnabled);return suspensionSnapshot();}
function configureSurface(enabled){requireRoad();if(typeof enabled!=='boolean'||enabled&&!suspensionSettings)throw Error('Enable suspension first');surfaceEnabled=enabled;if(!enabled)wheelContactsEnabled=false;lastSurface=null;return surfaceSnapshot();}
function configureWheelContacts(enabled){requireRoad();if(typeof enabled!=='boolean'||enabled&&!surfaceEnabled)throw Error('Enable road surface first');wheelContactsEnabled=enabled;lastSurface=null;return surfaceSnapshot();}
function surfaceSnapshot(){return {enabled:surfaceEnabled,mode:wheelContactsEnabled?'wheels':'axles',contact:lastSurface?{front:{...lastSurface.front},rear:{...lastSurface.rear},...(lastSurface.wheels?{wheels:Object.fromEntries(Object.entries(lastSurface.wheels).map(([k,v])=>[k,{...v}]))}:{})}:null};}
function configureRoll(enabled){requireRoad();if(typeof enabled!=='boolean'||enabled&&!suspensionSettings)throw Error('Enable suspension first');root.CrimeRushT1R13Drive.configureBodyRoll(enabled);rollEnabled=enabled;return rollSnapshot();}
function rollSnapshot(){return {enabled:rollEnabled,pose:rollEnabled?root.CrimeRushT1R13Drive.roadBodyRollSnapshot().pose:null};}
function configureLateral(enabled){requireRoad();if(typeof enabled!=='boolean'||enabled&&!suspensionSettings)throw Error('Enable suspension first');lateralEnabled=enabled;lastLateral=null;return lateralSnapshot();}
function lateralSnapshot(){return {enabled:lateralEnabled,sample:lastLateral?{...lastLateral}:null};}
function suspensionSnapshot(){return {enabled:suspensionSettings!==null,state:root.CrimeRushT1R13Drive?.roadSuspensionSnapshot()??null};}
root.CrimeRushRoadRuntime=Object.freeze({beginSuspensionStep,finishSuspensionStep,configureTraffic,trafficSnapshot,trafficEnabled:()=>!!traffic,stepTraffic,configureSuspension,suspensionSnapshot,suspensionAvailable,configureLateral,lateralSnapshot,configureRoll,rollSnapshot,configureSurface,configureWheelContacts,surfaceSnapshot,start,pause,dispose,resetWorld,world:()=>world?.snapshot()??null,stats:()=>engine?.stats()??null,snapshot:()=>engine?.snapshot()??null,addVehicle:options=>{if(!fleet||disposed)throw Error('Road fleet unavailable');return fleet.add(options);},removeVehicle:id=>fleet?.remove(id)??false,setVehicleInput:(id,value)=>fleet?.setInput(id,value),vehicles:()=>fleet?.snapshot()??[],fleetStats:()=>fleet?.stats()??null,queueVehicles:(enqueue,atmosphere=null)=>{queueTraffic(enqueue,atmosphere);return fleet?.queue({ctx:c,project,worldDistance:distance,physicalLane:(z,lane)=>motorwayLabActive()?lane+Math.sign(lane)*routeRoadGeometry(distance+z).inner:lane,referenceHeight:SpriteLibrary.driveReferenceHeight(I),scale:TRAFFIC_CAR_SCALE,enqueue});}});
})(globalThis);
