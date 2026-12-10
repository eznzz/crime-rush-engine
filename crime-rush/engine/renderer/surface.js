/* Canvas drawing primitives with explicit canvas and image store ownership. */
(function(root){'use strict';
function create(canvas,images={}){
 const ctx=canvas?.getContext('2d');if(!ctx)throw Error('Canvas 2D unavailable');ctx.imageSmoothingEnabled=false;
 function poly(color,...points){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fill();}
 function rect(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
 function img(n,x,y,w,h){if(images[n]?.complete&&images[n].naturalWidth)ctx.drawImage(images[n],Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
 function sprite(n,x,y,s,stretch=1){const a=images[n];if(!a?.naturalWidth)return;const w=a.width*s,h=a.height*s*stretch;img(n,x-w/2,y-h,w,h);}
 return Object.freeze({context:ctx,poly,rect,img,sprite,createStateGuard:()=>stateGuard(ctx)});
}
// Protect the owned context from unbalanced nested saves in failing layers.
function stateGuard(ctx){
 const nativeSave=ctx.save,nativeRestore=ctx.restore,save=nativeSave.bind(ctx),restore=nativeRestore.bind(ctx);
 let depth=0,floor=0,repairs=0,active=false;
 function trackedSave(){save();depth++;}
 function trackedRestore(){if(depth<=floor){repairs++;throw Error('Canvas restore crossed render scope');}restore();depth--;}
 function scope(fn){
  const outer=!active;
  if(outer){ctx.save=trackedSave;ctx.restore=trackedRestore;active=true;}
  const parent=floor,start=depth;
  try{trackedSave();floor=depth;return fn();}
  finally{if(depth!==start+1)repairs++;while(depth>start){restore();depth--;}floor=parent;if(outer){active=false;ctx.save=nativeSave;ctx.restore=nativeRestore;}}
 }
 return Object.freeze({scope,stats:()=>({depth,repairs})});
}
const api=Object.freeze({create,stateGuard});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushCanvasSurface=api;
})(globalThis);
