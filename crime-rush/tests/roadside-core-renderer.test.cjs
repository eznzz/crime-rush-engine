'use strict';
const assert=require('node:assert/strict'),R=require('../../crime-rush-library/roadside/projection-standard.js'),T=require('../../crime-rush-library/roadside/texture-projection.js'),Core=require('../../crime-rush-library/roadside/core-renderer.js'),S=require('../../crime-rush-library/roadside/service-model.js');
const L=S.layout({id:'cull',asset:'motorway-fuel-station',world:8000,side:1}),P=R.plan(L),distance=7700,frame={distance,geometry:()=>({outer:1}),project:z=>{const q=155/(155+z);return {q,half:600*q,center:432,y:268+164*q};}};
const faces=b=>R.faces(b).filter(f=>T.mesh(f,frame,2).some(t=>Core.visible(f.id,t))).map(f=>f.id).sort();
assert.deepEqual(faces(P.objects.find(b=>b.id==='pump')),['near','road','roof']);
assert.deepEqual(faces(P.objects.find(b=>b.id==='canopy')),['near','road','underside']);
for(const b of P.objects)for(const f of R.faces(b))for(const tri of T.mesh(f,frame,4).filter(t=>Core.visible(f.id,t))){const m=T.affine(tri,512,256);if(m)assert.ok(m[0]*m[3]-m[1]*m[2]>0,'mirrored '+b.id+'/'+f.id);}
const jobs=[],calls=[],ctx=Object.fromEntries(['save','restore','beginPath','moveTo','lineTo','closePath','fill'].map(k=>[k,()=>calls.push(k)]));
Core.queueCore(ctx,(z,fn,layer)=>jobs.push({z,fn,layer}),L,frame,8640);
assert.ok(jobs.length>0);for(const j of jobs){assert.ok(Number.isFinite(j.z)&&j.z>=1);j.fn();}assert.equal(calls.filter(x=>x==='save').length,calls.filter(x=>x==='restore').length);
console.log('Roadside core: visible walls, roof/ceiling and balanced Canvas state OK');

// Native near-plane extension preserves original perspective and UV coordinates.
{const b=P.objects.find(b=>b.id==='canopy'),d=b.world+b.length/2+20,frame2={distance:d,nearDepth:-120,nativeViewport:true,geometry:()=>({outer:1}),project:z=>{const q=155/(155+z);return {q,half:600*q,center:-1300,y:268+164*q};}};const face=R.faces(b).find(f=>f.id==='road');assert.equal(T.mesh(face,{...frame2,nearDepth:1},4).length,0);const mesh=T.mesh(face,frame2,4);assert.ok(mesh.length>0);assert.ok(mesh.flat().every(v=>v.z>=-120-1e-8&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&v.u>=-1e-8&&v.u<=1+1e-8));const jobs=[];Core.queueCore(ctx,(z,fn)=>jobs.push({z,fn}),L,frame2,864);assert.ok(jobs.some(j=>j.z<0));}
