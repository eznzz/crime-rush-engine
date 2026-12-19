// Dialogue V1: declarative graph, no DOM, clock or gameplay dependencies.
(function(root){
'use strict';
const own=(o,k)=>Object.hasOwn(o,k),id=v=>typeof v==='string'&&/^[a-z][a-z0-9.-]*$/.test(v);
const text=v=>typeof v==='string'&&v.length>0&&v.length<=4096;
function validate(s){
 if(!s||s.schemaVersion!==1||!id(s.id)||!['passive','interactive','modal'].includes(s.mode)||!s.nodes||typeof s.nodes!=='object'||Array.isArray(s.nodes))throw Error('Invalid dialogue schema');
 const keys=Object.keys(s.nodes);if(!keys.length||keys.length>256||!own(s.nodes,s.start))throw Error('Invalid start');
 const edge=k=>{if(!id(k)||!own(s.nodes,k))throw Error('Unknown dialogue node: '+k);};
 for(const key of keys){const n=s.nodes[key];if(!id(key)||!n||!(n.speaker==='$player'||id(n.speaker))||!text(n.text))throw Error('Invalid dialogue node: '+key);
 const modes=[n.next!==undefined,n.choices!==undefined,n.transaction!==undefined,n.end===true].filter(Boolean);if(modes.length!==1)throw Error('Ambiguous dialogue node: '+key);
 if(n.next!==undefined)edge(n.next);
 if(n.choices!==undefined){if(!Array.isArray(n.choices)||!n.choices.length||n.choices.length>8)throw Error('Invalid choices');const ids=new Set();for(const c of n.choices){if(!c||!id(c.id)||ids.has(c.id)||!text(c.label)||(c.requires!==undefined&&!id(c.requires)))throw Error('Invalid choice');ids.add(c.id);edge(c.next);}}
 if(n.automatic!==undefined&&(n.automatic!=='full'||n.transaction===undefined))throw Error('Invalid automatic transaction');
 if(n.transaction!==undefined){if(s.mode!=='modal'||!id(n.transaction))throw Error('Invalid transaction');for(const k of ['onSuccess','onCancel','onUnavailable'])edge(n[k]);}
 if(s.mode==='passive'&&(n.choices||n.transaction))throw Error('Passive dialogue cannot act');
 }
 const visited=new Set(),walk=k=>{if(visited.has(k))return;visited.add(k);const n=s.nodes[k];for(const t of [n.next,...(n.choices||[]).map(c=>c.next),n.onSuccess,n.onCancel,n.onUnavailable].filter(v=>v!==undefined))walk(t);};walk(s.start);
 if(visited.size!==keys.length)throw Error('Unreachable dialogue node');
 if(!keys.some(k=>s.nodes[k].end===true))throw Error('No dialogue exit');
 return s;
}
function freeze(o){if(o&&typeof o==='object'){for(const v of Object.values(o))freeze(v);Object.freeze(o);}return o;}
function create(scenario,{playerId,available=()=>true,quote=()=>null,execute=()=>null}={}){
 const s=freeze(JSON.parse(JSON.stringify(validate(scenario))));if(!id(playerId))throw Error('Invalid player identity');
 let current=s.start,revision=0,closed=false,busy=false,history=[],result=null;
 const node=()=>closed?null:s.nodes[current];
 const speaker=n=>n.speaker==='$player'?playerId:n.speaker;
 const snapshot=()=>{const n=node();return {id:closed?null:current,revision,mode:s.mode,closed,busy,speaker:n?speaker(n):null,isPlayer:n?.speaker==='$player',text:n?.text??null,choices:(n?.choices||[]).map(c=>({...c,enabled:!c.requires||available(c.requires)===true})),transaction:n?.transaction??null,automatic:n?.automatic??null,end:n?.end===true,history:history.map(v=>({...v})),result:result?{...result}:null};};
 function remember(entry){const last=history.at(-1);if(last&&last.speaker===entry.speaker&&last.isPlayer===entry.isPlayer)history[history.length-1]=entry;else{history.push(entry);if(history.length>2)history.shift();}}
 function move(next,{record=true}={}){const n=node();if(n&&record)remember({id:current,revision,speaker:speaker(n),isPlayer:n.speaker==='$player',text:n.text,result:result?{...result}:null});current=next;revision++;return snapshot();}
 function guard(token){return !closed&&!busy&&token===revision;}
 function getQuote(){const n=node();if(!n?.transaction||busy)return null;const q=quote(n.transaction);if(!q||!Number.isFinite(q.max)||!Number.isFinite(q.step)||q.max<=0||q.step<=0||typeof q.unit!=='string')return null;return {max:q.max,step:q.step,unit:q.unit,...(Number.isFinite(q.rate)&&q.rate>0?{rate:q.rate,balance:q.balance}: {}),...(q.kind==='sale'||q.kind==='trade'||q.kind==='item-buy'||q.kind==='points-exchange'||q.kind==='service-free'?{kind:q.kind}: {})};}
 return Object.freeze({snapshot,quote:getQuote,
 advance(token){if(!guard(token))return false;const n=node();if(n.end){this.close();return snapshot();}return n.next?move(n.next):false;},
 choose(choice,token){if(!guard(token))return false;const c=node().choices?.find(c=>c.id===choice);if(!c||(c.requires&&available(c.requires)!==true))return false;if(node().speaker!=='$player'&&s.nodes[c.next].speaker!=='$player'){remember({id:current,revision,speaker:speaker(node()),isPlayer:false,text:node().text,result:result?{...result}:null});remember({id:current,revision,speaker:playerId,isPlayer:true,text:c.label,choice:true,result:null});return move(c.next,{record:false});}return move(c.next);},
 cancel(token){if(!guard(token)||!node().transaction)return false;return move(node().onCancel);},
 confirm(amount,token){if(!guard(token)||!node().transaction)return false;const n=node(),q=getQuote();if(!q)return move(n.onUnavailable,{record:n.automatic==='full'});if(!Number.isFinite(amount)||amount<=0||amount>q.max+1e-9||(n.automatic==='full'?amount!==q.max:Math.abs(amount/q.step-Math.round(amount/q.step))>1e-7))return false;busy=true;let r;try{r=execute(n.transaction,amount);}finally{busy=false;}if(closed)return false;if(!r||r.ok!==true||!Number.isFinite(r.amount)||r.amount<=0||r.amount>amount+1e-9||(n.automatic==='full'&&r.amount<amount-1e-9)||typeof r.unit!=='string')return move(n.onUnavailable);result={amount:r.amount,unit:r.unit,...(Number.isSafeInteger(r.cost)?{cost:r.cost,balance:r.balance}:{}),...(Number.isSafeInteger(r.credit)?{credit:r.credit,balance:r.balance}:{})};return move(n.onSuccess);},
 close(){if(closed)return false;closed=true;revision++;return true;}
 });
}
const api=Object.freeze({validate,create});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushDialogueModel=api;
})(typeof window!=='undefined'?window:globalThis);
