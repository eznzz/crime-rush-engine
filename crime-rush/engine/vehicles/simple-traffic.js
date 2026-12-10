/* Simple T1 lane traffic: four fixed lanes and bounded recycling. */
(function(root){'use strict';
const lanes=Object.freeze([.25,.75,-.25,-.75]),models=Object.freeze(['trfc-kalinka','trfc-police1','trfc-priora-blue','trfc-bus-pazik']),speeds=[48,82,65,78],near=-120,far=2100;
function create(worldPerKmh){if(!Number.isFinite(worldPerKmh)||worldPerKmh<=0)throw Error('Invalid traffic speed scale');let cars=[],touching=new Set(),count=0,last=null;function reset(){touching.clear();count=0;last=null;cars=lanes.map((lane,i)=>({id:i,modelId:models[i],scale:i===3?2:1,beaconEnabled:i===1,beaconTime:0,lane,direction:Math.sign(lane),speedKmh:speeds[i],z:450+i*430,phase:0,cycles:0}));}reset();
function step(dt,travel,player=null,options={}){if(!Number.isFinite(dt)||dt<=0||dt>.1||!Number.isFinite(travel)||travel<0)throw Error('Invalid traffic step');if(player&&(![player.z,player.lane,player.halfWidth].every(Number.isFinite)||player.halfWidth<=0))throw Error('Invalid player contact');const hits=[],obstacles=options.obstacles??[],protectedPlayer=player&&(player.stopped||player.shoulder);
for(const car of cars){const previous=car.z,dir=car.direction,base=speeds[car.id],oldLane=car.lane;
let target=car.targetLane??car.lane,limit=base;
const threats=obstacles.filter(o=>o.type==='horse'||o.type==='roadwork').map(o=>({...o,gap:(o.z-car.z)*dir,clearance:Math.max(28,o.depth??0)+24}));
if(player&&(protectedPlayer||dir>0)&&(player.z-car.z)*dir>=-18)threats.push({z:player.z,lane:player.lane,gap:(player.z-car.z)*dir,clearance:28+18*car.scale,player:true});
for(const v of cars){if(v!==car&&v.direction===dir&&(v.z-car.z)*dir>=0)threats.push({z:v.z,lane:v.lane,gap:(v.z-car.z)*dir,clearance:24*(car.scale+v.scale),scale:v.scale,vehicle:true,lead:v.speedKmh*worldPerKmh});}
const overlaps=(o,lane)=>Math.abs(o.lane-lane)<(o.player?player.halfWidth+.17*car.scale:.17*(car.scale+(o.scale??1)));
const danger=threats.filter(o=>o.gap>=-18&&o.gap<430&&overlaps(o,car.lane)).sort((a,b)=>a.gap-b.gap)[0];
const other=dir>0?(target<.5?.75:.25):(target>-.5?-.75:-.25);
const safe=lane=>!threats.some(o=>o.gap>-100&&o.gap<430&&overlaps(o,lane))&&!cars.some(v=>v!==car&&Math.abs(v.z-car.z)<180&&(Math.abs(v.lane-lane)<.34||Math.abs((v.targetLane??v.lane)-lane)<.34))&&(!player||Math.abs(player.z-car.z)>180||Math.abs(player.lane-lane)>player.halfWidth+.18);
if(danger&&target===car.lane&&safe(other))target=other;
if(car.hornCooldown)car.hornCooldown=Math.max(0,car.hornCooldown-dt);if(danger?.player){if(danger.gap<170&&!car.hornCooldown){options.onHorn?.(car);car.hornCooldown=3;}}
if(target!==car.lane&&safe(target)&&!cars.some(v=>v!==car&&Math.abs(v.z-car.z)<48&&Math.abs(v.lane-(car.lane+Math.sign(target-car.lane)*Math.min(Math.abs(target-car.lane),dt*.85)))<.27)){car.targetLane=target;car.lane+=Math.sign(target-car.lane)*Math.min(Math.abs(target-car.lane),dt*.85);if(Math.abs(target-car.lane)<1e-8){car.lane=target;delete car.targetLane;}}
for(const o of threats){if(o.gap>=-18&&overlaps(o,car.lane)){const gap=Math.max(0,o.gap-o.clearance),lead=o.vehicle?o.lead:o.player&&dir>0?travel/dt:0;limit=Math.min(limit,(lead+gap/dt)/worldPerKmh, (lead+Math.sqrt(2*180*gap))/worldPerKmh);}}
car.speedKmh=limit;car.z+=dir*limit*worldPerKmh*dt-travel;
// Wheel renderer expects radians. Approximate 0.3 m rolling radius; no tire simulation.
car.beaconTime=(car.beaconTime+dt)%1;car.phase=(car.phase+car.speedKmh*dt/(3.6*.3))%(2*Math.PI);
// Approximate lane-space contact, matching the legacy longitudinal +/-18 envelope.
// Check the actual movement before recycling: a respawn is not a swept crossing.
const lateral=player&&Math.abs(car.lane-player.lane)<player.halfWidth+.13*car.scale,contact=lateral&&Math.min(previous,car.z)<=player.z+18*car.scale&&Math.max(previous,car.z)>=player.z-18*car.scale;if(contact&&!(protectedPlayer&&(player.z-previous)*dir>=0)&&!touching.has(car.id)){last={id:car.id,modelId:car.modelId,lane:car.lane,direction:car.direction,speedKmh:car.speedKmh};hits.push({...last});count++;}if(lateral&&Math.abs(car.z-player.z)<=18*car.scale)touching.add(car.id);else touching.delete(car.id);
options.onMove?.(car,previous);if(car.z<near){car.z=far;car.cycles++;if(car.modelId==='trfc-police1')car.beaconEnabled=car.cycles%2===0;touching.delete(car.id);}else if(car.z>far){car.z=near;car.cycles++;if(car.modelId==='trfc-police1')car.beaconEnabled=car.cycles%2===0;touching.delete(car.id);}}return hits;}
return Object.freeze({reset,step,snapshot:()=>cars.map(c=>({...c})),collisionSnapshot:()=>({count,last:last?{...last}:null})});}
function physicalLane(lane,inner=0){if(!Number.isFinite(lane)||Math.abs(lane)<.24||Math.abs(lane)>.76||!Number.isFinite(inner)||inner<0)throw Error('Invalid traffic lane');return lane+Math.sign(lane)*inner;}
const api=Object.freeze({create,physicalLane,lanes,models,near,far});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushSimpleTraffic=api;
})(globalThis);
