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
  canvasPoint(canvas,event){const r=canvas.getBoundingClientRect(),style=getComputedStyle(canvas),left=parseFloat(style.borderLeftWidth)||0,top=parseFloat(style.borderTopWidth)||0,cw=canvas.clientWidth||r.width,ch=canvas.clientHeight||r.height,contain=style.objectFit==='contain',sx=contain?Math.min(cw/width,ch/height):cw/width,sy=contain?sx:ch/height,ox=(cw-width*sx)/2,oy=(ch-height*sy)/2;return [(event.clientX-r.left-left-ox)/sx,(event.clientY-r.top-top-oy)/sy];},
  unproject(p){return [(p[0]-x)/zoom,(p[1]-y)/zoom];},
  source(p){return this.unproject(p).map((v,i)=>clamp(Math.round(v),0,(i?height:width)-1));},
  nearest(points,p,radius=9){let best=-1,d=radius/zoom;points.forEach((q,i)=>{const n=Math.hypot(q[0]-p[0],q[1]-p[1]);if(n<d){best=i;d=n;}});return best;}
 };
}
function transform(pose={},mirror=false,width=600){
 const {ground=0,dy=0,angleDeg=0,pivotX=0,pivotY=0}=pose,a=angleDeg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 const matrix=[c,s,-s,c,pivotX-c*pivotX+s*pivotY,pivotY-s*pivotX-c*pivotY+ground+dy];
 if(mirror){matrix[0]*=-1;matrix[2]*=-1;matrix[4]=width-matrix[4];}
 const [m,n,o,p,x,y]=matrix,det=m*p-n*o;
 return {apply(ctx){ctx.transform(...matrix);},forward(q){return [m*q[0]+o*q[1]+x,n*q[0]+p*q[1]+y];},inverse(q){const a=q[0]-x,b=q[1]-y;return [(p*a-o*b)/det,(-n*a+m*b)/det];}};
}
root.CrimeRushVisualCalibration=Object.freeze({viewport,transform});
})(globalThis);
