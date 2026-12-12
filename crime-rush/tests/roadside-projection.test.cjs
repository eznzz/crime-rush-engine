'use strict';
const assert=require('node:assert/strict'),S=require('../../crime-rush-library/roadside/service-model.js'),R=require('../../crime-rush-library/roadside/projection-standard.js'),P=require('../engine/world/projection-state.js'),C=require('../engine/world/road-curvature.js'),L=require('../../crime-rush-library/presets/road-layout.js');
let count=0;
for(const config of Object.values(S.configurations)){
 const site=S.layout({id:'projection-fixture',world:8000,side:1,asset:config.hasFuel?'motorway-fuel-station':'motorway-service-area',complexType:config.id}),plan=R.plan(site);
 assert.deepEqual(R.validatePlan(site,plan),[],config.id);
 assert.equal(plan.objects.filter(b=>b.id.startsWith('shop-')).length,config.hasFuel?1:0);
 assert.equal(plan.objects.filter(b=>b.id==='garage').length,config.hasService?1:0);
 if(config.hasFuel){const roof=plan.objects.find(b=>b.id==='canopy'),pump=plan.objects.find(b=>b.id==='pump');assert.equal(roof.width,config.shopType==='big'?1.736:1.06);assert.equal(roof.length,310);assert.equal(plan.objects.filter(b=>b.id.startsWith('pump')).length,config.shopType==='big'?4:2);assert.equal(site.station.pumps.filter(b=>b.primary).length,1);assert.equal(site.station.supports.length,config.shopType==='big'?4:2);for(const offset of new Set(site.station.pumps.map(b=>b.offset))){const pumps=site.station.pumps.filter(b=>b.offset===offset).sort((a,b)=>a.world-b.world),supports=site.station.supports.filter(b=>b.offset===offset).sort((a,b)=>a.world-b.world);assert.equal(pumps.length,2);assert.equal(supports.length,2);assert.equal(pumps[1].world-pumps[0].world,150);assert.equal(supports[0].world-pumps[0].world,50);assert.equal(supports[1].world-supports[0].world,50);assert.equal(pumps[1].world-supports[1].world,50);for(const b of supports)assert.ok(site.obstacles.some(o=>o.id===b.id&&o.world===b.world&&o.offset===b.offset));}assert.equal(pump.offset,1.21);assert.ok(Math.abs(roof.offset-roof.width/2-1.02)<1e-9);assert.equal(site.obstacles.find(b=>b.id==='fixed-equipment').offset,pump.offset);for(const b of site.station.pumps)assert.ok(site.obstacles.some(o=>o.world===b.world&&o.offset===b.offset));for(const b of plan.objects.filter(b=>b.id.startsWith('support-')))assert.equal(b.height,roof.bottom);}
 for(const profile of ['straight','left','right','s'])for(const depth of [1200,600,300,60,0,-60])for(const lateral of [0,1.48])for(const motorway of [false,true]){
  const distance=site.site.world-depth,p=P.create(),curve=C.camera(distance,C.config({profile,strength:.24}),lateral);
  p.prepare({distance,width:864,height:432,horizon:432*.62,layout:L,curvature:C,motorway,curve});
  const frame={distance,project:p.project,geometry:p.geometry},faces=R.projectPlan(plan,frame);
  for(const face of faces)for(const v of face.points){assert.ok([v.x,v.y,v.z,v.q].every(Number.isFinite));assert.ok(v.z>=R.units.nearDepth-1e-8);assert.ok(v.q>0&&v.q<=1);}
  for(const z of site.zones){if(z.world-distance<1)continue;const a=R.point([z.world,z.offset,0],frame),b=p.project(z.world-distance);assert.equal(a.y,b.y);assert.equal(a.x,b.center+b.half*(p.geometry(z.world).outer+z.offset));}
  count++;
 }
}
assert.deepEqual(R.clipNear([[0,0,0],[0,1,0],[0,1,1]],10),[]);
console.log('Roadside architectural projection: '+count+' frame configurations, zones, footprints, near clipping OK');

for(const size of ['small','big']){const fixture={id:'invariant',world:8000,side:1,asset:'motorway-fuel-station'},plain=S.layout({...fixture,complexType:'fuel-'+size}),withService=S.layout({...fixture,complexType:'fuel-service-'+size});assert.deepEqual(plain.station,withService.station);assert.deepEqual(R.plan(plain).objects,R.plan(withService).objects.filter(b=>b.id!=='garage'));assert.equal(plain.zones.filter(z=>z.actions.includes('refuel')).length,1);assert.equal(withService.zones.filter(z=>z.actions.includes('refuel')).length,1);}

for(const config of Object.values(S.configurations)){const L=S.layout({id:'buildings',world:8000,side:1,asset:config.hasFuel?'motorway-fuel-station':'motorway-service-area',complexType:config.id}),{shop,garage,facade}=L.buildings;if(shop){assert.equal(shop.world,L.station.world);assert.ok(Math.abs(facade-L.station.offset-L.station.width/2-.4)<1e-9);assert.ok(Math.abs(shop.offset-shop.width/2-facade)<1e-9);}if(garage){assert.equal(L.zones.find(z=>z.id==='service-stop').world,garage.world);assert.ok(Math.abs(garage.offset-garage.width/2-facade)<1e-9);if(shop)assert.equal(garage.world-garage.length/2-shop.world-shop.length/2,60);}assert.deepEqual(R.validatePlan(L),[]);}
