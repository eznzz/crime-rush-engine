/* Canvas2D textured surface prototype. UVs survive near clipping. No live activation. */
(function(root){'use strict';
const R=typeof module==='object'&&module.exports?require('./projection-standard.js'):root.CrimeRushRoadsideProjection;
// Outward visible winding has positive screen area; UV winding must match to avoid mirrored text.
const uv=Object.freeze([[1,1],[0,1],[0,0],[1,0]].map(Object.freeze));
function interpolate(a,b,t){return a.map((v,i)=>v+(b[i]-v)*t);}
function mesh(face,frame,segments=12){
 if(!Number.isInteger(segments)||segments<1||segments>64)throw Error('Invalid subdivisions');
 const p=face.points.map((v,i)=>[...v,...uv[i]]),out=[];
 // Subdivide both axes: approximates perspective and road curvature without a global affine warp.
 const at=(u,v)=>interpolate(interpolate(p[0],p[1],u),interpolate(p[3],p[2],u),v);
 for(let i=0;i<segments;i++)for(let j=0;j<segments;j++){
  const a=i/segments,b=(i+1)/segments,c=j/segments,d=(j+1)/segments;
  const polygon=R.clipNear([at(a,c),at(b,c),at(b,d),at(a,d)],frame.distance,frame.nearDepth??R.units.nearDepth);
  const pts=polygon.map(v=>({...R.point(v,frame),u:v[3],v:v[4]}));
  for(let k=1;k+1<pts.length;k++)out.push([pts[0],pts[k],pts[k+1]]);
 }
 return out;
}
function affine(triangle,width,height){
 const [a,b,c]=triangle,sx=a.u*width,sy=a.v*height,ux=(b.u-a.u)*width,uy=(b.v-a.v)*height,vx=(c.u-a.u)*width,vy=(c.v-a.v)*height,det=ux*vy-uy*vx;
 if(Math.abs(det)<1e-8)return null;
 const dx=b.x-a.x,dy=b.y-a.y,ex=c.x-a.x,ey=c.y-a.y;
 const m=[(dx*vy-ex*uy)/det,(dy*vy-ey*uy)/det,(ex*ux-dx*vx)/det,(ey*ux-dy*vx)/det];
 return [...m,a.x-m[0]*sx-m[2]*sy,a.y-m[1]*sx-m[3]*sy];
}
// Expand only the raster clip, leaving the affine mapping intact. Face boundaries remain clipped by the caller when applicable.
function drawTriangle(ctx,image,triangle,bleed=0){
 const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;if(!(w>0&&h>0))return false;
 const m=affine(triangle,w,h);if(!m||!m.every(Number.isFinite))return false;
 ctx.save();try{ctx.beginPath();const cx=triangle.reduce((s,v)=>s+v.x,0)/3,cy=triangle.reduce((s,v)=>s+v.y,0)/3;triangle.forEach((v,i)=>{const d=Math.hypot(v.x-cx,v.y-cy)||1,x=v.x+(v.x-cx)*bleed/d,y=v.y+(v.y-cy)*bleed/d;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.closePath();ctx.clip();ctx.transform(...m);ctx.imageSmoothingEnabled=false;ctx.drawImage(image,0,0,w,h);}finally{ctx.restore();}return true;
}
const canopyRoles=Object.freeze({roof:'roof',underside:'ceiling',road:'fascia-long',outer:'fascia-long',near:'fascia-short',far:'fascia-short'});
const api=Object.freeze({mesh,affine,drawTriangle,canopyRoles});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushRoadsideTextureProjection=api;
})(globalThis);
