const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{groups,plan,matrix}=require('../../tools/ci-plan.cjs');
const all=Object.keys(groups),flat=Object.values(groups).flat();
assert.equal(flat.length,25);assert.equal(new Set(flat).size,25);
for(const s of flat)assert.ok(fs.existsSync(path.join(__dirname,s+'.cjs')),s);
const known=['README.md','crime-rush-library/vehicles/models/solyanka/vehicle.json','crime-rush-library/vehicles/t3/solyanka/vehicle.json','crime-rush-library/assets/sprites/characters/alex-vo/side.webp','crime-rush/engine/world/environment.js'];
for(const f of known)assert.equal(plan({files:[f],forceFull:true}).mode,'full');
assert.deepEqual(plan({draft:true,files:['README.md']}),{mode:'core',groups:['core']});
for(const f of known.slice(1)){const p=plan({draft:true,files:[f]});assert.equal(p.mode,'targeted');assert.ok(p.groups.includes('core')&&p.groups.includes('mission')&&p.groups.includes('labs'));assert.ok(matrix(p).include.find(x=>x.group.startsWith('mission-')).functional);}
for(const f of ['crime-rush-library/manifest.js','crime-rush-library/vehicles/catalog.js','.github/workflows/browser-release.yml','crime-rush/tests/mission.test.cjs','unknown','final-games/stance-rush/file'])assert.deepEqual(plan({draft:true,files:[f]}),{mode:'full',groups:all});
assert.equal(plan({draft:true,files:[]}).mode,'full');assert.ok(matrix(plan({forceFull:true})).include.every(x=>!x.functional));
console.log('CI plan: 25 unique browser suites, PR component targeting, unknown paths fail closed, main full gate OK');

const fullMatrix=matrix(plan({forceFull:true})).include;assert.equal(fullMatrix.length,8);assert.deepEqual(fullMatrix.filter(x=>x.group.startsWith('mission-')).map(x=>x.model),['classic','yaichnitsa']);assert.equal(fullMatrix.filter(x=>x.suites.includes('native-mission-browser')).length,2);

assert.equal(plan({draft:true,files:['README.md','crime-rush-library/manifest.js']}).mode,'full');
assert.equal(plan({draft:true,files:['README.md','crime-rush-library/vehicles/t3/solyanka/vehicle.json']}).mode,'targeted');
assert.deepEqual(matrix(plan({draft:true,files:['README.md']})).include.map(x=>x.group),['core']);
assert.ok(matrix(plan({draft:true,files:[known[1]]})).include.filter(x=>x.group.startsWith('mission-')).every(x=>x.functional));
assert.ok(matrix(plan({files:[known[1]]})).include.every(x=>!x.functional));

// Deletion and rename (represented as deletion + addition) must run the full gate even for otherwise targeted paths.
for(const file of known){const p=plan({draft:true,files:[file],removed:true});assert.deepEqual(p,{mode:'full',groups:all});assert.ok(matrix(p).include.every(x=>!x.functional));}

for(const file of ['crime-rush-library/vehicles/models/bus-pazik/sprites/body-side-90.webp','crime-rush-library/vehicles/models/classic/artwork.json']){const p=plan({draft:true,files:[file]});assert.equal(p.mode,'targeted');for(const group of ['core','labs','world','mission','performance'])assert.ok(p.groups.includes(group));assert.equal(plan({draft:true,files:[file],removed:true}).mode,'full');}

assert.equal(fullMatrix.find(x=>x.group==='new-vehicle-missions').suites,'new-vehicles-mission-browser');

for(const file of known)assert.deepEqual(plan({draft:false,files:[file]}),{mode:'full',groups:all});

for(const file of ['crime-rush/engine/roadside/sites.js','crime-rush/engine/core/performance.js']){const p=plan({draft:true,files:[file]});assert.equal(p.mode,'targeted');assert.ok(p.groups.includes('world')&&p.groups.includes('performance'));}

const roadScope=require('../../tools/road-scope.cjs');
const labeled={draft:true,labels:[{name:'ci: targeted-road'}]};
assert.equal(roadScope.active(labeled),true);
assert.equal(roadScope.active({...labeled,draft:false}),false);
assert.equal(roadScope.active({draft:true,labels:[]}),false);
assert.equal(roadScope.active(null),false);
assert.doesNotThrow(()=>roadScope.assertScope({files:roadScope.allowedPaths,removed:false}));
assert.throws(()=>roadScope.assertScope({files:['unknown.js'],removed:false}),/Outside targeted scope/);
assert.throws(()=>roadScope.assertScope({files:['ROADMAP.md'],removed:true}),/Deletion or rename/);
assert.throws(()=>roadScope.assertScope({files:['ROADMAP.md','unknown.js'],removed:false}),/Outside targeted scope/);
assert.throws(()=>roadScope.assertScope({files:['ROADMAP.md\nunknown.js'],removed:false}),/Outside targeted scope/);

const roadBrowserSuites=['render-startup-browser','driving-workspace-browser','simple-traffic-browser','world-atmosphere-browser','vehicle-registry-browser','native-mission-browser'];
for(const file of roadScope.allowedPaths){
 const normal=plan({draft:true,files:[file]});
 const road=plan({draft:true,files:[file],targetedRoad:true});
 for(const group of normal.groups)assert.ok(road.groups.includes(group),file+': '+group);
 const jobs=matrix(road).include;
 const scheduled=jobs.flatMap(job=>job.suites.split(' '));
 for(const suite of roadBrowserSuites)assert.ok(scheduled.includes(suite),file+': '+suite);
 for(const suite of new Set(scheduled))assert.equal(scheduled.filter(s=>s===suite).length,suite==='native-mission-browser'?2:1);
 const missions=jobs.filter(job=>job.group.startsWith('mission-'));
 assert.deepEqual(missions.map(job=>job.model),['classic','yaichnitsa']);
 assert.ok(missions.every(job=>job.functional===(road.mode!=='full')));
}
assert.equal(plan({draft:true,files:['ROADMAP.md'],targetedRoad:true}).mode,'targeted');
assert.equal(plan({draft:true,files:['ROADMAP.md']}).mode,'core');
for(const options of [{draft:false},{draft:true,forceFull:true},{draft:true,removed:true}]){
 const p=plan({...options,files:['ROADMAP.md'],targetedRoad:true});
 assert.equal(p.mode,'full');
 assert.ok(matrix(p).include.every(job=>!job.functional));
}

assert.ok(!roadScope.allowedPaths.includes('.github/workflows/targeted-road.yml'));
assert.throws(()=>roadScope.assertScope({files:['.github/workflows/targeted-road.yml'],removed:false}),/Outside targeted scope/);

// Roadside changes must exercise both labs, dialogue, mobile and both native mission models.
for(const file of ['crime-rush/engine/roadside/sites.js','crime-rush-library/presets/service-sites.js','crime-rush-library/roadside/service-model.js']){
 const jobs=matrix(plan({draft:true,files:[file]})).include;
 const names=jobs.flatMap(j=>j.suites.split(' '));
 for(const name of ['driving-workspace-browser','scene-lab-browser','dialogue-roadside-browser','city-station-transition-browser','mobile-webkit','mobile-platform'])assert.equal(names.filter(n=>n===name).length,1,file+': '+name);
 assert.deepEqual(jobs.filter(j=>j.suites==='native-mission-browser').map(j=>j.model),['classic','yaichnitsa']);
}

// Shared dialogue/economy changes retain mobile engines and full mission benchmarks.
for(const file of ["crime-rush/engine/dialogue/model.js","crime-rush/engine/dialogue/view.js","crime-rush/engine/dialogue/phone.js","crime-rush/engine/dialogue/dialogue.css","crime-rush/engine/economy/model.js","crime-rush/engine/gameplay/roadside-live.js","crime-rush/project/dialogues/fuelman.js","crime-rush/project/dialogues/lab-fixtures.js","crime-rush/project/economy.js","crime-rush/project/dialogues.js"]){
 const p=plan({draft:true,files:[file]});
 assert.equal(p.mode,'full',file);
 const jobs=matrix(p).include;
 const names=jobs.flatMap(j=>j.suites.split(' '));
 for(const name of ['dialogue-roadside-browser','driving-workspace-browser','scene-lab-browser','mobile-platform','mobile-webkit'])assert.equal(names.filter(n=>n===name).length,1,file+': '+name);
 for(const model of ['classic','yaichnitsa'])assert.equal(jobs.filter(j=>j.model===model&&j.suites==='native-mission-browser'&&!j.functional).length,1,file+': '+model);
 assert.ok(jobs.some(j=>j.group==='mobile'&&j.browsers==='chromium webkit'),file);
}

// Package 8: lighting edits retain raster, startup, mobile and performance owners.
for(const file of ["crime-rush/engine/vehicles/lighting-runtime.js","crime-rush/engine/vehicles/lighting-passport.js","crime-rush/engine/vehicles/lighting-masks.js","crime-rush/engine/world/road-light-projection.js","crime-rush/engine/vehicles/renderer.js","crime-rush/engine/renderer/renderer.js","crime-rush/engine/assets/manager.js","crime-rush/engine/atmosphere/headlights.js","crime-rush-library/vehicles/standards/t1.json","crime-rush-library/vehicles/catalog.js"]){
 for(const draft of [true,false]){
  const p=plan({draft,files:[file]}),jobs=matrix(p).include,names=jobs.flatMap(j=>j.suites.split(' '));
  for(const name of ["render-startup-browser","lighting-masks-browser","lighting-emission-browser","road-light-projection-browser","lighting-performance-browser","mobile-webkit","mobile-platform"])assert.equal(names.filter(n=>n===name).length,1,file+': '+name);
  for(const model of ['classic','yaichnitsa'])assert.equal(jobs.filter(j=>j.model===model&&j.suites==='native-mission-browser'&&j.functional===(p.mode!=='full')).length,1,file+': '+model);
  assert.ok(jobs.some(j=>j.group==='core'&&j.browsers==='chromium webkit'));
  if(!draft)assert.equal(p.mode,'full');
 }
}

// Package 9: LAB entry points and shared editor dependencies retain all LAB and performance owners.
for(const file of ["crime-rush/scene-lab/index.html","crime-rush/scene-lab/driving/index.html","crime-rush/scene-lab/road/index.html","crime-rush/vehicle-lab/index.html","crime-rush/mission-lab/index.html","crime-rush/engine/ui/editor-snapshot.js","crime-rush/engine/scenes/scene-model.js","crime-rush/engine/animations/breathing.js","crime-rush/engine/storage/scene-store.js","crime-rush/project/sandbox-menu.js"]){
 const p=plan({draft:true,files:[file]});
 const jobs=matrix(p).include,names=jobs.flatMap(j=>j.suites.split(' '));
 for(const name of ['animation-clip-browser','lab-visual-browser','driving-workspace-browser','scene-lab-browser','vehicle-registry-browser','vehicle-lab-r13-browser','t1-r13-drive-browser','lighting-performance-browser','suspension-performance-browser','wheel-performance-browser','mobile-webkit'])assert.equal(names.filter(n=>n===name).length,1,file+': '+name);
 assert.deepEqual(jobs.filter(j=>j.suites==='native-mission-browser').map(j=>j.model),['classic','yaichnitsa']);
 assert.equal(plan({draft:false,files:[file]}).mode,'full');
}

// Package 10: mobile coverage is retained for world, vehicle and shared mobile changes.
for(const file of ["crime-rush/engine/world/environment.js","crime-rush/engine/vehicles/wheel-runtime.js","crime-rush/engine/vehicles/suspension-runtime.js","crime-rush/engine/core/performance.js","crime-rush-library/vehicles/models/classic/artwork.json","crime-rush/engine/core/orientation.js","crime-rush/engine/ui/mobile-platform.js","crime-rush/tests/mobile-diagnostics.cjs","crime-rush/tests/mobile-platform.cjs","crime-rush/tests/mobile-webkit.cjs","crime-rush/tests/mobile-selection.cjs","crime-rush/tests/responsive-hud.test.cjs"]){
 for(const draft of [true,false]){
  const p=plan({draft,files:[file]}),jobs=matrix(p).include;
  for(const name of ['mobile-selection','mobile-webkit','mobile-platform']){
   const owners=jobs.filter(j=>j.suites.split(' ').includes(name));
   assert.equal(owners.length,1,file+': '+name);
   assert.equal(owners[0].browsers,'chromium webkit');
  }
  if(!draft)assert.equal(p.mode,'full');
 }
}

// Package 11: full mission benchmarks and independent performance owners.
for(const file of ['crime-rush/engine/scenes/mission-model.js','crime-rush/project/manifest.js','crime-rush/tests/native-mission-browser.cjs','crime-rush/engine/core/performance.js'])for(const draft of [true,false]){
 const p=plan({draft,files:[file]}),jobs=matrix(p).include,names=jobs.flatMap(j=>j.suites.split(' '));
 for(const name of ['new-vehicles-mission-browser','lighting-performance-browser','suspension-performance-browser','wheel-performance-browser','city-station-transition-browser'])assert.equal(names.filter(n=>n===name).length,1,file+': '+name);
 assert.equal(names.filter(n=>n==='native-mission-browser').length,2,file);
 for(const model of ['classic','yaichnitsa'])assert.equal(jobs.filter(j=>j.model===model&&j.suites==='native-mission-browser'&&j.functional===(p.mode!=='full')).length,1,file+': '+model);
 if(!draft||!file.endsWith('/performance.js'))assert.equal(p.mode,'full',file);
}

// Package 12.3: source smoke belongs to shards; archive smoke remains independent.
{
 const workflow=require('node:fs').readFileSync(require('node:path').join(__dirname,'../../.github/workflows/browser-release.yml'),'utf8');
 for(const options of [{},{draft:false,files:['README.md']},{draft:true,files:['README.md']}]){
  const owners=matrix(plan(options)).include.filter(j=>j.suites.split(' ').includes('browser-smoke'));
  assert.equal(owners.length,1);
  assert.ok(owners[0].browsers.split(' ').includes('chromium'));
 }
 assert.equal((workflow.match(/node crime-rush\/tests\/browser-smoke\.cjs/g)||[]).length,1);
 assert.ok(workflow.includes('BASE_URL=http://127.0.0.1:8001 ENGINE_ONLY=1 RESOURCE_REQUEST_REPORT=artifacts/extracted-engine-requests.json node crime-rush/tests/browser-smoke.cjs'));
 assert.ok(workflow.includes('BASE_URL=http://127.0.0.1:8002 node crime-rush/tests/library-standalone-browser.cjs'));
 assert.ok(workflow.includes('python3 tools/build-release.py all'));
 assert.ok(workflow.includes('python3 tools/verify-release.py dist'));
 assert.equal((workflow.match(/- run: python3 tools\/(?:verify-t1-|verify-independent-bodies|review-t1-)/g)||[]).length,13);
 assert.ok(!workflow.includes('node crime-rush/tests/t1-r13-drive.test.cjs'));
}

// Manual Release must retain Unit coverage without duplicating automatic PR/main owners.
{
 const workflow=fs.readFileSync(path.join(__dirname,'../../.github/workflows/browser-release.yml'),'utf8');
 const manual=workflow.split('  manual-unit:\n')[1].split('  release:\n')[0];
 assert.ok(manual.includes("if: github.event_name == 'workflow_dispatch'"));
 assert.equal((manual.match(/node tools\/unit-plan\.cjs/g)||[]).length,1);
 assert.ok(workflow.includes('needs: [plan, shards, release, manual-unit]'));
 assert.ok(workflow.includes('if [ "$MANUAL_REQUIRED" = true ]; then test "$MANUAL_UNIT" = success; else test "$MANUAL_UNIT" = skipped; fi'));
 assert.ok(!workflow.includes('node crime-rush/tests/t1-r13-drive.test.cjs'));
 const sprite=fs.readFileSync(path.join(__dirname,'../../.github/workflows/sprite-catalog.yml'),'utf8');
 for(const suite of ['architecture','resource-loader'])assert.ok(sprite.includes("if: github.event_name == 'workflow_dispatch'\n        run: node crime-rush/tests/"+suite+".test.cjs"));
}
