'use strict';
const assert=require('node:assert/strict'),S=require('../../crime-rush-library/roadside/service-model.js');
for(const asset of ['motorway-fuel-station','motorway-service-area']){
 const L=S.layout({id:'fixture',asset,world:8000,side:1}),{start,end}=L.site;
 assert.equal(L.offset(start),0);assert.equal(L.offset(end,'service'),0);
 assert.equal(L.offset(L.stop.world,'service'),L.stop.offset);assert.equal(L.offset(8000),.25);assert.equal(L.offset(8000,'service'),.795);assert.equal(L.maneuverWidth,1);
 for(let world=L.split+30;world<=L.join-30;world+=2)for(const route of ['through','service'])assert.ok(S.clear(L,world,L.offset(world,route)),asset+' '+route+' '+world);
 for(let world=start;world<=end;world+=2)for(const route of ['through','service'])assert.ok(L.offset(world,route)<=L.width(world)+.22);
 const ready=S.context(L,{...L.stop,speed:0});assert.equal(ready.firstButton,'service-menu');assert.ok(ready.actions.every(x=>x.enabled));assert.ok(ready.canReverse);
 const through=S.context(L,{...L.zones.at(-1),speed:0});assert.equal(through.firstButton,'service-menu');assert.ok(through.actions.every(x=>x.enabled&&x.id!=='refuel'));
 assert.equal(S.context(L,{world:8000,offset:0,speed:0}).firstButton,null);
 assert.equal(S.context(L,{...L.stop,speed:10}).firstButton,null);
 let state={...L.stop,speed:0,worldPerKmh:5};for(let i=0;i<60;i++){const next=S.reverseStep(L,state,.05,true);assert.ok(next.advance<=0&&next.speed>=-S.rules.reverseLimit);state={...state,...next};}
 assert.ok(state.world<L.stop.world);assert.equal(S.reverseStep(L,state,.05,false).speed,0);
 assert.equal(S.reverseStep(L,{...L.stop,speed:5,worldPerKmh:5},.05,true).advance,0);
 assert.equal(S.reverseStep(L,{world:start+1,offset:.48,speed:0,worldPerKmh:5},.05,true).advance,0);
 assert.throws(()=>L.offset(8000,'choose-pump'));
 assert.equal(L.actions.includes('choose-pump'),false);
}
console.log('Roadside service contract: fixed target, independent bypass, context and bounded reverse OK');

{const L=S.layout({asset:'motorway-fuel-station',world:8000,side:1});let st={...L.stop,speed:0,worldPerKmh:180/140*3*1.55};for(let i=0;i<80;i++)st=S.step(L,st,{reverse:true},.05);assert.ok(st.world<L.stop.world&&st.speed<0&&st.speed>=-8);const halted=S.step(L,st,{},.05);assert.equal(halted.speed,0);assert.equal(halted.advance,0);assert.equal(S.step(L,{...L.stop,offset:0,speed:0,worldPerKmh:5},{reverse:true},.05).advance,0);}

{const Art=require('../../crime-rush-library/roadside/service-art.js');for(const asset of ['motorway-fuel-station','motorway-service-area']){const L=S.layout({id:'art-test',asset,world:8000,side:1}),p=Art.placements(L);assert.equal(new Set(p.map(x=>x.key)).size,p.length);assert.ok(p.every(x=>Art.assets[x.id]&&Number.isFinite(x.world)&&Number.isFinite(x.offset)));if(L.fuel){assert.equal(p.filter(x=>x.id==='pump').length,1);assert.equal(p.find(x=>x.id==='pump').offset,S.architecture.pumpOffset);assert.ok(p.find(x=>x.id==='roof').lift>0);assert.ok(p.find(x=>x.id==='pylon').world<L.site.start);}}}

{const Art=require('../../crime-rush-library/roadside/service-art.js');assert.deepEqual(Object.keys(Art.hdFiles).sort(),Object.keys(Art.assets).sort());assert.equal(Art.hdFiles.pump,'fuel-pump-island-hd.webp');assert.ok(Object.values(Art.status()).every(v=>v==='idle'));}

for(const config of Object.values(S.configurations)){const site={id:'zones',world:8000,side:1,asset:config.hasFuel?'motorway-fuel-station':'motorway-service-area',complexType:config.id},L=S.layout(site);assert.ok(!config.hasFuel||config.shopType!=='none');for(const z of L.zones){const c=S.context(L,{world:z.world,offset:z.offset,speed:0});assert.equal(c.zone,z.id);assert.equal(c.firstButton,'service-menu');assert.equal(c.actions.some(a=>a.id==='refuel'),z.id==='fuel-stop');assert.equal(c.actions.some(a=>a.id==='repair'),config.hasService&&z.id==='service-stop');assert.equal(c.actions.some(a=>a.id==='shop'),config.shopType!=='none');assert.equal(S.context(L,{...z,speed:.1}).firstButton,null);assert.equal(S.context(L,{...z,speed:-.1}).firstButton,null);assert.equal(S.context(L,{...z,world:z.world+z.halfLength,speed:0}).firstButton,null);}assert.equal(S.context(L,{world:8000,offset:0,speed:0}).firstButton,null);}
for(const [env,row] of Object.entries(S.weights)){assert.equal(row.reduce((a,b)=>a+b,0),100);const site={id:'deterministic',world:8000,asset:'motorway-fuel-station'};assert.equal(S.chooseType(site,env,123),S.chooseType(site,env,123));assert.ok(S.configurations[S.chooseType(site,env,123)].hasFuel);}

// Check every configuration against the two-lane corridor and all zone envelopes.
for(const config of Object.values(S.configurations)){
 const L=S.layout({id:'layout-v3',world:8000,side:1,asset:config.hasFuel?'motorway-fuel-station':'motorway-service-area',complexType:config.id});
 for(const z of L.zones){assert.ok(z.offset-z.halfWidth>=0);assert.ok(z.offset+z.halfWidth<=L.maneuverWidth);assert.ok(S.clear(L,z.world,z.offset));}
 if(L.zones.length===2){const [a,b]=L.zones;assert.ok(b.world-a.world>a.halfLength+b.halfLength);assert.equal(a.offset,b.offset);}
 for(let w=L.split+30;w<=L.join-30;w+=2){assert.equal(L.offset(w),.25);assert.equal(L.offset(w,'service'),.795);assert.ok(S.clear(L,w,L.offset(w)));}
 for(let w=L.site.start;w<L.site.end;w++){assert.ok(Math.abs(L.offset(w+1)-L.offset(w))<=.006);}
}
require('./roadside-projection.test.cjs');

require('./roadside-texture-projection.test.cjs');

require('./roadside-core-renderer.test.cjs');

require('./roadside-hd-v2.test.cjs');

for(const c of Object.values(S.configurations)){const L=S.layout({id:'right-lane',asset:c.hasFuel?'motorway-fuel-station':'motorway-service-area',world:8000,side:1,complexType:c.id},c.shopType==='big'?S.ownerCalibration:null);for(const z of L.zones){assert.equal(z.offset,.795);assert.equal(z.halfWidth,.18);assert.equal(z.halfLength,52.5);assert.equal(S.context(L,{world:z.world,offset:.25,speed:0}).zone,null);assert.equal(S.context(L,{world:z.world,offset:.795,speed:0}).zone,z.id);}for(const b of L.obstacles){const from={world:b.world-b.halfLength-100,offset:b.offset},to={world:b.world+b.halfLength+100,offset:b.offset};assert.ok(S.collision(L,from,to));assert.ok(S.collision(L,to,from));}assert.equal(S.collision(L,{world:L.split,offset:.25},{world:L.join,offset:.25}),null);}

for(const c of Object.values(S.configurations)){const L=S.layout({id:'v2',asset:c.hasFuel?'motorway-fuel-station':'motorway-service-area',world:8000,side:1,complexType:c.id},S.ownerCalibration);assert.equal(L.site.end-L.site.start,c.hasFuel?1520:1300);assert.equal(L.split-L.site.start,c.hasFuel?420:380);assert.equal(L.site.end-L.join,L.split-L.site.start);for(const z of L.zones){assert.ok(S.overlapRatio(z,{...z})>=.89);assert.equal(S.context(L,{world:z.world,offset:.70,speed:0}).zone,z.id);assert.equal(S.context(L,{world:z.world,offset:.60,speed:0}).zone,null);assert.equal(S.context(L,{world:z.world,offset:.795,speed:1}).zone,null);}}
{const C=require('../engine/world/road-curvature.js');let zoom=100;for(let i=0;i<1000;i++)zoom=C.stopZoom(zoom,0,.05);assert.ok(Math.abs(zoom-135)<.001);for(let i=0;i<1000;i++)zoom=C.stopZoom(zoom,20,.05);assert.ok(Math.abs(zoom-100)<.001);}

for(const config of Object.values(S.configurations)){const L=S.layout({id:'smooth-access',world:8000,side:1,asset:config.hasFuel?'motorway-fuel-station':'motorway-service-area',complexType:config.id},S.ownerCalibration);assert.equal(L.maneuverEdge(L.site.start),0);assert.equal(L.maneuverEdge(L.site.end),0);assert.equal(L.maneuverEdge(L.split),1);for(let d=0;d<=L.split-L.site.start;d++){const a=L.maneuverEdge(L.site.start+d),b=L.maneuverEdge(L.site.end-d);assert.ok(Math.abs(a-b)<1e-9);assert.ok(a<=L.width(L.site.start+d)+1e-9);if(d>0)assert.ok(a-L.maneuverEdge(L.site.start+d-1)<.0041);}for(const z of L.zones)assert.ok(S.clear(L,z.world,z.offset));}

for(const cfg of Object.values(S.configurations)){const L=S.layout({id:'landscaping',world:8000,side:1,asset:cfg.hasFuel?'motorway-fuel-station':'motorway-service-area',complexType:cfg.id},S.ownerCalibration,true);assert.ok(L.decor.items.length>=3);assert.ok(L.decor.items.some(b=>b.key==='motorway-lamp-single'));for(const b of L.decor.items){assert.ok(L.obstacles.includes(b));assert.ok(b.offset-b.halfWidth>=L.maneuverWidth);for(const w of [b.world-b.halfLength,b.world+b.halfLength]){if(b.ground==='green')assert.ok(b.offset-b.halfWidth>=L.width(w));else assert.ok(b.offset+b.halfWidth<=L.width(w));}for(const z of L.zones)assert.ok(Math.abs(b.world-z.world)>=b.halfLength+z.halfLength||Math.abs(b.offset-z.offset)>=b.halfWidth+z.halfWidth);}for(const z of L.zones)assert.ok(S.clear(L,z.world,z.offset));assert.deepEqual(S.landscaping({...L,obstacles:L.obstacles.filter(b=>!b.id.startsWith('decor-'))}),L.decor);assert.ok(L.decor.items.some(b=>b.car));assert.throws(()=>S.withDecor(L,[{key:'car-01',delta:0,offset:.5}]));assert.deepEqual(S.withDecor(L,L.decor.items).decor,L.decor);}

for(const cfg of Object.values(S.configurations)){const L=S.layout({id:'verge',world:8000,side:1,asset:cfg.hasFuel?'motorway-fuel-station':'motorway-service-area',complexType:cfg.id},S.ownerCalibration,true);assert.ok(L.decor.items.some(b=>b.ground==='green'));assert.ok(L.fences.some(f=>f.id==='site-perimeter'));assert.ok(!L.decor.items.some(b=>b.key==='town-fence-01'));assert.ok(L.decor.items.some(b=>b.key==='motorway-lamp-single'&&b.ground==='green'));assert.throws(()=>S.withDecor(L,[{key:'car-01',delta:0,offset:L.fullWidth+.5}]));}

for(const cfg of Object.values(S.configurations)){const L=S.layout({id:'patio-garden',world:8000,side:1,asset:cfg.hasFuel?'motorway-fuel-station':'motorway-service-area',complexType:cfg.id},S.ownerCalibration,true);assert.equal(L.gardens.length,cfg.hasFuel?2:0);for(const g of L.gardens){assert.equal(g.offset,L.buildings.shop.offset);assert.ok(L.obstacles.includes(g));assert.ok(g.height>0);}for(const b of L.decor.items.filter(b=>b.car))assert.ok(L.parkingSpots.some(p=>p.world===b.world&&p.offset===b.offset));assert.ok(L.parkingGroups.length>0);}

{const A=require('../../crime-rush-library/presets/motorway-assets.js');const site={world:8000,start:7240,end:8760,side:1,asset:'motorway-fuel-station'},p=A.integrationPylon(site);assert.equal(p.offset,.46);assert.ok(A.integrationFootprint(site,p.world,1,.3,10,.1)>0);assert.equal(A.integrationFootprint(site,p.world,-1,.3,10,.1),0);assert.equal(A.integrationFootprint(site,8000,1,7,10,.1),0);assert.ok(A.integrationFootprint(site,8000,1,1.2,10,.1)>0);assert.equal(A.integrationLimit(site,p.world-A.integrationProfile.sightBefore),0);assert.ok(A.integrationLimit(site,p.world-100)>0);assert.equal(A.integrationLimit(site,site.end+200),0);}

{const F=require('../engine/gameplay/fuel.js').create();F.tick(100,0);const before=F.get();assert.equal(F.add(2.5),2.5);assert.equal(F.get(),before+2.5);assert.equal(F.add(-1),0);assert.equal(F.add(Infinity),0);F.add(1000);assert.equal(F.get(),100);assert.equal(F.add(5),0);}

for(const cfg of Object.values(S.configurations)){const L=S.layout({id:'complete-landscape',world:8000,side:1,asset:cfg.hasFuel?'motorway-fuel-station':'motorway-service-area',complexType:cfg.id},S.ownerCalibration,true);const tables=L.decor.items.filter(b=>b.key==='cafe-table');assert.equal(tables.length,cfg.shopType==='big'?6:cfg.shopType==='small'?3:0,cfg.id+' tables');for(const g of L.gardens){assert.ok(g.length>=100);const f=L.fences.filter(f=>f.id===g.id);assert.ok(f.length>4);for(let i=0;i<f.length;i++)assert.deepEqual(f[i].to,f[(i+1)%f.length].from);assert.ok(f.some(f=>f.from[0]===f.to[0]));assert.ok(f.some(f=>f.from[1]===f.to[1]));}if(!cfg.hasFuel){assert.equal(L.parkingSpots.filter(p=>p.truck).length,4);assert.equal(L.parkingSpots.filter(p=>p.unmarked).length,1);assert.ok(L.parkingGroups.flat().every(p=>!p.unmarked));assert.ok(L.decor.items.some(b=>b.car&&b.world===L.buildings.garage.world));}for(const z of L.zones)assert.ok(S.clear(L,z.world,z.offset));}

// Same admission gate used by Native Scene Lab, not just point clearance.
{const P=require('../../crime-rush-library/roadside/projection-standard.js');for(const cfg of Object.values(S.configurations)){const L=S.layout({id:'native-admission',world:8000,side:1,asset:cfg.hasFuel?'motorway-fuel-station':'motorway-service-area',complexType:cfg.id},S.ownerCalibration,true);assert.deepEqual(P.validatePlan(L),[],cfg.id+' projection');for(const z of L.zones){assert.ok(S.clear(L,z.world,z.offset),cfg.id+' safe stop');assert.ok(z.world+z.halfLength<=L.join,cfg.id+' stop envelope extends beyond join');}console.log('Native Roadside admission OK',cfg.id,L.zones.map(z=>({id:z.id,end:z.world+z.halfLength,join:L.join})));}}
