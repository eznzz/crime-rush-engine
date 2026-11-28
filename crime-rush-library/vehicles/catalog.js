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
    "title": "Яичница v2.0",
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
const api=Object.freeze({...registry,createRegistry,definitionFor,types,defaultId,standard,views});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CrimeRushNativeVehicles=api;
})(globalThis);
