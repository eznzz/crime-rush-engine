/* Vehicle Lab local model records. IndexedDB keeps the original-size sprites and passport together. */
(function(root){'use strict';
const V=root.CrimeRushNativeVehicles,C=root.T1Calibration,Zip=root.T1Zip,clone=x=>JSON.parse(JSON.stringify(x));
const reference=V.defaultId;
function chooseFiles(files,id){
 const selected={};for(const [path,bytes] of files){const name=path.split('/').at(-1),m=name.match(/^(.*)\.(png|webp)$/i);if(!m||path.startsWith('__MACOSX/'))continue;
 // Composited calibration previews are never accepted as original bodies.
 if(path.split('/').includes('previews'))continue;
 const view=V.views.find(v=>[v,'body-'+v,id+'-'+v].includes(m[1]));if(!view)continue;
 const ext=m[2].toLowerCase(),key=view+'-'+ext;if(selected[key])throw Error('Повторный спрайт '+view+' ('+ext+')');selected[key]={bytes,ext};
 }
 return Object.fromEntries(V.views.map(v=>{const f=selected[v+'-webp']||selected[v+'-png'];if(!f)throw Error('Отсутствует кузов '+v);return [v,f];}));
}
async function readBody(bytes,ext){
 const png=ext==='png',signature=png?[137,80,78,71,13,10,26,10]:[82,73,70,70];
 if(!signature.every((b,i)=>bytes[i]===b)||!png&&String.fromCharCode(...bytes.slice(8,12))!=='WEBP')throw Error('Неверный формат изображения');
 if(png){const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);if(bytes.length<33||d.getUint32(16)!==600||d.getUint32(20)!==256)throw Error('Ожидается 600 × 256');}
 const blob=new Blob([bytes],{type:png?'image/png':'image/webp'}),url=URL.createObjectURL(blob);
 try{const im=new Image();im.src=url;await im.decode();if(im.naturalWidth!==600||im.naturalHeight!==256)throw Error('Ожидается 600 × 256');
 const cv=document.createElement('canvas');cv.width=600;cv.height=256;const g=cv.getContext('2d');g.drawImage(im,0,0);const pixels=g.getImageData(0,0,600,256).data;let transparent=false,opaque=false;for(let i=3;i<pixels.length;i+=4){transparent ||=pixels[i]===0;opaque ||=pixels[i]>=250;}if(!transparent||!opaque)throw Error('Кузов должен содержать прозрачный фон и непрозрачные пиксели');
 // Never re-encode a WebP in the browser: canvas WebP quality=1 is not a lossless guarantee.
 return blob;
 }finally{URL.revokeObjectURL(url);}
}
async function importBodies(file,id){
 if(file.size>32*1024*1024)throw Error('ZIP не более 32 МБ');const entries=await Zip.unpack(await file.arrayBuffer()),chosen=chooseFiles(entries,id),bodies={};
 for(const v of V.views){try{bodies[v]=await readBody(chosen[v].bytes,chosen[v].ext);}catch(e){throw Error(v+': '+e.message);}}return bodies;
}
function configFromReference(ref,definition){const c=clone(ref);c.id=definition.id;c.title=definition.title;c.owner=definition.owner;c.bodyType='T1';return C.validate(c);}
function validateRecord(record){
 const d=V.definitionFor(record.definition);if(d.id===reference)throw Error('Эталон T1 White защищён');const c=C.validate(clone(record.config));if(c.id!==d.id||c.title!==d.title||c.owner!==d.owner||c.standard!==d.standard||c.calibrationRevision!==d.calibrationRevision)throw Error('Паспорт и метаданные не совпадают');
 if(!record.bodies||V.views.some(v=>!(record.bodies[v] instanceof Blob)||!['image/png','image/webp'].includes(record.bodies[v].type)||!record.bodies[v].size))throw Error('Нужны 9 PNG/WebP кузовов');return {...record,definition:d,config:c};
}
function database(){
 return new Promise((ok,fail)=>{const req=indexedDB.open('crime-rush.vehicle-lab.v2',1);req.onupgradeneeded=()=>req.result.createObjectStore('vehicles',{keyPath:'id'});req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error);req.onblocked=()=>fail(Error('Закройте другие вкладки Vehicle Lab'));});
}
async function all(){const db=await database();try{return await new Promise((ok,fail)=>{const tx=db.transaction('vehicles'),r=tx.objectStore('vehicles').getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);});}finally{db.close();}}
async function save(record,expectedVersion=0){const next=validateRecord(record),db=await database();try{return await new Promise((ok,fail)=>{const tx=db.transaction('vehicles','readwrite'),store=tx.objectStore('vehicles'),r=store.get(next.definition.id);let output,problem;
 r.onsuccess=()=>{const old=r.result;if((old?.version||0)!==expectedVersion){problem=Error('Версия изменилась. Перезагрузите каталог.');tx.abort();return;}const history=old?[...(old.history||[]),{version:old.version,definition:old.definition,config:old.config,bodies:old.bodies}]:[];output={id:next.definition.id,definition:next.definition,config:next.config,bodies:next.bodies,version:expectedVersion+1,history};store.put(output);};tx.oncomplete=()=>ok(output);tx.onabort=tx.onerror=()=>fail(problem||tx.error||Error('Не удалось сохранить автомобиль'));
 });}finally{db.close();}}
async function published(id,library){const d=V.get(id);if(!d)throw Error('Автомобиль отсутствует');const r=await fetch(new URL(d.passport,library));if(!r.ok)throw Error('Не загружен паспорт '+id);const c=C.validate(await r.json());c.owner=d.owner??null;const bodies={};for(const v of V.views){const res=await fetch(new URL(d.bodyPaths[v],library));if(!res.ok)throw Error('Не загружен кузов '+v);const bytes=new Uint8Array(await res.arrayBuffer());bodies[v]=await readBody(bytes,d.bodyPaths[v].split('.').at(-1));}return {id,definition:d,config:c,bodies,version:0,history:[]};}
async function packageVehicle(record){const r=validateRecord(record),d=r.definition,enc=new TextEncoder(),files={'registration.json':enc.encode(JSON.stringify({schemaVersion:1,definition:d},null,2)),['crime-rush-library/'+d.passport]:enc.encode(JSON.stringify(r.config,null,2))};for(const v of V.views)files['crime-rush-library/'+d.bodyDirectory+'/'+d.bodyPrefix+v+(r.bodies[v].type==='image/webp'?'.webp':'.png')]=new Uint8Array(await r.bodies[v].arrayBuffer());return Zip.pack(files);}
const api={chooseFiles,importBodies,configFromReference,validateRecord,all,save,published,packageVehicle};root.CrimeRushVehicleWorkspace=Object.freeze(api);
})(globalThis);
