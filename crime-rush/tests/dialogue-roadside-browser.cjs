const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
fs.mkdirSync('artifacts/dialogue',{recursive:true});
(async()=>{const browser=await chromium.launch({headless:true});try{
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.goto((process.env.BASE_URL||'http://127.0.0.1:8000')+'/crime-rush/scene-lab/roadside/');
await page.waitForFunction(()=>!document.querySelector('#controls').disabled,{},{timeout:180000});
const f=page.frames().find(x=>x.url().includes('roadsideScene=1'));assert.ok(f);assert.equal(new URL(f.url()).searchParams.has('dialogue'),false,'Default dialogue must not require a query flag');
await page.locator('#generationPanel summary').click();await page.locator('#diagnostics summary').click();
const state=()=>f.evaluate(()=>CrimeRushRoadsideLive.economySnapshot());
const dialog=f.locator('#roadsideDialog'),btn=name=>dialog.getByRole('button',{name,exact:true});
async function at(type){await page.selectOption('#type',type);await page.waitForFunction(t=>JSON.parse(document.getElementById('details').textContent).configuration===t,type);await page.selectOption('#position','fuel');await page.locator('#scene').evaluate(e=>e.scrollIntoView({block:'center'}));await f.locator('#roadsideMenu').waitFor({state:'visible'});}
async function open(){await f.locator('#roadsideMenu').click();await dialog.waitFor({state:'visible'});assert.equal(await f.evaluate(()=>CrimeRushRoadsideLive.blocksInput()),true);}
async function close(){if(await f.locator('#roadsideClose').isVisible())await f.locator('#roadsideClose').click();else{assert.equal(await dialog.locator('.cr-dialogue-wallet').count(),0);await btn('Уйти').click();}await dialog.waitFor({state:'hidden'});assert.equal(await f.evaluate(()=>CrimeRushRoadsideLive.blocksInput()),false);}
async function amount(n){const range=dialog.locator('#roadsideAmount');await range.waitFor({state:'visible'});await range.evaluate((e,n)=>{e.value=String(n);e.dispatchEvent(new Event('input',{bubbles:true}));},n);assert.equal(Number(await range.inputValue()),n);}
for(const type of ['fuel-small','fuel-big','fuel-service-small','fuel-service-big','service-only']){
 await at(type);await open();
 for(const [name,enabled] of [['Заправиться',type!=='service-only'],['Сервис',type==='service-only'||type.startsWith('fuel-service-')],['Магазин',type!=='service-only']]){
 await btn(name).waitFor();assert.equal(await btn(name).isEnabled(),enabled,type+' '+name);}
 assert.ok(await dialog.locator('img').first().evaluate(async img=>{await img.decode();const crop=img.closest('.cr-portrait-crop');return img.naturalWidth>0&&!!crop&&getComputedStyle(crop).overflow==='hidden'&&img.getBoundingClientRect().height>crop.getBoundingClientRect().height;}),'Portrait must crop the original full-height image');
 await close();
}
await at('fuel-service-big');assert.deepEqual(await state(),{balance:5000,inventory:{}});
await f.evaluate(()=>{CrimeRushFuel.reset();CrimeRushFuel.tick(100,0);CrimeRushVehicleCondition.set(3);});
await open();await btn('Заправиться').waitFor();await page.locator('#scene').screenshot({path:'artifacts/dialogue/desktop-welcome.png'});await btn('Заправиться').click();await amount(2);await page.locator('#scene').screenshot({path:'artifacts/dialogue/desktop-refuel.png'});await btn('Отмена').click();await btn('Заправиться').waitFor();assert.equal((await state()).balance,5000);
await btn('Заправиться').click();await amount(2);await btn('Подтвердить').click();await btn('Сервис').waitFor();assert.equal((await state()).balance,4940);
await btn('Сервис').click();await amount(10);await btn('Подтвердить').click();await btn('Магазин').waitFor();assert.equal((await state()).balance,4440);assert.equal(await f.evaluate(()=>CrimeRushVehicleCondition.get()),3.5);
await btn('Магазин').click();await btn('Аптечка').waitFor();assert.equal(await dialog.locator('.cr-shop-item').count(),3);assert.equal(await dialog.locator('.cr-shop-catalog .cr-shop-empty').count(),29);assert.equal(await dialog.locator('.cr-shop-owned-slot').count(),8);assert.ok(await dialog.locator('.cr-shop-catalog').evaluate(e=>{const c=getComputedStyle(e);return parseFloat(c.paddingLeft)>=4&&c.boxShadow.includes('inset')&&parseFloat(c.borderLeftWidth)>=2;}));assert.equal(await btn('Подтвердить').isEnabled(),false);assert.ok(await dialog.locator('.cr-item-icon').first().evaluate(e=>e.getBoundingClientRect().width<=16.1));assert.ok(await dialog.locator('.cr-shop-item').first().evaluate(e=>e.getBoundingClientRect().height>=44));assert.equal(await dialog.locator('.cr-portrait-crop').count(),0);assert.equal(await f.locator('#roadsideClose').isVisible(),true);
assert.match(await btn('Хот-дог').innerText(),/200 ₽/);
const itemAtlas=await dialog.locator('.cr-item-icon').first().evaluate(async e=>{const img=new Image();img.src=getComputedStyle(e).backgroundImage.slice(5,-2);await img.decode();const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d');x.drawImage(img,0,0);return {size:[c.width,c.height],frames:[0,64,128].map(i=>{const d=x.getImageData(i,0,64,64).data;let opaque=0,transparent=0;for(let j=3;j<d.length;j+=4){if(d[j]===255)opaque++;if(d[j]===0)transparent++;}return {opaque,transparent};})};});
assert.deepEqual(itemAtlas.size,[192,64]);assert.ok(itemAtlas.frames.every(v=>v.opaque>0&&v.transparent>0));
assert.deepEqual(await dialog.locator('.cr-shop-item .cr-item-icon').evaluateAll(es=>es.map(e=>getComputedStyle(e).backgroundPosition)),['0% 0%','50% 0%','100% 0%']);assert.match(await btn('Аптечка').innerText(),/500 ₽/);await page.locator('#scene').screenshot({path:'artifacts/dialogue/desktop-shop.png'});await btn('Аптечка').click();await amount(2);assert.equal(await dialog.locator('.cr-shop-catalog .cr-shop-item').count(),3);assert.equal(await dialog.locator('.cr-shop-owned-slot').count(),8);assert.equal(await dialog.locator('[data-selected=true]').count(),1);assert.equal(await btn('Подтвердить').isEnabled(),true);await btn('Подтвердить').click();await btn('Обмен').click();await amount(1);await btn('Подтвердить').click();await btn('Продать').click();await btn('Вода').waitFor();assert.match(await btn('Вода').innerText(),/50 ₽/);assert.match(await btn('Вода').innerText(),/В наличии: 3/);await btn('Вода').click();await amount(2);await btn('Подтвердить').click();await btn('Назад').click();assert.deepEqual(await state(),{balance:3540,inventory:{medkit:1,water:1}});
await close();assert.equal(await f.evaluate(()=>CrimeRushRoadLab.moving()),false,'Diagnostic stop intentionally freezes the lab clock');assert.equal(await f.evaluate(()=>CrimeRushDrivingLab.roadsidePose().speed),0);await f.locator('#inventoryMenu').waitFor({state:'visible'});await f.locator('#inventoryMenu').click();await f.locator('#inventoryDialog').waitFor({state:'visible'});assert.equal(await f.evaluate(()=>CrimeRushRoadsideLive.blocksInput()),true);assert.match(await f.locator('#inventoryBody').innerText(),/3540/);assert.equal(await f.locator('#inventoryBody .cr-item-icon').count(),3);assert.equal(await f.locator('#inventoryBody .cr-player-slots li').count(),8);assert.equal(await f.locator('#inventoryBody .cr-car-slots li').count(),3);assert.ok(await f.locator('#inventoryBody .cr-player-slots').evaluate(e=>{const c=getComputedStyle(e);return parseFloat(c.paddingLeft)>=4&&c.boxShadow.includes('inset');}));assert.ok(await f.locator('#inventoryBody .cr-item-icon').first().evaluate(e=>e.getBoundingClientRect().width<=16.1));assert.match(await f.locator('#inventoryBody li[data-item=medkit]').innerText(),/× 1/);await page.locator('#scene').screenshot({path:'artifacts/dialogue/desktop-inventory.png'});await f.locator('#inventoryClose').click();assert.equal(await f.evaluate(()=>CrimeRushRoadsideLive.blocksInput()),false);
// Resize the same native scene to small landscape viewport and verify reachable touch targets.
await page.setViewportSize({width:844,height:390});
await page.locator('#scene').evaluate(e=>e.scrollIntoView({block:'center'}));
await open();await btn('Магазин').waitFor();
const geometry=await dialog.evaluate(e=>{const r=e.getBoundingClientRect();return {width:innerWidth,height:innerHeight,left:r.left,right:r.right,top:r.top,bottom:r.bottom,overflow:e.scrollWidth-e.clientWidth,targets:[...e.querySelectorAll('button:not([disabled]):not([hidden])')].map(b=>({label:b.textContent,height:b.getBoundingClientRect().height,width:b.getBoundingClientRect().width}))};});
assert.ok(geometry.left>=-1&&geometry.right<=geometry.width+1&&geometry.top>=-1&&geometry.bottom<=geometry.height+1&&geometry.overflow<=2,JSON.stringify(geometry));
assert.ok(geometry.targets.every(t=>t.height>=43&&t.width>=43),JSON.stringify(geometry));
await page.locator('#scene').screenshot({path:'artifacts/dialogue/compact-welcome.png'});
await btn('Магазин').click();await btn('Вода').click();await amount(1);await page.locator('#scene').screenshot({path:'artifacts/dialogue/compact-purchase.png'});await btn('Отмена').click();await btn('Вода').waitFor();await close();
assert.deepEqual(await state(),{balance:3540,inventory:{medkit:1,water:1}});
fs.writeFileSync('artifacts/dialogue/compact-layout.json',JSON.stringify(geometry,null,2));
await page.setViewportSize({width:1440,height:900});
// Exercise actual non-modal phone controls in the Roadside Lab.
const phone=f.locator('#phoneOverlay'),device=phone.locator('.cr-phone-device');
await f.evaluate(()=>{window.__phoneResults=[];window.addEventListener('crime-rush-phone-result',e=>window.__phoneResults.push(e.detail));});
async function phoneFrame(expected,position){await device.waitFor({state:'visible'});assert.equal(await device.getAttribute('data-state'),expected);assert.equal(await device.evaluate(e=>getComputedStyle(e).backgroundPosition),position);}

await page.click('#phoneCall');await phone.waitFor({state:'visible'});await phoneFrame('call','0% 0%');
const spriteCheck=await device.evaluate(async e=>{const url=getComputedStyle(e).backgroundImage.slice(5,-2);const img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d');x.drawImage(img,0,0);const frames=[0,104,208].map(i=>x.getImageData(i,0,104,124).data);let alpha=0,outside=0,diffs=[0,0];for(let j=0;j<104*124;j++){const x=j%104,y=Math.floor(j/104),i=j*4;for(let k=1;k<=2;k++){if(frames[0][i+3]!==frames[k][i+3])alpha++;if([0,1,2].some(c=>frames[0][i+c]!==frames[k][i+c])){diffs[k-1]++;if(x<41||x>77||y<27||y>51)outside++;}}}return {width:img.naturalWidth,height:img.naturalHeight,alpha,outside,diffs};});assert.equal(spriteCheck.width,312);assert.equal(spriteCheck.height,124);assert.equal(spriteCheck.alpha,0);assert.equal(spriteCheck.outside,0);assert.ok(spriteCheck.diffs.every(v=>v>0));
await page.locator('#scene').screenshot({path:'artifacts/dialogue/phone-incoming.png'});
assert.equal(await f.evaluate(()=>CrimeRushRoadsideLive.blocksInput()),false);
await phone.getByRole('button',{name:'Принять',exact:true}).click();
assert.match(await phone.innerText(),/Есть разговор/);await phoneFrame('active','100% 0%');
await page.locator('#scene').screenshot({path:'artifacts/dialogue/phone-call.png'});
await phone.getByRole('button',{name:'Согласиться',exact:true}).click();await phone.waitFor({state:'hidden'});
await page.click('#phoneSms');await phone.waitFor({state:'visible'});await phoneFrame('sms','50% 0%');
await page.locator('#scene').screenshot({path:'artifacts/dialogue/phone-sms.png'});
assert.equal(await f.evaluate(()=>CrimeRushRoadsideLive.blocksInput()),false);
await phone.getByRole('button',{name:'Закрыть',exact:true}).click();await phone.waitFor({state:'hidden'});
await page.click('#phoneCall');await phone.getByRole('button',{name:'Отклонить',exact:true}).click();await phone.waitFor({state:'hidden'});
await page.click('#phoneSms');await phone.waitFor({state:'visible'});
await page.click('#respawn');await phone.waitFor({state:'hidden'});assert.deepEqual(await f.evaluate(()=>__phoneResults.map(r=>r.reason)),['agree','closed','declined','reset']);assert.deepEqual(await state(),{balance:5000,inventory:{}});await page.locator('#dlWelcome').click();await btn('Заправиться').waitFor();await page.locator('#dlMeasure').click();const lab=JSON.parse(await page.locator('#dlReport').textContent());assert.equal(lab.schema,1);assert.equal(lab.canonical.width,570);assert.ok(lab.elements.some(e=>e.element.includes('cr-dialogue-panel')));await page.locator('#dlApply').check();await page.locator('#dl-npcWidth').fill('110');await page.locator('#dl-npcWidth').dispatchEvent('change');await page.locator('#dlMeasure').click();const calibrated=JSON.parse(await page.locator('#dlReport').textContent());assert.equal(calibrated.draft.npcWidth,110);assert.ok(calibrated.geometry.basis.scale>0);assert.ok(calibrated.geometry.targets.some(t=>t.name==='NPC panel'));assert.ok(calibrated.geometry.targets.every(t=>Object.values(t.delta).every(Number.isFinite)));await page.locator('#dlGrid').check();assert.match(await f.locator('#crDialogueLabOverrides').innerText(),/dashed/);await page.locator('#dlImport').setInputFiles({name:'calibration.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({schema:1,draft:{npcX:230,typeMs:35}}))});await page.waitForFunction(()=>document.querySelector('#dl-npcX').value==='230');assert.equal(await page.locator('#dl-typeMs').inputValue(),'35');await page.locator('#dlImport').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({schema:1,draft:{npcX:-1}}))});await page.waitForFunction(()=>document.querySelector('#dlStatus').textContent.includes('отклонён'));assert.equal(await page.locator('#dl-npcX').inputValue(),'230');await page.locator('#dlReset').click();assert.equal(await page.locator('#dl-npcWidth').inputValue(),'160');await page.locator('#dlRuntime').click();assert.equal(await f.locator('#crDialogueLabOverrides').innerText(),'');await page.locator('#dlMeasure').click();const welcomeAudit=JSON.parse(await page.locator('#dlReport').textContent());assert.ok(welcomeAudit.geometry.targets.some(t=>t.name==='NPC text'));assert.ok(welcomeAudit.geometry.targets.some(t=>t.name==='Response actions'));fs.writeFileSync('artifacts/dialogue/lab-welcome-geometry.json',JSON.stringify(welcomeAudit,null,2));await page.locator('#scene').screenshot({path:'artifacts/dialogue/lab-welcome-full.png'});await page.locator('#dlClose').click();await dialog.waitFor({state:'hidden'});await page.locator('#dlInventory').click();await f.locator('#inventoryDialog').waitFor({state:'visible'});await page.locator('#dlMeasure').click();assert.equal(await f.locator('#inventoryDialog').evaluate(e=>e.open),true,'Lab inventory must survive focus transfer to calibration controls');const inventoryAudit=JSON.parse(await page.locator('#dlReport').textContent());assert.ok(inventoryAudit.geometry.targets.some(t=>t.name==='Inventory'));fs.writeFileSync('artifacts/dialogue/lab-inventory-geometry.json',JSON.stringify(inventoryAudit,null,2));await page.locator('#scene').screenshot({path:'artifacts/dialogue/lab-inventory-full.png'});await page.locator('#dlClose').click();await f.locator('#inventoryDialog').waitFor({state:'hidden'});assert.equal(await f.evaluate(()=>document.documentElement.dataset.dialogueLabInventory),undefined);await f.locator('#inventoryMenu').click();await f.locator('#inventoryDialog').waitFor({state:'visible'});await f.evaluate(()=>window.dispatchEvent(new Event('blur')));await f.locator('#inventoryDialog').waitFor({state:'hidden'});assert.deepEqual(await state(),{balance:5000,inventory:{}});// Capture the same native state with and without overrides at the exact reference viewport.
await page.locator('#dlViewport').selectOption('1024,609');
await f.waitForFunction(()=>innerWidth===1024&&innerHeight===609);
await page.locator('#dlAnimate').uncheck();await page.locator('#dlHud').check();
async function captureReference(name,applied){
 await page.locator('#dlMeasure').click();
 const data=JSON.parse(await page.locator('#dlReport').textContent());
 assert.deepEqual(data.viewport,{width:1024,height:609});
 assert.equal(data.applied,applied);
 assert.equal(data.grid,false);if(name==='welcome-calibrated'){assert.equal(data.walletOverlap,false,'Wallet must not intersect NPC panel');assert.ok(data.geometry.targets.some(t=>t.name==='Player panel'));assert.ok(data.elements.filter(e=>e.targetOK!==undefined).every(e=>e.targetOK),'Preserve touch target sizes');}
 assert.ok(data.geometry.basis.scale>0);
 assert.ok(data.geometry.targets.length>0);
 assert.ok(data.geometry.targets.every(t=>Object.values(t.delta).every(Number.isFinite)));
 assert.equal(data.hudEnabled,true);assert.ok(data.hud&&data.hud.width>0&&data.hud.height>0,'HUD must have measurable geometry');
 data.hudFullyInViewport=data.hud.x>=-1&&data.hud.y>=-1&&data.hud.x+data.hud.width<=1025&&data.hud.y+data.hud.height<=610;
 fs.writeFileSync('artifacts/dialogue/reference-'+name+'.json',JSON.stringify(data,null,2));
 await page.locator('#scene').screenshot({path:'artifacts/dialogue/reference-'+name+'.png',animations:'disabled'});
}
await page.locator('#dlWelcome').click();await btn('Заправиться').waitFor();
await captureReference('welcome-runtime',false);
await page.locator('#dlApply').check();
assert.equal(await page.locator('#dlFields input[type=range]').count(),127);
await page.locator('#dlPin').check();assert.ok(await page.locator('#dlPreview').evaluate(e=>e.classList.contains('dl-pinned')));await page.locator('#dlPin').uncheck();
await page.locator('#dlSearch').fill('npcArtX');assert.equal(await page.locator('#dlFields label:not([hidden])').count(),1);await page.locator('#dlSearch').fill('');
await page.locator('#dlCollapse').click();assert.equal(await page.locator('#dlFields details[open]').count(),0);await page.locator('#dlExpand').click();assert.equal(await page.locator('#dlFields details[open]').count(),20);
await page.locator('#dl-npcArtX').fill('7');await page.locator('#dl-npcArtX').dispatchEvent('change');await page.locator('#dl-playerArtX').fill('9');await page.locator('#dl-playerArtX').dispatchEvent('change');
await page.locator('[data-reset-group="Портрет NPC"]').click();assert.equal(await page.locator('#dl-npcArtX').inputValue(),'0');assert.equal(await page.locator('#dl-playerArtX').inputValue(),'9');await page.locator('#dlReset').click();
await page.locator('#dl-range-npcArtX').evaluate(e=>{e.value='12';e.dispatchEvent(new Event('input',{bubbles:true}));});assert.equal(await page.locator('#dl-npcArtX').inputValue(),'12');assert.match(await f.locator('#crDialogueLabOverrides').innerText(),/left:calc\(0% \+ 12px\)/);await page.locator('#dl-npcArtX').fill('0');await page.locator('#dl-npcArtX').dispatchEvent('change');assert.equal(await page.locator('#dl-range-npcArtX').inputValue(),'0');await page.locator('#dlReset').click();
await captureReference('welcome-calibrated',true);
await page.locator('#dlClose').click();await dialog.waitFor({state:'hidden'});
await page.locator('#dlInventory').click();await f.locator('#inventoryDialog').waitFor({state:'visible'});
await captureReference('inventory-calibrated',true);
await page.locator('#dlClose').click();await f.locator('#inventoryDialog').waitFor({state:'hidden'});
await page.locator('#dlCall').click();await device.waitFor({state:'visible'});
await captureReference('phone-calibrated',true);
await page.locator('#dlClose').click();await phone.waitFor({state:'hidden'});
await page.locator('#dlRuntime').click();
assert.equal(await f.locator('#crDialogueLabOverrides').innerText(),'');
assert.equal(await f.locator('[data-dl-position]').count(),0);await page.locator('#dlHud').uncheck();assert.equal(await f.locator('.drive-hud').evaluate(e=>getComputedStyle(e).display),'none');
assert.deepEqual(await state(),{balance:5000,inventory:{}});
await page.locator('#dlFull').click();assert.equal(await page.locator('#dialogueWorkspace').evaluate(e=>e.classList.contains('dl-full')),true);
await page.locator('#dlHud').check();await page.locator('#dlViewport').selectOption('1024,609');await f.waitForFunction(()=>innerWidth===1024&&innerHeight===609);
await page.waitForFunction(()=>{const e=document.getElementById('scene'),p=document.getElementById('dlPreview'),a=e.getBoundingClientRect(),b=p.getBoundingClientRect();return a.width>0&&a.height>0&&a.left>=b.left-2&&a.right<=b.right+2&&a.top>=b.top-2&&a.bottom<=b.bottom+2;});
assert.ok(await f.locator('.drive-hud').evaluate(e=>{const h=e.getBoundingClientRect().height;return h>100&&h<120&&Math.abs(parseFloat(getComputedStyle(e).getPropertyValue('--cluster-height'))-h)<2;}),'HUD and internal height token must agree');
await page.locator('#dlSideToggle').click();assert.equal(await page.locator('#dlSide').isVisible(),false);await page.locator('#dlSideToggle').click();assert.equal(await page.locator('#dlSide').isVisible(),true);await page.screenshot({path:'artifacts/dialogue/workspace-full.png'});await page.locator('#dlFull').click();assert.equal(await page.locator('#dialogueWorkspace').evaluate(e=>e.classList.contains('dl-full')),false);
// Real-time reading delay with animations enabled, then manual reveal without auto advance.
await page.locator('#dlViewport').selectOption('1280,720');await f.waitForFunction(()=>innerWidth===1280&&innerHeight===720);
await page.emulateMedia({reducedMotion:'no-preference'});await page.locator('#dlApply').check();await page.locator('#dlAnimate').check();await page.locator('#dl-typeMs').fill('0');await page.locator('#dl-typeMs').dispatchEvent('change');await page.locator('#dl-autoAdvance').fill('0');await page.locator('#dl-autoAdvance').dispatchEvent('change');
await f.locator('#roadsideMenu').click();await dialog.waitFor({state:'visible'});await f.waitForFunction(()=>document.querySelector('#roadsideActions .cr-dialogue-words')?.textContent==='Добро пожаловать! Чем могу помочь?');
assert.equal(await dialog.locator('.cr-dialogue-response').count(),0);await dialog.locator('.cr-dialogue-words').first().press('Enter');await btn('Заправиться').waitFor();await page.locator('#dlClose').click();await dialog.waitFor({state:'hidden'});
await page.locator('#dl-autoAdvance').fill('1');await page.locator('#dl-autoAdvance').dispatchEvent('change');await f.locator('#roadsideMenu').click();await dialog.waitFor({state:'visible'});await f.waitForFunction(()=>document.querySelector('#roadsideActions .cr-dialogue-words')?.textContent==='Добро пожаловать! Чем могу помочь?');assert.equal(await dialog.locator('.cr-dialogue-response').count(),0);await page.waitForTimeout(1000);assert.equal(await dialog.locator('.cr-dialogue-response').count(),0);await btn('Заправиться').waitFor({timeout:5000});await page.locator('#scene').screenshot({path:'artifacts/dialogue/v2-welcome-1280x720.png'});await page.locator('#dlClose').click();await dialog.waitFor({state:'hidden'});await page.emulateMedia({reducedMotion:'reduce'});
assert.deepEqual(errors,[]);console.log('Dialogue roadside: five contexts, paid services, shop/trade/resale, cancellation, inventory, reset OK');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
