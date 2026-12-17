// Non-modal phone interaction. Project supplies messages and callbacks; no mission effects here.
(function(root){'use strict';
function mount(container,{onResult=()=>{},canShow=()=>true}={}){
 let state=null,revision=0,fitKey='',typingTimer=0;
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 function close(reason='closed'){if(!state)return false;if(typingTimer){clearTimeout(typingTimer);typingTimer=0;}const old=state;state=null;revision++;container.replaceChildren();container.hidden=true;onResult({id:old.id,reason});return true;}
 function render(){if(typingTimer){clearTimeout(typingTimer);typingTimer=0;}container.replaceChildren();if(!state){container.hidden=true;return;}container.hidden=false;const token=revision,s=state;
 const panel=el('section','cr-dialogue-panel cr-phone-panel'),portrait=el('div','cr-dialogue-portrait'),picture=el('div','cr-portrait-crop cr-phone-device');portrait.setAttribute('aria-hidden','true');portrait.append(picture);picture.dataset.state=s.kind==='sms'?'sms':s.phase==='incoming'?'call':'active';
 const body=el('div','cr-dialogue-body cr-dialogue-content'),title=el('span','cr-phone-heading',s.kind==='sms'?'ВХОДЯЩЕЕ SMS':s.phase==='incoming'?'ВХОДЯЩИЙ ЗВОНОК':'ТЕЛЕФОННЫЙ РАЗГОВОР'),words=el('p','cr-dialogue-words'),actions=el('div','cr-dialogue-actions cr-dialogue-choices');title.textContent+=' · '+s.sender;words.append(title);const message=s.phase==='incoming'&&s.kind==='call'?'Вам звонят…':s.text;if(root.document.documentElement.matches('html.cr-mobile-device[data-cr-mobile="drive"]')){actions.classList.add('cr-dialogue-reserved');actions.inert=true;actions.setAttribute('aria-hidden','true');const liveText=el('span','cr-phone-live-text'),chars=Array.from(message);words.append(liveText);let index=0;const chunk=Math.max(1,Math.ceil(chars.length/220));const reveal=()=>{if(!state||revision!==token)return;index=Math.min(chars.length,index+chunk);liveText.textContent=chars.slice(0,index).join('');body.scrollTop=Math.max(0,body.scrollHeight-body.clientHeight);if(index<chars.length)typingTimer=setTimeout(reveal,25);else{actions.classList.remove('cr-dialogue-reserved');actions.inert=false;actions.removeAttribute('aria-hidden');}};typingTimer=setTimeout(reveal,0);}else words.append(document.createTextNode(message));words.setAttribute('aria-live','polite');body.append(words,actions);panel.append(portrait,body);container.append(panel);
 function button(label,fn){const b=el('button','cr-dialogue-choice',label);b.type='button';b.onclick=()=>{if(state&&revision===token&&canShow())fn();};actions.append(b);}
 if(s.kind==='call'&&s.phase==='incoming'){button('Принять',()=>{state={...s,phase:'answered'};revision++;render();});button('Отклонить',()=>close('declined'));}
 else{for(const c of s.choices)button(c.label,()=>close(c.id));button(s.kind==='call'?'Завершить':'Закрыть',()=>close('closed'));}
  fitKey='';fit();
 }
 function fit(){
  if(!state)return;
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
 function show(input){if(state||!canShow()||!input||!['call','sms'].includes(input.kind)||typeof input.id!=='string'||!input.id||typeof input.sender!=='string'||!input.sender||typeof input.text!=='string'||!input.text||input.text.length>4096)return false;const choices=input.choices??[];if(!Array.isArray(choices)||choices.length>4||choices.some(c=>!c||typeof c.id!=='string'||!c.id||['closed','declined','reset','blocked'].includes(c.id)||typeof c.label!=='string'||!c.label)||new Set(choices.map(c=>c.id)).size!==choices.length)return false;state={id:input.id,kind:input.kind,sender:input.sender,text:input.text,choices:choices.map(c=>({...c})),phase:'incoming'};revision++;render();return true;}
 function update(){if(state&&!canShow())close('blocked');else if(state)fit();}
 root.addEventListener('resize',()=>{if(state)fit();});root.addEventListener('crime-rush-dialogue-layout',()=>{if(state)fit();});
 container.hidden=true;container.setAttribute('aria-label','Телефон');return Object.freeze({show,close,update,snapshot:()=>state?{...state,choices:state.choices.map(c=>({...c}))}:null});
}
root.CrimeRushPhone=Object.freeze({mount});
})(window);
