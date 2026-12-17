// Side sprites face left. Keep the original silhouette intact; animate only inner rim textures.
(function(root){
const wheels=Object.freeze({pobeditel:[[.174,.780,.048],[.762,.780,.048]],yaichnitsa:[[.154,.785,.041],[.754,.785,.041]],'m412-01':[[.181,.779,.026],[.751,.779,.026]],sputnik:[[.208,.780,.058],[.823,.780,.058]],vasilek:[[.157,.798,.044],[.753,.798,.044]]});
function departureMotion(ms,duration=4400){const u=Math.max(0,Math.min(1,(ms-650)/(duration-650))),progress=u*u*(1.18-.18*u),speed=u*(2.36-.54*u);return {progress,speed,idle:ms<650};}
function toneImage(image,values){if(!Array.isArray(values)||values.length!==5||!values.every(Number.isFinite))return image;const b=document.createElement('canvas');b.width=image.width;b.height=image.height;const g=b.getContext('2d',{willReadFrequently:true});g.drawImage(image,0,0);try{const d=g.getImageData(0,0,b.width,b.height),q=d.data,[br,co,sa,wa,ni]=values;for(let j=0;j<q.length;j+=4){if(!q[j+3])continue;const l=.2126*q[j]+.7152*q[j+1]+.0722*q[j+2];for(let k=0;k<3;k++){let z=((l+(q[j+k]-l)*sa/100-52)*co/100+52)*br/100;z+=wa*(k===0?.8:k===2?-.8:.1);q[j+k]=z*(1-ni/100)+[19,35,68][k]*ni/100;}}g.putImageData(d,0,0);return b;}catch(e){if(e.name!=='SecurityError')throw e;return image;}}
// Fade by leading edge, not wall-clock: start before the left-side exit and hold black.
function departureFade(x,w,start=260,end=90){const u=Math.max(0,Math.min(1,(start-(x-w/2))/(start-end)));return u*u*(3-2*u);}
// Estimate the outer tire radius from the original alpha silhouette beneath each calibrated hub.
function wheelGeometry(width,height,disks,alpha){
 return disks.map(([nx,ny,nr])=>{
  let x=nx*width,y=ny*height,disk=nr*width;
  // A tire has a local low point in the alpha silhouette. Search each axle
  // independently near its nominal hub, including horizontal sprite margins.
  if(alpha){
   const nominalX=x,nominalY=y,span=Math.max(disk*1.8,width*.035),lo=Math.max(0,Math.floor(x-span)),hi=Math.min(width-1,Math.ceil(x+span));
   const floor=xx=>{for(let yy=height-1;yy>=Math.floor(nominalY);yy--)if(alpha[(yy*width+xx)*4+3]>=128)return yy+.5;return -1;};
   let low=-1,points=[];for(let xx=lo;xx<=hi;xx++){const yy=floor(xx);if(yy>low){low=yy;points=[xx];}else if(yy===low&&yy>=0)points.push(xx);}
   if(low>nominalY+disk*.7&&points.length){const middle=(points[0]+points[points.length-1])/2;if(Math.abs(middle-nominalX)<=span)x=middle;}
  }
  let bottom=-1;
  if(alpha){const cx=Math.round(x);for(let yy=Math.min(height-1,Math.ceil(y+disk*3));yy>=Math.ceil(y);yy--){if(alpha[(yy*width+Math.min(width-1,Math.max(0,cx)))*4+3]>=128){bottom=yy+.5;break;}}}
  const tire=bottom>y?Math.max(disk*1.08,Math.min(disk*3,bottom-y)):disk*1.55;
  return {x,y,disk,tire};
 });
}
function rimRadius(radius){return radius*.95;}
function wheelAngle(travel,tireRadius){return -travel/Math.max(1,tireRadius);}
// Use only the central 55% of the calibrated rim radius, then retain the
// approved 95% overlay scale. Never sample or erase the outer tire or arch.
function innerRimRadius(radius){return radius*.55;}
function safeRimGeometry(width,height,disks,alpha){
 const measured=wheelGeometry(width,height,disks,alpha);
 return disks.map(([nx,ny,nr],i)=>{
  const x=nx*width,y=ny*height,disk=nr*width,tire=measured[i].tire;
  let core=innerRimRadius(disk);
  // Keep the calibrated hub, not a center inferred from the fender silhouette.
  // Shrink the sample if its square intersects transparent sprite pixels.
  if(alpha){const opaque=r=>{for(const dx of [-r,0,r])for(const dy of [-r,0,r]){const xx=Math.round(x+dx),yy=Math.round(y+dy);if(xx<0||xx>=width||yy<0||yy>=height||alpha[(yy*width+xx)*4+3]<250)return false;}return true;};while(core>=1&&!opaque(core))core*=.8;if(core<1)core=0;}
  return {x,y,disk,tire,core};
 });
}
// Extend the existing opaque diameter by 20%, with a transparent outer edge.
function featherRadius(core){return core*1.2;}
function featherAlpha(distance,core){if(core<=0)return 0;const t=Math.max(0,Math.min(1,(distance-core)/(featherRadius(core)-core)));return 1-t*t*(3-2*t);}
function featheredRim(car,a){
 if(a.core<=0)return null;
 const outer=featherRadius(a.core),size=Math.max(2,Math.ceil(outer*2)),c=document.createElement('canvas');c.width=c.height=size;
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 g.drawImage(car,a.x-outer,a.y-outer,outer*2,outer*2,0,0,size,size);
 const mask=g.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
 for(let i=0;i<=12;i++){const t=i/12;mask.addColorStop(t,'rgba(0,0,0,'+featherAlpha(t*outer,a.core)+')');}
 g.globalCompositeOperation='destination-in';g.fillStyle=mask;g.fillRect(0,0,size,size);g.globalCompositeOperation='source-over';return c;
}
function rimLayers(car,disks){
 const c=document.createElement('canvas');c.width=car.width;c.height=car.height;
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(car,0,0);
 let alpha;try{alpha=g.getImageData(0,0,c.width,c.height).data;}catch(e){if(e.name!=='SecurityError')throw e;}
 return {geometry:safeRimGeometry(car.width,car.height,disks,alpha).map(a=>({...a,texture:featheredRim(car,a)}))};
}
// Additional cars declare two normalized [hubX, hubY, diskRadius] triples
// in their sprite registry entry as departureWheels. Never guess missing hubs.
function resolveWheels(id,registry=root.CrimeRushSpriteRegistry){
 const entry=registry?.vehicles?.[id]?.departureWheels;
 const valid=Array.isArray(entry)&&entry.length===2&&entry.every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)&&a[0]>0&&a[0]<1&&a[1]>0&&a[1]<1&&a[2]>0&&a[2]<=.1&&a[0]-a[2]>=0&&a[0]+a[2]<=1)&&entry[0][0]<entry[1][0];
 return valid?entry:wheels[id]||[];
}
function drawDepartureBody(ctx,car,left,top,width,height){ctx.drawImage(car,left,top,width,height);}
function canvasCopy(image,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(image,0,0,w,h);return c;}
async function prepareDeparture(bg,car,vehicleId,geometry,cancelled=()=>false){
 const started=performance.now(),background=canvasCopy(bg,864,486),h=Math.max(1,Math.round(geometry?.height||112)),w=Math.max(1,Math.round((geometry?.height||112)*car.width/car.height));
 if(cancelled())return null;
 const layers=rimLayers(car,resolveWheels(vehicleId)),reduced=canvasCopy(car,w,h);
 const scaled=layers.geometry.map(a=>({...a,x:a.x*w/car.width,y:a.y*h/car.height,disk:a.disk*w/car.width,tire:a.tire*w/car.width,core:a.core*w/car.width}));
 const cacheBytes=4*(background.width*background.height+reduced.width*reduced.height+scaled.reduce((n,a)=>n+(a.texture?a.texture.width*a.texture.height:0),0));
 if(cancelled())return null;
 return {bg:background,car:reduced,layers:{geometry:scaled},cacheBytes,aspect:car.width/car.height,prepareMs:Math.round(performance.now()-started)};

}
// Native departure uses the same ground anchor and side-wheel library as Garage.
function nativeDepartureState(travel,pixelsPerSecond,height,elapsed,config,mmScale){
 const s=height/199,perMm=s*mmScale,phase={F:0,R:0};
 for(const [key,axis] of [['F','front'],['R','rear']])phase[key]=-travel/(perMm*config.wheels[axis].tireOuterDiameterMm/2);
 return {phase,speed:Math.max(0,pixelsPerSecond/perMm*.0036),bodyBob:Math.round(Math.sin(elapsed*.035)*.8),scale:s};
}
async function prepareNativeDeparture(bg,rootURL,geometry,cancelled,vehicleId){
 const library=new URL('../crime-rush-library/',rootURL);
 const runtime=await window.CrimeRushVehicleRuntime.open(library,vehicleId);let transferred=false;try{if(cancelled())return null;await runtime.load('side-90');if(cancelled())return null;
 const prepared={bg:canvasCopy(bg,864,486),car:runtime.frame('side-90',{showShadow:false,showFx:false}),nativeRuntime:runtime,nativeConfig:runtime.getConfig(),aspect:600/199,layers:{geometry:[]},cacheBytes:4*(864*486+600*256)};transferred=true;return prepared;}finally{if(!transferred)runtime.dispose();}
}
function departureEngineState(motion,fade=0,tone='classic'){const speed=Math.max(0,Math.min(1,motion.speed/1.82)),profile=tone==='deep-bass'?.55:tone==='bass'?.76:1;return {frequency:(48+85*speed)*profile,gain:(.035+.035*speed)*(1-Math.max(0,Math.min(1,fade)))};}
function mount(area,cfg,root,done){let alive=true,raf=0,nativeRuntime=null;const motor=cfg.departure?cfg.departureAudio:null;const releaseNative=()=>{motor?.stop();const r=nativeRuntime;nativeRuntime=null;r?.dispose();};const canvas=document.createElement('canvas');canvas.width=864;canvas.height=486;if(cfg.departure)canvas.classList.add('cr-departure-scene');canvas.style.cssText=cfg.departure?'position:fixed;inset:0;width:100%;height:100%;object-fit:cover;object-position:center bottom;image-rendering:pixelated;background:#171620':'width:min(100%,1100px);height:auto;image-rendering:pixelated';if(cfg.departure){if(matchMedia('(any-pointer:coarse),(hover:none),(max-width:1024px),(display-mode:standalone)').matches)canvas.style.cssText+=';inset:auto 0 0;width:100%;height:auto;object-fit:fill';else if(innerWidth<innerHeight)canvas.style.objectFit='contain';}const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;const title=document.createElement('h1');title.textContent=cfg.title||'';const text=document.createElement('p');text.textContent=cfg.text||'';area.append(canvas);if(!cfg.departure)area.append(title,text);const load=src=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Ресурс анимации недоступен'));i.src=new URL(src,root).href;});const button=()=>{const b=document.createElement('button');b.textContent='Продолжить';b.onclick=done;area.append(b);};const diagnostics=cfg.departure&&window.CrimeRushSceneCache?window.CrimeRushSceneCache.metrics():null;const debug=cfg.departure&&new URLSearchParams(location.search).get('perf')==='1';const hud=debug?document.createElement('output'):null;if(hud){hud.style.cssText='position:fixed;top:8px;left:8px;z-index:20;background:#000b;color:#fff;padding:6px;font:12px monospace;white-space:pre;pointer-events:none';area.append(hud);}const assets=async()=>{if(cfg.nativeVehicle){const bg=await load(cfg.background);return prepareNativeDeparture(toneImage(bg,cfg.geometry?.bgTone),root,cfg.geometry,()=>!alive,cfg.nativeVehicle);}if(cfg.prepared){const prepared=await cfg.prepared;if(prepared)return prepared;}let [bg,car]=await Promise.all([load(cfg.background),load(cfg.vehicle)]);await Promise.all([bg.decode?.().catch(()=>{}),car.decode?.().catch(()=>{})]);if(cfg.departure&&cfg.geometry){bg=toneImage(bg,cfg.geometry.bgTone);car=toneImage(car,cfg.geometry.carTone);}if(cfg.departure&&window.CrimeRushSceneCache)return prepareDeparture(bg,car,cfg.vehicleId,cfg.geometry,()=>!alive);return {bg,car};};assets().then(prepared=>{if(!prepared)return;if(!alive){prepared.nativeRuntime?.dispose();return;}nativeRuntime=prepared.nativeRuntime??null;const {bg,car}=prepared;let start,blockedAt=null,bodyDraws=0,rimDraws=0,lastHud=-Infinity;const disks=resolveWheels(cfg.vehicleId),particles=[];let emitted=0;const layers=cfg.departure?(prepared.layers||rimLayers(car,disks)):null;const drawCar=(x,y,w,h,angle,pixelsPerSecond=0,elapsed=0)=>{if(prepared.nativeRuntime){const state=nativeDepartureState(angle,pixelsPerSecond,h,elapsed,prepared.nativeConfig,349/2424);prepared.nativeRuntime.draw(ctx,'side-90',Math.round(x),Math.round(y),w,{phase:state.phase,speed:state.speed,bodyBob:state.bodyBob,showShadow:false,showFx:false});bodyDraws++;return;}ctx.save();ctx.translate(Math.round(x),Math.round(y));const left=Math.round(-w/2),top=Math.round(-h),dw=Math.round(w),dh=Math.round(h),sx=dw/car.width,sy=dh/car.height;
 drawDepartureBody(ctx,car,left,top,dw,dh);bodyDraws++;
 // Only the inner hub texture rotates; the original rim border, tire and
 // overlapping fender pixels remain in the intact base sprite.
 for(const a of layers.geometry){if(!a.texture)continue;const dx=left+a.x*sx,dy=top+a.y*sy,r=rimRadius(featherRadius(a.core)*sx);ctx.save();ctx.translate(dx,dy);ctx.rotate(wheelAngle(angle,a.tire*sx));ctx.drawImage(a.texture,-r,-r,r*2,r*2);rimDraws++;ctx.restore();}
 ctx.restore();};function frame(now){if(!alive)return;if(window.CrimeRushOrientation?.blocked()){blockedAt??=now;motor?.silence();raf=requestAnimationFrame(frame);return;}if(blockedAt!==null){if(start!==undefined)start+=now-blockedAt;blockedAt=null;}const drawStarted=performance.now();start??=now;const elapsed=Math.min(cfg.duration,now-start),u=Math.min(1,elapsed/Math.max(1,cfg.duration)),motion=departureMotion(elapsed,cfg.duration),v=cfg.departure?motion.progress:u*u*(3-2*u),mix=k=>cfg.from[k]+(cfg.to[k]-cfg.from[k])*v;ctx.drawImage(bg,0,0,864,486);const g=cfg.departure&&cfg.geometry,h=g?g.height:486*mix('scale'),w=h*(prepared.aspect||car.width/car.height),x=g?g.x+(864*cfg.to.x-g.x)*v:864*mix('x'),y=g?g.y:486*mix('y');if(cfg.departure){const origin=g?g.x:864*cfg.from.x,travel=origin-x;ctx.save();for(const [scale,alpha] of [[1.1,.5],[1,.95]]){ctx.fillStyle='rgba(5,5,7,'+alpha+')';ctx.beginPath();ctx.ellipse(x,g?g.shadowY:y-3,w*.5*scale,(g?g.shadowRy:10)*scale,0,0,Math.PI*2);ctx.fill();}ctx.restore();while(emitted<Math.floor(elapsed/115)){emitted++;const at=emitted*115,px=origin+(864*cfg.to.x-origin)*departureMotion(at,cfg.duration).progress;particles.push({at,x:px+w*.49,y:y-7,seed:emitted});}for(const p of particles){const age=(elapsed-p.at)/1000;if(age<0||age>1.15)continue;const k=1-age/1.15;ctx.globalAlpha=.22*k;ctx.fillStyle=p.seed%2?'#a4a3a1':'#777b7b';const size=3+age*12;ctx.fillRect(Math.round(p.x+age*25),Math.round(p.y-age*13),Math.round(size),Math.round(size*.65));}ctx.globalAlpha=1;while(particles.length&&elapsed-particles[0].at>1150)particles.shift();drawCar(x,y,w,h,travel,motion.speed*(origin-864*cfg.to.x)*1000/Math.max(1,cfg.duration-650),elapsed);const fade=departureFade(x,w,cfg.fadeStart,cfg.fadeEnd);motor?.update(departureEngineState(motion,fade,prepared.nativeConfig?.engineTone));if(fade>0){ctx.save();ctx.globalAlpha=fade;ctx.fillStyle='#000';ctx.fillRect(0,0,864,486);ctx.restore();}}else if(prepared.nativeRuntime)prepared.nativeRuntime.draw(ctx,'side-90',Math.round(x),Math.round(y),w,{showShadow:false,showFx:false});else ctx.drawImage(car,Math.round(x-w/2),Math.round(y-h),Math.round(w),Math.round(h));if(diagnostics){diagnostics.sample(now,performance.now()-drawStarted);const stats={...diagnostics.report(),cacheBytes:prepared.cacheBytes||0,cachedFrames:0,prepareMs:prepared.prepareMs||0,bodyDraws,rimDraws};window.CrimeRushDeparturePerformance=stats;if(hud&&(now-lastHud>=250||u===1)){lastHud=now;hud.textContent='FPS '+stats.fps+' | draw '+stats.avgDrawMs+' ms\\nslow '+stats.slowFrames+' | max '+stats.maxFrameMs+' ms\\ncache '+(stats.cacheBytes/1048576).toFixed(1)+' MB textures | body draws '+stats.bodyDraws;}}if(u<1)raf=requestAnimationFrame(frame);else{releaseNative();if(cfg.confirm)button();else done();}}raf=requestAnimationFrame(frame);}).catch(e=>{releaseNative();if(alive){if(cfg.onError){cfg.onError(e);return;}text.textContent=e.message;area.append(text);button();}});return()=>{alive=false;cancelAnimationFrame(raf);releaseNative();};}
// Minimal authorable clips. Caller owns asset loading, drawing and the existing clock.
function createClip(definition){
 const {id,frames,effect,durationMs,loop=false}=definition||{},validRef=v=>typeof v==='string'&&v.trim().length>0;
 if(!validRef(id)||!Number.isFinite(durationMs)||durationMs<=0||typeof loop!=='boolean')throw Error('Invalid animation clip');
 const sequence=Array.isArray(frames)&&frames.length>0&&frames.every(validRef);
 if(sequence?effect!==undefined:frames!==undefined||!validRef(effect))throw Error('Clip requires frames or an effect ID');
 const refs=sequence?frames.slice():null;let elapsed=0,playing=false,finished=false;
 function sample(){const progress=elapsed/durationMs,index=refs?Math.min(refs.length-1,Math.floor(progress*refs.length)):null;return {id,elapsedMs:elapsed,progress,frame:refs?refs[index]:null,effect:refs?null:effect,playing,finished};}
 function play(){if(finished){elapsed=0;finished=false;}playing=true;return sample();}
 function pause(){playing=false;return sample();}
 function stop(){elapsed=0;playing=false;finished=false;return sample();}
 function advance(dtMs){if(!Number.isFinite(dtMs)||dtMs<0)throw Error('Invalid clip delta');if(playing){if(loop)elapsed=(elapsed+dtMs%durationMs)%durationMs;else{elapsed=Math.min(durationMs,elapsed+dtMs);if(elapsed===durationMs){playing=false;finished=true;}}}return sample();}
 return Object.freeze({sample,play,pause,stop,advance});
}
const api={createClip,mount,departureEngineState,nativeDepartureState,prepareDeparture,departureMotion,departureFade,wheelGeometry,wheelAngle,rimRadius,innerRimRadius,safeRimGeometry,featherRadius,featherAlpha,featheredRim,resolveWheels,drawDepartureBody,rimLayers,wheels};if(typeof module!=='undefined')module.exports=api;else root.CrimeRushAnimation=api;
})(typeof window!=='undefined'?window:globalThis);