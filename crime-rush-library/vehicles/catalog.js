/* LIBRARY procedural vehicle catalog; T2/T3 reserved, not enabled. */
(function(root){'use strict';
const standard='T1-SG-1.6',views=Object.freeze(['side-90','front-00','front-05','front-10','rear-00','rear-05','rear-10','rear-15','rear-20']);
const defaultId='t1-master-white',canvas=Object.freeze({width:600,height:256,anchorX:300,anchorY:240}),types=Object.freeze({t1:Object.freeze({id:'t1',standard,enabled:true,referenceId:defaultId,canvas,referenceHeight:224}),t2:Object.freeze({id:'t2',enabled:false}),t3:Object.freeze({id:'t3',enabled:false})});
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
const publishedDefinitions = [
  {
    "id": "t1-master-white",
    "title": "T1 MASTER WHITE · R11",
    "type": "t1",
    "owner": null,
    "standard": "T1-SG-1.6",
    "calibrationRevision": "R11",
    "passport": "vehicles/t1/t1-master-white/t1-master-white.json",
    "bodyDirectory": "vehicles/t1/t1-master-white/sprites",
    "bodyPrefix": "t1-master-white-",
    "bodyExtension": "webp",
    "canvas": {
      "width": 600,
      "height": 256,
      "anchorX": 300,
      "anchorY": 240
    },
    "referenceHeight": 224,
    "physicsDonor": "yaichnitsa"
  },
  {
    "id": "t1-yaichnitsa",
    "title": "Яичница · R4",
    "type": "t1",
    "owner": "schoolboy",
    "standard": "T1-SG-1.6",
    "calibrationRevision": "R11",
    "passport": "vehicles/t1/t1-yaichnitsa/t1-yaichnitsa.json",
    "bodyDirectory": "vehicles/t1/t1-yaichnitsa/sprites",
    "bodyPrefix": "t1-yaichnitsa-",
    "bodyExtension": "webp",
    "canvas": {
      "width": 600,
      "height": 256,
      "anchorX": 300,
      "anchorY": 240
    },
    "referenceHeight": 224,
    "physicsDonor": "yaichnitsa"
  }
];
// END PUBLISHED DEFINITIONS
const registry=createRegistry(publishedDefinitions);
// The original API above remains an R11 compatibility facade for installer and local archives.
// The unified registry below is the only new discovery API; capability flags prevent premature activation.
const r13Views=Object.freeze(['side-90','front-00','front-turn-01','front-turn-02','rear-00','rear-turn-01','rear-turn-02','rear-turn-03','rear-turn-04','rear-turn-05']);
const rearYaw=Object.freeze([0,3,6,9,11,15]);
const standards=Object.freeze({
 'T1-SG-1.6':Object.freeze({id:'T1-SG-1.6',renderer:'t1-r11',views,referenceId:defaultId,canvas,referenceHeight:224}),
 'T1-SG-1.8':Object.freeze({id:'T1-SG-1.8',renderer:'t1-r13',views:r13Views,rearYaw,referenceId:'t1-master-white-r13',canvas,referenceHeight:199})
});
const r13Definitions=Object.freeze([
 {id:'t1-master-white-r13',title:'T1 MASTER WHITE · R13 OPTICS',owner:null,directory:'master-white/sprites',artwork:'reference.json',alphaPolicy:'canonical',rearNose:'left'},
 {id:'t1-yaichnitsa-r5',title:'Яичница · R5',owner:'schoolboy',directory:'yaichnitsa-r5/sprites',artwork:'yaichnitsa-r5/artwork.json',alphaPolicy:'independent',rearNose:'right'}
].map(m=>{const dir='vehicles/t1-sg-1.8/',bodyDirectory=dir+m.directory;return Object.freeze({
 id:m.id,title:m.title,owner:m.owner,type:'t1',standard:'T1-SG-1.8',calibrationRevision:'R13',renderer:'t1-r13',status:'experimental',reference:m.alphaPolicy==='canonical',alphaPolicy:m.alphaPolicy,rearNose:m.rearNose,
 passport:dir+'experimental-drive.json',artwork:dir+m.artwork,bodyDirectory,bodyPrefix:'body-',bodyExtension:'webp',canvas,referenceHeight:199,physicsDonor:'yaichnitsa',physicsProfile:'legacy-default',views:r13Views,
 bodyPaths:Object.freeze(Object.fromEntries(r13Views.map(v=>[v,bodyDirectory+'/body-'+v+'.webp']))),
 capabilities:Object.freeze({drivingLab:true,physicsLab:true,artworkReview:true,vehicleLab:false,sceneLab:false,garage:false,mission:false,production:false})
});}));
const r11Models=Object.freeze(registry.list().map(d=>Object.freeze({...d,renderer:'t1-r11',status:'published',reference:d.id===defaultId,alphaPolicy:'r11',physicsProfile:'legacy-default',capabilities:Object.freeze({drivingLab:false,legacyPreview:true,physicsLab:false,artworkReview:true,vehicleLab:true,sceneLab:true,garage:true,mission:true,production:false})})));
const nativeModels=Object.freeze([...r11Models,...r13Definitions]);
const nativeById=new Map(nativeModels.map(d=>[d.id,d]));
function legacyModels(spriteCatalog=root.SPRITE_CATALOG,spriteRegistry=root.CrimeRushSpriteRegistry,pairs=root.CrimeRushRacePairs){
 const cars=spriteCatalog?.vehicles||{},people=Array.isArray(pairs)?pairs:(spriteRegistry?.pairs||[]).map(p=>({man:p.character,car:p.vehicle}));
 return Object.entries(cars).filter(([id,v])=>!id.startsWith('traffic-')&&v.side&&v.rear).map(([id,v])=>{
  const owner=people.find(p=>p.car===id)?.man??(id==='m412-01'?'redjacket-01':null);
  return Object.freeze({id,title:spriteRegistry?.vehicles?.[id]?.label||id,owner,type:'legacy',standard:'legacy',renderer:'legacy',status:'published',reference:false,physicsDonor:id,physicsProfile:'legacy-default',views:Object.freeze(Object.keys(v)),bodyPaths:Object.freeze({...v}),capabilities:Object.freeze({drivingLab:true,physicsLab:true,sceneLab:true,garage:true,mission:true,production:true})});
 });
}
function all(context={}){return [...legacyModels(context.catalog,context.registry,context.pairs),...nativeModels];}
function resolve(id,context={}){return nativeById.get(id)||legacyModels(context.catalog,context.registry,context.pairs).find(d=>d.id===id)||null;}
function listFor(capability,context={}){return all(context).filter(d=>d.capabilities[capability]===true);}
const unified=Object.freeze({standards,nativeModels,all,resolve,listFor,legacyModels});
const api=Object.freeze({...registry,createRegistry,definitionFor,types,defaultId,standard,views,unified});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else {root.CrimeRushNativeVehicles=api;root.CrimeRushVehicleRegistry=unified;}
})(globalThis);
