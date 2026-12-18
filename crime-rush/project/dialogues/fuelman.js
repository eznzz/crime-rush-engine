// Project-owned Russian dialogue for roadside services and the unique-item shop.
(function(root){
'use strict';
const goods=[
 ['medkit','Аптечка','buy-medkit','Сколько аптечек вам нужно?'],
 ['water','Вода','buy-water','Сколько бутылок воды вам нужно?'],
 ['food','Хот-дог','buy-food','Сколько хот-догов вам нужно?'],
 ['repair-kit','Ремкомплект','buy-repair-kit','Купить ремкомплект?'],
 ['freshener-tree','Освежитель «Ёлочка»','buy-freshener-tree','Купить освежитель «Ёлочка»?'],
 ['freshener-square','Освежитель «Квадратный»','buy-freshener-square','Купить освежитель «Квадратный»?']
];
const nodes={
 welcome:{speaker:'fuelman',text:'Добро пожаловать! Чем могу помочь?',choices:[{id:'refuel',label:'Заправиться',requires:'refuel',next:'request-fuel'},{id:'repair',label:'Сервис',requires:'repair',next:'request-repair'},{id:'shop',label:'Магазин',requires:'shop',next:'request-shop'},{id:'leave',label:'Уйти',next:'goodbye'}]},
 'request-fuel':{speaker:'$player',text:'Мне нужно заправиться.',next:'fuel-amount'},
 'fuel-amount':{speaker:'fuelman',text:'Сколько топлива вам залить?',transaction:'refuel',onSuccess:'fuel-complete',onCancel:'cancelled',onUnavailable:'unavailable'},
 'fuel-complete':{speaker:'fuelman',text:'Заправили на {amount}{unit} ёмкости бака.',next:'service-menu'},
 'request-repair':{speaker:'$player',text:'Мне нужен ремонт.',next:'repair-amount'},
 'repair-amount':{speaker:'fuelman',text:'Какой объём ремонта нужен?',transaction:'repair',onSuccess:'repair-complete',onCancel:'cancelled',onUnavailable:'unavailable'},
 'repair-complete':{speaker:'fuelman',text:'Ремонт выполнен.',next:'service-menu'},
 'request-shop':{speaker:'$player',text:'Хочу посмотреть товары.',next:'shop'},
 shop:{speaker:'fuelman',text:'Выберите товар или продайте предмет из багажа игрока.',choices:[...goods.map(([id,label])=>({id,label,next:'buy-'+id})),{id:'sell',label:'Продать',next:'sell-menu'},{id:'back',label:'Назад',next:'service-menu'}]},
 'shop-complete':{speaker:'fuelman',text:'Покупка оформлена.',next:'shop'},
 'shop-unavailable':{speaker:'fuelman',text:'Покупка недоступна: проверьте деньги и свободное место.',next:'shop'},
 'sell-menu':{speaker:'fuelman',text:'Выберите предмет из багажа игрока для продажи.',choices:[{id:'medkit',label:'Аптечка',next:'sell-medkit'},{id:'water',label:'Вода',next:'sell-water'},{id:'food',label:'Хот-дог',next:'sell-food'},{id:'back',label:'Назад',next:'shop'}]},
 sold:{speaker:'fuelman',text:'Товар продан. Получено {credit} ₽.',next:'shop'},
 'sell-unavailable':{speaker:'fuelman',text:'У вас нет этого предмета.',next:'sell-menu'},
 cancelled:{speaker:'fuelman',text:'Хорошо, услуга отменена.',next:'service-menu'},
 unavailable:{speaker:'fuelman',text:'Сейчас эта услуга недоступна или не требуется.',next:'service-menu'},
 goodbye:{speaker:'fuelman',text:'Счастливого пути!',end:true}
};
for(const [id,label,transaction,prompt] of goods)nodes['buy-'+id]={speaker:'fuelman',text:prompt,transaction:'buy-'+id,onSuccess:'shop-complete',onCancel:'shop',onUnavailable:'shop-unavailable'};
for(const id of ['medkit','water','food'])nodes['sell-'+id]={speaker:'fuelman',text:'Продать предмет?',transaction:'sell-'+id,onSuccess:'sold',onCancel:'sell-menu',onUnavailable:'sell-unavailable'};
nodes['service-menu']={...nodes.welcome,text:'Чем ещё могу помочь?'};
const scenario={schemaVersion:1,id:'roadside.fuelman',mode:'modal',start:'welcome',nodes};
if(typeof module==='object'&&module.exports)module.exports=scenario;else root.CrimeRushFuelmanDialogue=scenario;
})(typeof window!=='undefined'?window:globalThis);