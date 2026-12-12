// Roadside Service System 2.0: independent world-space design contract.
// Not activated by the live drive loop until sprite footprints and collision integration are accepted.
(function(root){'use strict';
const A=typeof module==='object'&&module.exports?require('../presets/motorway-assets.js'):root.CrimeRushMotorwayAssets;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
const rules=Object.freeze({speedLimit:20,reverseLimit:8,stopSpeed:.5,serviceHalfLength:24,serviceHalfWidth:.16,vehicleHalfWidth:.20,vehicleHalfLength:26});
function layout(site){
 if(!site||!Number.isFinite(site.world)||site.side!==1||!['motorway-fuel-station','motorway-service-area'].includes(site.asset))throw Error('Invalid service site');
 const fuel=site.asset==='motorway-fuel-station',p=A.serviceSiteProfile(site),start=site.world-p.before,end=site.world+p.after;
 const main=.48,target=fuel?1.48:1.35,split=start+p.taper,join=end-p.taper,merge=76;
 const area={...site,start,end};
 function offset(world,route='through'){
  if(!['through','service'].includes(route))throw Error('Unknown service route');
  const taper=smooth(Math.min((world-start)/p.taper,(end-world)/p.taper));
  const branch=route==='service'?smooth(Math.min((world-split)/merge,(join-world)/merge)):0;
  return taper*(main+(target-main)*branch);
 }
 const stop=Object.freeze({world:site.world,offset:target,action:fuel?'refuel':'repair'});
 const parking=Object.freeze([-105,105].map(delta=>Object.freeze({world:site.world+delta,offset:p.width-.32})));
 const obstacles=Object.freeze([{id:'fixed-equipment',world:site.world,offset:target+.48,halfLength:20,halfWidth:.16},...parking.map((s,i)=>({id:'parking-'+i,...s,halfLength:26,halfWidth:.20}))].map(Object.freeze));
 return Object.freeze({site:Object.freeze(area),fuel,split,join,stop,parking,obstacles,offset,width:world=>A.accessWidth(world,area),actions:Object.freeze(fuel?['refuel','shop']:['repair'])});
}
function inside(L,world,offset){return Number.isFinite(world)&&Number.isFinite(offset)&&world>L.site.start&&world<L.site.end&&offset>0&&offset<=L.width(world)+.22;}
function clear(L,world,offset,halfLength=rules.vehicleHalfLength,halfWidth=rules.vehicleHalfWidth){
 if(![world,offset,halfLength,halfWidth].every(Number.isFinite)||halfLength<0||halfWidth<0)return false;
 return [world-halfLength,world,world+halfLength].every(w=>inside(L,w,offset+halfWidth))&&offset>=halfWidth&&!L.obstacles.some(o=>Math.abs(world-o.world)<halfLength+o.halfLength&&Math.abs(offset-o.offset)<halfWidth+o.halfWidth);
}
function context(L,{world,offset,speed}){
 const active=inside(L,world,offset),stopped=Number.isFinite(speed)&&Math.abs(speed)<=rules.stopSpeed;
 const atTarget=active&&stopped&&Math.abs(world-L.stop.world)<=rules.serviceHalfLength&&Math.abs(offset-L.stop.offset)<=rules.serviceHalfWidth;
 return Object.freeze({active,firstButton:active?'service-menu':null,canReverse:active&&stopped&&clear(L,world,offset),actions:active?Object.freeze(L.actions.map(id=>({id,enabled:atTarget}))):Object.freeze([])});
}
function reverseStep(L,state,dt,held){
 const {world,offset,speed}=state;if(![world,offset,speed,dt].every(Number.isFinite)||dt<0)throw Error('Invalid reverse state');
 if(!held||speed>rules.stopSpeed||speed< -rules.reverseLimit||!clear(L,world,offset))return Object.freeze({world,offset,speed:0,advance:0});
 // Adapter supplies world units per km/h per second; default is intentionally not guessed.
 const factor=state.worldPerKmh;if(!Number.isFinite(factor)||factor<=0)throw Error('Missing world speed conversion');
 const seconds=Math.min(dt,.05),nextSpeed=-Math.min(rules.reverseLimit,Math.max(0,-speed)+4*seconds),advance=nextSpeed*factor*seconds,next=world+advance;
 if(!clear(L,next,offset))return Object.freeze({world,offset,speed:0,advance:0});
 return Object.freeze({world:next,offset,speed:nextSpeed,advance});
}
const api=Object.freeze({rules,layout,inside,clear,context,reverseStep});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushRoadsideService=api;
})(globalThis);
