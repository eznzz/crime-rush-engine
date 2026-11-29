/* Vehicle instance identity and serializable kinematics, independent of canvas and transport. */
(function(root){'use strict';
const schemaVersion=1,copy=x=>JSON.parse(JSON.stringify(x)),keys=['worldDistance','lane','lateralVelocity','yawDeg','speedKmh','braking'];
let serial=0;
function newId(){return root.crypto?.randomUUID?.()??'local-vehicle-'+(++serial);}
function validate(state){
 if(!state||Object.keys(state).length!==keys.length||keys.some(k=>!Object.hasOwn(state,k)))throw Error('Invalid vehicle state fields');
 const n=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
 if((state.worldDistance===null)!==(state.lane===null)||state.worldDistance!==null&&!n(state.worldDistance,0,Number.MAX_SAFE_INTEGER)||state.lane!==null&&!n(state.lane,-4,4)||!n(state.lateralVelocity,-10,10)||!n(state.yawDeg,-180,180)||!n(state.speedKmh,0,155)||typeof state.braking!=='boolean')throw Error('Invalid vehicle kinematics');
 return state;
}
function create(definition,{instanceId=newId()}={}){
 if(definition?.family!=='vehicle-lab'||definition.standard!=='vehicle-lab-standard'||!Number.isSafeInteger(definition.standardVersion)||!Number.isSafeInteger(definition.typeVersion)||typeof definition.id!=='string'||typeof definition.type!=='string'||typeof definition.physicsProfile!=='string')throw Error('Invalid Vehicle Lab definition');
 if(typeof instanceId!=='string'||!/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(instanceId))throw Error('Invalid vehicle instance ID');
 const identity=Object.freeze({instanceId,modelId:definition.id,type:definition.type,typeVersion:definition.typeVersion,standard:definition.standard,standardVersion:definition.standardVersion,physicsProfileId:definition.physicsProfile});
 let state={worldDistance:null,lane:null,lateralVelocity:0,yawDeg:0,speedKmh:0,braking:false},revision=0,disposed=false;
 function live(){if(disposed)throw Error('Vehicle instance disposed');}
 function snapshot(){live();return {schemaVersion,identity:{...identity},revision,state:{...state}};}
 function update(patch){live();if(!patch||typeof patch!=='object'||Array.isArray(patch)||Object.keys(patch).some(k=>!keys.includes(k)))throw Error('Invalid vehicle state patch');const next=validate({...state,...patch});if(keys.some(k=>next[k]!==state[k])){state=next;revision++;}return snapshot();}
 function applySnapshot(value){live();if(value?.schemaVersion!==schemaVersion||!value.identity||Object.keys(value.identity).length!==Object.keys(identity).length||Object.keys(identity).some(k=>value.identity[k]!==identity[k])||!Number.isSafeInteger(value.revision)||value.revision<revision)throw Error('Incompatible or stale vehicle snapshot');const next=validate(value.state);if(value.revision===revision&&keys.some(k=>next[k]!==state[k]))throw Error('Conflicting vehicle revision');state=copy(next);revision=value.revision;return snapshot();}
 function dispose(){disposed=true;}
 return Object.freeze({identity,update,snapshot,applySnapshot,dispose});
}
const api=Object.freeze({create,schemaVersion});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushVehicleInstanceState=api;
})(globalThis);
