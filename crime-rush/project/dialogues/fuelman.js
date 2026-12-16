// Project-owned Russian dialogue, using existing service action IDs.
(function(root){
'use strict';
const scenario={schemaVersion:1,id:'roadside.fuelman',mode:'modal',start:'welcome',nodes:{
 welcome:{speaker:'fuelman',text:'Добро пожаловать! Чем могу помочь?',choices:[{id:'refuel',label:'Заправиться',requires:'refuel',next:'request-fuel'},{id:'repair',label:'Сервис',requires:'repair',next:'request-repair'},{id:'shop',label:'Магазин',requires:'shop',next:'request-shop'},{id:'leave',label:'Уйти',next:'goodbye'}]},
 'request-fuel':{speaker:'$player',text:'Мне нужно заправиться.',next:'fuel-amount'},
 'fuel-amount':{speaker:'fuelman',text:'Сколько топлива вам залить?',transaction:'refuel',onSuccess:'fuel-complete',onCancel:'cancelled',onUnavailable:'unavailable'},
 'fuel-complete':{speaker:'fuelman',text:'Заправили на {amount}{unit} ёмкости бака. Могу ещё чем-то помочь?',next:'service-menu'},
 'request-repair':{speaker:'$player',text:'Мне нужен ремонт.',next:'repair-amount'},
 'repair-amount':{speaker:'fuelman',text:'Какой объём ремонта нужен?',transaction:'repair',onSuccess:'repair-complete',onCancel:'cancelled',onUnavailable:'unavailable'},
 'repair-complete':{speaker:'fuelman',text:'Ремонт выполнен. Могу ещё чем-то помочь?',next:'service-menu'},
 'request-shop':{speaker:'$player',text:'Хочу посмотреть товары.',next:'shop'},
 shop:{speaker:'fuelman',text:'Вот что есть в магазине. Что вам нужно?',choices:[{id:'medkit',label:'Аптечка',next:'buy-medkit'},{id:'water',label:'Вода',next:'buy-water'},{id:'food',label:'Хот-дог',next:'buy-food'},{id:'sell',label:'Продать',next:'sell-menu'},{id:'trade',label:'Обмен',next:'trade-offer'},{id:'back',label:'Назад',next:'service-menu'},{id:'leave',label:'Уйти',next:'goodbye'}]},
 'buy-medkit':{speaker:'fuelman',text:'Сколько аптечек вам нужно?',transaction:'buy-medkit',onSuccess:'shop-complete',onCancel:'shop',onUnavailable:'shop-unavailable'},
 'buy-water':{speaker:'fuelman',text:'Сколько бутылок воды вам нужно?',transaction:'buy-water',onSuccess:'shop-complete',onCancel:'shop',onUnavailable:'shop-unavailable'},
 'buy-food':{speaker:'fuelman',text:'Сколько хот-догов вам нужно?',transaction:'buy-food',onSuccess:'shop-complete',onCancel:'shop',onUnavailable:'shop-unavailable'},
 'shop-complete':{speaker:'fuelman',text:'Покупка оформлена. Что-нибудь ещё?',next:'shop'},
 'shop-unavailable':{speaker:'fuelman',text:'Покупка недоступна. Выберите другой товар.',next:'shop'},
 'sell-menu':{speaker:'fuelman',text:'Что хотите продать?',choices:[{id:'medkit',label:'Аптечка',next:'sell-medkit'},{id:'water',label:'Вода',next:'sell-water'},{id:'food',label:'Хот-дог',next:'sell-food'},{id:'back',label:'Назад',next:'shop'}]},
 'sell-medkit':{speaker:'fuelman',text:'Сколько аптечек продадите?',transaction:'sell-medkit',onSuccess:'sold',onCancel:'sell-menu',onUnavailable:'sell-unavailable'},
 'sell-water':{speaker:'fuelman',text:'Сколько бутылок воды продадите?',transaction:'sell-water',onSuccess:'sold',onCancel:'sell-menu',onUnavailable:'sell-unavailable'},
 'sell-food':{speaker:'fuelman',text:'Сколько хот-догов продадите?',transaction:'sell-food',onSuccess:'sold',onCancel:'sell-menu',onUnavailable:'sell-unavailable'},
 sold:{speaker:'fuelman',text:'Товар принят. Получили {credit} ₽.',next:'sell-menu'},
 'sell-unavailable':{speaker:'fuelman',text:'У вас нет нужного количества товара.',next:'sell-menu'},
 'trade-offer':{speaker:'fuelman',text:'Предлагаю обмен: одна аптечка за три бутылки воды.',transaction:'trade',onSuccess:'traded',onCancel:'shop',onUnavailable:'trade-unavailable'},
 traded:{speaker:'fuelman',text:'Договорились. Обмен выполнен.',next:'shop'},
 'trade-unavailable':{speaker:'fuelman',text:'Обмен невозможен: проверьте наличие аптечки и свободное место.',next:'shop'},
 cancelled:{speaker:'fuelman',text:'Хорошо. Чем ещё могу помочь?',next:'service-menu'},
 unavailable:{speaker:'fuelman',text:'Сейчас эта услуга недоступна или не требуется.',next:'service-menu'},
 goodbye:{speaker:'fuelman',text:'Счастливого пути!',end:true}
}};
scenario.nodes['service-menu']={...scenario.nodes.welcome,text:'Чем ещё могу помочь?'};
if(typeof module==='object'&&module.exports)module.exports=scenario;else root.CrimeRushFuelmanDialogue=scenario;
})(typeof window!=='undefined'?window:globalThis);
