/* Shared deterministic wear geometry; the renderer and experimental suspension read the same descriptors. */
(function(root){'use strict';
const profile=typeof module==='object'&&module.exports?require('../../../crime-rush-library/presets/road-surface.js'):root.CrimeRushRoadSurfaceProfile;
const hash=n=>{const v=Math.sin(n*127.1+78.233)*43758.5453;return v-Math.floor(v);};
function stepFor(environment){return environment==='industrial'?profile.wear.industrialStep:profile.wear.defaultStep;}
function feature(index,environment){if(!Number.isSafeInteger(index))throw Error('Invalid wear index');const industrial=environment==='industrial',step=stepFor(environment),n=index*173,kind=hash(n+1);if(kind>(industrial?profile.wear.industrialDensity:profile.wear.defaultDensity))return null;
 const world=index*step+hash(n+2)*step,lane=(Math.floor(hash(n+3)*4)-1.5)*.5+(hash(n+4)-.5)*.16,type=kind<.28?'patch':kind<.60?'crack':'seam',width=type==='patch'?.035+hash(n+5)*.055:type==='crack'?.035+hash(n+8)*.095:.13,length=type==='patch'?20+hash(n+6)*38:type==='crack'?18+hash(n+9)*25:35;
 return {index,n,kind,type,world,lane,width,length};
}
function sample(world,lane,environment){if(!Number.isFinite(world)||!Number.isFinite(lane))throw Error('Invalid surface sample');if(environment==='motorway'||Math.abs(lane)>1)return {type:'unsupported',load:0};const step=stepFor(environment);let result={type:'asphalt',load:0};for(let i=Math.floor((world-60)/step);i<=Math.floor((world+60)/step);i++){const f=feature(i,environment);if(!f)continue;const u=Math.abs(world-f.world)/(f.length*.5),v=Math.abs(lane-f.lane)/f.width;if(u>=1||v>=1)continue;const load=profile.response[f.type]*Math.cos(Math.PI*u/2)*Math.cos(Math.PI*v/2);if(load>result.load)result={type:f.type,load,index:f.index};}return result;}
function sweep(from,to,lane,environment){if(![from,to,lane].every(Number.isFinite))throw Error('Invalid surface sweep');const span=Math.abs(to-from);if(span>profile.maxSweepWorld)return {type:'unsupported',load:0};const steps=Math.max(1,Math.ceil(span/profile.maxSampleStepWorld));let result=sample(from,lane,environment);for(let i=1;i<=steps;i++){const s=sample(from+(to-from)*i/steps,lane,environment);if(s.load>result.load)result=s;}return result;}
function axles({from,to,lane,environment}){return {front:sweep(from+profile.axleSeparationWorld,to+profile.axleSeparationWorld,lane,environment),rear:sweep(from,to,lane,environment)};}
const api=Object.freeze({hash,stepFor,feature,sample,sweep,axles});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushSurfaceState=api;
})(globalThis);
