// DOM view for a validated session; host owns modal lifecycle and actual transactions.
(function(root){'use strict';
function mount(container,session,{playerId,portrait,label=id=>id,onEnd=()=>{},onNode=()=>{},wallet=()=>null,itemLabel=id=>id,itemInfo=()=>null,reducedMotion=()=>root.matchMedia('(prefers-reduced-motion: reduce)').matches}={}){
 let timer=0,disposed=false,generation=0;
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 function format(n){return n.text.replace(/\{(amount|unit|credit)\}/g,(_,key)=>key==='credit'?String(n.result?.credit??0):key==='amount'?String(Number((n.result?.amount??0).toFixed(2))):n.result?.unit??'');}
 function panel(n,previous){const p=el('section','cr-dialogue-panel'+(n.speaker===playerId?' player':'')+(previous?' previous':'')),pic=el('div','cr-dialogue-portrait'),body=el('div','cr-dialogue-body'),words=el('p','cr-dialogue-words',previous?format(n):'');const src=portrait(n.speaker);if(src){const img=el('img');img.src=src;img.alt='';pic.append(img);}body.append(el('div','cr-dialogue-speaker',label(n.speaker)),words);p.append(pic,body);return {p,body,words};}
 function dispose(){disposed=true;generation++;clearTimeout(timer);container.replaceChildren();}
 function render(){if(disposed)return;clearTimeout(timer);const gen=++generation,s=session.snapshot();if(s.closed){dispose();onEnd();return;}onNode(s);container.replaceChildren();const money=wallet();if(money){const summary=Object.entries(money.inventory).map(([id,n])=>itemLabel(id)+' × '+n).join(' · ');container.append(el('div','cr-dialogue-wallet','Баланс: '+money.balance+' ₽ · Инвентарь: '+(summary||'пуст')));}const last=s.history.at(-1);if(last&&!s.choices.length)container.append(panel(last,true).p);const {p,body,words}=panel(s,false);container.append(p);const line=format(s),chars=Array.from(line),actions=el('div','cr-dialogue-actions');body.append(actions);let index=0,complete=false;
 const live=()=>!disposed&&gen===generation;
 const transition=fn=>{if(!live())return;const next=fn();if(next)render();};
 function button(text,fn,disabled=false){const b=el('button','',text);b.type='button';b.disabled=disabled;b.onclick=()=>{if(live())fn();};actions.append(b);return b;}
 function finish(){if(!live()||complete)return;complete=true;clearTimeout(timer);words.textContent=line;words.setAttribute('aria-live','polite');words.onclick=null;words.removeAttribute('tabindex');words.onkeydown=null;
 if(s.choices.length){if(s.speaker!==playerId){const response=panel({speaker:playerId,text:'Выберите вариант ответа:'},false);response.p.classList.add('cr-dialogue-response');response.words.textContent='Выберите вариант ответа:';response.body.append(actions);p.classList.add('cr-dialogue-raised');container.append(response.p);}for(const c of s.choices){const b=button(c.label,()=>transition(()=>session.choose(c.id,s.revision)),!c.enabled);const item=(s.id==='shop'||s.id==='sell-menu')?itemInfo(c.id):null;if(item){actions.classList.add('cr-shop-catalog');b.classList.add('cr-shop-item');b.setAttribute('aria-label',c.label);b.dataset.item=c.id;const icon=el('span','cr-item-icon');icon.dataset.item=c.id;icon.setAttribute('aria-hidden','true');const info=el('span','cr-shop-price',(s.id==='sell-menu'?item.resale:item.price)+' ₽');const count=el('span','cr-item-count','В наличии: '+(money?.inventory[c.id]||0));b.replaceChildren(icon,el('span','cr-item-name',c.label),info,count);}}}
 else if(s.transaction){const q=session.quote();if(!q){body.append(el('p','','Недостаточно средств, услуга недоступна или не требуется.'));button('Назад',()=>transition(()=>session.confirm(0,s.revision)));return;}const range=el('input'),output=el('output');range.type='range';range.id='roadsideAmount';range.min='0';range.max=String(q.max);range.step=String(q.step);range.value=String(q.max);range.setAttribute('aria-label','Объём обслуживания');const confirm=button('Подтвердить',()=>transition(()=>session.confirm(Number(range.value),s.revision)));button('Отмена',()=>transition(()=>session.cancel(s.revision)));body.insertBefore(range,actions);body.insertBefore(output,actions);output.setAttribute('aria-live','polite');const sync=()=>{output.textContent='+'+Number(Number(range.value).toFixed(2))+q.unit+(q.rate?' · '+(q.kind==='sale'?'Получите ':'Стоимость ')+Math.max(0,Math.ceil(Number(range.value)*q.rate-1e-8))+' ₽':'');confirm.disabled=Number(range.value)<=0;};range.oninput=sync;sync();}
 else{const advance=()=>transition(()=>session.advance(s.revision));button(s.end?'Закрыть':'Продолжить',advance);timer=setTimeout(advance,s.end?1800:800);}
 if(actions.children.length)actions.lastElementChild.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 words.tabIndex=0;words.onclick=finish;words.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();finish();}};
 function tick(){if(!live()||complete)return;words.textContent=chars.slice(0,++index).join('');if(index>=chars.length)finish();else timer=setTimeout(tick,25);}
 if(reducedMotion())finish();else tick();
 }
 render();return Object.freeze({dispose,render});
}
root.CrimeRushDialogueView=Object.freeze({mount});
})(window);
