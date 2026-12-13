/* Core architecture review only; missing textures use explicit neutral surfaces. */
(function(root){'use strict';
const R=typeof module==='object'&&module.exports?require('./projection-standard.js'):root.CrimeRushRoadsideProjection,T=typeof module==='object'&&module.exports?require('./texture-projection.js'):root.CrimeRushRoadsideTextureProjection;
const assetPacks=Object.freeze({active:'hd-v3-candidate',compatibility:'hd-v2'});
const isActivePack=pack=>pack===assetPacks.active;
const activeTexturePath=id=>'../assets/'+id+'.webp';
const base=typeof document!=='undefined'&&document.currentScript?new URL('hd-v2/',document.currentScript.src):null,images=new Map();
// Candidate-only UV mapping: geometry is unchanged. Longitudinal faces road/outer are functional pump sides; near/far are decorative ends.
function activeFileFor(b,f,L){let id=null;if(b.id==='canopy'){id=({road:'canopy-fascia-long',outer:'canopy-fascia-long',near:'canopy-'+(L.configuration.shopType==='big'?'big':'small')+'-fascia-short',far:'canopy-'+(L.configuration.shopType==='big'?'big':'small')+'-fascia-short',roof:'canopy-roof-tile',underside:'canopy-ceiling-tile'})[f];}else if(b.id==='pylon'){id=f==='near'||f==='far'?'price-pylon':null;}else if(b.id.startsWith('pump')){id=({road:'fuel-pump-left',outer:'fuel-pump-right',near:'fuel-pump-front',far:'fuel-pump-back'})[f];}else if(b.id.startsWith('support')){id=({road:'support-side',outer:'support-side',near:'support-front',far:'support-back'})[f];}else if(b.id.startsWith('shop-')||b.id==='garage'){const prefix=b.id==='garage'?'garage':'shop';id=({road:b.id+'-front',outer:prefix+'-back',near:prefix+'-side',far:prefix+'-side',roof:'canopy-roof-tile'})[f];}return id?activeTexturePath(id):null;}
function candidateFileFor(b,f,L){return activeFileFor(b,f,L);}
function fileFor(b,f){if(b.id==='canopy')return 'canopy-'+T.canopyRoles[f]+'.webp';if(b.id.startsWith('shop-')||b.id==='garage'){const prefix=b.id;return f==='road'?prefix+'-front.webp':f==='near'?prefix+'-right.webp':null;}return null;}
function texture(file){if(!file||!base)return null;if(!images.has(file)){const im=new Image();im.src=new URL(file,base).href;images.set(file,im);}const im=images.get(file);return im.complete&&im.naturalWidth?im:null;}
// Replace the baked #2 badge on the two functional faces with a per-pump badge, cached once per face/number. Original asset bytes remain untouched.
const numberedCache=new Map();
function pumpNumber(b,L){return L.station?.pumps.find(p=>p.id===b.id)?.number??null;}
function numberedTexture(im,face,number){if(!im||!number||number<1||number>4||!['road','outer'].includes(face)||typeof document==='undefined')return im;const key=face+':'+number;if(numberedCache.has(key))return numberedCache.get(key);const badge=texture(activeTexturePath('number-'+number));if(!badge)return im;const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(im,0,0);const x=Math.round(cv.width*.66),y=Math.round(cv.height*.01),w=Math.round(cv.width*.32),h=Math.round(cv.height*.145);c.fillStyle='#B43B37';c.fillRect(x,y,w,h);c.drawImage(badge,x,y,w,h);numberedCache.set(key,cv);return cv;}
function shade(b,f){if(b.id==='pylon')return '#41464a';const top=f==='roof',side=f==='near'||f==='outer';if(b.id==='canopy')return top?'#777773':f==='underside'?'#b8ad99':side?'#96362f':'#bd4439';if(b.id.startsWith('pump'))return side?'#a55b4b':'#d7c3a2';if(b.id.startsWith('support'))return side?'#9c9284':'#c9bda9';return top?'#817d77':side?'#b1a99c':'#d4c8b7';}
// R.faces outward winding projects to positive signed area on visible faces.
// Screen y increases downward.
function visible(face,tri){const [a,b,c]=tri,area=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);return area>1e-7;}
function groundPolygon(c,frame,points,color,followRoad=false){const subdivided=followRoad?points.flatMap((p,i)=>{const q=points[(i+1)%points.length],n=Math.max(1,Math.ceil(Math.abs(q[0]-p[0])/8));return Array.from({length:n},(_,j)=>p.map((v,k)=>v+(q[k]-v)*j/n));}):points;const pts=R.clipNear(subdivided,frame.distance,frame.nearDepth??R.units.nearDepth);if(pts.length<3)return;const projected=pts.map(p=>R.point(p,frame));c.fillStyle=color;c.beginPath();projected.forEach((v,i)=>i?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y));c.closePath();c.fill();}
function footprint(w,o,l,r,h=0){return [[w-l,o-r,h],[w+l,o-r,h],[w+l,o+r,h],[w-l,o+r,h]];}
// Broad world-space paint: four open corners, centered stencil; no lane markings.
const paint='#deded6';
function zoneMarkings(z){const out=[],a=z.world-z.halfLength,b=z.world+z.halfLength,l=z.offset-z.halfWidth,r=z.offset+z.halfWidth,t=.023,d=4,armL=20,armW=.09;
 const rect=(role,a,b,l,r)=>out.push({role,points:[[a,l,0],[b,l,0],[b,r,0],[a,r,0]]});
 for(const w of [a,b-armL])for(const x of [l,r-t])rect('corner',w,w+armL,x,x+t);
 for(const w of [a,b-d])for(const x of [l,r-armW])rect('corner',w,w+d,x,x+armW);
 // Stencils have centered bounding boxes; positive world is forward.
 const glyph=pts=>out.push({role:'icon',points:pts.map(([x,y])=>[z.world-y*z.halfLength*.62*.4,z.offset+x*z.halfWidth*.65*.4,0])});
 const gr=(l,t,r,b)=>glyph([[l,t],[r,t],[r,b],[l,b]]);
 if(z.actions.includes('refuel')){gr(-1,-1,.38,-.82);gr(-1,-.82,-.77,.82);gr(.16,-.82,.38,.82);gr(-.77,.82,.16,1);gr(-.66,-.62,.05,-.27);gr(.38,-.42,.61,-.23);gr(.49,-.23,.69,.58);gr(.49,.58,1,.76);gr(.80,-.57,1,.58);glyph([[.58,-.8],[.72,-1],[1,-.62],[.80,-.44]]);}
 else if(z.actions.includes('repair')){glyph([[-1,.72],[-.8,1],[-.57,.96],[.32,.08],[.63,.19],[.94,-.02],[1,-.62],[.64,-.33],[.4,-.54],[.66,-1],[.08,-.83],[-.13,-.52],[-.01,-.21]]);}
 else{gr(-.8,-.4,.8,-.2);glyph([[-.8,-.4],[-.63,-1],[-.42,-.9],[-.30,-.4]]);glyph([[.8,-.4],[.63,-1],[.42,-.9],[.30,-.4]]);gr(-.75,-.2,-.55,.8);gr(.55,-.2,.75,.8);gr(-.55,.6,.55,.8);gr(-.34,.0,-.17,.54);gr(.17,.0,.34,.54);}
 return out;}
function drawFlat(c,tri,color){c.fillStyle=color;c.beginPath();tri.forEach((v,i)=>i?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y));c.closePath();c.fill();}
function solidFaces(b,frame){return R.faces(b).flatMap(face=>{const p=R.clipNear(face.points,frame.distance,frame.nearDepth??R.units.nearDepth).map(v=>R.point(v,frame));if(p.length<3)return [];const area=p.reduce((s,v,i)=>{const n=p[(i+1)%p.length];return s+v.x*n.y-v.y*n.x;},0);return area>1e-7?[{p,color:face.color,depth:p.reduce((s,v)=>s+v.z,0)/p.length}]:[];}).sort((a,b)=>b.depth-a.depth);}
function drawIsland(c,b,frame){for(const f of solidFaces(b,frame))drawFlat(c,f.p,f.color);}
function drawGroundDetails(c,L,frame){c.save();try{const roof=L.station;if(roof){for(let i=0;i<5;i++){const t=1-i/4;groundPolygon(c,frame,footprint(roof.world,roof.offset,roof.length/2+18*t,roof.width/2+.06*t),'rgba(22,27,32,.031)');}}
 const contact=(b,h=0)=>{for(let i=0;i<3;i++){const t=1-i/2;groundPolygon(c,frame,footprint(b.world,b.offset,b.length/2+5*t,b.width/2+.018*t,h),'rgba(20,25,30,.065)');}};
 for(const b of [...(roof?(roof.islands.length?roof.islands:[...roof.pumps,...roof.supports]):[]),...[L.buildings.shop,L.buildings.garage].filter(Boolean)])contact(b);
 if(roof?.islands.length){for(const b of R.plan(L).objects.filter(b=>b.id.startsWith('island-')))drawIsland(c,b,frame);for(const b of [...roof.pumps,...roof.supports,...roof.bollards])contact(b,roof.foundationHeight+.01);}
 for(const b of L.decor?.parcels??[]){groundPolygon(c,frame,footprint(b.world,b.offset,b.halfLength+1,b.halfWidth+.008),'rgba(20,25,30,.16)');groundPolygon(c,frame,footprint(b.world,b.offset,b.halfLength,b.halfWidth),'#b2b1a6');groundPolygon(c,frame,footprint(b.world,b.offset,b.halfLength-1,b.halfWidth-.012),b.key.includes('cabinet')?'#858984':'#6d7950');}
 for(const z of L.markingZones??L.zones){for(const m of zoneMarkings(z))groundPolygon(c,frame,m.points,paint);for(const w of [z.world-z.halfLength+8,z.world+z.halfLength-12])groundPolygon(c,frame,footprint(w,z.offset,2,.055),'#e79a39'); // small worn chips, confined to corner paint
 for(const s of [-1,1]){const w=z.world+s*(z.halfLength-12),o=z.offset+s*(z.halfWidth-.012);groundPolygon(c,frame,footprint(w,o,.8,.006),'rgba(74,79,82,.24)');}}
 // Each bay is painted from its actual footprint; never bridge gaps between separate rows.
 if(L.foodZone){const b=L.foodZone;groundPolygon(c,frame,footprint(b.world,b.offset,b.halfLength,b.halfWidth),'#b2ada0');groundPolygon(c,frame,footprint(b.world,b.offset,b.halfLength-3,b.halfWidth-.025),'#8f8b80');}

 if(L.safetyMarking){const b=L.safetyMarking,a=b.world-b.halfLength,z=b.world+b.halfLength,left=b.offset-b.halfWidth,right=b.offset+b.halfWidth,t=.023,bevel=Math.min(24,b.length*.12),tip=left+.09,edge=w=>right-(right-tip)*Math.max(0,1-Math.min(w-a,z-w)/bevel),p=(w,o)=>[w,o,.04];const outline=[[a,left],[a,tip],[a+bevel,right],[z-bevel,right],[z,tip],[z,left]];for(let i=0;i<outline.length;i++){const [u,o]=outline[i],[v,r]=outline[(i+1)%outline.length];if(u===v){const n=u===a?u+2.8:u-2.8;groundPolygon(c,frame,[p(u,o),p(u,r),p(n,r),p(n,o)],paint);}else{const inward=i===5?1:-1;groundPolygon(c,frame,[p(u,o),p(v,r),p(v,r+inward*t),p(u,o+inward*t)],paint,true);}}for(let w=a+bevel+5;w+25<z-bevel;w+=26)groundPolygon(c,frame,[p(w,left+t),p(w+5,left+t),p(w+25,edge(w+25)-t),p(w+20,edge(w+20)-t)],paint,true);}
 for(const b of L.gardens??[]){drawIsland(c,{...b,id:'foundation-'+b.id,bottom:0},frame);groundPolygon(c,frame,footprint(b.world,b.offset,b.halfLength-4,b.halfWidth-.035,b.height+.05),'#687b45');}
}finally{c.restore();}}
function queueCore(c,queue,L,frame,W){const plan=R.plan(L),near=frame.nearDepth??R.units.nearDepth;for(const b of plan.objects){if(b.id==='pylon'&&(!L.release||!isActivePack(frame.assetPack))||frame.groundDetails&&(b.id.startsWith('island-')||b.id.startsWith('foundation-garden-')))continue;if(b.world+b.length/2<frame.distance+near||b.world-b.length/2>2600+frame.distance)continue;
 if(/^(island-|foundation-|bollard-)/.test(b.id)){for(const f of solidFaces(b,frame))queue(f.depth,()=>drawFlat(c,f.p,f.color),2);continue;}
 // Pump uses the same face projection as every other core object.
 // Geometry-only fallback stays visible if candidate WebP is not uploaded.
 for(const face of R.faces(b)){if(face.id==='underside'&&b.bottom===0)continue;const ts=T.mesh(face,frame,b.id.startsWith('bollard-')?1:4).filter(t=>visible(face.id,t)&&(frame.nativeViewport||!(t.every(v=>v.x<0)||t.every(v=>v.x>W))));if(!ts.length)continue;const file=isActivePack(frame.assetPack)?activeFileFor(b,face.id,L):fileFor(b,face.id),raw=texture(file),im=isActivePack(frame.assetPack)&&b.id.startsWith('pump')?numberedTexture(raw,face.id,pumpNumber(b,L)):raw,color=face.color??shade(b,face.id);
 for(const tri of ts){const depth=tri.reduce((n,v)=>n+v.z,0)/3;queue(depth,()=>{c.save();try{if(im){T.drawTriangle(c,im,tri,frame.nativeViewport?.65:0);if(isActivePack(frame.assetPack)&&b.id==='canopy'&&face.id==='underside'){c.fillStyle='rgba(20,25,30,.10)';c.beginPath();tri.forEach((v,i)=>i?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y));c.closePath();c.fill();}}else{c.fillStyle=color;c.beginPath();tri.forEach((v,i)=>i?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y));c.closePath();c.fill();}}finally{c.restore();}},2);}
 }
}}
const api=Object.freeze({assetPacks,isActivePack,queueCore,drawGroundDetails,zoneMarkings,pumpNumber,fileFor,candidateFileFor,activeFileFor,visible,status:()=>Object.fromEntries([...images].map(([k,v])=>[k,v.complete?(v.naturalWidth?'loaded':'missing'):'loading']))});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushRoadsideCore=api;
})(globalThis);
