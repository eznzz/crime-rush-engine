// Non-modal phone interaction. Project supplies messages and callbacks; no mission effects here.
(function(root){'use strict';
function mount(container,{onResult=()=>{},canShow=()=>true}={}){
 let state=null,revision=0;
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 function close(reason='closed'){if(!state)return false;const old=state;state=null;revision++;container.replaceChildren();container.hidden=true;onResult({id:old.id,reason});return true;}
 function render(){container.replaceChildren();if(!state){container.hidden=true;return;}container.hidden=false;const token=revision,s=state;
 const panel=el('section','cr-dialogue-panel cr-phone-panel'),picture=el('div','cr-phone-device'),screen=el('div','cr-phone-lcd',s.kind==='sms'?'SMS':'CALL');picture.setAttribute('aria-hidden','true');picture.append(screen);const keys=el('div','cr-phone-keypad');for(let i=0;i<12;i++)keys.append(el('i'));picture.append(keys);
 const body=el('div','cr-dialogue-body'),title=el('div','cr-phone-heading',s.kind==='sms'?'ВХОДЯЩЕЕ SMS':s.phase==='incoming'?'ВХОДЯЩИЙ ЗВОНОК':'ТЕЛЕФОННЫЙ РАЗГОВОР'),name=el('p','cr-phone-name',s.sender),words=el('p','cr-dialogue-words',s.phase==='incoming'&&s.kind==='call'?'Вам звонят…':s.text),actions=el('div','cr-dialogue-actions');words.setAttribute('aria-live','polite');body.append(title,name,words,actions);panel.append(picture,body);container.append(panel);
 function button(label,fn){const b=el('button','',label);b.type='button';b.onclick=()=>{if(state&&revision===token&&canShow())fn();};actions.append(b);}
 if(s.kind==='call'&&s.phase==='incoming'){button('Принять',()=>{state={...s,phase:'answered'};revision++;render();});button('Отклонить',()=>close('declined'));}
 else{for(const c of s.choices)button(c.label,()=>close(c.id));button(s.kind==='call'?'Завершить':'Закрыть',()=>close('closed'));}
 }
 function show(input){if(state||!canShow()||!input||!['call','sms'].includes(input.kind)||typeof input.id!=='string'||!input.id||typeof input.sender!=='string'||!input.sender||typeof input.text!=='string'||!input.text||input.text.length>4096)return false;const choices=input.choices??[];if(!Array.isArray(choices)||choices.length>4||choices.some(c=>!c||typeof c.id!=='string'||!c.id||['closed','declined','reset','blocked'].includes(c.id)||typeof c.label!=='string'||!c.label)||new Set(choices.map(c=>c.id)).size!==choices.length)return false;state={id:input.id,kind:input.kind,sender:input.sender,text:input.text,choices:choices.map(c=>({...c})),phase:'incoming'};revision++;render();return true;}
 function update(){if(state&&!canShow())close('blocked');}
 container.hidden=true;container.setAttribute('aria-label','Телефон');return Object.freeze({show,close,update,snapshot:()=>state?{...state,choices:state.choices.map(c=>({...c}))}:null});
}
root.CrimeRushPhone=Object.freeze({mount});
})(window);
