// Ruble wallet and non-stacking categorized inventory.
(function(root){'use strict';
function create({initial=5000,items=null,capacities={player:4,vehicle:3}}={}){
 if(!Number.isSafeInteger(initial)||initial<0)throw Error('Invalid initial balance');
 let balance=initial,busy=false;const inventory=new Map();
 const snapshot=()=>({balance,inventory:Object.fromEntries(inventory)});
 const category=id=>items?.[id]?.category||'player';
 function cost(amount,rate){if(!Number.isFinite(amount)||amount<=0||!Number.isFinite(rate)||rate<=0)return null;const n=Math.ceil(amount*rate-1e-8);return Number.isSafeInteger(n)&&n>0?n:null;}
 function quote({max,step,rate,unit}){if(!Number.isFinite(max)||!Number.isFinite(step)||max<=0||step<=0||!Number.isFinite(rate)||rate<=0)return null;const steps=Math.floor(Math.min(max,balance/rate)/step+1e-9);if(!Number.isSafeInteger(steps)||steps<1)return null;return {max:steps*step,step,rate,unit,balance};}
 function valid(next){if(!items)return [...next.values()].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=99);const used={player:0,vehicle:0};for(const [id,n] of next){if(!Object.hasOwn(items,id)||n!==1||!Object.hasOwn(used,category(id)))return false;if(++used[category(id)]>capacities[category(id)])return false;}return true;}
 function purchase({amount,rate,apply}){const reserved=cost(amount,rate);if(busy||reserved===null||reserved>balance||typeof apply!=='function')return {ok:false};busy=true;try{const actual=apply(amount);if(!Number.isFinite(actual)||actual<=0||actual>amount+1e-7)return {ok:false};const charged=cost(Math.min(actual,amount),rate);if(charged===null||charged>reserved)throw Error('Invalid actual service charge');balance-=charged;return {ok:true,amount:Math.min(actual,amount),cost:charged,balance};}finally{busy=false;}}
 function buy(id,amount=1,rate=items?.[id]?.price){if(!items||!Object.hasOwn(items,id)||amount!==1||!Number.isSafeInteger(rate)||rate<=0||busy)return {ok:false};const next=new Map(inventory);if(next.has(id))return {ok:false};next.set(id,1);if(!valid(next)||rate>balance)return {ok:false};balance-=rate;inventory.set(id,1);return {ok:true,cost:rate,balance,...{inventory:Object.fromEntries(inventory)}};}
 function exchange({give=[],receive=[],money=0}={}){if(busy||!Array.isArray(give)||!Array.isArray(receive)||!Number.isSafeInteger(money)||!Number.isSafeInteger(balance+money)||balance+money<0)return {ok:false};const validDelta=x=>x&&typeof x.id==='string'&&/^[a-z][a-z0-9-]*$/.test(x.id)&&Number.isSafeInteger(x.amount)&&x.amount>0&&x.amount<=99;if(!give.every(validDelta)||!receive.every(validDelta)||give.length>99||receive.length>99)return {ok:false};const next=new Map(inventory);for(const x of give){const n=(next.get(x.id)||0)-x.amount;if(n<0)return {ok:false};if(n===0)next.delete(x.id);else next.set(x.id,n);}for(const x of receive){const n=(next.get(x.id)||0)+x.amount;if(n>99)return {ok:false};next.set(x.id,n);}if(!valid(next))return {ok:false};inventory.clear();for(const [id,n] of next)inventory.set(id,n);balance+=money;return {ok:true,...snapshot()};}
 function sell(id,amount=1,rate=Math.floor((items?.[id]?.price||0)/2)){if(!items||category(id)!=='player'||amount!==1||!Number.isSafeInteger(rate)||rate<=0||!inventory.has(id))return {ok:false};inventory.delete(id);balance+=rate;return {ok:true,amount:1,credit:rate,...snapshot()};}
 function discard(id){if(!inventory.has(id))return false;inventory.delete(id);return true;}
 function consume(id){if(!inventory.has(id))return false;if(items?.[id]?.buff)return true;inventory.delete(id);return true;}
 function exchangePoints(points,rate=100){if(!Number.isSafeInteger(points)||!Number.isSafeInteger(rate)||rate<=0||points<rate||points%rate!==0)return {ok:false};const money=points/rate;if(!Number.isSafeInteger(balance+money))return {ok:false};balance+=money;return {ok:true,points,money,...snapshot()};}
 function reset(){if(busy)return false;balance=initial;inventory.clear();return true;}
 return Object.freeze({snapshot,quote,purchase,buy,exchange,sell,discard,consume,exchangePoints,reset});
}
const api=Object.freeze({create});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushEconomy=api;
})(typeof window!=='undefined'?window:globalThis);
