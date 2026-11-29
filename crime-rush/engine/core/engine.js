/* Engine Core 2.0 foundation: independent lifecycle and bounded fixed-step simulation. */
(function(root){'use strict';
function createClock({state={},step=1/60,maxFrame=.25,maxSteps=8,renderInterval=0,update=()=>{},render=()=>{},requestFrame=cb=>root.requestAnimationFrame(cb),cancelFrame=id=>root.cancelAnimationFrame(id),onError=e=>{throw e;}}={}){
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
// Composition API. The old clock-only create(options) contract remains supported.
function createInstance({adapter,clock={},canvas=null,library=null}={}){
 if(typeof adapter!=='function')throw Error('Engine adapter factory required');
 let status='new',pending=null,driver=null,loop=null,failure=null;
 const context=Object.freeze({canvas,library});
 function live(){if(status==='disposed')throw Error('Engine disposed');}
 function ready(){live();if(!loop||!['ready','running','paused','stopped'].includes(status))throw Error('Engine not initialized');}
 function release(){const d=driver;driver=null;d?.dispose?.();}
 function initialize(){
  live();if(pending)return pending;if(status!=='new')throw Error('Engine initialization unavailable');
  status='initializing';
  pending=Promise.resolve().then(async()=>{
   live();driver=adapter(context);if(!driver||typeof driver.render!=='function')throw Error('Invalid engine adapter');
   await driver.initialize?.();live();
   loop=createClock({...clock,update:(_,dt,time)=>driver.update?.(dt,time),render:(_,frame)=>driver.render(frame),onError:e=>{status='failed';failure=String(e.message||e);clock.onError?.(e);}});
   status='ready';return api;
  }).catch(e=>{if(status!=='disposed'){status='failed';failure=String(e.message||e);release();}throw e;});
  return pending;
 }
 function start(){ready();const changed=loop.start();status='running';return changed;}
 function pause(){ready();if(status!=='running')return false;const changed=loop.pause();status='paused';driver.pause?.();return changed;}
 function stop(){ready();loop.stop();status='stopped';driver.pause?.();}
 function tick(dt){ready();return loop.tick(dt);}
 function render(){ready();driver.render({time:loop.stats().time,alpha:0,now:root.performance?.now()??0});}
 function setScene(scene){ready();if(!driver.setScene)throw Error('Scene replacement unsupported');return driver.setScene(scene);}
 function snapshot(){return {status,clock:loop?.stats()??null,error:failure,state:driver?.snapshot?.()??null};}
 function dispose(){if(status==='disposed')return;status='disposed';loop?.dispose();release();}
 const api=Object.freeze({initialize,start,pause,resume:start,stop,tick,render,setScene,snapshot,dispose,stats:()=>loop?.stats()??null});
 return api;
}
function create(options={}){return options.adapter?createInstance(options):createClock(options);}
const api=Object.freeze({create,createClock,createInstance,version:'2.0-foundation'});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushEngine=api;
})(globalThis);
