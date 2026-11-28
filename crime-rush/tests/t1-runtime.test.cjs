const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),base=path.join(root,'crime-rush/engine/vehicles/t1-r11'),lib=path.join(root,'crime-rush-library');
const C=require(path.join(base,'calibration.js'));
const passport=C.validate(JSON.parse(fs.readFileSync(path.join(lib,'vehicles/t1-sg-1.6/vehicle-config.json'),'utf8')));
const project={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'crime-rush/project/manifest.js'),'utf8'),project);
for(const m of project.window.CrimeRushProject.modules){assert.ok(fs.existsSync(path.join(root,'crime-rush',m.entry)),m.id);assert.ok(!/[?#]/.test(m.entry),m.id);if(m.query)assert.equal(new URLSearchParams(m.query).get('t1Preview'),'1');}
const manifest={window:{}};vm.runInNewContext(fs.readFileSync(path.join(lib,'manifest.js'),'utf8'),manifest);for(const id of C.views)for(const ext of ['png','webp']){const name='assets/sprites/vehicles/t1-master-white/body-'+id+'.'+ext;assert.ok(manifest.window.CrimeRushResourceManifest.includes(name),name);assert.ok(fs.existsSync(path.join(lib,name)),name);}
const expected={'rear-05':162,'rear-10':165.5,'rear-15':151,'rear-20':138};
for(const [id,x] of Object.entries(expected))assert.equal(passport.views[id].wheels.find(w=>w.id==='RR').x,x);
function canvas(){const cv={width:600,height:256};const ctx={canvas:cv,calls:[],createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(){}};for(const name of ['save','restore','beginPath','ellipse','fill','translate','scale','moveTo','lineTo','bezierCurveTo','closePath','clip','fillRect','rect','drawImage','clearRect','stroke','strokeRect','arc','fillText'])ctx[name]=function(...a){this.calls.push([name,...a.map(v=>typeof v==='object'?'image':v)]);};cv.getContext=()=>ctx;return cv;}
const scope=vm.createContext({T1Calibration:C,document:{createElement:canvas},URLSearchParams,console});vm.runInContext(fs.readFileSync(path.join(base,'side-wheels.js'),'utf8'),scope);const S=scope.CrimeRushSideWheels;vm.runInContext(fs.readFileSync(path.join(base,'render.js'),'utf8'),scope);vm.runInContext(fs.readFileSync(path.join(base,'drive-preview.js'),'utf8'),scope);
const R=scope.T1CalibratedRenderer,P=scope.CrimeRushT1DrivePreview,im={complete:true,naturalWidth:600};
let checked=0;
for(const id of C.views){const geometry=C.layout(passport,id);for(const speed of [0,5,20,60,140]){const p={F:S.advance(0,speed,.1,passport.wheels.front.tireOuterDiameterMm),R:S.advance(0,speed,.1,passport.wheels.rear.tireOuterDiameterMm)};const ctx=canvas().getContext('2d');const g=R.draw(ctx,im,passport,id,{phase:p,speed,showFx:false,showShadow:false});assert.deepEqual(g,geometry);assert.ok(ctx.calls.every(c=>c.slice(1).every(x=>typeof x!=='number'||Number.isFinite(x))),id);if(id.startsWith('rear')&&speed>0){const staticCtx=canvas().getContext('2d');R.draw(staticCtx,im,passport,id,{phase:0,speed:0,showFx:false,showShadow:false});assert.ok(ctx.calls.length>staticCtx.calls.length,id+' moving marks');}checked++;}}
const speed=50,diameter=550,dt=.01,p1=S.advance(0,speed,dt,diameter);let p2=0;for(let i=0;i<10;i++)p2=S.advance(p2,speed,dt/10,diameter);assert.ok(Math.abs(p1-p2)<1e-9);assert.equal(S.advance(p1,0,dt,diameter),p1);
assert.ok(P.requested('?roadLab=1&drivingLab=1&t1Preview=1'));assert.ok(!P.requested('?roadLab=1&drivingLab=1&t1Preview=1&mission=x'));
console.log('T1 R11: module routes, 18 asset manifest entries, fixed RR coordinates, '+checked+' geometry/motion cases and phase invariance OK');

for(const id of C.views){const rects=P.brakeRects(id,0);assert.equal(rects.length,id.startsWith('rear')?2:0,id);for(const dy of [0,15.4,43.6,C.layout(passport,id).bodyDy])for(const [i,b] of P.brakeRects(id,dy).entries()){const a=rects[i];assert.equal(b[0],a[0]);assert.equal(b[1],a[1]+Math.round(dy));assert.equal(b[2],a[2]);assert.equal(b[3],a[3]);assert.ok(b[0]>=0&&b[1]>=0&&b[0]+b[2]<=600&&b[1]+b[3]<=256);}}
console.log('T1 stop lamps: rear-only lens rectangles and suspension alignment OK');

;(async()=>{
 const V=require(path.join(lib,'vehicles/catalog.js')),d=V.get(V.defaultId);
 assert.equal(d.id,passport.id);assert.equal(d.calibrationRevision,passport.calibrationRevision);
 for(const v of V.views){const p=V.bodyPath(d.id,v);assert.ok(fs.existsSync(path.join(lib,p)),p);assert.ok(manifest.window.CrimeRushResourceManifest.includes(p),p);}
 assert.ok(fs.existsSync(path.join(lib,d.passport)));assert.ok(manifest.window.CrimeRushResourceManifest.includes(d.passport));assert.ok(manifest.window.CrimeRushResourceManifest.includes('vehicles/catalog.js'));
 assert.throws(()=>V.bodyPath(d.id,'unknown'));assert.equal(V.get('unknown'),null);
 for(const bad of ['../bad','/root','x//y','x/../y','https://bad'])assert.throws(()=>V.createRegistry([{...d,passport:bad}]));
 assert.throws(()=>V.createRegistry([d,d]));assert.throws(()=>V.createRegistry([{...d,standard:'unknown'}]));
 // Synthetic second definition proves distinct routing; no fictional production asset is registered.
 const second={...d,id:'test-variant',bodyDirectory:'assets/sprites/vehicles/test-variant',passport:'vehicles/test-variant/vehicle-config.json'};
 const registry=V.createRegistry([d,second]);assert.equal(registry.list().length,2);assert.notEqual(registry.bodyPath(d.id,'rear-00'),registry.bodyPath(second.id,'rear-00'));
 const loads=[],fetches=[],testPassport={...passport,id:second.id};
 const fakeDocument={createElement:canvas};
 class FakeImage{constructor(){this.naturalWidth=600;this.naturalHeight=256;this.complete=true;}set src(url){loads.push(url);this.onload();}}
 const env=vm.createContext({T1Calibration:C,T1CalibratedRenderer:{draw(){}},CrimeRushNativeVehicles:{...registry,defaultId:d.id},document:fakeDocument,Image:FakeImage,URL,fetch:async url=>{fetches.push(url.href);return {ok:true,json:async()=>url.pathname.endsWith('/test-variant/vehicle-config.json')?testPassport:passport};}});
 vm.runInContext(fs.readFileSync(path.join(base,'adapter.js'),'utf8'),env);
 const A=env.CrimeRushT1R11,libURL=new URL('https://example.test/lib/'),first=await A.open(libURL,d.id),other=await A.open(libURL,second.id);
 await Promise.all([first.load('rear-00'),first.load('rear-00'),other.load('rear-00')]);assert.equal(loads.length,2);assert.ok(loads[0].includes('/t1-master-white/'));assert.ok(loads[1].includes('/test-variant/'));assert.equal(fetches.length,2);assert.notEqual(first.frame('rear-00'),other.frame('rear-00'));
 assert.throws(()=>A.create(libURL,passport,registry.get(second.id)));await assert.rejects(A.open(libURL,'unknown'));await assert.rejects(first.load('unknown'));
 console.log('Native vehicle registry: 9 registered resources, path safety, two isolated synthetic runtimes and passport identity OK');
})().catch(e=>{console.error(e);process.exitCode=1;});

;(async()=>{
 const V=require(path.join(lib,'vehicles/catalog.js')),Z=require(path.join(base,'zip.js')),d=V.definitionFor({id:'t1-unit-test',title:'Unit test',owner:'schoolboy'}),def=V.get(V.defaultId),scope={CrimeRushNativeVehicles:V,T1Calibration:C,T1Zip:Z,Blob,TextEncoder};
 vm.runInNewContext(fs.readFileSync(path.join(root,'crime-rush/vehicle-lab/workspace.js'),'utf8'),scope);const W=scope.CrimeRushVehicleWorkspace,c=W.configFromReference(passport,d);
 assert.equal(c.id,d.id);assert.equal(c.owner,'schoolboy');assert.deepEqual(JSON.parse(JSON.stringify(c.wheels)),passport.wheels);assert.deepEqual(JSON.parse(JSON.stringify(c.views)),passport.views);assert.deepEqual(JSON.parse(JSON.stringify(c.suspension)),passport.suspension);
 assert.equal(def.passport,'vehicles/t1/t1-master-white/t1-master-white.json');
 assert.equal(fs.readFileSync(path.join(lib,def.passport),'utf8'),fs.readFileSync(path.join(lib,'vehicles/t1-sg-1.6/vehicle-config.json'),'utf8'));
 for(const v of V.views)for(const ext of ['png','webp'])assert.ok(fs.readFileSync(path.join(lib,def.bodyDirectory,def.bodyPrefix+v+'.'+ext)).equals(fs.readFileSync(path.join(lib,'assets/sprites/vehicles/t1-master-white/body-'+v+'.'+ext))));
 assert.throws(()=>V.definitionFor({id:'t2-test',type:'t2',title:'Test'}));
 const bytes=Uint8Array.of(1,2,3,4),inputs=Object.fromEntries(V.views.map(v=>['body-'+v+'.png',bytes])),zip=Z.pack(inputs),entries=await Z.unpack(zip);assert.equal(entries.size,9);assert.equal(Object.keys(W.chooseFiles(entries,d.id)).length,9);
 assert.throws(()=>W.chooseFiles(new Map([['side-90.png',bytes]]),d.id));assert.throws(()=>W.chooseFiles(new Map([...entries,['duplicate/body-side-90.png',bytes]]),d.id));
 assert.throws(()=>W.chooseFiles(new Map(V.views.map(v=>['previews/'+v+'.png',bytes])),d.id));
 for(const name of ['../bad.png','/bad.png','a/../bad.png','a\\bad.png'])await assert.rejects(Z.unpack(Z.pack({[name]:bytes})));
 const bad=zip.slice();bad[30+'body-side-90.png'.length]^=1;await assert.rejects(Z.unpack(bad));
 const bodies=Object.fromEntries(V.views.map(v=>[v,new Blob([bytes],{type:'image/png'})])),pkg=await Z.unpack(await W.packageVehicle({definition:d,config:c,bodies}));
 assert.equal(pkg.size,11);assert.ok(pkg.has('crime-rush-library/'+d.passport));for(const v of V.views)assert.ok(pkg.has('crime-rush-library/'+d.bodyDirectory+'/'+d.bodyPrefix+v+'.png'));
 assert.equal(d.bodyExtension,'webp');
 const webps=Object.fromEntries(V.views.map(v=>[v,new Blob([fs.readFileSync(path.join(lib,def.bodyDirectory,def.bodyPrefix+v+'.webp'))],{type:'image/webp'})]));
 const webpPkg=await Z.unpack(await W.packageVehicle({definition:d,config:c,bodies:webps}));
 assert.equal(webpPkg.size,11);
 for(const v of V.views){
   const key='crime-rush-library/'+d.bodyDirectory+'/'+d.bodyPrefix+v+'.webp';
   assert.deepEqual(Buffer.from(webpPkg.get(key)),fs.readFileSync(path.join(lib,def.bodyDirectory,def.bodyPrefix+v+'.webp')));
 }
 assert.equal(W.chooseFiles(new Map([ ...entries,['body-side-90.webp',bytes]]),d.id)['side-90'].ext,'webp');
 const policy=JSON.parse(fs.readFileSync(path.join(lib,'vehicles/t1/reference.json'),'utf8')).artworkPolicy;
 assert.equal(policy.runtimeFormat,'webp');assert.equal(policy.encoding,'lossless');
 assert.deepEqual(policy.generationArchive.files,["body-front-00.webp","body-front-05.webp","body-front-10.webp","body-rear-00.webp","body-rear-05.webp","body-rear-10.webp","body-rear-15.webp","body-rear-20.webp","body-side-90.webp"]);assert.equal(policy.generationArchive.rootOnly,true);assert.equal(policy.generationArchive.format,'zip');
 assert.ok(policy.style.length>=5);assert.ok(policy.acceptance.length>=4);
 assert.throws(()=>W.validateRecord({definition:V.definitionFor({id:V.defaultId,title:'White'}),config:passport,bodies}));
 console.log('Vehicle Lab 2: canonical reference unchanged, ZIP safety, defaults, registration and package paths OK');
})().catch(e=>{console.error(e);process.exitCode=1;});

{const V=require(path.join(lib,'vehicles/catalog.js')),d=V.get('t1-yaichnitsa'),crypto=require('node:crypto');
 assert.equal(d.owner,'schoolboy');assert.equal(d.bodyExtension,'webp');const p=C.validate(JSON.parse(fs.readFileSync(path.join(lib,d.passport),'utf8')));
 assert.equal(p.id,d.id);assert.equal(p.owner,d.owner);assert.equal(p.wheels.design,'W01');assert.equal(p.wheels.rimColor,'#45484A');assert.deepEqual(p.views,passport.views);assert.deepEqual(p.suspension,passport.suspension);
 const expected={"front-00":"4bd621665027ec1b622328f3d3b47708c4ef0bf4df26342275a26bc6dac538cf","front-05":"9265352e89f762bbaca3e0cca0532dc10b8dd5ae6ee9d3ec7747b65123bd562f","front-10":"1be23f96b6abe5738f23b7a4dd2253d97573bae37991265d88491239eaffe96e","rear-00":"578bdac42d57bf07b7fe0e8c4d9037ac1e27109ca0de1368d438df72781bcaca","rear-05":"009ac82679c5e54aba252ad9be279c1bb84170857a14718dfa30bccc5a2649fb","rear-10":"7192e57f6971c542943396fce29171389f39c455b31d044e0e6ecd127df49312","rear-15":"c6b307c67b0028fa9fa0b20e862ac518991ca99bbaed6b73de063a9802745adc","rear-20":"32822769c883debc7d176d2e56a0909cc44071f8a1c56cef7fbe48dee7c70631","side-90":"5febd97f8ee22099a85157823b00c8a832d951846a354c635be250e133ecb1be"};
 const policy=JSON.parse(fs.readFileSync(path.join(lib,'vehicles/t1/reference.json'),'utf8')).artworkPolicy;assert.equal(policy.pixelAlignment.alphaTolerance,0);
 for(const v of V.views){const asset=V.bodyPath(d.id,v);assert.ok(manifest.window.CrimeRushResourceManifest.includes(asset));assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(lib,asset))).digest('hex'),expected[v],v+' must match approved R4 WebP');assert.match(policy.pixelAlignment.referenceViews[v].alphaSha256,/^[0-9a-f]{64}$/);}
 console.log('Yaichnitsa R4: approved body hashes, independent passport, unchanged T1 geometry OK');}
