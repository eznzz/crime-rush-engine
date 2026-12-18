const assert=require('node:assert/strict'),E=require('../engine/economy/model.js'),C=require('../project/economy.js');
const e=E.create(C);assert.equal(e.snapshot().balance,5000);
let fuel=38;const q=e.quote({max:62,step:.01,rate:30,unit:'%'});assert.equal(q.max,62);
let r=e.purchase({amount:20,rate:30,apply:n=>{fuel+=n;return n;}});assert.equal(r.cost,600);assert.equal(fuel,58);assert.equal(e.snapshot().balance,4400);
let calls=0;assert.equal(e.purchase({amount:1000,rate:30,apply:n=>{calls++;return n;}}).ok,false);assert.equal(calls,0);
assert.equal(e.purchase({amount:5,rate:30,apply:()=>0}).ok,false);assert.equal(e.snapshot().balance,4400);
assert.equal(e.purchase({amount:10,rate:30,apply:()=>5}).cost,150);
assert.equal(e.buy('medkit',2,500).cost,1000);assert.equal(e.snapshot().inventory.medkit,2);assert.equal(e.buy('water',1,100).ok,true);
assert.equal(e.buy('food',1.5,200).ok,false);assert.equal(e.buy('food',99,200).ok,false);
const repair=e.quote({max:2,step:.5,rate:1000,unit:' ед.'});assert.equal(repair.max,2);assert.equal(e.purchase({amount:.5,rate:1000,apply:n=>n}).cost,500);
const before=e.snapshot().balance;assert.equal(e.purchase({amount:1,rate:1,apply:n=>{assert.equal(e.buy('food',1,200).ok,false);return n;}}).ok,true);assert.equal(e.snapshot().balance,before-1);
e.reset();assert.deepEqual(e.snapshot(),{balance:5000,inventory:{}});console.log('Economy V1: affordability, actual charge, inventory, reset, reentrancy OK');

const inv=E.create(C);assert.equal(inv.buy('medkit',2,500).ok,true);const prior=inv.snapshot();assert.equal(inv.exchange({give:[{id:'medkit',amount:3}],receive:[{id:'water',amount:1}]}).ok,false);assert.deepEqual(inv.snapshot(),prior);assert.equal(inv.exchange({give:[{id:'medkit',amount:1}],receive:[{id:'water',amount:2}]}).ok,true);assert.deepEqual(inv.snapshot().inventory,{medkit:1,water:2});assert.equal(inv.sell('water',1,50).ok,true);assert.equal(inv.snapshot().balance,4050);assert.equal(inv.sell('water',2,50).ok,false);assert.equal(inv.exchange({receive:[{id:'food',amount:99},{id:'food',amount:1}]}).ok,false);assert.equal(inv.snapshot().inventory.food,undefined);assert.equal(inv.exchange({give:[{id:'water',amount:1}],money:-99999}).ok,false);assert.equal(inv.snapshot().inventory.water,1);console.log('Inventory V1: atomic trade, insufficient stock, resale, limits OK');

// Actual configured prices and barter: no cash charge for a pure item trade.
const play=E.create(C);assert.equal(play.buy('medkit',2,C.items.medkit.price).ok,true);const t=C.trade;assert.equal(play.exchange({give:[{id:t.give,amount:t.giveAmount}],receive:[{id:t.receive,amount:t.receiveAmount}]}).ok,true);assert.equal(play.sell('water',2,C.items.water.resale).ok,true);assert.deepEqual(play.snapshot(),{balance:4100,inventory:{medkit:1,water:1}});console.log('Configured shop buy/trade/resale loop OK');
