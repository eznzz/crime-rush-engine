// Opt-in live roadside interaction. Ordinary road and mission defaults unchanged.
(()=>{'use strict';
const q=new URLSearchParams(location.search),enabled=q.get('roadsideV2')==='1'&&!q.has('roadLab')&&!q.has('integration');
const S=window.CrimeRushRoadsideService;if(!enabled||!S)return;
const button=document.getElementById('roadsideMenu'),dialog=document.getElementById('roadsideDialog'),status=document.getElementById('roadsideStatus'),actions=document.getElementById('roadsideActions');
const used=new Set();let current=null,lastDistance=null;
function locate(world,offsetLane,speed,half=.20){
 const E=CrimeRushEnvironment,A=CrimeRushMotorwayAssets,g=routeRoadGeometry(world),fuel=window.CrimeRushFuelPickups?.accessAt(world,1),rest=E.routeAt(world)==='motorway'?A.accessAt(world,1,E.seed()):null,site=fuel||(rest?.asset==='motorway-service-area'?rest:null);
 if(!site)return null;const L=S.layout({...site,complexType:S.chooseType(site,E.routeAt(site.world),E.seed())}),offset=offsetLane-g.outer;return {L,world,offset,speed,half,context:S.context(L,{world,offset,speed,halfWidth:half})};
}
function sample(){if(!window.CrimeRushDrivingLab?.active()||!window.CrimeRushMissionBridge?.nativeVehicle())return null;const pp=playerTrafficPosition(),z=pp.z,p=project(z),lane=window.CrimeRushDrivingLab.physicalPlayerLane(z)??(W/2+x*450-p.center)/p.half;return locate(distance+z,lane,CrimeRushSpeed.toDisplaySpeed(driveVelocity),pp.halfWidth);}
function limit(){const v=sample();return v?.context.active?S.rules.speedLimit:Infinity;}
function update(){if(lastDistance!==null&&distance<lastDistance-1000)reset();lastDistance=distance;current=sample();button.hidden=!current?.context.firstButton||paused||gameOver;button.disabled=button.hidden;if(dialog.open&&(!current?.context.firstButton||gameOver))dialog.close();}
function reset(){used.clear();current=null;lastDistance=null;button.hidden=true;if(dialog.open)dialog.close();}
function perform(id){const v=sample();if(!v?.context.firstButton||!v.context.actions.some(a=>a.id===id&&a.enabled))return false;const key=v.L.site.id+':'+id;if(used.has(key))return false;if(id==='shop'){status.textContent=(v.L.configuration.shopType==='big'?'Big Shop':'Small Shop')+': ассортимент и покупки — будущий этап.';return false;}if(!v.context.actions.some(a=>a.id===id&&a.enabled))return false;
 if(id==='refuel'){if(CrimeRushFuel.get()>=CrimeRushFuelConfig.capacity)return false;CrimeRushFuel.refill(false);}else if(id==='repair'){if(CrimeRushVehicleCondition.get()>=CrimeRushVehicleCondition.max)return false;CrimeRushVehicleCondition.heal(CrimeRushDamageConfig.repairHeal);}else return false;used.add(key);window.PreviewAudio?.play('good');DriveHUD.render();return true;}
function render(){const v=sample();actions.replaceChildren();if(!v?.context.firstButton)return;for(const a of v.context.actions){const b=document.createElement('button');b.type='button';b.textContent=({refuel:'Заправить',repair:'Ремонт',shop:v.L.configuration.shopType==='big'?'Big Shop':'Small Shop'})[a.id];b.disabled=used.has(v.L.site.id+':'+a.id)||(a.id!=='shop'&&!a.enabled);b.onclick=()=>{const ok=perform(a.id);if(a.id!=='shop')status.textContent=ok?'Обслуживание выполнено':'Обслуживание недоступно';render();};actions.append(b);} }
button.onclick=()=>{const v=sample();if(!v?.context.firstButton||paused||gameOver)return;clearDriveInput();status.textContent=v.context.zone==='fuel-stop'?'Парковка у колонки':'Парковка в зоне обслуживания';render();dialog.showModal();};
document.getElementById('roadsideClose').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{clearDriveInput();button.blur();});window.addEventListener('blur',()=>{if(dialog.open)dialog.close();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)dialog.close();});
window.CrimeRushRoadsideLive=Object.freeze({limit,update,reset,blocksInput:()=>dialog.open,snapshot:()=>{const v=sample();return v?{id:v.L.site.id,world:v.world,offset:v.offset,speed:v.speed,configuration:v.L.configuration,context:v.context}:null;}});
})();
