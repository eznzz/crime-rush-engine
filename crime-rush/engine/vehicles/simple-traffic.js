/* Simple T1 lane traffic: four fixed lanes and bounded recycling. */
(function(root){'use strict';
const lanes=Object.freeze([.25,.75,-.25,-.75]),models=Object.freeze(['t1-master-white','t1-yaichnitsa']),speeds=[48,82,65,78],near=-120,far=2100;
function create(worldPerKmh){if(!Number.isFinite(worldPerKmh)||worldPerKmh<=0)throw Error('Invalid traffic speed scale');let cars=[],touching=new Set(),count=0,last=null;function reset(){touching.clear();count=0;last=null;cars=lanes.map((lane,i)=>({id:i,modelId:models[i%2],lane,direction:Math.sign(lane),speedKmh:speeds[i],z:450+i*430,phase:0,cycles:0}));}reset();
function step(dt,travel,player=null){if(!Number.isFinite(dt)||dt<=0||dt>.1||!Number.isFinite(travel)||travel<0)throw Error('Invalid traffic step');if(player&&(![player.z,player.lane,player.halfWidth].every(Number.isFinite)||player.halfWidth<=0))throw Error('Invalid player contact');const hits=[];for(const car of cars){const previous=car.z;car.z+=car.direction*car.speedKmh*worldPerKmh*dt-travel;// Wheel renderer expects radians. Approximate 0.3 m rolling radius; no tire simulation.
car.phase=(car.phase+car.speedKmh*dt/(3.6*.3))%(2*Math.PI);
// Approximate lane-space contact, matching the legacy longitudinal +/-18 envelope.
// Check the actual movement before recycling: a respawn is not a swept crossing.
const lateral=player&&Math.abs(car.lane-player.lane)<player.halfWidth+.13,contact=lateral&&Math.min(previous,car.z)<=player.z+18&&Math.max(previous,car.z)>=player.z-18;if(contact&&!touching.has(car.id)){last={id:car.id,modelId:car.modelId,lane:car.lane,direction:car.direction,speedKmh:car.speedKmh};hits.push({...last});count++;}if(lateral&&Math.abs(car.z-player.z)<=18)touching.add(car.id);else touching.delete(car.id);
if(car.z<near){car.z=far;car.cycles++;touching.delete(car.id);}else if(car.z>far){car.z=near;car.cycles++;touching.delete(car.id);}}return hits;}
return Object.freeze({reset,step,snapshot:()=>cars.map(c=>({...c})),collisionSnapshot:()=>({count,last:last?{...last}:null})});}
function physicalLane(lane,inner=0){if(!lanes.includes(lane)||!Number.isFinite(inner)||inner<0)throw Error('Invalid traffic lane');return lane+Math.sign(lane)*inner;}
const api=Object.freeze({create,physicalLane,lanes,models,near,far});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushSimpleTraffic=api;
})(globalThis);
