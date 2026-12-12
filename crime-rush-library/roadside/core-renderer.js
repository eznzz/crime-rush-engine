/* Core architecture review only; missing textures use explicit neutral surfaces. */
(function(root){'use strict';
const R=typeof module==='object'&&module.exports?require('./projection-standard.js'):root.CrimeRushRoadsideProjection,T=typeof module==='object'&&module.exports?require('./texture-projection.js'):root.CrimeRushRoadsideTextureProjection;
const base=typeof document!=='undefined'&&document.currentScript?new URL('hd-v2/',document.currentScript.src):null,images=new Map();
function fileFor(b,f){if(b.id==='canopy')return 'canopy-'+T.canopyRoles[f]+'.webp';if(b.id.startsWith('shop-')||b.id==='garage'){const prefix=b.id;return f==='road'?prefix+'-front.webp':f==='near'?prefix+'-right.webp':null;}return null;}
function texture(file){if(!file||!base)return null;if(!images.has(file)){const im=new Image();im.src=new URL(file,base).href;images.set(file,im);}const im=images.get(file);return im.complete&&im.naturalWidth?im:null;}
const surfaceColors={road:'#447b5b',near:'#a66e35',far:'#7255a5',outer:'#a84c50',roof:'#397f9d',underside:'#656c78'},surfaceCache=new Map();
function surfaceTexture(face){if(typeof document==='undefined')return null;if(surfaceCache.has(face))return surfaceCache.get(face);const cv=document.createElement('canvas');cv.width=512;cv.height=256;const ctx=cv.getContext('2d');ctx.fillStyle=surfaceColors[face];ctx.fillRect(0,0,512,256);ctx.strokeStyle='#ffffff88';ctx.lineWidth=2;for(let x=0;x<=512;x+=64){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,256);ctx.stroke();}for(let y=0;y<=256;y+=64){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(512,y);ctx.stroke();}ctx.fillStyle='#fff';ctx.font='bold 30px monospace';ctx.textAlign='center';ctx.fillText(face.toUpperCase()+' ABC 123',256,112);ctx.fillText('U +  →',256,158);ctx.font='bold 24px monospace';ctx.textAlign='left';ctx.fillText('A',8,28);ctx.fillText('B',478,28);ctx.fillText('D',8,246);ctx.fillText('C',478,246);surfaceCache.set(face,cv);return cv;}
function shade(b,f){const top=f==='roof',side=f==='near'||f==='outer';if(b.id==='canopy')return top?'#777773':f==='underside'?'#b8ad99':side?'#96362f':'#bd4439';if(b.id.startsWith('pump'))return side?'#a55b4b':'#d7c3a2';if(b.id.startsWith('support'))return side?'#9c9284':'#c9bda9';return top?'#817d77':side?'#b1a99c':'#d4c8b7';}
// R.faces outward winding projects to positive signed area on visible faces.
// Screen y increases downward.
function visible(face,tri){const [a,b,c]=tri,area=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);return area>1e-7;}
function queueCore(c,queue,L,frame,W){const plan=R.plan(L),near=frame.nearDepth??R.units.nearDepth;for(const b of plan.objects){if(b.id==='pylon')continue;if(b.world+b.length/2<frame.distance+near||b.world-b.length/2>2600+frame.distance)continue;
 // Pump uses the same face projection as every other core object.
 // Geometry-only fallback stays visible if candidate WebP is not uploaded.
 for(const face of R.faces(b)){if(face.id==='underside'&&b.bottom===0)continue;const ts=T.mesh(face,frame,4).filter(t=>visible(face.id,t)&&(frame.nativeViewport||!(t.every(v=>v.x<0)||t.every(v=>v.x>W))));if(!ts.length)continue;const file=fileFor(b,face.id),im=frame.surfaceTest?surfaceTexture(face.id):texture(file),color=frame.surfaceTest?surfaceColors[face.id]:shade(b,face.id);
 for(const tri of ts){const depth=tri.reduce((n,v)=>n+v.z,0)/3;queue(depth,()=>{c.save();try{if(im){T.drawTriangle(c,im,tri);}else{c.fillStyle=color;c.beginPath();tri.forEach((v,i)=>i?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y));c.closePath();c.fill();}}finally{c.restore();}},2);}
 }
}}
const api=Object.freeze({queueCore,fileFor,visible,status:()=>Object.fromEntries([...images].map(([k,v])=>[k,v.complete?(v.naturalWidth?'loaded':'missing'):'loading']))});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushRoadsideCore=api;
})(globalThis);
