const assert=require('node:assert/strict'),R=require('../engine/vehicles/t1-r13/drive-preview.js'),cfg={models:['t1-master-white','t1-yaichnitsa'].map(id=>require('../../crime-rush-library/vehicles/t1/'+id+'/vehicle.json'))};
assert.deepEqual(R.angles,[0,3,6,9,11,15]);assert.equal(R.ids.length,10);for(const m of cfg.models){assert.deepEqual(Object.keys(m.views),R.ids);for(const id of R.ids){R.validateView(m.views[id]);const l=R.layout(m,id);assert.ok(l.wheels.every(w=>Math.abs(w.y+w.r-w.ground)<1e-9&&w.ground<=240&&w.tread<=32&&w.rx<=w.r));}for(let i=0;i<R.angles.length;i++){const a=R.angles[i],p=R.select(a,m.rearNose),n=R.select(-a,m.rearNose);assert.equal(p.index,i);assert.equal(n.nativeId,p.nativeId);assert.equal(p.shear,0);assert.equal(p.mirror,i>0&&m.rearNose==='left');assert.equal(n.mirror,i>0&&m.rearNose==='right');}}
assert.equal(R.select(99).keyAngle,15);assert.equal(R.select(1.6,'right',0).index,0);assert.equal(R.select(2,'right',0).index,1);
const w=R.layout(cfg.models[0],'rear-turn-02').wheels,a=R.projectContacts(w,false,100,200,199),b=R.projectContacts(w,true,100,200,199);for(let i=0;i<a.length;i++){assert.ok(Math.abs(a[i].x+b[i].x-200)<1e-9);assert.equal(a[i].y,b[i].y);assert.ok(a[i].y<=200);}assert.equal(R.footprintFor([176,41,425,215],199),249);assert.throws(()=>R.validateView({wheels:[],brakes:[]}));console.log('R13 angles, model-specific orientation, ground, stable footprint and calibration validation OK');

for(const m of cfg.models){for(const id of R.ids){const v=R.layout(m,id);assert.ok(v.wheels.some(w=>w.ground===240));for(const w of v.wheels.filter(w=>w.depth<0))assert.ok(w.ground<240,'far axle must not use near ground');}assert.ok(m.bodyDy>0);}

for(const m of cfg.models){for(const id of R.ids){const v=R.layout(m,id);for(const w of v.wheels){const axis=w.id[0]==='F'?m.wheels.front:m.wheels.rear;assert.equal(w.config.tireWidthMm,axis.tireWidthMm);assert.equal(w.config.outwardOffsetMm,m.views[id].outwardOffsetMm??axis.outwardOffsetMm);assert.equal(w.config.rimColor,m.wheels.rimColor);assert.ok(Math.abs(w.tread-axis.tireWidthMm*(349/2424)*(w.referenceRadius/47.5)*Math.sqrt(1-w.face*w.face))<1e-9);assert.ok(Math.abs(w.r-w.referenceRadius*axis.tireOuterDiameterMm/660)<1e-9);}}}console.log('Individual model wheel settings and R11 projection formulas');

for(const m of cfg.models){R.validateConfig(m);for(const id of R.ids){const g=R.layout(m,id);for(const w of g.wheels){const outer=w.x+w.dir*w.tread/2;assert.ok(outer-w.rx>=0&&outer+w.rx<=600);assert.ok(w.y-w.r>=0&&w.ground<=240);}for(const b of g.brakes)assert.ok(b[0]+b[2]<=600&&b[1]+b[3]<=256);}}

for(const m of cfg.models){const c=JSON.parse(JSON.stringify(m));c.suspension={referenceDiameterMm:550,loweringMm:0};assert.ok(Math.abs(R.layout(c,'side-90').bodyDy-(m.bodyDy+(550-(m.wheels.front.tireOuterDiameterMm+m.wheels.rear.tireOuterDiameterMm)/2)/2*349/2424))<1e-9);c.suspension.loweringMm=R.maxLowering(c);R.validateConfig(c);assert.ok(R.layout(c,'side-90').bodyDy+219<=240);c.suspension.loweringMm++;assert.throws(()=>R.validateConfig(c));}

const approved={config:cfg.models[0]};assert.equal(approved.config.suspension.loweringMm,65);assert.equal(approved.config.wheels.front.tireOuterDiameterMm,480);assert.equal(approved.config.wheels.rear.tireOuterDiameterMm,495);assert.equal(R.maxLowering(approved.config),65);

const r5={config:cfg.models[1]};assert.equal(r5.config.suspension.loweringMm,55);assert.equal(r5.config.wheels.design,'W02');assert.equal(r5.config.wheels.front.tireOuterDiameterMm,509);assert.equal(r5.config.wheels.rear.tireOuterDiameterMm,494);

for(const m of cfg.models)assert.ok(m.views['rear-turn-01'].wheels.some(w=>w.id.startsWith('F')&&w.depth<0),'turn 1 front wheel '+m.id);

// A synthetic body with a wheel cutout must gain opaque backing only inside the silhouette.
{const W=require('../engine/vehicles/wheel-runtime.js'),P=require('../../crime-rush-library/vehicles/standards/t1.json').wheelProjection,b=new Uint8ClampedArray(600*256*4);for(let x=60;x<=220;x++)for(let y=100;y<=(Math.abs(x-140)<32?180:219);y++)b[(y*600+x)*4+3]=255;const a=W.archPixels(b,600,256,{wheels:[{x:140,ground:240,referenceRadius:47.5,face:1}]},P);assert.equal(a[(198*600+140)*4+3],255);assert.equal(a[(225*600+140)*4+3],0);assert.equal(a[(198*600+20)*4+3],0);assert.equal(a[(150*600+140)*4+3],0);}

assert.match(R.registration('vehicle-1'),/^[A-Z0-9]{6}$/);assert.equal(R.registration('vehicle-1'),R.registration('vehicle-1'));assert.notEqual(R.registration('vehicle-1'),R.registration('vehicle-2'));

// Yaichnitsa cavity backing must not paint body pixels or extend below the local sill.
{const W=require('../engine/vehicles/wheel-runtime.js'),P=require('../../crime-rush-library/vehicles/standards/t1.json').wheelProjection,b=new Uint8ClampedArray(600*256*4);for(let x=60;x<=220;x++)for(let y=100;y<=(Math.abs(x-140)<32?180:219);y++)b[(y*600+x)*4+3]=255;const a=W.silhouetteArchPixels(b,600,256,{wheels:[{x:140,ground:240,referenceRadius:47.5,face:1}]},P);assert.equal(a[(198*600+140)*4+3],255);assert.equal(a[(225*600+140)*4+3],0);assert.equal(a[(198*600+20)*4+3],0);for(let i=3;i<a.length;i+=4)if(a[i])assert.equal(b[i],0);}
