Promise.resolve().then(()=>{SpriteLibrary.driveSetup(ASSETS,I,window.CrimeRushMissionBridge?.car());return SpriteLibrary.loadAssets(ASSETS,I);}).then(async()=>{
 SpriteLibrary.driveInitialize();
 const q=new URLSearchParams(location.search);
 const nativeMission=window.CrimeRushMissionBridge?.nativeVehicle()==='t1-master-white';
 if(nativeMission||q.get('t1Preview')==='1'&&q.has('roadLab')&&q.has('drivingLab')&&!q.has('mission')&&!q.has('integration')){
  try{await new Promise((ok,fail)=>{const script=document.createElement('script');script.src='../../engine/vehicles/t1-r11/drive-preview.js?v=7';script.onload=ok;script.onerror=fail;document.head.append(script);});const ready=await window.CrimeRushT1DrivePreview.prepare(location.href,nativeMission);if(nativeMission&&!ready)throw Error('T1 не загружен');}catch(e){if(nativeMission)throw e;console.warn('T1 preview fallback',e);}
  const note=document.createElement('div');note.setAttribute('role','status');note.style.cssText='position:fixed;left:8px;top:8px;z-index:8;padding:4px;background:#171620e8;color:#f0bc79;font:11px monospace;pointer-events:none';note.textContent=window.CrimeRushT1DrivePreview?.active()?'T1 R11 · TEST':'T1 недоступен · обычный автомобиль';if(!nativeMission)document.body.append(note);
 }

 // Include rare cars in startup rather than decoding them during active driving.
 try{window.FailrunLoading?.progress('ЗАГРУЗКА ТРАФИКА');await SpriteLibrary.loadRareTraffic(I,'auto');}catch(e){console.warn(e.message);}
 await CrimeRushCacheWarmup.prepare(I,Object.keys(I),(done,total)=>window.FailrunLoading?.progress('ПОДГОТОВКА '+done+'/'+total));
 try{window.FailrunLoading?.progress('ПОДГОТОВКА МУЗЫКИ');await window.PreviewAudio?.prepareRadioTracks();}catch(e){console.warn('Radio warmup:',e);}
 if(!window.CrimeRushRoadLab)await CrimeRushAtmosphereSession.configure(window.CrimeRushMissionBridge?.atmosphere());
 window.CrimeRushMissionBridge?.prepare();await CrimeRushEnvironment.prepareAssets((done,total)=>window.FailrunLoading?.progress('ОКРУЖЕНИЕ '+done+'/'+total));oncoming.reset();passing.reset();window.CrimeRushDrivingLab?.initializeMission?.();sceneStatus.hidden=true;updateFriendStatus();if(!window.CrimeRushRoadLab){window.PreviewAudio?.setRaceMusic('normal');window.CrimeRushRadio?.ready();}window.CrimeRushMissionBridge?.ready();requestAnimationFrame(frame);
 document.getElementById('driveCarChoice').addEventListener('change',()=>{const poll=()=>{if(document.getElementById('driveCarChoice').disabled){requestAnimationFrame(poll);return;}updateFriendStatus();};poll();});
}).catch(e=>sceneError('Ошибка загрузки сцены: '+e.message));
