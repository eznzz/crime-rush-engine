/* Static independent sparse light masks. No emission or frame-loop work. */
(function(root){'use strict';
const L=typeof module==='object'&&module.exports?require('./lighting-runtime.js'):root.CrimeRushVehicleLighting;
const channels=Object.freeze(['rearRed','frontPosition','lowBeam','highBeam','turnLeft','turnRight','reverse']);
function validate(source,w,h,v){
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||!(source instanceof Uint8ClampedArray||source instanceof Uint8Array)||source.length!==w*h*4)throw Error('Invalid mask source');
 if(!v||Object.keys(v).length!==channels.length||channels.some(k=>!Array.isArray(v[k])||v[k].some(b=>!Array.isArray(b)||b.length!==4||!b.every(Number.isInteger)||b[0]<0||b[1]<0||b[2]<1||b[3]<1||b[0]+b[2]>w||b[1]+b[3]>h)))throw Error('Invalid mask regions');
}
const amber=(r,g,b)=>r>=75&&g>=32&&r>=g*1.04&&g>=b*1.15&&r>=b*1.35;
const neutral=(r,g,b)=>{const lo=Math.min(r,g,b),hi=Math.max(r,g,b);return lo>=50&&hi-lo<=Math.max(25,lo*.55);};
function sparse(w,boxes,alphaAt){
 const indices=[],alpha=[],regions=[],seen=new Set();let left=Infinity,top=Infinity,right=0,bottom=0;
 for(const [x,y,bw,bh] of boxes){let count=0;for(let j=y;j<y+bh;j++)for(let i=x;i<x+bw;i++){const p=j*w+i,a=alphaAt(p);if(!a)continue;count++;if(seen.has(p))continue;seen.add(p);indices.push(p);alpha.push(a);left=Math.min(left,i);top=Math.min(top,j);right=Math.max(right,i+1);bottom=Math.max(bottom,j+1);}regions.push(count);}
 return {indices:Uint32Array.from(indices),alpha:Uint8ClampedArray.from(alpha),pixels:indices.length,bounds:indices.length?[left,top,right-left,bottom-top]:null,regions};
}
function build(source,w,h,view){
 validate(source,w,h,view);
 // Historical output is immutable. The experimental red layer is a separate
 // copy: calibrated amber sections own their eligible pixels, not the legacy
 // broad red search envelope. Never transfer pixels outside these rectangles.
 const rearRGBA=L.redLensPixels(source,w,h,view.rearRed),independentRearRGBA=rearRGBA.slice();
 const masks={};
 for(const key of ['turnLeft','turnRight']){
  masks[key]=sparse(w,view[key],p=>{const k=p*4,r=source[k],g=source[k+1],b=source[k+2],a=source[k+3];return a>=128&&amber(r,g,b)?a:0;});
  for(const p of masks[key].indices)independentRearRGBA.fill(0,p*4,p*4+4);
 }
 masks.rearRed=sparse(w,view.rearRed,p=>independentRearRGBA[p*4+3]);
 for(const key of ['frontPosition','lowBeam','highBeam','reverse']){
  masks[key]=sparse(w,view[key],p=>{const k=p*4,r=source[k],g=source[k+1],b=source[k+2],a=source[k+3];if(a<128||rearRGBA[k+3])return 0;return neutral(r,g,b)?a:0;});
 }
 return {masks:Object.fromEntries(channels.map(k=>[k,masks[k]])),rearRGBA,independentRearRGBA};
}
function copyMasks(masks){return Object.fromEntries(channels.map(k=>{const m=masks[k];return [k,{indices:m.indices.slice(),alpha:m.alpha.slice(),pixels:m.pixels,bounds:m.bounds?.slice()??null,regions:m.regions.slice()}];}));}
const api=Object.freeze({channels,build,copyMasks});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushLightingMasks=api;
})(globalThis);
