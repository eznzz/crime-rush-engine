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
 return Object.freeze({snapshot,quote,purchase,buy,reset});
}
const api=Object.freeze({create});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushEconomy=api;
})(typeof window!=='undefined'?window:globalThis);
