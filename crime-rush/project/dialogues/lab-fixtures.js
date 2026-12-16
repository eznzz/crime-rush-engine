// Isolated project fixtures; no live drive state.
(function(root){'use strict';
const modes=['standard','overflow','stress'],scenarios=['welcome','refuel','refusal','repair','shop','inventory','call','sms'];
const long='Перед дальней поездкой внимательно проверьте состояние автомобиля, запас топлива и маршрут. Если что-то непонятно, спросите ещё раз: мы поможем разобраться, прежде чем продолжать движение.';
const word='сверхдлинноесловодляпроверкипереносабезпробелов';
function create({npc='fuelman',player='no-face',mode='standard',scenario='welcome',count=4}={},base,prices,Economy){
 if(!modes.includes(mode)||!scenarios.includes(scenario)||!Number.isInteger(count)||count<1||count>8||!base||!prices||!Economy)throw Error('Invalid LAB fixture');
 if(!/^[a-z][a-z0-9.-]*$/.test(npc)||!/^[a-z][a-z0-9.-]*$/.test(player))throw Error('Invalid LAB portraits');
 const graph=JSON.parse(JSON.stringify(base));graph.id='lab.dialogue';const wallet=Economy.create(prices),missing={refuel:scenario==='refusal'?0:40,repair:30};
 if(scenario==='inventory')wallet.exchange({receive:[{id:'medkit',amount:2},{id:'water',amount:3},{id:'food',amount:1}]});
 const original=graph.nodes.welcome.choices,choices=original.slice(0,Math.min(3,count-1));for(let i=4;i<count;i++){const id='lab-option-'+i,reply=id+'-reply';choices.push({id,label:'Уточнить условия '+(i-3),next:id});graph.nodes[id]={speaker:'$player',text:'Расскажите подробнее об условиях обслуживания.',next:reply};graph.nodes[reply]={speaker:'fuelman',text:'Конечно, давайте продолжим.',next:'service-menu'};}choices.push(original.find(c=>c.id==='leave'));graph.nodes.welcome.choices=choices;graph.nodes['service-menu'].choices=choices;
 graph.start={refuel:'request-fuel',refusal:'request-fuel',repair:'request-repair',shop:'shop'}[scenario]||'welcome';
 const seen=new Set(),walk=id=>{if(seen.has(id))return;seen.add(id);const n=graph.nodes[id];for(const k of [n.next,n.onSuccess,n.onCancel,n.onUnavailable,...(n.choices||[]).map(c=>c.next)].filter(Boolean))walk(k);};walk(graph.start);
 graph.nodes=Object.fromEntries(Object.entries(graph.nodes).filter(([id])=>seen.has(id)));
 for(const n of Object.values(graph.nodes)){if(n.speaker!=='$player')n.speaker=npc;if(mode!=='standard'){n.text+=' '+long+(mode==='stress'?' '+word+' '+long:'');if(n.choices)n.choices=n.choices.map(c=>({...c,label:c.label+' — '+(mode==='stress'?'подробнее об условиях обслуживания и '+word:'уточнить условия обслуживания')}));}}
 const available=()=>true,item=id=>/^(buy|sell)-/.test(id)&&Object.hasOwn(prices.items,id.slice(id.indexOf('-')+1))?prices.items[id.slice(id.indexOf('-')+1)]:null,itemId=id=>id.slice(id.indexOf('-')+1);
 function quote(id){const stock=wallet.snapshot();if(id==='trade'){const t=prices.trade;return (stock.inventory[t.give]||0)>=t.giveAmount&&(stock.inventory[t.receive]||0)+t.receiveAmount<=99?{max:1,step:1,unit:' обмен',kind:'trade'}:null;}const p=item(id);if(p){const n=stock.inventory[itemId(id)]||0;return id.startsWith('sell-')?(n?{max:n,step:1,rate:p.resale,unit:' шт.',kind:'sale',balance:stock.balance}:null):wallet.quote({max:99-n,step:1,rate:p.price,unit:' шт.'});}return Object.hasOwn(missing,id)?wallet.quote({max:missing[id],step:1,rate:id==='refuel'?prices.fuelPerPercent:prices.repairPerPercent,unit:'%'}):null;}
 function execute(id,amount){const q=quote(id);if(!q||!Number.isInteger(amount)||amount<1||amount>q.max)return {ok:false};if(id==='trade'){const t=prices.trade;return {...wallet.exchange({give:[{id:t.give,amount:t.giveAmount}],receive:[{id:t.receive,amount:t.receiveAmount}]}),amount:1,unit:q.unit};}const p=item(id);if(p){return id.startsWith('sell-')?{...wallet.sell(itemId(id),amount,p.resale),credit:amount*p.resale,amount,unit:q.unit}:{...wallet.buy(itemId(id),amount,p.price),unit:q.unit};}return {...wallet.purchase({amount,rate:q.rate,apply:n=>{missing[id]-=n;return n;}}),unit:q.unit};}
 return Object.freeze({graph,playerId:player,available,quote,execute,snapshot:wallet.snapshot,mode,scenario,count,phoneText:mode==='standard'?'Когда будешь в городе, заезжай ко мне.':long+(mode==='stress'?' '+word+' '+long:'')});
}
const api=Object.freeze({modes,scenarios,create});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushDialogueLabFixtures=api;
})(typeof window!=='undefined'?window:globalThis);
