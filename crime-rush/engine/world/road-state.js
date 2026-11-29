/* Instance-owned world clock and travel. The renderer receives a read-only snapshot. */
(function(root){'use strict';
function create(initial={}){
 let time=0,distance=0,steps=0;
 function reset(next={}){const t=next.time??0,d=next.distance??0;if(!Number.isFinite(t)||t<0||!Number.isFinite(d)||d<0)throw Error('Invalid road state');time=t;distance=d;steps=0;return snapshot();}
 function snapshot(){return Object.freeze({time,distance,steps});}
 function advance(dt,travel){if(!Number.isFinite(dt)||dt<0||!Number.isFinite(travel)||travel<0)throw Error('Invalid road step');time+=dt;distance+=travel;steps++;return snapshot();}
 reset(initial);
 return Object.freeze({reset,advance,snapshot});
}
const api=Object.freeze({create});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushRoadState=api;
})(globalThis);
