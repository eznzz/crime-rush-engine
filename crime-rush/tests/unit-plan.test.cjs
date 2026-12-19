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

const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {changes}=require('../../tools/unit-plan.cjs');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'unit-plan-event-'));
const previousPath=process.env.GITHUB_EVENT_PATH,previousName=process.env.GITHUB_EVENT_NAME;
const cp=require('node:child_process'),originalExec=cp.execFileSync;
try{
 process.env.GITHUB_EVENT_PATH=path.join(temp,'event.json');
 process.env.GITHUB_EVENT_NAME='pull_request';
 cp.execFileSync=(command,args)=>{assert.equal(command,'git');assert.ok(args.includes('base...head'));return args.includes('--diff-filter=D')?'':'ROADMAP.md\0';};
 for(const draft of [true,false]){
  fs.writeFileSync(process.env.GITHUB_EVENT_PATH,JSON.stringify({pull_request:{draft,labels:[],base:{sha:'base'},head:{sha:'head'}}}));
  const options=changes();
  assert.equal(options.full,!draft);
  assert.equal(select(options).length===full.length,!draft);
 }
}finally{
 cp.execFileSync=originalExec;
 if(previousPath===undefined)delete process.env.GITHUB_EVENT_PATH;else process.env.GITHUB_EVENT_PATH=previousPath;
 if(previousName===undefined)delete process.env.GITHUB_EVENT_NAME;else process.env.GITHUB_EVENT_NAME=previousName;
 fs.rmSync(temp,{recursive:true,force:true});
}

// Architecture has one automatic owner, including all production changes.
assert.equal(full.filter(s=>s==='architecture').length,1);
for(const file of ['crime-rush-library/manifest.js','crime-rush/engine/assets/manager.js','crime-rush/engine/world/environment.js','crime-rush/engine/vehicles/runtime.js','crime-rush/scene-lab/index.html','crime-rush/project/economy.js','tools/audit-resources.py','.github/workflows/sprite-catalog.yml'])assert.equal(select({files:[file]}).filter(s=>s==='architecture').length,1,file);

// Both independent resource implementations must remain covered by the automatic unit gate.
for(const file of ['crime-rush/assets/sprites/library.js','crime-rush/engine/assets/manager.js','crime-rush-library/manifest.js','crime-rush/tests/resource-loader.test.cjs','.github/workflows/sprite-catalog.yml']){
 const selected=select({files:[file]});
 for(const suite of ['resource-loader','asset-manager'])assert.equal(selected.filter(s=>s===suite).length,1,file+': '+suite);
}
for(const suite of ['resource-loader','asset-manager'])assert.equal(full.filter(s=>s===suite).length,1);

// The consolidated engine suite owns both clock and instance contracts.
for(const options of [{full:true},{files:['README.md']},{files:['crime-rush/engine/core/engine.js']},{files:['ROADMAP.md'],targetedRoad:true}]){
 const selected=select(options);
 assert.equal(selected.filter(s=>s==='engine-core').length,1);
 assert.ok(!selected.includes('engine-instance'));
}

// Every unit test file has exactly one scheduled owner.
assert.equal(full.length,new Set(full).size);
for(const suite of full)assert.ok(fs.existsSync(path.join(__dirname,suite+'.test.cjs')),suite);
assert.ok(!fs.existsSync(path.join(__dirname,'engine-instance.test.cjs')));
assert.deepEqual([...full].sort(),fs.readdirSync(__dirname).filter(n=>n.endsWith('.test.cjs')).map(n=>n.slice(0,-9)).sort());
assert.ok(fs.existsSync(path.join(__dirname,'t1-r13-drive.test.cjs')));

// Registry resource assertions rely on the architecture gate in every automatic selection.
for(const options of [{full:true},{files:['crime-rush/engine/vehicles/runtime.js']},{files:['crime-rush-library/vehicles/catalog.js']},{files:['ROADMAP.md'],targetedRoad:true}]){
 const selected=select(options);
 assert.ok(selected.includes('vehicle-registry'));
 assert.ok(selected.includes('architecture'));
}

// The consolidated vehicle instance suite also owns fleet integration.
for(const options of [{full:true},{files:['crime-rush/engine/vehicles/instance-state.js']},{files:['crime-rush/engine/vehicles/fleet.js']},{files:['crime-rush-library/vehicles/catalog.js']}]){
 const selected=select(options);
 assert.equal(selected.filter(s=>s==='vehicle-instance').length,1);
 assert.ok(!selected.includes('vehicle-fleet'));
}
assert.ok(!fs.existsSync(path.join(__dirname,'vehicle-fleet.test.cjs')));

// Package 4: all vehicle regression owners remain scheduled exactly once.
const vehicleContracts=['vehicle-registry','vehicle-physics','vehicle-motion','vehicle-instance','wheel-runtime','suspension-runtime','suspension-dynamics','road-surface','hitbox'];
for(const options of [{full:true},{files:['crime-rush/engine/vehicles/fleet.js']},{files:['crime-rush-library/vehicles/standards/t1.json']},{files:['crime-rush/engine/core/performance.js']}]){
 const selected=select(options);
 for(const suite of vehicleContracts)assert.equal(selected.filter(s=>s===suite).length,1,suite);
 assert.equal(selected.filter(s=>s==='architecture').length,1);
}
for(const suite of ['road-surface','hitbox','vehicle-registry','architecture'])assert.equal(select({files:['ROADMAP.md'],targetedRoad:true}).filter(s=>s===suite).length,1,suite);

// Package 5: shared world/vehicle dependencies must not lose coverage in draft CI.
const worldContracts=['road-model','road-state','projection-state','simple-traffic','sky-palette','road-surface'];
for(const options of [{full:true},{files:['crime-rush/engine/world/surface-state.js']},{files:['crime-rush/engine/world/projection-state.js']},{files:['crime-rush-library/presets/environments.js']},{files:['crime-rush/engine/atmosphere/sky.js']}]){
 const selected=select(options);
 for(const suite of worldContracts)assert.equal(selected.filter(s=>s===suite).length,1,suite);
}
for(const file of ['crime-rush/engine/vehicles/simple-traffic.js','crime-rush/engine/vehicles/renderer.js'])assert.equal(select({files:[file]}).filter(s=>s==='simple-traffic').length,1,file);

// Roadside manual aggregate remains available; CI skips nested suites only when all are scheduled.
const {suiteArgs}=require('../../tools/unit-plan.cjs');
const roadsideChildren=['roadside-projection','roadside-texture-projection','roadside-core-renderer','roadside-hd-v2'];
for(const options of [{full:true},{files:['crime-rush/engine/roadside/sites.js']},{files:['crime-rush-library/roadside/service-model.js']}]){
 const selected=select(options);
 for(const name of ['roadside-service',...roadsideChildren])assert.equal(selected.filter(s=>s===name).length,1,name);
 assert.ok(suiteArgs('roadside-service',selected).includes('--service-only'));
 for(const name of roadsideChildren)assert.equal(suiteArgs(name,selected).length,name==='roadside-core-renderer'?2:1);
}
assert.equal(suiteArgs('roadside-service',['roadside-service']).length,1);
for(const missing of roadsideChildren)assert.equal(suiteArgs('roadside-service',['roadside-service',...roadsideChildren.filter(n=>n!==missing)]).length,1);

// Delegate HD v3 hashing only when the canonical architecture suite is scheduled.
assert.ok(suiteArgs('roadside-core-renderer',select({full:true})).includes('--roadside-hashes-covered'));
assert.equal(suiteArgs('roadside-core-renderer',['roadside-core-renderer']).length,1);
assert.equal(suiteArgs('roadside-service',['roadside-service','architecture']).length,1);

// Road Model historically includes Roadside Service and its four children.
for(const options of [{full:true},{files:['crime-rush/engine/world/surface-state.js']},{files:['crime-rush-library/roadside/service-model.js']}]){
 const selected=select(options);
 assert.ok(suiteArgs('road-model',selected).includes('--road-model-only'));
 assert.ok(suiteArgs('roadside-service',selected).includes('--service-only'));
}
assert.equal(suiteArgs('road-model',['road-model']).length,1);
assert.equal(suiteArgs('road-model',select({files:['ROADMAP.md'],targetedRoad:true})).length,1);
for(const missing of ['roadside-service',...roadsideChildren])assert.equal(suiteArgs('road-model',['road-model',...['roadside-service',...roadsideChildren].filter(n=>n!==missing)]).length,1);

// Roadside runtime changes cover geometry, dialogue, economy, hitbox and mission.
for(const file of ['crime-rush/engine/roadside/sites.js','crime-rush-library/presets/service-sites.js','crime-rush-library/roadside/service-model.js']){
 const selected=select({files:[file]});
 for(const name of ['architecture','road-model','roadside-service',...roadsideChildren,'roadside-performance-metrics','dialogue-model','dialogue-lab-fixtures','economy-model','scene-model','hitbox','driving-state'])assert.equal(selected.filter(s=>s===name).length,1,file+': '+name);
 assert.ok(suiteArgs('road-model',selected).includes('--road-model-only'));
 assert.ok(suiteArgs('roadside-service',selected).includes('--service-only'));
 assert.ok(suiteArgs('roadside-core-renderer',selected).includes('--roadside-hashes-covered'));
}

// Shared dialogue/economy changes require all integration owners, even in draft CI.
for(const file of ["crime-rush/engine/dialogue/model.js","crime-rush/engine/dialogue/view.js","crime-rush/engine/dialogue/phone.js","crime-rush/engine/dialogue/dialogue.css","crime-rush/engine/economy/model.js","crime-rush/engine/gameplay/roadside-live.js","crime-rush/project/dialogues/fuelman.js","crime-rush/project/dialogues/lab-fixtures.js","crime-rush/project/economy.js","crime-rush/project/dialogues.js"]){
 const selected=select({files:[file]});
 assert.deepEqual(selected,full,file);
 for(const name of ['dialogue-model','dialogue-lab-fixtures','economy-model','roadside-service','responsive-hud','driving-state'])assert.equal(selected.filter(s=>s===name).length,1,file+': '+name);
}

// Package 8: lighting, projection and shared renderer dependencies.
for(const file of ["crime-rush/engine/vehicles/lighting-runtime.js","crime-rush/engine/vehicles/lighting-passport.js","crime-rush/engine/vehicles/lighting-masks.js","crime-rush/engine/world/road-light-projection.js","crime-rush/engine/vehicles/renderer.js","crime-rush/engine/renderer/renderer.js","crime-rush/engine/assets/manager.js","crime-rush/engine/atmosphere/headlights.js","crime-rush-library/vehicles/standards/t1.json","crime-rush-library/vehicles/catalog.js"]){
 const selected=select({files:[file]});
 for(const name of (file.includes('/world/road-light-projection')?['road-light-projection','asset-manager','resource-loader','architecture']:["vehicle-lighting","lighting-passport","lighting-masks","road-light-projection","asset-manager","resource-loader","architecture"]))assert.equal(selected.filter(s=>s===name).length,1,file+': '+name);
}

// Package 9: editor entry points and shared dependencies retain all four LAB unit owners.
for(const file of ["crime-rush/scene-lab/index.html","crime-rush/scene-lab/driving/index.html","crime-rush/scene-lab/road/index.html","crime-rush/vehicle-lab/index.html","crime-rush/mission-lab/index.html","crime-rush/engine/ui/editor-snapshot.js","crime-rush/engine/scenes/scene-model.js","crime-rush/engine/animations/breathing.js","crime-rush/engine/storage/scene-store.js","crime-rush/project/sandbox-menu.js"]){
 const selected=select({files:[file]});
 for(const name of ['scene-model','editor-snapshot','animation-clip','sandbox-navigation','architecture','resource-loader'])assert.equal(selected.filter(n=>n===name).length,1,file+': '+name);
}

// Package 10: shared mobile code and diagnostic helpers retain the full unit gate.
for(const file of ["crime-rush/engine/core/orientation.js","crime-rush/engine/ui/mobile-platform.js","crime-rush/tests/mobile-diagnostics.cjs","crime-rush/tests/mobile-platform.cjs","crime-rush/tests/mobile-webkit.cjs","crime-rush/tests/mobile-selection.cjs","crime-rush/tests/responsive-hud.test.cjs"]){
 const selected=select({files:[file]});
 assert.equal(selected.length,45,file);
 assert.equal(new Set(selected).size,45,file);
 for(const name of ['responsive-hud','input-state','architecture'])assert.ok(selected.includes(name),file+': '+name);
}

// Package 11: mission and performance owners remain unique; T1 R13 has an independent Unit owner.
for(const file of ['crime-rush/engine/scenes/mission-model.js','crime-rush/project/manifest.js','crime-rush/tests/native-mission-browser.cjs','crime-rush/engine/core/performance.js']){
 const selected=select({files:[file]});
 for(const name of ['mission','roadside-performance-metrics'])assert.equal(selected.filter(n=>n===name).length,1,file+': '+name);
 assert.equal(new Set(selected).size,selected.length,file);
 assert.equal(selected.filter(n=>n==='t1-r13-drive').length,1,file);
 if(!file.endsWith('/performance.js'))assert.deepEqual(selected,full,file);
}

// Package 12: preserve historical manual aggregation, delegate only with a scheduled child.
for(const options of [{full:true},{files:['README.md']},{files:['ROADMAP.md'],targetedRoad:true},{files:['crime-rush/engine/world/environment.js']},{files:['crime-rush/engine/vehicles/runtime.js']},{files:['crime-rush/tests/t1-r13-drive.test.cjs']},{removed:true},{}]){
 const selected=select(options);
 for(const name of ['mission','t1-r13-drive'])assert.equal(selected.filter(n=>n===name).length,1);
 assert.ok(suiteArgs('mission',selected).includes('--mission-only'));
 assert.equal(suiteArgs('t1-r13-drive',selected).length,1);
}
assert.equal(suiteArgs('mission',['mission']).length,1);
assert.ok(!fs.readFileSync(path.join(__dirname,'../../.github/workflows/browser-release.yml'),'utf8').includes('node crime-rush/tests/t1-r13-drive.test.cjs'));

// REG-03: registry retains standalone coverage and delegates only to scheduled Architecture.
assert.equal(suiteArgs('vehicle-registry',['vehicle-registry']).length,1);
for(const options of [{full:true},{files:['crime-rush/engine/vehicles/runtime.js']},{files:['ROADMAP.md'],targetedRoad:true}]){
 const selected=select(options);
 assert.ok(selected.includes('architecture'));
 assert.ok(suiteArgs('vehicle-registry',selected).includes('--registry-architecture-covered'));
}
