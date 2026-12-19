const assert=require('node:assert/strict'),Fixture=require('../project/dialogues/lab-fixtures.js'),base=require('../project/dialogues/fuelman.js'),prices=require('../project/economy.js'),Economy=require('../engine/economy/model.js'),Model=require('../engine/dialogue/model.js');
const original=JSON.stringify(base);
let combinations=0;
for(const mode of Fixture.modes)for(const scenario of Fixture.scenarios)for(let count=1;count<=8;count++){
 const f=Fixture.create({npc:'fuelman',player:'no-face',mode,scenario,count},base,prices,Economy);
 // Model.create validates the graph before copying and freezing it.
 const session=Model.create(f.graph,{playerId:f.playerId,available:f.available,quote:f.quote,execute:f.execute});
 combinations++;
 const state=scenario==='welcome'||mode!=='standard'?session.snapshot():null;
 if(scenario==='welcome')assert.equal(state.choices.length,count);
 assert.ok(Object.values(f.graph.nodes).every(n=>n.speaker==='fuelman'||n.speaker==='$player'));
 assert.equal(f.snapshot().balance,5000);
 if(mode!=='standard')assert.ok(state.text.length>100);
}
assert.equal(combinations,192,'All LAB combinations must run');
assert.equal(JSON.stringify(base),original,'Project scenario must remain unchanged');
const f=Fixture.create({npc:'no-face',player:'fuelman',scenario:'refuel'},base,prices,Economy);
const model=Model.create(f.graph,{playerId:f.playerId,available:f.available,quote:f.quote,execute:f.execute});const q=model.quote();assert.equal(q.max,40);const request=model.snapshot();assert.equal(request.text,'Мне нужно заправиться.');assert.equal(f.snapshot().balance,5000);const completed=model.confirm(q.max,request.revision);assert.equal(completed.id,'fuel-complete');assert.equal(completed.history.at(-1).text,'Мне нужно заправиться.');assert.equal(completed.history.at(-1).isPlayer,true);assert.equal(f.snapshot().balance,3800);assert.equal(f.quote('refuel'),null);
const other=Fixture.create({scenario:'refusal'},base,prices,Economy);assert.equal(other.quote('refuel'),null);assert.equal(other.snapshot().balance,5000);assert.equal(f.snapshot().balance,3800);
const shop=Fixture.create({scenario:'shop'},base,prices,Economy);assert.equal(shop.execute('buy-medkit',1).ok,true);assert.equal(shop.execute('buy-medkit',1).ok,false);assert.equal(shop.execute('buy-repair-kit',1).ok,true);assert.equal(shop.execute('sell-repair-kit',1).ok,false);assert.equal(shop.execute('sell-medkit',1).ok,true);assert.deepEqual(shop.snapshot(),{balance:4150,inventory:{'repair-kit':1}});
assert.equal(shop.execute('points-exchange',100).ok,true);assert.equal(shop.snapshot().balance,4151);
const inventory=Fixture.create({scenario:'inventory'},base,prices,Economy);assert.deepEqual(inventory.snapshot().inventory,{medkit:1,water:1,food:1});
assert.throws(()=>Fixture.create({count:9},base,prices,Economy));console.log('Dialogue LAB fixtures: 192 combinations, graph validity, unique items, sales, points exchange and services OK');
