// Shared audio + fullscreen bridge for both preview pages.
(()=>{
 const sound=document.getElementById('audio-toggle'),full=document.getElementById('fullscreen-toggle'),status=document.getElementById('previewToolStatus');
 let storage;try{storage=window.localStorage;}catch(e){}
 const config=Object.freeze({enabled:true,effectsEnabled:true,musicEnabled:true,masterVolume:.5,effectsVolume:.6,musicVolume:.40,swingPreset:'heavy',storageKey:'stance-crime.sprite-lab.audio.v1'});
 const params=new URLSearchParams(location.search),sceneLab=params.has('roadLab'),fullDrive=sceneLab&&params.get('testDrive')==='1'&&params.get('vehicleLab')==='1'&&params.has('drivingLab');const audio=new BeetleAudio(config,sceneLab?null:storage);if(sceneLab&&!fullDrive)audio.setEnabled(false);window.PreviewAudio=audio;
 let noticeTimer;
 function notice(message){status.textContent=message;status.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>status.hidden=true,6500);}
 function syncSound(){sound.setAttribute('aria-pressed',String(audio.enabled));sound.setAttribute('aria-label',audio.enabled?'Выключить звук':'Включить звук');sound.title=sound.getAttribute('aria-label');}
 function unlock(){if(!document.hidden)audio.unlock();}
 for(const event of ['pointerdown','touchend','keydown','click'])window.addEventListener(event,e=>{if(!sound.contains(e.target))unlock();},{capture:true,passive:true});
 sound.addEventListener('click',()=>{audio.setEnabled(!audio.enabled);syncSound();if(audio.enabled)audio.play('menu');sound.blur();});
 document.addEventListener('click',e=>{const el=e.target.closest?.('#openSettings,#settingsDialog button,#settingsDialog a');if(el&&el.id!=='repairCar')audio.play('menu');});
 document.addEventListener('change',e=>{if(e.target.matches?.('#settingsDialog select,#settingsDialog input[type=checkbox]'))audio.play('menu');});
 document.addEventListener('visibilitychange',()=>{audio.setMusicAllowed(!document.hidden);if(document.hidden)audio.stop();else unlock();});
 window.addEventListener('pagehide',()=>{audio.setMusicAllowed(false);audio.stop();});
 window.addEventListener('pageshow',()=>{audio.setMusicAllowed(!document.hidden);unlock();});
 // Mission host survives garage, departure and drive frame replacement.
 let screenDocument=document;try{if(window.parent!==window&&params.has('mission')&&window.parent.document.documentElement.dataset.crMobile==='mission')screenDocument=window.parent.document;}catch(e){}
 function active(){return Boolean(screenDocument.fullscreenElement||screenDocument.webkitFullscreenElement);}
 function syncFull(){const on=active();full.setAttribute('aria-pressed',String(on));full.setAttribute('aria-label',on?'Выйти из полноэкранного режима':'Полноэкранный режим');full.title=full.getAttribute('aria-label');}
 function clear(){window.dispatchEvent(new Event('previewfullscreenchange'));}
 full.addEventListener('click',async()=>{audio.play('menu');clear();try{
  if(active()){const exit=screenDocument.exitFullscreen||screenDocument.webkitExitFullscreen;if(exit)await exit.call(screenDocument);}
  else{const root=screenDocument.documentElement,request=root.requestFullscreen||root.webkitRequestFullscreen;if(!request)throw Error('fullscreen unavailable');await request.call(root);}
 }catch(e){notice('Полноэкранный режим недоступен. На iPhone: Поделиться → На экран Домой.');}finally{full.blur();syncFull();}});
 for(const event of ['fullscreenchange','webkitfullscreenchange'])screenDocument.addEventListener(event,onFullscreenChange);
 function onFullscreenChange(){clear();syncFull();}
 window.addEventListener('pagehide',()=>{for(const event of ['fullscreenchange','webkitfullscreenchange'])screenDocument.removeEventListener(event,onFullscreenChange);});
 window.addEventListener('pageshow',()=>{for(const event of ['fullscreenchange','webkitfullscreenchange'])screenDocument.addEventListener(event,onFullscreenChange);syncFull();});
 syncSound();syncFull();audio.setMusicAllowed(!document.hidden);
})();
