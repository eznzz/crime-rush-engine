/* LIBRARY procedural vehicle catalog; T2/T3 reserved, not enabled. */
(function(root){'use strict';
const standard='T1-SG-1.6',views=Object.freeze(['side-90','front-00','front-05','front-10','rear-00','rear-05','rear-10','rear-15','rear-20']);
const defaultId='classic',canvas=Object.freeze({width:600,height:256,anchorX:300,anchorY:240}),types=Object.freeze({t1:Object.freeze({id:'t1',standard,enabled:true,referenceId:defaultId,canvas,referenceHeight:224}),t2:Object.freeze({id:'t2',enabled:false}),t3:Object.freeze({id:'t3',enabled:false})});
const safePath=p=>typeof p==='string'&&/^[a-z0-9][a-z0-9/._-]*$/i.test(p)&&p.split('/').every(x=>x&&x!=='.'&&x!=='..');
function definitionFor({id,title,owner=null,physicsDonor='yaichnitsa',type='t1'}){
 const t=types[type];if(!t?.enabled||typeof id!=='string'||!new RegExp('^'+type+'-[a-z0-9]+(?:-[a-z0-9]+)*$').test(id)||typeof title!=='string'||!title.trim()||title.length>120||owner!==null&&(typeof owner!=='string'||!/^[a-z0-9-]+$/.test(owner)))throw Error('Некорректный ID, название или владелец');
 const dir='vehicles/'+type+'/'+id;
 return {id,title:title.trim(),type,owner,standard:t.standard,calibrationRevision:'R11',passport:dir+'/'+id+'.json',bodyDirectory:dir+'/sprites',bodyPrefix:id+'-',bodyExtension:'webp',canvas:{...t.canvas},referenceHeight:t.referenceHeight,physicsDonor};
}
function createRegistry(definitions){
 const entries=Object.create(null);
 for(const d of definitions){
  if(!d||typeof d.id!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.id)||Object.hasOwn(entries,d.id)||typeof d.title!=='string'||!d.title||d.standard!==standard||!safePath(d.passport)||!safePath(d.bodyDirectory)||!safePath(d.physicsDonor)||!d.calibrationRevision||d.canvas?.width!==600||d.canvas?.height!==256||d.canvas?.anchorX!==300||d.canvas?.anchorY!==240||d.referenceHeight!==224)throw Error('Invalid native vehicle definition: '+d?.id);
  const prefix=d.bodyPrefix??'body-',extension=d.bodyExtension??'webp';if(!/^[a-z0-9-]+$/.test(prefix)||!['png','webp'].includes(extension)||d.type!==undefined&&d.type!=='t1'||d.owner!=null&&(typeof d.owner!=='string'||!/^[a-z0-9-]+$/.test(d.owner)))throw Error('Invalid native file naming or owner: '+d.id);
  const bodyPaths=Object.freeze(Object.fromEntries(views.map(v=>[v,d.bodyDirectory+'/'+prefix+v+'.'+extension])));
  entries[d.id]=Object.freeze({...d,canvas:Object.freeze({...d.canvas}),views,bodyPaths});
 }
 const get=id=>Object.hasOwn(entries,id)?entries[id]:null;
 return Object.freeze({get,list:()=>Object.values(entries),has:id=>!!get(id),bodyPath(id,view){const d=get(id);if(!d||!views.includes(view))throw Error('Unknown native vehicle/view: '+id+'/'+view);return d.bodyPaths[view];}});
}
// Published definitions are managed by tools/install-native-vehicle.py.
const publishedDefinitions = [];
// END PUBLISHED DEFINITIONS
const registry=createRegistry(publishedDefinitions);
// The original API above remains an R11 compatibility facade for installer and local archives.
// The unified registry below is the only new discovery API; capability flags prevent premature activation.
const r13Views=Object.freeze(['side-90','front-00','front-turn-01','rear-00','rear-turn-01']);
const rearYaw=Object.freeze([0,3]);
const vehicleLabStandard=Object.freeze({id:'vehicle-standard',title:'Vehicle Standard',version:1});
const t1WheelProjection=Object.freeze({pixelsPerMm:349/2424,referenceRadiusPx:47.5,referenceDiameterMm:660,neutralWidthMm:175,sideView:'side-90',straightTireRounding:Object.freeze({views:Object.freeze(['front-00','rear-00']),maxPx:2,widthRatio:.16,radiusRatio:.055})});
const t1SuspensionProjection=Object.freeze({passportVersion:1,groundY:240,referenceBodyBottomY:219,referenceDiameterMm:Object.freeze({min:480,max:700}),maxLoweringMm:360,bodyOffsetPx:Object.freeze({min:-20,max:10}),preview:Object.freeze({maxTravelPx:1,frequencyHz:3}),bench:Object.freeze({stepHz:120,durationSeconds:3,frequencyHz:Object.freeze({min:1,max:6,default:3}),dampingRatio:Object.freeze({min:.5,max:1.5,default:1}),strength:Object.freeze({min:0,max:1,default:1}),pulseSeconds:.18,rearDelaySeconds:.22,liveAccelerationMps2:3}),lateral:Object.freeze({referenceAccelerationMps2:4,strength:.65}),roll:Object.freeze({maxAngleDeg:.35,referenceTrackPx:200,pivotX:300,referenceHalfWidthPx:300})});
const t1ContactProjection=Object.freeze({referenceTrackPx:200,referenceHalfTrackLane:.10,referenceWheelbasePx:331,referenceWheelbaseWorld:52});
const t1Emission=Object.freeze(Object.fromEntries(Object.entries({"frontPosition":{"rgb":[255,239,205],"alpha":0.34},"lowBeam":{"rgb":[255,239,205],"alpha":0.38},"highBeam":{"rgb":[255,239,205],"alpha":0.63},"turnLeft":{"rgb":[255,160,24],"alpha":0.85},"turnRight":{"rgb":[255,160,24],"alpha":0.85}}).map(([key,v])=>[key,Object.freeze({...v,rgb:Object.freeze(v.rgb)})])));
const t1RoadBeam=Object.freeze({atmosphere:Object.freeze({"ambientContrast":0.65,"rainLoss":0.18,"wetReflection":0.16,"reflectionWidth":0.24}),...{"frontOffset":38,"segments":12,"edgeBands":6,"low":{"range":580,"nearWidth":0.045,"farWidth":0.42,"alpha":0.36},"high":{"range":1100,"nearWidth":0.045,"farWidth":0.34,"alpha":0.56}},low:Object.freeze({"range":580,"nearWidth":0.045,"farWidth":0.42,"alpha":0.36}),high:Object.freeze({"range":1100,"nearWidth":0.045,"farWidth":0.34,"alpha":0.56})});
const t1Lighting=Object.freeze({schemaVersion:1,blinkPeriodSeconds:1,blinkDuty:.5,positionAlpha:.3,emission:t1Emission,roadBeam:t1RoadBeam});
const t1Profile=Object.freeze({lighting:t1Lighting,contactProjection:t1ContactProjection,wheelProjection:t1WheelProjection,suspensionProjection:t1SuspensionProjection,id:'vehicles',version:1,enabled:true,standard:vehicleLabStandard.id,renderer:'t1-r13',views:r13Views,rearYaw,referenceId:defaultId,canvas,referenceHeight:199});
const draftType=id=>Object.freeze({id,version:1,enabled:false,calibrationEnabled:true,renderer:'t1-r13',views:r13Views,canvas,referenceHeight:199});
const vehicleStandard=t1Profile;
const typeProfiles=Object.freeze({vehicles:vehicleStandard,traffic:Object.freeze({...vehicleStandard,id:'traffic'})});
// Historical callers may use the common projection profile until their APIs are migrated.
const legacyProjectionProfile=vehicleStandard;
function acceptsPassportEnvelope(p){
 if(!p||p.schemaVersion!==1)return false;
 if(p.standard==='T1-SG-1.8')return (p.type===undefined||p.type==='t1')&&(p.typeVersion===undefined||p.typeVersion===1)&&(p.standardVersion===undefined||p.standardVersion===1);
 const d=resolveCalibration(p.sourceId??p.id);if(!d)return false;
 if(p.standard===vehicleLabStandard.id)return p.standardVersion===1&&p.type===d.type;
 return p.standard==='vehicle-lab-standard'&&p.standardVersion===1&&p.typeVersion===1&&(['t1','t2','t3','t4','t5','t6'].includes(p.type)?d.type==='vehicles':p.type==='trfc'&&d.type==='traffic');
}
const standards=Object.freeze({
 'T1-SG-1.6':Object.freeze({id:'T1-SG-1.6',renderer:'t1-r11',views,referenceId:defaultId,canvas,referenceHeight:224}),
 'T1-SG-1.8':Object.freeze({id:'T1-SG-1.8',renderer:'t1-r13',views:r13Views,rearYaw,referenceId:'classic',canvas,referenceHeight:199})
});
// Storage paths are explicit metadata, independent of the model's classification.
const modelDirectory=m=>m.storageDirectory;
// Published ownership is independent of mission-selection combinations and physics identity.
const nativeOwnership=Object.freeze(Object.fromEntries(Object.entries({"classic":["juls"],"yaichnitsa":["schoolboy"],"surfer":["volodya"],"pobeditel":["governor"],"vasilisa":["alex"],"sputnik":["tosha"],"kosmich":["danzel"],"niva":["oldie"],"kremovaya":["alex-vo"],"kosmich-u":["gorry"],"zazik":["jaffrey"],"solyanka":["muscle-bob"],"police1":["traffic-police","traffic-police-2"]}).map(([id,ids])=>[id,Object.freeze(ids)])));
const ownerIdsFor=id=>nativeOwnership[id]??Object.freeze([]);
const r13Definitions=Object.freeze([
 {id:'classic',title:'Классика',owner:'juls',storageDirectory:'vehicles/models/classic',alphaPolicy:'canonical',rearNose:'right'},
 {id:'yaichnitsa',title:'Яичница',owner:'schoolboy',storageDirectory:'vehicles/models/yaichnitsa',alphaPolicy:'independent',rearNose:'right'}
].map(m=>{const dir=modelDirectory(m)+'/',bodyDirectory=dir+'sprites';return Object.freeze({
 id:m.id,title:m.title,owner:ownerIdsFor(m.id)[0]??null,ownerIds:ownerIdsFor(m.id),storageDirectory:m.storageDirectory,family:'vehicle-lab',type:'vehicles',standard:vehicleLabStandard.id,standardVersion:vehicleLabStandard.version,renderer:'t1-r13',status:'experimental',reference:m.alphaPolicy==='canonical',alphaPolicy:m.alphaPolicy,rearNose:m.rearNose,
 passport:dir+'vehicle.json',artwork:dir+'artwork.json',bodyDirectory,bodyPrefix:'body-',bodyExtension:'webp',canvas,referenceHeight:199,physicsDonor:'legacy:yaichnitsa',physicsProfile:m.id,views:r13Views,
 bodyPaths:Object.freeze(Object.fromEntries(r13Views.map(v=>[v,bodyDirectory+'/body-'+v+'.webp']))),
 capabilities:Object.freeze({drivingLab:true,physicsLab:true,artworkReview:true,vehicleLab:true,sceneLab:true,garage:true,mission:true,production:false})
});}));
const r11Models=Object.freeze(registry.list().map(d=>Object.freeze({...d,renderer:'t1-r11',status:'published',reference:d.id===defaultId,alphaPolicy:'r11',physicsProfile:d.id,capabilities:Object.freeze({drivingLab:false,legacyPreview:true,physicsLab:true,artworkReview:true,vehicleLab:true,sceneLab:true,garage:true,mission:true,production:false})})));
// Personal calibration candidates are explicitly enabled for test gameplay, not production.
// Calibration-only entries do not enter the gameplay/native roster until owner acceptance.
const independentModels=Object.freeze([{"id":"surfer","title":"Сёрфер","type":"vehicles","storageDirectory":"vehicles/models/surfer"},{"id":"pobeditel","title":"Победитель","type":"vehicles","storageDirectory":"vehicles/models/pobeditel"},{"id":"vasilisa","title":"Василиса","type":"vehicles","storageDirectory":"vehicles/models/vasilisa"},{"id":"sputnik","title":"Спутник","type":"vehicles","storageDirectory":"vehicles/models/sputnik"},{"id":"kosmich","title":"Космич","type":"vehicles","storageDirectory":"vehicles/models/kosmich"},{"id":"bus-pazik","title":"Пазик","type":"traffic","trafficScale":2,"trafficOnly":true,"storageDirectory":"vehicles/models/bus-pazik"},{"id":"kalinka","title":"Калинка","type":"traffic","trafficScale":1,"trafficOnly":true,"storageDirectory":"vehicles/models/kalinka"},{"id":"police1","title":"Полиция 1","type":"traffic","trafficScale":1,"police":true,"storageDirectory":"vehicles/models/police1"},{"id":"priora-blue","title":"Приора синяя","type":"traffic","trafficScale":1,"trafficOnly":true,"storageDirectory":"vehicles/models/priora-blue"},{"id":"kalinka-1","title":"Калинка золотистая","type":"traffic","trafficScale":1,"trafficOnly":true,"storageDirectory":"vehicles/models/kalinka-1"},{"id":"kalinka-2","title":"Калинка серебристая","type":"traffic","trafficScale":1,"trafficOnly":true,"storageDirectory":"vehicles/models/kalinka-2"},{"id":"kalinka-3","title":"Калинка синяя","type":"traffic","trafficScale":1,"trafficOnly":true,"storageDirectory":"vehicles/models/kalinka-3"},{"id":"prio","title":"Приора серебристая","type":"traffic","trafficScale":1,"trafficOnly":true,"storageDirectory":"vehicles/models/prio"},{"id":"niva","title":"Нива","type":"vehicles","storageDirectory":"vehicles/models/niva"},{"id":"kremovaya","title":"Кремовая","type":"vehicles","storageDirectory":"vehicles/models/kremovaya"},{"id":"kosmich-u","title":"Космич-У","type":"vehicles","storageDirectory":"vehicles/models/kosmich-u"},{"id":"zazik","title":"Зазик","type":"vehicles","storageDirectory":"vehicles/models/zazik"},{"id":"bychok","title":"Бычок","type":"traffic","trafficOnly":true,"trafficScale":2,"storageDirectory":"vehicles/models/bychok"},{"id":"solyanka","title":"Солянка","type":"vehicles","physicsDonor":"vasilek","storageDirectory":"vehicles/models/solyanka"}].map(m=>{const dir=modelDirectory(m)+'/',bodyDirectory=dir+'sprites';return Object.freeze({...m,owner:ownerIdsFor(m.id)[0]??null,ownerIds:ownerIdsFor(m.id),family:'vehicle-lab',standard:vehicleLabStandard.id,standardVersion:1,renderer:'t1-r13',status:'calibration-draft',reference:false,alphaPolicy:'independent',rearNose:'right',passport:dir+'vehicle.json',artwork:dir+'artwork.json',bodyDirectory,bodyPrefix:'body-',bodyExtension:'webp',canvas,referenceHeight:199,views:r13Views,bodyPaths:Object.freeze(Object.fromEntries(r13Views.map(v=>[v,bodyDirectory+'/body-'+v+'.webp']))),physicsProfile:m.id,physicsDonor:m.physicsDonor?'legacy:'+m.physicsDonor:'legacy:yaichnitsa',capabilities:Object.freeze({vehicleLab:!m.trafficOnly&&!m.police,artworkReview:true,traffic:!!(m.trafficOnly||m.police)&&!m.labOnly,drivingLab:!m.trafficOnly&&!m.labOnly&&!m.police,physicsLab:!m.trafficOnly&&!m.labOnly&&!m.police,sceneLab:!m.labOnly,garage:!m.trafficOnly&&!m.labOnly&&!m.police,mission:!m.trafficOnly&&!m.labOnly&&!m.police,production:false})});}));
const nativeModels=Object.freeze([...r13Definitions,...independentModels.filter(d=>!d.trafficOnly&&!d.labOnly)]);
const calibrationModels=Object.freeze(independentModels.filter(d=>d.trafficOnly||d.labOnly));
function resolveCalibration(id){id=canonicalId(id);return nativeById.get(id)||calibrationModels.find(d=>d.id===id)||null;}
const compatibilityAliases=Object.freeze(Object.assign(Object.create(null),{"t1-master-white":"classic","t1-yaichnitsa":"yaichnitsa","t1-surfer":"surfer","t2-pobeditel":"pobeditel","t3-vasilek":"vasilisa","t4-sputnik":"sputnik","t5-kosmich":"kosmich","trfc-bus-pazik":"bus-pazik","trfc-kalinka":"kalinka","trfc-police1":"police1","trfc-priora-blue":"priora-blue","trfc-kalinka-1":"kalinka-1","trfc-kalinka-2":"kalinka-2","trfc-kalinka-3":"kalinka-3","trfc-prio":"prio","t1-niva":"niva","t3-shestroyka":"kremovaya","t5-muniversal":"kosmich-u","t6-zazik":"zazik","trfc-bychok":"bychok","t3-solyanka":"solyanka","t1-master-white-r13":"classic","t1-yaichnitsa-r5":"yaichnitsa","t1-classic":"classic","t3-vasilisa":"vasilisa","t3-kremovaya":"kremovaya","t5-kosmich-u":"kosmich-u"}));
const canonicalId=id=>typeof id==='string'&&Object.hasOwn(compatibilityAliases,id)?compatibilityAliases[id]:id;
const nativeById=new Map(nativeModels.map(d=>[d.id,d]));
function legacyModels(spriteCatalog=root.SPRITE_CATALOG,spriteRegistry=root.CrimeRushSpriteRegistry,pairs=root.CrimeRushRacePairs){
 const cars=spriteCatalog?.vehicles||{},people=Array.isArray(pairs)?pairs:(spriteRegistry?.pairs||[]).map(p=>({man:p.character,car:p.vehicle}));
 return Object.entries(cars).filter(([id,v])=>!id.startsWith('traffic-')&&v.side&&v.rear).map(([id,v])=>{
  const owner=people.find(p=>p.car===id)?.man??null;
  return Object.freeze({id:'legacy:'+id,legacyId:id,title:spriteRegistry?.vehicles?.[id]?.label||id,owner,family:'legacy',type:'vehicles',standard:'legacy',renderer:'legacy',status:'published',reference:false,physicsDonor:'legacy:'+id,physicsProfile:'legacy:'+id,views:Object.freeze(Object.keys(v)),bodyPaths:Object.freeze({...v}),capabilities:Object.freeze({drivingLab:true,physicsLab:true,sceneLab:true,garage:true,mission:true,production:true})});
 });
}
function all(context={}){return [...legacyModels(context.catalog,context.registry,context.pairs),...nativeModels];}
function resolve(id,context={}){return nativeById.get(canonicalId(id))||legacyModels(context.catalog,context.registry,context.pairs).find(d=>d.id===id||d.legacyId===id)||null;}
// Traffic remains outside the personal roster, but can use the common rendering API.
function resolveRenderable(id,context={}){
 const d=resolve(id,context);if(d)return d;
 const traffic=calibrationModels.find(d=>d.id===canonicalId(id)&&d.trafficOnly);if(traffic)return traffic;
 const cars=(context.catalog??root.SPRITE_CATALOG)?.vehicles;
 const v=typeof id==='string'&&id.startsWith('traffic-')&&cars&&Object.hasOwn(cars,id)?cars[id]:null;
 if(!v?.front||!v?.rear)return null;
 return Object.freeze({id,title:id,owner:null,family:'legacy',type:'traffic',standard:'legacy',renderer:'legacy',status:'published',views:Object.freeze(Object.keys(v)),bodyPaths:Object.freeze({...v}),capabilities:Object.freeze({sceneLab:true,traffic:true,production:true})});
}
function listFor(capability,context={}){return [...all(context),...calibrationModels].filter(d=>d.capabilities[capability]===true);}
function vehiclesForOwner(owner){return [...nativeModels,...calibrationModels].filter(d=>d.ownerIds.includes(owner==='oldie-2'?'juls':owner));}
function friendModels(playerId){return nativeModels.filter(d=>d.id!==canonicalId(playerId)&&d.capabilities.mission&&!d.trafficOnly);}
function listByFamily(family,context={}){return all(context).filter(d=>d.family===family);}
const unified=Object.freeze({vehicleLabStandard,vehicleStandard,typeProfiles,legacyProjectionProfile,acceptsPassportEnvelope,standards,nativeModels,calibrationModels,resolveCalibration,all,resolve,resolveRenderable,listFor,listByFamily,friendModels,legacyModels,canonicalId,compatibilityAliases,vehiclesForOwner,nativeOwnership});
const api=Object.freeze({get:id=>nativeById.get(canonicalId(id))??null,list:()=>nativeModels.slice(),has:id=>nativeById.has(canonicalId(id)),bodyPath(id,view){const d=nativeById.get(canonicalId(id));if(!d?.bodyPaths[view])throw Error('Unknown T1 view');return d.bodyPaths[view];},createRegistry,definitionFor,types,defaultId,standard:vehicleLabStandard.id,views:r13Views,unified});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else {root.CrimeRushNativeVehicles=api;root.CrimeRushVehicleRegistry=unified;}
})(globalThis);
