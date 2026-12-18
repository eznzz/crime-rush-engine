// Integer-ruble wallet and bounded inventory. Trusted synchronous gameplay adapter only.
(function(root){'use strict';
function create({initial=5000}={}){
 if(!Number.isSafeInteger(initial)||initial<0)throw Error('Invalid initial balance');
 let balance=initial,busy=false;const inventory=new Map();
 const snapshot=()=>({balance,inventory:Object.fromEntries(inventory)});
 function cost(amount,rate){if(!Number.isFinite(amount)||amount<=0||!Number.isFinite(rate)||rate<=0)return null;const n=Math.ceil(amount*rate-1e-8);return Number.isSafeInteger(n)&&n>0?n:null;}
 function quote({max,step,rate,unit}){if(!Number.isFinite(max)||!Number.isFinite(step)||max<=0||step<=0||!Number.isFinite(rate)||rate<=0)return null;
 const steps=Math.floor(Math.min(max,balance/rate)/step+1e-9);if(!Number.isSafeInteger(steps)||steps<1)return null;const limit=steps*step;return {max:limit,step,rate,unit,balance};}
 function purchase({amount,rate,apply}){const reserved=cost(amount,rate);if(busy||reserved===null||reserved>balance||typeof apply!=='function')return {ok:false};busy=true;
 try{const actual=apply(amount);if(!Number.isFinite(actual)||actual<=0||actual>amount+1e-7)return {ok:false};const charged=cost(Math.min(actual,amount),rate);if(charged===null||charged>reserved)throw Error('Invalid actual service charge');balance-=charged;return {ok:true,amount:Math.min(actual,amount),cost:charged,balance};}finally{busy=false;}}
 function buy(id,amount,rate){if(typeof id!=='string'||!/^[a-z][a-z0-9-]*$/.test(id)||!Number.isSafeInteger(amount)||amount<=0||amount+(inventory.get(id)||0)>99)return {ok:false};return purchase({amount,rate,apply:n=>{inventory.set(id,(inventory.get(id)||0)+n);return n;}});}
 function reset(){if(busy)return false;balance=initial;inventory.clear();return true;}
 // Atomic inventory deltas; callers supply trusted project-owned item IDs and prices.
 function exchange({give=[],receive=[],money=0}={}){
  if(busy||!Array.isArray(give)||!Array.isArray(receive)||!Number.isSafeInteger(money)||!Number.isSafeInteger(balance+money)||balance+money<0)return {ok:false};
  const valid=x=>x&&typeof x.id==='string'&&/^[a-z][a-z0-9-]*$/.test(x.id)&&Number.isSafeInteger(x.amount)&&x.amount>0&&x.amount<=99;
  if(!give.every(valid)||!receive.every(valid)||give.length>99||receive.length>99)return {ok:false};
  const next=new Map(inventory);
  for(const x of give){const n=(next.get(x.id)||0)-x.amount;if(n<0)return {ok:false};if(n===0)next.delete(x.id);else next.set(x.id,n);}
  for(const x of receive){const n=(next.get(x.id)||0)+x.amount;if(n>99)return {ok:false};next.set(x.id,n);}
  inventory.clear();for(const [id,n] of next)inventory.set(id,n);balance+=money;return {ok:true,...snapshot()};
 }
 function sell(id,amount,rate){const money=amount*rate;if(!Number.isSafeInteger(amount)||amount<=0||!Number.isSafeInteger(rate)||rate<=0||!Number.isSafeInteger(money))return {ok:false};return exchange({give:[{id,amount}],money});}
 return Object.freeze({snapshot,quote,purchase,buy,exchange,sell,reset});
}
const api=Object.freeze({create});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushEconomy=api;
})(typeof window!=='undefined'?window:globalThis);
