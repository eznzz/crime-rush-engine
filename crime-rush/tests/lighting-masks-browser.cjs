const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']});try{
 const page=await browser.newPage();await page.goto((process.env.BASE_URL||'http://127.0.0.1:8000')+'/crime-rush/vehicle-lab/');
 const out=path.resolve(__dirname,'../../artifacts/lighting-mask-review');fs.mkdirSync(out,{recursive:true});
 const result=await page.evaluate(async()=>{
  const lib=new URL('../../crime-rush-library/',location.href),R=CrimeRushVehicleRenderer, P=CrimeRushVehicleRegistry.vehicleStandard,M=CrimeRushLightingMasks,L=CrimeRushVehicleLighting,Passport=CrimeRushLightingPassport;
  const colors={rearRed:[255,45,30],frontPosition:[130,205,255],lowBeam:[170,235,255],highBeam:[255,255,170],turnLeft:[255,190,25],turnRight:[255,135,25],reverse:[255,255,255]};
  const check=(v,msg)=>{if(!v)throw Error(msg);},canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const rows=[],sheets=[],issues=[];
  for(const model of ['classic','yaichnitsa']){
   const r=R.createInstance(),scope=CrimeRushAssets.shared.scope();
   try{
    await r.prepare(model,location.href,{libraryURL:lib});const config=r.getConfig(),optics=Passport.resolve(config,P).views;
    const sheet=canvas(1200,50+r.ids.length*280),g=sheet.getContext('2d');g.fillStyle='#26303a';g.fillRect(0,0,sheet.width,sheet.height);g.font='14px monospace';g.fillStyle='#fff';g.fillText(model+' | source (left) | candidate masks over source (right)',15,24);
    const revisions={};
    for(const [i,id] of r.ids.entries()){
     const tag=model+' '+id,s=r.lightingMaskSnapshot(id),v=optics[id];check(s,tag+' cache missing');revisions[id]=s.revision;
     const src=canvas(600,256),sc=src.getContext('2d'),im=await scope.image(new URL(config.directory+'/body-'+id+'.webp',lib));sc.drawImage(im,0,0);const pixels=sc.getImageData(0,0,600,256).data,expected=M.build(pixels,600,256,v),red=L.redLensPixels(pixels,600,256,v.rearRed),owners=new Map(),overlay=canvas(600,256),oc=overlay.getContext('2d'),d=oc.createImageData(600,256),counts={};
     for(const key of M.channels){const m=s.masks[key],q=expected.masks[key];check(same([...m.indices],[...q.indices])&&same([...m.alpha],[...q.alpha]),tag+' cache parity '+key);check(m.pixels===m.indices.length&&m.pixels===m.alpha.length,tag+' length '+key);check(m.regions.length===v[key].length,tag+' region count '+key);counts[key]={pixels:m.pixels,bounds:m.bounds,regions:m.regions};
      if(key==='turnLeft'||key==='turnRight'){counts[key].diagnostics=v[key].map(([x,y,w,h])=>{let opaque=0,amberEligible=0,legacyRedOverlap=0,eligibleWithoutLegacy=0;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const k=(j*600+i)*4,[r,g,b,a]=pixels.subarray(k,k+4);if(a<128)continue;opaque++;const amber=r>=75&&g>=32&&r>=g*1.04&&g>=b*1.15&&r>=b*1.35;if(amber){amberEligible++;if(red[k+3])legacyRedOverlap++;else eligibleWithoutLegacy++;}}return {opaque,amberEligible,legacyRedOverlap,eligibleWithoutLegacy};});}
      if(!v[key].length)check(m.pixels===0,tag+' unresolved channel '+key);
      if(v[key].length&&!m.pixels)issues.push(tag+' '+key+' no eligible pixels');
      for(let j=0;j<m.regions.length;j++)if(!m.regions[j])issues.push(tag+' '+key+' region '+j+' empty');
      const seen=new Set();
      for(let j=0;j<m.pixels;j++){const p=m.indices[j],x=p%600,y=Math.floor(p/600),k=p*4;check(p<600*256&&pixels[k+3]>=128&&m.alpha[j]>0&&!seen.has(p),tag+' invalid pixel '+key);seen.add(p);check(v[key].some(([bx,by,bw,bh])=>x>=bx&&x<bx+bw&&y>=by&&y<by+bh),tag+' outside '+key);const previous=owners.get(p);check(!previous||previous==='lowBeam'&&key==='highBeam',tag+' overlapping '+previous+' '+key);owners.set(p,key);if(key==='rearRed')check(m.alpha[j]===red[k+3],tag+' rear alpha');if(key!=='highBeam'||!v.lowBeam.some(([bx,by,bw,bh])=>x>=bx&&x<bx+bw&&y>=by&&y<by+bh)){d.data.set([...colors[key],220],k);}}
      if(key==='rearRed'){const amberPixels=new Set([...s.masks.turnLeft.indices,...s.masks.turnRight.indices]);let historical=0,removed=0;for(let k=3;k<red.length;k+=4)if(red[k]){historical++;const p=(k-3)/4;if(amberPixels.has(p)){removed++;check(expected.independentRearRGBA[k]===0&&!seen.has(p),tag+' amber ownership');}else check(expected.independentRearRGBA[k]===red[k]&&seen.has(p),tag+' red retention');}check(historical-removed===m.pixels,tag+' independent red count');check(red.every((v,i)=>v===expected.rearRGBA[i]),tag+' historical RGBA parity');counts[key].historicalPixels=historical;counts[key].reassignedAmberPixels=removed;}
     }
     if(same(v.lowBeam,v.highBeam))check(same([...s.masks.lowBeam.indices],[...s.masks.highBeam.indices]),tag+' common lens parity');const expectedChannels=Object.keys(P.lighting.emission).filter(k=>s.masks[k].pixels).length,shared=s.masks.lowBeam.pixels>0&&same([...s.masks.lowBeam.indices],[...s.masks.highBeam.indices])&&same([...s.masks.lowBeam.alpha],[...s.masks.highBeam.alpha])&&same(P.lighting.emission.lowBeam.rgb,P.lighting.emission.highBeam.rgb);check(s.emissionChannels===expectedChannels&&s.emissionTextures===expectedChannels-Number(shared),tag+' texture reuse');
     oc.putImageData(d,0,0);const top=50+i*280;g.fillStyle='#fff';g.fillText(id+' | '+M.channels.map(k=>k+':'+counts[k].pixels).join(' '),10,top+14);g.drawImage(src,0,top+20);g.drawImage(src,600,top+20);g.drawImage(overlay,600,top+20);
     rows.push({model,view:id,counts,emissionChannels:s.emissionChannels,emissionTextures:s.emissionTextures});
    }
    if(model==='classic'){
    // Snapshots are copies; body-only changes do not invalidate masks.
    const snap=r.lightingMaskSnapshot('front-00'),first=snap.masks.lowBeam.indices[0];snap.masks.lowBeam.indices[0]=999999;check(r.lightingMaskSnapshot('front-00').masks.lowBeam.indices[0]===first,'snapshot mutation');
    r.installConfig(config);for(const id of r.ids)check(r.lightingMaskSnapshot(id).revision===revisions[id],'unchanged cache '+id);
    const edited=JSON.parse(JSON.stringify(optics['front-00']));edited.lowBeam=[];edited.highBeam=[];r.installConfig(Passport.withView(config,P,'front-00',edited));for(const id of r.ids){const changed=r.lightingMaskSnapshot(id);check((changed.revision!==revisions[id])===(id==='front-00'),'cache invalidation '+id);if(id==='front-00')check(changed.masks.lowBeam.pixels===0,'removed mask still cached');}r.installConfig(config);
    // Future models may have separate low/high lenses: no reuse unless masks match.
    const split=JSON.parse(JSON.stringify(optics['front-00']));split.lowBeam=split.lowBeam.slice(0,1);split.highBeam=split.highBeam.slice(1,2);r.installConfig(Passport.withView(config,P,'front-00',split));const separate=r.lightingMaskSnapshot('front-00');check(separate.masks.lowBeam.pixels>0&&separate.masks.highBeam.pixels>0&&separate.emissionTextures===separate.emissionChannels,model+' distinct lens textures');r.installConfig(config);
    }
    sheets.push({model,png:sheet.toDataURL('image/png').split(',')[1]});
   }finally{r.dispose();scope.dispose();}
  }
  return {rows,sheets,issues};
 });
 for(const s of result.sheets)fs.writeFileSync(path.join(out,s.model+'.png'),Buffer.from(s.png,'base64'));
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({rows:result.rows,issues:result.issues},null,2));
 assert.equal(result.rows.length,10);
 // Every region must contain eligible source pixels; no synthetic fallback.
 assert.deepEqual(result.issues,[],'Every calibrated region must contain eligible pixels');
 console.log('Mask review: 10 views, cache and source parity; unresolved candidate rectangles:',result.issues);
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
