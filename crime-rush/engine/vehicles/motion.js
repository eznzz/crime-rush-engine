/* Pure per-vehicle motion model; reuses the existing Experimental Physics equations. */
(function(root){'use strict';
// Split steps preserve the road adapter's projection order and calibration overrides.
function bind({state,speed,steering}={}){
 if(!state||!speed?.step||!steering?.step)throw Error('Invalid motion state');
 let longitudinalSteps=0,steeringSteps=0;
 function advance(dt,input,kmh,limit,condition){
  if(Math.abs(kmh-state.longitudinal.kmh)>1e-6)state.longitudinal={...speed.reset(kmh),travel:state.longitudinal.travel,wheelTravel:state.longitudinal.wheelTravel,elapsed:state.longitudinal.elapsed};
  state.longitudinal=speed.step(state.longitudinal,input,dt,state.speedSettings,limit,condition);longitudinalSteps++;return state.longitudinal;
 }
 function steer(dt,input,kmh,bounds,boost=1,maxKmh=null){state.motion=steering.step(state.motion,input,kmh,dt,state.settings,bounds,boost,maxKmh);steeringSteps++;return state.motion;}
 function orient(dt,roadAngle){state.pose=steering.yaw(state.pose.angle,state.motion.lateral,roadAngle,dt,state.settings);return state.pose;}
 return Object.freeze({advance,steer,orient,stats:()=>({longitudinalSteps,steeringSteps})});
}
function create({entity,profile,speed,steering,initial={worldDistance:0,lane:.25,speedKmh:0}}={}){
 if(!entity?.identity||profile?.id!==entity.identity.physicsProfileId||!speed?.step||!steering?.step)throw Error('Vehicle motion dependencies mismatch');
 const speedSettings=speed.config(profile.longitudinal),steerSettings=steering.config(profile.steering);
 const state={longitudinal:speed.reset(initial.speedKmh),motion:{lane:initial.lane,lateral:0},pose:{angle:0},speedSettings,settings:steerSettings},driver=bind({state,speed,steering});
 entity.update({worldDistance:initial.worldDistance,lane:initial.lane,speedKmh:state.longitudinal.kmh,lateralVelocity:0,yawDeg:0,braking:false});
 function step(dt,input={},road={}){
  if(!Number.isFinite(dt)||dt<=0||dt>.05)throw Error('Invalid vehicle motion step');
  const {bounds=[-2,2],roadAngle=0,speedLimit=profile.maxSpeedKmh,condition=1}=road;
  if(!Array.isArray(bounds)||bounds.length!==2||!bounds.every(Number.isFinite)||bounds[0]>bounds[1]||bounds[0]<-4||bounds[1]>4||![roadAngle,speedLimit,condition].every(Number.isFinite))throw Error('Invalid road constraints');
  const s=entity.snapshot(),nextLong=driver.advance(dt,{gas:!!input.gas,brake:!!input.brake,empty:!!input.empty},state.longitudinal.kmh,speedLimit,condition),nextLat=driver.steer(dt,input.steer??0,nextLong.kmh,bounds),nextYaw=driver.orient(dt,roadAngle);
  return entity.update({worldDistance:s.state.worldDistance+nextLong.advance,lane:nextLat.lane,lateralVelocity:nextLat.lateral,yawDeg:nextYaw.angle,speedKmh:nextLong.kmh,braking:!!input.brake});
 }
 return Object.freeze({step,snapshot:()=>entity.snapshot(),diagnostics:()=>({longitudinal:{...state.longitudinal},lateral:{...state.motion},yaw:state.pose.angle})});
}
const api=Object.freeze({create,bind});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushVehicleMotion=api;
})(globalThis);
