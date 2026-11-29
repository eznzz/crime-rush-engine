/* Engine Core 2.0 foundation: independent lifecycle and bounded fixed-step simulation. */
(function(root){'use strict';
function create({state={},step=1/60,maxFrame=.25,maxSteps=8,renderInterval=0,update=()=>{},render=()=>{},requestFrame=cb=>root.requestAnimationFrame(cb),cancelFrame=id=>root.cancelAnimationFrame(id),onError=e=>{throw e;}}={}){
 if(!Number.isFinite(step)||step<=0||!Number.isFinite(maxFrame)||maxFrame<step||!Number.isSafeInteger(maxSteps)||maxSteps<1||!Number.isFinite(renderInterval)||renderInterval<0)throw Error('Invalid engine clock configuration');
 let status='stopped',handle=null,last=null,lastRender=null,accumulator=0,ticks=0,dropped=0,epoch=0;
 function advance(delta){if(!Number.isFinite(delta)||delta<0)throw Error('Invalid delta');const accepted=Math.min(delta,maxFrame);dropped+=delta-accepted;accumulator+=accepted;let count=0;while(accumulator+1e-12>=step&&count<maxSteps){update(state,step,(ticks+1)*step);ticks++;count++;accumulator=Math.max(0,accumulator-step);}if(accumulator>=step){const skip=Math.floor(accumulator/step)*step;dropped+=skip;accumulator-=skip;}return count;}
 function resetClock(){last=null;lastRender=null;accumulator=0;}
 function schedule(){const token=epoch;handle=requestFrame(now=>{if(token!==epoch||status!=='running')return;handle=null;try{if(!Number.isFinite(now))throw Error('Invalid frame timestamp');const delta=last===null?0:Math.max(0,(now-last)/1000);last=now;advance(delta);if(lastRender===null||now-lastRender>=renderInterval){lastRender=now;render(state,{time:ticks*step,alpha:accumulator/step,now});}if(status==='running'&&token===epoch)schedule();}catch(e){halt('stopped');onError(e);}});}
 function halt(next){epoch++;if(handle!==null){cancelFrame(handle);handle=null;}status=next;resetClock();}
 function live(){if(status==='disposed')throw Error('Engine disposed');}
 function start(){live();if(status==='running')return false;status='running';resetClock();schedule();return true;}
 function pause(){live();if(status!=='running')return false;halt('paused');return true;}
 function stop(){live();halt('stopped');}
 function dispose(){if(status!=='disposed')halt('disposed');}
 function tick(delta){live();if(status==='running')throw Error('Cannot manually tick a running engine');return advance(delta);}
 return Object.freeze({start,pause,stop,dispose,tick,stats:()=>({status,ticks,time:ticks*step,droppedSeconds:dropped,step})});
}
const api=Object.freeze({create,version:'2.0-foundation'});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushEngine=api;
})(globalThis);
