const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');const sourceCache=new Map(),walkCache=new Map();function readSource(file){if(!sourceCache.has(file)){let source=fs.readFileSync(file,'utf8');if(file.endsWith('.html')){const payload=source.match(/<script type="application\/json" id="cr-project-source">([\s\S]*?)<\/script>/);if(payload)source=JSON.parse(payload[1]);}sourceCache.set(file,source);}return sourceCache.get(file);}const root=path.resolve(__dirname,'../..'),read=p=>readSource(path.join(root,p)),ctx=vm.createContext({});ctx.window=ctx;for(const p of ['crime-rush-library/assets/sprites/registry.js','crime-rush-library/assets/sprites/catalog.js','crime-rush-library/assets/sprites/extended-roster.js','crime-rush-library/manifest.js'])vm.runInContext(read(p),ctx);for(const group of [ctx.SPRITE_CATALOG.characters,ctx.SPRITE_CATALOG.vehicles])for(const roles of Object.values(group))for(const f of Object.values(roles))assert.ok(fs.existsSync(path.join(root,'crime-rush-library',f)),f);assert.ok(Array.isArray(ctx.CrimeRushResourceManifest));assert.equal(new Set(ctx.CrimeRushResourceManifest).size,ctx.CrimeRushResourceManifest.length,'duplicate manifest paths');for(const f of ctx.CrimeRushResourceManifest){assert.equal(typeof f,'string');const lib=path.join(root,'crime-rush-library'),resolved=path.resolve(lib,f);assert.ok(resolved.startsWith(lib+path.sep),'manifest path escapes LIBRARY: '+f);assert.ok(fs.existsSync(resolved),f);assert.ok(fs.statSync(resolved).isFile(),f);}function walk(dir){if(!walkCache.has(dir))walkCache.set(dir,fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]));return walkCache.get(dir);}for(const f of walk(path.join(root,'crime-rush')).filter(f=>/\.(js|html|css)$/.test(f)&&!f.includes('/tests/'))){const s=readSource(f);assert.doesNotMatch(s,/(?:\.\.\/)+(?:stance-crime|stance-rush|scene-preview|sprites)\//,f);}for(const dir of ['crime-rush','crime-rush-library'])for(const f of walk(path.join(root,dir)).filter(f=>f.endsWith('.html'))){const s=readSource(f);for(const m of s.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)){const url=m[1].split(/[?#]/)[0];if(!url||/^(?:https?:|data:|#)/.test(url))continue;assert.ok(fs.existsSync(path.resolve(path.dirname(f),url)),f+' -> '+url);}}console.log('Shared library, HTML imports and engine independence OK');

for(const name of ['index.css','theme.css','buttons.css','dialogs.css','navigation.css','responsive.css','menu.js'])assert.ok(fs.existsSync(path.join(root,'crime-rush/engine/ui',name)),name);for(const file of ['crime-rush/modules/garage/index.html','crime-rush/modules/drive/index.html'])assert.match(read(file),/engine\/ui\/index\.css/);console.log('Shared engine pixel UI OK');

{const css=read('crime-rush/engine/ui/interaction.css');assert.match(css,/user-select:none/);assert.match(css,/textarea/);assert.match(css,/user-select:text/);for(const p of ['crime-rush/modules/garage/index.html','crime-rush/modules/drive/index.html','crime-rush/scene-lab/index.html','crime-rush/scene-lab/road/index.html'])assert.match(read(p),/touch-guard\.js(?:\?[^"\s<>]*)?(?=["\s<>])/);}

// Audit literal PNG references and the shared manifest, including root PWA files.
const pngFiles=walk(path.join(root,'crime-rush-library')).filter(f=>/\.png$/i.test(f));const pngNames=new Set(pngFiles.map(f=>path.basename(f)));const libraryRoot=path.join(root,'crime-rush-library');const allSources=['crime-rush','crime-rush-library'].flatMap(d=>walk(path.join(root,d))).concat([path.join(root,'index.html'),path.join(root,'manifest.webmanifest')]);let pngRefs=0;for(const f of allSources.filter(f=>/\.(?:js|html|css|json|webmanifest|svg)$/i.test(f)&&!f.includes('/tests/'))){const source=readSource(f);for(const m of source.matchAll(/["']([a-zA-Z0-9_./-]+\.png)(?:[?#][^"'<>]*)?["']/gi)){const url=m[1];if(/^(?:https?:|data:)/i.test(url))continue;const candidates=[path.resolve(path.dirname(f),url),path.resolve(root,url),path.resolve(libraryRoot,url)];const exists=candidates.some(x=>fs.existsSync(x));assert.ok(exists||(!url.includes('/')&&pngNames.has(url)),f+' -> missing PNG: '+url);pngRefs++;}}for(const f of pngFiles){const rel=path.relative(libraryRoot,f).split(path.sep).join('/');assert.ok(ctx.CrimeRushResourceManifest.includes(rel),'PNG missing from LIBRARY manifest: '+rel);}for(const f of pngFiles.filter(f=>f.includes('/assets/sources/'))){const counterpart=f.replace('/assets/sources/','/assets/webp/').replace(/\.png$/i,'.webp');assert.ok(!fs.existsSync(counterpart),'Redundant PNG/WebP pair: '+f);}console.log('PNG references and duplicate audit OK: '+pngRefs+' literal references, '+pngFiles.length+' PNG files');

// Resolve native resources through the public catalog, not type-prefixed directory guesses.
{
 const catalog=require('../../crime-rush-library/vehicles/catalog.js'),registry=catalog.unified;
 const models=[...registry.nativeModels,...registry.calibrationModels];
 const ids=new Set(),lib=path.join(root,'crime-rush-library'),manifest=new Set(ctx.CrimeRushResourceManifest);
 const resource=p=>{assert.equal(typeof p,'string');const resolved=path.resolve(lib,p);assert.ok(resolved.startsWith(lib+path.sep),p);assert.ok(fs.statSync(resolved).isFile(),p);assert.ok(manifest.has(p),'Unregistered native resource: '+p);return resolved;};
 for(const model of models){assert.ok(!ids.has(model.id),'Duplicate model: '+model.id);ids.add(model.id);assert.equal(registry.resolveCalibration(model.id),model);const passport=JSON.parse(readSource(resource(model.passport)));const art=JSON.parse(readSource(resource(model.artwork)));assert.equal(passport.id,model.id);assert.equal(art.id,model.id);assert.deepEqual(Object.keys(model.bodyPaths).sort(),[...model.views].sort());for(const p of Object.values(model.bodyPaths))resource(p);}
 assert.equal(models.length,23,'Preserve native roster during migration');
 assert.equal(models.filter(m=>m.capabilities.mission).length,14);assert.equal(models.filter(m=>m.capabilities.traffic).length,9);
 for(const [alias,id] of Object.entries(registry.compatibilityAliases)){assert.ok(!ids.has(alias));assert.ok(ids.has(id));assert.equal(registry.resolveCalibration(alias),registry.resolveCalibration(id));}
 assert.equal(registry.canonicalId('t1-master-white-r13'),'classic');assert.equal(registry.canonicalId('t1-yaichnitsa-r5'),'yaichnitsa');
 for(const id of ['constructor','__proto__','toString','unknown-vehicle']){assert.equal(registry.canonicalId(id),id);assert.equal(registry.resolveCalibration(id),null);}
 console.log('Native catalog dynamic resource and compatibility contracts OK');
}

// Resolve Roadside texture roles through the renderer's public contract.
{
 const core=require('../../crime-rush-library/roadside/core-renderer.js');
 assert.ok(core.isActivePack(core.assetPacks.active));
 assert.ok(!core.isActivePack(core.assetPacks.compatibility));
 assert.ok(!core.isActivePack('unknown-pack'));
 const lib=path.join(root,'crime-rush-library'),manifest=new Set(ctx.CrimeRushResourceManifest);
 let checked=0;
 for(const shopType of ['small','big'])for(const id of ['canopy','pylon','pump-1','support-1','shop-'+shopType,'garage'])for(const face of ['road','outer','near','far','roof','underside']){
  const file=core.activeFileFor({id},face,{configuration:{shopType}});
  if(file===null)continue;
  const resolved=path.resolve(lib,'roadside','hd-v2',file),relative=path.relative(lib,resolved).split(path.sep).join('/');
  assert.ok(resolved.startsWith(lib+path.sep),file);
  assert.ok(fs.statSync(resolved).isFile(),file);
  assert.ok(manifest.has(relative),'Unregistered Roadside texture: '+relative);
  checked++;
 }
 const pack=JSON.parse(read('crime-rush-library/roadside/manifest.json'));
 assert.equal(pack.assets.length,32);
 for(const a of pack.assets){const relative='roadside/'+a.file;assert.ok(manifest.has(relative));const bytes=fs.readFileSync(path.join(lib,relative));assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);}
 assert.ok(checked>=40,'Roadside texture coverage unexpectedly reduced');
 console.log('Roadside active texture resolution OK: '+checked+' role mappings');
}

// Shared identity must preserve canonical IDs and old persisted selections.
{
 const identity=ctx.CrimeRushSpriteIdentity,registry=ctx.CrimeRushSpriteRegistry;
 const manifest=new Set(ctx.CrimeRushResourceManifest);
 assert.equal(Object.keys(registry.characters).length,17);
 for(const kind of ['characters','vehicles','traffic'])for(const [id,entry] of Object.entries(registry[kind])){
  assert.equal(identity.canonicalId(kind,id),id);
  assert.equal(identity.label(kind,id),entry.label);
  if(entry.legacyId)assert.equal(identity.canonicalId(kind,entry.legacyId),id);
 }
 for(const [alias,id] of Object.entries({gubernator:'governor',tosha08:'tosha','alex-tan':'alex'}))assert.equal(identity.canonicalId('characters',alias),id);
 for(const id of ['constructor','__proto__','toString','unknown-character'])assert.equal(identity.canonicalId('characters',id),null);
 assert.equal(identity.canonicalId('unknown','alex'),null);
 assert.deepEqual(Object.keys(registry.characters).sort(),Object.keys(ctx.SPRITE_CATALOG.characters).sort());
 for(const [id,poses] of Object.entries(ctx.SPRITE_CATALOG.characters))for(const role of ['man','man-front','man-side']){
  const resource=poses[role];assert.equal(typeof resource,'string',id+'/'+role);assert.ok(manifest.has(resource),resource);
 }
 console.log('Character identity, compatibility and pose resource contracts OK');
}

// Migration plan is checked against the live native catalog, without changing runtime IDs.
{
 const plan=JSON.parse(read('crime-rush-library/vehicles/migration-map.json'));
 const registry=require('../../crime-rush-library/vehicles/catalog.js').unified;
 const models=[...registry.nativeModels,...registry.calibrationModels];
 assert.equal(plan.schemaVersion,1);assert.equal(plan.models.length,models.length);
 assert.equal(new Set(plan.models.map(m=>m.id)).size,models.length);
 assert.equal(new Set(plan.models.map(m=>m.to)).size,models.length);
 for(const row of plan.models){const model=registry.resolveCalibration(row.id);assert.ok(model,row.id);assert.match(row.to,/^vehicles\/models\/[a-z0-9]+(?:-[a-z0-9]+)*$/);assert.equal(model.passport,(['active-copy','cleaned'].includes(row.status)||plan.status==='applied'?row.to:row.from)+'/vehicle.json');assert.ok(fs.existsSync(path.join(libraryRoot,model.passport)));if(row.status==='cleaned')assert.ok(!fs.existsSync(path.join(libraryRoot,row.from)),row.from);}
 assert.ok(['planned-not-applied','in-progress','applied'].includes(plan.status));
 console.log('Native vehicle migration plan coverage OK');
}

// Historical LAB URLs must remain redirects to the canonical workspace, not obsolete scripts.
assert.ok(fs.existsSync(path.join(root,'crime-rush/vehicle-lab/index.html')));
for(const [file,id] of [['legacy.html','classic'],['t1-r12-review.html','classic'],['t1-r5-artwork.html','yaichnitsa']]){
 const s=read('crime-rush/vehicle-lab/'+file);
 assert.ok(s.includes('location.replace("index.html?vehicle='+id+'")'),file);
 assert.doesNotMatch(s,/<script\b[^>]*\bsrc=/,file);
}
for(const file of ['vehicle-lab/index.html','scene-lab/driving/index.html']){
 const s=read('crime-rush/'+file);
 assert.match(s,/engine\/ui\/lab-workspace\.js/,file);
 assert.match(s,/engine\/ui\/lab-workspace\.css/,file);
}
console.log('Historical LAB routes and shared workspace contract OK');

// Native workspace does not bootstrap the historical compositor; the shared ZIP API exposes only its canonical name.
{const source=read('crime-rush/vehicle-lab/index.html');
 assert.doesNotMatch(source,/t1-r11\/(?:calibration|render)\.js/);
 assert.match(source,/engine\/vehicles\/renderer\.js/);
 const context=vm.createContext({TextEncoder,TextDecoder,Uint8Array,Uint32Array,DataView,Map,Blob});
 vm.runInContext(read('crime-rush/engine/vehicles/vehicle-zip.js'),context);
 assert.equal(context.T1Zip,undefined);
 assert.equal(typeof context.CrimeRushVehicleZip.unpack,'function');
 assert.equal(typeof context.CrimeRushVehicleZip.pack,'function');
}

// Retired implementation copies must not reappear in the active ENGINE.
const retiredVehicleModules=['t1-r11/side-wheels.js','t1-r11/zip.js','t1-r11/garage-preview.js','t1-r13/drive-preview.js',...['adapter','calibration','drive-preview','render'].map(name=>'t1-r11/'+name+'.js'),'t1-r12/'+'review.js'];
for(const name of retiredVehicleModules){
 assert.ok(!fs.existsSync(path.join(root,'crime-rush/engine/vehicles',name)),name);
}
for(const file of ['modules/drive/index.html','scene-lab/index.html','vehicle-lab/index.html','mission.html']){
 const source=read('crime-rush/'+file);
 assert.match(source,/engine\/vehicles\/side-wheels\.js/,file);
 assert.match(source,/engine\/vehicles\/renderer\.js/,file);
 for(const name of retiredVehicleModules)assert.ok(!source.includes(name),file+' -> '+name);
}
assert.match(read('crime-rush/vehicle-lab/index.html'),/engine\/vehicles\/vehicle-zip\.js/);
assert.match(read('crime-rush/modules/garage/index.html'),/engine\/vehicles\/garage-preview\.js/);
assert.match(read('crime-rush/engine/vehicles/garage-preview.js'),/\['side-wheels\.js','CrimeRushSideWheels'\]/);
assert.match(read('crime-rush/engine/vehicles/garage-preview.js'),/\['renderer\.js','CrimeRushVehicleRenderer'\]/);
const canonicalRenderer=read('crime-rush/engine/vehicles/renderer.js');
assert.match(canonicalRenderer,/root\.CrimeRushVehicleRenderer=api;/);
assert.equal(typeof require('../engine/vehicles/renderer.js').createInstance,'function');
console.log('Nine historical implementation copies retired; canonical entry points verified');

// LIBRARY's catalogue must bootstrap without ENGINE files.
for(const [local,engine] of [['interaction.css','ui/interaction.css'],['touch-guard.js','input/touch-guard.js']]){
 assert.equal(read('crime-rush-library/support/'+local),read('crime-rush/engine/'+engine),'Shared mobile contract drift: '+local);
}
for(const match of read('crime-rush-library/index.html').matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)){
 assert.doesNotMatch(match[1],/\.\.\/crime-rush\//,'LIBRARY cannot bootstrap from ENGINE');
}

// Disconnected Vehicle Lab editors are retired; historical copies remain in Git.
for(const name of ["workspace.js","calibration-editor.js","manager.js","t1-r12-review.js","t1-r5-artwork.js"]){
 assert.ok(!fs.existsSync(path.join(root,'crime-rush/vehicle-lab',name)),'Retired Vehicle Lab editor: '+name);
}
for(const name of ['workspace.js','calibration-editor.js']){
 assert.ok(fs.existsSync(path.join(root,'crime-rush/scene-lab/driving',name)),'Active Driving Lab module: '+name);
}
const vehicleLabSource=read('crime-rush/vehicle-lab/index.html');
assert.match(vehicleLabSource,/src="vehicle-workspace\.js\?/);
assert.match(vehicleLabSource,/src="vehicle-editor\.js\?/);
console.log('Retired Vehicle Lab editors and active Driving Lab modules verified');

assert.match(read('crime-rush/scene-lab/driving/index.html'),/src="vehicle-editor\.js\?/);
assert.match(read('crime-rush/vehicle-lab/vehicle-workspace.js'),/root\.CrimeRushVehicleWorkspace=api;/);

// Mission and Scene Lab must bootstrap the canonical runtime without the old compositor.
for(const file of ['mission.html','scene-lab/index.html']){
 const s=read('crime-rush/'+file);assert.doesNotMatch(s,/engine\/vehicles\/t1-r11\//);assert.match(s,/engine\/vehicles\/runtime\.js/);
}
for(const file of ['engine/renderer/renderer.js','modules/drive/driving-lab.js']){
 const s=read('crime-rush/'+file);assert.doesNotMatch(s,/CrimeRushT1DrivePreview/);assert.match(s,/CrimeRushVehicleRenderer/);
}

// E.14: internal consumers use canonical exports; retired aliases are checked by the global production scan below.
for(const [file,required] of [
 ['engine/vehicles/runtime.js',['CrimeRushVehicleRenderer']],
 ['vehicle-lab/vehicle-workspace.js',['CrimeRushVehicleRenderer','CrimeRushVehicleZip']],
 ['vehicle-lab/vehicle-editor.js',['CrimeRushVehicleRenderer','CrimeRushVehicleWorkspace']],
 ['scene-lab/driving/vehicle-editor.js',['CrimeRushVehicleRenderer']]
]){
 const source=read('crime-rush/'+file);
 for(const name of required)assert.ok(source.includes(name),file+' missing '+name);
}

// Owner acceptance corrections: render-only arch exclusion and reduced limiter shake.
assert.match(read('crime-rush/engine/vehicles/renderer.js'),/showArch=showArch&&!\['classic','solyanka','kremovaya'\]/);
assert.match(read('crime-rush/engine/renderer/renderer.js'),/\?0:\.4\*speedShakeIntensity/);

for(const name of ['stance-rush','final-games'])assert.ok(!fs.existsSync(path.join(root,name)),name+' must remain retired');

// Active drive and LAB consumers must not depend on historical renderer globals.
for(const file of ['modules/drive/adapter.js','modules/drive/road-preview-runtime.js','scene-lab/driving/editor.js','scene-lab/roadside/editor.js']){const source=read('crime-rush/'+file);assert.match(source,/CrimeRushVehicleRenderer/);}

// E.16–E.19: no historical runtime globals anywhere in active production JS/HTML.
const retiredRuntimeConsumers=[];
for(const dir of ['crime-rush','crime-rush-library'])for(const file of walk(path.join(root,dir)).filter(f=>/\.(js|html)$/.test(f)&&!f.includes('/tests/'))){const aliases=[...new Set(readSource(file).match(/\b(?:CrimeRushT1R13Drive|CrimeRushR13Workspace|T1Zip)\b/g)||[])];if(aliases.length)retiredRuntimeConsumers.push({file:path.relative(root,file),aliases});}
assert.deepEqual(retiredRuntimeConsumers,[],'All retired runtime consumers: '+JSON.stringify(retiredRuntimeConsumers));

// L.1/L.2: retired historical drive bootstrap must not return.
assert.ok(!fs.existsSync(path.join(root,'crime-rush/modules/drive/runtime.js')));
assert.doesNotMatch(read('crime-rush/modules/drive/index.html'),/<script\b[^>]*src="runtime\.js(?:[?\"])/);
for(const dir of ['crime-rush','crime-rush-library'])for(const file of walk(path.join(root,dir)).filter(f=>/\.(js|html)$/.test(f)&&!f.includes('/tests/'))){
 const source=readSource(file);
 assert.doesNotMatch(source,/\bCrimeRushDrive\b|\bSpriteLibrary\s*\.\s*(?:driveSetup|driveSelect|driveInitialize)\b/,file);
}

// L.1: Garage only registers character resources; vehicle bodies belong to native runtime.
assert.match(read('crime-rush/modules/garage/index.html'),/SpriteLibrary\.setupCharacters\(ASSETS,library\)/);
assert.doesNotMatch(read('crime-rush/assets/sprites/library.js'),/\bstaticSetup\b|defaultGarageVehicle/);

// L.1: retired precomposed vehicle loaders must not return.
for(const dir of ['crime-rush','crime-rush-library'])for(const file of walk(path.join(root,dir)).filter(f=>/\.(js|html)$/.test(f)&&!f.includes('/tests/'))){
 const source=readSource(file);
 assert.doesNotMatch(source,/\bSpriteLibrary\s*\.\s*(?:loadRareTraffic|friendModels|readyFriendModels|prefetchDrive|driveFrame|vehicleLabel|staticSetup)\b/,file);
}
assert.doesNotMatch(read('crime-rush/assets/sprites/library.js'),/\b(?:driveManifest|rareTrafficKeys|loadRareTraffic|prefetchDrive|driveFrame|readyFriendModels|friendModels)\b/);
assert.match(read('crime-rush/modules/drive/road-preview-runtime.js'),/CrimeRushVehicleRegistry\.friendModels/);

// L.2: road projection is canonical, independent of legacy precomposed sprite dimensions.
assert.equal(require('../engine/world/projection-state.js').vehicleReferenceHeight,204);
assert.doesNotMatch(read('crime-rush/assets/sprites/library.js'),/\b(?:activeDrive|driveReferenceHeight|drivePlayerHeight|driveGroundOffset|staticCarHeight|normalizedCars)\b/);
const retiredProjectionConsumers=[];
for(const dir of ['crime-rush','crime-rush-library'])for(const file of walk(path.join(root,dir)).filter(f=>/\.(js|html)$/.test(f)&&!f.includes('/tests/'))){const matches=readSource(file).match(/\bSpriteLibrary\s*\.\s*(?:driveReferenceHeight|drivePlayerHeight|driveGroundOffset|staticCarHeight)\b/g);if(matches)retiredProjectionConsumers.push({file:path.relative(root,file),matches:[...new Set(matches)]});}
assert.deepEqual(retiredProjectionConsumers,[],'All retired projection API consumers');

// L.2: Garage uses only native vehicle selection and mission departure.
assert.doesNotMatch(read('crime-rush/modules/garage/index.html'),/\b(?:nativeGarageMode|warmMissionDeparture|CrimeRushPrepareGarageDeparture|CrimeRushRacePairs)\b|\blibrary\.vehicles\b/);

// L.4: retired discovery and renderer implementation must not return.
{const catalog=read('crime-rush-library/vehicles/catalog.js'),runtime=read('crime-rush/engine/vehicles/runtime.js'),scene=read('crime-rush/engine/scenes/scene-model.js');assert.doesNotMatch(catalog,/\b(?:legacyModels|r11Models|publishedDefinitions|definitionFor|createRegistry)\b|T1-SG-1\.6/);assert.doesNotMatch(runtime,/renderer\s*===\s*['"]legacy|\bpixelSnap\b/);assert.doesNotMatch(scene,/Object\.entries\(catalog\.vehicles\)/);}

// L.5: precomposed vehicles must not re-enter sprite runtime discovery.
assert.deepEqual(Object.keys(ctx.SPRITE_CATALOG.vehicles),[]);

// L.5: default animation configuration uses native vehicles, never a precomposed sprite.
{const config=vm.createContext({});config.window=config;vm.runInContext(read('crime-rush/modules/animations/config.js'),config);const registry=require('../../crime-rush-library/vehicles/catalog.js').unified;for(const stage of Object.values(config.CrimeRushAnimations)){assert.ok(registry.resolve(stage.nativeVehicle)?.capabilities.mission);assert.equal(stage.vehicle,undefined);}}

// L.5 final: no historical precomposed art or archive URL in active runtime.
assert.equal(ctx.CrimeRushResourceManifest.filter(p=>/^assets\/sprites\/(vehicles|traffic)\//.test(p)).length,0);
for(const dir of ['crime-rush','crime-rush-library'])for(const file of walk(path.join(root,dir)).filter(f=>/\.(js|html|css|json)$/.test(f)&&!f.includes('/tests/'))){assert.doesNotMatch(readSource(file),/assets\/sprites\/(?:vehicles|traffic)\/|archive\/legacy-vehicle-sprites\//,file);}
