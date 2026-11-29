/* Pure per-vehicle motion model; reuses the existing Experimental Physics equations. */
(function(root){'use strict';
function create({entity,profile,speed,steering,initial={worldDistance:0,lane:.25,speedKmh:0}}={}){
 if(!entity?.identity||profile?.id!==entity.identity.physicsProfileId||!speed?.step||!steering?.step)throw Error('Vehicle motion dependencies mismatch');
 const speedSettings=speed.config(profile.longitudinal),steerSettings=steering.config(profile.steering);
 let longitudinal=speed.reset(initial.speedKmh),lateral={lane:initial.lane,lateral:0},yaw=0;
 entity.update({worldDistance:initial.worldDistance,lane:initial.lane,speedKmh:longitudinal.kmh,lateralVelocity:0,yawDeg:0,braking:false});
 function step(dt,input={},road={}){
  if(!Number.isFinite(dt)||dt<=0||dt>.05)throw Error('Invalid vehicle motion step');
  const {bounds=[-2,2],roadAngle=0,speedLimit=profile.maxSpeedKmh,condition=1}=road;
  if(!Array.isArray(bounds)||bounds.length!==2||!bounds.every(Number.isFinite)||bounds[0]>bounds[1]||bounds[0]<-4||bounds[1]>4||![roadAngle,speedLimit,condition].every(Number.isFinite))throw Error('Invalid road constraints');
  const nextLong=speed.step(longitudinal,{gas:!!input.gas,brake:!!input.brake,empty:!!input.empty},dt,speedSettings,speedLimit,condition);
  const nextLat=steering.step(lateral,input.steer??0,nextLong.kmh,dt,steerSettings,bounds);
  const nextYaw=steering.yaw(yaw,nextLat.lateral,roadAngle,dt,steerSettings);
  const s=entity.snapshot(),next=entity.update({worldDistance:s.state.worldDistance+nextLong.advance,lane:nextLat.lane,lateralVelocity:nextLat.lateral,yawDeg:nextYaw.angle,speedKmh:nextLong.kmh,braking:!!input.brake});
  longitudinal=nextLong;lateral=nextLat;yaw=nextYaw.angle;return next;
 }
 return Object.freeze({step,snapshot:()=>entity.snapshot(),diagnostics:()=>({longitudinal:{...longitudinal},lateral:{...lateral},yaw})});
}
const api=Object.freeze({create});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushVehicleMotion=api;
})(globalThis);
