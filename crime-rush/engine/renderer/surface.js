/* Canvas drawing primitives with explicit canvas and image store ownership. */
(function(root){'use strict';
function create(canvas,images={}){
 const ctx=canvas?.getContext('2d');if(!ctx)throw Error('Canvas 2D unavailable');ctx.imageSmoothingEnabled=false;
 function poly(color,...points){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fill();}
 function rect(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
 function img(n,x,y,w,h){if(images[n]?.complete&&images[n].naturalWidth)ctx.drawImage(images[n],Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
 function sprite(n,x,y,s,stretch=1){const a=images[n];if(!a?.naturalWidth)return;const w=a.width*s,h=a.height*s*stretch;img(n,x-w/2,y-h,w,h);}
 return Object.freeze({context:ctx,poly,rect,img,sprite});
}
const api=Object.freeze({create});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushSurface=api;
})(globalThis);
