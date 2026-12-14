const {readActivePassport}=require('./vehicle-resources.cjs');
const assert=require('node:assert/strict'),R=require('../engine/vehicles/renderer.js'),cfg={models:['classic','yaichnitsa'].map(id=>readActivePassport(id))};
assert.deepEqual(R.angles,[0,3]);assert.equal(R.ids.length,5);for(const m of cfg.models){assert.deepEqual(Object.keys(m.views),R.ids);for(const id of R.ids){R.validateView(m.views[id]);const l=R.layout(m,id);assert.ok(l.wheels.every(w=>Math.abs(w.y+w.r-w.ground)<1e-9&&w.ground<=240&&w.tread<=32&&w.rx<=w.r));}for(let i=0;i<R.angles.length;i++){const a=R.angles[i],p=R.select(a,m.rearNose),n=R.select(-a,m.rearNose);assert.equal(p.index,i);assert.equal(n.nativeId,p.nativeId);assert.equal(p.shear,0);assert.equal(p.mirror,i>0&&m.rearNose==='left');assert.equal(n.mirror,i>0&&m.rearNose==='right');}}
assert.equal(R.select(99).keyAngle,3);assert.equal(R.select(1.6,'right',0).index,0);assert.equal(R.select(2,'right',0).index,1);
const w=R.layout(cfg.models[0],'rear-turn-01').wheels,a=R.projectContacts(w,false,100,200,199),b=R.projectContacts(w,true,100,200,199);for(let i=0;i<a.length;i++){assert.ok(Math.abs(a[i].x+b[i].x-200)<1e-9);assert.equal(a[i].y,b[i].y);assert.ok(a[i].y<=200);}assert.equal(R.footprintFor([176,41,425,215],199),249);assert.throws(()=>R.validateView({wheels:[],brakes:[]}));console.log('R13 angles, model-specific orientation, ground, stable footprint and calibration validation OK');

for(const m of cfg.models){for(const id of R.ids){const v=R.layout(m,id);assert.ok(v.wheels.some(w=>w.ground===240));for(const w of v.wheels.filter(w=>w.depth<0))assert.ok(w.ground<240,'far axle must not use near ground');}if(m.id==='classic')assert.equal(m.bodyDy,0);else assert.ok(m.bodyDy>0);}

for(const m of cfg.models){for(const id of R.ids){const v=R.layout(m,id);for(const w of v.wheels){const axis=w.id[0]==='F'?m.wheels.front:m.wheels.rear;assert.equal(w.config.tireWidthMm,axis.tireWidthMm);assert.equal(w.config.outwardOffsetMm,m.views[id].outwardOffsetMm??axis.outwardOffsetMm);assert.equal(w.config.rimColor,m.wheels.rimColor);assert.ok(Math.abs(w.tread-axis.tireWidthMm*(349/2424)*(w.referenceRadius/47.5)*(w.treadFactor??Math.sqrt(1-w.face*w.face)))<1e-9);assert.ok(Math.abs(w.r-w.referenceRadius*axis.tireOuterDiameterMm/660)<1e-9);}}}console.log('Individual model wheel settings and R11 projection formulas');

for(const m of cfg.models){R.validateConfig(m);for(const id of R.ids){const g=R.layout(m,id);for(const w of g.wheels){const outer=w.x+w.dir*w.tread/2;assert.ok(outer-w.rx>=0&&outer+w.rx<=600);assert.ok(w.y-w.r>=0&&w.ground<=240);}for(const b of g.brakes)assert.ok(b[0]+b[2]<=600&&b[1]+b[3]<=256);}}

for(const m of cfg.models){const c=JSON.parse(JSON.stringify(m));c.suspension={referenceDiameterMm:550,loweringMm:0};assert.ok(Math.abs(R.layout(c,'side-90').bodyDy-(m.bodyDy+(550-(m.wheels.front.tireOuterDiameterMm+m.wheels.rear.tireOuterDiameterMm)/2)/2*349/2424))<1e-9);c.suspension.loweringMm=R.maxLowering(c);R.validateConfig(c);assert.ok(R.layout(c,'side-90').bodyDy+219<=240);c.suspension.loweringMm++;assert.throws(()=>R.validateConfig(c));}

const approved={config:cfg.models[0]};assert.equal(approved.config.suspension.loweringMm,0);assert.equal(approved.config.wheels.front.tireOuterDiameterMm,530);assert.equal(approved.config.wheels.rear.tireOuterDiameterMm,530);assert.equal(R.maxLowering(approved.config),135);

const r5={config:cfg.models[1]};assert.equal(r5.config.suspension.loweringMm,55);assert.equal(r5.config.wheels.design,'W02');assert.equal(r5.config.wheels.front.tireOuterDiameterMm,509);assert.equal(r5.config.wheels.rear.tireOuterDiameterMm,494);

for(const m of cfg.models)assert.ok(m.views['rear-turn-01'].wheels.some(w=>w.id.startsWith('F')&&w.depth<0),'turn 1 front wheel '+m.id);

// A synthetic body with a wheel cutout must gain opaque backing only inside the silhouette.
{const W=require('../engine/vehicles/wheel-runtime.js'),P=require('../../crime-rush-library/vehicles/standards/t1.json').wheelProjection,b=new Uint8ClampedArray(600*256*4);for(let x=60;x<=220;x++)for(let y=100;y<=(Math.abs(x-140)<32?180:219);y++)b[(y*600+x)*4+3]=255;const a=W.archPixels(b,600,256,{wheels:[{x:140,ground:240,referenceRadius:47.5,face:1}]},P);assert.equal(a[(198*600+140)*4+3],255);assert.equal(a[(225*600+140)*4+3],0);assert.equal(a[(198*600+20)*4+3],0);assert.equal(a[(150*600+140)*4+3],0);}

assert.match(R.registration('vehicle-1'),/^[A-Z0-9]{6}$/);assert.equal(R.registration('vehicle-1'),R.registration('vehicle-1'));assert.notEqual(R.registration('vehicle-1'),R.registration('vehicle-2'));

// Yaichnitsa cavity backing must not paint body pixels or extend below the local sill.
{const W=require('../engine/vehicles/wheel-runtime.js'),P=require('../../crime-rush-library/vehicles/standards/t1.json').wheelProjection,b=new Uint8ClampedArray(600*256*4);for(let x=60;x<=220;x++)for(let y=100;y<=(Math.abs(x-140)<32?180:219);y++)b[(y*600+x)*4+3]=255;const a=W.silhouetteArchPixels(b,600,256,{wheels:[{x:140,ground:240,referenceRadius:47.5,face:1}]},P);assert.equal(a[(198*600+140)*4+3],255);assert.equal(a[(225*600+140)*4+3],0);assert.equal(a[(198*600+20)*4+3],0);for(let i=3;i<a.length;i+=4)if(a[i])assert.equal(b[i],0);}

// Manual contours are model-specific and must never paint nontransparent artwork.
{const W=require('../engine/vehicles/wheel-runtime.js'),a=cfg.models[1],classic=cfg.models[0];for(const id of R.ids){assert.deepEqual(classic.views[id].manualArchMask,[]);const polygons=a.views[id].manualArchMask;W.validateArchMask(polygons);assert.equal(polygons.length>0,!['front-00','rear-00'].includes(id));const body=new Uint8ClampedArray(600*256*4);for(let k=3;k<body.length;k+=8)body[k]=128;const mask=W.manualArchPixels(body,600,256,polygons);let count=0;for(let k=3;k<mask.length;k+=4)if(mask[k]){count++;assert.equal(body[k],0);const x=((k-3)/4)%600,y=Math.floor((k-3)/4/600);assert.ok(polygons.some(p=>x>=Math.min(...p.map(q=>q[0]))&&x<=Math.max(...p.map(q=>q[0]))&&y>=Math.min(...p.map(q=>q[1]))&&y<=Math.max(...p.map(q=>q[1]))));}assert.equal(count>0,polygons.length>0);}assert.throws(()=>W.validateArchMask([[[0,0],[600,0],[1,1]]]));assert.throws(()=>W.validateArchMask([[[0,0],[1,1]]]));}

// Transfer uses the accepted mask rather than recomputing the target silhouette.
{const W=require('../engine/vehicles/wheel-runtime.js'),ref=new Uint8ClampedArray(600*256*4),body=ref.slice(),classic=cfg.models[0].views['side-90'].wheels,target=cfg.models[1].views['side-90'].wheels;const pixel=(x,y)=>(y*600+x)*4;const expected=[];for(const w of target){const origin=classic.find(v=>v.id===w.id);assert.ok(origin);const sx=Math.round(origin.x),sy=180,tx=sx+Math.round(w.x-origin.x),ty=sy+Math.round(w.ground-origin.ground);ref.set([35,39,43,255],pixel(sx,sy));ref.set([35,39,43,255],pixel(sx+1,sy));body[pixel(tx+1,ty)+3]=255;expected.push({tx,ty});}const mask=W.transferSideArchPixels(ref,body,600,256,classic,target);for(const {tx,ty} of expected){assert.deepEqual([...mask.subarray(pixel(tx,ty),pixel(tx,ty)+4)],[35,39,43,255]);assert.equal(mask[pixel(tx+1,ty)+3],0);}assert.equal(mask.filter((_,i)=>i%4===3&&mask[i]).length,2);}
// Dust: isolated emitters, no stationary emission, bounded particle pool, fading after asphalt.
{const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),ctx={window:{},document:{createElement:()=>({getContext:()=>({fillRect(){}})})},Math};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../engine/renderer/exhaust.js'),'utf8'),ctx);const fx=ctx.window.DriveExhaust;fx.updateDust(.1,0,[{id:'rear1',x:200,y:300}],100,0);assert.equal(fx.dustSnapshot().length,0);fx.updateDust(.1,65,[{id:'rear1',x:200,y:300}],100,0);assert.ok(fx.dustSnapshot().length>=3);assert.ok(fx.dustSnapshot().every(p=>Math.abs(p.x-200)<3&&p.y===300&&p.vx<0&&p.vy>0&&Math.abs(Math.atan2(-p.vx,p.vy)*180/Math.PI-40)<1e-8));for(let i=0;i<100;i++)fx.updateDust(.1,100,[{id:'rear1',x:200,y:300},{id:'front1',x:210,y:280}],100,0);assert.ok(fx.dustSnapshot().length<=120);assert.ok(fx.dustSnapshot().some(p=>typeof p.dirt==='boolean'));for(let i=0;i<12;i++)fx.updateDust(.1,100,[],100,0);assert.equal(fx.dustSnapshot().length,0);}

// Solid side arch backing must seal transparent AND translucent edge pixels,
// retain one uniform color throughout every vertical span, and stay above the sill.
{const W=require('../engine/vehicles/wheel-runtime.js'),width=600,height=256,body=new Uint8ClampedArray(width*height*4),k=(x,y)=>(y*width+x)*4;
 const opening={left:76,right:175,top:150,sill:209};
 for(let x=65;x<=185;x++){const roof=Math.abs(x-125)<=40?165+Math.round(30*Math.pow(Math.abs(x-125)/40,2)):211;for(let y=100;y<=roof;y++)body[k(x,y)+3]=255;if(roof<209)body[k(x,roof+1)+3]=96;}
 const before=body.slice(),mask=W.solidSideArchPixels(body,width,height,[opening]);assert.deepEqual(body,before);
 for(let x=85;x<=165;x++){const roof=165+Math.round(30*Math.pow(Math.abs(x-125)/40,2));for(let y=roof-2;y<=209;y++)assert.deepEqual([...mask.subarray(k(x,y),k(x,y)+4)],[35,39,43,255]);}
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(mask[k(x,y)+3])assert.ok(x>=76&&x<=175&&y>=150&&y<=209);
 assert.equal(mask[k(125,210)+3],0);assert.equal(mask[k(75,200)+3],0);assert.equal(mask[k(176,200)+3],0);
 const closed=body.slice();for(let x=opening.left;x<=opening.right;x++)closed[k(x,opening.sill)+3]=255;assert.equal(W.solidSideArchPixels(closed,width,height,[opening]).some(Boolean),false);
 assert.throws(()=>W.solidSideArchPixels(body,width,height,[{...opening,right:600}]));}

// Rasterized road vibration must remain visible, not round to zero on asphalt.
{const samples=Array.from({length:120},(_,i)=>i*Math.PI/60),asphalt=samples.map(p=>R.roadVibrationOffset(65,0,p)),shoulder=samples.map(p=>R.roadVibrationOffset(65,1,p));assert.ok(asphalt.includes(1)&&asphalt.includes(0));assert.equal(Math.min(...asphalt),-1);assert.equal(Math.max(...asphalt),1);assert.ok(asphalt.filter(v=>v!==0).length>samples.length/3);for(let i=0;i<samples.length;i++)assert.equal(asphalt[i]+asphalt[(i+60)%120],0);assert.ok(Math.max(...shoulder)>=3&&Math.min(...shoulder)<=-3);assert.ok(samples.every(p=>R.roadVibrationOffset(0,1,p)===0));}

for(const m of cfg.models)for(let a=-15;a<=15;a+=.25){const f=R.select(a,m.rearNose,5,1);assert.ok(['rear-00','rear-turn-01'].includes(f.nativeId));assert.ok(f.index<=1);}

// Uniform 2:1 plate geometry, including narrow and wide calibration rectangles.
for(const [w,h] of [[53,21],[48,20],[94,23],[30,40],[52,26],[18,26],[1,1]]){const p=R.fitPlate(w,h);assert.equal(p.w/p.h,2);assert.ok(p.w<=w&&p.h<=h);assert.ok(Math.abs(p.w-w)<1e-9||Math.abs(p.h-h)<1e-9);}

// Ground anchoring is a whole-assembly translation, not a passport mutation.
for(const grounds of [[240,240],[222,222],[230,213.5,230],[235,228.5,235.6],[205,205]]){const wheels=grounds.map((ground,i)=>({x:100+i*100,ground}));const before=JSON.stringify(wheels);for(const h of [99.5,199,398])for(const mirror of [false,true]){const contacts=R.projectContacts(wheels,mirror,300,500,h);assert.ok(Math.abs(Math.max(...contacts.map(p=>p.y))-500)<1e-9);for(let i=0;i<grounds.length;i++)assert.ok(Math.abs(contacts[i].y-500-(grounds[i]-Math.max(...grounds))*h/199)<1e-9);}assert.equal(JSON.stringify(wheels),before);}
{const W=require('../engine/vehicles/wheel-runtime.js'),body=new Uint8ClampedArray(16*16*4);body[(5*16+5)*4+3]=96;body[(6*16+6)*4+3]=255;const polygons=[[[3,3],[10,3],[10,10],[3,10]]];assert.equal(W.manualArchPixels(body,16,16,polygons)[(5*16+5)*4+3],0);const mask=W.manualArchPixels(body,16,16,polygons,{sealEdges:true});assert.equal(mask[(5*16+5)*4+3],255);assert.equal(mask[(6*16+6)*4+3],0);assert.equal(mask[(2*16+2)*4+3],0);}

// Center the contained 2:1 plate in its own calibrated rectangle, not between lamps.
{const model={views:{'rear-00':{plateRect:[183,137,99,22],brakes:[[126,146,26,12],[309,146,38,12]]},'rear-turn-01':{plateRect:[207,163,34,18],brakes:[]},'front-00':{brakes:[]}}};for(const id of ['rear-00','rear-turn-01']){const a=R.plateRectFor(model,id),p=R.platePlacement(model,id);assert.equal(p.w/p.h,2);assert.equal(p.cx,a.x+a.w/2);assert.equal(p.cy,a.y+a.h/2);assert.equal(p.x+p.w/2,p.cx);assert.equal(p.y+p.h/2,p.cy);assert.ok(p.w<=a.w&&p.h<=a.h);}assert.equal(R.platePlacement(model,'front-00'),null);}

{const W=require('../engine/vehicles/wheel-runtime.js'),p={wheelId:'FL',points:[[3,3],[10,3],[10,10],[3,10]]},body=new Uint8ClampedArray(16*16*4);W.validateArchMask([p],16,16,new Set(['FL']));assert.equal(W.manualArchPixels(body,16,16,[p])[(5*16+5)*4+3],255);assert.throws(()=>W.validateArchMask([p],16,16,new Set(['RR'])));assert.throws(()=>W.validateArchMask([p,p],16,16));assert.throws(()=>W.validateArchMask([{wheelId:'FL',points:[[1,1],[10,10],[1,10],[10,1]]}],16,16));assert.throws(()=>W.validateArchMask([{wheelId:'FL',points:[[1,1],[2,1],[3,2],[3,3],[2,4],[1,3]]}],16,16));}

// Extended wheel calibration bounds must survive full passport validation.
for(const [x,ground] of [[-100,105],[700,340]]){const c=JSON.parse(JSON.stringify(cfg.models[0])),v=c.views[R.ids[0]];Object.assign(v.wheels[0],{x,ground});R.validateView(v);R.validateConfig(c);}
for(const [x,ground] of [[-100.001,105],[700.001,340],[0,104.9],[0,340.1]]){const v=JSON.parse(JSON.stringify(cfg.models[0].views[R.ids[0]]));Object.assign(v.wheels[0],{x,ground});assert.throws(()=>R.validateView(v));}

{const classic=cfg.models.find(m=>m.id==='classic');assert.equal(classic.rearNose,'right');assert.equal(R.select(3,classic.rearNose).mirror,false);assert.equal(R.select(-3,classic.rearNose).mirror,true);assert.equal(classic.wheels.front.tireOuterDiameterMm,530);assert.equal(classic.wheels.rear.tireOuterDiameterMm,530);assert.ok(Object.values(classic.views).every(v=>v.manualArchMask?.length===0));const v=JSON.parse(JSON.stringify(classic.views['rear-turn-01']));v.wheels[0].treadFactor=.25;v.wheels[0].innerFace=true;R.validateView(v);}
