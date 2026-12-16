const assert=require('node:assert/strict');
const M=require('../engine/dialogue/model.js'),F=require('../project/dialogues/fuelman.js');
M.validate(F);
let fuel=38,health=75,calls=0,allowed=new Set(['refuel','repair','shop']);
const d=M.create(F,{playerId:'governor',available:id=>allowed.has(id),quote:id=>({max:id==='refuel'?100-fuel:100-health,step:1,unit:'%'}),execute(id,amount){calls++;if(!allowed.has(id))return {ok:false};if(id==='refuel')fuel+=amount;else health+=amount;return {ok:true,amount,unit:'%'};}});
const choose=id=>d.choose(id,d.snapshot().revision),advance=()=>d.advance(d.snapshot().revision);
assert.equal(d.snapshot().speaker,'fuelman');assert.equal(choose('refuel').speaker,'governor');assert.equal(advance().transaction,'refuel');
const token=d.snapshot().revision;assert.equal(d.confirm(NaN,token),false);assert.equal(d.confirm(63,token),false);assert.equal(d.confirm(1.5,token),false);assert.equal(calls,0);
assert.equal(d.confirm(20,token).id,'fuel-complete');assert.equal(fuel,58);assert.equal(d.confirm(20,token),false);assert.equal(calls,1);assert.equal(d.snapshot().result.amount,20);
advance();choose('repair');advance();assert.equal(d.cancel(d.snapshot().revision).id,'cancelled');assert.equal(health,75);assert.equal(calls,1);advance();
allowed.delete('repair');assert.equal(d.snapshot().choices.find(c=>c.id==='repair').enabled,false);assert.equal(choose('repair'),false);choose('shop');advance();assert.equal(choose('back').id,'service-menu');
choose('refuel');advance();fuel=100;assert.equal(d.confirm(1,d.snapshot().revision).id,'unavailable');assert.equal(calls,1);advance();choose('leave');assert.equal(advance().closed,true);assert.equal(d.close(),false);assert.equal(d.choose('refuel',d.snapshot().revision),false);
for(const change of [s=>s.start='missing',s=>s.nodes.welcome.choices[0].next='missing',s=>s.nodes.welcome.choices.push(s.nodes.welcome.choices[0]),s=>s.nodes.goodbye.next='welcome',s=>s.mode='passive',s=>s.nodes.extra={speaker:'fuelman',text:'x',end:true}]){const s=structuredClone(F);change(s);assert.throws(()=>M.validate(s));}
const a=M.create(F,{playerId:'alex',available:()=>true}),b=M.create(F,{playerId:'tosha',available:()=>true});a.choose('refuel',0);assert.equal(a.snapshot().speaker,'alex');assert.equal(b.snapshot().speaker,'fuelman');assert.equal(b.snapshot().revision,0);assert.ok(d.snapshot().history.length<=2);
console.log('Dialogue V1: graph validation, session isolation, choice gating, transactions, stale confirmation, cancellation and exit OK');

const sale=M.create(F,{playerId:'alex',quote:id=>({max:2,step:1,unit:' шт.',rate:50,kind:'sale',balance:0}),execute:(id,n)=>({ok:true,amount:n,unit:' шт.',credit:n*50,balance:n*50})});sale.choose('shop',0);sale.advance(1);sale.choose('sell',2);sale.choose('water',3);assert.equal(sale.quote().kind,'sale');assert.equal(sale.confirm(1,4).result.credit,50);assert.equal(sale.confirm(1,4),false);console.log('Dialogue resale result and stale confirmation OK');

const continuity=M.create(F,{playerId:'alex',quote:()=>null});
continuity.choose('refuel',0);const request=continuity.snapshot();assert.equal(request.speaker,'alex');continuity.advance(request.revision);const refused=continuity.confirm(0,continuity.snapshot().revision);assert.equal(refused.id,'unavailable');assert.equal(refused.history.at(-1).speaker,'alex');assert.equal(refused.history.at(-1).text,'Мне нужно заправиться.');const continued=continuity.advance(refused.revision);assert.equal(continued.id,'service-menu');assert.equal(continued.history.at(-1).id,'unavailable');assert.notEqual(continued.text,F.nodes.welcome.text);const farewell=continuity.choose('leave',continued.revision);assert.equal(farewell.id,'goodbye');assert.equal(farewell.history.at(-1).speaker,'alex');assert.equal(farewell.history.at(-1).text,'Уйти');assert.ok(farewell.history.at(-1).revision<farewell.revision);console.log('Dialogue continuity: refusal, new cycle and selected farewell OK');

const sameId=M.create(F,{playerId:'fuelman'});assert.equal(sameId.snapshot().isPlayer,false);assert.equal(sameId.choose('refuel',0).isPlayer,true);assert.equal(sameId.snapshot().history.at(-1).isPlayer,false);console.log('Speaker role stays distinct even when asset IDs match');
// Result utterances report only the outcome; the next menu owns the prompt.
for(const id of ['fuel-complete','repair-complete','cancelled']){const n=F.nodes[id];assert.equal(n.next,'service-menu');assert.ok(!/\?|ещ[ёе] чем|чем.*помочь/i.test(n.text),id+' must not repeat the follow-up prompt');}
for(const id of ['shop-complete','shop-unavailable']){const n=F.nodes[id];assert.equal(n.next,'shop');assert.ok(!/\?|выберите другой товар/i.test(n.text),id+' must not repeat the next shop prompt');}
console.log('Dialogue outcomes and continuation prompts are not duplicated');
