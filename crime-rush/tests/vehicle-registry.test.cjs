const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const lib=path.resolve(__dirname,'../../crime-rush-library'),V=require(path.join(lib,'vehicles/catalog.js')),U=V.unified;
const s=vm.createContext({});s.window=s;for(const f of ['assets/sprites/registry.js','assets/sprites/catalog.js','assets/sprites/extended-roster.js','presets/race-pairs.js','manifest.js'])vm.runInContext(fs.readFileSync(path.join(lib,f),'utf8'),s);
const context={catalog:s.SPRITE_CATALOG,registry:s.CrimeRushSpriteRegistry,pairs:s.CrimeRushRacePairs},before=JSON.stringify(s.SPRITE_CATALOG),all=U.all(context);
assert.equal(all.length,15);assert.equal(new Set(all.map(d=>d.id)).size,15);assert.equal(V.list().length,15);assert.equal(V.views.length,5);assert.equal(U.standards['T1-SG-1.8'].views.length,5);
for(const p of s.CrimeRushRacePairs){assert.equal(U.resolve('legacy:'+p.car,context),null);assert.ok(s.SPRITE_CATALOG.characters[p.man]);}
assert.equal(U.legacyModels,undefined);assert.equal(V.createRegistry,undefined);assert.equal(V.definitionFor,undefined);assert.equal(U.standards['T1-SG-1.6'],undefined);
assert.deepEqual(U.nativeModels.map(d=>d.id),["classic","yaichnitsa","surfer","pobeditel","vasilisa","sputnik","kosmich","police1","niva","kremovaya","kosmich-u","zazik","solyanka","juls","x-car"]);
// Architecture owns these resource checks in CI; standalone registry retains its original coverage.
const architectureCovered=process.argv.includes('--registry-architecture-covered');
if(!architectureCovered)for(const d of U.nativeModels){assert.ok(fs.existsSync(path.join(lib,d.passport)));for(const view of d.views){assert.ok(fs.existsSync(path.join(lib,d.bodyPaths[view])));assert.ok(s.CrimeRushResourceManifest.includes(d.bodyPaths[view]));}if(d.renderer==='t1-r13')assert.ok(fs.existsSync(path.join(lib,d.artwork)));}
for(const d of U.nativeModels){if(d.renderer==='t1-r13'){const model=JSON.parse(fs.readFileSync(path.join(lib,d.passport)));assert.deepEqual(Object.keys(model.views),d.views);assert.equal(d.rearNose,model.rearNose);assert.equal(d.artwork,model.manifest);assert.equal(d.capabilities.production,false);assert.equal(d.capabilities.mission,!d.police);assert.equal(d.capabilities.sceneLab,true);}}
assert.equal(U.listFor('physicsLab',context).length,14);assert.equal(U.listFor('drivingLab',context).length,14);assert.equal(U.listFor('production',context).length,0);assert.equal(U.listFor('vehicleLab',context).length,14);assert.equal(U.resolve('unknown',context),null);assert.equal(JSON.stringify(s.SPRITE_CATALOG),before);
console.log('Vehicle Registry: fifteen personal/native models, four reference character pairs, revision-specific views, resource paths and capability gates OK');

const contract=JSON.parse(fs.readFileSync(path.join(lib,'vehicles/standards/vehicle-standard.json'))),t1=JSON.parse(fs.readFileSync(path.join(lib,'vehicles/standards/t1.json')));
assert.equal(U.vehicleLabStandard.id,contract.id);assert.equal(U.vehicleLabStandard.version,contract.version);assert.equal(U.vehicleStandard.version,contract.version);assert.equal(U.vehicleStandard.referenceHeight,t1.referenceHeight);assert.deepEqual(U.vehicleStandard.rearYaw,t1.geometry.rearYaw);assert.deepEqual(U.vehicleStandard.views.map(v=>'body-'+v+'.webp'),t1.generationArchive.files);assert.deepEqual(Object.keys(U.typeProfiles).sort(),['traffic','vehicles']);
assert.equal(U.listByFamily('legacy',context).length,0);assert.equal(U.listByFamily('vehicle-lab',context).length,15);for(const d of U.nativeModels){assert.equal(d.standard,contract.id);assert.equal(d.standardVersion,contract.version);assert.ok(['vehicles','traffic'].includes(d.type));assert.equal(d.typeVersion,undefined);}
const envelope={schemaVersion:1,standard:contract.id,standardVersion:1,type:'vehicles',id:'classic',sourceId:'classic'};assert.ok(U.acceptsPassportEnvelope(envelope));assert.ok(U.acceptsPassportEnvelope({schemaVersion:1,standard:'T1-SG-1.8'}));for(const invalid of [{type:'traffic'},{standardVersion:2},{standard:'unknown'},{schemaVersion:2}])assert.equal(U.acceptsPassportEnvelope({...envelope,...invalid}),false);console.log('Vehicle Lab Standard contract, legacy family and T1 compatibility OK');

assert.equal(U.resolve('traffic-01',context),null,'traffic must not enter personal roster');assert.equal(U.resolveRenderable('traffic-01',context),null);assert.equal(U.resolveRenderable('classic',context).family,'vehicle-lab');assert.equal(U.resolveRenderable('missing',context),null);

// Stable resource structure: human docs in docs/, current machine profiles only.
const vehicleRoot=path.join(lib,'vehicles'),standardsRoot=path.join(vehicleRoot,'standards');
const modelDirectories=new Set([...U.nativeModels,...U.calibrationModels].map(d=>path.relative(vehicleRoot,path.dirname(path.join(lib,d.passport))).split(path.sep)[0]));
const migrationPlan=JSON.parse(fs.readFileSync(path.join(vehicleRoot,'migration-map.json')));
const compatibilityRoots=new Set(migrationPlan.models.filter(m=>m.status==='active-copy').map(m=>m.from.split('/')[1]));
assert.deepEqual(fs.readdirSync(vehicleRoot).sort(),[...new Set(['README.md','catalog.js','migration-map.json','physics','standards','trfc',...modelDirectories,...compatibilityRoots])].sort());
assert.deepEqual(fs.readdirSync(standardsRoot).sort(),['t1.json','t2.json','t3.json','t4.json','t5.json','t6.json','trfc.json','vehicle-lab-standard.json','vehicle-standard.json']);
for(const name of ['VEHICLE-STANDARD.md','VEHICLE-T1-STANDARD.md'])assert.ok(fs.existsSync(path.join(lib,'docs',name)),name);
assert.ok(!s.CrimeRushResourceManifest.some(p=>p.startsWith('vehicles/t1-sg-')));
for(const d of U.nativeModels){const dir=path.dirname(path.join(lib,d.passport));assert.deepEqual(fs.readdirSync(dir).sort(),['artwork.json','sprites','vehicle.json']);assert.deepEqual(fs.readdirSync(path.join(dir,'sprites')).sort(),t1.generationArchive.files.slice().sort());}
console.log('Current VLS structure: catalog-derived model roots, five original frames each; historical standards excluded');

// Calibration-only models are never exposed to gameplay until approval.
const R=require('../engine/vehicles/renderer.js'),crypto=require('node:crypto');
assert.deepEqual(U.calibrationModels.map(d=>d.id),["bus-pazik","kalinka","priora-blue","kalinka-1","kalinka-2","kalinka-3","prio","bychok"]);
for(const d of [...U.nativeModels.filter(d=>d.status==='calibration-draft'),...U.calibrationModels]){assert.equal(U.resolve(d.id),(d.trafficOnly||d.labOnly)?null:d);assert.equal(U.resolveCalibration(d.id),d);assert.equal(d.capabilities.mission,!d.trafficOnly&&!d.labOnly&&!d.police);assert.equal(d.capabilities.garage,!d.trafficOnly&&!d.labOnly&&!d.police);assert.equal(d.capabilities.drivingLab,!d.trafficOnly&&!d.labOnly&&!d.police);assert.equal(d.capabilities.vehicleLab,!d.trafficOnly&&!d.police);const p=JSON.parse(fs.readFileSync(path.join(lib,d.passport))),a=JSON.parse(fs.readFileSync(path.join(lib,d.artwork)));assert.equal(p.id,d.id);assert.equal(p.type,d.type);assert.equal(p.manifest,d.artwork);assert.equal(p.directory,d.bodyDirectory);assert.equal(p.rearNose,d.rearNose);assert.equal(p.calibrationStatus,'draft');assert.deepEqual(Object.keys(p.views),d.views);R.validateConfig(p);assert.ok(U.acceptsPassportEnvelope({schemaVersion:1,standard:contract.id,standardVersion:1,type:d.type,id:d.id}));assert.deepEqual(fs.readdirSync(path.dirname(path.join(lib,d.passport))).sort(),['artwork.json','sprites','vehicle.json']);assert.deepEqual(fs.readdirSync(path.join(lib,d.bodyDirectory)).sort(),t1.generationArchive.files.slice().sort());for(const v of a.views){const file=d.bodyPaths[v.id],b=fs.readFileSync(path.join(lib,file));assert.equal(b.length,v.bytes);assert.equal(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),v.gitBlobSHA1);assert.ok(s.CrimeRushResourceManifest.includes(file));}for(const view of d.views)assert.ok(Array.isArray(p.views[view].manualArchMask));}
console.log('Independent calibration drafts: exact blob pins, passports, masks, and gameplay capability gates OK');

for(const d of U.calibrationModels){assert.equal(U.resolveRenderable(d.id),d.labOnly?null:d);assert.equal(d.capabilities.traffic,!d.labOnly);assert.equal(U.resolve(d.id),null);}

const readPassport=id=>{const d=U.resolveCalibration(id);assert.ok(d,id);return JSON.parse(fs.readFileSync(path.join(lib,d.passport)));};
assert.equal(readPassport('pobeditel').engineTone,'deep-bass');assert.equal(readPassport('sputnik').engineTone,'bass');

// Priora color variants retain identical mechanical and visual calibration, not identity or artwork paths.
{const read=readPassport;const settings=id=>{const {id:identity,title,manifest,directory,...config}=read(id);return config;};assert.deepEqual(settings('priora-blue'),settings('prio'));}

// Both civilian Priora variants inherit police wheel geometry, without changing plates or lights.
{const read=readPassport,donor=read('police1');for(const id of ['prio','priora-blue']){const car=read(id);assert.deepEqual(car.wheels,donor.wheels);for(const view of Object.keys(donor.views))for(const k of ['wheels','brakes','manualArchMask','outwardOffsetMm'])assert.deepEqual(car.views[view][k],donor.views[view][k],id+' '+view+' '+k);}}

// Owner-approved wheel-specific arch polygons for Surfer.

// Personal candidates are test-enabled, never production; police may also serve as traffic.
for(const id of ["police1","niva","kremovaya","kosmich-u","zazik","solyanka","juls","x-car"]){const d=U.resolve(id,context);assert.ok(d,id);for(const capability of ['mission','garage','drivingLab','physicsLab','sceneLab','vehicleLab'])assert.equal(d.capabilities[capability],id!=='police1'||!['drivingLab','physicsLab','vehicleLab','garage','mission'].includes(capability),id+' '+capability);assert.equal(d.capabilities.production,false,id);assert.equal(d.capabilities.traffic,id==='police1',id);}
assert.equal(U.resolve('bychok',context),null);assert.equal(U.resolveRenderable('bychok',context).capabilities.traffic,true);

assert.ok(!s.SPRITE_CATALOG.characters['redjacket-01']);

// New 2.9/2.10 vehicles use independent copies of Vasilek wheel calibration pending visual acceptance.

assert.deepEqual(U.listFor('traffic',context).map(d=>d.id).sort(),['police1',...U.calibrationModels.map(d=>d.id)].sort());

// Wheel geometry must not overwrite independently calibrated brake-light regions.
for(const id of ['niva','kosmich-u','zazik','bychok']){const car=readPassport(id);for(const v of Object.values(car.views))assert.deepEqual(v.brakes,[],id);}

for(const d of U.listFor('traffic',context)){assert.equal(d.capabilities.sceneLab,true,d.id);for(const cap of ['drivingLab','physicsLab','vehicleLab','garage','mission'])assert.equal(d.capabilities[cap],false,d.id+' '+cap);}

{const policy=require('./vehicle-policy.cjs');for(const cap of ['vehicleLab','drivingLab','physicsLab','garage','mission','sceneLab','traffic']){const expected=cap==='sceneLab'?[...policy.personal,...policy.traffic]:cap==='traffic'?policy.traffic:policy.personal;assert.deepEqual(U.listFor(cap,context).filter(d=>d.family==='vehicle-lab').map(d=>d.id).sort(),[...expected].sort(),cap);}}

{const ids=["niva","zazik","kosmich-u","solyanka","kremovaya","surfer","pobeditel","sputnik","vasilisa","kosmich","bychok","juls","x-car"];for(const id of ids){const d=U.resolveCalibration(id),p=JSON.parse(fs.readFileSync(path.join(lib,d.passport)));for(const v of d.views)assert.deepEqual(p.views[v].manualArchMask,[],id+' '+v);}}

{const stage=JSON.parse(fs.readFileSync(path.join(vehicleRoot,'trfc/trfc-staging.json'),'utf8'));for(const m of stage.models){const d=U.resolveCalibration(m.id);assert.ok(d);for(const v of m.views){assert.ok(Object.values(d.bodyPaths).includes(v.path),v.path);const b=fs.readFileSync(path.join(lib,v.path));assert.equal(b.length,v.bytes);assert.equal(require('node:crypto').createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),v.gitBlobSHA1);}}}

// Unified projection contract and canonical identity.
for(const key of ['wheelProjection','suspensionProjection','contactProjection','lighting'])assert.deepEqual(U.vehicleStandard[key],contract[key],key);
const models=[...U.nativeModels,...U.calibrationModels];
// Total roster size is delegated only when Architecture is scheduled.
if(!architectureCovered)assert.equal(models.length,23);
assert.equal(models.filter(d=>d.type==='vehicles').length,14);
assert.equal(models.filter(d=>d.type==='traffic').length,9);
for(const d of models){assert.equal(d.storageDirectory,'vehicles/models/'+d.id);assert.equal(d.physicsProfile,d.id);assert.deepEqual(d.views,U.vehicleStandard.views);if(!U.nativeModels.includes(d))assert.equal(d.standard,contract.id);}
for(const [alias,id] of Object.entries(U.compatibilityAliases)){assert.equal(U.canonicalId(alias),id);if(!architectureCovered)assert.equal(U.resolveCalibration(alias),U.resolveCalibration(id));}
for(const id of ['pobeditel','yaichnitsa','sputnik']){assert.equal(U.resolve(id,context).family,'vehicle-lab');assert.equal(U.resolve('legacy:'+id,context),null);}
// Metadata must enumerate the actual traffic roster without promoting draft production capability.
{
 const p=JSON.parse(fs.readFileSync(path.join(vehicleRoot,'standards/trfc.json'),'utf8'));
 const actual=[...U.nativeModels,...U.calibrationModels].filter(d=>d.capabilities.traffic);
 assert.equal(p.models.length,9);assert.equal(new Set(p.models.map(m=>m.id)).size,9);
 assert.deepEqual(p.models.map(m=>U.canonicalId(m.id)).sort(),actual.map(d=>d.id).sort());
 for(const m of p.models){const d=U.resolveCalibration(m.id);assert.equal(m.scale,d.trafficScale,m.id);assert.equal(!!m.beacon?.supported,!!d.police,m.id);assert.equal(d.capabilities.production,false,m.id);}
 assert.equal(p.runtimeIntegration.enabled,false);assert.equal(p.runtimeIntegration.nativeTrafficEnabled,true);
 const t6=JSON.parse(fs.readFileSync(path.join(vehicleRoot,'standards/t6.json'),'utf8'));
 assert.equal(t6.calibrationEnabled,true);
 assert.equal(t6.runtimeIntegration.enabled,false);
 const zazik=U.resolveCalibration(t6.referenceVehicle);assert.ok(zazik.capabilities.mission&&zazik.capabilities.vehicleLab);assert.equal(zazik.capabilities.production,false);
}
console.log('Complete TRFC roster and T6 calibration/production metadata verified');

// Owner-approved native identity mapping; ownership does not narrow mission combinations.
const expectedNativeOwners={"classic":[],"yaichnitsa":["schoolboy"],"surfer":["volodya"],"pobeditel":["governor"],"vasilisa":["alex"],"sputnik":["tosha"],"kosmich":["danzel"],"niva":["oldie"],"kremovaya":["alex-vo"],"kosmich-u":["gorry"],"zazik":["jaffrey"],"solyanka":["muscle-bob"],"police1":["traffic-police","traffic-police-2"],"juls":["juls"],"x-car":["no-face"]};
for(const [id,owners] of Object.entries(expectedNativeOwners)){const d=U.resolveCalibration(id);assert.deepEqual(d.ownerIds,owners,id);assert.equal(d.owner,owners[0]??null);for(const owner of owners){assert.ok(s.SPRITE_CATALOG.characters[owner],owner);assert.ok(U.vehiclesForOwner(owner).some(v=>v.id===id));}}
assert.deepEqual(U.vehiclesForOwner('oldie-2').map(d=>d.id),['juls']);
assert.deepEqual(U.vehiclesForOwner('juls').map(d=>d.id),['juls']);
assert.deepEqual(U.vehiclesForOwner('no-face').map(d=>d.id),['x-car']);
assert.equal(U.resolveCalibration('police1').capabilities.mission,false);
for(const [alias,id] of Object.entries({"t1-classic":"classic","t3-vasilisa":"vasilisa","t3-kremovaya":"kremovaya","kosmich-u":"kosmich-u"})){assert.equal(U.canonicalId(alias),id);assert.equal(U.resolveCalibration(alias),U.resolveCalibration(id));}

// L.4: no legacy or arbitrary sprite catalog can enter runtime discovery.
{const fleet=U.listFor('sceneLab',context);assert.equal(fleet.length,23);assert.equal(new Set(fleet.map(d=>d.id)).size,23);assert.equal(fleet.reduce((n,d)=>n+d.views.length,0),115);for(const d of fleet){assert.equal(d.family,'vehicle-lab');assert.equal(U.resolveRenderable(d.id),d);}for(const id of ['legacy:pobeditel','legacy:yaichnitsa','m412-01','traffic-01','traffic-02'])assert.equal(U.resolveRenderable(id,context),null,id);}

// Independent complete donor snapshots, not aliases or shared asset paths.
{
  const donor=readPassport('vasilisa');
  for(const id of ['juls','x-car']){
    const d=U.resolve(id), p=readPassport(id);
    assert.equal(d.physicsDonor, id);
    assert.notEqual(p.manifest, donor.manifest);
    assert.notEqual(p.directory, donor.directory);
  }
}