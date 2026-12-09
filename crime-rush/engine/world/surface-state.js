/* Shared deterministic wear geometry; the renderer and experimental suspension read the same descriptors. */
(function(root){'use strict';
const profile=typeof module==='object'&&module.exports?require('../../../crime-rush-library/presets/road-surface.js'):root.CrimeRushRoadSurfaceProfile;
const environments=new Set(['rural','forest','village','industrial','town','motorway']),validWorld=w=>Number.isFinite(w)&&Math.abs(w)<=Number.MAX_SAFE_INTEGER/1024;
const hash=n=>{const v=Math.sin(n*127.1+78.233)*43758.5453;return v-Math.floor(v);};
function noise(v,seed){const i=Math.floor(v),f=v-i,k=f*f*(3-2*f);return hash(i+seed)*(1-k)+hash(i+1+seed)*k;}
function shoulder(world,side){if(!validWorld(world)||![1,-1].includes(side))throw Error('Invalid shoulder position');const p=profile.shoulder,extent=p.baseExtent+p.slowExtent*noise(world/85,side*79)+p.fastExtent*noise(world/19,side*131),rough=noise(world/12,side*219);return {extent,rough,edgeEnd:extent*p.edgeFraction,gravelEnd:extent*(p.gravelFraction+rough*p.gravelVariation),soilEnd:extent,grassEnd:extent*(p.grassFraction+rough*p.grassVariation)};}
function shoulderSample(world,lane){const side=Math.sign(lane),offset=Math.abs(lane)-1,g=shoulder(world,side);if(offset<0||offset>=g.grassEnd)return {type:'unsupported',load:0};const type=offset<g.edgeEnd?'edge':offset<g.gravelEnd?'gravel':offset<g.soilEnd?'soil':'grass',load=profile.shoulder.response[type]*(.4+.6*noise(world/9,side*317));return {type,load};}
function stepFor(environment){return environment==='industrial'?profile.wear.industrialStep:profile.wear.defaultStep;}
function feature(index,environment){if(!Number.isSafeInteger(index))throw Error('Invalid wear index');const industrial=environment==='industrial',step=stepFor(environment),n=index*173,kind=hash(n+1);if(kind>(industrial?profile.wear.industrialDensity:profile.wear.defaultDensity))return null;
 const world=index*step+hash(n+2)*step,lane=(Math.floor(hash(n+3)*4)-1.5)*.5+(hash(n+4)-.5)*.16,type=kind<.28?'patch':kind<.60?'crack':'seam',width=type==='patch'?.035+hash(n+5)*.055:type==='crack'?.035+hash(n+8)*.095:.13,length=type==='patch'?20+hash(n+6)*38:type==='crack'?18+hash(n+9)*25:35;
 return {index,n,kind,type,world,lane,width,length};
}
function sample(world,lane,environment,{shoulderAt=()=>false}={}){if(!validWorld(world)||!Number.isFinite(lane))throw Error('Invalid surface sample');if(!environments.has(environment)||environment==='motorway')return {type:'unsupported',load:0};if(Math.abs(lane)>1)return shoulderAt(world,Math.sign(lane))?shoulderSample(world,lane):{type:'unsupported',load:0};const step=stepFor(environment);let result={type:'asphalt',load:0};for(let i=Math.floor((world-60)/step);i<=Math.floor((world+60)/step);i++){const f=feature(i,environment);if(!f)continue;const u=Math.abs(world-f.world)/(f.length*.5),v=Math.abs(lane-f.lane)/f.width;if(u>=1||v>=1)continue;const load=profile.response[f.type]*Math.cos(Math.PI*u/2)*Math.cos(Math.PI*v/2);if(load>result.load)result={type:f.type,load,index:f.index};}return result;}
function sweep(from,to,lane,environment,options){if(![from,to,lane].every(Number.isFinite))throw Error('Invalid surface sweep');const span=Math.abs(to-from);if(span>profile.maxSweepWorld)return {type:'unsupported',load:0};const steps=Math.max(1,Math.ceil(span/profile.maxSampleStepWorld));let result=sample(from,lane,environment,options);for(let i=1;i<=steps;i++){const s=sample(from+(to-from)*i/steps,lane,environment,options);if(s.load>result.load)result=s;}return result;}
function axles({from,to,lane,environment,shoulderAt}){const options={shoulderAt};return {front:sweep(from+profile.axleSeparationWorld,to+profile.axleSeparationWorld,lane,environment,options),rear:sweep(from,to,lane,environment,options)};}
// Swept road-aligned wheel samples; lateral motion is interpolated as well.
function wheelSweep(from,to,fromLane,toLane,environment,options){if(![from,to,fromLane,toLane].every(Number.isFinite))throw Error('Invalid wheel sweep');const span=Math.abs(to-from),lateral=Math.abs(toLane-fromLane);if(span>profile.maxSweepWorld||lateral>1)return {type:'unsupported',load:0};const steps=Math.max(1,Math.ceil(span/profile.maxSampleStepWorld),Math.ceil(lateral/.01));let result=sample(from,fromLane,environment,options);for(let i=1;i<=steps;i++){const k=i/steps,v=sample(from+(to-from)*k,fromLane+(toLane-fromLane)*k,environment,options);if(v.load>result.load||result.type==='unsupported'&&v.type!=='unsupported')result=v;}return result;}
function wheelContacts({from,to,lane,fromLane=lane,geometry,environment,shoulderAt}){const g=geometry;if(!g||!Number.isFinite(g.wheelbaseWorld)||g.wheelbaseWorld<=0||g.wheelbaseWorld>200||!['frontHalfTrackLane','rearHalfTrackLane'].every(k=>Number.isFinite(g[k])&&g[k]>0&&g[k]<=.5))throw Error('Invalid vehicle contact geometry');
 const wheels={};for(const [axis,offset,half] of [['front',g.wheelbaseWorld,g.frontHalfTrackLane],['rear',0,g.rearHalfTrackLane]])for(const [side,sign] of [['Left',-1],['Right',1]]){const lateral=half*sign;wheels[axis+side]={...wheelSweep(from+offset,to+offset,fromLane+lateral,lane+lateral,environment,{shoulderAt}),world:to+offset,lane:lane+lateral};}
 const combine=(a,b)=>({...(a.load>=b.load?a:b),load:(a.load+b.load)/2});return {front:combine(wheels.frontLeft,wheels.frontRight),rear:combine(wheels.rearLeft,wheels.rearRight),wheels};
}
// A conservative envelope for a road-aligned vehicle. Permission is supplied
// by the environment catalog, not by the optional suspension subsystem.
function shoulderBounds({allowed,world,halfWidth,wheelbaseWorld,available=()=>false,outerAt=()=>Infinity,blocked=()=>true}){
 if(!validWorld(world)||![halfWidth,wheelbaseWorld].every(Number.isFinite)||halfWidth<=0||halfWidth>=.97||wheelbaseWorld<=0||wheelbaseWorld>200)throw Error('Invalid shoulder driving geometry');
 const base=.97-halfWidth,normal={min:-base,max:base,active:false,reason:'terrain'};
 if(allowed!==true)return normal;
 const p=profile.shoulderDriving;if(blocked(world,world+wheelbaseWorld,p.junctionMarginWorld))return {...normal,reason:'junction'};
 const steps=Math.max(1,Math.ceil(wheelbaseWorld/p.sampleStepWorld));let left=p.maxOuterLane,right=p.maxOuterLane;
 for(let i=0;i<=steps;i++){const at=world+wheelbaseWorld*i/steps;const l=available(at,-1),r=available(at,1);if(!l&&!r)return {...normal,reason:'no-soil'};left=Math.min(left,l?Math.min(1+shoulder(at,-1).soilEnd,outerAt(at,-1)):.97);right=Math.min(right,r?Math.min(1+shoulder(at,1).soilEnd,outerAt(at,1)):.97);}
 const min=-Math.max(base,left-halfWidth),max=Math.max(base,right-halfWidth);return {min,max,active:min<normal.min||max>normal.max,reason:'soil'};
}
const api=Object.freeze({hash,noise,shoulder,stepFor,feature,sample,sweep,axles,wheelContacts,shoulderBounds});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushSurfaceState=api;
})(globalThis);
