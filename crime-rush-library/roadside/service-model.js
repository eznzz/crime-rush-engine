// Roadside Service System 2.0: independent world-space design contract.
// Not activated by the live drive loop until sprite footprints and collision integration are accepted.
(function(root){'use strict';
const A=typeof module==='object'&&module.exports?require('../presets/motorway-assets.js'):root.CrimeRushMotorwayAssets;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
const rules=Object.freeze({speedLimit:20,reverseLimit:8,stopSpeed:.5,serviceHalfLength:24,serviceHalfWidth:.16,vehicleHalfWidth:.20,vehicleHalfLength:26});
const architecture=Object.freeze({canopyOffset:1.55,canopyWidth:1.06,canopyLength:120,supportWidth:.12,supportLength:6,pumpOffset:1.21,pumpWidth:.22,pumpLength:24,facadeOffset:2.22,shopDelta:-220,garageDelta:200});
function fuelGeometry(configuration,w){if(!configuration.hasFuel)return null;const big=configuration.shopType==='big',rows=big?2:1,cols=2,step=150,cross=8/7.5,length=(cols-1)*step+160,width=big?1.736:1.06,offset=1.02+width/2,center=w+5,pumps=[],supports=[];
for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){const primary=row===0&&col===0;pumps.push(Object.freeze({id:primary?'pump':'pump-'+row+'-'+col,world:center+(col-(cols-1)/2)*step,offset:architecture.pumpOffset+row*cross,length:architecture.pumpLength,width:architecture.pumpWidth,primary}));}
// Two supports on the same longitudinal axis as each pair of pumps, at the inner thirds.
for(let row=0;row<rows;row++)for(const side of [-1,1])supports.push(Object.freeze({id:'support-'+row+'-'+side,world:center+side*step/6,offset:architecture.pumpOffset+row*cross,length:architecture.supportLength,width:architecture.supportWidth}));
return Object.freeze({world:center,offset,length,width,pumps:Object.freeze(pumps),supports:Object.freeze(supports)});}
function buildingGeometry(c,w,station){const big=c.shopType==='big',facade=station?station.offset+station.width/2+.4:2.22,length=big?176:108,width=big?1.18:.88;const shop=station?Object.freeze({id:big?'shop-big':'shop-small',world:station.world,offset:facade+width/2,length,width,height:big?150:120}):null;const garage=c.hasService?Object.freeze({id:'garage',world:shop?shop.world+shop.length/2+60+82:w,offset:facade+.59,length:shop?164:200,width:1.18,height:150}):null;return Object.freeze({facade,shop,garage});}
const configurations=Object.freeze(Object.fromEntries([['fuel-small',true,false,'small'],['fuel-big',true,false,'big'],['fuel-service-small',true,true,'small'],['fuel-service-big',true,true,'big'],['service-only',false,true,'none']].map(([id,hasFuel,hasService,shopType])=>[id,Object.freeze({id,hasFuel,hasService,shopType})])));
const fuelTypes=Object.freeze(Object.keys(configurations).filter(id=>configurations[id].hasFuel));
const weights=Object.freeze(Object.fromEntries(Object.entries({motorway:[15,30,20,35],town:[20,35,15,30],industrial:[20,10,40,30],village:[70,10,15,5],rural:[55,15,20,10],forest:[80,5,15,0]}).map(([k,v])=>[k,Object.freeze(v)])));
function chooseType(site,environment='rural',seed=1){if(site.asset==='motorway-service-area')return 'service-only';if(site.asset!=='motorway-fuel-station')throw Error('Invalid complex asset');let hash=2166136261;for(const c of String(seed)+':'+site.id+':'+site.world){hash=Math.imul(hash^c.charCodeAt(0),16777619);}let roll=(hash>>>0)/4294967296*100;const row=weights[environment]??weights.rural;for(let i=0;i<row.length;i++){if(roll<row[i])return fuelTypes[i];roll-=row[i];}return fuelTypes[3];}
function layout(site){
 if(!site||!Number.isFinite(site.world)||site.side!==1||!['motorway-fuel-station','motorway-service-area'].includes(site.asset))throw Error('Invalid service site');
 const configuration=configurations[site.complexType??(site.asset==='motorway-fuel-station'?'fuel-service-big':'service-only')];if(!configuration||configuration.hasFuel!==(site.asset==='motorway-fuel-station'))throw Error('Invalid complex configuration');
 const fuel=configuration.hasFuel,station=fuelGeometry(configuration,site.world),buildings=buildingGeometry(configuration,site.world,station),p=A.serviceSiteProfile(site),start=site.world-p.before,end=site.world+p.after;
 const main=.60,target=main,split=start+p.taper,join=end-p.taper;
 const maneuverWidth=1.00; // Two .50 road lanes, measured from the road edge.
 const area={...site,start,end};
 const fullWidth=configuration.shopType==='big'?4.60:!fuel?3.60:p.width;
 const width=world=>A.accessWidth(world,area)*fullWidth/p.width;
 function offset(world,route='through'){
  if(!['through','service'].includes(route))throw Error('Unknown service route');
  const taper=smooth(Math.min((world-start)/p.taper,(end-world)/p.taper));
  return taper*main; // One shared approach; stopping is optional.
 }
 const commonActions=[...(configuration.hasService?['repair']:[]),...(configuration.shopType!=='none'?['shop']:[])];
 const zones=Object.freeze((fuel?[{id:'fuel-stop',world:site.world-70,offset:target,actions:['refuel',...(configuration.shopType!=='none'?['shop']:[])]},{id:'service-stop',world:buildings.garage?.world??site.world+70,offset:target,actions:commonActions}]:[{id:'service-stop',world:site.world,offset:target,actions:commonActions}]).map(z=>Object.freeze({...z,halfLength:rules.vehicleHalfLength+rules.serviceHalfLength,halfWidth:rules.vehicleHalfWidth+rules.serviceHalfWidth,actions:Object.freeze(z.actions)})));
 const stop=Object.freeze({world:zones[0].world,offset:target,action:fuel?'refuel':'repair'});
 const parking=Object.freeze((configuration.shopType==='big'?[]:fuel?[-200,310]:[-160,160]).map(delta=>Object.freeze({world:site.world+delta,offset:fullWidth-.32})));
 const obstacles=Object.freeze([...(station?[...station.pumps,...station.supports].map(b=>({id:b.primary?'fixed-equipment':b.id,world:b.world,offset:b.offset,halfLength:b.length/2,halfWidth:b.width/2})):[]),...[buildings.shop,buildings.garage].filter(Boolean).map(b=>({id:b.id,world:b.world,offset:b.offset,halfLength:b.length/2,halfWidth:b.width/2})),...parking.map((s,i)=>({id:'parking-'+i,...s,halfLength:26,halfWidth:.20}))].map(Object.freeze));
 return Object.freeze({site:Object.freeze(area),configuration,zones,fuel,station,buildings,fullWidth,split,join,stop,parking,obstacles,offset,maneuverWidth,maneuverEdge:world=>Math.min(maneuverWidth,width(world)+.22),width,actions:Object.freeze([...new Set(zones.flatMap(z=>z.actions))])});
}
function inside(L,world,offset){return Number.isFinite(world)&&Number.isFinite(offset)&&world>L.site.start&&world<L.site.end&&offset>0&&offset<=L.maneuverEdge(world);}
function clear(L,world,offset,halfLength=rules.vehicleHalfLength,halfWidth=rules.vehicleHalfWidth){
 if(![world,offset,halfLength,halfWidth].every(Number.isFinite)||halfLength<0||halfWidth<0)return false;
 return [world-halfLength,world,world+halfLength].every(w=>inside(L,w,offset+halfWidth))&&offset>=halfWidth&&!L.obstacles.some(o=>Math.abs(world-o.world)<halfLength+o.halfLength&&Math.abs(offset-o.offset)<halfWidth+o.halfWidth);
}
// A complete forward/reverse maneuver is sampled in world space, including the vehicle envelope.
function step(L,state,input,dt){
 const {world,offset,speed,worldPerKmh}=state;if(![world,offset,speed,worldPerKmh,dt].every(Number.isFinite)||dt<0||worldPerKmh<=0)throw Error('Invalid maneuver state');
 const d=Math.min(dt,.05);if(!d)return {...state,advance:0};
 const reverse=!!input.reverse,gas=!!input.gas&&!reverse&&!input.brake;
 let v=reverse?(speed>rules.stopSpeed?Math.max(0,speed-30*d):-Math.min(rules.reverseLimit,Math.max(0,-speed)+4*d)):speed<0?0:input.brake?Math.max(0,speed-30*d):gas?Math.min(rules.speedLimit,speed+8*d):Math.max(0,speed-4*d);
 const next=world+v*worldPerKmh*d,side=clamp(Number(input.steer)||0,-1,1)*.65*d*(v<0?-1:1),lateral=offset+(Math.abs(v)>.05?side:0);
 const valid=(w,o)=>[w-rules.vehicleHalfLength,w,w+rules.vehicleHalfLength].every(z=>z>=L.site.start&&z<=L.site.end&&o+rules.vehicleHalfWidth<=L.maneuverEdge(z))&&o>=-0.8&&!L.obstacles.some(b=>Math.abs(w-b.world)<rules.vehicleHalfLength+b.halfLength&&Math.abs(o-b.offset)<rules.vehicleHalfWidth+b.halfWidth);
 // Reverse may not cross the apron boundary or move back onto the main road.
 if((v<0&&!clear(L,next,lateral))||!valid(next,lateral))return {...state,speed:0,advance:0,blocked:true};
 return {...state,world:next,offset:lateral,speed:v,advance:next-world,blocked:false};
}
function context(L,{world,offset,speed,halfLength=rules.vehicleHalfLength,halfWidth=rules.vehicleHalfWidth}){
 const active=inside(L,world,offset),stopped=Number.isFinite(speed)&&Math.abs(speed)<=1e-6;
 const zone=active&&stopped&&clear(L,world,offset,halfLength,halfWidth)?L.zones.find(z=>Math.abs(world-z.world)+halfLength<=z.halfLength&&Math.abs(offset-z.offset)+halfWidth<=z.halfWidth):null;
 return Object.freeze({active,zone:zone?.id??null,firstButton:zone?'service-menu':null,canReverse:active&&stopped&&clear(L,world,offset,halfLength,halfWidth),actions:Object.freeze((zone?.actions??[]).map(id=>Object.freeze({id,enabled:true})))});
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
const api=Object.freeze({rules,architecture,configurations,weights,chooseType,layout,inside,clear,context,reverseStep,step});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushRoadsideService=api;
})(globalThis);
