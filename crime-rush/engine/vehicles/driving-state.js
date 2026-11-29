/* Instance-owned driving state. No DOM or renderer dependencies. */
(function(root){'use strict';
function create({model,speed,camera,mode='experimental'}={}){
 if(!model?.config||!speed?.config||!speed?.reset||!camera?.config)throw Error('Driving state requires model, speed and camera adapters');
 return {mode,settings:model.config(),speedSettings:speed.config(),longitudinal:speed.reset(),averageVelocity:0,cameraSettings:camera.config(),cameraLateral:0,geometry:{bearing:0,heading:0},motion:null,pose:{angle:0,rest:0,turn:0,target:0},lastX:null,forcedAngle:null,showOverlay:false,selecting:false};
}
function reset(s,speed,kmh,velocity,yaw=0){
 s.longitudinal=speed.reset(kmh);s.averageVelocity=velocity;s.cameraLateral=0;s.geometry={bearing:0,heading:0};s.motion=null;s.lastX=null;s.pose={angle:yaw,rest:0,turn:0,target:0};return s;
}
function snapshot(s){return JSON.parse(JSON.stringify(s));}
const api=Object.freeze({create,reset,snapshot});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushDrivingState=api;
})(globalThis);
