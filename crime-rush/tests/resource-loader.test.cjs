const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../assets/sprites/library.js'),'utf8');
async function main(){
 const requests=[],outcomes=new Map();
 class Image {
  set src(url){requests.push(url);queueMicrotask(()=>{const result=outcomes.get(url);this.naturalWidth=result==='ok'?32:0;if(result==='error')this.onerror();else this.onload();});}
 }
 const ctx={window:{SPRITE_CATALOG:{},CrimeRushSpriteRegistry:{}},location:{search:''},document:{currentScript:{src:'https://example.test/crime-rush/assets/sprites/library.js'}},URL,URLSearchParams,Image};
 vm.runInNewContext(source,ctx);
 const loader=ctx.window.SpriteLibrary,images={};
 for(const name of ['staticSetup','driveSetup','driveSelect','driveInitialize','loadRareTraffic','prefetchDrive','driveFrame','friendModels','readyFriendModels','vehicleLabel'])assert.equal(loader[name],undefined,name);
 const controls={};class Option {constructor(label,value){this.label=label;this.value=value;}}
 ctx.Option=Option;ctx.document.getElementById=id=>{assert.ok(['manChoice','pose'].includes(id),id);return controls[id]??={value:'',options:[],replaceChildren(){this.options=[];this.value='';},add(o){this.options.push(o);if(!this.value)this.value=o.value;},addEventListener(){}};};
 ctx.window.SPRITE_CATALOG.characters={alex:{man:'alex.webp','man-side':'alex-side.webp'}};ctx.window.SPRITE_CATALOG.vehicles={legacy:{side:'legacy.webp'}};ctx.window.CrimeRushSpriteRegistry.defaultCharacter='alex';ctx.window.CrimeRushSpriteRegistry.characters={alex:{label:'Alex'}};
 const characterAssets={},characterLibrary={characters:{},vehicles:{}};loader.setupCharacters(characterAssets,characterLibrary);
 assert.deepEqual(Object.keys(characterAssets).sort(),['character:alex:man','character:alex:man-side']);assert.deepEqual(Object.keys(characterLibrary.vehicles),[]);assert.equal(controls.manChoice.value,'alex');
 outcomes.set('bad','error');outcomes.set('empty','empty');outcomes.set('good','ok');
 const assets={sprite:['bad','empty','good']};
 await Promise.all([loader.loadAssets(assets,images),loader.loadAssets(assets,images,['sprite','sprite'])]);
 assert.deepEqual(requests,['bad','empty','good']);
 assert.equal(images.sprite.naturalWidth,32);
 await loader.loadAssets(assets,images);
 assert.equal(requests.length,3,'loaded resource must be reused');
 outcomes.set('retry','error');
 await assert.rejects(loader.loadAssets({retry:['retry']},images),/retry/);
 assert.equal(Object.hasOwn(images,'retry'),false);
 outcomes.set('retry','ok');
 await loader.loadAssets({retry:['retry']},images);
 assert.equal(images.retry.naturalWidth,32);
 await assert.rejects(loader.loadAssets({},images,['constructor']),/constructor/);
 await assert.rejects(loader.loadAssets({invalid:'good'},images),/invalid/);
 console.log('Resource loader: deduplication, fallback, retry and own-key contracts OK');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
