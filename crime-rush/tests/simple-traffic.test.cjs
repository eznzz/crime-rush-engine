const assert=require('node:assert/strict'),T=require('../engine/vehicles/simple-traffic.js'),S=require('../engine/vehicles/speed-experience.js');
const t=T.create(S.WORLD_PER_KMH),before=t.snapshot();assert.equal(before.length,4);assert.deepEqual(before.map(c=>c.lane),[.25,.75,-.25,-.75]);assert.equal(new Set(before.map(c=>c.modelId)).size,4);
t.step(1/60,0);for(const [i,c] of t.snapshot().entries()){assert.equal(c.lane,before[i].lane);assert.ok(Math.abs(c.z-before[i].z-c.direction*c.speedKmh*S.WORLD_PER_KMH/60)<1e-8);assert.ok(Math.abs(c.phase-before[i].speedKmh/(3.6*.3*60))<1e-10);}
t.reset();t.step(1/60,66*S.WORLD_PER_KMH/60);const d=t.snapshot();assert.ok(d[0].z<before[0].z&&d[1].z>before[1].z&&d[2].z<before[2].z&&d[3].z<before[3].z);
for(let i=0;i<36000;i++)t.step(1/60,66*S.WORLD_PER_KMH/60);for(const c of t.snapshot()){assert.ok(c.z>=T.near&&c.z<=T.far&&c.cycles>0);assert.ok(c.phase>=0&&c.phase<2*Math.PI);assert.equal(c.lane,before[c.id].lane);}
assert.deepEqual(T.lanes.map(l=>T.physicalLane(l,.23)),[.48,.98,-.48,-.98]);t.reset();assert.deepEqual(t.snapshot(),before);t.snapshot()[0].lane=0;assert.equal(t.snapshot()[0].lane,.25);assert.throws(()=>t.step(.2,0));assert.throws(()=>t.step(.01,-1));console.log('Simple traffic fixed lanes, directions, speed, bounded recycle, reset OK');

// Contact: a faster player catches the slower car in the same lane.
// Neighbor lanes and recycled off-screen jumps must not create false hits.
const c=T.create(S.WORLD_PER_KMH),player={z:100,lane:.25,halfWidth:.13},travel=120*S.WORLD_PER_KMH/60;
let hits=[];for(let i=0;i<600;i++){hits=c.step(1/60,travel,player);if(hits.length)break;}assert.equal(hits.length,1);assert.equal(hits[0].id,0);assert.equal(c.collisionSnapshot().count,1);
const stay=48*S.WORLD_PER_KMH/60;for(let i=0;i<120;i++)assert.deepEqual(c.step(1/60,stay,player),[]);assert.equal(c.collisionSnapshot().count,1);
c.reset();for(let i=0;i<2000;i++)assert.deepEqual(c.step(1/60,travel,{...player,lane:1.5}),[]);assert.equal(c.collisionSnapshot().count,0);
c.reset();let opposite=[];for(let i=0;i<600;i++){opposite=c.step(1/60,travel,{...player,lane:-.25});if(opposite.length)break;}assert.equal(opposite[0].direction,-1);assert.equal(opposite[0].id,2);
c.reset();assert.deepEqual(c.collisionSnapshot(),{count:0,last:null});assert.throws(()=>c.step(1/60,0,{z:NaN,lane:0,halfWidth:.13}));console.log('Simple traffic: contact, one event per overlap, opposite, no false off-lane hit, reset OK');

// Fixed obstacle in the driving lane: block both lanes and never cross the horse.
{const sim=T.create(S.WORLD_PER_KMH),obstacles=[{type:'horse',z:650,lane:.25,depth:30},{type:'roadwork',z:650,lane:.75,depth:30}];for(let i=0;i<600;i++)sim.step(1/60,0,null,{obstacles});const car=sim.snapshot()[0];assert.ok(car.z<=596+1e-8);assert.ok(car.speedKmh<.01);}
// Stationary player ahead: protected approach, horn, and no contact.
{const sim=T.create(S.WORLD_PER_KMH),player={z:650,lane:.25,halfWidth:.13,stopped:true};let horns=0;for(let i=0;i<600;i++)assert.deepEqual(sim.step(1/60,0,player,{obstacles:[{type:'roadwork',z:650,lane:.75,depth:30}],onHorn:()=>horns++}),[]);assert.equal(horns,0);assert.ok(sim.snapshot()[0].z<=604+1e-8);}

{const sim=T.create(S.WORLD_PER_KMH),player={z:1000,lane:-.25,halfWidth:.13,stopped:true};for(let i=0;i<600;i++)assert.deepEqual(sim.step(1/60,0,player,{obstacles:[{type:'roadwork',z:1000,lane:-.75,depth:30}]}),[]);assert.ok(sim.snapshot()[2].z>=1046-1e-8);}

// A moving slower player must be followed, even when the adjacent lane is blocked.
{const sim=T.create(S.WORLD_PER_KMH),dt=1/60,travel=25*S.WORLD_PER_KMH*dt,player={z:650,lane:.25,halfWidth:.13,stopped:false};for(let i=0;i<600;i++){assert.deepEqual(sim.step(dt,travel,player,{obstacles:[{type:'roadwork',z:650,lane:.75,depth:30}]}),[]);const car=sim.snapshot()[0];assert.ok(car.z<=604+1e-8);}assert.ok(sim.snapshot()[0].speedKmh<=25.1);}

assert.deepEqual(before.map(c=>c.modelId),T.models);assert.equal(before.find(c=>c.modelId==='trfc-bus-pazik').scale,2);assert.equal(before.find(c=>c.modelId==='trfc-police1').beaconEnabled,true);

const R=require('../engine/vehicles/renderer.js');assert.equal(R.beaconPhase(false,0),null);assert.equal(R.beaconPhase(true,.25),'red');assert.equal(R.beaconPhase(true,.75),'blue');

// Seeded production traffic: repeatable per seed, varied models/speeds after recycling.
{const a=T.create(S.WORLD_PER_KMH,{seed:123}),b=T.create(S.WORLD_PER_KMH,{seed:123}),c=T.create(S.WORLD_PER_KMH,{seed:456});assert.deepEqual(a.snapshot(),b.snapshot());assert.notDeepEqual(a.snapshot(),c.snapshot());const seen=new Set();for(let i=0;i<18000;i++){a.step(1/60,120*S.WORLD_PER_KMH/60);if(i%60===0)for(const car of a.snapshot()){seen.add(car.id+':'+car.modelId);assert.equal(Math.sign(car.lane),car.direction);assert.equal(car.scale,['trfc-bus-pazik','trfc-bychok'].includes(car.modelId)?2:1);}}assert.ok(seen.size>4);}

// Same-direction rear view changes only in the close passing zone, on either side.
{const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),scope={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../engine/vehicles/traffic.js'),'utf8'),scope);const D=scope.window.DriveTraffic,available=()=>true;for(const lateral of [-1.4,-.5,.5,1.4]){for(const z of [200,450,900,1799])assert.equal(D.rearTurn(z,25,lateral),false);assert.equal(D.rearTurn(65,25,lateral),true);assert.equal(D.rearTurn(25,25,lateral),true);assert.equal(D.rearTurn(25,25,.05),false);assert.equal(D.sameDirectionFrame('traffic-01',lateral,available,false).name,'traffic:traffic-01:rear');assert.equal(D.sameDirectionFrame('traffic-01',lateral,available,true).name,'traffic:traffic-01:rear-06');assert.equal(D.sameDirectionFrame('traffic-01',lateral,available,true).flip,lateral>0);assert.equal(D.sameDirectionFrame('pobeditel',lateral,available,false).name,'drive:pobeditel:rear');}assert.equal(D.rearTurn(NaN,25,.5),false);}

{const sim=T.create(S.WORLD_PER_KMH),player={z:1000,lane:-.25,halfWidth:.13,stopped:true};let horns=0;for(let i=0;i<600;i++)sim.step(1/60,0,player,{obstacles:[{type:'roadwork',z:1000,lane:-.75,depth:30}],onHorn:car=>{assert.equal(car.direction,-1);horns++;}});assert.ok(horns>0);}

{const p={z:100,lane:.25,halfWidth:.13},c={modelId:'trfc-kalinka',z:100,lane:.75,scale:1};assert.equal(T.passingTurn(c,p),true);assert.equal(T.passingTurn({...c,z:150},p),false);assert.equal(T.passingTurn({...c,lane:.3},p),false);assert.equal(T.passingTurn({...c,modelId:'trfc-bus-pazik'},p),false);}

// A bus must not stop for a lethal obstacle wholly in the adjacent lane.
for(const type of ['horse','roadwork']){const sim=T.create(S.WORLD_PER_KMH);const bus=sim.snapshot()[3];sim.step(1/60,0,null,{obstacles:[{type,z:bus.z-100,lane:-.25,depth:30,width:255}]});assert.equal(sim.snapshot()[3].speedKmh,bus.speedKmh);}

{assert.equal(Object.values(T.spawnWeights).reduce((a,b)=>a+b,0),100);const counts={};for(let i=0;i<1000;i++){const id=T.chooseModel((i+.5)/1000);counts[id]=(counts[id]||0)+1;}for(const id of T.spawnModels)assert.equal(counts[id],T.spawnWeights[id]*10);assert.equal(T.spawnModels.length,9);assert.equal(T.spawnWeights['trfc-kalinka']+T.spawnWeights['trfc-kalinka-1']+T.spawnWeights['trfc-kalinka-2']+T.spawnWeights['trfc-kalinka-3'],40);assert.equal(T.spawnWeights['trfc-priora-blue']+T.spawnWeights['trfc-prio'],45);}

assert.equal(T.spawnWeights['trfc-bychok'],5);assert.equal(T.passingTurn({modelId:'trfc-bychok',z:100,lane:.75,scale:2},{z:100,lane:.25,halfWidth:.13}),false);

// Native friend and TRFC rendering share the same close-pass frame contract.
for(const modelId of ['t1-yaichnitsa','trfc-police1']){const a={modelId,z:100,playerZ:100,lateral:.5,rearNose:'right'};assert.deepEqual(T.nativeFrame(a),{nativeId:'rear-turn-01',mirror:true});assert.deepEqual(T.nativeFrame({...a,lateral:-.5}),{nativeId:'rear-turn-01',mirror:false});assert.deepEqual(T.nativeFrame({...a,z:150}),{nativeId:'rear-00',mirror:false});assert.deepEqual(T.nativeFrame({...a,direction:-1,screenRight:true}),{nativeId:'front-turn-01',mirror:true});}
assert.deepEqual(T.nativeFrame({modelId:'trfc-bus-pazik',z:100,playerZ:100,lateral:.5}),{nativeId:'rear-00',mirror:false});
