/* Shared static stance calibration. Clearance is measured against the type's reference body line, not a physical chassis collider. */
(function(root){'use strict';
function meanDiameter(model){return (model.wheels.front.tireOuterDiameterMm+model.wheels.rear.tireOuterDiameterMm)/2;}
function baseBodyDy(model,profile){const scale=profile.wheelProjection.pixelsPerMm;return model.bodyDy+(model.suspension?(model.suspension.referenceDiameterMm-meanDiameter(model))/2*scale:0);}
function maxLowering(model,profile){const p=profile.suspensionProjection;return Math.max(0,Math.min(p.maxLoweringMm,Math.floor((p.groundY-p.referenceBodyBottomY-baseBodyDy(model,profile))/profile.wheelProjection.pixelsPerMm)));}
function bodyDisplacement(model,profile){return baseBodyDy(model,profile)+(model.suspension?.loweringMm??0)*profile.wheelProjection.pixelsPerMm;}
function validate(model,profile){const p=profile.suspensionProjection,s=model.suspension;if(!Number.isInteger(model.bodyDy)||model.bodyDy<p.bodyOffsetPx.min||model.bodyDy>p.bodyOffsetPx.max)throw Error('Недопустимое смещение кузова');if(s===undefined)return;if(!s||!Number.isFinite(s.referenceDiameterMm)||s.referenceDiameterMm<p.referenceDiameterMm.min||s.referenceDiameterMm>p.referenceDiameterMm.max||!Number.isFinite(s.loweringMm)||s.loweringMm<0||s.loweringMm>maxLowering(model,profile)||baseBodyDy(model,profile)>p.groundY-p.referenceBodyBottomY)throw Error('Недопустимое занижение: кузов касается земли');}
function measure(model,profile){const p=profile.suspensionProjection,scale=profile.wheelProjection.pixelsPerMm,bodyDy=bodyDisplacement(model,profile),clearancePx=p.groundY-p.referenceBodyBottomY-bodyDy;return Object.freeze({meanDiameterMm:meanDiameter(model),referenceDiameterMm:model.suspension?.referenceDiameterMm??null,loweringMm:model.suspension?.loweringMm??0,maxLoweringMm:maxLowering(model,profile),bodyDy,clearancePx,clearanceEquivalentMm:clearancePx/scale,groundY:p.groundY,referenceBodyBottomY:p.referenceBodyBottomY});}
function renderOffset(model,profile,bob=0){const limit=profile.suspensionProjection.preview.maxTravelPx,space=Math.max(0,Math.floor(measure(model,profile).clearancePx+1e-9));return Math.max(-limit,Math.min(limit,space,Math.round(Number.isFinite(bob)?bob:0)));}
// Independent critically damped visual preview, not a chassis force model.
function createPreview(profile){const {maxTravelPx:limit,frequencyHz}=profile.suspensionProjection.preview,omega=2*Math.PI*frequencyHz;let displacement=0,velocity=0;
 function reset(){displacement=0;velocity=0;}
 function excite(model,value=-limit){if(!Number.isFinite(value))throw Error('Invalid suspension displacement');displacement=Math.max(-limit,Math.min(limit,Math.max(0,measure(model,profile).clearancePx),value));velocity=0;return snapshot(model);}
 function snapshot(model){return {displacementPx:displacement,velocityPxPerSecond:velocity,renderPx:renderOffset(model,profile,displacement),active:displacement!==0||velocity!==0};}
 function step(dt,model){if(!Number.isFinite(dt)||dt<0)throw Error('Invalid suspension step');const e=Math.exp(-omega*dt),v=velocity+omega*displacement,next=(displacement+v*dt)*e;velocity=(velocity-omega*v*dt)*e;const upper=Math.min(limit,Math.max(0,measure(model,profile).clearancePx));displacement=Math.max(-limit,Math.min(upper,next));if(displacement!==next||Math.abs(displacement)<.001&&Math.abs(velocity)<.01)reset();return snapshot(model);}
 return Object.freeze({reset,excite,snapshot,step});
}
const api=Object.freeze({meanDiameter,baseBodyDy,maxLowering,bodyDisplacement,validate,measure,renderOffset,createPreview});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushSuspension=api;
})(globalThis);
