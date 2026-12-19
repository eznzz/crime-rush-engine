const assert=require('node:assert/strict');
const {select}=require('../../tools/unit-plan.cjs');
const full=select({full:true});
assert.ok(full.length>40);
assert.ok(select({files:['crime-rush/engine/world/environment.js']}).includes('roadside-service'));
assert.ok(select({files:['crime-rush/engine/world/environment.js']}).includes('driving-state'));
assert.ok(!select({files:['crime-rush/engine/world/environment.js']}).includes('dialogue-model'));
assert.deepEqual(select({files:['crime-rush-library/manifest.js']}),full);
assert.deepEqual(select({files:['crime-rush/engine/world/environment.js'],removed:true}),full);
assert.deepEqual(select({files:[]}),full);
assert.ok(select({files:['README.md']}).length<full.length);
console.log('Unit plan: affected components, shared paths and deletion fallback OK');

const {roadSuites}=require('../../tools/unit-plan.cjs');
const {allowedPaths}=require('../../tools/road-scope.cjs');
assert.deepEqual(roadSuites,['architecture','road-model','crime-rush-gameplay','hitbox','road-surface','vehicle-registry','simple-traffic']);
for(const file of allowedPaths){
 const normal=select({files:[file]});
 const road=select({files:[file],targetedRoad:true});
 for(const suite of [...normal,...roadSuites])assert.ok(road.includes(suite),file+': '+suite);
 assert.equal(road.length,new Set(road).size);
}
assert.ok(!select({files:['ROADMAP.md']}).includes('architecture'));
assert.ok(select({files:['ROADMAP.md'],targetedRoad:true}).length<full.length);
assert.deepEqual(select({full:true,targetedRoad:true}),[...new Set([...full,...roadSuites])]);
