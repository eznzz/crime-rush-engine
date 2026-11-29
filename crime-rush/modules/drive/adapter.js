// The active VLS preview loads world assets and its own vehicle passport, never a Legacy donor.
const driveQuery=new URLSearchParams(location.search);
const vehicleLabOnly=driveQuery.get('vehicleLab')==='1'&&driveQuery.has('roadLab')&&driveQuery.has('drivingLab')&&!driveQuery.has('integration');
Promise.resolve().then(()=>{if(!vehicleLabOnly)SpriteLibrary.driveSetup(ASSETS,I,window.CrimeRushMissionBridge?.car());return SpriteLibrary.loadAssets(ASSETS,I);}).then(async()=>{
 if(!vehicleLabOnly)SpriteLibrary.driveInitialize();
 const q=driveQuery;
 const nativeMission=!!window.CrimeRushMissionBridge?.nativeVehicle();
 if(nativeMission||vehicleLabOnly){const id=nativeMission?CrimeRushMissionBridge.nativeVehicle():q.get('vehicle')||CrimeRushVehicleRegistry.typeProfiles.t1.referenceId;const d=CrimeRushVehicleRegistry.resolve(id);if(d?.family!=='vehicle-lab'||!await CrimeRushT1R13Drive.prepare(d.id,location.href,{mission:nativeMission}))throw Error('Vehicle Lab: автомобиль не загружен');}


 // Include rare cars in startup rather than decoding them during active driving.
 if(!vehicleLabOnly){try{window.FailrunLoading?.progress('ЗАГРУЗКА ТРАФИКА');await SpriteLibrary.loadRareTraffic(I,'auto');}catch(e){console.warn(e.message);}}
 await CrimeRushCacheWarmup.prepare(I,Object.keys(I),(done,total)=>window.FailrunLoading?.progress('ПОДГОТОВКА '+done+'/'+total));
 try{window.FailrunLoading?.progress('ПОДГОТОВКА МУЗЫКИ');await window.PreviewAudio?.prepareRadioTracks();}catch(e){console.warn('Radio warmup:',e);}
 if(!window.CrimeRushRoadLab)await CrimeRushAtmosphereSession.configure(window.CrimeRushMissionBridge?.atmosphere());
 window.CrimeRushMissionBridge?.prepare();await CrimeRushEnvironment.prepareAssets((done,total)=>window.FailrunLoading?.progress('ОКРУЖЕНИЕ '+done+'/'+total));oncoming.reset();passing.reset();window.CrimeRushDrivingLab?.initializeMission?.();if(nativeMission){window.FailrunLoading?.progress('ПОДГОТОВКА T1 ТРАФИКА');await CrimeRushRoadRuntime.configureTraffic(true);CrimeRushT1R13Drive.configureLighting({enabled:true,mode:'auto',signal:'off'});CrimeRushT1R13Drive.configureLightEmission(true);CrimeRushT1R13Drive.configureRoadBeam(true);CrimeRushRoadRuntime.configureSuspension(true);CrimeRushRoadRuntime.configureSurface(true);CrimeRushRoadRuntime.configureWheelContacts(true);CrimeRushRoadRuntime.configureLateral(true);CrimeRushRoadRuntime.configureRoll(true);}sceneStatus.hidden=true;if(!vehicleLabOnly)updateFriendStatus();else {friendChance.disabled=true;friendStatus.textContent='Vehicle Lab: процедурный трафик ещё не реализован';}if(!window.CrimeRushRoadLab){window.PreviewAudio?.setRaceMusic('normal');window.CrimeRushRadio?.ready();}window.CrimeRushMissionBridge?.ready();if(vehicleLabOnly)await CrimeRushRoadRuntime.start();else requestAnimationFrame(frame);
 document.getElementById('driveCarChoice')?.addEventListener('change',()=>{const poll=()=>{if(document.getElementById('driveCarChoice').disabled){requestAnimationFrame(poll);return;}updateFriendStatus();};poll();});
}).catch(e=>sceneError('Ошибка загрузки сцены: '+e.message));
