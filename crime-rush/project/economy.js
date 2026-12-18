// Provisional gameplay balance for the inventory and roadside shop.
(function(root){'use strict';
const item=(label,category,price,resale,effect,description,glyph,buff=null)=>Object.freeze({label,category,price,resale,effect,description,glyph,...(buff?{buff}: {})});
const config=Object.freeze({
 initial:5000,currency:'₽',playerConditionMax:5,vehicleConditionMax:5,pointsPerCurrency:1000,fuelPerLiter:55,fuelPerPercent:24.75,
 capacities:Object.freeze({player:4,vehicle:3}),
 fuelPerPercent:30,repairPerPercent:50,
 items:Object.freeze({
  medkit:item('Аптечка','player',500,250,3,'Восстанавливает 3 единицы состояния игрока.','✚'),
  water:item('Вода','player',100,50,1,'Восстанавливает 1 единицу состояния игрока.','В'),
  food:item('Хот-дог','player',200,100,1,'Восстанавливает 1 единицу состояния игрока.','Х'),
  'repair-kit':item('Ремкомплект','vehicle',600,300,3,'Восстанавливает 3 единицы состояния автомобиля.','Р'),
  'freshener-tree':item('Освежитель «Ёлочка»','vehicle',400,200,0,'До конца поездки снижает шанс получить полный урон от дорожного события на 50%.','Ё','freshener-tree'),
  'freshener-square':item('Освежитель «Квадратный»','vehicle',400,200,0,'До конца поездки снижает расход топлива на 15%.','К','freshener-square')
 })
});
if(typeof module==='object'&&module.exports)module.exports=config;else root.CrimeRushEconomyConfig=config;
})(typeof window!=='undefined'?window:globalThis);
