/* R12 review only. No mutation of the R11 global outside the isolated review page. */
(function(root){'use strict';
const R11=typeof module!=='undefined'&&module.exports?require('../t1-r11/calibration.js'):root.T1Calibration;
const clone=o=>JSON.parse(JSON.stringify(o));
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
 const config={standard:ref.standard,revision:ref.revision,status:'review',base,newViews};
 const api={layout,smokeAnchor(c,id){const v=byId.get(id);return v?.legacyId?R11.smokeAnchor(c.base,v.legacyId):null;},maxLowering:c=>R11.maxLowering(c.base),views:ref.views.map(v=>v.id)};
 return {config,api};
}
const api={create};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CrimeRushT1R12Review=api;
})(globalThis);
