/* Shared source-coordinate calibration tools. No vehicle-specific state. */
(function(root){
'use strict';
function viewport(width,height){
 let zoom=1,x=0,y=0;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function constrain(){x=clamp(x,width*(1-zoom),0);y=clamp(y,height*(1-zoom),0);}
 return {get zoom(){return zoom;}, reset(){zoom=1;x=y=0;},
  pan(dx,dy){x+=dx;y+=dy;constrain();},
  scale(next,at=[width/2,height/2]){next=clamp(next,1,8);x=at[0]-(at[0]-x)*next/zoom;y=at[1]-(at[1]-y)*next/zoom;zoom=next;constrain();},
  apply(ctx){ctx.translate(x,y);ctx.scale(zoom,zoom);},
  canvasPoint(canvas,event){const r=canvas.getBoundingClientRect();return [(event.clientX-r.left)*width/r.width,(event.clientY-r.top)*height/r.height];},
  source(p){return [clamp(Math.round((p[0]-x)/zoom),0,width-1),clamp(Math.round((p[1]-y)/zoom),0,height-1)];},
  nearest(points,p,radius=9){let best=-1,d=radius/zoom;points.forEach((q,i)=>{const n=Math.hypot(q[0]-p[0],q[1]-p[1]);if(n<d){best=i;d=n;}});return best;}
 };
}
root.CrimeRushVisualCalibration=Object.freeze({viewport});
})(globalThis);
