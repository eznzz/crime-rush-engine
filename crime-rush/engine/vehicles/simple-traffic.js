/* Simple T1 lane traffic: four fixed lanes and bounded recycling. */
(function(root){'use strict';
const lanes=Object.freeze([.25,.75,-.25,-.75]),models=Object.freeze(['t1-master-white','t1-yaichnitsa']),speeds=[48,82,65,78],near=-120,far=2100;
function create(worldPerKmh){if(!Number.isFinite(worldPerKmh)||worldPerKmh<=0)throw Error('Invalid traffic speed scale');let cars=[];function reset(){cars=lanes.map((lane,i)=>({id:i,modelId:models[i%2],lane,direction:Math.sign(lane),speedKmh:speeds[i],z:450+i*430,phase:0,cycles:0}));}reset();
function step(dt,travel){if(!Number.isFinite(dt)||dt<=0||dt>.1||!Number.isFinite(travel)||travel<0)throw Error('Invalid traffic step');for(const car of cars){car.z+=car.direction*car.speedKmh*worldPerKmh*dt-travel;car.phase=(car.phase+car.speedKmh*dt*.18)%20;if(car.z<near){car.z=far;car.cycles++;}else if(car.z>far){car.z=near;car.cycles++;}}}
return Object.freeze({reset,step,snapshot:()=>cars.map(c=>({...c}))});}
function physicalLane(lane,inner=0){if(!lanes.includes(lane)||!Number.isFinite(inner)||inner<0)throw Error('Invalid traffic lane');return lane+Math.sign(lane)*inner;}
const api=Object.freeze({create,physicalLane,lanes,models,near,far});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushSimpleTraffic=api;
})(globalThis);
