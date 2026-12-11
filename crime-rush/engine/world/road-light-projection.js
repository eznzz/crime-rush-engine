/* Experimental ground-only road lighting. World-relative samples, no DOM or frame caches. */
(function(root){'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),finite=Number.isFinite;
const Fog=typeof module==='object'&&module.exports?require('../atmosphere/fog.js'):null;
function atmosphereFactors(atmosphere,profile,strength=1){const spec=profile.atmosphere;if(!spec||!['ambientContrast','rainLoss','wetReflection','reflectionWidth'].every(k=>finite(spec[k])&&spec[k]>=0&&spec[k]<=1)||spec.reflectionWidth<=0)throw Error('Invalid road light atmosphere profile');const n=(v,fallback=0,max=1)=>finite(v)?clamp(v,0,max):fallback,ambient=n(atmosphere?.ambient),fog=n(atmosphere?.fog,0,1.7),wet=n(atmosphere?.wet),precipitation=n(atmosphere?.precipitation,({clear:0,rain:.4,storm:1}[atmosphere?.rain]??0)),power=n(strength,1),contrast=1-ambient*spec.ambientContrast,rainTransmission=1-precipitation*spec.rainLoss;return {ambient,fog,wet,precipitation,power,contrast,rainTransmission,reflection:wet*spec.wetReflection,reflectionWidth:spec.reflectionWidth};}
function transmission(distance,fog){return 1-(Fog??root.CrimeRushFog).opacity(Math.max(0,distance),fog);}
function validate(p){if(!p||!finite(p.frontOffset)||p.frontOffset<0||!Number.isInteger(p.segments)||p.segments<4||p.segments>64||!Number.isInteger(p.edgeBands)||p.edgeBands<2||p.edgeBands>12)throw Error('Invalid road light profile');for(const k of ['low','high']){const s=p[k];if(!s||![s.range,s.nearWidth,s.farWidth,s.alpha].every(finite)||s.range<=0||s.nearWidth<=0||s.farWidth<s.nearWidth||s.alpha<0||s.alpha>1)throw Error('Invalid beam profile');}return p;}
// Player-only adjustment; never mutate the shared profile or traffic settings.
function playerProfile(profile){validate(profile);return {...profile,frontOffset:16.284,steeringGain:6,edgeBands:10,playerSoft:true,low:{...profile.low,range:profile.low.range*.5,nearWidth:.075,farWidth:.46,alpha:profile.low.alpha*.8},high:{...profile.high,range:profile.high.range*.5,nearWidth:.075,farWidth:.40,alpha:profile.high.alpha*.8}};}
function geometry(project,{lane,z,angle=0,mode,anchors,profile,direction=1,roadBounds=()=>[-1,1]}){
 if(mode!=='low'&&mode!=='high')return [];
 validate(profile);if(typeof project!=='function'||![lane,z,angle].every(finite)||z<0||![-1,1].includes(direction)||!Array.isArray(anchors)||anchors.length>2||anchors.some(a=>!finite(a)))throw Error('Invalid beam pose');
 if(!anchors.length)return [];
 const s={...profile[mode],range:profile[mode].range*.5},front=Math.max(0,z+direction*profile.frontOffset),steer=Math.tan(clamp(angle,-20,20)*Math.PI/180)/600*(profile.steeringGain??1);
 // Both lamps share the same road slices. Only lateral lamp offsets differ.
 const slices=[];for(let i=0;i<=profile.segments;i++){
  const t=i/profile.segments,depth=Math.max(0,front+direction*t*s.range),p=project(depth),bounds=roadBounds(depth);
  if(!p||![p.center,p.half,p.y].every(finite)||p.half<=0||!Array.isArray(bounds)||bounds.length!==2||!bounds.every(finite)||bounds[0]>=bounds[1])throw Error('Invalid beam projection');
  slices.push({z:depth,t,y:p.y,center:p.center+p.half*(lane+steer*Math.abs(depth-front)),half:p.half,halfWidth:p.half*(s.nearWidth+(s.farWidth-s.nearWidth)*t),min:p.center+p.half*bounds[0],max:p.center+p.half*bounds[1]});
 }
 return anchors.map(anchor=>slices.map(({half,...r})=>({...r,center:r.center+half*anchor})));
}
function ribbon(rows,fraction){const left=[],right=[];for(const r of rows){left.push([clamp(r.center-r.halfWidth*fraction,r.min,r.max),r.y]);right.push([clamp(r.center+r.halfWidth*fraction,r.min,r.max),r.y]);}return [...left,...right.reverse()];}
function draw(c,project,options){
 const {mode,profile:p}=options,empty={mode,beams:0,range:0};
 if(mode!=='low'&&mode!=='high')return empty;
 const env=atmosphereFactors(options.atmosphere,p,options.strength),s=p[mode],alpha=s.alpha*env.power*env.contrast*env.rainTransmission;
 if(alpha<=0)return empty;
 const beams=geometry(project,options);if(!beams.length)return empty;
 const near=beams[0][0],far=beams[0].at(-1);if(Math.abs(near.y-far.y)<1e-6)return empty;
 // A single shared gradient and a few nested polygons are enough for pixel art.
 // Wet pavement reuses the gradient with a narrower, dimmer highlight.
 const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
 const shape=t=>p.playerSoft?smooth(t/.07)*(1-smooth((t-.07)/.93)):smooth(t/.16)*(1-smooth((t-.16)/.84));
 const gradient=c.createLinearGradient(0,near.y,0,far.y);
 for(const r of beams[0]){const value=shape(r.t)*transmission(Math.abs(r.z-near.z),env.fog);gradient.addColorStop(clamp((near.y-r.y)/(near.y-far.y),0,1),'rgba(255,239,183,'+clamp(value,0,1)+')');}
 const paint=(rows,fraction)=>{c.beginPath();for(let i=0;i<rows.length;i++){const r=rows[i],x=clamp(r.center-r.halfWidth*fraction,r.min,r.max);if(i===0)c.moveTo(x,r.y);else c.lineTo(x,r.y);}for(let i=rows.length-1;i>=0;i--){const r=rows[i];c.lineTo(clamp(r.center+r.halfWidth*fraction,r.min,r.max),r.y);}c.closePath();c.fill();};
 const bandAlpha=band=>1-Math.pow(1-alpha,(2*(p.edgeBands-band)+1)/(p.edgeBands*p.edgeBands));
 c.save();try{c.globalCompositeOperation='screen';c.fillStyle=gradient;for(const rows of beams){for(let band=p.edgeBands;band>=1;band--){c.globalAlpha=bandAlpha(band);paint(rows,band/p.edgeBands);}if(env.reflection>0){c.globalAlpha=alpha*env.reflection;paint(rows,env.reflectionWidth);}}}finally{c.restore();}
 return {mode,beams:beams.length,range:s.range*.5,environment:env};
}
const api=Object.freeze({validate,playerProfile,geometry,ribbon,atmosphereFactors,transmission,draw});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushRoadLightProjection=api;
})(globalThis);
