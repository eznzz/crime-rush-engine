/* Laboratory-only adapter. No runtime copies, no gameplay state bypass. */
(()=>{'use strict';
const $=id=>document.getElementById(id),frame=$('scene'),panel=$('dialogueLab');
if(!frame||!panel)return;
const canonical=Object.freeze({width:570,npcHeight:64,playerHeight:98,npcWidth:104,npcCrop:132,playerWidth:120,playerCrop:132,phoneWidth:78,phoneLift:30,itemSize:48,gap:37,padding:20,fontSize:16,buttonHeight:44,inventoryWidth:570});
const ranges={width:[240,900],npcHeight:[44,240],playerHeight:[44,300],npcWidth:[40,220],npcCrop:[40,280],playerWidth:[40,220],playerCrop:[40,280],phoneWidth:[40,180],phoneLift:[0,100],itemSize:[24,96],gap:[0,100],padding:[4,48],fontSize:[12,28],buttonHeight:[44,80],inventoryWidth:[240,900]};
let draft={...canonical},busy=false,report=null;
const child=()=>frame.contentWindow,doc=()=>child().document;
function ready(){return !$('controls').disabled&&child().CrimeRushRoadsideLive;}
function status(text){$('dlStatus').textContent=text;}
function css(){const d=draft;return `
#roadsideDialog.cr-dialogue{width:min(${d.width/1024*100}vw,96vw)!important;font-size:${d.fontSize}px!important}
#roadsideDialog.cr-dialogue #roadsideActions{gap:${d.gap}px!important}
#roadsideDialog.cr-dialogue .cr-dialogue-panel{min-height:${d.npcHeight}px!important;padding-inline:${d.padding}px!important}
#roadsideDialog.cr-dialogue .cr-dialogue-panel.player{min-height:${d.playerHeight}px!important}
#roadsideDialog.cr-dialogue .cr-dialogue-portrait{flex-basis:${d.npcWidth}px!important}
#roadsideDialog.cr-dialogue .cr-dialogue-panel.player .cr-dialogue-portrait{flex-basis:${d.playerWidth}px!important}
#roadsideDialog.cr-dialogue .cr-portrait-crop{height:${d.npcCrop}px!important}
#roadsideDialog.cr-dialogue .cr-dialogue-panel.player .cr-portrait-crop{height:${d.playerCrop}px!important}
#phoneOverlay .cr-phone-device{flex-basis:${d.phoneWidth}px!important;transform:translateY(-${d.phoneLift}px)!important}
#roadsideDialog.cr-dialogue .cr-item-icon,#inventoryDialog .cr-item-icon{width:${d.itemSize}px!important;height:${d.itemSize}px!important}
#roadsideDialog.cr-dialogue button,#inventoryDialog button,#phoneOverlay button{min-height:${d.buttonHeight}px!important}
#inventoryDialog{width:min(${d.inventoryWidth/1024*100}vw,96vw)!important}
`;}
function apply(){if(!ready())return;const d=doc();let style=d.getElementById('crDialogueLabOverrides');if(!style){style=d.createElement('style');style.id='crDialogueLabOverrides';d.head.append(style);}style.textContent=($('dlApply').checked?css():'')+($('dlGrid').checked?`
.cr-dialogue-panel,.cr-portrait-crop,.cr-phone-device,.cr-dialogue-actions,.cr-item-icon,#inventoryDialog{outline:1px dashed #f4c37d!important;outline-offset:-1px}
.cr-dialogue-panel,#inventoryDialog{background-image:linear-gradient(90deg,#ffffff18 1px,transparent 1px),linear-gradient(#ffffff18 1px,transparent 1px)!important;background-size:16px 16px!important}
`:'');}
function fields(){const box=$('dlFields');for(const e of [...box.querySelectorAll('label')])e.remove();for(const [key,value] of Object.entries(draft)){const label=document.createElement('label'),input=document.createElement('input');label.textContent=key;input.id='dl-'+key;input.type='number';[input.min,input.max]=ranges[key];input.step='1';input.value=value;input.onchange=()=>{const n=Number(input.value);if(!input.value||!Number.isInteger(n)||n<+input.min||n>+input.max){input.value=draft[key];status('Некорректное значение: '+key);return;}draft[key]=n;apply();measure();};label.append(input);box.append(label);}}
const visible=e=>!!e&&e.getClientRects().length>0&&child().getComputedStyle(e).visibility!=='hidden';
const rect=e=>{const r=e.getBoundingClientRect();return Object.fromEntries(['x','y','width','height'].map(k=>[k,Math.round(r[k]*100)/100]));};
function measure(){if(!ready())return null;const w=child(),d=doc(),scene=d.querySelector('.drive-viewport'),hud=d.querySelector('.drive-hud');const elements=[...d.querySelectorAll('#roadsideDialog,#inventoryDialog,#phoneOverlay,.cr-dialogue-panel,.cr-portrait-crop,.cr-phone-device,.cr-dialogue-words,.cr-item-icon,#roadsideDialog button,#inventoryDialog button,#phoneOverlay button')].filter(visible).map(e=>{const bounds=rect(e),button=e.tagName==='BUTTON',r=e.getBoundingClientRect(),hit=button&&!e.disabled?d.elementFromPoint(r.x+r.width/2,r.y+r.height/2):null;return {element:e.id||e.className||e.tagName,text:button?e.textContent.trim():undefined,...bounds,disabled:button?e.disabled:undefined,targetOK:button&&!e.disabled?bounds.width>=43&&bounds.height>=43:undefined,centerHit:button&&!e.disabled?!!hit&&(hit===e||e.contains(hit)):undefined};});report={schema:1,reference:{width:1024,height:609,sceneHeight:496},viewport:{width:w.innerWidth,height:w.innerHeight},scene:scene?rect(scene):null,hud:hud?rect(hud):null,canonical:{...canonical},draft:{...draft},applied:$('dlApply').checked,grid:$('dlGrid').checked,elements,checks:{targets:elements.every(e=>e.targetOK!==false),centerHits:elements.every(e=>e.centerHit!==false)},economy:w.CrimeRushRoadsideLive.economySnapshot()};$('dlReport').textContent=JSON.stringify(report,null,2);return report;}
function close(){const d=doc();for(const id of ['roadsideDialog','inventoryDialog']){const e=d.getElementById(id);if(e.open)e.close();}child().CrimeRushPhoneLive?.close('closed');}
function waitFor(fn,ms=12000){return new Promise((resolve,reject)=>{const start=performance.now();function tick(){try{const x=fn();if(x)return resolve(x);if(performance.now()-start>ms)return reject(Error('Сценарий недоступен'));setTimeout(tick,50);}catch(e){reject(e);}}tick();});}
async function stop(){close();$('position').value='fuel';$('position').dispatchEvent(new Event('change'));await waitFor(()=>{const e=doc().getElementById('roadsideMenu');return !e.hidden&&!e.disabled&&e;});}
async function welcome(){await stop();doc().getElementById('roadsideMenu').click();await waitFor(()=>doc().getElementById('roadsideDialog').open);}
async function choose(label){await welcome();const b=await waitFor(()=>[...doc().querySelectorAll('#roadsideDialog button')].find(e=>e.textContent.trim()===label&&!e.disabled));b.click();}
function action(fn){return async()=>{if(busy||!ready())return;busy=true;try{await fn();apply();frame.scrollIntoView({block:'center'});measure();status('Готово · Native ENGINE');}catch(e){status('Ошибка: '+e.message);}finally{busy=false;}};}
$('dlWelcome').onclick=action(welcome);$('dlFuel').onclick=action(()=>choose('Заправиться'));$('dlRepair').onclick=action(()=>choose('Сервис'));$('dlShop').onclick=action(()=>choose('Магазин'));
$('dlInventory').onclick=action(async()=>{await stop();const b=await waitFor(()=>{const e=doc().getElementById('inventoryMenu');return !e.hidden&&!e.disabled&&e;});b.click();});
for(const [id,kind] of [['dlCall','call'],['dlSms','sms']])$(id).onclick=action(()=>{close();if(!child().CrimeRushPhoneLive.show({id:'dialogue-lab-'+kind,kind,sender:'Неизвестный номер',text:'Когда будешь в городе, заезжай ко мне.',choices:[{id:'agree',label:'Согласиться'}]}))throw Error('Телефон недоступен');});
$('dlClose').onclick=action(close);
$('dlApply').onchange=$('dlGrid').onchange=()=>{apply();measure();};
$('dlViewport').onchange=()=>{const v=$('dlViewport').value;if(v==='auto'){frame.style.width='';frame.style.height='';frame.style.maxWidth='';}else{const [w,h]=v.split(',').map(Number);frame.style.width=w+'px';frame.style.maxWidth='none';frame.style.height=h+'px';}apply();setTimeout(measure,150);};
$('dlReset').onclick=()=>{draft={...canonical};fields();apply();measure();};
$('dlRuntime').onclick=()=>{$('dlApply').checked=false;$('dlGrid').checked=false;apply();measure();};
$('dlMeasure').onclick=measure;
$('dlExport').onclick=()=>{const data=measure();if(!data)return;const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='dialogue-lab-v1.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
fields();const timer=setInterval(()=>{if(ready()){clearInterval(timer);status('Готово · Native ENGINE');apply();}},250);window.addEventListener('pagehide',()=>clearInterval(timer),{once:true});
if(new URLSearchParams(location.search).get('dialogueLab')==='1')panel.open=true;
})();
