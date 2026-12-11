/* Four independent visual suspension channels, with symmetric axle compatibility. No chassis forces, tire deflection or sprite rotation. */
(function(root){'use strict';
const S=typeof module==='object'&&module.exports?require('./suspension-runtime.js'):root.CrimeRushSuspension;
const wheelIds=Object.freeze(['frontLeft','frontRight','rearLeft','rearRight']),axisFor=id=>id.startsWith('front')?'front':'rear',wheelMap=fn=>Object.fromEntries(wheelIds.map(id=>[id,fn(id)])),mean=(a,b)=>(a+b)/2;
const scenarios=Object.freeze(['acceleration','braking','bump','bump-left','bump-right','turn-left','turn-right']),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Approximation in the existing road metric; no tire forces or camera dependence.
// Positive acceleration points right; the outer (left) suspension compresses.
function estimateLateral(before,after,dt,{roadUnit,worldPerKmh}){
 if(!Number.isFinite(dt)||dt<=0||dt>.25||![roadUnit,worldPerKmh].every(v=>Number.isFinite(v)&&v>0)||![before,after].every(s=>s&&['lateralVelocity','curvature','speedKmh'].every(k=>Number.isFinite(s[k]))&&s.speedKmh>=0))throw Error('Invalid lateral motion sample');
 if(after.speedKmh===0)return {steeringMps2:0,curveMps2:0,accelerationMps2:0};
 const unitsPerMetre=worldPerKmh*3.6,steeringMps2=(after.lateralVelocity-before.lateralVelocity)/dt*roadUnit/unitsPerMetre,worldSpeed=mean(before.speedKmh,after.speedKmh)*worldPerKmh,curveMps2=worldSpeed*worldSpeed*mean(before.curvature,after.curvature)/unitsPerMetre;
 const accelerationMps2=steeringMps2+curveMps2;if(![steeringMps2,curveMps2,accelerationMps2].every(Number.isFinite))throw Error('Nonfinite lateral acceleration');return {steeringMps2,curveMps2,accelerationMps2};
}
const tuningKeys=['frequencyHz','dampingRatio','strength'];
function validateOverrides(profile,input){
 const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&(Object.getPrototypeOf(v)===null||Object.getPrototypeOf(v)?.constructor?.name==='Object'),check=(v,keys)=>{if(!plain(v)||Object.keys(v).some(k=>!keys.includes(k)))throw Error('Invalid suspension overrides');},b=profile.suspensionProjection.bench;
 const tuning=(v,keys=tuningKeys)=>{check(v,keys);for(const key of tuningKeys)if(Object.hasOwn(v,key)&&(!Number.isFinite(v[key])||v[key]<b[key].min||v[key]>b[key].max))throw Error('Invalid suspension '+key);};
 tuning(input,[...tuningKeys,'front','rear','wheels']);for(const axis of ['front','rear'])if(Object.hasOwn(input,axis))tuning(input[axis]);if(Object.hasOwn(input,'wheels')){check(input.wheels,wheelIds);for(const v of Object.values(input.wheels))tuning(v);}
 return input;
}
function settings(profile,input={}){validateOverrides(profile,input);const b=profile.suspensionProjection.bench,out={};for(const key of ['frequencyHz','dampingRatio','strength']){const range=b[key],v=input[key]??range.default;if(!Number.isFinite(v)||v<range.min||v>range.max)throw Error('Invalid suspension '+key);out[key]=v;}const axes={};for(const axis of ['front','rear']){const a=input[axis]??{};if(typeof a!=='object'||Array.isArray(a))throw Error('Invalid suspension axle');const values={};for(const key of ['frequencyHz','dampingRatio','strength']){const range=b[key],v=a[key]??out[key];if(!Number.isFinite(v)||v<range.min||v>range.max)throw Error('Invalid suspension '+axis+' '+key);values[key]=v;}axes[axis]=Object.freeze(values);}const wheels=wheelMap(id=>{const a=input.wheels?.[id]??{},values={};if(typeof a!=='object'||Array.isArray(a))throw Error('Invalid wheel tuning');for(const key of ['frequencyHz','dampingRatio','strength']){const range=b[key],v=a[key]??axes[axisFor(id)][key];if(!Number.isFinite(v)||v<range.min||v>range.max)throw Error('Invalid suspension '+id+' '+key);values[key]=v;}return Object.freeze(values);});return Object.freeze({...out,...axes,wheels:Object.freeze(wheels)});}
function settingsFor(profile,model,overrides={}){
 validateOverrides(profile,overrides);const saved=S.dynamicsPassport(model,profile),patch={...overrides};
 // Explicit temporary global/axle overrides precede saved axle settings;
 // saved wheel overrides remain unless explicitly overridden per wheel.
 for(const axis of ['front','rear']){patch[axis]={...saved[axis]};for(const key of ['frequencyHz','dampingRatio','strength'])if(overrides[key]!==undefined)patch[axis][key]=overrides[key];Object.assign(patch[axis],overrides[axis]??{});}
 patch.wheels=wheelMap(id=>({...saved.wheels?.[id],...overrides.wheels?.[id]}));
 return settings(profile,patch);
}
function limits(model,profile){return S.travelLimits(model,profile);}
function demand(scenario,t,profile,strength){if(scenario.startsWith('turn-'))return {front:0,rear:0};const b=profile.suspensionProjection.bench,amplitude=profile.suspensionProjection.preview.maxTravelPx*strength,window=(start)=>{const u=(t-start)/b.pulseSeconds;return u>0&&u<1?Math.sin(Math.PI*u):0;};if(scenario.startsWith('bump'))return {front:amplitude*window(.15),rear:amplitude*window(.15+b.rearDelaySeconds)};const envelope=t<.15?0:t<.35?(t-.15)/.2:t<1.05?1:t<1.25?(1.25-t)/.2:0,load=amplitude*envelope,sign=scenario==='braking'?1:-1;return {front:sign*load,rear:-sign*load};}
function create(profile){
 const b=profile.suspensionProjection.bench,step=1/b.stepHz,rest=()=>wheelMap(()=>({x:0,v:0,target:0,load:0}));
 let config=settings(profile),scenario=null,ticks=0,accumulator=0,wheels=rest(),actualAcceleration=0,contactMode='axles',lateralAcceleration=0,lateralLoad=0;
 function reset(){scenario=null;ticks=0;accumulator=0;wheels=rest();actualAcceleration=0;contactMode='axles';lateralAcceleration=0;lateralLoad=0;}
 function start(name,input={}){if(!scenarios.includes(name))throw Error('Unknown suspension scenario');const next=settings(profile,input);reset();config=next;scenario=name;}
 function startDriven(input={}){const next=settings(profile,input);reset();config=next;scenario='driven';}
 function advanceWheel(w,target,load,bounds,tuning){const omega=2*Math.PI*tuning.frequencyHz;const acceleration=omega*omega*(clamp(target,bounds.min,bounds.max)-w.x)-2*tuning.dampingRatio*omega*w.v;let v=w.v+acceleration*step,x=w.x+v*step;const bounded=clamp(x,bounds.min,bounds.max);if(bounded!==x)v=0;return {x:bounded,v,target,load};}
 function snapshot(model){
  const bounds=limits(model,profile),channels=wheelMap(id=>{const w=wheels[id];return {displacementPx:clamp(w.x,bounds.min,bounds.max),velocityPxPerSecond:w.v,targetPx:w.target,surfaceLoad:w.load};});
  const pair=(axis,key)=>mean(channels[axis+'Left'][key],channels[axis+'Right'][key]),f=pair('front','displacementPx'),r=pair('rear','displacementPx'),heave=mean(f,r),left=mean(channels.frontLeft.displacementPx,channels.rearLeft.displacementPx),right=mean(channels.frontRight.displacementPx,channels.rearRight.displacementPx);
  return {scenario,active:scenario!==null,timeSeconds:ticks*step,settings:{...config,front:{...config.front},rear:{...config.rear},wheels:wheelMap(id=>({...config.wheels[id]}))},accelerationMps2:actualAcceleration,lateralAccelerationMps2:lateralAcceleration,lateralLoad,contactMode,wheelStates:channels,surface:{front:pair('front','surfaceLoad'),rear:pair('rear','surfaceLoad')},frontPx:f,rearPx:r,frontVelocity:pair('front','velocityPxPerSecond'),rearVelocity:pair('rear','velocityPxPerSecond'),frontTargetPx:pair('front','targetPx'),rearTargetPx:pair('rear','targetPx'),heavePx:heave,pitchDifferencePx:f-r,rollDifferencePx:right-left,renderPx:S.renderOffset(model,profile,heave),compressionLimitPx:bounds.max,reboundLimitPx:-bounds.min||0};
 }
 function advance(dt,model,accelerationMps2=0,road={front:0,rear:0},lateralMps2=0){if(!Number.isFinite(lateralMps2))throw Error('Invalid lateral acceleration');
  const valid=v=>Number.isFinite(v)&&v>=0&&v<=1;
  if(!road||!['front','rear'].every(k=>valid(road[k]))||road.wheels!==undefined&&(!road.wheels||!wheelIds.every(k=>valid(road.wheels[k]))))throw Error('Invalid surface load');
  if(!Number.isFinite(accelerationMps2))throw Error('Invalid longitudinal acceleration');if(!Number.isFinite(dt)||dt<0||dt>.25)throw Error('Invalid suspension bench step');if(!scenario)return snapshot(model);
  accumulator+=dt;const bounds=limits(model,profile),amplitude=profile.suspensionProjection.preview.maxTravelPx;
  while(accumulator+1e-10>=step&&scenario){
   accumulator=Math.max(0,accumulator-step);ticks++;const t=ticks*step,driven=scenario==='driven';actualAcceleration=driven?accelerationMps2:0;
   const load=driven?clamp(actualAcceleration/b.liveAccelerationMps2,-1,1)*amplitude:0,raw=driven?{front:-load,rear:load}:demand(scenario,t,profile,1);
   const lateralProfile=profile.suspensionProjection.lateral,turn=scenario.startsWith('turn-'),envelope=t<.15?0:t<.35?(t-.15)/.2:t<1.05?1:t<1.25?(1.25-t)/.2:0;
   lateralAcceleration=driven?lateralMps2:turn?(scenario==='turn-right'?1:-1)*lateralProfile.referenceAccelerationMps2*envelope:0;
   lateralLoad=clamp(lateralAcceleration/lateralProfile.referenceAccelerationMps2,-1,1)*(model.suspension?.dynamics?.lateralStrength??lateralProfile.strength);
   contactMode=(driven&&(road.wheels!==undefined||lateralLoad!==0))||scenario==='bump-left'||scenario==='bump-right'||turn?'wheels':'axles';
   wheels=wheelMap(id=>{const axis=axisFor(id),roadLoad=driven?(road.wheels?.[id]??road[axis]):0,selected=scenario==='bump-left'?id.endsWith('Left'):scenario==='bump-right'?id.endsWith('Right'):true,tuning=config.wheels[id],target=(selected?raw[axis]+Math.min(1,roadLoad*1.5)*amplitude+(id.endsWith('Left')?1:-1)*lateralLoad*amplitude:0)*tuning.strength;return advanceWheel(wheels[id],target,roadLoad,bounds,tuning);});
   if(!driven&&t>=b.durationSeconds){scenario=null;wheels=rest();accumulator=0;contactMode='axles';lateralAcceleration=0;lateralLoad=0;}
  }
  return snapshot(model);
 }
 return Object.freeze({start,startDriven,reset,advance,snapshot});
}
const api=Object.freeze({create,settings,settingsFor,validateOverrides,scenarios,wheelIds,estimateLateral});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushSuspensionDynamics=api;
})(globalThis);
