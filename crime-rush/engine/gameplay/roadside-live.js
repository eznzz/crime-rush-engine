// Context interaction for native missions and the native Roadside Lab.
(()=>{'use strict';
const q=new URLSearchParams(location.search),lab=q.has('roadLab')&&q.get('roadsideScene')==='1',testDrive=q.get('testDrive')==='1'&&q.get('vehicleLab')==='1'&&q.has('roadLab')&&q.has('drivingLab'),enabled=!q.has('integration')&&(lab||testDrive||!q.has('roadLab'));
const S=window.CrimeRushRoadsideService;if(!enabled||!S)return;
const button=document.getElementById('roadsideMenu'),dialog=document.getElementById('roadsideDialog'),status=document.getElementById('roadsideStatus'),actions=document.getElementById('roadsideActions'),title=document.getElementById('roadsideTitle');let lastDistance=null,screen='menu';
// Keep the interactive overlay outside the clipped/transformed dashboard in every drive mode.
const hud=document.querySelector('.drive-hud'),viewport=document.querySelector('.drive-viewport'),main=document.querySelector('main');
document.body.append(button);
let hideTimer=0,shown=false;
const phoneOpen=()=>window.CrimeRushPhoneLive?.isOpen()===true;
function positionDialogue(){const v=viewport?.getBoundingClientRect(),h=hud?.getBoundingClientRect();if(!v||v.height<=0)return;const bottom=h&&h.height>0&&getComputedStyle(hud).display!=='none'?Math.min(v.bottom,h.top):v.bottom;dialog.style.setProperty('--cr-scene-bottom',Math.max(12,innerHeight-bottom+12)+'px');dialog.style.setProperty('--cr-scene-center',(v.left+v.width/2)+'px');dialog.style.setProperty('--cr-scene-height',Math.max(1,bottom-v.top)+'px');const phone=document.getElementById('phoneOverlay');for(const key of ['--cr-scene-bottom','--cr-scene-center','--cr-scene-height'])phone?.style.setProperty(key,dialog.style.getPropertyValue(key));}
function positionPrompt(){positionDialogue();const v=viewport?.getBoundingClientRect(),h=hud?.getBoundingClientRect();const visibleHud=!lab&&h&&h.height>0&&getComputedStyle(hud).display!=='none';const bottom=visibleHud?h.top:(v&&v.height>0?v.bottom:innerHeight*.85);const center=v&&v.width>0?v.left+v.width/2:innerWidth/2;button.style.left=Math.max(0,Math.min(innerWidth,center))+'px';button.style.top=Math.max(0,Math.min(innerHeight-48,bottom-60))+'px';}
function showPrompt(ok){if(ok){if(shown)return;positionPrompt();clearTimeout(hideTimer);shown=true;button.hidden=false;button.disabled=false;button.removeAttribute('aria-hidden');button.classList.remove('roadside-hiding');button.classList.add('roadside-active');}else{button.disabled=true;button.setAttribute('aria-hidden','true');if(!shown)return;shown=false;button.classList.remove('roadside-active');button.classList.add('roadside-hiding');clearTimeout(hideTimer);hideTimer=setTimeout(()=>{if(!shown){button.hidden=true;button.classList.remove('roadside-hiding');}},200);}}
function syncLayout(){positionPrompt();window.dispatchEvent(new Event('crime-rush-dialogue-layout'));}
window.addEventListener('resize',syncLayout);window.visualViewport?.addEventListener('resize',syncLayout);
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,syncLayout);
if(window.ResizeObserver){const observer=new ResizeObserver(syncLayout);if(viewport)observer.observe(viewport);if(hud)observer.observe(hud);}
positionPrompt();
button.addEventListener('pointerdown',e=>{e.stopPropagation();});button.addEventListener('pointerup',e=>{e.stopPropagation();});
function sample(){if(!window.CrimeRushDrivingLab?.active()||(!lab&&!testDrive&&!window.CrimeRushMissionBridge?.nativeVehicle()))return null;const pp=playerTrafficPosition(),z=pp.z,p=project(z),world=distance+z,g=routeRoadGeometry(world),lane=window.CrimeRushDrivingLab.physicalPlayerLane?.(z)??(W/2+x*450-p.center)/p.half,E=CrimeRushEnvironment,A=CrimeRushMotorwayAssets;
const L=lab?E.roadsideSelectedLayout():E.roadsideLayoutAt(world);if(!L)return null;
const pose=window.CrimeRushDrivingLab.roadsidePose?.()??null;const state=pose??{world,offset:lane-g.outer,speed:CrimeRushSpeed.toDisplaySpeed(driveVelocity),halfLength:S.rules.vehicleHalfLength,halfWidth:S.rules.vehicleHalfWidth};const context=S.context(L,state);return {L,...state,context};}
const valid=v=>!!v?.context.firstButton&&(lab||(!gameOver&&!paused))&&!window.CrimeRushOrientation?.blocked()&&!document.getElementById('settingsDialog')?.open&&!main?.inert;
function limit(){const v=sample();return v?S.serviceSpeedLimit(v.L,v.world,v.offset):Infinity;}
function update(){if(lastDistance!==null&&distance<lastDistance-1000)reset();lastDistance=distance;const v=sample(),ok=valid(v);if(dialog.open){if(!labFixture&&!document.hidden&&document.hasFocus()&&!paused&&!gameOver&&!main?.inert&&!window.CrimeRushOrientation?.blocked()&&!document.getElementById('settingsDialog')?.open&&!inventoryDialog?.open&&!v?.context.firstButton)dialog.close();}showPrompt(ok&&!dialog.open&&!inventoryDialog?.open&&!phoneOpen());updateInventory();window.CrimeRushPhoneLive?.update();}
function reset(){lastDistance=null;tripBuffs.clear();renderBuffHud();clearTimeout(hideTimer);shown=false;button.classList.remove('roadside-active','roadside-hiding');button.hidden=true;button.disabled=true;button.setAttribute('aria-hidden','true');if(dialog.open)dialog.close();if(inventoryDialog?.open)inventoryDialog.close();window.CrimeRushPhoneLive?.close('reset');}
const labels={menu:'МЕНЮ ВЗАИМОДЕЙСТВИЯ',shop:'МАГАЗИН',catalog:'КАТАЛОГ ТОВАРОВ',refuel:'ЗАПРАВКА',repair:'АВТОСЕРВИС'};
function addButton(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;actions.append(b);return b;}
function amountInfo(id){return id==='refuel'?{missing:Math.max(0,CrimeRushFuelConfig.capacity-CrimeRushFuel.get()),step:.01,unit:1}:{missing:Math.max(0,CrimeRushVehicleCondition.max-CrimeRushVehicleCondition.get()),step:CrimeRushDamageConfig.step,unit:100/CrimeRushVehicleCondition.max};}
function perform(id,amount){const v=sample();if(!valid(v)||!dialog.open||!v.context.actions.some(a=>a.id===id&&a.enabled)||!Number.isFinite(amount)||amount<0)return false;const {missing}=amountInfo(id),n=Math.min(missing,amount);if(missing<=0)return true;if(n<=0)return false;if(id==='refuel')CrimeRushFuel.add(n);else if(id==='repair'){const step=CrimeRushDamageConfig.step,amount=Math.floor((n+1e-9)/step)*step;if(amount<=0)return false;CrimeRushVehicleCondition.heal(amount);}else return false;window.PreviewAudio?.play('good');DriveHUD.render();return true;}
function render(next='menu'){const v=sample();if(!valid(v)){if(dialog.open)dialog.close();return;}screen=next;title.textContent=labels[next];actions.replaceChildren();if(next==='menu'){for(const a of v.context.actions){if(a.id==='shop')continue;addButton(labels[a.id],()=>{status.textContent='';if(a.id==='refuel'&&a.enabled){const ok=perform('refuel',amountInfo('refuel').missing);status.textContent=ok?'Заправил полный бак!':'Заправка недоступна';render('menu');}else render(a.id);});}return;}
const requested=next==='catalog'?'shop':next;if(!v.context.actions.some(a=>a.id===requested&&a.enabled)){const p=document.createElement('p');p.textContent=requested==='repair'?'На данной АЗС автосервис отсутствует. Для ремонта автомобиля посетите АЗС с автосервисом или отдельный автосервис.':requested==='refuel'?'На данном автосервисе заправка отсутствует. Для пополнения топлива посетите АЗС.':'На данном автосервисе магазин отсутствует.';actions.append(p);addButton('Назад',()=>{status.textContent='';render('menu');});return;}
if(next==='shop'){addButton('Открыть каталог товаров',()=>render('catalog'));}
else if(next==='catalog'){const p=document.createElement('p');p.textContent='Тестовый каталог · ассортимент будет утверждён отдельно';actions.append(p);}
else if(next==='refuel'){const info=amountInfo('refuel'),p=document.createElement('p');p.textContent='Заправка';actions.append(p);const b=addButton('Заправить до полного',()=>{const ok=perform('refuel',info.missing);status.textContent=ok?'Заправил полный бак!':'Заправка недоступна';if(ok)render('menu');});b.disabled=info.missing<=0;}else{const info=amountInfo('repair'),range=document.createElement('input'),readout=document.createElement('output');range.type='range';range.id='roadsideAmount';range.min='0';range.max=String(info.missing);range.step=String(info.step);range.value=String(info.missing);range.setAttribute('aria-label','Объём ремонта');const b=addButton('Починить',()=>{const ok=perform('repair',Number(range.value));status.textContent=ok?'Обслуживание выполнено':'Обслуживание недоступно';render('repair');});const sync=()=>{readout.textContent='+'+(Number(range.value)*info.unit).toFixed(0)+'%';b.disabled=Number(range.value)<=0;};range.oninput=sync;actions.append(range,readout);sync();}
addButton('Назад',()=>{status.textContent='';render(next==='catalog'?'shop':'menu');});}
// Default dialogue candidate; dialogue=0 retains explicit compatibility mode; existing modal remains the owner of input blocking.
let dialogueView=null,dialogueSession=null,labFixture=null,labInventory=false,lastLabFixture=null,inventorySelection=null;const tripBuffs=new Set();let shopOrder=[];const activeBuffLabels={'freshener-tree':'Ёлочка','freshener-square':'Квадратный'};function renderBuffHud(){let el=document.getElementById('roadsideActiveBuffs');if(!el){el=document.createElement('div');el.id='roadsideActiveBuffs';el.className='cr-active-buffs';el.setAttribute('aria-live','polite');hud?.append(el);}el.replaceChildren();for(const id of tripBuffs){const badge=document.createElement('span');badge.className='cr-active-buff';badge.textContent='✦ '+activeBuffLabels[id]+' · до конца поездки';badge.title=prices?.items?.[id]?.description||'';el.append(badge);}el.hidden=tripBuffs.size===0;}
const dialogueLabAllowed=testDrive&&!q.has('mission')&&!q.has('integration');
const prices=window.CrimeRushEconomyConfig,economy=prices&&window.CrimeRushEconomy?.create(prices),freeRoadsideServices=true;
const inventoryButton=document.getElementById('inventoryMenu'),inventoryDialog=document.getElementById('inventoryDialog'),inventoryBody=document.getElementById('inventoryBody');
const dialogueEnabled=q.get('dialogue')!=='0';
const inventoryEnabled=!freeRoadsideServices&&dialogueEnabled&&!!economy&&!!inventoryButton&&!!inventoryDialog;
function renderWalletHud(){if(freeRoadsideServices){document.getElementById('roadsideWalletHud')?.remove();return;}if(!hud||!economy)return;let el=document.getElementById('roadsideWalletHud');if(!el){el=document.createElement('div');el.id='roadsideWalletHud';el.className='cr-wallet-badge';hud.append(el);}el.textContent='₽ '+economy.snapshot().balance;}
function inventoryAllowed(){return inventoryEnabled&&!!window.CrimeRushDrivingLab?.active()&&(lab||testDrive||!!window.CrimeRushMissionBridge?.nativeVehicle())&&Math.abs(CrimeRushSpeed.toDisplaySpeed(driveVelocity))<.001&&!gameOver&&(lab||!paused)&&!main?.inert&&!window.CrimeRushOrientation?.blocked()&&!document.getElementById('settingsDialog')?.open&&!dialog.open&&!phoneOpen();}
function updateInventory(){if(!inventoryEnabled)return;const ok=inventoryAllowed();inventoryButton.hidden=!ok;inventoryButton.disabled=!ok;if(inventoryDialog.open&&!ok&&!labInventory)inventoryDialog.close();}
if(inventoryEnabled){document.body.append(inventoryButton);inventoryButton.onclick=()=>{if(!inventoryAllowed()||inventoryDialog.open)return;clearDriveInput();renderInventory(economy.snapshot());inventoryDialog.showModal();};document.getElementById('inventoryClose').onclick=()=>inventoryDialog.close();inventoryDialog.addEventListener('close',()=>{labInventory=false;inventorySelection=null;clearDriveInput();inventoryButton.blur();});window.addEventListener('blur',()=>{clearDriveInput();if(inventoryDialog.open&&!(lab&&document.documentElement.dataset.dialogueLabInventory==='1')&&!labInventory)inventoryDialog.close();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&inventoryDialog.open)inventoryDialog.close();});}
function renderInventory(state){
 if(freeRoadsideServices)return;
 inventoryBody.replaceChildren();inventorySelection=null;inventoryDialog.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Delete','Backspace'].includes(e.key))return;const rows=[...inventoryBody.querySelectorAll('li[data-item]')];if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();inventoryBody.querySelector('#inventoryDrop')?.click();return;}if(e.key==='Enter'&&inventorySelection){e.preventDefault();inventoryBody.querySelector('#inventoryUse')?.click();return;}if(e.key.startsWith('Arrow')&&rows.length){e.preventDefault();const i=rows.findIndex(x=>x.dataset.item===inventorySelection),d=(e.key==='ArrowLeft'||e.key==='ArrowUp')?-1:1;rows[(i+d+rows.length)%rows.length].click();rows[(i+d+rows.length)%rows.length].focus();}};
 const balance=document.createElement('p');balance.textContent='Наличные: '+state.balance+' ₽';inventoryBody.append(balance);
 const active=document.createElement('p');active.className='cr-active-buff-summary';active.textContent=tripBuffs.size?'Активно до конца поездки: '+[...tripBuffs].map(id=>activeBuffLabels[id]).join(', '):'Активных эффектов нет';inventoryBody.append(active);
 const renderCategory=(category,title,capacity,className,container)=>{
  const panel=document.createElement('section');panel.className='cr-inventory-section';const heading=document.createElement('h3');heading.textContent=title;panel.append(heading);
  const list=document.createElement('ul');list.className=className;list.setAttribute('aria-label',title);
  const owned=Object.keys(state.inventory||{}).filter(id=>state.inventory[id]>0&&prices.items[id]?.category===category).slice(0,capacity);
  for(let i=0;i<capacity;i++){
   const id=owned[i],row=document.createElement('li');
   if(id){const item=prices.items[id],icon=document.createElement('span');icon.className='cr-item-icon';icon.dataset.item=id;icon.dataset.glyph=item.glyph||'';icon.setAttribute('aria-hidden','true');const name=document.createElement('span');name.className='cr-item-name';name.textContent=item.label;const count=document.createElement('span');count.className='cr-item-count';count.textContent='× 1';row.dataset.item=id;row.title=item.label+' — '+item.description;row.setAttribute('role','button');row.setAttribute('tabindex','0');row.setAttribute('aria-pressed','false');row.append(icon,name,count);const select=()=>{inventorySelection=id;inventoryBody.querySelectorAll('li[data-item]').forEach(x=>{x.setAttribute('aria-pressed',String(x.dataset.item===id));x.classList.toggle('is-selected',x.dataset.item===id);});const use=inventoryBody.querySelector('#inventoryUse'),drop=inventoryBody.querySelector('#inventoryDrop');if(use)use.disabled=false;if(drop)drop.disabled=false;};row.onclick=select;row.ondblclick=()=>{select();inventoryBody.querySelector('#inventoryUse')?.click();};row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select();}};}
   else{row.className='cr-empty-slot';row.setAttribute('aria-label','Свободный слот');row.textContent='·';}
   list.append(row);
  }
  panel.append(list);container.append(panel);
 };
 const slots=document.createElement('div');slots.className='cr-inventory-grid';inventoryBody.append(slots);
 renderCategory('player','Багаж игрока',prices.capacities.player,'cr-player-slots',slots);
 renderCategory('vehicle','Багаж автомобиля',prices.capacities.vehicle,'cr-car-slots',slots);
 const actions=document.createElement('div');actions.className='cr-inventory-actions';
 const use=document.createElement('button');use.id='inventoryUse';use.type='button';use.textContent='Использовать';use.disabled=true;
 const drop=document.createElement('button');drop.id='inventoryDrop';drop.type='button';drop.textContent='Выбросить';drop.disabled=true;
 const exchange=document.createElement('div');exchange.className='cr-points-exchange';
 const input=document.createElement('input');input.type='number';input.id='inventoryPoints';input.min=String(prices.pointsPerCurrency);input.step=String(prices.pointsPerCurrency);input.max=String(Math.floor((window.CrimeRushScore?.get?.()||0)/prices.pointsPerCurrency)*prices.pointsPerCurrency);input.value=input.max&&Number(input.max)>=prices.pointsPerCurrency?String(prices.pointsPerCurrency):'';
 input.setAttribute('aria-label','Количество очков для обмена');
 const rate=document.createElement('span');rate.textContent='100 очков = 1 ₽';
 const change=document.createElement('button');change.id='inventoryExchange';change.type='button';change.textContent='Обменять очки';change.disabled=!input.value;
 exchange.append(input,rate,change);const close=document.createElement('button');close.type='button';close.textContent='Закрыть';close.onclick=()=>inventoryDialog.close();actions.append(use,drop,exchange,close);inventoryBody.append(actions);
 const commit=()=>{if(!inventorySelection)return;const id=inventorySelection,item=prices.items[id];if(!item)return;
  if(item.buff){tripBuffs.add(item.buff);economy.consume(id);renderBuffHud();}
  else if(item.category==='player'){economy.consume(id);CrimeRushHealth.heal(item.effect);}
  else if(id==='repair-kit'){economy.consume(id);CrimeRushVehicleCondition.heal(item.effect);}
  inventorySelection=null;renderInventory(economy.snapshot());DriveHUD.render();
 };
 use.onclick=commit;
 drop.onclick=()=>{if(inventorySelection&&economy.discard(inventorySelection)){inventorySelection=null;renderInventory(economy.snapshot());}};
 change.onclick=()=>{const points=Number(input.value);if(!CrimeRushScore.spend(points))return;const result=economy.exchangePoints(points,prices.pointsPerCurrency);if(!result.ok){CrimeRushScore.add(points);return;}renderWalletHud();DriveHUD.render();renderInventory(economy.snapshot());};
 input.oninput=()=>{const n=Number(input.value),max=Number(input.max);change.disabled=!Number.isSafeInteger(n)||n<prices.pointsPerCurrency||n%prices.pointsPerCurrency!==0||n>max;};
}


function openDialogue(){
 const playerId=window.CrimeRushSpriteIdentity.canonicalId('characters',q.get('man')||q.get('nativeCharacter')||window.CrimeRushSpriteRegistry.defaultCharacter);
 if(!economy||!playerId||!window.CrimeRushDialogueView||!window.CrimeRushDialogueModel||!window.CrimeRushFuelmanDialogue)return false;
 const site=sample()?.L.site.id,shopType=sample()?.L.configuration.shopType,allIds=Object.keys(prices.items);
 shopOrder=allIds.filter(id=>!economy.snapshot().inventory[id]);for(let i=shopOrder.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shopOrder[i],shopOrder[j]]=[shopOrder[j],shopOrder[i]];}shopOrder=shopOrder.slice(0,shopType==='small'?3:6);
 const shopStock=new Set(shopOrder);const shopAvailable=id=>{const item=prices.items[id],stock=economy.snapshot().inventory;if(!item||!shopStock.has(id)||stock[id])return false;return Object.keys(stock).filter(x=>prices.items[x]?.category===item.category).length<prices.capacities[item.category];};
 const item=id=>/^(buy|sell)-/.test(id)&&Object.hasOwn(prices.items,id.slice(id.indexOf('-')+1))?prices.items[id.slice(id.indexOf('-')+1)]:null;
 const itemId=id=>id.slice(id.indexOf('-')+1);
 const shopOpen=()=>{const v=sample();return !!v&&valid(v)&&dialog.open&&v.L.site.id===site&&v.context.actions.some(a=>a.id==='shop'&&a.enabled);};
 const economyAction=id=>id==='shop'||id==='points-exchange'||id.startsWith('buy-')||id.startsWith('sell-');
 const available=id=>{if(freeRoadsideServices&&economyAction(id))return false;if(id==='points-exchange')return shopOpen()&&(CrimeRushScore.get()>=prices.pointsPerCurrency);if(id.startsWith('sell-'))return shopOpen()&&(economy.snapshot().inventory[itemId(id)]||0)===1;if(id.startsWith('buy-'))return shopOpen()&&shopStock.has(itemId(id));const v=sample();return valid(v)&&dialog.open&&v.L.site.id===site&&v.context.actions.some(a=>a.id===id&&a.enabled);};
 const quote=id=>{
  if(freeRoadsideServices&&economyAction(id))return null;
  if(!economy)return null;const stock=economy.snapshot();
  if(id==='points-exchange'){const points=Math.floor(CrimeRushScore.get()/prices.pointsPerCurrency)*prices.pointsPerCurrency;return points>=prices.pointsPerCurrency?{max:points,step:prices.pointsPerCurrency,rate:1/prices.pointsPerCurrency,unit:' очков',kind:'points-exchange',balance:stock.balance}:null;}
  const product=item(id);
  if(product){if(!shopOpen())return null;const owned=stock.inventory[itemId(id)]||0;if(id.startsWith('sell-'))return product.category==='player'&&owned===1?{max:1,step:1,rate:product.resale,unit:' шт.',kind:'sale',balance:stock.balance}:null;
   const used=Object.keys(stock.inventory).filter(x=>prices.items[x]?.category===product.category).length;
   return shopStock.has(itemId(id))&&!owned&&used<prices.capacities[product.category]?{max:1,step:1,rate:product.price,unit:' шт.',kind:'item-buy',balance:stock.balance}:null;
  }
  if(!available(id)||!['refuel','repair'].includes(id))return null;
  const info=amountInfo(id);
  if(freeRoadsideServices)return {max:Math.max(info.missing,info.step),step:info.step,rate:0,unit:'%',kind:'service-free',balance:stock.balance};
  const rate=id==='refuel'?prices.fuelPerPercent:prices.repairPerPercent,balance=stock.balance,step=info.step*info.unit,max=Math.floor(Math.min(info.missing*info.unit,balance/rate)/step+1e-9)*step;
  return Number.isFinite(max)&&max>0?{max,step,rate,unit:'%',kind:'service',balance}:null;
 };
 const execute=(id,amount)=>{if(freeRoadsideServices&&economyAction(id))return {ok:false};const offer=quote(id);if(!offer||amount>offer.max+1e-8)return {ok:false};
  if(id==='points-exchange'){if(amount%prices.pointsPerCurrency!==0||!CrimeRushScore.spend(amount))return {ok:false};const result=economy.exchangePoints(amount,prices.pointsPerCurrency);if(!result.ok)CrimeRushScore.add?.(amount);else{renderWalletHud();DriveHUD.render();}return {...result,amount,unit:' очков',credit:result.money};}
  const product=item(id);if(product){let result;if(id.startsWith('sell-'))result={...economy.sell(itemId(id),1,product.resale),unit:' шт.'};else{result=economy.buy(itemId(id),1,product.price);if(result.ok)shopStock.delete(itemId(id));result={...result,amount:1,unit:' шт.'};}if(result.ok)renderWalletHud();return result;}
  const info=amountInfo(id),get=id==='refuel'?()=>CrimeRushFuel.get():()=>CrimeRushVehicleCondition.get();
  if(freeRoadsideServices){const ok=perform(id,amount);return {ok,amount:ok?amount:0,cost:0,balance:economy.snapshot().balance,unit:'%'};}
  const result=economy.purchase({amount,rate:offer.rate,apply:n=>{const before=get();if(!perform(id,n/info.unit))return 0;return (get()-before)*info.unit;}});
  if(result.ok)renderWalletHud();return {...result,unit:'%'};
 };
 dialogueSession=window.CrimeRushDialogueModel.create(window.CrimeRushFuelmanDialogue,{playerId,available,quote,execute});
 dialog.classList.add('cr-dialogue');title.textContent='Диалог с Fuelman';
 dialogueView=window.CrimeRushDialogueView.mount(actions,dialogueSession,{playerId,shopType,shopItems:shopOrder,shopAvailable,wallet:()=>economy.snapshot(),itemLabel:id=>prices.items[id]?.label||id,itemInfo:id=>Object.hasOwn(prices.items,id)?prices.items[id]:null,portrait:id=>{const key=window.CrimeRushSpriteIdentity.canonicalId('characters',id),src=window.SPRITE_CATALOG.characters[key]?.['man-front'];return src?'../../../crime-rush-library/'+src:null;},label:id=>window.CrimeRushSpriteIdentity.label('characters',id),onNode:n=>{screen=n.id;},onEnd:()=>dialog.close()});
 return true;
}
button.onclick=e=>{e.stopPropagation();if(dialog.open||inventoryDialog?.open||phoneOpen()||!valid(sample()))return;clearDriveInput();status.textContent='';dialog.showModal();if(!dialogueEnabled)render();else if(!openDialogue()){dialog.close();console.error('Dialogue runtime unavailable');}update();};
document.getElementById('roadsideClose').onclick=()=>dialog.close();dialog.addEventListener('cancel',e=>{if(dialog.classList.contains('cr-dialogue')&&!dialog.classList.contains('cr-shop-window'))e.preventDefault();});dialog.addEventListener('close',()=>{dialogueView?.dispose();dialogueSession?.close();dialogueView=null;dialogueSession=null;labFixture=null;dialog.classList.remove('cr-dialogue','cr-shop-window');document.getElementById('roadsideClose').hidden=false;clearDriveInput();button.blur();update();});window.addEventListener('blur',()=>{clearDriveInput();dialogueView?.pause();});window.addEventListener('focus',()=>{if(!document.hidden)dialogueView?.resume();});document.addEventListener('visibilitychange',()=>{if(document.hidden)dialogueView?.pause();else if(document.hasFocus())dialogueView?.resume();});
const phoneContainer=document.getElementById('phoneOverlay');
if(dialogueEnabled&&phoneContainer&&window.CrimeRushPhone){
 document.body.append(phoneContainer);
 const phone=window.CrimeRushPhone.mount(phoneContainer,{canShow:()=>!document.hidden&&!gameOver&&!main?.inert&&!window.CrimeRushOrientation?.blocked()&&!dialog.open&&!inventoryDialog?.open&&!document.getElementById('settingsDialog')?.open&&!!window.CrimeRushDrivingLab?.active()&&(lab||testDrive||!!window.CrimeRushMissionBridge?.nativeVehicle()),onOpen:()=>{clearDriveInput();showPrompt(false);},onResult:result=>{clearDriveInput();window.dispatchEvent(new CustomEvent('crime-rush-phone-result',{detail:result}));}});
 window.CrimeRushPhoneLive=phone;
 document.addEventListener('visibilitychange',()=>phone.update());
 window.addEventListener('pagehide',()=>phone.close('reset'));
}
// Only the explicitly isolated Vehicle LAB test-drive route exposes fixtures.
function openLabFixture(options){
 if(freeRoadsideServices&&['inventory','shop'].includes(options.scenario))return false;
 if(!dialogueLabAllowed||!dialogueEnabled||!window.CrimeRushDialogueLabFixtures||dialog.open||inventoryDialog?.open||phoneOpen()||document.getElementById('settingsDialog')?.open||gameOver||window.CrimeRushOrientation?.blocked()||!window.CrimeRushDrivingLab?.active())return false;
 const catalog=window.SPRITE_CATALOG.characters;for(const id of [options.npc,options.player])if(!Object.hasOwn(catalog,id)||!catalog[id]['man-front'])return false;
 const f=window.CrimeRushDialogueLabFixtures.create(options,window.CrimeRushFuelmanDialogue,prices,window.CrimeRushEconomy);lastLabFixture=f;
 clearDriveInput();
 if(f.scenario==='inventory'){labInventory=true;renderInventory(f.snapshot());inventoryDialog.showModal();return true;}
 if(f.scenario==='call'||f.scenario==='sms')return !!window.CrimeRushPhoneLive?.show({id:'dialogue-lab-'+f.scenario,kind:f.scenario,sender:window.CrimeRushSpriteIdentity.label('characters',options.npc),text:f.phoneText,choices:[{id:'agree',label:'Согласиться'}]});
 labFixture=f;status.textContent='';dialog.classList.add('cr-dialogue');title.textContent='Dialogue LAB';positionDialogue();dialog.showModal();
 try{dialogueSession=window.CrimeRushDialogueModel.create(f.graph,{playerId:f.playerId,available:f.available,quote:f.quote,execute:f.execute});dialogueView=window.CrimeRushDialogueView.mount(actions,dialogueSession,{playerId:f.playerId,wallet:f.snapshot,itemLabel:id=>prices.items[id]?.label||id,itemInfo:id=>Object.hasOwn(prices.items,id)?prices.items[id]:null,shopItems:Object.keys(prices.items),portrait:id=>{const src=catalog[id]?.['man-front'];return src?'../../../crime-rush-library/'+src:null;},label:id=>window.CrimeRushSpriteIdentity.label('characters',id),onNode:n=>{screen=n.id;},onEnd:()=>dialog.close()});return true;}catch(error){dialog.close();throw error;}
}
async function closeLabFixture(){
 if(!dialogueLabAllowed)return false;
 const wait=e=>new Promise(resolve=>{e.addEventListener('close',resolve,{once:true});if(e.open)e.close();});
 if(labFixture)await wait(dialog);if(labInventory)await wait(inventoryDialog);if(window.CrimeRushPhoneLive?.snapshot()?.id?.startsWith('dialogue-lab-'))window.CrimeRushPhoneLive.close('closed');
 return !dialog.open&&!inventoryDialog?.open;
}
renderWalletHud();renderBuffHud();
window.CrimeRushRoadsideLive=Object.freeze({limit,update,reset,...(dialogueLabAllowed?{openLabFixture,closeLabFixture,labFixtureSnapshot:()=>lastLabFixture?{scenario:lastLabFixture.scenario,mode:lastLabFixture.mode,count:lastLabFixture.count,wallet:lastLabFixture.snapshot(),active:!!labFixture||labInventory||!!window.CrimeRushPhoneLive?.snapshot()?.id?.startsWith('dialogue-lab-'),node:labFixture?dialogueSession?.snapshot()??null:null}:null}:{}),resetEconomy:()=>{tripBuffs.clear();renderBuffHud();const result=economy?.reset();renderWalletHud();return result},fuelConsumptionMultiplier:()=>tripBuffs.has('freshener-square')?0.85:1,damageMultiplier:()=>{if(!tripBuffs.has('freshener-tree'))return 1;return Math.random()<0.5?0.5:1;},activeBuffs:()=>Array.from(tripBuffs),economySnapshot:()=>economy?.snapshot(),blocksInput:()=>dialog.open||!!inventoryDialog?.open||phoneOpen()||!!document.getElementById('dialogueLabSettings')?.open,snapshot:()=>{const v=sample();return v?{id:v.L.site.id,world:v.world,offset:v.offset,speed:v.speed,configuration:v.L.configuration,halfWidth:v.halfWidth,halfLength:v.halfLength,overlap:Math.max(0,...v.L.zones.map(z=>S.overlapRatio(z,v))),clear:S.clear(v.L,v.world,v.offset,v.halfLength,v.halfWidth),context:v.context,screen:dialog.open?screen:null}:null;}});
})();
