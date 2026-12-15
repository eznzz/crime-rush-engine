// Project-owned Russian dialogue, using existing service action IDs.
(function(root){
'use strict';
const scenario={schemaVersion:1,id:'roadside.fuelman',mode:'modal',start:'welcome',nodes:{
 welcome:{speaker:'fuelman',text:'Добро пожаловать! Чем могу помочь?',choices:[{id:'refuel',label:'Заправиться',requires:'refuel',next:'request-fuel'},{id:'repair',label:'Сервис',requires:'repair',next:'request-repair'},{id:'shop',label:'Магазин',requires:'shop',next:'request-shop'},{id:'leave',label:'Уйти',next:'goodbye'}]},
 'request-fuel':{speaker:'$player',text:'Мне нужно заправиться.',next:'fuel-amount'},
 'fuel-amount':{speaker:'fuelman',text:'Сколько топлива вам залить?',transaction:'refuel',onSuccess:'fuel-complete',onCancel:'cancelled',onUnavailable:'unavailable'},
 'fuel-complete':{speaker:'fuelman',text:'Заправили на {amount}{unit} ёмкости бака. Могу ещё чем-то помочь?',next:'welcome'},
 'request-repair':{speaker:'$player',text:'Мне нужен ремонт.',next:'repair-amount'},
 'repair-amount':{speaker:'fuelman',text:'Какой объём ремонта нужен?',transaction:'repair',onSuccess:'repair-complete',onCancel:'cancelled',onUnavailable:'unavailable'},
 'repair-complete':{speaker:'fuelman',text:'Ремонт выполнен. Могу ещё чем-то помочь?',next:'welcome'},
 'request-shop':{speaker:'$player',text:'Хочу посмотреть товары.',next:'shop'},
 shop:{speaker:'fuelman',text:'Вот что есть в магазине. Что вам нужно?',choices:[{id:'medkit',label:'Аптечка',next:'buy-medkit'},{id:'water',label:'Вода',next:'buy-water'},{id:'food',label:'Еда',next:'buy-food'},{id:'back',label:'Назад',next:'welcome'},{id:'leave',label:'Уйти',next:'goodbye'}]},
 'buy-medkit':{speaker:'fuelman',text:'Сколько аптечек вам нужно?',transaction:'buy-medkit',onSuccess:'shop-complete',onCancel:'shop',onUnavailable:'shop-unavailable'},
 'buy-water':{speaker:'fuelman',text:'Сколько бутылок воды вам нужно?',transaction:'buy-water',onSuccess:'shop-complete',onCancel:'shop',onUnavailable:'shop-unavailable'},
 'buy-food':{speaker:'fuelman',text:'Сколько порций еды вам нужно?',transaction:'buy-food',onSuccess:'shop-complete',onCancel:'shop',onUnavailable:'shop-unavailable'},
 'shop-complete':{speaker:'fuelman',text:'Покупка оформлена. Что-нибудь ещё?',next:'shop'},
 'shop-unavailable':{speaker:'fuelman',text:'Покупка недоступна. Выберите другой товар.',next:'shop'},
 cancelled:{speaker:'fuelman',text:'Хорошо. Чем ещё могу помочь?',next:'welcome'},
 unavailable:{speaker:'fuelman',text:'Сейчас эта услуга недоступна или не требуется.',next:'welcome'},
 goodbye:{speaker:'fuelman',text:'Счастливого пути!',end:true}
}};
if(typeof module==='object'&&module.exports)module.exports=scenario;else root.CrimeRushFuelmanDialogue=scenario;
})(typeof window!=='undefined'?window:globalThis);
