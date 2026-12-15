/* Common rendering facade. Geometry and resource ownership stay with the adapter. */
(function(root){'use strict';
function assertSize(value){if(!Number.isFinite(value)||value<=0)throw Error('Invalid vehicle size');}
function geometry(image,width,height,anchorX,anchorY,referenceHeight,visibleWidth,pixelSnap=false){
 return Object.freeze({image,width,height,anchorX,anchorY,referenceHeight,visibleWidth,pixelSnap});
}
function measure(f,height){assertSize(height);const s=height/f.referenceHeight;return {scale:s,width:f.width*s,height:f.height*s,visibleWidth:f.visibleWidth*s};}
function drawCaptured(ctx,f,x,y,height,opts={}){
 const g=measure(f,height),s=g.scale;
 if(f.pixelSnap&&!opts.mirror){ctx.drawImage(f.image,Math.round(x-f.anchorX*s),Math.round(y-f.anchorY*s),Math.round(g.width),Math.round(g.height));return;}
 ctx.save();try{ctx.imageSmoothingEnabled=false;ctx.translate(x,y);if(opts.mirror)ctx.scale(-1,1);ctx.drawImage(f.image,-f.anchorX*s,-f.anchorY*s,g.width,g.height);}finally{ctx.restore();}
}

async function open(library,id){
 const d=root.CrimeRushVehicleRegistry.resolveRenderable(id);
 if(!d)throw Error('Unknown vehicle: '+id);
 let disposed=false;
 const check=view=>{if(disposed)throw Error('Vehicle runtime disposed: '+d.id);if(!d.views.includes(view))throw Error('Unknown view: '+view);};
 if(d.renderer==='legacy'){
  const pending=new Map(),images=new Map(),scope=root.CrimeRushAssets.shared.scope();
  async function load(view){check(view);if(!pending.has(view)){const p=scope.image(new URL(d.bodyPaths[view],library)).then(image=>{check(view);images.set(view,image);});pending.set(view,p);p.catch(()=>pending.delete(view));}return pending.get(view);}
  function frame(view){check(view);const image=images.get(view);if(!image)throw Error('Vehicle view not loaded: '+view);return image;}
  function capture(view){const image=frame(view),w=image.naturalWidth,h=image.naturalHeight;return geometry(image,w,h,w/2,h,h,w,true);}
  function draw(ctx,view,x,y,width,opts={}){assertSize(width);const f=capture(view);drawCaptured(ctx,f,x,y,width*f.referenceHeight/f.width,opts);}
  function dispose(){disposed=true;pending.clear();images.clear();scope.dispose();}
  return Object.freeze({definition:d,load,preload:()=>Promise.all(d.views.map(load)),frame,capture,draw,dispose});
 }
 if(d.renderer!=='t1-r13')throw Error('Unsupported renderer: '+d.renderer);
 const instance=root.CrimeRushVehicleRenderer.createInstance(),directory=new URL('./',library);
 try{if(!await instance.prepare(d.id,directory.href,{libraryURL:directory}))throw Error('Vehicle loading cancelled: '+id);}catch(e){instance.dispose();throw e;}
 function load(view){try{check(view);return Promise.resolve();}catch(e){return Promise.reject(e);}}
 function frame(view,opts={}){check(view);return instance.renderView(view,{rotation:opts.phase??0,kmh:opts.speed??0,bob:opts.bodyBob??0,brake:!!opts.brake,debug:!!opts.debug,mirror:!!opts.mirror,atmosphere:opts.atmosphere??null,beaconEnabled:!!opts.beaconEnabled,beaconTime:opts.beaconTime??0,wheelScale:opts.wheelScale??null});}
 function capture(view,opts={}){
  const source=frame(view,opts),{width,height,anchorX,anchorY}=d.canvas,image=document.createElement('canvas');image.width=width;image.height=height;
  const g=image.getContext('2d');g.drawImage(source,0,0);const pixels=g.getImageData(0,0,width,height).data;let left=width,right=-1;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(pixels[(y*width+x)*4+3]>=128){left=Math.min(left,x);right=Math.max(right,x);}
  if(right<0)throw Error('Empty vehicle frame: '+view);
  return geometry(image,width,height,anchorX,anchorY,d.referenceHeight,right-left+1);
 }
 // Keep the existing dynamic draw path allocation-free.
 let fogCanvas=null;
 function draw(ctx,view,x,y,width,opts={}){assertSize(width);const s=width/d.canvas.width;let image=frame(view,{...opts,wheelScale:s});if(opts.fogAmount>0){fogCanvas??=document.createElement('canvas');if(fogCanvas.width!==d.canvas.width||fogCanvas.height!==d.canvas.height){fogCanvas.width=d.canvas.width;fogCanvas.height=d.canvas.height;}const g=fogCanvas.getContext('2d');g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,fogCanvas.width,fogCanvas.height);g.drawImage(image,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=Math.max(0,Math.min(1,opts.fogAmount));g.fillStyle=opts.fogColor||'#fafbfb';g.fillRect(0,0,fogCanvas.width,fogCanvas.height);g.globalAlpha=1;g.globalCompositeOperation='source-over';image=fogCanvas;}ctx.save();try{ctx.imageSmoothingEnabled=false;ctx.translate(x,y);if(opts.mirror)ctx.scale(-1,1);ctx.drawImage(image,-d.canvas.anchorX*s,-d.canvas.anchorY*s,d.canvas.width*s,d.canvas.height*s);}finally{ctx.restore();}}
 let motion=null;
 function createMotion(initial){if(disposed||motion)throw Error('Vehicle motion unavailable');const driver=instance.createMotion(initial);motion=Object.freeze({step(dt,input,road){const value=driver.step(dt,input,road);instance.tick(dt,value.state.speedKmh);instance.stepLighting(dt);return value;},snapshot:driver.snapshot,diagnostics:driver.diagnostics});return motion;}
 function drawMotion(ctx,x,y,height){if(disposed)throw Error('Vehicle runtime disposed');assertSize(height);const value=instance.vehicleSnapshot().state,view=instance.frame(value.yawDeg),s=height/d.referenceHeight,image=instance.renderMotionView(view.nativeId,value.braking,view.mirror,s);ctx.save();try{ctx.imageSmoothingEnabled=false;ctx.translate(x,y);if(view.mirror)ctx.scale(-1,1);ctx.filter='brightness(.88) saturate(.72)';ctx.drawImage(image,-d.canvas.anchorX*s,-d.canvas.anchorY*s,d.canvas.width*s,d.canvas.height*s);}finally{ctx.restore();}}
 function dispose(){if(!disposed){disposed=true;instance.dispose();}}
 function live(fn){return (...args)=>{if(disposed)throw Error('Vehicle runtime disposed: '+d.id);return fn(...args);};}
 return Object.freeze({definition:d,load,preload:()=>Promise.all(d.views.map(load)),frame,capture,draw,dispose,getConfig:live(instance.getConfig),setView:live(instance.setView),setBodyDy:live(instance.setBodyDy),validateView:live(instance.validateView),installConfig:live(instance.installConfig),snapshot:live(instance.vehicleSnapshot),updateState:live(instance.updateVehicleState),applySnapshot:live(instance.applyVehicleSnapshot),configureLighting:live(instance.configureLighting),configureLightEmission:live(instance.configureLightEmission),warmWheels:live(instance.warmWheels),configureRoadBeam:live(instance.configureRoadBeam),roadBeamState:live(instance.roadBeamState),shadow:live(instance.shadow),lightingSnapshot:live(instance.lightingSnapshot),stepLighting:live(instance.stepLighting),createMotion,drawMotion});
}
root.CrimeRushVehicleRuntime=Object.freeze({open,measure,drawCaptured});
})(globalThis);
