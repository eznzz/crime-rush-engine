const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']});try{
 const page=await browser.newPage();await page.goto((process.env.BASE_URL||'http://127.0.0.1:8000')+'/crime-rush/vehicle-lab/');
 const out=path.resolve(__dirname,'../../artifacts/lighting-emission-review');fs.mkdirSync(out,{recursive:true});
 const result=await page.evaluate(async()=>{
  const lib=new URL('../../crime-rush-library/',location.href),rows=[],sheets=[],check=(v,msg)=>{if(!v)throw Error(msg);};
  const eq=(a,b)=>a.every((v,i)=>v===b[i]),diff=(a,b)=>{const out=[];for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])out.push(i/4);return out;};
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  for(const model of ['classic','yaichnitsa']){
   const r=CrimeRushVehicleRenderer.createInstance();
   try{
    await r.prepare(model,location.href,{libraryURL:lib});check(r.lightEmissionEnabled(),'standard emission');const dy=r.bodyDisplacement(r.getConfig()),sheet=canvas(1800,50+5*280),g=sheet.getContext('2d');g.fillStyle='#29313b';g.fillRect(0,0,sheet.width,sheet.height);g.font='14px monospace';g.fillStyle='#fff';g.fillText(model+' | OFF / LOW + LEFT / HIGH + HAZARD',12,24);
    const read=(id,opts={})=>new Uint8ClampedArray(r.renderView(id,opts).getContext('2d').getImageData(0,0,600,256).data);
    const set=(mode,signal='off',enabled=true)=>r.configureLighting({mode,signal,enabled});
    const allowed=(m,keys)=>{const s=new Set(),src=canvas(600,256),sc=src.getContext('2d'),target=canvas(600,256),tc=target.getContext('2d'),d=sc.createImageData(600,256);for(const k of keys)for(const p of m[k].indices)d.data[p*4+3]=255;sc.putImageData(d,0,0);tc.imageSmoothingEnabled=false;tc.drawImage(src,0,dy);const support=tc.getImageData(0,0,600,256).data;for(let i=3;i<support.length;i+=4)if(support[i])s.add((i-3)/4);return s;};
    const paint=(pixels,x,y)=>{const c=canvas(600,256),cx=c.getContext('2d'),d=cx.createImageData(600,256);d.data.set(pixels);cx.putImageData(d,0,0);g.drawImage(c,x,y);};
    for(const [i,id] of r.ids.entries()){
     const masks=r.lightingMaskSnapshot(id).masks,supports=new Map();
     const localized=(id,a,b,keys,label)=>{const changed=diff(a,b),key=keys.join(',');if(!supports.has(key))supports.set(key,allowed(masks,keys));const mask=supports.get(key);check(changed.every(p=>mask.has(p)),model+' '+id+' spill '+label);return changed;};
     r.configureLightEmission(true);set('low','off',true);const options={rotation:{F:.4,R:1.2},kmh:66,brake:true,debug:true,mirror:i%2===0};const original=read(id,{...options,cacheLayout:false}),cached=read(id,options),stats=r.layoutCacheStats();check(eq(original,cached),model+' layout raster '+id);check(eq(cached,read(id,options)),model+' repeated layout '+id);check(r.layoutCacheStats().builds===stats.builds,'layout cache miss on unchanged view');check(stats.entries<=r.ids.length,'layout cache bound');
     set('off');const off=read(id);set('position');const pos=read(id);r.configureLightEmission(false);check(r.lightEmissionEnabled()&&eq(pos,read(id)),model+' standard cannot be disabled '+id);
     r.configureLightEmission(true);set('off');check(eq(off,read(id)),'off changed');set('position');const position=read(id);localized(id,pos,position,['turnLeft','turnRight'],'legacy-to-independent amber exclusion');localized(id,off,position,['rearRed'],'independent rear position');set('low');const low=read(id);set('high');const high=read(id);
     const ld=localized(id,position,low,['lowBeam'],'low'),hd=localized(id,position,high,['highBeam'],'high');
     if(masks.lowBeam.pixels){check(ld.length>0&&hd.length>0,'beam empty '+id);// Compare contribution over black (premultiplied RGB), not unassociated RGB of translucent edge pixels. Allow at most two 8-bit rounding codes per component; total contribution must strictly increase.
      let lowEnergy=0,highEnergy=0,maxLoss=0;for(const p of new Set([...ld,...hd])){const k=p*4;for(let j=0;j<3;j++){const l=low[k+j]*low[k+3]/255,h=high[k+j]*high[k+3]/255;lowEnergy+=l;highEnergy+=h;maxLoss=Math.max(maxLoss,l-h);}}check(maxLoss<=2.01,'high premultiplied regression '+id+' '+maxLoss);check(highEnergy>lowEnergy,'high not brighter '+id);}
     set('auto');const auto0=read(id,{atmosphere:{headlights:false,headlightStrength:0}}),autoHalf=read(id,{atmosphere:{headlights:true,headlightStrength:.5}}),auto1=read(id,{atmosphere:{headlights:true,headlightStrength:1}});check(eq(auto0,off),'AUTO zero '+id);check(eq(auto1,low),'AUTO full '+id);localized(id,auto0,autoHalf,['rearRed','lowBeam'],'AUTO intermediate');if(!eq(auto0,auto1))check(!eq(auto0,autoHalf)&&!eq(autoHalf,auto1),'AUTO intermediate strength '+id);set('off','off');const mirrorOff=read(id,{mirror:true});set('off','left');const left=read(id),mirror=read(id,{mirror:true});const ldiff=localized(id,off,left,['turnLeft'],'left');if(masks.turnLeft.pixels)check(ldiff.length>0,'left emission empty '+id);const mirrorDiff=localized(id,mirrorOff,mirror,['turnRight'],'mirror left');set('off','right');const right=read(id);const rdiff=localized(id,off,right,['turnRight'],'right');check(eq(mirrorDiff,rdiff)&&mirrorDiff.every(p=>[0,1,2,3].every(c=>mirror[p*4+c]===right[p*4+c])),'physical mirror mismatch '+id);if(masks.turnRight.pixels)check(rdiff.length>0,'right emission empty '+id);
     set('off','hazard');const hazard=read(id);localized(id,off,hazard,['turnLeft','turnRight'],'hazard');r.stepLighting(.25);r.stepLighting(.25);check(eq(off,read(id)),'hazard off phase '+id);
     set('off','off');const brake=read(id,{brake:true});localized(id,off,brake,['rearRed'],'independent brake');set('off','hazard');localized(id,brake,read(id,{brake:true}),['turnLeft','turnRight'],'brake + hazard');
     set('high','hazard',false);check(eq(off,read(id,{brake:true})),'disabled '+id);
     const top=50+i*280;g.fillStyle='#fff';g.fillText(id+' | low changed '+ld.length+' | high changed '+hd.length,12,top+14);
     set('low','left',true);const lowLeft=read(id);set('high','hazard');const highHazard=read(id);paint(off,0,top+20);paint(lowLeft,600,top+20);paint(highHazard,1200,top+20);rows.push({model,id,low:ld.length,high:hd.length,left:ldiff.length,right:rdiff.length});
    }
    const cfg=r.getConfig();check(r.layoutCacheStats().entries===r.ids.length,'all calibrated layouts cached');const editOptions={rotation:.6,kmh:66};const before=read('rear-00',editOptions),beforeStats=r.layoutCacheStats();let rejected=false;try{r.installConfig({...cfg,bodyDy:-21});}catch(e){rejected=true;}check(rejected,'invalid body offset accepted');check(JSON.stringify(r.getConfig())===JSON.stringify(cfg),'invalid edit changed passport');check(JSON.stringify(r.layoutCacheStats())===JSON.stringify(beforeStats),'invalid edit changed cache');check(eq(before,read('rear-00',editOptions)),'invalid edit changed pixels');
    // Both published bodies are at bodyDy 7/8. Raise, rather than lower, by one
    // pixel so the fixture respects the existing clearance constraint.
    const edited=r.validateConfig({...cfg,bodyDy:cfg.bodyDy-1});r.installConfig(edited);check(r.layoutCacheStats().entries===0,'layout invalidation after passport edit');const changed=read('rear-00',{...editOptions,cacheLayout:false});check(!eq(before,changed),'valid edit must change raster');check(eq(changed,read('rear-00',editOptions)),'edited layout parity');r.installConfig(cfg);check(r.layoutCacheStats().entries===0,'layout invalidation after restore');check(eq(before,read('rear-00',editOptions)),'restored layout parity');sheets.push({model,png:sheet.toDataURL('image/png').split(',')[1]});
   }finally{r.dispose();check(r.layoutCacheStats().entries===0,'layout disposal');}
  }
  return {rows,sheets};
 });
 for(const s of result.sheets)fs.writeFileSync(path.join(out,s.model+'.png'),Buffer.from(s.png,'base64'));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(result.rows,null,2));assert.equal(result.rows.length,10);
 // Check actual user-facing controls, not just the runtime API.
 await page.click('[data-tab="r13"]');await page.waitForFunction(()=>document.getElementById('r13Status').textContent.startsWith('Автомобиль готов'),{},{timeout:60000});await page.locator('summary').filter({hasText:'Оптика · Unified Lighting'}).click();assert.equal(await page.locator('#r13LightEmission').count(),0);await page.selectOption('#r13LightMode','high');await page.waitForFunction(()=>document.getElementById('r13LightTelemetry').textContent.includes('дальний: вкл')&&document.getElementById('r13LightTelemetry').textContent.includes('маски: стандарт'));
 console.log('Independent emission: 10 views, mandatory standard, local masks, beam intensity, physical mirror, blink, brake and Lab controls OK');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
