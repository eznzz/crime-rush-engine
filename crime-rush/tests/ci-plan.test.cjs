const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{groups,plan,matrix}=require('../../tools/ci-plan.cjs');
const all=Object.keys(groups),flat=Object.values(groups).flat();
assert.equal(flat.length,21);assert.equal(new Set(flat).size,21);
for(const s of flat)assert.ok(fs.existsSync(path.join(__dirname,s+'.cjs')),s);
const known=['README.md','crime-rush-library/vehicles/models/solyanka/vehicle.json','crime-rush-library/vehicles/t3/t3-solyanka/vehicle.json','crime-rush-library/assets/sprites/characters/alex-vo/side.webp','crime-rush/engine/world/environment.js'];
for(const f of known){assert.equal(plan({draft:false,files:[f]}).mode,'full');assert.equal(plan({draft:true,files:[f],forceFull:true}).mode,'full');}
assert.deepEqual(plan({draft:true,files:['README.md']}),{mode:'core',groups:['core']});
for(const f of known.slice(1)){const p=plan({draft:true,files:[f]});assert.equal(p.mode,'targeted');assert.ok(p.groups.includes('core')&&p.groups.includes('mission')&&p.groups.includes('labs'));assert.ok(matrix(p).include.find(x=>x.group.startsWith('mission-')).functional);}
for(const f of ['crime-rush-library/manifest.js','crime-rush-library/vehicles/catalog.js','.github/workflows/browser-release.yml','crime-rush/tests/mission.test.cjs','unknown','final-games/stance-rush/file'])assert.deepEqual(plan({draft:true,files:[f]}),{mode:'full',groups:all});
assert.equal(plan({draft:true,files:[]}).mode,'full');assert.ok(matrix(plan({draft:false})).include.every(x=>!x.functional));
console.log('CI plan: 21 unique browser suites, draft targeting, unknown paths fail closed, full quality gate selection OK');

const fullMatrix=matrix(plan({draft:false})).include;assert.equal(fullMatrix.length,7);assert.deepEqual(fullMatrix.filter(x=>x.group.startsWith('mission-')).map(x=>x.model),['t1-master-white','t1-yaichnitsa']);assert.equal(fullMatrix.filter(x=>x.suites.includes('native-mission-browser')).length,2);

assert.equal(plan({draft:true,files:['README.md','crime-rush-library/manifest.js']}).mode,'full');
assert.equal(plan({draft:true,files:['README.md','crime-rush-library/vehicles/t3/t3-solyanka/vehicle.json']}).mode,'targeted');
assert.deepEqual(matrix(plan({draft:true,files:['README.md']})).include.map(x=>x.group),['core']);
assert.ok(matrix(plan({draft:true,files:[known[1]]})).include.filter(x=>x.group.startsWith('mission-')).every(x=>x.functional));
assert.ok(matrix(plan({draft:false,files:[known[1]]})).include.filter(x=>x.group.startsWith('mission-')).every(x=>!x.functional));

// Deletion and rename (represented as deletion + addition) must run the full gate even for otherwise targeted paths.
for(const file of known){const p=plan({draft:true,files:[file],removed:true});assert.deepEqual(p,{mode:'full',groups:all});assert.ok(matrix(p).include.every(x=>!x.functional));}

for(const file of ['crime-rush-library/vehicles/models/bus-pazik/sprites/body-side-90.webp','crime-rush-library/vehicles/models/master-white/artwork.json']){const p=plan({draft:true,files:[file]});assert.equal(p.mode,'targeted');for(const group of ['core','labs','world','mission','performance'])assert.ok(p.groups.includes(group));assert.equal(plan({draft:true,files:[file],removed:true}).mode,'full');}
