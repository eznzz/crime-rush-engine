const assert=require('node:assert/strict'),E=require('../engine/economy/model.js'),C=require('../project/economy.js');
const e=E.create(C);assert.equal(e.snapshot().balance,5000);
let fuel=38;const q=e.quote({max:62,step:.01,rate:30,unit:'%'});assert.equal(q.max,62);
let r=e.purchase({amount:20,rate:30,apply:n=>{fuel+=n;return n;}});assert.equal(r.cost,600);assert.equal(fuel,58);assert.equal(e.snapshot().balance,4400);
let calls=0;assert.equal(e.purchase({amount:1000,rate:30,apply:n=>{calls++;return n;}}).ok,false);assert.equal(calls,0);
assert.equal(e.purchase({amount:5,rate:30,apply:()=>0}).ok,false);assert.equal(e.snapshot().balance,4400);
assert.equal(e.purchase({amount:10,rate:30,apply:()=>5}).cost,150);
const inv=E.create(C);
assert.equal(inv.buy('medkit',1,C.items.medkit.price).ok,true);
assert.equal(inv.buy('medkit',1,C.items.medkit.price).ok,false,'No duplicate item types');
assert.equal(inv.buy('water',2,C.items.water.price).ok,false,'No stacking');
assert.equal(inv.buy('water',1,C.items.water.price).ok,true);
assert.equal(inv.buy('food',1,C.items.food.price).ok,true);
assert.equal(inv.buy('repair-kit',1,C.items['repair-kit'].price).ok,true);
assert.equal(inv.buy('freshener-tree',1,C.items['freshener-tree'].price).ok,true);
assert.equal(inv.buy('freshener-square',1,C.items['freshener-square'].price).ok,true);
assert.equal(inv.buy('water',1,C.items.water.price).ok,false);
assert.equal(inv.buy('freshener-square',1,C.items['freshener-square'].price).ok,false);
assert.equal(inv.snapshot().balance,2800);
const sale=inv.sell('water',1,C.items.water.resale);assert.equal(sale.ok,true);
assert.equal(inv.snapshot().balance,2850);
assert.equal(inv.sell('repair-kit',1,C.items['repair-kit'].resale).ok,false,'Vehicle goods cannot be sold');
assert.equal(inv.consume('medkit'),true);assert.equal(inv.snapshot().inventory.medkit,undefined);
assert.equal(inv.consume('freshener-tree'),true);assert.equal(inv.snapshot().inventory['freshener-tree'],1,'Trip buffs remain owned after activation');
assert.equal(inv.discard('food'),true);assert.equal(inv.snapshot().inventory.food,undefined);
assert.deepEqual(inv.exchangePoints(200,C.pointsPerCurrency),{ok:true,points:200,money:2,balance:2852,inventory:{'repair-kit':1,'freshener-tree':1,'freshener-square':1}});
assert.equal(inv.exchangePoints(99,C.pointsPerCurrency).ok,false);
assert.equal(inv.exchangePoints(100.5,C.pointsPerCurrency).ok,false);
const prior=inv.snapshot();assert.equal(inv.exchange({receive:[{id:'medkit',amount:2}]}).ok,false);assert.deepEqual(inv.snapshot(),prior);
inv.reset();assert.deepEqual(inv.snapshot(),{balance:5000,inventory:{}});
// Synthetic test-only items make both capacity boundaries reachable without changing the catalog.
assert.deepEqual(C.capacities,{player:4,vehicle:3});
const capacity=E.create({...C,items:{...C.items,'test-player-fourth':{category:'player',price:1},'test-player-extra':{category:'player',price:1},'test-vehicle-extra':{category:'vehicle',price:1}}});
for(const id of ['medkit','water','food','test-player-fourth'])assert.equal(capacity.buy(id).ok,true,id);
const playerFull=capacity.snapshot();
assert.equal(capacity.buy('test-player-extra').ok,false);
assert.deepEqual(capacity.snapshot(),playerFull);
for(const id of ['repair-kit','freshener-tree','freshener-square'])assert.equal(capacity.buy(id).ok,true,id);
const bothFull=capacity.snapshot();
assert.equal(Object.keys(bothFull.inventory).length,7);
assert.equal(capacity.buy('test-vehicle-extra').ok,false);
assert.deepEqual(capacity.snapshot(),bothFull);
assert.equal(capacity.discard('water'),true);
const playerFree=capacity.snapshot();
assert.equal(capacity.buy('test-vehicle-extra').ok,false,'Free player slot cannot extend vehicle capacity');
assert.deepEqual(capacity.snapshot(),playerFree);
assert.equal(capacity.buy('test-player-extra').ok,true);
assert.equal(capacity.consume('repair-kit'),true);
const vehicleFree=capacity.snapshot();
assert.equal(capacity.buy('water').ok,false,'Free vehicle slot cannot extend player capacity');
assert.deepEqual(capacity.snapshot(),vehicleFree);
assert.equal(capacity.buy('test-vehicle-extra').ok,true);
assert.equal(capacity.consume('missing'),false);
assert.equal(capacity.discard('missing'),false);
// Catalog contracts are independent of the currently disabled live shop.
const effects={medkit:3,water:1,food:1,'repair-kit':3,'freshener-tree':0,'freshener-square':0};
assert.deepEqual(Object.keys(C.items).sort(),Object.keys(effects).sort());
const catalog=E.create(C);
for(const [id,effect] of Object.entries(effects)){
 const item=C.items[id];
 assert.equal(item.effect,effect,id);
 assert.equal(item.resale,item.price/2,id);
 assert.equal(catalog.buy(id,1,item.price).ok,true,id);
}
for(const [id,item] of Object.entries(C.items)){
 const before=catalog.snapshot();
 if(item.category==='player'){
  const result=catalog.sell(id,1,item.resale);
  assert.equal(result.ok,true,id);
  assert.equal(result.balance,before.balance+item.resale,id);
  assert.equal(catalog.snapshot().inventory[id],undefined,id);
 }else{
  assert.equal(catalog.sell(id,1,item.resale).ok,false,id);
  assert.deepEqual(catalog.snapshot(),before,id);
 }
}
for(const id of ['freshener-tree','freshener-square']){
 assert.equal(C.items[id].buff,id);
 const before=catalog.snapshot();
 assert.equal(catalog.consume(id),true,id);
 assert.equal(catalog.consume(id),true,id);
 assert.deepEqual(catalog.snapshot(),before,id);
}
console.log('Economy V2: affordability, one-per-type categories, sale, consumption, buffs, points exchange and reset OK');
