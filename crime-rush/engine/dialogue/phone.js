// Phone uses the same speech timing, measured text, actions and scrolling as roadside dialogue.
(function(root){'use strict';
function mount(container,{onResult=()=>{},onOpen=()=>{},canShow=()=>true}={}){
 let state=null,revision=0,fitKey='',timer=0,pending=null;
 const speech=root.CrimeRushDialogueView;
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 const reduced=()=>root.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function stop(){clearTimeout(timer);timer=0;pending=null;}
 function schedule(fn,ms){stop();pending={fn,ms};if(!document.hidden&&canShow())arm();}
 function arm(){if(timer||!pending)return;timer=setTimeout(()=>{timer=0;const next=pending;pending=null;next?.fn();},pending.ms);}
 function pause(){clearTimeout(timer);timer=0;}
 function close(reason='closed'){if(!state)return false;stop();const old=state;state=null;revision++;container.replaceChildren();container.hidden=true;onResult({id:old.id,reason});return true;}
 function render(){
  stop();container.replaceChildren();if(!state){container.hidden=true;return;}container.hidden=false;
  const token=revision,s=state,panel=el('section','cr-dialogue-panel cr-phone-panel'),portrait=el('div','cr-dialogue-portrait'),picture=el('div','cr-portrait-crop cr-phone-device');
  portrait.setAttribute('aria-hidden','true');portrait.append(picture);picture.dataset.state=s.kind==='sms'?'sms':s.phase==='incoming'?'call':'active';
  const heading=(s.kind==='sms'?'ВХОДЯЩЕЕ SMS':s.phase==='incoming'?'ВХОДЯЩИЙ ЗВОНОК':'ТЕЛЕФОННЫЙ РАЗГОВОР')+' · '+s.sender;
  const message=s.phase==='incoming'&&s.kind==='call'?'Вам звонят…':s.text;
  const line=heading+'\n'+message,chars=Array.from(line);
  const body=el('div','cr-dialogue-body cr-dialogue-content'),words=el('p','cr-dialogue-words cr-dialogue-measured-words'),liveText=el('span','cr-dialogue-live-text'),actions=el('div','cr-dialogue-actions cr-dialogue-choices cr-dialogue-reserved');
  words.dataset.fullText=line;words.append(liveText);words.tabIndex=0;
  actions.inert=true;actions.setAttribute('aria-hidden','true');
  body.append(words,actions);panel.append(portrait,body);container.append(panel);
  let index=0,complete=false,revealed=false;
  const live=()=>state&&revision===token;
  function button(label,fn){const b=el('button','cr-dialogue-choice',label);b.type='button';b.onclick=()=>{if(live()&&revealed&&canShow())fn();};actions.append(b);}
  if(s.kind==='call'&&s.phase==='incoming'){button('Принять',()=>{state={...s,phase:'answered'};revision++;render();});button('Отклонить',()=>close('declined'));}
  else{for(const c of s.choices)button(c.label,()=>close(c.id));button(s.kind==='call'?'Завершить':'Закрыть',()=>close('closed'));}
  function reveal(){if(!live()||revealed)return;stop();revealed=true;actions.classList.remove('cr-dialogue-reserved');actions.inert=false;actions.removeAttribute('aria-hidden');words.onclick=null;words.onkeydown=null;words.removeAttribute('tabindex');}
  function finish(){if(!live()||complete)return;stop();complete=true;liveText.textContent=line;speech.followText(body,liveText);words.setAttribute('aria-live','polite');if(reduced()||speech.readingDelay()===0)reveal();else schedule(reveal,speech.readingDelay());}
  function tick(){if(!live()||complete)return;liveText.textContent=chars.slice(0,++index).join('');speech.followText(body,liveText);if(index>=chars.length)finish();else schedule(tick,speech.typeDelay());}
  const proceed=()=>{if(!complete)finish();else if(!revealed)reveal();};
  words.onclick=proceed;words.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();proceed();}};
  fitKey='';fit();if(reduced()||speech.typeDelay()===0)finish();else tick();
 }
 function fit(){
  if(!state)return; if(document.documentElement.matches('html.cr-mobile-device[data-cr-mobile="drive"]')){container.style.removeProperty('--cr-dialogue-lift');container.style.removeProperty('--cr-dialogue-fit-height');return;}
  const speed=document.getElementById('hudSpeed'),font=speed?Math.max(13,parseFloat(getComputedStyle(speed).fontSize)):null;
  const bottom=parseFloat(container.style.getPropertyValue('--cr-scene-bottom')),height=parseFloat(container.style.getPropertyValue('--cr-scene-height'));
  const key=[root.innerWidth,root.innerHeight,bottom,height,font].join(':');if(key===fitKey)return;fitKey=key;
  if(Number.isFinite(font)){const px=font+'px';container.style.setProperty('--cr-speech-font',px);container.style.setProperty('--cr-mobile-speed-font',px);root.document.documentElement.style.setProperty('--cr-mobile-speed-font',px);}
  container.style.removeProperty('--cr-dialogue-lift');container.style.removeProperty('--cr-dialogue-fit-height');
  const crop=container.querySelector('.cr-portrait-crop'),boundary=Number.isFinite(bottom)&&Number.isFinite(height)?Math.max(0,root.innerHeight-bottom-height+12)+2:2;
  const top=()=>Math.min(container.getBoundingClientRect().top,crop.getBoundingClientRect().top);
  const target=crop.getBoundingClientRect().height;
  if(top()<boundary)container.style.setProperty('--cr-dialogue-fit-height',Math.max(Math.ceil(target/1.3),Math.floor(target-(boundary-top())))+'px');
  const requested=(Number.isFinite(height)?height:root.innerHeight)*.15;
  container.style.setProperty('--cr-dialogue-lift',Math.max(0,Math.min(requested,top()-boundary))+'px');
 }
 function show(input){if(state||!canShow()||!input||!['call','sms'].includes(input.kind)||typeof input.id!=='string'||!input.id||typeof input.sender!=='string'||!input.sender||typeof input.text!=='string'||!input.text||input.text.length>4096)return false;const choices=input.choices??[];if(!Array.isArray(choices)||choices.length>4||choices.some(c=>!c||typeof c.id!=='string'||!c.id||['closed','declined','reset','blocked'].includes(c.id)||typeof c.label!=='string'||!c.label)||new Set(choices.map(c=>c.id)).size!==choices.length)return false;state={id:input.id,kind:input.kind,sender:input.sender,text:input.text,choices:choices.map(c=>({...c})),phase:'incoming'};revision++;onOpen();render();return true;}

 function update(){if(!state)return;if(document.hidden||!canShow()){pause();return;}arm();fit();}
 root.addEventListener('resize',()=>{if(state)fit();});root.addEventListener('crime-rush-dialogue-layout',()=>{if(state)fit();});
 root.addEventListener('focus',update);
 container.hidden=true;container.setAttribute('aria-label','Телефон');return Object.freeze({show,close,update,isOpen:()=>state!==null,snapshot:()=>state?{...state,choices:state.choices.map(c=>({...c}))}:null});
}
root.CrimeRushPhone=Object.freeze({mount});
})(window);
