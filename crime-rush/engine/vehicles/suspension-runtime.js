/* Shared static stance calibration. Clearance is measured against the type's reference body line, not a physical chassis collider. */
(function(root){'use strict';
function meanDiameter(model){return (model.wheels.front.tireOuterDiameterMm+model.wheels.rear.tireOuterDiameterMm)/2;}
function baseBodyDy(model,profile){const scale=profile.wheelProjection.pixelsPerMm;return model.bodyDy+(model.suspension?(model.suspension.referenceDiameterMm-meanDiameter(model))/2*scale:0);}
function maxLowering(model,profile){const p=profile.suspensionProjection;return Math.max(0,Math.min(p.maxLoweringMm,Math.floor((p.groundY-p.referenceBodyBottomY-baseBodyDy(model,profile))/profile.wheelProjection.pixelsPerMm)));}
function bodyDisplacement(model,profile){return baseBodyDy(model,profile)+(model.suspension?.loweringMm??0)*profile.wheelProjection.pixelsPerMm;}
const wheelIds=Object.freeze(['frontLeft','frontRight','rearLeft','rearRight']),tuningKeys=['frequencyHz','dampingRatio','strength'],object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v),known=(v,keys)=>object(v)&&Object.keys(v).every(k=>keys.includes(k)),inRange=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
function validateDynamics(value,profile){
 const p=profile.suspensionProjection,b=p.bench,fail=()=>{throw Error('Неверный паспорт динамики подвески');};
 if(!known(value,['schemaVersion','front','rear','wheels','travel','lateralStrength','maxRollDeg'])||value.schemaVersion!==p.passportVersion)fail();
 const check=(v,complete)=>{if(!known(v,tuningKeys)||complete&&!tuningKeys.every(k=>Object.hasOwn(v,k)))fail();for(const k of Object.keys(v))if(!inRange(v[k],b[k].min,b[k].max))fail();};
 check(value.front,true);check(value.rear,true);
 if(value.wheels!==undefined){if(!known(value.wheels,wheelIds))fail();for(const v of Object.values(value.wheels))check(v,false);}
 if(!known(value.travel,['compressionPx','reboundPx'])||!['compressionPx','reboundPx'].every(k=>inRange(value.travel[k],0,p.preview.maxTravelPx))||!inRange(value.lateralStrength,0,p.lateral.strength)||!inRange(value.maxRollDeg,0,p.roll.maxAngleDeg))fail();
 return value;
}
function dynamicsPassport(model,profile){
 const p=profile.suspensionProjection,b=p.bench,value=model.suspension?.dynamics;
 if(value!==undefined){validateDynamics(value,profile);return JSON.parse(JSON.stringify(value));}
 const axis=()=>Object.fromEntries(tuningKeys.map(k=>[k,b[k].default]));
 return {schemaVersion:p.passportVersion,front:axis(),rear:axis(),wheels:{},travel:{compressionPx:p.preview.maxTravelPx,reboundPx:p.preview.maxTravelPx},lateralStrength:p.lateral.strength,maxRollDeg:p.roll.maxAngleDeg};
}
function travelLimits(model,profile){
 const p=profile.suspensionProjection,d=model.suspension?.dynamics;
 return {min:-(d?.travel.reboundPx??p.preview.maxTravelPx)||0,max:Math.max(0,Math.min(d?.travel.compressionPx??p.preview.maxTravelPx,measure(model,profile).clearancePx))};
}
function validate(model,profile){const p=profile.suspensionProjection,s=model.suspension;if(!Number.isInteger(model.bodyDy)||model.bodyDy<p.bodyOffsetPx.min||model.bodyDy>p.bodyOffsetPx.max)throw Error('Недопустимое смещение кузова');if(s===undefined)return;if(!s||!Number.isFinite(s.referenceDiameterMm)||s.referenceDiameterMm<p.referenceDiameterMm.min||s.referenceDiameterMm>p.referenceDiameterMm.max||!Number.isFinite(s.loweringMm)||s.loweringMm<0||s.loweringMm>maxLowering(model,profile)||baseBodyDy(model,profile)>p.groundY-p.referenceBodyBottomY)throw Error('Недопустимое занижение: кузов касается земли');if(s.dynamics!==undefined)validateDynamics(s.dynamics,profile);}
function measure(model,profile){const p=profile.suspensionProjection,scale=profile.wheelProjection.pixelsPerMm,bodyDy=bodyDisplacement(model,profile),clearancePx=p.groundY-p.referenceBodyBottomY-bodyDy;return Object.freeze({meanDiameterMm:meanDiameter(model),referenceDiameterMm:model.suspension?.referenceDiameterMm??null,loweringMm:model.suspension?.loweringMm??0,maxLoweringMm:maxLowering(model,profile),bodyDy,clearancePx,clearanceEquivalentMm:clearancePx/scale,groundY:p.groundY,referenceBodyBottomY:p.referenceBodyBottomY});}
function renderOffset(model,profile,bob=0){const bounds=travelLimits(model,profile),lower=-Math.floor(-bounds.min+1e-9),upper=Math.floor(bounds.max+1e-9);return Math.max(lower,Math.min(upper,Math.round(Number.isFinite(bob)?bob:0)))||0;}
// Rigid body-only rotation around the reference underside line. The line's
// full canvas-width endpoints must remain within visual travel/clearance.
function bodyRoll(model,profile,view,bob=0,differencePx=0,{mirror=false}={}){
 const p=profile.suspensionProjection,r=p.roll,offset=renderOffset(model,profile,bob),base={angleDeg:0,offsetPx:offset,pivotX:r?.pivotX??profile.canvas.anchorX,pivotY:p.referenceBodyBottomY,limited:false};
 if(!Number.isFinite(differencePx))throw Error('Invalid body roll difference');
 if(!r||differencePx===0||!(/^(front|rear)-/.test(view)))return base;
 // Use the visible primary axle's calibrated hub labels. A mirrored
 // artwork represents the opposite side, so swap the local L/R mapping.
 const axle=view.startsWith('front-')?'F':'R',hubs=model.views[view]?.wheels??[],left=hubs.find(w=>w.id===axle+'L'),right=hubs.find(w=>w.id===axle+'R');
 if(!left||!right||left.x===right.x)throw Error('Invalid roll handedness');
 const direction=Math.sign(right.x-left.x)*(mirror?-1:1),requested=Math.atan2(differencePx,r.referenceTrackPx)*180/Math.PI*direction,bounds=travelLimits(model,profile),upper=bounds.max,lower=bounds.min,angleLimit=model.suspension?.dynamics?.maxRollDeg??r.maxAngleDeg,span=r.referenceHalfWidthPx;
 const maxAngle=Math.asin(Math.min(1,(upper-lower)/(2*span)))*180/Math.PI,angleDeg=Math.max(-Math.min(angleLimit,maxAngle),Math.min(angleLimit,maxAngle,requested)),edge=span*Math.abs(Math.sin(angleDeg*Math.PI/180)),offsetPx=Math.max(lower+edge,Math.min(upper-edge,offset));
 return {...base,angleDeg:angleDeg||0,offsetPx:offsetPx||0,limited:Math.abs(angleDeg-requested)>1e-9||Math.abs(offsetPx-offset)>1e-9};
}
 // Independent critically damped visual preview, not a chassis force model.
function createPreview(profile){const {maxTravelPx:limit,frequencyHz}=profile.suspensionProjection.preview,omega=2*Math.PI*frequencyHz;let displacement=0,velocity=0;
 function reset(){displacement=0;velocity=0;}
 function excite(model,value=-limit){if(!Number.isFinite(value))throw Error('Invalid suspension displacement');const bounds=travelLimits(model,profile);displacement=Math.max(bounds.min,Math.min(bounds.max,value));velocity=0;return snapshot(model);}
 function snapshot(model){return {displacementPx:displacement,velocityPxPerSecond:velocity,renderPx:renderOffset(model,profile,displacement),active:displacement!==0||velocity!==0};}
 function step(dt,model){if(!Number.isFinite(dt)||dt<0)throw Error('Invalid suspension step');const e=Math.exp(-omega*dt),v=velocity+omega*displacement,next=(displacement+v*dt)*e;velocity=(velocity-omega*v*dt)*e;const bounds=travelLimits(model,profile);displacement=Math.max(bounds.min,Math.min(bounds.max,next));if(displacement!==next||Math.abs(displacement)<.001&&Math.abs(velocity)<.01)reset();return snapshot(model);}
 return Object.freeze({reset,excite,snapshot,step});
}
const api=Object.freeze({meanDiameter,baseBodyDy,maxLowering,bodyDisplacement,validate,validateDynamics,dynamicsPassport,travelLimits,measure,renderOffset,bodyRoll,createPreview});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushSuspension=api;
})(globalThis);
