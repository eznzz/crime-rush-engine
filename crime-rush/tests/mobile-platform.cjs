const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const {runMobileSuite}=require('./mobile-diagnostics.cjs');
const base=process.env.BASE_URL||'http://127.0.0.1:8000';
const sizes=[{width:360,height:640},{width:540,height:960},{width:640,height:360},{width:960,height:540}];
const pages=[
 ['/', '.platform-grid .cr-button','workspace'],
 ['/crime-rush/','.cr-button','workspace'],
 ['/crime-rush/sandbox/','.cr-button','workspace'],
 ['/crime-rush-library/','#filter','workspace'],
 ['/crime-rush/mission-lab/','a','workspace'],
 ['/crime-rush/scene-lab/','#addT1','editor'],
 ['/crime-rush/scene-lab/road/','#roadFullscreen','editor'],
 ['/crime-rush/scene-lab/driving/','#expand','editor'],
 ['/crime-rush/vehicle-lab/','nav.lab-tabs button','editor']
];
// Keep both landscape widths: page-specific CSS may cross a breakpoint between them.
const compactPortrait=new Set(['/crime-rush/','/crime-rush/sandbox/','/crime-rush-library/','/crime-rush/mission-lab/','/crime-rush/scene-lab/','/crime-rush/vehicle-lab/']);
const platformSizes=path=>sizes.filter((_,i)=>i!==1||!compactPortrait.has(path));
assert.equal(pages.reduce((n,[path])=>n+platformSizes(path).length,0),30);
async function geometry(page,path,selector,kind){
 const v=await page.evaluate(({selector})=>{const el=document.querySelector(selector),b=el?.getBoundingClientRect();return {mode:document.documentElement.dataset.crMobile,width:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth,gate:!!document.querySelector('#crimeRushOrientation[open]'),button:b&&{left:b.left,right:b.right,height:b.height},tag:el?.tagName,cls:el?.className};},{selector});
 assert.equal(v.mode,kind,path);assert.ok(v.scroll<=v.width+2&&v.body<=v.width+2,path+' horizontal overflow '+JSON.stringify(v));
 assert.equal(v.gate,false,path+' landscape or navigation blocked');assert.ok(v.button&&v.button.left>=-1&&v.button.right<=v.width+1,path+' unreachable '+JSON.stringify(v));
 if(v.tag==='BUTTON'||String(v.cls).split(' ').includes('cr-button'))assert.ok(v.button.height>=43,path+' touch target '+JSON.stringify(v));
}
// Read actual CSS boxes on the next frame, not after a timed settling delay.
async function fieldFit(target,withHud){
 const v=await target.evaluate(async()=>{await new Promise(requestAnimationFrame);const box=e=>{const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};const cv=document.getElementById('cv'),hud=document.querySelector('.drive-hud'),field=cv.closest('.drive-viewport')||cv.closest('main');return {canvas:box(cv),field:box(field),hud:hud&&getComputedStyle(hud).display!=='none'?box(hud):null,ratio:cv.width/cv.height,w:innerWidth,h:innerHeight,fit:getComputedStyle(cv).objectFit,overflow:getComputedStyle(field).overflow,mobile:document.documentElement.dataset.crMobile,device:document.documentElement.classList.contains('cr-mobile-device'),loading:getComputedStyle(document.getElementById('failrunLoading')).backgroundSize};});
 const {canvas:c,field:f}=v;
 assert.ok(v.device&&['garage','drive'].includes(v.mobile),JSON.stringify(v));
 assert.equal(v.fit,'cover',JSON.stringify(v));assert.equal(v.overflow,'hidden',JSON.stringify(v));assert.match(v.loading,/^100%(?: auto)?$/,JSON.stringify(v));
 // The ART must be the full frame width at the original aspect ratio. A
 // negative canvas top is intentional; its viewport clips the excess sky.
 assert.ok(Math.abs(c.width-v.w)<=1&&Math.abs(c.width/c.height-v.ratio)<.02&&Math.abs(c.left-f.left)<=1&&Math.abs(c.right-f.right)<=1&&Math.abs(c.bottom-f.bottom)<=1,JSON.stringify(v));
 assert.ok(f.width>0&&f.height>0&&f.left>=-1&&f.top>=-1&&f.right<=v.w+1&&f.bottom<=v.h+1,JSON.stringify(v));
 if(c.height>f.height+1)assert.ok(c.top<f.top,JSON.stringify(v));
 if(withHud){const h=v.hud;assert.ok(h&&Math.abs(h.left-f.left)<=1&&Math.abs(h.width-f.width)<=1&&Math.abs(h.top-f.bottom)<=1&&h.bottom<=v.h+1,JSON.stringify(v));}
}
async function testDriveShell(page,diagnostics){
 diagnostics.stage('test-drive shell');
 await page.setViewportSize(sizes[3]);
 await page.goto(base+'/crime-rush/scene-lab/driving/?testDrive=1',{waitUntil:'domcontentloaded'});
 const iframe=page.locator('#driveFrame');
 const child=await iframe.elementHandle().then(e=>e.contentFrame());
 await child.locator('#cv').waitFor({state:'attached'});
 for(const size of [sizes[3],sizes[2]]){
  diagnostics.stage('test-drive shell viewport',{size});
  await page.setViewportSize(size);
  const r=await iframe.boundingBox();
  assert.ok(r&&Math.abs(r.x)<=1&&Math.abs(r.y)<=1&&Math.abs(r.width-size.width)<=1&&Math.abs(r.height-size.height)<=1,'test-drive shell frame '+JSON.stringify(r));
  await fieldFit(child,true);
 }
}
async function speechFont(target,selector){
 const v=await target.evaluate(selector=>{
  const root=document.querySelector(selector),speed=parseFloat(getComputedStyle(document.getElementById('hudSpeed')).fontSize);
  const styles=new Map(),rectangles=new Map();const styleOf=e=>{if(!styles.has(e))styles.set(e,getComputedStyle(e));return styles.get(e);};const rectOf=e=>{if(!rectangles.has(e))rectangles.set(e,e.getBoundingClientRect());return rectangles.get(e);};
  const items=[...root.querySelectorAll('.cr-dialogue-words,.cr-dialogue-actions button,.cr-dialogue-history-nav button')].flatMap(e=>{if(!e.getClientRects().length)return [];const style=styleOf(e);if(style.visibility==='hidden')return [];const rect=rectOf(e);return [{font:parseFloat(style.fontSize),button:e.tagName==='BUTTON',w:rect.width,h:rect.height,overflow:e.scrollWidth-e.clientWidth}];});
  const groups=[...root.querySelectorAll('.cr-dialogue-actions')].filter(g=>g.getClientRects().length).map(g=>{const buttons=[...g.querySelectorAll('button')].filter(b=>b.getClientRects().length&&styleOf(b).visibility!=='hidden'),rects=buttons.map(rectOf);const words=g.closest('.cr-dialogue-panel')?.querySelector('.cr-dialogue-words'),wr=words?rectOf(words):undefined,actionStyle=getComputedStyle(g),bounds=g.getBoundingClientRect(),actionStart=bounds.left+parseFloat(actionStyle.paddingLeft||0),textStart=wr?wr.left+parseFloat(styleOf(words).paddingLeft||0):NaN;const rows=[...new Set(rects.map(r=>Math.round(r.top)))].map(y=>rects.filter(r=>Math.abs(r.top-y)<=1));return {columns:Math.max(0,...rows.map(row=>row.length)),gaps:rows.flatMap(row=>row.slice(1).map((r,i)=>r.left-row[i].right)),unified:!!words&&g.parentElement===words.parentElement&&g.parentElement.classList.contains('cr-dialogue-content'),inside:rects.every(r=>r.left>=bounds.left-1&&r.right<=bounds.right+1),alignment:Number.isFinite(textStart)?Math.abs(actionStart-textStart):null};});
  const visiblePanels=[...root.querySelectorAll('.cr-dialogue-panel')].filter(p=>p.getClientRects().length),panelRects=visiblePanels.map(p=>p.getBoundingClientRect()),panels=selector==='#roadsideDialog'?panelRects.map(r=>r.height):[],r=panelRects[0]??root.getBoundingClientRect(),centerError=Math.max(Math.abs((r.top+r.bottom)/2-innerHeight/2),Math.abs((r.left+r.right)/2-innerWidth/2));
  const geometry=visiblePanels.map((p,i)=>{const r=panelRects[i],b=p.querySelector('.cr-dialogue-body').getBoundingClientRect(),crop=p.querySelector('.cr-portrait-crop'),c=crop.getBoundingClientRect(),inner=getComputedStyle(p,'::before'),inset=parseFloat(inner.bottom)+parseFloat(inner.borderBottomWidth);const player=p.classList.contains('player'),side=player?c.left-r.left:r.right-c.right,sideInset=player?parseFloat(getComputedStyle(p).paddingLeft)+parseFloat(inner.left)+parseFloat(inner.borderLeftWidth):parseFloat(getComputedStyle(p).paddingRight)+parseFloat(inner.right)+parseFloat(inner.borderRightWidth);return {sideError:Math.abs(side-sideInset),separation:player?b.left-c.right:c.left-b.right,baseline:Math.abs(r.bottom-c.bottom-inset),topInset:b.top-r.top-inset,bottomInset:r.bottom-b.bottom-inset,height:r.height,clip:getComputedStyle(crop).overflow==='hidden'};});
  return {speed,items,groups,panels,panelCount:visiblePanels.length,centerError,geometry};
 },selector);
 assert.ok(v.items.length&&v.items.every(e=>Math.abs(e.font-13)<.1&&(!e.button||e.h>=21)&&e.overflow<=2),JSON.stringify(v));
 assert.ok(v.groups.every(g=>g.columns<=2&&g.unified&&g.inside&&g.gaps.every(gap=>gap>=5.3)&&(!Number.isFinite(g.alignment)||g.alignment<=1)),JSON.stringify(v.groups));
 assert.ok(v.panelCount===1&&v.centerError<=1&&v.geometry.every(g=>g.baseline<=2&&g.clip&&(selector==='#phoneOverlay'||(g.sideError<=2&&g.separation>=-1))&&g.topInset>=13&&g.bottomInset>=13&&g.height<=260.5),JSON.stringify(v));
}
async function mobileDialogue(page,diagnostics){
 diagnostics.stage('mobile dialogue setup');
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize(sizes[3]);
 await page.goto(base+'/crime-rush/modules/drive/?roadLab=1&vehicleLab=1&drivingLab=1&testDrive=1',{waitUntil:'domcontentloaded'});
 await fieldFit(page,true);
 await page.waitForFunction(()=>['started','failed'].includes(window.CrimeRushDriveInitialization?.status),{},{timeout:120000});
 assert.equal(await page.evaluate(()=>CrimeRushDriveInitialization.status),'started');
 for(const size of [sizes[2],sizes[3]]){diagnostics.stage('dialogue drive viewport',{size});await page.setViewportSize(size);await fieldFit(page,true);}
 await page.setViewportSize(sizes[2]);
 for(const mode of ['standard','overflow']){
  diagnostics.stage('roadside dialogue and history',{mode});
  assert.equal(await page.evaluate(mode=>CrimeRushRoadsideLive.openLabFixture({npc:'fuelman',player:'muscle-bob',scenario:'welcome',mode,count:4}),mode),true);
  await page.locator('#roadsideDialog .cr-dialogue-actions button').first().waitFor();
  await speechFont(page,'#roadsideDialog');
  const first=await page.locator('#roadsideDialog .cr-dialogue-panel').count();assert.equal(first,1,'Mobile dialogue displays one panel at a time');
  await page.locator('#roadsideDialog .cr-dialogue-actions button').first().click();
  const back=page.locator('#roadsideDialog .cr-dialogue-history-nav button').first();await back.waitFor();
  await page.waitForFunction(()=>document.querySelector('#roadsideActions')?.dataset.dialogueLayout==='single');
  await speechFont(page,'#roadsideDialog');await page.evaluate(()=>window.__activeDialoguePanel=document.querySelector('#roadsideActions .cr-dialogue-panel'));await back.click();await page.waitForFunction(()=>document.querySelector('#roadsideActions')?.dataset.dialogueLayout==='history');
  assert.equal(await page.locator('#roadsideDialog .cr-dialogue-panel').count(),1,'History view also displays one panel');
  assert.ok((await page.locator('#roadsideDialog .cr-dialogue-words').textContent()).length>0,'Previous message is readable');
  await page.locator('#roadsideDialog .cr-dialogue-history-nav button').last().click();
  await page.waitForFunction(()=>document.querySelector('#roadsideActions')?.dataset.dialogueLayout==='single');
  assert.equal(await page.locator('#roadsideDialog .cr-dialogue-panel').count(),1,'Return to current message keeps a single panel');assert.ok(await page.evaluate(()=>window.__activeDialoguePanel===document.querySelector('#roadsideActions .cr-dialogue-panel')),'History restores the same live panel without rerendering');
  await page.setViewportSize(sizes[3]);await fieldFit(page,true);await speechFont(page,'#roadsideDialog');
  await page.evaluate(()=>CrimeRushRoadsideLive.closeLabFixture());await page.setViewportSize(sizes[2]);
 }
 for(const [npc,player] of [['muscle-bob','traffic-police'],['traffic-police','muscle-bob']]){
  diagnostics.stage('roadside dialogue portraits',{npc,player});
  assert.equal(await page.evaluate(({npc,player})=>CrimeRushRoadsideLive.openLabFixture({npc,player,scenario:'welcome',mode:'standard',count:4}),{npc,player}),true);
  await page.locator('#roadsideDialog .cr-dialogue-actions button').first().waitFor();
  await speechFont(page,'#roadsideDialog');
  await page.locator('#roadsideDialog .cr-dialogue-actions button').first().click();
  await page.locator('#roadsideDialog .cr-dialogue-history-nav button').first().waitFor();
  await speechFont(page,'#roadsideDialog');
  await page.evaluate(()=>CrimeRushRoadsideLive.closeLabFixture());
 }
 for(const scenario of ['call','sms']){
  diagnostics.stage('phone dialogue',{scenario});
  assert.equal(await page.evaluate(scenario=>CrimeRushRoadsideLive.openLabFixture({npc:'fuelman',player:'muscle-bob',scenario,mode:'overflow',count:4}),scenario),true);
  await page.locator('#phoneOverlay').waitFor();const phoneState=await page.evaluate(()=>({blocked:CrimeRushRoadsideLive.blocksInput(),time:CrimeRushRoadLab.snapshot().time}));assert.equal(phoneState.blocked,true);const before=phoneState.time;await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>CrimeRushRoadLab.snapshot().time),before,'Phone holds the drive clock');await speechFont(page,'#phoneOverlay');
  if(scenario==='call'){await page.locator('#phoneOverlay').getByRole('button',{name:'Принять'}).click();await speechFont(page,'#phoneOverlay');}
  await page.waitForFunction(()=>{const body=document.querySelector('#phoneOverlay .cr-dialogue-content');return body&&body.scrollHeight>body.clientHeight&&body.scrollTop>0;},{},{timeout:15000});
  await page.setViewportSize(sizes[3]);await speechFont(page,'#phoneOverlay');await page.evaluate(()=>CrimeRushRoadsideLive.closeLabFixture());assert.equal(await page.evaluate(()=>CrimeRushRoadsideLive.blocksInput()),false);if(await page.evaluate(()=>CrimeRushRoadLab.moving()))await page.waitForFunction(before=>CrimeRushRoadLab.snapshot().time>before,before);await page.setViewportSize(sizes[2]);
 }
}
(async()=>{for(const engine of [chromium,webkit]){
 await runMobileSuite('mobile-platform',engine,engine===chromium?{args:['--no-sandbox']}:{},async(browser,diagnostics)=>{
 const context=await browser.newContext({viewport:sizes[0],isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const page=await context.newPage();diagnostics.attach(page);const gate=page.locator('#crimeRushOrientation');
 for(const [path,selector,kind] of pages){
  diagnostics.stage('platform navigation',{path,selector,kind});
  const primary=page.locator(selector).first();
  await page.setViewportSize(sizes[0]);await page.goto(base+path,{waitUntil:'domcontentloaded',timeout:60000});
  await primary.waitFor({state:'attached',timeout:30000});
  await page.waitForFunction(()=>document.documentElement.dataset.crDisplayStartup==='ready'||(!document.getElementById('cr-project-source')&&!document.documentElement.dataset.crDisplayStartup),{},{timeout:60000});
  for(const size of platformSizes(path)){diagnostics.stage('platform viewport',{path,selector,kind,size});await page.setViewportSize(size);const blocked=kind==='editor'&&size.height>size.width;await gate.waitFor({state:blocked?'visible':'hidden'});if(blocked){assert.equal(await page.evaluate(()=>CrimeRushOrientation.blocked()),true);assert.match(await gate.innerText(),/ПОВЕРНИТЕ УСТРОЙСТВО/);const font=await gate.evaluate(async e=>{const loaded=await document.fonts.load('16px BeetlePixel','ПОВЕРНИТЕ УСТРОЙСТВО');return {family:getComputedStyle(e.querySelector('strong')).fontFamily,loaded:loaded.some(f=>f.status==='loaded'&&f.family.replace(/["']/g,'')==='BeetlePixel')};});assert.match(font.family,/BeetlePixel/);assert.equal(font.loaded,true,path+' original pixel font not loaded');const rejected=await primary.evaluate(e=>{const event=new MouseEvent('click',{bubbles:true,cancelable:true});return !e.dispatchEvent(event);});assert.equal(rejected,true,path+' portrait input not blocked');}else await geometry(page,path,selector,kind);}
  if(path.includes('/road/')||path.includes('/driving/')){
    diagnostics.stage('embedded preview',{path});
    await page.setViewportSize(sizes[3]);const frame=page.locator('iframe').first();await gate.waitFor({state:'hidden'});
    const normal=await frame.boundingBox();assert.ok(normal&&normal.height>=259,path+' embedded preview too short');
    const expand=page.locator(selector);
    // Chromium's real fullscreen window cannot be resized through setViewportSize.
    // Exercise its actual enter/exit path first; rotate the supported CSS fallback separately.
    if(path.includes('/road/')){
      diagnostics.stage('native fullscreen',{path});
      await expand.tap();
      await page.waitForFunction(()=>document.fullscreenElement||document.querySelector('.road-expanded'));
      const nativeBox=await frame.boundingBox();
      assert.ok(nativeBox&&nativeBox.height>0&&nativeBox.y>=0,path+' fullscreen preview missing');
      await expand.tap();
      await page.waitForFunction(()=>!document.fullscreenElement&&!document.querySelector('.road-expanded'));
      // Make the existing requestFullscreen failure path deterministic in both browsers.
      await page.locator('#roadPreview').evaluate(el=>Object.defineProperty(el,'requestFullscreen',{configurable:true,value:()=>Promise.reject(new Error('QA: fullscreen unavailable'))}));
    }
    diagnostics.stage('CSS fullscreen fallback',{path});
    await expand.tap();
    await page.waitForFunction(()=>!!document.querySelector('.lab-expanded,.road-expanded'));
    const expanded=await frame.boundingBox();assert.ok(expanded&&expanded.height>0&&expanded.y>=0&&expanded.y+expanded.height<=sizes[3].height+2,path+' expanded viewport '+JSON.stringify(expanded));
    await page.setViewportSize(sizes[1]);await gate.waitFor({state:'visible'});await page.setViewportSize(sizes[3]);await gate.waitFor({state:'hidden'});const rotated=await frame.boundingBox();assert.ok(rotated&&rotated.height>0&&rotated.y+rotated.height<=sizes[3].height+2,path+' rotated expanded preview '+JSON.stringify(rotated));
    await expand.tap();await page.waitForFunction(()=>!document.fullscreenElement&&!document.querySelector('.lab-expanded,.road-expanded'),{},{timeout:10000});
  }
  console.log(engine.name()+' mobile layout PASS '+path);
 }
 diagnostics.stage('native mission garage');
 await page.setViewportSize(sizes[0]);await page.goto(base+'/crime-rush/mission.html?id=t1-native-mission&nativeVehicle=classic',{waitUntil:'domcontentloaded',timeout:60000});await gate.waitFor({state:'visible'});await page.setViewportSize(sizes[3]);await gate.waitFor({state:'hidden'});const missionFrame=page.locator('#stage>iframe'),garage=await missionFrame.elementHandle().then(e=>e.contentFrame());await garage.locator('#cv').waitFor({state:'attached'});for(const size of [sizes[3],sizes[2]]){diagnostics.stage('native mission garage viewport',{size});await page.setViewportSize(size);await fieldFit(garage,false);const r=await missionFrame.boundingBox();assert.ok(r&&Math.abs(r.x)<=1&&Math.abs(r.width-size.width)<=1&&Math.abs(r.y)<=1&&r.y+r.height<=size.height+1,'mission frame full viewport '+JSON.stringify({size,r}));}await testDriveShell(page,diagnostics);await mobileDialogue(page,diagnostics);
 assert.deepEqual(diagnostics.pageErrors,[],'Unhandled page errors in '+engine.name()+' mobile platform');
 await context.close();
 });}
})().catch(e=>{console.error(e);process.exitCode=1});
