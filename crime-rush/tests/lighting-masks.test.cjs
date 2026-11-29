const assert=require('node:assert/strict'),M=require('../engine/vehicles/lighting-masks.js'),L=require('../engine/vehicles/lighting-runtime.js');
const source=new Uint8ClampedArray([200,30,20,255,210,85,20,200,170,165,150,255,220,170,20,127,20,20,20,255,200,30,20,180]);
const view={rearRed:[[0,0,2,1]],frontPosition:[],lowBeam:[[2,0,3,1]],highBeam:[[2,0,3,1]],turnLeft:[[0,0,2,1]],turnRight:[[5,0,1,1]],reverse:[]};
const a=M.build(source,6,1,view),m=a.masks;
assert.deepEqual(a.rearRGBA,L.redLensPixels(source,6,1,view.rearRed));assert.equal(a.rearRGBA[7],130);assert.deepEqual([...a.independentRearRGBA.slice(4,8)],[0,0,0,0]);assert.equal(a.independentRearRGBA[3],166);assert.notEqual(a.rearRGBA,a.independentRearRGBA);
assert.deepEqual([...m.rearRed.indices],[0]);assert.deepEqual([...m.rearRed.alpha],[166]);
assert.deepEqual([...m.turnLeft.indices],[1]);assert.deepEqual([...m.turnLeft.alpha],[200]);
assert.deepEqual([...m.lowBeam.indices],[2]);assert.deepEqual(m.lowBeam,m.highBeam);assert.notEqual(m.lowBeam.indices,m.highBeam.indices);assert.notEqual(m.lowBeam.alpha,m.highBeam.alpha);
assert.deepEqual(m.lowBeam.bounds,[2,0,1,1]);assert.deepEqual(m.lowBeam.regions,[1]);
for(const k of ['frontPosition','turnRight','reverse']){assert.equal(m[k].pixels,0);assert.equal(m[k].bounds,null);}
const copy=M.copyMasks(m);copy.lowBeam.alpha[0]=0;copy.lowBeam.bounds[0]=0;assert.equal(m.lowBeam.alpha[0],255);assert.equal(m.lowBeam.bounds[0],2);
assert.deepEqual(M.build(source,6,1,view),a);assert.throws(()=>M.build(source,5,1,view));assert.throws(()=>M.build(source,6,1,{...view,reverse:[[6,0,1,1]]}));assert.throws(()=>M.build(source,6,1,{...view,unknown:[]}));
const duplicate=M.build(source,6,1,{...view,lowBeam:[[2,0,1,1],[2,0,1,1]]}).masks.lowBeam;assert.equal(duplicate.pixels,1);assert.deepEqual(duplicate.regions,[1,1]);
console.log('Independent lighting masks: legacy RGBA, alpha, bounds, disjoint selectors, independent buffers and deterministic snapshots OK');
