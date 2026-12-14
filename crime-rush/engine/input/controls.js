// DOM adapter: the active VLS preview owns an independent input state.
const inputQuery=new URLSearchParams(location.search),vlsInput=inputQuery.get('vehicleLab')==='1'&&inputQuery.has('roadLab')&&inputQuery.has('drivingLab')&&!CRIME_RUSH_GAME;
const driveInput=CrimeRushInputState.create();
const mobileButtons=[...document.querySelectorAll('#mobileDrive button[data-drive]')];
function drivePressed(key){return vlsInput?driveInput.pressed(key):!!keys[key]||driveInput.touched(key);}
function refreshMobileButtons(){for(const b of mobileButtons)b.classList.toggle('pressed',driveInput.touched(b.dataset.drive));}
function clearMobileControls(){driveInput.clearPointers();refreshMobileButtons();}
function clearDriveInput(){keys={};driveInput.clear();refreshMobileButtons();}
window.addEventListener('previewfullscreenchange',clearDriveInput);
for(const b of mobileButtons){
 b.addEventListener('pointerdown',e=>{if(e.button!==0||window.CrimeRushRoadsideLive?.blocksInput()||document.getElementById('settingsDialog').open)return;e.preventDefault();driveInput.pointer(e.pointerId,b.dataset.drive);b.setPointerCapture(e.pointerId);refreshMobileButtons();});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>{driveInput.release(e.pointerId);refreshMobileButtons();});
 b.addEventListener('contextmenu',e=>e.preventDefault());
}
window.addEventListener('blur',clearDriveInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearDriveInput();});
document.getElementById('openSettings').addEventListener('click',clearDriveInput);
window.addEventListener('crime-rush-orientation-change',clearDriveInput);
window.addEventListener('pagehide',clearDriveInput);
if(vlsInput){
 window.addEventListener('keydown',e=>{if(window.CrimeRushRoadsideLive?.blocksInput()||window.CrimeRushOrientation?.blocked()||document.getElementById('settingsDialog').open||['INPUT','SELECT','BUTTON','TEXTAREA','A'].includes(e.target?.tagName))return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))e.preventDefault();driveInput.key(e.key,true);if(e.key===' '&&!e.repeat)pause.click();});
 window.addEventListener('keyup',e=>driveInput.key(e.key,false));
}
window.CrimeRushDriveInput=Object.freeze({sample:()=>vlsInput?driveInput.sample():Object.freeze({gas:drivePressed('ArrowUp'),brake:drivePressed('ArrowDown'),steer:Number(drivePressed('ArrowRight')||drivePressed('d'))-Number(drivePressed('ArrowLeft')||drivePressed('a'))}),clear:clearDriveInput});

// Shared discrete actions, independent of the continuous steering key state.
window.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||window.CrimeRushRoadsideLive?.blocksInput()||window.CrimeRushOrientation?.blocked()||document.getElementById('settingsDialog')?.open||['INPUT','SELECT','TEXTAREA','BUTTON','A'].includes(e.target?.tagName)||e.target?.isContentEditable)return;const key=e.code==='KeyH'?'h':e.code==='KeyL'?'l':e.key.toLowerCase();if(key==='h'){e.preventDefault();window.PreviewAudio?.play('horn');}else if(key==='l'){e.preventDefault();const r=window.CrimeRushVehicleRenderer??window.CrimeRushVehicleRenderer,atmosphere=window.CrimeRushAtmosphere?.get();if(r?.selectedId()){const current=r.lightingSnapshot(atmosphere);if(!current)return;const on=!!(current.output.low||current.output.high||current.output.position);r.configureLighting({enabled:true,mode:on?'off':'low'});r.configureRoadBeam(true);r.configureLightEmission(true);}else{const on=window.CrimeRushManualHeadlights??!!atmosphere?.headlights;window.CrimeRushManualHeadlights=!on;}}});
