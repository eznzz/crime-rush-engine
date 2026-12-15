// Context interaction for native missions and the native Roadside Lab.
(()=>{'use strict';
const q=new URLSearchParams(location.search),lab=q.has('roadLab')&&q.get('roadsideScene')==='1',testDrive=q.get('testDrive')==='1'&&q.get('vehicleLab')==='1'&&q.has('roadLab')&&q.has('drivingLab'),enabled=!q.has('integration')&&(lab||testDrive||!q.has('roadLab'));
const S=window.CrimeRushRoadsideService;if(!enabled||!S)return;
const button=document.getElementById('roadsideMenu'),dialog=document.getElementById('roadsideDialog'),status=document.getElementById('roadsideStatus'),actions=document.getElementById('roadsideActions'),title=document.getElementById('roadsideTitle');let lastDistance=null,screen='menu';
// Keep the interactive overlay outside the clipped/transformed dashboard in every drive mode.
const hud=document.querySelector('.drive-hud'),viewport=document.querySelector('.drive-viewport'),main=document.querySelector('main');
document.body.append(button);
let hideTimer=0,shown=false;
function positionPrompt(){const v=viewport?.getBoundingClientRect(),h=hud?.getBoundingClientRect();const visibleHud=!lab&&h&&h.height>0&&getComputedStyle(hud).display!=='none';const bottom=visibleHud?h.top:(v&&v.height>0?v.bottom:innerHeight*.85);const center=v&&v.width>0?v.left+v.width/2:innerWidth/2;button.style.left=Math.max(0,Math.min(innerWidth,center))+'px';button.style.top=Math.max(0,Math.min(innerHeight-48,bottom-60))+'px';}
function showPrompt(ok){if(ok){positionPrompt();if(shown)return;clearTimeout(hideTimer);shown=true;button.hidden=false;button.disabled=false;button.removeAttribute('aria-hidden');button.classList.remove('roadside-hiding');button.classList.add('roadside-active');}else{button.disabled=true;button.setAttribute('aria-hidden','true');if(!shown)return;shown=false;button.classList.remove('roadside-active');button.classList.add('roadside-hiding');clearTimeout(hideTimer);hideTimer=setTimeout(()=>{if(!shown){button.hidden=true;button.classList.remove('roadside-hiding');}},200);}}
window.addEventListener('resize',positionPrompt);window.visualViewport?.addEventListener('resize',positionPrompt);
button.addEventListener('pointerdown',e=>{e.stopPropagation();});button.addEventListener('pointerup',e=>{e.stopPropagation();});
function sample(){if(!window.CrimeRushDrivingLab?.active()||(!lab&&!testDrive&&!window.CrimeRushMissionBridge?.nativeVehicle()))return null;const pp=playerTrafficPosition(),z=pp.z,p=project(z),world=distance+z,g=routeRoadGeometry(world),lane=window.CrimeRushDrivingLab.physicalPlayerLane?.(z)??(W/2+x*450-p.center)/p.half,E=CrimeRushEnvironment,A=CrimeRushMotorwayAssets;
const L=lab?E.roadsideSelectedLayout():E.roadsideLayoutAt(world);if(!L)return null;
const pose=window.CrimeRushDrivingLab.roadsidePose?.()??null;const state=pose??{world,offset:lane-g.outer,speed:CrimeRushSpeed.toDisplaySpeed(driveVelocity),halfLength:S.rules.vehicleHalfLength,halfWidth:S.rules.vehicleHalfWidth};const context=S.context(L,state);return {L,...state,context};}
const valid=v=>!!v?.context.firstButton&&(lab||(!gameOver&&!paused))&&!window.CrimeRushOrientation?.blocked()&&!document.getElementById('settingsDialog')?.open&&!main?.inert;
function limit(){const v=sample();return v?S.serviceSpeedLimit(v.L,v.world,v.offset):Infinity;}
function update(){if(lastDistance!==null&&distance<lastDistance-1000)reset();lastDistance=distance;const v=sample(),ok=valid(v);if(dialog.open&&!ok)dialog.close();showPrompt(ok&&!dialog.open);}
function reset(){lastDistance=null;clearTimeout(hideTimer);shown=false;button.classList.remove('roadside-active','roadside-hiding');button.hidden=true;button.disabled=true;button.setAttribute('aria-hidden','true');if(dialog.open)dialog.close();}
const labels={menu:'МЕНЮ ВЗАИМОДЕЙСТВИЯ',shop:'МАГАЗИН',catalog:'КАТАЛОГ ТОВАРОВ',refuel:'ЗАПРАВКА',repair:'АВТОСЕРВИС'};
function addButton(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;actions.append(b);return b;}
function amountInfo(id){return id==='refuel'?{missing:Math.max(0,CrimeRushFuelConfig.capacity-CrimeRushFuel.get()),step:.01,unit:1}:{missing:Math.max(0,CrimeRushVehicleCondition.max-CrimeRushVehicleCondition.get()),step:CrimeRushDamageConfig.step,unit:100/CrimeRushVehicleCondition.max};}
function perform(id,amount){const v=sample();if(!valid(v)||!dialog.open||!v.context.actions.some(a=>a.id===id&&a.enabled)||!Number.isFinite(amount)||amount<=0)return false;const {missing}=amountInfo(id),n=Math.min(missing,amount);if(n<=0)return false;if(id==='refuel')CrimeRushFuel.add(n);else if(id==='repair'){const step=CrimeRushDamageConfig.step,amount=Math.floor((n+1e-9)/step)*step;if(amount<=0)return false;CrimeRushVehicleCondition.heal(amount);}else return false;window.PreviewAudio?.play('good');DriveHUD.render();return true;}
function render(next='menu'){const v=sample();if(!valid(v)){if(dialog.open)dialog.close();return;}screen=next;title.textContent=labels[next];actions.replaceChildren();if(next==='menu'){for(const a of v.context.actions){addButton(labels[a.id],()=>{status.textContent='';render(a.id);});}return;}
const requested=next==='catalog'?'shop':next;if(!v.context.actions.some(a=>a.id===requested&&a.enabled)){const p=document.createElement('p');p.textContent=requested==='repair'?'На данной АЗС автосервис отсутствует. Для ремонта автомобиля посетите АЗС с автосервисом или отдельный автосервис.':requested==='refuel'?'На данном автосервисе заправка отсутствует. Для пополнения топлива посетите АЗС.':'На данном автосервисе магазин отсутствует.';actions.append(p);addButton('Назад',()=>{status.textContent='';render('menu');});return;}
if(next==='shop'){addButton('Открыть каталог товаров',()=>render('catalog'));}
else if(next==='catalog'){const p=document.createElement('p');p.textContent='Тестовый каталог · ассортимент будет утверждён отдельно';actions.append(p);}
else{const info=amountInfo(next),range=document.createElement('input'),readout=document.createElement('output');range.type='range';range.id='roadsideAmount';range.min='0';range.max=String(info.missing);range.step=String(info.step);range.value=String(info.missing);range.setAttribute('aria-label',next==='refuel'?'Количество топлива':'Объём ремонта');const b=addButton(next==='refuel'?'Заправить':'Починить',()=>{const ok=perform(next,Number(range.value));status.textContent=ok?'Обслуживание выполнено':'Обслуживание недоступно';render(next);});const sync=()=>{readout.textContent='+'+(Number(range.value)*info.unit).toFixed(0)+'%';b.disabled=Number(range.value)<=0;};range.oninput=sync;actions.append(range,readout);sync();}
addButton('Назад',()=>{status.textContent='';render(next==='catalog'?'shop':'menu');});}
// Opt-in live candidate; existing modal remains the owner of input blocking.
let dialogueView=null,dialogueSession=null;
function openDialogue(){
 const playerId=window.CrimeRushSpriteIdentity.canonicalId('characters',q.get('man')||q.get('nativeCharacter')||window.CrimeRushSpriteRegistry.defaultCharacter);
 if(!playerId||!window.CrimeRushDialogueView||!window.CrimeRushDialogueModel||!window.CrimeRushFuelmanDialogue)return false;
 const site=sample()?.L.site.id;
 const available=id=>{const v=sample();return valid(v)&&dialog.open&&v.L.site.id===site&&v.context.actions.some(a=>a.id===id&&a.enabled);};
 const quote=id=>{if(!available(id)||!['refuel','repair'].includes(id))return null;const info=amountInfo(id),max=Math.floor((info.missing+1e-9)/info.step)*info.step;return {max,step:info.step,unit:id==='refuel'?'%':' ед.'};};
 const execute=(id,amount)=>{if(!available(id))return {ok:false};const get=id==='refuel'?()=>CrimeRushFuel.get():()=>CrimeRushVehicleCondition.get(),before=get();if(!perform(id,amount))return {ok:false};return {ok:true,amount:get()-before,unit:id==='refuel'?'%':' ед.'};};
 dialogueSession=window.CrimeRushDialogueModel.create(window.CrimeRushFuelmanDialogue,{playerId,available,quote,execute});
 dialog.classList.add('cr-dialogue');title.textContent='Диалог с Fuelman';
 dialogueView=window.CrimeRushDialogueView.mount(actions,dialogueSession,{playerId,portrait:id=>{const key=window.CrimeRushSpriteIdentity.canonicalId('characters',id),src=window.SPRITE_CATALOG.characters[key]?.['man-front'];return src?'../../../crime-rush-library/'+src:null;},label:id=>window.CrimeRushSpriteIdentity.label('characters',id),onNode:n=>{screen=n.id;},onEnd:()=>dialog.close()});
 return true;
}
button.onclick=e=>{e.stopPropagation();if(dialog.open||!valid(sample()))return;clearDriveInput();status.textContent='';dialog.showModal();if(q.get('dialogue')!=='1'||!openDialogue())render();update();};
document.getElementById('roadsideClose').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{dialogueView?.dispose();dialogueSession?.close();dialogueView=null;dialogueSession=null;dialog.classList.remove('cr-dialogue');clearDriveInput();button.blur();update();});window.addEventListener('blur',()=>{clearDriveInput();if(dialog.open&&!lab)dialog.close();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)dialog.close();});
window.CrimeRushRoadsideLive=Object.freeze({limit,update,reset,blocksInput:()=>dialog.open,snapshot:()=>{const v=sample();return v?{id:v.L.site.id,world:v.world,offset:v.offset,speed:v.speed,configuration:v.L.configuration,halfWidth:v.halfWidth,halfLength:v.halfLength,overlap:Math.max(0,...v.L.zones.map(z=>S.overlapRatio(z,v))),clear:S.clear(v.L,v.world,v.offset,v.halfLength,v.halfWidth),context:v.context,screen:dialog.open?screen:null}:null;}});
})();
