/* R12 review only. No mutation of the R11 global outside the isolated review page. */
(function(root){'use strict';
const R11=typeof module!=='undefined'&&module.exports?require('../t1-r11/calibration.js'):root.T1Calibration;
const clone=o=>JSON.parse(JSON.stringify(o));
function alphaBounds(pixels,width=600,height=256,threshold=128){
 if(pixels.length!==width*height*4)throw Error('Invalid pixel buffer');
 let left=width,right=-1,top=height,bottom=-1;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(pixels[(y*width+x)*4+3]>=threshold){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
 if(right<0)throw Error('Empty body');
 return {left,top,right:right+1,bottom:bottom+1,width:right-left+1,height:bottom-top+1};
}
function rearStep(ref,step){
 if(!Number.isFinite(step))throw Error('Invalid turn step');
 const n=Math.max(-7,Math.min(7,Math.round(step)));return {id:ref.roadOrder[Math.abs(n)],mirror:n<0,step:n};
}
function create(ref,passport){
 if(ref.standard!=='T1-SG-1.7'||ref.revision!=='R12-review'||ref.views.length!==12)throw Error('Invalid R12 reference');
 const base=R11.validate(clone(passport)),byId=new Map(ref.views.map(v=>[v.id,v]));
 if(byId.size!==12)throw Error('Duplicate view');
 const newViews=Object.fromEntries(ref.views.filter(v=>!v.legacyId).map(v=>[v.id,{wheels:clone(v.wheels)}]));
 function layout(c,id){const v=byId.get(id);if(!v)throw Error('Unknown R12 view: '+id);if(v.legacyId)return R11.layout(c.base,v.legacyId);
  const bodyDy=R11.layout(c.base,'rear-00').bodyDy, slots=c.newViews[id].wheels;
  const wheels=slots.filter(w=>w.visible).map(w=>{
   const axis=w.id[0]==='F'?'front':'rear',o=c.base.wheels[axis],r=w.r*o.tireOuterDiameterMm/660,face=w.id==='RR'&&w.face===0?slots.find(q=>q.id==='RL').face:w.face;
   const project=Math.sqrt(Math.max(0,1-face*face)),ratio=w.r/47.5,tread=o.tireWidthMm*R11.scale*ratio*project;
   return {...w,config:{...o,design:c.base.wheels.design,tireStyle:c.base.wheels.tireStyle,rimColor:c.base.wheels.rimColor,retroCapScalePct:c.base.wheels.retroCapScalePct},x:w.x+w.dir*(o.outwardOffsetMm+(o.tireWidthMm-175)/2)*R11.scale*ratio*project,y:w.ground-r,radius:r,rx:r*face,tread,effectiveFace:face,innerFace:w.id==='RR'};
  }).sort((a,b)=>a.depth-b.depth);
  return {bodyDy,wheels};
 }
 const legacyGeometry=JSON.stringify(base.views),legacyTitle=base.title,legacyOwner=base.owner,legacyId=base.id;
 const config={standard:ref.standard,revision:ref.revision,status:'review',base,newViews};
 function validate(c){
  if(!c||c.standard!==ref.standard||c.revision!==ref.revision||c.status!=='review'||c.base?.id!==legacyId)throw Error('Несовместимый паспорт R12');
  R11.validate(c.base);
  // The review editor cannot change the legacy wheel geometry or the base identity.
  if(JSON.stringify(c.base.views)!==legacyGeometry||c.base.title!==legacyTitle||c.base.owner!==legacyOwner)throw Error('Геометрия R11 защищена');
  if(JSON.stringify(Object.keys(c.newViews||{}).sort())!==JSON.stringify(Object.keys(newViews).sort()))throw Error('Неверный набор новых ракурсов');
  const check=(x,min,max)=>{if(!Number.isFinite(x)||x<min||x>max)throw Error('Координаты вне диапазона');};
  for(const v of ref.views.filter(v=>!v.legacyId)){
   const slots=c.newViews[v.id].wheels;if(!Array.isArray(slots)||slots.length!==v.wheels.length)throw Error('Неверные колёса '+v.id);
   for(const [i,w] of slots.entries()){
    if(w.id!==v.wheels[i].id||typeof w.visible!=='boolean'||![-1,0,1].includes(w.dir))throw Error('Неверная конфигурация колеса');
    for(const [k,min,max] of [['x',0,600],['ground',100,256],['r',10,90],['face',0,1],['depth',-10,10]])check(w[k],min,max);
    if(w.arch){for(const [k,min,max] of [['x',0,600],['y',0,256],['w',1,220],['h',1,150]])check(w.arch[k],min,max);if(w.arch.x+w.arch.w>600||w.arch.y+w.arch.h>256)throw Error('Арка выходит за холст');}
    const f=w.foreground;if(!f||typeof f.enabled!=='boolean')throw Error('Передняя зона');for(const [k,min,max] of [['x',0,600],['y',0,256],['w',0,220],['h',0,150],['thresholdMm',-40,120]])check(f[k],min,max);
    if(f.x+f.w>600||f.y+f.h>256)throw Error('Передняя зона выходит за холст');
   }
  }
  return c;
 }
 function diagnostics(c,id,bounds,zero){
  const v=byId.get(id),g=layout(c,id),slots=v.legacyId?c.base.views[v.legacyId].wheels:c.newViews[id].wheels;
  const f=slots.find(w=>w.id==='FL'),r=slots.find(w=>w.id==='RL');
  const axle=f&&r?Math.abs(f.x-r.x):null,target=v.targetAxleDeltaPx??null;
  return {bounds,widthRatio:bounds.width/zero.width,heightRatio:bounds.height/zero.height,axleDeltaPx:axle,targetAxleDeltaPx:target,axleErrorPx:axle!==null&&target!==null?axle-target:null,visibleWheels:g.wheels.map(w=>w.id),bodyBottom:bounds.bottom+Math.round(g.bodyDy),clearance:240-bounds.bottom-Math.round(g.bodyDy)};
 }
 const api={layout,validate,diagnostics,smokeAnchor(c,id){const v=byId.get(id);return v?.legacyId?R11.smokeAnchor(c.base,v.legacyId):null;},maxLowering:c=>R11.maxLowering(c.base),views:ref.views.map(v=>v.id)};
 return {config:validate(config),api};
}
const api={create,alphaBounds,rearStep};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CrimeRushT1R12Review=api;
})(globalThis);
