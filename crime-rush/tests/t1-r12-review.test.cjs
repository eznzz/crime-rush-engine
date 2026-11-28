const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const lib=path.join(__dirname,'../../crime-rush-library/vehicles'),dir=path.join(lib,'t1-sg-1.7'),ref=require(path.join(dir,'reference.json')),old=require(path.join(lib,'t1/t1-master-white/t1-master-white.json')),R=require('../engine/vehicles/t1-r12/review.js'),C=require('../engine/vehicles/t1-r11/calibration.js');
const {config,api}=R.create(ref,old);
assert.equal(api.views.length,12);assert.equal(new Set(api.views).size,12);assert.deepEqual(ref.generationArchive.files,ref.views.map(v=>v.file).sort());assert.equal(ref.roadOrder.length,8);assert.equal(ref.status,'artwork-approved-runtime-disabled');
for(const v of ref.views){const b=fs.readFileSync(path.join(dir,ref.bodyDirectory,v.file));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,16),'WEBPVP8L');const bits=b.readUInt32LE(21);assert.equal((bits&0x3fff)+1,600);assert.equal(((bits>>>14)&0x3fff)+1,256);
 if(v.legacyId){const orig=fs.readFileSync(path.join(lib,'t1/t1-master-white/sprites/t1-master-white-'+v.legacyId+'.webp'));assert.ok(b.equals(orig),v.id);assert.deepEqual(api.layout(config,v.id),C.layout(config.base,v.legacyId));}
 else {assert.equal(crypto.createHash('sha256').update(b).digest('hex'),v.sha256);assert.ok(Math.abs(348*Math.sin(v.targetYaw*Math.PI/180)-v.targetAxleDeltaPx)<.01);const g=api.layout(config,v.id);assert.ok(g.wheels.length>=2);for(const w of g.wheels){assert.ok(Number.isFinite(w.x)&&Number.isFinite(w.y));assert.ok(Math.abs(w.y+w.radius-w.ground)<1e-9);assert.ok(w.rx>=0&&w.rx<=w.radius);}assert.equal(api.smokeAnchor(config,v.id),null);}
}
assert.equal(api.layout(config,'rear-turn-01').wheels.some(w=>w.id==='FL'),false);console.log('R12 review: 12 bodies, naming, original bytes, candidate hashes and wheel seeds OK');

// Geometry diagnostics, signed ordinal controls and review passport round trip.
{const t=R.rearStep(ref,-3);assert.deepEqual(t,{id:'rear-turn-03',mirror:true,step:-3});assert.equal(R.rearStep(ref,99).id,'rear-turn-07');assert.equal(R.rearStep(ref,0).mirror,false);
const pixels=new Uint8Array(4*4*4);pixels[(1*4+2)*4+3]=255;pixels[(2*4+3)*4+3]=128;assert.deepEqual(R.alphaBounds(pixels,4,4),{left:2,top:1,right:4,bottom:3,width:2,height:2});assert.throws(()=>R.alphaBounds(new Uint8Array(64),4,4));
const c=JSON.parse(JSON.stringify(config));api.validate(c);const v=c.newViews['rear-turn-02'].wheels;const d=api.diagnostics(c,'rear-turn-02',{width:286,height:174,bottom:190},{width:276,height:174});assert.equal(d.axleDeltaPx,44);assert.ok(Math.abs(d.axleErrorPx+16.43)<.01);v[0].x=NaN;assert.throws(()=>api.validate(c));
const bad=JSON.parse(JSON.stringify(config));bad.base.views['rear-05'].wheels[0].x++;assert.throws(()=>api.validate(bad));console.log('R12 review diagnostics and protected passport OK');}
