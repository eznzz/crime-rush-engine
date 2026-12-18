// Project-owned roadside dialogue for services and the categorized shop.
(function(root){'use strict';
const goods=[
 ['medkit','Аптечка','Купить аптечку?'],
 ['water','Вода','Купить воду?'],
 ['food','Хот-дог','Купить хот-дог?'],
 ['repair-kit','Ремкомплект','Купить ремкомплект?'],
 ['freshener-tree','Освежитель «Ёлочка»','Купить освежитель «Ёлочка»?'],
 ['freshener-square','Освежитель «Квадратный»','Купить освежитель «Квадратный»?']
];
const nodes={
 welcome:{speaker:'fuelman',text:'Добро пожаловать! Чем могу помочь?',choices:[{id:'refuel',label:'Заправиться',requires:'refuel',next:'request-fuel'},{id:'repair',label:'Сервис',requires:'repair',next:'request-repair'},{id:'shop',label:'Магазин',requires:'shop',next:'request-shop'},{id:'leave',label:'Уйти',next:'goodbye'}]},
 'request-fuel':{speaker:'$player',text:'Мне нужно заправиться.',next:'fuel-complete'},
 'fuel-amount':{speaker:'fuelman',text:'Сколько топлива вам залить?',transaction:'refuel',onSuccess:'fuel-complete',onCancel:'cancelled',onUnavailable:'unavailable'},
 'fuel-complete':{speaker:'fuelman',text:'Всё заправил, чем ещё могу помочь?',next:'service-menu'},
 'request-repair':{speaker:'$player',text:'Мне нужен ремонт.',next:'repair-complete'},
 'repair-amount':{speaker:'fuelman',text:'Какой объём ремонта нужен?',transaction:'repair',onSuccess:'repair-complete',onCancel:'cancelled',onUnavailable:'unavailable'},
 'repair-complete':{speaker:'fuelman',text:'Всё починил, чем ещё могу помочь?',next:'service-menu'},
 'request-shop':{speaker:'$player',text:'Хочу посмотреть товары.',next:'shop'},
 shop:{speaker:'fuelman',text:'Выберите товар, обменяйте очки или продайте предмет из багажа игрока.',choices:[...goods.map(([id,label])=>({id,label,next:'buy-'+id})),{id:'more',label:'Продажа / обмен',next:'shop-more'},{id:'back',label:'Назад',next:'service-menu'}]},
 'shop-complete':{speaker:'fuelman',text:'Покупка оформлена.',next:'shop'},
 'shop-unavailable':{speaker:'fuelman',text:'Покупка недоступна: проверьте деньги и свободное место.',next:'shop'},
 'shop-more':{speaker:'fuelman',text:'Продажа и обмен очков.',choices:[{id:'sell',label:'Продать предмет',next:'sell-menu'},{id:'points-exchange',label:'Обменять очки',next:'points-exchange'},{id:'back',label:'Назад',next:'shop'}]},
 'sell-menu':{speaker:'fuelman',text:'Выберите предмет из багажа игрока для продажи.',choices:[...goods.slice(0,3).map(([id,label])=>({id:'sell-'+id,label,next:'sell-'+id})),{id:'back',label:'Назад',next:'shop'}]},
 sold:{speaker:'fuelman',text:'Предмет продан за половину базовой цены.',next:'shop'},
 'sell-unavailable':{speaker:'fuelman',text:'У вас нет этого предмета.',next:'sell-menu'},
 'points-exchange':{speaker:'fuelman',text:'Сколько очков обменять? Курс: 100 очков за 1 ₽.',transaction:'points-exchange',onSuccess:'points-exchanged',onCancel:'shop',onUnavailable:'exchange-unavailable'},
 'points-exchanged':{speaker:'fuelman',text:'Очки обменены на наличные.',next:'shop'},
 'exchange-unavailable':{speaker:'fuelman',text:'Недостаточно очков для обмена.',next:'shop'},
 cancelled:{speaker:'fuelman',text:'Хорошо, услуга отменена.',next:'service-menu'},
 unavailable:{speaker:'fuelman',text:'Сейчас эта услуга недоступна или не требуется.',next:'service-menu'},
 goodbye:{speaker:'fuelman',text:'Счастливого пути!',end:true}
};
for(const [id,,prompt] of goods)nodes['buy-'+id]={speaker:'fuelman',text:prompt,transaction:'buy-'+id,onSuccess:'shop-complete',onCancel:'shop',onUnavailable:'shop-unavailable'};
for(const [id,label] of goods.slice(0,3))nodes['sell-'+id]={speaker:'fuelman',text:'Продать '+label.toLowerCase()+'?',transaction:'sell-'+id,onSuccess:'sold',onCancel:'sell-menu',onUnavailable:'sell-unavailable'};
nodes['service-menu']={...nodes.welcome,text:'Чем ещё могу помочь?'};
const scenario={schemaVersion:1,id:'roadside.fuelman',mode:'modal',start:'welcome',nodes};
if(typeof module==='object'&&module.exports)module.exports=scenario;else root.CrimeRushFuelmanDialogue=scenario;
})(typeof window!=='undefined'?window:globalThis);
