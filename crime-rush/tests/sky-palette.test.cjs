const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const A=require('../engine/atmosphere/manager.js');let mixes=0;
const scope={CrimeRushAtmosphere:{mix(...args){mixes++;return A.mix(...args);}}};scope.window=scope;
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../engine/atmosphere/sky.js'),'utf8'),scope);
const S=scope.CrimeRushSky,p={sky:['#103052','#aaccee'],ground:'#506030'};
function render(cached,H=432,hy=183,state=p,W=864){const calls=[];const c={fillStyle:'',fillRect(...args){calls.push([this.fillStyle,...args]);}};S.draw(c,W,H,hy,state,cached);return calls;}
const expected=render(false),count=mixes;assert.ok(count>100);
assert.deepEqual(render(true),expected);assert.equal(mixes,2*count);
assert.deepEqual(render(true),expected);assert.equal(mixes,2*count);
for(const [H,hy,state,W] of [[183,183,p,864],[432,182.5,p,758],[432,183,{...p,ground:'#123456'},864],[500,180,{...p,sky:['#000000','#ffffff']},1000]])assert.deepEqual(render(true,H,hy,state,W),render(false,H,hy,state,W));
for(let i=0;i<40;i++)render(true,432,183,{...p,ground:'#0000'+i.toString(16).padStart(2,'0')});
assert.ok(S.paletteStats().entries<=24);assert.deepEqual(render(true),expected);
console.log('Sky palette: identical fill commands, cache hit avoids all color mixing, resize/color invalidation and LRU bound OK');