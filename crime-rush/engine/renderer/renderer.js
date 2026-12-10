let driveCanvasGuard=null;function renderGuard(){return driveCanvasGuard??(driveCanvasGuard=driveSurface.createStateGuard());}let driveRenderErrors=0,lastDriveError='';window.CrimeRushRenderIntegrity={snapshot:()=>({errors:driveRenderErrors,lastError:lastDriveError,...(driveCanvasGuard?.stats()??{depth:0,repairs:0}),width:W,rasterWidth:cv.width,world:distance})};function reportDriveError(e){driveRenderErrors++;if(!CRIME_RUSH_GAME)window.FailrunLoading?.fail('Ошибка отрисовки сцены: '+String(e));const msg=String(e);if(msg!==lastDriveError){lastDriveError=msg;console.error('Drive scene:',e);}}
// Camera-only raster movement. No changes to projection or collision coordinates.
function speedShakeIntensity(kmh,limit){return limit>0?Math.pow(clamp((kmh/limit-.95)/.05,0,1),1.5):0;}
function racing(dt=0){
 const errorsBefore=driveRenderErrors;
 const shake=paused||gameOver||dt<=0?0:1*speedShakeIntensity(CrimeRushSpeed.toDisplaySpeed(driveVelocity),window.CrimeRushDrivingLab?.effectiveSpeedLimit?.()??CrimeRushSpeed.limitKmh());
 // Slight overscan avoids exposing unpainted canvas edges. HUD is separate DOM.
 renderGuard().scope(()=>{c.setTransform(cv.width/W,0,0,cv.height/H,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.imageSmoothingEnabled=false;if(shake>0){const dx=Math.round(shake*(.65*Math.sin(t*53)+.35*Math.sin(t*91))),dy=Math.round(shake*(.7*Math.sin(t*67)+.3*Math.sin(t*113)));c.translate(W/2+dx,H/2+dy);c.scale(1+4*shake/Math.min(W,H),1+4*shake/Math.min(W,H));c.translate(-W/2,-H/2);}

 const layers=[];const queue=(z,draw,priority=0)=>{if(Number.isFinite(z))layers.push({z,draw,priority});};
 const lab=!!window.CrimeRushRoadLab,session=!!window.CrimeRushAtmosphereSession?.enabled();if(lab||session){const p=CrimeRushAtmosphere.tick(lab||!paused?dt:0);if(p)CrimeRushRainAmbience.update(window.PreviewAudio,p.dynamic?p.precipitation:({clear:0,rain:.4,storm:1}[p.rain]||0));else CrimeRushRainAmbience.stop();}
 const landStart=performance.now();try{renderGuard().scope(()=>landscape(queue));}catch(e){reportDriveError(e);}finally{window.CrimeRushPerformance?.landscape(performance.now()-landStart);}
 try{renderGuard().scope(()=>{if(!window.CrimeRushRoadLab||window.CrimeRushRoadLab.eventsPreview()){RoadObstacles.draw(c,project,distance,I,queue,trafficMode.value==='two');DriveMedkits.draw(c,project,distance,queue);DriveRepairKits.draw(c,project,distance,queue);window.CrimeRushFuelPickups?.draw(c,project,distance,queue);}});}catch(e){reportDriveError(e);}
 const ref=SpriteLibrary.driveReferenceHeight(I);
 const twoWay=trafficMode.value==='two';
 const pp=playerTrafficPosition();
 const diagnostic=window.__crimeRushHitboxOverlay&&lab&&window.CrimeRushHitbox;const hitPolygons=[];const playerHit=diagnostic?diagnostic.footprint(window.CrimeRushT1R13Drive?.getConfig()?.hitbox,pp.lane,pp.z,pp.halfWidth,18):null;
 if(diagnostic){hitPolygons.push(playerHit);queue(-1000,()=>{let playerState='clear';for(const p of hitPolygons.slice(1)){const state=diagnostic.state(playerHit,p);if(state==='contact'||state==='near'&&playerState==='clear')playerState=state;diagnostic.draw(c,p.map(([lane,z])=>{const q=project(Math.max(0,z));return [q.center+q.half*physicalLane(z,lane),q.y];}),diagnostic.colors[state]);}diagnostic.draw(c,playerHit.map(([lane,z])=>{const q=project(Math.max(0,z));return [q.center+q.half*physicalLane(z,lane),q.y];}),diagnostic.colors[playerState]);},99);}
 const motorwayLab=lab&&CrimeRushEnvironment.get()==='motorway';const traffic=window.CrimeRushRoadRuntime?.trafficEnabled()?window.CrimeRushRoadRuntime.friendCars():lab&&!window.CrimeRushRoadLab.trafficEnabled()?[]:motorwayLab?CrimeRushMotorwayTraffic.preview(distance,t,depth,!!window.CrimeRushDrivingLab?.active()).filter(v=>twoWay||!v.opposite):passing.visible(twoWay,pp.z,pp.lane,pp.halfWidth).concat(twoWay?oncoming.cars:[]);
 function drawTraffic(v){
 const {lane,z,opposite,model}=v;const renderLane=lane+(v.offset||0);
  const p=opposite||motorwayLab?project(z):passingProjection(z,renderLane),xx=opposite||motorwayLab?p.center+p.half*(motorwayLab?renderLane:(typeof physicalLane==='function'?physicalLane(z,renderLane):renderLane)):p.x,nh=TRAFFIC_CAR_SCALE*p.q*ref;
  const opacity=(v.opacity??1)*(opposite||motorwayLab?clamp((1800-z)/500,0,1):clamp((1460-z)/310,0,1));if(opacity<=0||nh<1)return;
  c.save();c.globalAlpha=opacity;
  const lateral=(motorwayLab?renderLane:physicalLane(z,renderLane))-physicalLane(pp.z,pp.lane),rearTurn=!opposite&&DriveTraffic.rearTurn(z,pp.z,lateral);const friend=window.CrimeRushRoadRuntime?.friendRenderer(model);if(friend){try{const turn=rearTurn,view=turn?'rear-turn-01':'rear-00',mirror=turn&&((lateral<0)!==(friend.definition.rearNose==='right')),speed=CrimeRushSpeed.toDisplaySpeed(v.motionSpeed??v.cruiseSpeed??85),shadow=friend.shadow({nativeId:view,mirror},xx,p.y,nh);if(shadow)softCarShadow(shadow.x,shadow.y,shadow.rx,shadow.ry,false);friend.draw(c,view,xx,p.y,nh*friend.definition.canvas.width/friend.definition.referenceHeight,{speed,phase:t*speed/(3.6*.3),mirror,atmosphere:CrimeRushAtmosphere.get(),fogAmount:RoadsideObjects.groundMist(z,project)});}finally{c.restore();}return;}
  const experimental=window.CrimeRushDrivingLab?.active(),pose=experimental?CrimeRushVehiclePose.trafficFrame(v,z,renderLane,motorwayLab,window.CrimeRushDrivingLab.settings(),rearTurn,lateral):null;
  const frame=pose||(opposite?DriveTraffic.frameFor(model,DriveTraffic.perspective(project,z,renderLane),trafficAvailable,true):DriveTraffic.sameDirectionFrame(model,lateral,trafficAvailable,rearTurn));
  if(frame){const factor=Math.max(80,Math.min(150,Number(trafficSpeedControl.value)))/100,npcSpeed=experimental&&motorwayLab?Math.abs(v.worldSpeed)/(3*DRIVE_WORLD_SPEED):experimental&&Number.isFinite(v.motionSpeed)?v.motionSpeed:(experimental?(v.cruiseSpeed??85):85)*factor;const wheelTravel=experimental?CrimeRushVehiclePose.wheelPhase(v,npcSpeed,motorwayLab):t*npcSpeed*3+lane*31;if(!opposite){const a=I[frame.name],width=a?.naturalWidth?nh*a.naturalWidth/a.naturalHeight:nh;DriveWetFX.drawRearSpray(c,{x:xx,y:p.y,height:nh,width,speed:npcSpeed,weather:DriveRain.current(),atmosphere:CrimeRushAtmosphere.get(),time:t,seed:lane});}drawDriveCar(frame,xx,p.y,nh,3+lane*2,false,z,0,npcSpeed,wheelTravel);}c.restore();
 }
 for(const v of traffic){queue(v.z,()=>drawTraffic(v),3);if(diagnostic&&v.z>=0&&v.z<1800){const friend=window.CrimeRushRoadRuntime?.friendRenderer(v.model);hitPolygons.push(diagnostic.footprint(friend?.getConfig?.()?.hitbox,v.lane+(v.offset||0),v.z,.13,18,v.opposite?-1:1));}}
 if(diagnostic)for(const v of window.CrimeRushRoadRuntime?.trafficSnapshot()?.cars??[]){if(v.z>=0&&v.z<1800)hitPolygons.push(diagnostic.footprint(window.CrimeRushRoadRuntime.trafficHitbox(v.modelId),v.lane,v.z,.13*v.scale,18*v.scale,v.direction));}
 window.CrimeRushRoadRuntime?.queueVehicles?.(queue,CrimeRushAtmosphere.get());
 const groundY=PLAYER_GROUND_Y,pos=lab&&!window.CrimeRushDrivingLab?.active()?motorwayPreviewPlayerX(W/2+x*450,pp.z,pp.halfWidth):pp.px,playerProjection=project(pp.z),renderPlayerLane=(pos-playerProjection.center)/playerProjection.half;const atmosphere=CrimeRushAtmosphere.get();
 const t1Preview=window.CrimeRushT1R13Drive?.active()?window.CrimeRushT1R13Drive:window.CrimeRushT1DrivePreview?.active()?window.CrimeRushT1DrivePreview:null;
 const player=displayedPlayerFrame(pos,groundY),baseHeight=PLAYER_CAR_SCALE*((groundY-hy)/(H-hy))*ref,height=(t1Preview||player.calibrated)?CrimeRushVehiclePose.playerBase(baseHeight):SpriteLibrary.drivePlayerHeight(I,player.name,baseHeight,player.visualAngle),asset=I[player.name],poseLayout=player.calibrated?CrimeRushVehiclePose.layout(player,pos,groundY,height):null;
 if(t1Preview){const surface=window.CrimeRushSurfaceState,geometry=t1Preview.contactGeometry?.();let roughness=0;if(surface&&geometry&&window.CrimeRushDrivingLab?.shoulderPermission?.()?.active){const half=Math.max(geometry.frontHalfTrackLane,geometry.rearHalfTrackLane);const g=routeRoadGeometry(distance+pp.z);const edge=g.level>0?g.outer:1;roughness=DriveCrossroads.blocked(distance+pp.z)?0:clamp((Math.abs(renderPlayerLane)+half-edge)/.08,0,1);}t1Preview.tick(paused?0:dt,CrimeRushSpeed.toDisplaySpeed(driveVelocity),roughness);}
 const t1Effects=t1Preview?.effects(player,pos,groundY,height);
 const dustGeometry=t1Preview?.contactGeometry?.(),dustSurface=window.CrimeRushSurfaceState,dustSpeed=CrimeRushSpeed.toDisplaySpeed(driveVelocity),dustContacts=[];
 if(dustGeometry&&dustSurface&&Math.abs(renderPlayerLane)>.5&&window.CrimeRushDrivingLab?.shoulderPermission?.()?.active){
  for(const [axis,offset,half] of [['front',dustGeometry.wheelbaseWorld,dustGeometry.frontHalfTrackLane],['rear',0,dustGeometry.rearHalfTrackLane]])for(const side of [-1,1]){
   const lane=renderPlayerLane+side*half,z=pp.z+offset,world=distance+z,environment=window.CrimeRushMissionBridge?.worldRoute?.()?.at(world)??CrimeRushEnvironment.get();
   const sample=dustSurface.sample(world,lane,environment,{roadAt:routeRoadGeometry,environmentAt:at=>window.CrimeRushEnvironment.routeAt(at),junctionAt:at=>DriveCrossroads.blocked(at),shoulderAt:(at,side)=>CrimeRushEnvironment.shoulderClear(at,side)&&CrimeRushEnvironmentModel.allowsShoulderExit(environment)&&sceneryControls.soil.checked&&CrimeRushEnvironment.layerAt('soil',at,true)!==false&&!DriveCrossroads.blocked(at)});
   if(['gravel','soil'].includes(sample.type)){const projection=project(z);dustContacts.push({id:axis+side,side,x:projection.center+projection.half*lane,y:projection.y});}
  }
 }
 if(!paused)DriveExhaust.updateDust(dt,dustSpeed,dustContacts,height,atmosphere?.wet??0,player.signedAngle??0);
 CrimeRushRainAmbience.updateShoulder(window.PreviewAudio,paused?0:dustSpeed,dustContacts.length);
 const audibleTraffic=window.CrimeRushRoadRuntime?.trafficEnabled()?window.CrimeRushRoadRuntime.trafficSnapshot().cars:traffic.map(v=>({z:v.z,lane:v.lane+(v.offset||0),direction:v.opposite?-1:1,speedKmh:v.motionSpeed??v.cruiseSpeed??65}));
 CrimeRushRainAmbience.updateScene(window.PreviewAudio,CrimeRushEnvironment.routeAt(distance+pp.z)??CrimeRushEnvironment.get(),dustSpeed,audibleTraffic,pp.lane,pp.z,!paused&&!gameOver&&!document.hidden,CrimeRushInstruments.getRpm(),drivePressed('ArrowUp')&&!braking?1:braking?.05:.25,CrimeRushInstruments.getGear(),window.CrimeRushT1R13Drive?.drivingPassport?.()?.engineTone??'classic');

 if(!paused&&(t1Effects||asset?.naturalWidth))DriveSparks.update(dt,driveVelocity,t1Effects?.centerX??pos,groundY,t1Effects?.height??height,t1Effects?.width??(poseLayout?.visibleWidth??asset.width/asset.height*height),player.flip,player.nativeId?player.keyAngle:(Number(player.name.split('-')[1])||0));
 if(!paused)DriveWind.update(dt,CrimeRushSpeed.toDisplaySpeed(driveVelocity),t1Effects?.centerX??pos,groundY,t1Effects?.width??(asset?.naturalWidth?(poseLayout?.visibleWidth??asset.width/asset.height*height):0),t1Effects?.height??height,document.getElementById("windFx").checked,DriveRain.isStorm()?3:DriveRain.current()==='clear'?.5:1);
 DriveWetFX.update(lab&&atmosphere?.dynamic?dt:paused?0:dt,DriveRain.current(),CrimeRushSpeed.toDisplaySpeed(driveVelocity),W,H,t1Effects?{x:pos,y:groundY,h:height,contacts:t1Effects.contacts}:{asset,x:pos,y:groundY,h:height,flip:player.flip,offset:SpriteLibrary.driveGroundOffset(I,player.name,height),pose:poseLayout,frame:player});
 const nativeLab=lab&&window.CrimeRushDrivingLab?.active()&&!!t1Preview&&t1Preview===window.CrimeRushT1R13Drive,nativeMission=!!window.CrimeRushMissionBridge?.nativeVehicle()&&t1Preview===window.CrimeRushT1R13Drive,roadBeam=(nativeLab||nativeMission)?t1Preview.roadBeamState?.(atmosphere):null;
 if(roadBeam){try{const variable=routeGeometryActive()||motorwayLab,roadBounds=z=>{if(!variable)return [-1,1];const g=routeRoadGeometry(distance+z);return g.inner>0?(renderPlayerLane<0?[-g.outer,-g.inner]:[g.inner,g.outer]):[-g.outer,g.outer];};const perf=window.CrimeRushPerformance,measuring=perf?.capturing?.(),start=measuring?performance.now():0,result=CrimeRushRoadLightProjection.draw(c,project,{...roadBeam,profile:CrimeRushRoadLightProjection.playerProfile(roadBeam.profile),atmosphere,roadBounds,lane:renderPlayerLane,z:pp.z,angle:player.signedAngle??0});if(measuring)perf.roadLight(performance.now()-start,result.beams);}catch(e){reportDriveError(e);}}
 else if(!nativeLab&&(window.CrimeRushManualHeadlights??atmosphere?.headlights)){const lamp=window.CrimeRushManualHeadlights===true?{...atmosphere,headlights:true,headlightStrength:1,wet:atmosphere?.wet??0}:atmosphere;queue(pp.z,()=>CrimeRushAtmosphereDraw.beam(c,project,renderPlayerLane,pp.z,(player.signedAngle??player.visualAngle*(player.flip?-1:1)),lamp),-1);}
 queue(pp.z,()=>{c.save();DriveWind.draw(c);DriveSparks.draw(c);DriveWetFX.drawSpray(c);DriveWetFX.drawRearSpray(c,{x:t1Effects?.centerX??pos,y:groundY,height,width:t1Effects?.width??poseLayout?.visibleWidth??height,speed:dustSpeed,weather:DriveRain.current(),atmosphere,time:t,angle:player.signedAngle??0});
 if(t1Effects&&!paused){
  DriveExhaust.update(dt,driveVelocity,drivePressed('ArrowUp')&&!braking&&!document.getElementById('settingsDialog').open,player,pos,0,0,0,t1Effects.height,groundY,null,t1Effects.smoke);
 }else if(!t1Preview&&!paused&&asset?.naturalWidth){
  const w=asset.width*height/asset.height,bob=player.playerLoad?0:DriveMotion.bounce(distance,driveVelocity,height,0);
  DriveExhaust.update(dt,driveVelocity,drivePressed('ArrowUp')&&!braking&&!document.getElementById('settingsDialog').open,player,pos,Math.round(poseLayout?.x??(pos-w/2)),Math.round(poseLayout?poseLayout.y+bob:groundY-height+bob+SpriteLibrary.driveGroundOffset(I,player.name,height)),Math.round(poseLayout?.w??w),Math.round(poseLayout?.h??height),groundY,poseLayout?.calibration);
 }
 DriveExhaust.drawDust(c);DriveExhaust.draw(c);
 c.save();if(impactTime>0)c.translate(Math.round(Math.sin(impactTime*95)*impactDirection*8*impactTime/.36),0);
 if(t1Preview){const sh=t1Preview.shadow?.(player,pos,groundY,height);if(sh)softCarShadow(sh.x,sh.y,sh.rx,sh.ry,true);else softCarShadow(pos,groundY,t1Preview.footprint(player,height)*.52,height*.085,true);t1Preview.draw(c,player,pos,groundY,height,braking&&!paused);}else drawDriveCar(player,pos,groundY,height,0,braking&&!paused,0,SpriteLibrary.driveGroundOffset(I,player.name,height));c.restore();
 if(!t1Preview&&poseLayout&&window.CrimeRushDrivingLab?.overlay?.())CrimeRushVehiclePose.drawOverlay(c,player,poseLayout,pos,groundY);c.restore();},4);
 // Painter's algorithm: every upright object shares one world-depth queue.
 const paintStart=performance.now();layers.sort((a,b)=>b.z-a.z||a.priority-b.priority);
 c.save();c.imageSmoothingEnabled=false;
 for(const layer of layers){try{renderGuard().scope(()=>{c.globalAlpha=1;layer.draw();});}catch(e){reportDriveError(e);}}
 c.restore();c.globalAlpha=1;window.CrimeRushPerformance?.painter(performance.now()-paintStart,layers.length);
 
 const rainPerf=window.CrimeRushPerformance,rainMeasuring=rainPerf?.capturing?.(),rainStart=rainMeasuring?performance.now():0;DriveRain.draw(c,lab&&atmosphere?.dynamic?dt:paused?0:dt,W,H,CrimeRushSpeed.toDisplaySpeed(driveVelocity));
 DriveWetFX.drawGlass(c,W,H);if(rainMeasuring)rainPerf.rain(performance.now()-rainStart);
 DriveMedkits.drawNotice(c,pos,groundY-height-9);
 if(impactTime>0){const f=impactTime/.36;c.save();c.globalAlpha=.24*f;c.fillStyle='#ff402c';c.fillRect(0,0,W,H);c.globalAlpha=.9*f;for(let i=0;i<12;i++){const a=i*Math.PI/6,rad=18+(1-f)*95;rect(i%2?'#ffdd8b':'#fff3ca',pos+Math.cos(a)*rad,groundY-height*.65+Math.sin(a)*rad,3+Math.round(4*f),3);}c.restore();}
 if(gameOver){c.save();c.fillStyle='#171620bb';c.fillRect(0,H*.38,W,H*.24);c.textAlign='center';c.font='22px BeetlePixel, monospace';c.fillStyle='#f0bc79';c.fillText(({both:'АВАРИЯ',driver:'ВОДИТЕЛЬ НЕ МОЖЕТ ПРОДОЛЖАТЬ',vehicle:'КРИТИЧЕСКАЯ НЕИСПРАВНОСТЬ'}[CrimeRushDamage.reason()]||'ПОЕЗДКА ЗАВЕРШЕНА'),W/2,H*.47);c.font='12px BeetlePixel, monospace';c.fillText((CRIME_RUSH_GAME?'Поездка завершена':'Восстановите состояние в настройках'),W/2,H*.54);c.restore();}
});
 return driveRenderErrors===errorsBefore;
}
