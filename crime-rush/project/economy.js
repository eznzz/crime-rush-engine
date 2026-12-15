// Provisional playtest values, not final game balance.
(function(root){'use strict';
const config=Object.freeze({initial:5000,currency:'₽',trade:Object.freeze({give:'medkit',giveAmount:1,receive:'water',receiveAmount:3}),fuelPerPercent:30,repairPerPercent:50,items:Object.freeze({medkit:Object.freeze({label:'Аптечка',price:500,resale:250}),water:Object.freeze({label:'Вода',price:100,resale:50}),food:Object.freeze({label:'Хот-дог',price:200,resale:100})})});
if(typeof module==='object'&&module.exports)module.exports=config;else root.CrimeRushEconomyConfig=config;
})(typeof window!=='undefined'?window:globalThis);
