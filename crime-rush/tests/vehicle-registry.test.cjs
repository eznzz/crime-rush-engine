const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const lib=path.resolve(__dirname,'../../crime-rush-library'),V=require(path.join(lib,'vehicles/catalog.js')),U=V.unified;
const s=vm.createContext({});s.window=s;for(const f of ['assets/sprites/registry.js','assets/sprites/catalog.js','assets/sprites/extended-roster.js','presets/race-pairs.js','manifest.js'])vm.runInContext(fs.readFileSync(path.join(lib,f),'utf8'),s);
const context={catalog:s.SPRITE_CATALOG,registry:s.CrimeRushSpriteRegistry,pairs:s.CrimeRushRacePairs},before=JSON.stringify(s.SPRITE_CATALOG),all=U.all(context);
assert.equal(all.length,7);assert.equal(new Set(all.map(d=>d.id)).size,7);assert.equal(V.list().length,2);assert.equal(V.views.length,10);assert.equal(U.standards['T1-SG-1.8'].views.length,10);
for(const p of s.CrimeRushRacePairs){const d=U.resolve(p.car,context);assert.equal(d.owner,p.man);assert.equal(d.renderer,'legacy');assert.equal(d.physicsDonor,p.car);assert.ok(s.SPRITE_CATALOG.characters[p.man]);}
assert.deepEqual(U.nativeModels.map(d=>d.id),['t1-master-white','t1-yaichnitsa']);
for(const d of U.nativeModels){assert.ok(fs.existsSync(path.join(lib,d.passport)));for(const view of d.views){assert.ok(fs.existsSync(path.join(lib,d.bodyPaths[view])));assert.ok(s.CrimeRushResourceManifest.includes(d.bodyPaths[view]));}if(d.renderer==='t1-r13'){const model=JSON.parse(fs.readFileSync(path.join(lib,d.passport)));assert.ok(model);assert.deepEqual(Object.keys(model.views),d.views);assert.equal(d.rearNose,model.rearNose);assert.equal(d.artwork,model.manifest);assert.ok(fs.existsSync(path.join(lib,d.artwork)));assert.equal(d.capabilities.production,false);assert.equal(d.capabilities.mission,true);assert.equal(d.capabilities.sceneLab,true);}}
assert.equal(U.listFor('physicsLab',context).length,7);assert.equal(U.listFor('drivingLab',context).length,7);assert.equal(U.listFor('production',context).length,5);assert.equal(U.listFor('vehicleLab',context).length,2);assert.equal(U.resolve('unknown',context),null);assert.equal(JSON.stringify(s.SPRITE_CATALOG),before);
console.log('Vehicle Registry: seven personal/native models, five unchanged character pairs, revision-specific views, resource paths and capability gates OK');

const contract=JSON.parse(fs.readFileSync(path.join(lib,'vehicles/standards/vehicle-lab-standard.json'))),t1=JSON.parse(fs.readFileSync(path.join(lib,'vehicles/standards/t1.json')));
assert.equal(U.vehicleLabStandard.id,contract.id);assert.equal(U.vehicleLabStandard.version,contract.version);assert.equal(U.typeProfiles.t1.version,t1.typeVersion);assert.equal(U.typeProfiles.t1.referenceHeight,t1.referenceHeight);assert.deepEqual(U.typeProfiles.t1.rearYaw,t1.geometry.rearYaw);assert.deepEqual(U.typeProfiles.t1.views.map(v=>'body-'+v+'.webp'),t1.generationArchive.files);assert.equal(U.typeProfiles.t2.enabled,false);assert.equal(U.typeProfiles.t3.enabled,false);
assert.equal(U.listByFamily('legacy',context).length,5);assert.equal(U.listByFamily('vehicle-lab',context).length,2);for(const d of U.nativeModels){assert.equal(d.standard,contract.id);assert.equal(d.standardVersion,contract.version);assert.equal(d.type,'t1');assert.equal(d.typeVersion,t1.typeVersion);}
const envelope={schemaVersion:1,standard:contract.id,standardVersion:1,type:'t1',typeVersion:1};assert.ok(U.acceptsPassportEnvelope(envelope));assert.ok(U.acceptsPassportEnvelope({schemaVersion:1,standard:'T1-SG-1.8'}));for(const invalid of [{type:'t2'},{typeVersion:2},{standardVersion:2},{standard:'unknown'},{schemaVersion:2}])assert.equal(U.acceptsPassportEnvelope({...envelope,...invalid}),false);console.log('Vehicle Lab Standard contract, legacy family and T1 compatibility OK');

assert.equal(U.resolve('traffic-01',context),null,'traffic must not enter personal roster');assert.equal(U.resolveRenderable('traffic-01',context).family,'legacy');assert.equal(U.resolveRenderable('traffic-01',context).type,'traffic');assert.equal(U.resolveRenderable('t1-master-white',context).family,'vehicle-lab');assert.equal(U.resolveRenderable('missing',context),null);

// Stable resource structure: human docs in docs/, current machine profiles only.
const vehicleRoot=path.join(lib,'vehicles'),standardsRoot=path.join(vehicleRoot,'standards');
assert.deepEqual(fs.readdirSync(vehicleRoot).sort(),['README.md','catalog.js','physics','standards','t1']);
assert.deepEqual(fs.readdirSync(standardsRoot).sort(),['t1.json','vehicle-lab-standard.json']);
for(const name of ['VEHICLE-STANDARD.md','VEHICLE-T1-STANDARD.md'])assert.ok(fs.existsSync(path.join(lib,'docs',name)),name);
assert.ok(!s.CrimeRushResourceManifest.some(p=>p.startsWith('vehicles/t1-sg-')));
for(const d of U.nativeModels){const dir=path.dirname(path.join(lib,d.passport));assert.deepEqual(fs.readdirSync(dir).sort(),['artwork.json','sprites','vehicle.json']);assert.deepEqual(fs.readdirSync(path.join(dir,'sprites')).sort(),t1.generationArchive.files.slice().sort());}
console.log('Current VLS structure: only two canonical T1 models, ten original frames each; historical standards excluded');
