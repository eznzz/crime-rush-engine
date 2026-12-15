/* CRIME RUSH | Universal Side Wheel Library 1.1.0. No image dependencies. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushSideWheels=api;})(globalThis,()=>{
'use strict';
const TAU=Math.PI*2,DESIGNS=Object.freeze({W01:'Classic Steel',W02:'Widened Steel',W03:'Retro Cap',W04:'Five Spoke',W05:'Six Spoke',W06:'Multi Spoke',W07:'BBS RS Mesh',W08:'Retro Slot Mag',W09:'Retro Turbine',W10:'Retro Smoothie'}),TIRES=Object.freeze({T01:'Standard Black',T02:'Thin Whitewall'}),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mod=(v,m)=>((v%m)+m)%m;
const defaults=Object.freeze({design:'W01',tireStyle:'T01',rimColor:'#969B9D',rimDiameterInch:16,tireOuterDiameterMm:660,retroCapScalePct:175});
function normalize(input={}){const o={...defaults,...input};if(!Object.hasOwn(DESIGNS,o.design)||!Object.hasOwn(TIRES,o.tireStyle))throw new RangeError('Unknown wheel design or tire style');if(typeof o.rimColor!=='string'||!/^#[0-9a-f]{6}$/i.test(o.rimColor))throw new RangeError('Invalid rim color');for(const [k,a,b] of [['rimDiameterInch',12,18],['tireOuterDiameterMm',480,700]])if(!Number.isFinite(o[k])||o[k]<a||o[k]>b)throw new RangeError(k);if(!Number.isFinite(o.retroCapScalePct)||o.retroCapScalePct<25||o.retroCapScalePct>200)throw new RangeError('Retro cap size');if(sidewall(o)<55)throw new RangeError('Sidewall below 55 mm (visual test limit)');o.rimColor=o.rimColor.toUpperCase();return {design:o.design,tireStyle:o.tireStyle,rimColor:o.rimColor,rimDiameterInch:o.rimDiameterInch,tireOuterDiameterMm:o.tireOuterDiameterMm,...(o.design==='W03'?{retroCapScalePct:o.retroCapScalePct}:{})};}
function sidewall(o){return (o.tireOuterDiameterMm-o.rimDiameterInch*25.4)/2;}
function advance(phase,kmh,dt,diameterMm){if(![phase,kmh,dt,diameterMm].every(Number.isFinite)||dt<0||diameterMm<=0)throw new RangeError('Invalid rotation input');return mod(phase+kmh/3.6/(diameterMm/2000)*dt,TAU);}
function hex(s){return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16));}
const quant=v=>clamp(Math.round(v/4)*4,0,255),gray=v=>[v,v,v+1],shade=(rgb,f,add=0)=>rgb.map(v=>v*f+add);
function chrome(r,a){return gray(155+48*Math.sin(a+.8)+23*Math.sin(r*19-a*1.8)+18*Math.cos(r*31));}
function sector(a,n){return mod(a*n/TAU+.5,1)-.5;}
function raster(input={},options={}){
 const o=normalize(input),size=options.size??96,phase=options.phase??0,speed=Math.abs(options.speedKmh??0);if(!Number.isInteger(size)||size<16||size>192||!Number.isFinite(phase)||!Number.isFinite(speed))throw new RangeError('Invalid render options');
 const data=new Uint8ClampedArray(size*size*4),R=size/2,rim=o.rimDiameterInch*25.4/o.tireOuterDiameterMm,base=hex(o.rimColor),mode=speed>=30?'fast':speed>=8?'rolling':'detail';
 const phases=options.phases??24;if(![1,8,16,24].includes(phases))throw new RangeError('Invalid wheel phase count');
 const frame=Math.floor(mod(phase,TAU)/TAU*phases)*TAU/phases;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
 const dx=(x+.5-R)/R,dy=(y+.5-R)/R,r=Math.hypot(dx,dy);if(r>=1)continue;const a=Math.atan2(dy,dx),u=a-frame,L=-dy*.45-dx*.22,idx=(y*size+x)*4;let c;
 if(r>rim){const t=(r-rim)/(1-rim);let v=26+13*Math.sin(t*Math.PI)+7*L-10*Math.max(0,(t-.83)/.17);// Shoulder grooves rotate with the rubber, while illumination stays fixed. Avoid 32-fold symmetry, which aliases with 8/16 cached phases.
 if(t>.70&&t<.97){const blocks=o.tireStyle==='T02'?29:35,groove=Math.abs(sector(u+(t-.70)*.08,blocks)),relief=speed>=30?.48:speed>=8?.75:1;if(groove<.22)v-=22*relief;else if(groove<.35)v+=13*relief;}
 // Low-frequency molded sidewall relief stays visible at small projected sizes and tracks the same axle phase.
 if(t>.13&&t<.53){const envelope=Math.sin(Math.PI*(t-.13)/.40),mark=Math.cos(3*u+.35)*.65+Math.cos(5*u-1.1)*.35;v+=(speed>=30?7:15)*envelope*mark;}if(t<.045)v=18;if(t>.96)v=13;if(o.tireStyle==='T02'&&t>.57&&t<.69)v=216+L*24;c=gray(v);}
 else {const q=r/rim;const light=.92+L*.32;const steel=shade(base,light);c=steel;
 if(q>.95)c=gray(80+L*40);else if(q>.87)c=o.design==='W07'?chrome(q,a):shade(base,1.15+L*.55,12);else if(q>.79)c=o.design==='W07'?chrome(q,a):shade(base,.72+L*.35);
 else if(o.design==='W07'){
  // Polished stepped lip, perimeter bolts and two crossing families of thin spokes.
  if(q>.66)c=chrome(q,a);else if(q>.57){c=gray(102+L*50);if(Math.abs(sector(u,24))<.17&&Math.abs(q-.62)<.036)c=gray(220+L*30);}
  else if(q>.23){const mesh=Math.min(Math.abs(sector(u+q*1.85,12)),Math.abs(sector(u-q*1.85,12)));c=mesh<.105?shade(base,1.12+L*.3,10):mesh<.17?shade(base,.64):gray(29+L*12);}
  else c=shade(base,1.05+L*.3,10);
 }else if(['W04','W05','W06'].includes(o.design)){
  const n=o.design==='W04'?5:o.design==='W05'?6:12;
  const width=o.design==='W06'?.11:o.design==='W04'?.23:.18;
  const s=Math.abs(sector(u+q*(o.design==='W04'?.12:0),n));
  const edge=width*(.83+q*.25);
  if(q>.23){if(s<edge)c=shade(base,1.13+L*.4,8);else if(s<edge+.055)c=shade(base,.52+L*.25);else c=gray(25+L*12);}
  else c=shade(base,.93+L*.35,8);
 }else if(o.design==='W08'){
  // Five rounded slots in a cast vintage mag wheel; stepped polished lip.
  if(q>.70)c=chrome(q,a);else if(q>.29){const hole=Math.pow(sector(u,5)/.29,2)+Math.pow((q-.51)/.155,2);c=hole<1?gray(hole>.75?59:22+L*9):shade(base,1.03+L*.35,8);}else c=shade(base,.87+L*.3,9);
 }else if(o.design==='W09'){
  // Period turbine: densely spaced swept fins.
  if(q>.73)c=chrome(q,a);else if(q>.25){const fin=Math.abs(sector(u+q*1.12,18));c=fin<.24?shade(base,1.18+L*.35,10):fin<.33?shade(base,.58+L*.2):gray(25+L*9);}else c=shade(base,.99+L*.35,8);
 }else if(o.design==='W10'){
  // Smoothie with a large domed polished center and colored perimeter.
  if(q>.68)c=shade(base,.84+L*.45,9);else if(q>.61)c=chrome(q,a);else c=gray(158+48*Math.sin(a+.65)*q/.61+44*(1-q/.61)+L*20);
 }else if(o.design==='W02'){
  // Deep widened steel barrel, recessed stamped center, no chrome cap.
  if(q>.64)c=shade(base,.69+L*.38,8);
  if(q>.73)c=shade(base,1.05+L*.65,10);
  if(q>.82)c=shade(base,.52+L*.3);
  if(q>.34&&q<.62){const hole=Math.pow(sector(u,8)/.24,2)+Math.pow((q-.48)/.095,2);c=hole<1?gray(hole>.76?48:17+L*8):shade(base,.79+L*.32);}
  if(q<.33)c=shade(base,.89+L*.3,7);
 }else{
  if(q>.43&&q<.70){const hole=Math.pow(sector(u,8)/.25,2)+Math.pow((q-.57)/.12,2);if(hole<1)c=gray(hole>.77?58:22+L*12);else c=shade(base,light);}
  if(q<.38)c=shade(base,.82+L*.35,8);
  
 }
 // W03: decorative cap radius .48 × 1.75 = .84 of rim radius.
 if(o.design==='W03'&&q<.48*(o.retroCapScalePct/100)){const capQ=q/(o.retroCapScalePct/100);c=chrome(capQ,a);if(capQ>.43)c=gray(80+L*45);else if(capQ<.31)c=gray(177+50*Math.sin(a+.6)+L*22);}
 if(!['W03','W10'].includes(o.design)&&q>.13&&q<.30&&Math.abs(sector(u,4))<.10&&Math.abs(q-.23)<.045)c=gray(37+L*15);
 if(q<.10)c=o.design==='W03'?chrome(q,a):o.design==='W10'?c:gray(140+L*60);
 }
 // A rotating, low-contrast stamped detail on smooth caps; fixed lighting remains in world coordinates.
 if(r<=rim){const q=r/rim,cap=o.design==='W03'?Math.min(.96,.48*o.retroCapScalePct/100):o.design==='W10'?.61:.25;const t=q/cap;if(t>.15&&t<.90){const envelope=Math.sin(Math.PI*(t-.15)/.75),mark=Math.cos(u+.4)*.72+Math.cos(2*u-1.1)*.28;c=shade(c,1,(o.design==='W03'||o.design==='W10'?24:12)*envelope*mark);}}
 if(speed>=8&&r<=rim){const strength=speed>=30?.12:.05;const neutral=shade(base,.92+L*.32);c=c.map((v,i)=>v*(1-strength)+neutral[i]*strength);}data[idx]=quant(c[0]);data[idx+1]=quant(c[1]);data[idx+2]=quant(c[2]);data[idx+3]=255;
 }
 return {width:size,height:size,data,mode};
}
const defaultCanvas=()=>document.createElement('canvas');
const sharedStore={cache:new Map(),bytes:0};
function createRenderer({maxEntries=256,maxBytes=16*1024*1024,createCanvas=defaultCanvas,shared=createCanvas===defaultCanvas}={}){if(!Number.isInteger(maxEntries)||maxEntries<1||!Number.isInteger(maxBytes)||maxBytes<1)throw new RangeError('Invalid cache capacity');const store=shared?sharedStore:{cache:new Map(),bytes:0},cache=store.cache;let hits=0,misses=0;const bytes=()=>store.bytes;function trim(){while(cache.size>maxEntries||store.bytes>maxBytes){const k=cache.keys().next().value,c=cache.get(k);store.bytes-=c.width*c.height*4;cache.delete(k);}}function texture(config,opts={}){const o=normalize(config),speed=Math.abs(opts.speedKmh??0),phase=opts.phase??0,size=opts.size??96,phases=opts.phases??24,mode=speed>=30?2:speed>=8?1:0;if(!Number.isInteger(size)||size<16||size>192||!Number.isFinite(phase)||!Number.isFinite(speed))throw new RangeError('Invalid render options');if(![1,8,16,24].includes(phases))throw new RangeError('Invalid wheel phase count');const k=JSON.stringify([o,size,mode,phases,Math.floor(mod(phase,TAU)/TAU*phases)]);if(cache.has(k)){const c=cache.get(k);cache.delete(k);cache.set(k,c);hits++;trim();return c;}if(opts.warm&&(cache.size>=Math.min(maxEntries,24)||store.bytes+size*size*4>Math.min(maxBytes,4*1024*1024)))return null;const p=raster(o,{size,phase,speedKmh:speed,phases}),c=createCanvas();c.width=c.height=size;const ctx=c.getContext('2d'),image=ctx.createImageData(size,size);image.data.set(p.data);ctx.putImageData(image,0,0);cache.set(k,c);store.bytes+=size*size*4;misses++;trim();return c;}return Object.freeze({texture,draw(ctx,config,{x,y,radius,phase=0,speedKmh=0,textureSize=null,phases=24}={}){if(![x,y,radius].every(Number.isFinite)||radius<=0)throw new RangeError('Invalid wheel geometry');const size=textureSize??clamp(Math.round(radius*2),16,192),tx=texture(config,{size,phase,speedKmh,phases});ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(tx,x-radius,y-radius,radius*2,radius*2);ctx.restore();},clear(){cache.clear();store.bytes=0;},stats(){return {entries:cache.size,hits,misses,maxEntries,bytes:bytes(),maxBytes,shared};}});}
return Object.freeze({version:'1.1.0',DESIGNS,TIRES,defaults,normalize,sidewall,advance,raster,createRenderer});
});
