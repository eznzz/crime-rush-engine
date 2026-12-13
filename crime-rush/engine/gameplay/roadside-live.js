// Context interaction, native Scene Lab and opt-in mission only.
(()=>{'use strict';
const q=new URLSearchParams(location.search),lab=q.has('roadLab')&&q.get('roadsideScene')==='1',enabled=q.get('roadsideV2')==='1'&&!q.has('integration')&&(lab||!q.has('roadLab'));
const S=window.CrimeRushRoadsideService;if(!enabled||!S)return;
const button=document.getElementById('roadsideMenu'),dialog=document.getElementById('roadsideDialog'),status=document.getElementById('roadsideStatus'),actions=document.getElementById('roadsideActions'),title=document.getElementById('roadsideTitle');let lastDistance=null,screen='menu';
// Native lab has no dashboard. Use an iframe-viewport fixed overlay,
// independent of the transformed/clipped drive-stage and canvas geometry.
if(lab){
 document.body.append(button);
 const style=document.createElement('style');
 style.textContent='.road-lab-mode body>#roadsideMenu:not([hidden]){position:fixed;z-index:100;inset:auto;left:50%;top:65%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:3px;box-sizing:border-box;width:max-content;max-width:calc(100% - 24px);margin:0;padding:4px 2px;background:transparent!important;border:0!important;box-shadow:none!important;color:#fff;text-shadow:1px 1px 2px #000;font:normal clamp(10px,1.8vw,18px)/1.2 BeetlePixel,monospace;text-align:center;text-transform:uppercase;cursor:pointer;touch-action:manipulation;pointer-events:auto}.road-lab-mode body>#roadsideMenu svg{width:18px;height:18px;display:block;flex:none}.road-lab-mode body>#roadsideMenu[hidden]{display:none!important}.road-lab-mode body>#roadsideMenu:focus-visible{outline:1px dashed white}';
 document.head.append(style);
}
function sample(){if(!window.CrimeRushDrivingLab?.active()||(!lab&&!window.CrimeRushMissionBridge?.nativeVehicle()))return null;const pp=playerTrafficPosition(),z=pp.z,p=project(z),world=distance+z,g=routeRoadGeometry(world),lane=window.CrimeRushDrivingLab.physicalPlayerLane?.(z)??(W/2+x*450-p.center)/p.half,E=CrimeRushEnvironment,A=CrimeRushMotorwayAssets;
let L=lab?E.roadsideSelectedLayout():null;if(!L&&!lab){const fuel=window.CrimeRushFuelPickups?.accessAt(world,1),rest=E.routeAt(world)==='motorway'?A.accessAt(world,1,E.seed()):null,site=fuel||(rest?.asset==='motorway-service-area'?rest:null);if(site)L=S.layout({...site,complexType:S.chooseType(site,E.routeAt(site.world),E.seed())});}if(!L)return null;
const pose=lab?window.CrimeRushDrivingLab.roadsidePose?.():null;const state=pose??{world,offset:lane-g.outer,speed:CrimeRushSpeed.toDisplaySpeed(driveVelocity),halfLength:S.rules.vehicleHalfLength,halfWidth:S.rules.vehicleHalfWidth};const context=S.context(L,state);return {L,...state,context};}
const valid=v=>v?.context.firstButton&&(lab||(!gameOver&&!paused))&&!window.CrimeRushOrientation?.blocked();
function limit(){const v=sample();return v?.context.active?S.rules.speedLimit:Infinity;}
function update(){if(lastDistance!==null&&distance<lastDistance-1000)reset();lastDistance=distance;const v=sample(),ok=valid(v);if(dialog.open&&!ok)dialog.close();button.hidden=!ok||dialog.open;button.disabled=button.hidden;}
function reset(){lastDistance=null;button.hidden=true;if(dialog.open)dialog.close();}
const labels={menu:'МЕНЮ ВЗАИМОДЕЙСТВИЯ',shop:'МАГАЗИН',catalog:'КАТАЛОГ ТОВАРОВ',refuel:'ЗАПРАВКА',repair:'СЕРВИС'};
function addButton(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;actions.append(b);return b;}
function amountInfo(id){return id==='refuel'?{missing:Math.max(0,CrimeRushFuelConfig.capacity-CrimeRushFuel.get()),step:.01,unit:1}:{missing:Math.max(0,CrimeRushVehicleCondition.max-CrimeRushVehicleCondition.get()),step:CrimeRushDamageConfig.step,unit:100/CrimeRushVehicleCondition.max};}
function perform(id,amount){const v=sample();if(!valid(v)||!dialog.open||!v.context.actions.some(a=>a.id===id&&a.enabled)||!Number.isFinite(amount)||amount<=0)return false;const {missing}=amountInfo(id),n=Math.min(missing,amount);if(n<=0)return false;if(id==='refuel')CrimeRushFuel.add(n);else if(id==='repair')CrimeRushVehicleCondition.heal(n);else return false;window.PreviewAudio?.play('good');DriveHUD.render();return true;}
function render(next='menu'){const v=sample();if(!valid(v)){if(dialog.open)dialog.close();return;}screen=next;title.textContent=labels[next];actions.replaceChildren();if(next==='menu'){for(const a of v.context.actions)addButton(labels[a.id],()=>{status.textContent='';render(a.id);});return;}
if(next==='shop'){addButton('Открыть каталог товаров',()=>render('catalog'));}
else if(next==='catalog'){const p=document.createElement('p');p.textContent='Тестовый каталог · ассортимент будет утверждён отдельно';actions.append(p);}
else{const info=amountInfo(next),range=document.createElement('input'),readout=document.createElement('output');range.type='range';range.id='roadsideAmount';range.min='0';range.max=String(info.missing);range.step=String(info.step);range.value=String(info.missing);range.setAttribute('aria-label',next==='refuel'?'Количество топлива':'Объём ремонта');const b=addButton(next==='refuel'?'Заправить':'Починить',()=>{const ok=perform(next,Number(range.value));status.textContent=ok?'Обслуживание выполнено':'Обслуживание недоступно';render(next);});const sync=()=>{readout.textContent='+'+(Number(range.value)*info.unit).toFixed(0)+'%';b.disabled=Number(range.value)<=0;};range.oninput=sync;actions.append(range,readout);sync();}
addButton('Назад',()=>{status.textContent='';render(next==='catalog'?'shop':'menu');});}
button.onclick=()=>{if(!valid(sample()))return;clearDriveInput();status.textContent='';render();dialog.showModal();update();};
document.getElementById('roadsideClose').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{clearDriveInput();button.blur();update();});window.addEventListener('blur',()=>{if(dialog.open)dialog.close();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)dialog.close();});
window.CrimeRushRoadsideLive=Object.freeze({limit,update,reset,blocksInput:()=>dialog.open,snapshot:()=>{const v=sample();return v?{id:v.L.site.id,world:v.world,offset:v.offset,speed:v.speed,configuration:v.L.configuration,halfWidth:v.halfWidth,halfLength:v.halfLength,overlap:Math.max(0,...v.L.zones.map(z=>S.overlapRatio(z,v))),clear:S.clear(v.L,v.world,v.offset,v.halfLength,v.halfWidth),context:v.context,screen:dialog.open?screen:null}:null;}});
})();
