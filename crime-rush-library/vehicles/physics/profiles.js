/* Individual game-physics passports, initialized to the approved shared balance.
 * No real-world mass, engine output or measured acceleration is asserted. */
(function(root){'use strict';
const freeze=v=>{for(const x of Object.values(v))if(x&&typeof x==='object')freeze(x);return Object.freeze(v);};
const baseline=[
  {
    "schemaVersion": 1,
    "id": "classic",
    "title": "Классика",
    "status": "baseline-not-individually-calibrated",
    "maxSpeedKmh": 140,
    "longitudinal": {
      "power": 1,
      "brake": 1,
      "drag": 1,
      "pedalRate": 9,
      "body": 1,
      "cameraSpeed": 0.5
    },
    "steering": {
      "response": 7,
      "returnRate": 10,
      "maxLateral": 0.6,
      "steeringYaw": 15,
      "perspective": 0.42,
      "warp": 0.65
    }
  },
  {
    "schemaVersion": 1,
    "id": "yaichnitsa",
    "title": "Яичница",
    "status": "baseline-not-individually-calibrated",
    "maxSpeedKmh": 140,
    "longitudinal": {
      "power": 1,
      "brake": 1,
      "drag": 1,
      "pedalRate": 9,
      "body": 1,
      "cameraSpeed": 0.5
    },
    "steering": {
      "response": 7,
      "returnRate": 10,
      "maxLateral": 0.6,
      "steeringYaw": 15,
      "perspective": 0.42,
      "warp": 0.65
    }
  }
];
// Independent literal snapshots of the Vasilisa balance; no donor reference at runtime.
const copiedProfiles=[
  {
    "schemaVersion": 1,
    "id": "juls",
    "title": "Джулс",
    "status": "baseline-not-individually-calibrated",
    "maxSpeedKmh": 140,
    "longitudinal": {
      "power": 1,
      "brake": 1,
      "drag": 1,
      "pedalRate": 9,
      "body": 1,
      "cameraSpeed": 0.5
    },
    "steering": {
      "response": 7,
      "returnRate": 10,
      "maxLateral": 0.6,
      "steeringYaw": 15,
      "perspective": 0.42,
      "warp": 0.65
    }
  },
  {
    "schemaVersion": 1,
    "id": "x-car",
    "title": "X-Car",
    "status": "baseline-not-individually-calibrated",
    "maxSpeedKmh": 140,
    "longitudinal": {
      "power": 1,
      "brake": 1,
      "drag": 1,
      "pedalRate": 9,
      "body": 1,
      "cameraSpeed": 0.5
    },
    "steering": {
      "response": 7,
      "returnRate": 10,
      "maxLateral": 0.6,
      "steeringYaw": 15,
      "perspective": 0.42,
      "warp": 0.65
    }
  }
];
const entries=freeze([...baseline,...copiedProfiles,...[["surfer","Сёрфер"],["pobeditel","Победитель"],["vasilisa","Василиса"],["sputnik","Спутник"],["kosmich","Космич"],["niva","Нива"],["kremovaya","Кремовая"],["kosmich-u","Космич-У"],["zazik","Зазик"],["police1","Полиция 1"],["solyanka","Солянка"],["bus-pazik","bus-pazik"],["kalinka","kalinka"],["priora-blue","priora-blue"],["kalinka-1","kalinka-1"],["kalinka-2","kalinka-2"],["kalinka-3","kalinka-3"],["prio","prio"],["bychok","bychok"]].map(([id,title])=>({...baseline[0],id,title,longitudinal:{...baseline[0].longitudinal},steering:{...baseline[0].steering}}))]);
const byId=new Map(entries.map(p=>[p.id,p]));
const aliases=Object.freeze({"t1-master-white":"classic","t1-yaichnitsa":"yaichnitsa","t1-surfer":"surfer","t2-pobeditel":"pobeditel","t3-vasilek":"vasilisa","t4-sputnik":"sputnik","t5-kosmich":"kosmich","trfc-bus-pazik":"bus-pazik","trfc-kalinka":"kalinka","trfc-police1":"police1","trfc-priora-blue":"priora-blue","trfc-kalinka-1":"kalinka-1","trfc-kalinka-2":"kalinka-2","trfc-kalinka-3":"kalinka-3","trfc-prio":"prio","t1-niva":"niva","t3-shestroyka":"kremovaya","t5-muniversal":"kosmich-u","t6-zazik":"zazik","trfc-bychok":"bychok","t3-solyanka":"solyanka","t1-master-white-r13":"classic","t1-yaichnitsa-r5":"yaichnitsa","t1-classic":"classic","t3-vasilisa":"vasilisa","t3-kremovaya":"kremovaya","t5-kosmich-u":"kosmich-u"});
function get(id){return byId.get(Object.hasOwn(aliases,id)?aliases[id]:id)||null;}
function requireProfile(id){const p=get(id);if(!p)throw Error('Неизвестный профиль физики: '+id);return p;}
function limit(id,bonus=0,condition=1){const p=requireProfile(id),b=Number.isFinite(bonus)?Math.max(0,Math.min(15,bonus)):0,h=Number.isFinite(condition)?Math.max(0,Math.min(1,condition)):1;return Math.min(155,p.maxSpeedKmh+b)*h;}
const api=Object.freeze({list:()=>entries.slice(),get,requireProfile,limit});
if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushVehiclePhysics=api;
})(globalThis);
