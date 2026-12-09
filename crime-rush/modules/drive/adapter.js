// The active VLS preview loads world assets and its own vehicle passport, never a Legacy donor.
const driveQuery=new URLSearchParams(location.search);
const vehicleLabOnly=driveQuery.get('vehicleLab')==='1'&&driveQuery.has('roadLab')&&driveQuery.has('drivingLab')&&!driveQuery.has('integration');
const nativeMission=!!window.CrimeRushMissionBridge?.nativeVehicle(),nativeOnly=vehicleLabOnly||nativeMission;
let driveInitStage='world-assets';
const driveInitMark=stage=>{driveInitStage=stage;window.CrimeRushDriveInitialization={stage,status:'loading'};};
driveInitMark(driveInitStage);
Promise.resolve().then(()=>{if(!nativeOnly)SpriteLibrary.driveSetup(ASSETS,I,window.CrimeRushMissionBridge?.car());return SpriteLibrary.loadAssets(ASSETS,I);}).then(async()=>{
 if(!nativeOnly)SpriteLibrary.driveInitialize();
 const q=driveQuery;
 
 driveInitMark('vehicle-passport');if(nativeMission||vehicleLabOnly){const id=nativeMission?CrimeRushMissionBridge.nativeVehicle():q.get('vehicle')||CrimeRushVehicleRegistry.typeProfiles.t1.referenceId;const d=CrimeRushVehicleRegistry.resolve(id);if(d?.family!=='vehicle-lab'||!await CrimeRushT1R13Drive.prepare(d.id,location.href,{mission:nativeMission}))throw Error('Vehicle Lab: автомобиль не загружен');}


 // Include rare cars in startup rather than decoding them during active driving.
 if(!nativeOnly){try{window.FailrunLoading?.progress('ЗАГРУЗКА ТРАФИКА');await SpriteLibrary.loadRareTraffic(I,'auto');}catch(e){console.warn(e.message);}}
 driveInitMark('cache-warmup');await CrimeRushCacheWarmup.prepare(I,Object.keys(I),(done,total)=>window.FailrunLoading?.progress('ПОДГОТОВКА '+done+'/'+total));
 try{window.FailrunLoading?.progress('ПОДГОТОВКА МУЗЫКИ');await window.PreviewAudio?.prepareRadioTracks();}catch(e){console.warn('Radio warmup:',e);}
 driveInitMark('atmosphere');if(!window.CrimeRushRoadLab)await CrimeRushAtmosphereSession.configure(window.CrimeRushMissionBridge?.atmosphere());
 driveInitMark('environment');window.CrimeRushMissionBridge?.prepare();await CrimeRushEnvironment.prepareAssets((done,total)=>window.FailrunLoading?.progress('ОКРУЖЕНИЕ '+done+'/'+total));oncoming.reset();passing.reset();driveInitMark('mission-player');window.CrimeRushDrivingLab?.initializeMission?.();if(nativeMission){driveInitMark('native-traffic');window.FailrunLoading?.progress('ПОДГОТОВКА T1 ТРАФИКА');await CrimeRushRoadRuntime.configureTraffic(true);CrimeRushT1R13Drive.configureLighting({enabled:true,mode:'auto',signal:'off'});CrimeRushT1R13Drive.configureLightEmission(true);CrimeRushT1R13Drive.configureRoadBeam(true);CrimeRushRoadRuntime.configureSuspension(true);CrimeRushRoadRuntime.configureSurface(true);CrimeRushRoadRuntime.configureWheelContacts(true);CrimeRushRoadRuntime.configureLateral(true);CrimeRushRoadRuntime.configureRoll(true);}driveInitMark('start-render');sceneStatus.hidden=true;if(!nativeOnly)updateFriendStatus();else {friendChance.disabled=true;friendStatus.textContent='Vehicle Lab: T1 трафик';}if(!window.CrimeRushRoadLab){window.PreviewAudio?.setRaceMusic('normal');window.CrimeRushRadio?.ready();}window.CrimeRushMissionBridge?.ready();if(vehicleLabOnly)await CrimeRushRoadRuntime.start();else requestAnimationFrame(frame);window.CrimeRushDriveInitialization={stage:driveInitStage,status:'started'};
 if(nativeMission&&!driveQuery.has('mission')){const select=document.createElement('select'),label=document.createElement('label');select.id='nativeDriveCarChoice';label.textContent='Автомобиль T1: ';select.replaceChildren(...CrimeRushVehicleRegistry.nativeModels.map(v=>new Option(v.title,v.id)));select.value=CrimeRushT1R13Drive.selectedId();label.append(select);document.getElementById('settingsBody').prepend(label);select.onchange=()=>{const u=new URL(location.href);u.searchParams.set('nativeVehicle',select.value);location.replace(u.href);};}document.getElementById('driveCarChoice')?.addEventListener('change',()=>{const poll=()=>{if(document.getElementById('driveCarChoice').disabled){requestAnimationFrame(poll);return;}updateFriendStatus();};poll();});
}).catch(e=>{window.CrimeRushDriveInitialization={stage:driveInitStage,status:'failed',message:String(e),stack:e.stack??null};console.error('Drive initialization ['+driveInitStage+']:',e);sceneError('Ошибка загрузки сцены ['+driveInitStage+']: '+e.message);});
