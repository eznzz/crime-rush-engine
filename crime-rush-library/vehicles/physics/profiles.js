/* Individual game-physics passports, initialized to the approved shared balance.
 * No real-world mass, engine output or measured acceleration is asserted. */
(function(root){'use strict';
const freeze=v=>{for(const x of Object.values(v))if(x&&typeof x==='object')freeze(x);return Object.freeze(v);};
const baseline=[
  {
    "schemaVersion": 1,
    "id": "pobeditel",
    "title": "Победа",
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
    "title": "Яичница Legacy",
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
    "id": "m412-01",
    "title": "Москвич 412",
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
    "id": "sputnik",
    "title": "Спутник 2108",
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
    "id": "vasilek",
    "title": "Василёк",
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
    "id": "t1-master-white",
    "title": "Классика 1",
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
    "id": "t1-yaichnitsa",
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
const entries=freeze([...baseline,...[["t1-surfer","Сёрфер"],["t2-pobeditel","Победитель"],["t3-vasilek","Василёк"],["t4-sputnik","Спутник"],["t5-kosmich","Космич"],["t1-niva","Нива"],["t3-shestroyka","Шестёрка"],["t5-muniversal","М-универсал"],["t6-zazik","Зазик"],["trfc-police1","Полиция 1"],["t3-solyanka","Солянка"]].map(([id,title])=>({...baseline[5],id,title,longitudinal:{...baseline[5].longitudinal},steering:{...baseline[5].steering}}))]);
const byId=new Map(entries.map(p=>[p.id,p]));
function get(id){return byId.get(id)||null;}
function requireProfile(id){const p=get(id);if(!p)throw Error('Неизвестный профиль физики: '+id);return p;}
function limit(id,bonus=0,condition=1){const p=requireProfile(id),b=Number.isFinite(bonus)?Math.max(0,Math.min(15,bonus)):0,h=Number.isFinite(condition)?Math.max(0,Math.min(1,condition)):1;return Math.min(155,p.maxSpeedKmh+b)*h;}
const api=Object.freeze({list:()=>entries.slice(),get,requireProfile,limit});
if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushVehiclePhysics=api;
})(globalThis);
