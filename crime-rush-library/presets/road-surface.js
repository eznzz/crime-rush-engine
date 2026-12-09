/* Provisional visual surface response; not physical road elevations or grip. */
(function(root){'use strict';
const api=Object.freeze({version:1,wear:Object.freeze({defaultStep:105,industrialStep:48,defaultDensity:.76,industrialDensity:.95}),response:Object.freeze({patch:.8,crack:.25,seam:.35}),shoulder:Object.freeze({baseExtent:.10,slowExtent:.065,fastExtent:.035,edgeFraction:.26,gravelFraction:.70,gravelVariation:.12,grassFraction:1.12,grassVariation:.27,response:Object.freeze({edge:.35,gravel:.65,soil:.45,grass:.25})}),shoulderDriving:Object.freeze({maxOuterLane:1.08,junctionMarginWorld:60,sampleStepWorld:8}),axleSeparationWorld:52,maxSampleStepWorld:2,maxSweepWorld:100});
if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushRoadSurfaceProfile=api;
})(globalThis);
