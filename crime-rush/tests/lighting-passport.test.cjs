const {readActivePassport}=require('./vehicle-resources.cjs');
const assert=require('node:assert/strict'),L=require('../engine/vehicles/lighting-passport.js'),R=require('../engine/vehicles/renderer.js'),P=require('../../crime-rush-library/vehicles/catalog.js').unified.vehicleStandard;
const sideRepeaters={"classic":{"side-90":["turnLeft"],"front-00":["turnRight","turnLeft"],"front-turn-01":["turnLeft"]},"yaichnitsa":{"side-90":["turnLeft"],"front-turn-01":["turnLeft"]}};
const fixtures=new Map(['classic','yaichnitsa'].map(id=>[id,JSON.stringify(readActivePassport(id))]));
for(const id of fixtures.keys()){const before=fixtures.get(id),m=JSON.parse(before);assert.equal(m.lighting.schemaVersion,1);assert.deepEqual(R.validateConfig(m),m);const p=L.resolve(m,P);assert.equal(Object.keys(p.views).length,5);for(const v of P.views){assert.deepEqual(p.views[v].rearRed,m.views[v].brakes);const front=v.startsWith('front-'),side=v==='side-90',back=v.startsWith('rear-'),s=p.views[v];assert.equal(s.lowBeam.length,front?2:side?1:0);assert.deepEqual(s.highBeam,s.lowBeam);const repeats=sideRepeaters[id][v]??[];for(const key of ['turnLeft','turnRight']){const base=front||back?1:0;assert.equal(s[key].length,base+Number(repeats.includes(key)),id+' '+v+' '+key);if(repeats.includes(key)){const [x,y,w,h]=s[key][base];assert.ok(w<=8&&h<=9,id+' '+v+' side repeater');assert.ok(y>=120&&y<=160);assert.ok(x>=0&&x+w<=600);}}assert.deepEqual(s.frontPosition,[]);assert.deepEqual(s.reverse,[]);if(front){assert.ok(s.turnRight[0][0]<s.turnLeft[0][0], 'vehicle sides, not screen sides');}if(back){assert.ok(s.turnLeft[0][0]<s.turnRight[0][0]);for(const [i,key] of ['turnLeft','turnRight'].entries()){const [x,y,w,h]=s[key][0],[rx,ry,rw,rh]=s.rearRed[i];if(id==='yaichnitsa')assert.ok(i===0?x+w<=rx:rx+rw<=x,'disjoint red and amber sections');else assert.ok(x>=rx&&y>=ry&&x+w<=rx+rw&&y+h<=ry+rh);}}}const old=JSON.parse(before);delete old.lighting;assert.deepEqual(R.validateConfig(old),old);const inherited=L.resolve(old,P);for(const id of P.views){assert.deepEqual(inherited.views[id].rearRed,p.views[id].rearRed);assert.ok(L.channels.every(k=>inherited.views[id][k].length===0));}const v=p.views['front-00'];v.lowBeam=[[10,10,5,5]];v.highBeam=[[10,10,5,5]];const n=L.withView(m,P,'front-00',v);const resolvedEdit=L.resolve(n,P);assert.deepEqual(resolvedEdit.views['front-00'],v);assert.equal(JSON.stringify(m),before);const rear=resolvedEdit.views['rear-00'];rear.rearRed=[[10,10,5,5]];const next=L.withView(n,P,'rear-00',rear);assert.deepEqual(next.views['rear-00'].brakes,rear.rearRed);assert.equal(Object.hasOwn(next.lighting.views['rear-00'],'rearRed'),false);for(const change of [x=>x.lighting.schemaVersion=2,x=>delete x.lighting.views['side-90'],x=>x.lighting.views['front-00'].unknown=[],x=>x.lighting.views['front-00'].turnLeft=[[599,255,2,2]],x=>x.lighting.views['front-00'].turnLeft=[[10,10,2,2],[11,11,2,2]],x=>{x.lighting.views['front-00'].lowBeam=[[10,10,5,5]];x.lighting.views['front-00'].turnLeft=[[12,12,2,2]];}]){const bad=JSON.parse(before);change(bad);assert.throws(()=>R.validateConfig(bad));}}
// Rear-only exception: contained turn section is allowed, other overlaps remain invalid.
for(const id of fixtures.keys()){
 const m=JSON.parse(fixtures.get(id));
 const p=L.resolve(m,P),r=p.views['rear-00'],[x,y,w,h]=r.rearRed[0];
 assert.doesNotThrow(()=>L.withView(m,P,'rear-00',r));
 for(const edit of [
  s=>s.turnLeft=[[x-1,y,2,2]],
  s=>s.turnLeft=[[x,y,w,h]],
  s=>s.turnRight=s.turnLeft,
  s=>s.reverse=s.turnLeft,
  s=>{s.lowBeam=s.turnLeft;s.highBeam=s.turnLeft;}
 ]){const s=JSON.parse(JSON.stringify(r));edit(s);assert.throws(()=>L.withView(m,P,'rear-00',s),/Пересечение/);}
 const side={...p.views['side-90'],rearRed:[[100,100,20,20]],turnLeft:[[105,105,5,5]]};assert.throws(()=>L.withView(m,P,'side-90',side),/Пересечение/);
}
console.log('Lighting passport: both published models, all views, legacy inheritance, unique rear source, strict regions and atomic edits OK');
