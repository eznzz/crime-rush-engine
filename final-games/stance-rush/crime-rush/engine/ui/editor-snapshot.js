/* Shared, read-only handoff of editor working settings to a developer/chat. */
(function(root){'use strict';
const schema='crime-rush.editor-snapshot';
function create(editor,sourceFiles,captured,now=new Date()){
 if(!/^[a-z][a-z0-9-]*$/.test(editor)||!Array.isArray(sourceFiles)||!sourceFiles.length||sourceFiles.some(p=>typeof p!=='string'||!/^(crime-rush|crime-rush-library)\/[a-z0-9_./-]+$/i.test(p)||p.split('/').some(s=>!s||s==='.'||s==='..')))throw Error('Invalid editor source mapping');
 if(!captured||!captured.configuration||typeof captured.configuration!=='object')throw Error('Конфигурация ещё не готова');
 const doc={schema,schemaVersion:1,repository:'eznzz/crime-rush-engine',editor,capturedAt:now.toISOString(),sourceFiles:[...new Set(sourceFiles)],configuration:captured.configuration,context:captured.context||{}};
 if(captured.diagnostics!==undefined)doc.diagnostics=captured.diagnostics;
 if(captured.pending!==undefined)doc.pending=captured.pending;
 return JSON.parse(JSON.stringify(doc,(key,value)=>{if(typeof value==='number'&&!Number.isFinite(value))return null;return value;}));
}
function controls(container,ids=null){const selected=ids?ids.map(id=>container.querySelector('#'+id)).filter(Boolean):[...container.querySelectorAll('input[id],select[id],textarea[id]')];return Object.fromEntries(selected.filter(e=>!['file','password','hidden','button','submit','reset','image'].includes(e.type)&&e.id&&(e.type!=='radio'||e.checked)).map(e=>[e.id,e.type==='checkbox'?e.checked:['number','range'].includes(e.type)?(Number.isFinite(e.valueAsNumber)?e.valueAsNumber:null):e.value]));}
function mount(host,{editor,sourceFiles,capture}){
 if(!host)throw Error('Missing snapshot toolbar');const d=host.ownerDocument;
 const wrap=d.createElement('div');wrap.style.cssText='display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0;max-width:100%;';
 const download=d.createElement('button'),copy=d.createElement('button'),status=d.createElement('span'),manual=d.createElement('textarea');
 for(const b of [download,copy]){b.type='button';b.className='cr-button';}
 download.textContent='JSON для ChatGPT';copy.textContent='Копировать JSON';status.setAttribute('role','status');status.style.cssText='font-size:12px;overflow-wrap:anywhere;flex-basis:100%';manual.hidden=true;manual.readOnly=true;manual.rows=6;manual.setAttribute('aria-label','JSON для ручного копирования');manual.style.cssText='width:100%;min-width:0;user-select:text;-webkit-user-select:text;';
 const get=()=>{const doc=create(editor,sourceFiles,capture());return {doc,json:JSON.stringify(doc,null,2)};};
 download.onclick=()=>{try{const {doc,json}=get(),id=String(doc.context.modelId||doc.context.sceneId||doc.context.missionId||'').replace(/[^a-z0-9-]/gi,'').slice(0,70),url=URL.createObjectURL(new Blob([json],{type:'application/json'})),a=d.createElement('a');a.href=url;a.download=editor+(id?'-'+id:'')+'-chat-config.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='JSON готов. Прикрепите файл в ChatGPT.';manual.hidden=true;}catch(e){status.textContent=e.message;}};
 copy.onclick=async()=>{let json;try{({json}=get());}catch(e){status.textContent=e.message;return;}try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(json);status.textContent='JSON скопирован.';manual.hidden=true;}catch(e){manual.hidden=false;manual.value=json;manual.focus();manual.select();status.textContent='Скопируйте выделенный JSON вручную.';}};
 wrap.append(download,copy,status,manual);host.append(wrap);return wrap;
}
const api=Object.freeze({create,controls,mount,schema});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushEditorSnapshot=api;
})(globalThis);
