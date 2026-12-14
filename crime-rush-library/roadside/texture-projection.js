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
// Offset each edge by a screen pixel, rather than moving vertices radially.
 // Only the clip expands: UV mapping, depth and source image remain unchanged.
function expandedTriangle(tri,bleed){const area=(tri[1].x-tri[0].x)*(tri[2].y-tri[0].y)-(tri[1].y-tri[0].y)*(tri[2].x-tri[0].x);if(Math.abs(area)<1e-8)return tri;const sign=Math.sign(area),edges=tri.map((a,i)=>{const b=tri[(i+1)%3],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;return {x:sign*dy/len,y:-sign*dx/len};});return tri.map((v,i)=>{const a=edges[(i+2)%3],b=edges[i],den=1+a.x*b.x+a.y*b.y;if(den<1e-6)return v;const dx=(a.x+b.x)*bleed/den,dy=(a.y+b.y)*bleed/den,scale=Math.min(1,4*bleed/(Math.hypot(dx,dy)||1));return {x:v.x+dx*scale,y:v.y+dy*scale};});}
function drawTriangle(ctx,image,triangle,bleed=0){
 const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;if(!(w>0&&h>0))return false;
 const m=affine(triangle,w,h);if(!m||!m.every(Number.isFinite))return false;
 ctx.save();try{ctx.beginPath();const outline=bleed>0?expandedTriangle(triangle,bleed):triangle;outline.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();ctx.clip();ctx.transform(...m);ctx.imageSmoothingEnabled=false;ctx.drawImage(image,0,0,w,h);}finally{ctx.restore();}return true;
}
const canopyRoles=Object.freeze({roof:'roof',underside:'ceiling',road:'fascia-long',outer:'fascia-long',near:'fascia-short',far:'fascia-short'});
const api=Object.freeze({mesh,affine,expandedTriangle,drawTriangle,canopyRoles});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushRoadsideTextureProjection=api;
})(globalThis);
