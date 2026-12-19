'use strict';
const assert=require('node:assert/strict'),T=require('../../crime-rush-library/roadside/texture-projection.js'),R=require('../../crime-rush-library/roadside/projection-standard.js'),S=require('../../crime-rush-library/roadside/service-model.js'),P=require('../engine/world/projection-state.js'),C=require('../engine/world/road-curvature.js'),L=require('../../crime-rush-library/presets/road-layout.js');
const site=S.layout({id:'texture-fixture',world:8000,side:1,asset:'motorway-fuel-station'}),roof=R.plan(site).objects.find(b=>b.id==='canopy');
const profiles=['straight','left','right','s'].map(profile=>Object.freeze(C.config({profile,strength:.24})));
const faces=R.faces(roof);
for(const face of faces)assert.ok(T.canopyRoles[face.id]);
let triangles=0,frames=0,meshes=0;
for(const profile of profiles)for(const depth of [1200,600,300,60,0,-60]){
 const distance=8000-depth,p=P.create();p.prepare({distance,width:864,height:432,horizon:432*.62,layout:L,curvature:C,motorway:true,curve:C.camera(distance,profile,1.48)});
 const frame={distance,project:p.project,geometry:p.geometry};frames++;
 for(const face of faces){meshes++;for(const tri of T.mesh(face,frame,8)){
 triangles++;for(const v of tri)assert.ok(v.u>=-1e-8&&v.u<=1+1e-8&&v.v>=-1e-8&&v.v<=1+1e-8&&v.z>=1-1e-8);
 const m=T.affine(tri,768,360);if(!m)continue;for(const v of tri){assert.ok(Math.abs(m[0]*v.u*768+m[2]*v.v*360+m[4]-v.x)<1e-6);assert.ok(Math.abs(m[1]*v.u*768+m[3]*v.v*360+m[5]-v.y)<1e-6);}
 }}
}
assert.equal(frames,24,'All texture projection frames must run');
assert.equal(meshes,144,'All canopy face meshes must run');
assert.ok(triangles>0);
const calls=[],ctx=Object.fromEntries(['save','restore','beginPath','moveTo','lineTo','closePath','clip','transform','drawImage'].map(k=>[k,(...a)=>calls.push(k)]));
assert.ok(T.drawTriangle(ctx,{width:2,height:2},[{u:0,v:0,x:0,y:0},{u:1,v:0,x:4,y:0},{u:0,v:1,x:0,y:4}]));
assert.equal(calls[0],'save');assert.equal(calls.at(-1),'restore');
console.log('Roadside texture projection: '+triangles+' triangles; UV clipping and affine vertex mapping OK');

{const tri=[{x:0,y:0},{x:20,y:0},{x:0,y:20}],p=T.expandedTriangle(tri,1);assert.ok(Math.abs(p[0].x+1)<1e-9&&Math.abs(p[0].y+1)<1e-9);assert.ok(Math.abs(p[1].y+1)<1e-9);assert.ok(Math.abs(p[2].x+1)<1e-9);assert.deepEqual(tri,[{x:0,y:0},{x:20,y:0},{x:0,y:20}]);}
