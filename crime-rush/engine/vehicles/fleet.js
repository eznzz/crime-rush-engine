/* Multi-vehicle preview composition: explicit world coordinates and independent VLS runtimes. */
(function(root){'use strict';
function create({open,library,maxVehicles=8}={}){
 if(typeof open!=='function'||!Number.isSafeInteger(maxVehicles)||maxVehicles<1)throw Error('Invalid fleet configuration');
 const entries=new Map();let pending=0,generation=0,disposed=false,visible=0,drawn=0;
 function live(){if(disposed)throw Error('Fleet disposed');}
 function command(value={}){if(value.steer!==undefined&&!Number.isFinite(value.steer))throw Error('Invalid steering input');return {gas:!!value.gas,brake:!!value.brake,steer:Math.max(-1,Math.min(1,value.steer??0))};}
 async function add({modelId,worldDistance,lane=.25,speedKmh=66,input={}}={}){
  live();if(entries.size+pending>=maxVehicles)throw Error('Fleet capacity exceeded');
  if(typeof modelId!=='string'||!Number.isFinite(worldDistance)||worldDistance<0||!Number.isFinite(lane)||lane< -2||lane>2||!Number.isFinite(speedKmh)||speedKmh<0||speedKmh>155)throw Error('Invalid fleet spawn');
  const control=command(input),token=generation;pending++;let runtime;
  try{runtime=await open(library,modelId);live();if(token!==generation)throw Error('Fleet spawn cancelled');if(runtime.definition.family!=='vehicle-lab')throw Error('Fleet requires Vehicle Lab Standard');
   const motion=runtime.createMotion({worldDistance,lane,speedKmh}),id=runtime.snapshot().identity.instanceId;if(entries.has(id))throw Error('Duplicate vehicle instance');entries.set(id,{runtime,motion,input:control});return runtime.snapshot();
  }catch(e){runtime?.dispose();throw e;}finally{pending--;}
 }
 function remove(id){const e=entries.get(id);if(!e)return false;entries.delete(id);e.runtime.dispose();return true;}
 function clear(){generation++;for(const id of [...entries.keys()])remove(id);visible=0;drawn=0;}
 function setInput(id,value){live();const e=entries.get(id);if(!e)throw Error('Unknown fleet vehicle');e.input=command(value);}
 function step(dt,roadFor=()=>({})){live();for(const e of entries.values())e.motion.step(dt,e.input,roadFor(e.runtime.snapshot()));}
 function queue({ctx,project,worldDistance,physicalLane=(z,lane)=>lane,referenceHeight,scale,depth=1800,enqueue}){
  live();visible=0;drawn=0;
  for(const e of entries.values()){const s=e.runtime.snapshot().state,z=s.worldDistance-worldDistance;if(z<0||z>=depth)continue;
   const p=project(z),x=p.center+p.half*physicalLane(z,s.lane),h=referenceHeight*scale*p.q;
   if(!Number.isFinite(x)||!Number.isFinite(h)||h<1)continue;visible++;
   enqueue(z,()=>{e.runtime.drawMotion(ctx,x,p.y,h);drawn++;},3);
  }
 }
 function dispose(){if(!disposed){disposed=true;clear();}}
 return Object.freeze({add,remove,clear,setInput,step,queue,snapshot:()=>[...entries.values()].map(e=>e.runtime.snapshot()),stats:()=>({count:entries.size,pending,visible,drawn}),dispose});
}
const api=Object.freeze({create});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushVehicleFleet=api;
})(globalThis);
