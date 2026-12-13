// Experimental 2.5D road centerline in the existing depth units.
// Cross-sections remain horizontal: no hidden change of road width, depth scale
// or player ground plane. X(s) is analytical, deterministic and C-infinity.
(function(root){
 const roadUnit=155/1.6,period=7200,k=2*Math.PI/period,rad=180/Math.PI;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),finite=(x,d)=>Number.isFinite(x)?x:d;
 const defaults=Object.freeze({profile:'s',strength:.14,lookAhead:160,follow:.25,followRate:4});
 function config(v={}){return {profile:['straight','left','right','s'].includes(v.profile)?v.profile:defaults.profile,strength:clamp(finite(v.strength,defaults.strength),0,.24),lookAhead:clamp(finite(v.lookAhead,defaults.lookAhead),0,320),follow:clamp(finite(v.follow,defaults.follow),0,.5),followRate:clamp(finite(v.followRate,defaults.followRate),1,10)};}
 function sample(s,c=defaults){const a=c.strength,u=k*s;if(c.profile==='straight'||a===0)return {x:0,slope:0,second:0};if(c.profile==='left'||c.profile==='right'){const sign=c.profile==='right'?1:-1;return {x:sign*a/k*(1-Math.cos(u)),slope:sign*a*Math.sin(u),second:sign*a*k*Math.cos(u)};}
 // Two smooth harmonics: maximum absolute slope <= strength.
 return {x:a/k*(.72*(1-Math.cos(u))+.14*(1-Math.cos(2*u))),slope:a*(.72*Math.sin(u)+.28*Math.sin(2*u)),second:a*k*(.72*Math.cos(u)+.56*Math.cos(2*u))};}
 function follow(previous,lane,dt,c=defaults){const goal=clamp((lane-.25)*c.follow,-.22,.22);return goal+(finite(previous,0)-goal)*Math.exp(-c.followRate*clamp(finite(dt,0),0,.05));}
 // Native T1 camera follows the physical lane rather than a small offset from the default lane.
 function followCentered(previous,lane,dt,c=defaults){const goal=clamp(finite(lane,.25)*.90,-2,2);return goal+(finite(previous,0)-goal)*Math.exp(-Math.max(4,c.followRate)*clamp(finite(dt,0),0,.05));}
 function camera(world,c=defaults,lateral=0){const a=sample(world,c),b=sample(world+c.lookAhead,c),heading=c.lookAhead>0?(b.x-a.x)/c.lookAhead:a.slope;return {world,config:c,origin:a.x,heading,lateral,curvature:a.second/Math.pow(1+a.slope*a.slope,1.5),roadHeading:Math.atan(a.slope)*rad,cameraHeading:Math.atan(heading)*rad};}
 function center(s,c){const a=c.strength,u=k*s;if(c.profile==='straight'||a===0)return 0;if(c.profile==='left'||c.profile==='right')return (c.profile==='right'?1:-1)*a/k*(1-Math.cos(u));return a/k*(.72*(1-Math.cos(u))+.14*(1-Math.cos(2*u)));}
 function offset(frame,z){return (center(frame.world+z,frame.config)-frame.origin-frame.heading*z)/roadUnit-frame.lateral;}
 function project(frame,z,width,horizon,height,anchor=0){const q=1/(1+z/155),half=600*q;return {q,half,y:horizon+(height-horizon)*q,center:width/2+half*(offset(frame,z)+anchor)};}
 function vanishing(frame,width){return width/2-600*155/roadUnit*frame.heading;}
 const immersiveDefaults=Object.freeze({mode:'immersive',zoom:120,lock:98,anticipation:15,shake:8});
 const hybridDefaults=Object.freeze({mode:'hybrid',zoom:120,lock:50,anticipation:10,shake:5});
 function presentation(v={}){const d=v.mode==='hybrid'?hybridDefaults:immersiveDefaults;return {mode:['hybrid','immersive'].includes(v.mode)?v.mode:'classic',zoom:clamp(finite(v.zoom,d.zoom),100,125),lock:clamp(finite(v.lock,d.lock),0,100),anticipation:clamp(finite(v.anticipation,d.anticipation),0,50),shake:clamp(finite(v.shake,d.shake),0,100)};}
 // Exact positional coupling, never a time-integrated follower. Keep curve lookahead separate.
 function immersiveFrame(world,c,lane,anchor,z,view){const p=presentation(view),cfg={...c,lookAhead:c.lookAhead*p.anticipation/100},f=camera(world,cfg,0),target=(offset(f,z)+anchor+lane)*p.lock/100;return {...f,lateral:target};}
 // Bounded exponential follow: at rest no residual lateral drift.
 function softFollow(previous,target,dt,moving=true,maxLag=.012,tau=.1){if(!moving||!Number.isFinite(previous))return target;const next=target+(previous-target)*Math.exp(-Math.max(0,dt)/tau);return target+clamp(next-target,-maxLag,maxLag);}
 function speedZoom(kmh,maxKmh,zoom=120){const ratio=clamp(finite(kmh,0)/Math.max(1,finite(maxKmh,140)),0,1);return zoom-(zoom-100)*clamp((ratio-.15)/.85,0,1);}
 function smoothZoom(previous,target,dt){return target+(finite(previous,target)-target)*Math.exp(-Math.max(0,finite(dt,0))/.8);}
 const stopZoomProfile=Object.freeze({maximum:135,fullBelowKmh:1,normalAboveKmh:20,inTau:2.2,outTau:2.6,maxRate:12});
 function stopZoomTarget(kmh,enabled=true){if(!enabled||!Number.isFinite(kmh))return 100;const p=stopZoomProfile,u=clamp((Math.abs(kmh)-p.fullBelowKmh)/(p.normalAboveKmh-p.fullBelowKmh),0,1),s=u*u*(3-2*u);return 100+(p.maximum-100)*(1-s);}
 function stopZoom(previous,kmh,dt,enabled=true){const goal=stopZoomTarget(kmh,enabled),p=stopZoomProfile,old=clamp(finite(previous,100),100,p.maximum),d=clamp(finite(dt,0),0,.1),tau=goal>old?p.inTau:p.outTau,delta=(goal-old)*(-Math.expm1(-d/tau));return clamp(old+clamp(delta,-p.maxRate*d,p.maxRate*d),100,p.maximum);}
 function raster(view,width,height,ground,shake=0,time=0){const p=presentation(view),scale=p.mode!=='classic'?p.zoom/100:1,amp=shake*(p.mode!=='classic'?p.shake/100:1),overscan=1+4*amp/Math.min(width,height),s=scale*overscan,dx=amp*(.65*Math.sin(time*53)+.35*Math.sin(time*91)),dy=amp*(.7*Math.sin(time*67)+.3*Math.sin(time*113));return {scale:s,x:width/2*(1-s)+dx,y:ground*(1-s)+dy};}
 const api={defaults,config,sample,follow,followCentered,camera,offset,project,vanishing,roadUnit,period,immersiveDefaults,hybridDefaults,presentation,immersiveFrame,softFollow,speedZoom,smoothZoom,stopZoomProfile,stopZoomTarget,stopZoom,raster};if(typeof module!=='undefined')module.exports=api;else root.CrimeRushRoadCurvature=api;
})(typeof window!=='undefined'?window:globalThis);
