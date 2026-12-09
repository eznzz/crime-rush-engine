// T2.1 provisional geometry. Node.js: node build-master.mjs
// No external dependencies. Geometry is editable here; Blender import via glTF.
import {writeFileSync,mkdirSync} from 'node:fs';
import {deflateSync} from 'node:zlib';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const out=(p,b)=>{const f=resolve(root,p);mkdirSync(dirname(f),{recursive:true});writeFileSync(f,b)};
const materials=[
 ['paint',[.84,.84,.82,1]],['glass',[.26,.42,.48,1]],['chrome',[.58,.62,.65,1]],['rubber',[.045,.045,.05,1]],['grille',[.12,.13,.14,1]],['headlamp',[.75,.85,.9,1]],['rear-red',[.65,.045,.035,1]],['amber',[.95,.38,.025,1]],['interior',[.16,.15,.14,1]]
];
const paintPolygons=[];
const meshes=[],nodes=[],views=[],accessors=[],chunks=[];let offset=0,triangles=0;
const add=(a,target,type,components)=>{const b=Buffer.from(new Float32Array(a).buffer);views.push({buffer:0,byteOffset:offset,byteLength:b.length,target});chunks.push(b);offset+=b.length;const acc={bufferView:views.length-1,componentType:5126,count:a.length/components,type};if(type==='VEC3'&&target===34962){acc.min=[0,1,2].map(i=>Math.min(...a.filter((_,j)=>j%3===i)));acc.max=[0,1,2].map(i=>Math.max(...a.filter((_,j)=>j%3===i)))}accessors.push(acc);return accessors.length-1};
const uv=(x,y,w,h,s,t)=>[(x+w*s)/512,(y+h*t)/512];
const panel=(i,s,t)=>uv(8+(i%4)*126,8+Math.floor(i/4)*126,110,110,s,t);
function mesh(name,mat,faces,parent){
 const p=[],n=[],u=[]; for(const {v,tex} of faces){if(mat===0){if(!tex)throw Error('missing paint UV '+name);paintPolygons.push(tex)}for(const ids of v.length===4?[[0,1,2],[0,2,3]]:[[0,1,2]]){let [a,b,c]=ids.map(i=>v[i]);let q=b.map((x,i)=>x-a[i]),r=c.map((x,i)=>x-a[i]);let cross=[q[1]*r[2]-q[2]*r[1],q[2]*r[0]-q[0]*r[2],q[0]*r[1]-q[1]*r[0]],len=Math.hypot(...cross);if(len<1e-9)continue;for(const i of ids){p.push(...v[i]);n.push(...cross.map(x=>x/len));u.push(...(tex?.[i]??[0,0]))}triangles++}}
 if(!p.length)throw Error(name);const attrs={POSITION:add(p,34962,'VEC3',3),NORMAL:add(n,34962,'VEC3',3),TEXCOORD_0:add(u,34962,'VEC2',2)};
 meshes.push({name,primitives:[{attributes:attrs,material:mat}]});nodes.push({name,mesh:meshes.length-1});const id=nodes.length-1;if(parent!==undefined)(nodes[parent].children??=[]).push(id);return id;
}
const face=(v,i)=>({v,tex:[[0,0],[1,0],[1,1],[0,1]].map(([s,t])=>panel(i,s,t))});
const plain=v=>({v});
function box(name,mat,x0,x1,y0,y1,z0,z1,parent){let a=[x0,y0,z0],b=[x1,y0,z0],c=[x1,y1,z0],d=[x0,y1,z0],e=[x0,y0,z1],f=[x1,y0,z1],g=[x1,y1,z1],h=[x0,y1,z1];return mesh(name,mat,[[a,d,c,b],[e,f,g,h],[a,e,h,d],[b,c,g,f],[d,h,g,c],[a,b,f,e]].map(plain),parent)}
const bodyRoot=nodes.push({name:'body-root',children:[]})-1;
const half=.82, zMin=-2.04,zMax=2.03, hubs=[-1.21,1.21], arch=.31;
const zs=[zMin,zMax,-1.85,-.58,.62,1.83];for(const h of hubs)for(let i=0;i<=12;i++)zs.push(h-arch*Math.cos(i*Math.PI/12));zs.sort((a,b)=>a-b);
const lower=z=>{for(const h of hubs){const d=z-h;if(Math.abs(d)<arch+1e-8)return .24+Math.sqrt(Math.max(0,arch*arch-d*d))}return .24};
for(const side of [-1,1]){
 let faces=[],archFaces=[];const x=side*half, island=side===1?0:1;
 for(let i=0;i<zs.length-1;i++){const a=zs[i],b=zs[i+1];if(b-a<1e-7)continue;const u=z=>(z-zMin)/(zMax-zMin),v=y=>(y-.24)/(.9-.24);let verts=[[x,lower(a),a],[x,lower(b),b],[x,.9,b],[x,.9,a]];let tex=verts.map(p=>panel(island,u(p[2]),v(p[1])));if(side===1){verts.reverse();tex.reverse()}faces.push({v:verts,tex});if(lower((a+b)/2)>.24){let q=[[x,lower(a),a],[x,lower(b),b],[side*.54,lower(b),b],[side*.54,lower(a),a]];archFaces.push(plain(side===1?q:q.reverse()))}}
 mesh(side===1?'paint-left':'paint-right',0,faces,bodyRoot);mesh(side===1?'arch-left':'arch-right',3,archFaces,bodyRoot);
}
mesh('paint-deck',0,[face([[-half,.9,zMax],[half,.9,zMax],[half,.9,zMin],[-half,.9,zMin]],2)],bodyRoot);
mesh('paint-ends',0,[face([[-half,.24,zMax],[half,.24,zMax],[half,.9,zMax],[-half,.9,zMax]],3),face([[half,.24,zMin],[-half,.24,zMin],[-half,.9,zMin],[half,.9,zMin]],4)],bodyRoot);
// Cabin: sloping front and rear glazing, separate roof and pillars.
const A=[[-.76,.9,-1.42],[.76,.9,-1.42],[.76,.9,1.02],[-.76,.9,1.02]],B=[[-.63,1.49,-.91],[.63,1.49,-.91],[.63,1.49,.51],[-.63,1.49,.51]];
mesh('paint-roof',0,[face([B[0],B[3],B[2],B[1]],5)],bodyRoot);
for(const [name,ids] of [['rear-glass',[0,1]],['front-glass',[2,3]],['left-glass',[1,2]],['right-glass',[3,0]]]){
 const [i,j]=ids, q=[A[i],A[j],B[j],B[i]];const lerp=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t);const l=lerp(q[0],q[1],.055),r=lerp(q[0],q[1],.945),tl=lerp(q[3],q[2],.055),tr=lerp(q[3],q[2],.945);const inner=[lerp(l,tl,.08),lerp(r,tr,.08),lerp(r,tr,.92),lerp(l,tl,.92)];
 mesh(name,1,[plain(inner)],bodyRoot);
 const outerUV=[[0,0],[1,0],[1,1],[0,1]], innerUV=[[.055,.08],[.945,.08],[.945,.92],[.055,.92]];
 mesh(name+'-frame',0,outerUV.map((_,k)=>{let l=(k+1)%4;return {v:[q[k],q[l],inner[l],inner[k]],tex:[outerUV[k],outerUV[l],innerUV[l],innerUV[k]].map(([s,t])=>panel(6+i,s,t))}}),bodyRoot);
}
box('interior',8,-.53,.53,.65,.84,-.8,.5,bodyRoot);
box('underbody',4,-.53,.53,.26,.34,-1.85,1.85,bodyRoot);
box('front-grille',4,-.72,.72,.53,.79,2.031,2.065,bodyRoot);
for(let i=0;i<6;i++)box('grille-bar-'+i,2,-.7,.7,.55+i*.038,.562+i*.038,2.066,2.073,bodyRoot);
for(const s of [-1,1]){
 box('front-indicator-'+s,7,s*.57-.09,s*.57+.09,.43,.49,2.04,2.075,bodyRoot);
 box('rear-red-'+s,6,s*.56-.13,s*.56+.06,.57,.7,-2.075,-2.041,bodyRoot);
 box('rear-amber-'+s,7,s*.56+.06,s*.56+.13,.57,.7,-2.075,-2.041,bodyRoot);
 for(const z of [-.62,.46])box('door-handle-'+s+'-'+z,2,s*.824-.012,s*.824+.012,.80,.83,z-.07,z+.07,bodyRoot);
}
for(const z of [-2.065,2.065])box('bumper-'+z,2,-.86,.86,.29,.40,z-.06,z+.06,bodyRoot);
function cylinder(name,mat,axis,center,r,width,parent,segments=16){let rings=[[],[]];for(let j=0;j<2;j++)for(let i=0;i<segments;i++){let p=[...center];p[axis]+=width*(j-.5);p[(axis+1)%3]+=r*Math.cos(i*2*Math.PI/segments);p[(axis+2)%3]+=r*Math.sin(i*2*Math.PI/segments);rings[j].push(p)}let fs=[];for(let i=0;i<segments;i++){let k=(i+1)%segments;fs.push(plain([rings[0][i],rings[0][k],rings[1][k],rings[1][i]]));for(let j=0;j<2;j++){let c=[...center];c[axis]+=width*(j-.5);fs.push(plain(j?[c,rings[j][i],rings[j][k]]:[c,rings[j][k],rings[j][i]]))}}return mesh(name,mat,fs,parent)}
for(const s of [-1,1])cylinder('headlamp-'+s,5,2,[s*.57,.68,2.08],.135,.045,bodyRoot);
const hardpoints={};for(const [id,s,z,r,w] of [['FL',1,1.21,.24,.20],['FR',-1,1.21,.24,.20],['RL',1,-1.21,.2475,.215],['RR',-1,-1.21,.2475,.215]]){
 const x=s*.72, hub=nodes.push({name:id,translation:[x,r,z],children:[]})-1;hardpoints[id]={hub:[x,r,z],contact:[x,0,z],tireOuterDiameterMm:r*2000,tireWidthMm:w*1000};
 cylinder(id+'-tire',3,0,[0,0,0],r,w,hub);cylinder(id+'-rim',2,0,[s*(w/2+.006),0,0],.16,.025,hub);cylinder(id+'-cap',2,0,[s*(w/2+.023),0,0],.095,.018,hub);
}
const roots=[bodyRoot,...nodes.map((n,i)=>['FL','FR','RL','RR'].includes(n.name)?i:-1).filter(i=>i>=0)];
// PNG guide and neutral texture, valid RGBA with PNG CRC.
function crc(buf){let c=0xffffffff;for(const b of buf){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^0xffffffff)>>>0}
function png(kind){let mask=new Uint8Array(512*512);for(const poly of paintPolygons){let x0=Math.max(0,Math.floor(Math.min(...poly.map(p=>p[0]))*512)),x1=Math.min(511,Math.ceil(Math.max(...poly.map(p=>p[0]))*512)),y0=Math.max(0,Math.floor(Math.min(...poly.map(p=>p[1]))*512)),y1=Math.min(511,Math.ceil(Math.max(...poly.map(p=>p[1]))*512));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){let a=(x+.5)/512,b=(y+.5)/512,inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>b)!==(yj>b)&&a<(xj-xi)*(b-yi)/(yj-yi)+xi)inside=!inside}if(inside)mask[y*512+x]=1}}let raw=Buffer.alloc(512*(1+512*4));for(let y=0;y<512;y++)for(let x=0;x<512;x++){let k=y*2049+1+x*4,inside=mask[y*512+x];let edge=inside&&(!mask[y*512+x-1]||!mask[y*512+x+1]||!mask[(y-1)*512+x]||!mask[(y+1)*512+x]);let rgb=kind==='guide'?(edge?[32,48,70]:inside?[224,230,235]:[110,120,130]):kind==='mask'?(inside?[255,255,255]:[0,0,0]):[255,255,255];raw[k]=rgb[0];raw[k+1]=rgb[1];raw[k+2]=rgb[2];raw[k+3]=255}const chunk=(type,data)=>{let t=Buffer.from(type),n=Buffer.alloc(4),c=Buffer.alloc(4);n.writeUInt32BE(data.length);c.writeUInt32BE(crc(Buffer.concat([t,data])));return Buffer.concat([n,t,data,c])};let ih=Buffer.alloc(13);ih.writeUInt32BE(512,0);ih.writeUInt32BE(512,4);ih[8]=8;ih[9]=6;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])}
const base=png('base');out('textures/body-uv.png',png('guide'));out('textures/body-base.png',base);out('textures/body-mask.png',png('mask'));
const gltf={asset:{version:'2.0',generator:'CRIME RUSH T2.1 procedural draft'},scene:0,scenes:[{nodes:roots}],nodes,meshes,materials:materials.map(([name,color],i)=>({name,doubleSided:true,pbrMetallicRoughness:{baseColorFactor:color,metallicFactor:i===2?.55:0,roughnessFactor:.8,...(i===0?{baseColorTexture:{index:0}}:{})}})),textures:[{source:0,sampler:0}],samplers:[{magFilter:9728,minFilter:9728,wrapS:33071,wrapT:33071}],images:[{uri:'data:image/png;base64,'+base.toString('base64')}],buffers:[{byteLength:offset}],bufferViews:views,accessors};
let js=Buffer.from(JSON.stringify(gltf));let jp=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)]),bin=Buffer.concat(chunks);let header=Buffer.alloc(12),jh=Buffer.alloc(8),bh=Buffer.alloc(8);header.writeUInt32LE(0x46546c67);header.writeUInt32LE(2,4);header.writeUInt32LE(12+8+jp.length+8+bin.length,8);jh.writeUInt32LE(jp.length);jh.writeUInt32LE(0x4e4f534a,4);bh.writeUInt32LE(bin.length);bh.writeUInt32LE(0x004e4942,4);
out('source/vehicle.glb',Buffer.concat([header,jh,jp,bh,bin]));out('rig/hardpoints.json',JSON.stringify(hardpoints,null,2)+'\n');console.log({meshes:meshes.length,triangles,bytes:bin.length});
