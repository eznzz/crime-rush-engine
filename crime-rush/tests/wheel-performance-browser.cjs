const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']}),results=[];try{
 const page=await browser.newPage({viewport:{width:1280,height:900},deviceScaleFactor:1}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
 await page.goto((process.env.BASE_URL||'http://127.0.0.1:8000')+'/crime-rush/scene-lab/');await page.waitForFunction(()=>document.getElementById('status').textContent==='Сцена готова');
 const rows=await page.evaluate(async()=>{
 const W=CrimeRushWheelRuntime,P=CrimeRushVehicleRegistry.vehicleStandard.wheelProjection,lib=new URL('../../crime-rush-library/',location.href),models=[],rows=[];
 for(const id of ['classic']){const runtime=await CrimeRushVehicleRuntime.open(lib,id);try{models.push(runtime.getConfig());}finally{runtime.dispose();}}
 const views=['rear-00','rear-turn-01','side-90','front-turn-01','front-00'],layouts=models.map(m=>views.map(id=>({id,wheels:W.geometry(m.wheels,m.views[id],P)})));
 const surface=document.createElement('canvas');surface.width=1280;surface.height=900;const g=surface.getContext('2d');
 const percentile=(v,p)=>v[Math.min(v.length-1,Math.ceil(v.length*p)-1)];
 // Identical seeded workload per case. CPU Canvas submission, not presented game FPS.
 for(const count of [4,12,24])for(const adaptive of [false,true])for(const warm of [false,true]){
  const renderer=W.createRenderer(P,{shared:false}),start=performance.now();let warmReport=[];
  if(warm){for(const m of models)warmReport.push(await renderer.warmup(m,{traffic:true,yieldTask:async()=>{}}));const exact={attempted:0,generated:0,reused:0,skipped:0};for(let i=0;i<count;i++){const view=layouts[i%models.length][i%5],scale=[.16,.32,.64,1][i%4],phase=(i*.31)%(Math.PI*2);for(const w of view.wheels){const status=renderer.warmVariant(w,view.id,phase,80,adaptive?scale:null);if(status!=='not-needed'){exact.attempted++;exact[status]++;}}}warmReport.push(exact);}
  const warmupMs=performance.now()-start,before=renderer.stats(),times=[];let wheels=0;
  for(let f=0;f<60;f++){
   const mark=performance.now();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1280,900);
   for(let i=0;i<count;i++){const model=i%models.length,view=layouts[model][i%5],scale=[.16,.32,.64,1][i%4],phase=(f*.15+i*.31)%(Math.PI*2);g.setTransform(scale,0,0,scale,(i%6)*210,Math.floor(i/6)*210);for(const w of view.wheels){renderer.draw(g,w,view.id,phase,80,adaptive?scale:null);wheels++;}}
   times.push(performance.now()-mark);
   if(f%10===9)await new Promise(resolve=>setTimeout(resolve,0));
  }
  const after=renderer.stats(),hits=after.hits-before.hits,misses=after.misses-before.misses,total=times.reduce((a,b)=>a+b,0),sorted=times.slice().sort((a,b)=>a-b);
  rows.push({vehicles:count,adaptive,warm,frames:times.length,wheels,warmupMs,warmReport,firstFrameMs:times[0],meanMs:total/times.length,p50Ms:percentile(sorted,.5),p95Ms:percentile(sorted,.95),p99Ms:percentile(sorted,.99),hits,misses,hitRate:hits+misses?hits/(hits+misses):0,rasterBytes:after.bytes,rasterEntries:after.entries,treadEntries:after.tread.entries});
  renderer.clear();
 }
 return rows;
 });
 for(const row of rows){assert.equal(row.frames,60);assert.ok(row.wheels>0);if(row.warm){assert.ok(row.warmReport.slice(0,1).every(x=>x.attempted>0),'production traffic warmup must attempt actual textures');assert.ok(row.warmReport.some(x=>x.generated>0),'warm scenario must generate textures');}for(const k of ['warmupMs','firstFrameMs','meanMs','p50Ms','p95Ms','p99Ms','hitRate','rasterBytes','rasterEntries','treadEntries'])assert.ok(Number.isFinite(row[k])&&row[k]>=0,k);assert.ok(row.hitRate<=1&&row.rasterBytes<=16*1024*1024&&row.rasterEntries<=256&&row.treadEntries<=128);assert.ok(row.p50Ms<=row.p95Ms&&row.p95Ms<=row.p99Ms);results.push(row);console.log('WHEEL_PERF '+JSON.stringify(row));}
 assert.equal(results.length,12);assert.deepEqual(errors,[]);
 }finally{await page.close();}
}finally{fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync('artifacts/wheel-performance.json',JSON.stringify({browser:'chromium',version:browser.version(),scope:'wheel-only CPU Canvas submission; raster cold/warm (production warmup plus bounded exact first-frame variants); angular cache shared across cases; not full-scene FPS or GPU timing',framesPerCase:60,results},null,2)+'\n');await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
