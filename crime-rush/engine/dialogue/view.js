// DOM view for a validated session; host owns modal lifecycle and actual transactions.
(function(root){'use strict';
const portraitMetrics=new Map();
const mobileSpeech=()=>document.documentElement.matches('html.cr-mobile-device[data-cr-mobile="drive"]');
 const portraitClipPanels=new Set();let portraitClipRaf=0;
 function schedulePortraitClips(container){
  if(!container)return;portraitClipPanels.add(container);if(portraitClipRaf)return;
  portraitClipRaf=root.requestAnimationFrame(()=>{portraitClipRaf=0;for(const host of [...portraitClipPanels]){portraitClipPanels.delete(host);for(const panel of host.querySelectorAll('.cr-dialogue-panel')){const pic=panel.querySelector('.cr-dialogue-portrait'),crop=pic?.querySelector('.cr-portrait-crop'),clip=crop?.querySelector(':scope > .cr-portrait-side-clip');if(!pic||!crop||!clip)continue;const frame=panel.getBoundingClientRect(),body=panel.querySelector('.cr-dialogue-body'),text=body?.getBoundingClientRect(),cropRect=crop.getBoundingClientRect();if(!text)continue;const sceneCenter=Number.isFinite(parseFloat(getComputedStyle(panel).getPropertyValue('--cr-scene-center')))?parseFloat(getComputedStyle(panel).getPropertyValue('--cr-scene-center')):root.innerWidth/2;let panelIsLeft=frame.left+frame.width/2<sceneCenter;if(Math.abs(frame.left+frame.width/2-sceneCenter)<1)panelIsLeft=pic.getBoundingClientRect().left+pic.getBoundingClientRect().width/2>text.left+text.width/2;const boundary=panelIsLeft?text.right:text.left;const local=Math.max(0,Math.min(cropRect.width,boundary-cropRect.left));clip.style.left=panelIsLeft?local+'px':'0px';clip.style.right=panelIsLeft?'0px':(cropRect.width-local)+'px';clip.dataset.clipSide=panelIsLeft?'right':'left';}}
  });
 }
 
const labValue=(key,fallback,min,max)=>{const q=new URLSearchParams(location.search),raw=document.documentElement.dataset[key];const n=raw!==undefined&&raw!==''?Number(raw):NaN;return q.has('roadLab')&&q.get('roadsideScene')==='1'&&Number.isFinite(n)&&n>=min&&n<=max?n:fallback;};
const typeDelay=()=>labValue('dialogueLabTypeMs',25,0,150);
const readingDelay=()=>labValue('dialogueLabPauseMs',0,0,3000);
function followText(body,liveText){
 if(body.scrollHeight<=body.clientHeight)return;
 const viewport=body.getBoundingClientRect(),last=liveText.getBoundingClientRect();
 body.scrollTop=Math.max(0,Math.min(body.scrollHeight-body.clientHeight,body.scrollTop+last.bottom-viewport.bottom));
}
function mount(container,session,{playerId,portrait,label=id=>id,onEnd=()=>{},onNode=()=>{},wallet=()=>null,itemLabel=id=>id,itemInfo=()=>null,shopType='big',shopItems=null,shopAvailable=id=>true,reducedMotion=()=>root.matchMedia('(prefers-reduced-motion: reduce)').matches}={}){
 let timer=0,continueHandler=null,disposed=false,generation=0,shopSelection=null,shopMode='shop',mobileHistory=[],historyView=null;const modal=container.closest('dialog');let lastSpeech=null,activeSpeech=null,paused=false,pending=null,deadline=0,remaining=0,transitioning=false;function stopTimer(){clearTimeout(timer);timer=0;pending=null;}function schedule(fn,ms){stopTimer();pending=fn;remaining=ms;if(!paused)arm();}function arm(){deadline=performance.now()+remaining;timer=setTimeout(()=>{const fn=pending;pending=null;timer=0;if(fn&&!disposed)fn();},remaining);}function pause(){if(paused)return;paused=true;if(timer){remaining=Math.max(0,deadline-performance.now());clearTimeout(timer);timer=0;}}function resume(){if(!paused||disposed)return;paused=false;if(pending&&!historyView)arm();}const shopNode=id=>/^(shop(?:-|$)|buy-|sell-|sold$|trade(?:-|d$)|points-exchange)/.test(id);
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 function format(n){return n.text.replace(/\{(amount|unit|credit)\}/g,(_,key)=>key==='credit'?String(n.result?.credit??0):key==='amount'?String(Number((n.result?.amount??0).toFixed(2))):n.result?.unit??'');}
 // Normalize the opaque sprite bounds, rather than transparent image padding.
 // The same upper-body fraction and baseline are used for every character.
 function normalizePortrait(img){
  const apply=m=>{img.style.setProperty('--cr-image-ratio',m.ratio);img.style.setProperty('--cr-image-top',m.top);img.style.setProperty('--cr-image-top-ratio',m.topRatio);img.style.setProperty('--cr-image-width-ratio',m.widthRatio);img.style.setProperty('--cr-image-left-ratio',m.leftRatio);img.style.setProperty('--cr-image-right-ratio',m.rightRatio);img.style.setProperty('--cr-image-center',m.center+'%');img.dataset.normalized='true';};
  const measure=()=>{try{const key=img.currentSrc||img.src;if(portraitMetrics.has(key)){apply(portraitMetrics.get(key));return;}const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)return;const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);const data=ctx.getImageData(0,0,w,h).data;let x0=w,x1=-1,y0=h,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>32){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}if(y1<y0)return;const upper=(y1-y0+1)*.48,m={ratio:h/upper,top:-y0/upper,topRatio:-y0/h,widthRatio:h/(x1-x0+1),leftRatio:x0/w,rightRatio:(x1+1)/w,center:-100*(x0+x1+1)/(2*w)};portraitMetrics.set(key,m);apply(m);}catch{/* Same-origin assets normally allow measurement; fixed crop remains as fallback. */}};
  if(img.complete&&img.naturalWidth)measure();else img.addEventListener('load',measure,{once:true});
 }
 const isPlayer=n=>n.isPlayer??n.speaker===playerId;
 const speechKey=n=>n.choice?'choice:'+n.revision:String(n.revision);
 const sameSpeaker=(a,b)=>!!a&&!!b&&a.speaker===b.speaker&&isPlayer(a)===isPlayer(b);
 const previousSpeaker=s=>[...s.history].reverse().find(n=>(!modal?.classList.contains('dl-reference-welcome')||!sameSpeaker(n,s))&&(n.choice||!shopNode(n.id)))||null;
 const continues=s=>activeSpeech&&sameSpeaker(activeSpeech.snapshot,s)&&sameSpeaker(s.history.at(-1),s);
 function panel(n,previous){const p=el('section','cr-dialogue-panel'+(isPlayer(n)?' player':'')+(previous?' previous':'')),pic=el('div','cr-dialogue-portrait'),body=el('div','cr-dialogue-body'),words=el('p','cr-dialogue-words',previous?format(n):'');if(n.id)p.dataset.speechId=n.id;if(Number.isInteger(n.revision)){p.dataset.speechEvent=String(n.revision);p.dataset.speechKey=speechKey(n);}p.dataset.speaker=n.speaker;const src=portrait(n.speaker);if(src){const img=el('img');img.src=src;img.alt='';const crop=el('div','cr-portrait-crop'),sideClip=el('div','cr-portrait-side-clip');sideClip.append(img);crop.append(sideClip);pic.append(crop);normalizePortrait(img);}body.append(el('div','cr-dialogue-speaker',label(n.speaker)),words);p.append(pic,body);return {p,body,words};}
 function refreshPanel(existing,n){const {p,body}=existing,words=el('p','cr-dialogue-words');p.dataset.speechId=n.id;p.dataset.speechEvent=String(n.revision);p.dataset.speechKey=speechKey(n);body.replaceChildren(el('div','cr-dialogue-speaker',label(n.speaker)),words);return {p,body,words};}
 function mobileHistoryKey(n){return [n.revision,n.speaker,n.choice?'choice':'speech',n.text].join('|');}
 function rememberMobileHistory(s){
  const add=n=>{if(!n||typeof n.text!=='string')return;const key=mobileHistoryKey(n);if(!mobileHistory.some(v=>mobileHistoryKey(v)===key))mobileHistory.push({...n});};
  for(const item of s.history||[])add(item);
  add({...s,isPlayer:isPlayer(s)});
 }
 function showMobileHistory(index){
  if(!mobileSpeech()||index<0||index>=mobileHistory.length)return;
  if(!historyView){historyView={nodes:[...container.children],layout:container.dataset.dialogueLayout};if(timer){remaining=Math.max(0,deadline-performance.now());clearTimeout(timer);timer=0;}}const item=mobileHistory[index],view=panel(item,false);view.words.textContent=format(item);view.words.removeAttribute('tabindex');view.words.setAttribute('aria-live','off');
  const nav=el('div','cr-dialogue-history-nav');
  const button=(text,fn)=>{const b=el('button','',text);b.type='button';b.onclick=fn;nav.append(b);};
  if(index>0)button('‹ Предыдущая реплика',()=>showMobileHistory(index-1));
  if(index<mobileHistory.length-1)button('К следующей реплике ›',()=>{if(index+1===mobileHistory.length-1){const saved=historyView;if(!saved)return;historyView=null;container.replaceChildren(...saved.nodes);container.dataset.dialogueLayout=saved.layout;modal?.classList.remove('cr-mobile-history');if(pending&&!paused)arm();}else showMobileHistory(index+1);});
  view.body.classList.add('cr-dialogue-content');view.body.append(nav);container.replaceChildren(view.p);container.dataset.dialogueLayout='history';modal?.classList.add('cr-mobile-history');
 }
 // Keep 8px between bays unless the protruding crop would cover the
 // previous text or portrait. Fit both characters together, never separately.
 function fitPortraits(){
  container.style.removeProperty('--cr-dialogue-dynamic-gap');
  modal?.style.removeProperty('--cr-dialogue-fit-height');
  modal?.style.removeProperty('--cr-dialogue-lift');
  if(mobileSpeech()||!modal||modal.classList.contains('dl-reference-welcome')||container.dataset.dialogueLayout==='shop')return;
  const panels=[...container.querySelectorAll('.cr-dialogue-panel')];
  const crops=panels.map(p=>p.querySelector('.cr-portrait-crop')).filter(Boolean);if(!crops.length)return;
  function fitGap(){
   container.style.removeProperty('--cr-dialogue-dynamic-gap');
   if(panels.length!==2)return;
   const [upper,lower]=panels,lowerCrop=lower.querySelector('.cr-portrait-crop');if(!lowerCrop)return;
   const b=lowerCrop.getBoundingClientRect();let extra=0;
   for(const target of upper.querySelectorAll('.cr-dialogue-body,.cr-portrait-crop')){
    const a=target.getBoundingClientRect();
    if(a.width&&a.height&&b.width&&b.height&&b.left<a.right&&b.right>a.left&&b.top<a.bottom+4&&b.bottom>a.top)extra=Math.max(extra,a.bottom+4-b.top);
   }
   if(extra>0)container.style.setProperty('--cr-dialogue-dynamic-gap',Math.ceil(8+extra)+'px');
  }
  fitGap();
  const scale=Number(getComputedStyle(modal).getPropertyValue('--cr-portrait-scale'));
  const sceneBottom=parseFloat(modal.style.getPropertyValue('--cr-scene-bottom')),sceneHeight=parseFloat(modal.style.getPropertyValue('--cr-scene-height'));
  const boundary=Number.isFinite(sceneBottom)&&Number.isFinite(sceneHeight)?Math.max(0,root.innerHeight-sceneBottom-sceneHeight+12)+2:2;
  const top=()=>Math.min(modal.getBoundingClientRect().top,...crops.map(c=>c.getBoundingClientRect().top));
  // Prioritize legible controls and equal portraits. Drop only the extra lift
  // when the scene is short; reduce the new portrait enlargement only if necessary.
  if(top()<boundary&&scale>1){
   const target=crops[0].getBoundingClientRect().height;
   const apply=h=>{modal.style.setProperty('--cr-dialogue-fit-height',h+'px');fitGap();};
   let min=Math.ceil(target/1.3),max=Math.floor(target),best=min;
   apply(min);
   if(top()>=boundary){
    while(min<=max){const mid=Math.floor((min+max)/2);apply(mid);if(top()>=boundary){best=mid;min=mid+1;}else max=mid-1;}
    apply(best);
   }
  }
  // A held active panel must never force controls above a short scene.
  if(top()<boundary&&panels.some(p=>p.style.getPropertyValue('--cr-active-speech-min-height'))){
   for(const p of panels)p.style.removeProperty('--cr-active-speech-min-height');
   return fitPortraits();
  }
  const requested=(Number.isFinite(sceneHeight)?sceneHeight:root.innerHeight)*.15;
  const lift=Math.max(0,Math.min(requested,top()-boundary));
  modal.style.setProperty('--cr-dialogue-lift',lift+'px');
 }
 function syncSpeechFont(){if(mobileSpeech())return;const speed=document.getElementById('hudSpeed');if(speed&&modal){const size=parseFloat(getComputedStyle(speed).fontSize);if(Number.isFinite(size)){const px=Math.max(13,size)+'px';modal.style.setProperty('--cr-speech-font',px);modal.style.setProperty('--cr-mobile-speed-font',px);document.documentElement.style.setProperty('--cr-mobile-speed-font',px);}}}
 function refitOnResize(){schedulePortraitClips(container);syncSpeechFont();for(const p of container.querySelectorAll('.cr-dialogue-panel'))p.style.removeProperty('--cr-active-speech-min-height');fitPortraits();}
 root.addEventListener('resize',refitOnResize);root.addEventListener('crime-rush-dialogue-layout',refitOnResize);
 function dispose(){root.removeEventListener('resize',refitOnResize);root.removeEventListener('crime-rush-dialogue-layout',refitOnResize);container.style.removeProperty('--cr-dialogue-dynamic-gap');modal?.style.removeProperty('--cr-dialogue-fit-height');modal?.style.removeProperty('--cr-dialogue-lift');if(continueHandler)modal?.removeEventListener('keydown',continueHandler);continueHandler=null;disposed=true;activeSpeech=null;generation++;stopTimer();container.replaceChildren();}
 function render(){if(disposed)return;historyView=null;const before=lastSpeech?Array.from(container.querySelectorAll('.cr-dialogue-panel')).map(e=>({element:e,id:e.dataset.speechKey,choiceFor:e.dataset.choiceFor,y:e.getBoundingClientRect().top,height:e.offsetHeight,previous:e.classList.contains('previous')})):[];transitioning=false;if(continueHandler)modal?.removeEventListener('keydown',continueHandler);continueHandler=null;stopTimer();const gen=++generation;let s=session.snapshot();if(!s.closed&&!shopNode(s.id)&&s.transaction&&s.automatic!=='full'){const q=session.quote();const automaticService=s.automatic==='full'||!!q&&(q.kind==='service-free'||(['refuel','repair'].includes(s.transaction)&&!Number.isFinite(q.rate)));if(automaticService||!q){const next=session.confirm(q?.max??0,s.revision);if(next)s=next;else if(s.automatic==='full')throw Error('Automatic service must resolve before rendering');}}if(s.closed){dispose();onEnd();return;}onNode(s);const shop=shopNode(s.id),mobile=mobileSpeech();if(mobile&&!shop)rememberMobileHistory(s);const reuse=!shop&&continues(s)?activeSpeech:null;const choiceSource=!shop&&isPlayer(s)?before.find(v=>v.choiceFor!==undefined&&s.revision===Number(v.choiceFor)+1):null;container.replaceChildren();modal?.classList.remove('cr-mobile-history');if(s.id==='shop'||s.id==='sell-menu'){shopMode=s.id;shopSelection=null;}if(!shop)shopSelection=null;modal?.classList.toggle('cr-shop-window',shop);const close=modal?.querySelector('#roadsideClose');if(close)close.hidden=true;const money=wallet();const prior=!shop&&!mobile?previousSpeaker(s):null;const responseNeeded=!!modal?.classList.contains('dl-reference-welcome')&&!mobile&&!shop&&!s.end&&s.choices.length>0&&!isPlayer(s);const paired=!!(responseNeeded||prior);container.dataset.dialogueLayout=shop?'shop':paired?'pair':'single';const priorPanel=prior?panel(prior,true).p:null;if(priorPanel&&!modal?.classList.contains('dl-reference-welcome'))priorPanel.querySelector('.cr-dialogue-body').classList.add('cr-dialogue-content');if(priorPanel)container.append(priorPanel);const {p,body,words}=shop?(()=>{const p=el('section','cr-shop-surface'),body=el('div','cr-dialogue-body cr-shop-player'),market=el('section','cr-shop-market'),words=el('p','cr-dialogue-words');p.dataset.shopType=shopType;body.setAttribute('aria-label','Игрок');market.setAttribute('aria-label','Магазин');if(money){const summary=Object.entries(money.inventory).filter(([id])=>itemInfo(id)?.category==='player').map(([id,n])=>itemLabel(id)+' × '+n).join(' · ');body.append(el('div','cr-dialogue-wallet','Баланс: '+money.balance+' ₽ · Инвентарь: '+(summary||'пуст')));}body.append(words);market.append(el('h3','','МАГАЗИН'));p.append(body,market);return {p,body,words};})():reuse?refreshPanel(reuse,s):choiceSource?refreshPanel({p:choiceSource.element,body:choiceSource.element.querySelector('.cr-dialogue-body')},s):panel(s,false);if(choiceSource){p.classList.remove('cr-dialogue-pending','cr-dialogue-response');delete p.dataset.choiceFor;p.removeAttribute('aria-hidden');}if(!shop&&!modal?.classList.contains('dl-reference-welcome')){const old=before.find(v=>v.element===p&&!v.previous);if(old&&old.height>0)p.style.setProperty('--cr-active-speech-min-height',old.height+'px');}container.append(p);schedulePortraitClips(container);activeSpeech=shop?null:{snapshot:s,p,body,words};const line=format(s),chars=Array.from(line),actions=el('div','cr-dialogue-actions');if(shop)actions.classList.add('cr-shop-footer');else if(s.choices.length)actions.classList.add('cr-dialogue-choices');body.append(actions);if(!shop&&!responseNeeded)body.classList.add('cr-dialogue-content');if(mobile&&!shop&&mobileHistory.length>1){const nav=el('div','cr-dialogue-history-nav'),back=el('button','','‹ Предыдущая реплика');back.type='button';back.onclick=()=>showMobileHistory(mobileHistory.length-2);nav.append(back);body.append(nav);}let index=0,complete=false,revealed=false;const liveText=shop?words:el('span','cr-dialogue-live-text');if(!shop)words.append(liveText);const controls=[];let prepared=false,advanceAction=null;let response=null;if(responseNeeded){response=panel({speaker:playerId,isPlayer:true,text:'Выберите вариант ответа:'},false);response.p.classList.add('cr-dialogue-pending');response.p.dataset.choiceFor=String(s.revision);response.words.textContent='Выберите вариант ответа:';response.body.append(actions);response.p.setAttribute('aria-hidden','true');if(!priorPanel)container.append(response.p);}syncSpeechFont();
 const live=()=>!disposed&&gen===generation;
 const transition=fn=>{if(!live()||transitioning)return;const next=fn();if(!next)return;stopTimer();const oldTop=container.querySelector('.cr-dialogue-panel'),previous=previousSpeaker(next);const retain=(previous&&oldTop?.dataset.speechKey===speechKey(previous))||(continues(next)&&oldTop===activeSpeech?.p);if(!reducedMotion()&&oldTop&&!retain&&!shopNode(next.id||'')&&!next.closed&&typeof oldTop.animate==='function'){transitioning=true;oldTop.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-16px)',opacity:0}],{duration:80,easing:'ease-in',fill:'forwards'}).finished.then(()=>{if(live())render();},()=>{if(live())render();});}else render();};
 function button(text,fn,disabled=false){const b=el('button','',text);b.type='button';b.disabled=disabled;b.onclick=()=>{if(live()&&revealed&&!transitioning)fn();};actions.append(b);return b;}
 function shopInventory(){const section=el('section','cr-shop-inventory'),grid=el('div','cr-shop-owned');section.append(el('h4','','Инвентарь игрока'),grid);const entries=Object.entries(money?.inventory||{}).filter(([id,n])=>n>0&&itemInfo(id)?.category==='player').slice(0,4);for(const [id,n] of entries){const slot=el('div','cr-shop-owned-slot'),icon=el('span','cr-item-icon');icon.dataset.item=id;slot.title=itemLabel(id)+' × '+n;slot.setAttribute('aria-label',slot.title);slot.append(icon,el('span','cr-item-count','× '+n));grid.append(slot);}for(let i=entries.length;i<4;i++)grid.append(el('span','cr-shop-owned-slot cr-shop-empty'));body.insertBefore(section,words);}
 function shopTiles(){const grid=el('div','cr-shop-catalog');grid.setAttribute('aria-label','Каталог товаров');const ids=shopItems||['medkit','water','food','repair-kit','freshener-tree','freshener-square'];const columns=matchMedia('(max-width:680px)').matches?3:(shopType==='small'?3:6);grid.style.gridTemplateColumns='repeat('+columns+',64px)';grid.style.gridAutoRows='64px';for(const id of ids){const item=itemInfo(id);if(!item||!shopAvailable(id)){grid.append(el('span','cr-shop-empty'));continue;}const c=s.choices.find(x=>x.id===id),b=el(c?'button':'span','cr-shop-item');if(c){b.type='button';b.disabled=!c.enabled;b.onclick=()=>{shopSelection=id;transition(()=>session.choose(c.id,s.revision));};}else if(shopSelection===id)b.setAttribute('data-selected','true');b.dataset.item=id;b.setAttribute('aria-label',itemLabel(id));b.title=item.label+' · '+(shopMode==='sell-menu'?item.resale:item.price)+' ₽';const icon=el('span','cr-item-icon');icon.dataset.item=id;icon.dataset.glyph=item.glyph||'';b.append(icon,el('span','cr-item-name',itemLabel(id)),el('span','cr-shop-price',(shopMode==='sell-menu'?item.resale:item.price)+' ₽'));grid.append(b);}const targetCount=shopType==='small'?3:6;for(let i=grid.children.length;i<targetCount;i++)grid.append(el('span','cr-shop-empty'));p.querySelector('.cr-shop-market').append(grid);shopInventory();}
 function prepareControls(){if(prepared)return;prepared=true;
 if(s.choices.length){if(shop){shopTiles();for(const c of s.choices.filter(c=>!itemInfo(c.id)))button(c.label,()=>transition(()=>session.choose(c.id,s.revision)),!c.enabled);const confirm=button('Подтвердить',()=>{},true);confirm.title='Сначала выберите товар';}else for(const c of s.choices.filter(c=>c.id!=='shop')){const choice=button(c.label,()=>transition(()=>session.choose(c.id,s.revision)),!c.enabled);choice.classList.add('cr-dialogue-choice');choice.setAttribute('aria-label',c.label);}}
 else if(s.transaction&&s.automatic==='full'){button('Продолжить',()=>transition(()=>session.confirm(session.quote()?.max??0,s.revision)));}
 else if(s.transaction){if(shop)shopTiles();const q=session.quote();if(!q){body.append(el('p','','Недостаточно средств, услуга недоступна или не требуется.'));button('Назад',()=>transition(()=>session.confirm(0,s.revision)));return;}const range=el('input'),output=el('output');range.type='range';range.id='roadsideAmount';range.min=String(q.kind==='points-exchange'?q.step:0);range.max=String(q.max);range.step=String(q.step);range.value=String(q.max);range.setAttribute('aria-label','Объём обслуживания');const confirm=button('Подтвердить',()=>transition(()=>session.confirm(Number(range.value),s.revision)));button('Отмена',()=>transition(()=>session.cancel(s.revision)));const amount=el('div',shop?'cr-shop-amount':'cr-dialogue-amount');
 const amountLine=el('div','cr-amount-line'),budgetLine=el('div','cr-budget-line');
 const volumeLine=el('span','cr-amount-volume'),priceLine=q.rate?el('span','cr-amount-price'):null;
 if(shop){output.append(volumeLine);if(priceLine)output.append(document.createTextNode('\n'),priceLine);amount.append(range,output);}else{amountLine.append(range,volumeLine);amountLine.setAttribute('aria-live','polite');amount.append(amountLine);if(priceLine){output.append(priceLine);amount.append(output);}amount.append(budgetLine);}
 body.insertBefore(amount,actions);output.setAttribute('aria-live','polite');range.setAttribute('aria-describedby',shop?'roadsideAmountValue':priceLine?'roadsideAmountVolume roadsideAmountValue':'roadsideAmountVolume');output.id='roadsideAmountValue';amountLine.id='roadsideAmountVolume';output.setAttribute('for','roadsideAmount');
 const cashLine=el('span','cr-player-cash'),errorLine=el('span','cr-budget-error');budgetLine.append(cashLine,errorLine);
 const sync=()=>{const value=Number(range.value),cost=q.rate?Math.max(0,Math.ceil(value*q.rate-1e-8)):0,balance=Number.isFinite(q.balance)?q.balance:null;if(shop){if(q.kind==='points-exchange'){volumeLine.textContent='Обмен: '+value+' очков';if(priceLine)priceLine.textContent='Получите: '+Math.floor(value*q.rate)+'\u00a0₽';}else{volumeLine.textContent='+'+Number(value.toFixed(2))+q.unit;if(priceLine)priceLine.textContent=(q.kind==='sale'?'Получите: ':'Стоимость: ')+cost+'\u00a0₽';}confirm.disabled=value<=0;return;}if(q.kind==='points-exchange'){volumeLine.textContent='Обмен: '+value+' очков';if(priceLine)priceLine.textContent='Получите: '+Math.floor(value*q.rate)+'\u00a0₽';}else if(q.kind==='item-buy'||q.kind==='sale'){volumeLine.textContent=(q.kind==='sale'?'Продать: ':'Количество: ')+value+q.unit;if(priceLine)priceLine.textContent=(q.kind==='sale'?'Получите: ':'Стоимость: ')+cost+'\u00a0₽';}else{volumeLine.textContent='Объём: '+Number(value.toFixed(2))+q.unit;if(priceLine)priceLine.textContent='Стоимость: '+cost+'\u00a0₽';}cashLine.textContent=balance===null?'Наличные: —':'Наличные: '+balance+'\u00a0₽';const insufficient=balance!==null&&cost>balance;errorLine.textContent=insufficient?'Недостаточно денег. Уменьшите объём работ.':'';budgetLine.classList.toggle('has-budget-error',insufficient);confirm.disabled=value<=0||insufficient;};range.oninput=sync;sync();}
 else{if(shop)shopTiles();const advance=()=>transition(()=>session.advance(s.revision));advanceAction=advance;button(s.end?'Закрыть':'Продолжить',advance);}
 }
 function reveal(){if(!live()||revealed)return;revealed=true;stopTimer();words.onclick=null;words.removeAttribute('tabindex');words.onkeydown=null;if(shop)prepareControls();for(const e of controls){e.classList.remove('cr-dialogue-reserved');e.inert=false;e.removeAttribute('aria-hidden');}if(response){
 const showResponse=()=>{if(!live())return;transitioning=false;const old={y:p.getBoundingClientRect().top,height:p.offsetHeight,previous:false};if(priorPanel){priorPanel.remove();p.style.removeProperty('--cr-active-speech-min-height');container.append(response.p);schedulePortraitClips(container);fitPortraits();}
 response.p.classList.replace('cr-dialogue-pending','cr-dialogue-response');response.p.removeAttribute('aria-hidden');
 if(!reducedMotion()){if(priorPanel)arrival(p,old,true);enter(response.p);}};
 if(priorPanel&&!reducedMotion()&&typeof priorPanel.animate==='function'){transitioning=true;priorPanel.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-16px)',opacity:0}],{duration:80,easing:'ease-in',fill:'forwards'}).finished.then(showResponse,showResponse);}else showResponse();
 }if(advanceAction&&!s.end&&labValue('dialogueLabAuto',0,0,1)&&!(mobileSpeech()&&!shop&&body.scrollHeight>body.clientHeight+1))schedule(advanceAction,shop?250:Math.max(Math.min(3000,750+chars.length*25),readingDelay()));if(shop&&actions.children.length)actions.lastElementChild.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 function followSpeech(){if(!shop)followText(body,liveText);}
 function proceed(){if(!live())return;if(!complete){finish();return;}if(!revealed){reveal();return;}}
 function finish(){if(!live()||complete)return;complete=true;stopTimer();liveText.textContent=line;followSpeech();words.setAttribute('aria-live','polite');if(shop||reducedMotion()||(!s.choices.length&&!s.transaction)){reveal();return;}if(labValue('dialogueLabAuto',1,0,1))schedule(reveal,readingDelay());}
 words.tabIndex=0;words.onclick=proceed;words.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();proceed();}};p.onclick=e=>{if(words.contains(e.target)&&words.onclick||e.target.closest('button,input,select,textarea'))return;proceed();};continueHandler=e=>{if(historyView)return;if(e.key==='Enter'&&!e.repeat&&!e.target.closest('button,input,select,textarea')&&!revealed){e.preventDefault();proceed();}};modal?.addEventListener('keydown',continueHandler);
 function tick(){if(!live()||complete)return;liveText.textContent=chars.slice(0,++index).join('');followSpeech();if(index>=chars.length)finish();else{schedule(tick,typeDelay());}}
 function enter(e){if(typeof e.animate==='function')e.animate([{transform:'translateY(8px)'},{transform:'translateY(0)'}],{duration:80,easing:'ease-out'});}
 function arrival(e,old,leavingActive=e.classList.contains('previous')){
  if(mobileSpeech()){if(!old)enter(e);return;}
  if(!old){enter(e);return;}
  const target=e.offsetHeight,dy=old.y-e.getBoundingClientRect().top;
  if(leavingActive&&!old.previous&&old.height>target+1&&!modal?.classList.contains('dl-reference-welcome')){
   // Animate the real frame height (not a scaled sprite/text). Measure the
   // first layout with the outgoing height so the movement starts at old Y.
   const saved=e.style.height;e.style.height=old.height+'px';const fromY=old.y-e.getBoundingClientRect().top;e.style.height=saved;
   e.animate([{height:old.height+'px',transform:'translateY('+fromY+'px)'},{height:target+'px',transform:'translateY(0)'}],{duration:160,easing:'ease-out'});
  }else if(dy>1)e.animate([{transform:'translateY('+dy+'px)'},{transform:'translateY(0)'}],{duration:80,easing:'ease-out'});
 }
 if(!shop){words.classList.add('cr-dialogue-measured-words');words.dataset.fullText=line;prepareControls();const owner=response?response.body:body;for(const e of owner.children){if(e===words||e.classList.contains('cr-dialogue-speaker')||e.classList.contains('cr-dialogue-words'))continue;controls.push(e);e.classList.add('cr-dialogue-reserved');e.inert=true;e.setAttribute('aria-hidden','true');}fitPortraits();if(!reducedMotion()){for(const e of container.querySelectorAll('.cr-dialogue-panel[data-speech-key]')){const old=before.find(v=>v.element===e)||before.find(v=>v.id===e.dataset.speechKey)||before.find(v=>v.choiceFor!==undefined&&e.classList.contains('player')&&(e.dataset.speechKey==='choice:'+v.choiceFor||e.dataset.speechEvent===String(Number(v.choiceFor)+1)));arrival(e,old);}}}lastSpeech=shop?null:s.id;
 if(reducedMotion()||shop||typeDelay()===0)finish();else tick();
 }
 render();return Object.freeze({dispose,render,pause,resume});
}
root.CrimeRushDialogueView=Object.freeze({mount,typeDelay,readingDelay,followText});
})(window);
