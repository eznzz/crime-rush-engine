/* Provisional visual surface response; not physical road elevations or grip. */
(function(root){'use strict';
const api=Object.freeze({version:1,wear:Object.freeze({defaultStep:105,industrialStep:48,defaultDensity:.76,industrialDensity:.95}),response:Object.freeze({patch:.8,crack:.25,seam:.35}),axleSeparationWorld:52,maxSampleStepWorld:2,maxSweepWorld:100});
if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushRoadSurfaceProfile=api;
})(globalThis);
