const assert=require('node:assert/strict'),R=require('../engine/world/road-state.js'),E=require('../engine/core/engine.js');
const a=R.create({distance:100}),b=R.create({distance:200}),ea=E.create({state:a,update:(s,dt)=>s.advance(dt,dt*100)}),eb=E.create({state:b,update:(s,dt)=>s.advance(dt,dt*50)});
for(let i=0;i<120;i++)ea.tick(1/120);for(let i=0;i<30;i++)eb.tick(1/30);
// Compare a consistent immutable snapshot of each world after the fixed steps.
const stateA=a.snapshot(),stateB=b.snapshot();assert.equal(stateA.steps,60);assert.equal(stateB.steps,60);assert.ok(Math.abs(stateA.distance-200)<1e-9);assert.ok(Math.abs(stateB.distance-250)<1e-9);assert.ok(Math.abs(stateA.time-stateB.time)<1e-9);
a.reset({distance:500});assert.deepEqual(a.snapshot(),{time:0,distance:500,steps:0});assert.equal(b.snapshot().steps,60);assert.throws(()=>a.advance(1,-1));assert.throws(()=>a.reset({time:NaN}));assert.ok(Object.isFrozen(a.snapshot()));ea.dispose();assert.throws(()=>ea.tick(1));eb.tick(1/60);assert.equal(b.snapshot().steps,61);console.log('Road state: independent world clocks, travel, restart and lifecycle OK');
