/* R11 bridge: composited vehicle frame, in canonical 600 x 256 space. */
(function(root){'use strict';
const C=root.T1Calibration,R=root.T1CalibratedRenderer;
function create(libraryURL, passport, definition=root.CrimeRushNativeVehicles?.get(passport.id)){
 const c=C.validate(C.clone(passport)), images=new Map(), pending=new Map();
 if(!definition||definition.id!==c.id||definition.standard!==c.standard||definition.calibrationRevision!==c.calibrationRevision)throw Error('Vehicle passport/catalog mismatch: '+c.id);
 const canvas=document.createElement('canvas');canvas.width=definition.canvas.width;canvas.height=definition.canvas.height;
 const ctx=canvas.getContext('2d');
 function load(id){if(!C.views.includes(id))return Promise.reject(new Error('Unknown view: '+id));if(images.has(id))return Promise.resolve(images.get(id));if(!pending.has(id)){const p=new Promise((ok,fail)=>{const im=new Image();im.onload=()=>{if(im.naturalWidth!==600||im.naturalHeight!==256){fail(Error('Invalid body dimensions'));return;}images.set(id,im);ok(im);};im.onerror=()=>fail(Error('Cannot load body: '+id));im.src=new URL(definition.bodyPaths[id],libraryURL).href;});pending.set(id,p);p.then(()=>pending.delete(id),()=>pending.delete(id));}return pending.get(id);}
 function frame(id,opts={}){if(!images.has(id))throw Error('Body not preloaded: '+id);R.draw(ctx,images.get(id),c,id,opts);return canvas;}
 function draw(target,id,x,y,width,opts={}){if(!Number.isFinite(width)||width<=0)throw Error('Invalid canvas width');const f=frame(id,opts),s=width/600;target.save();target.imageSmoothingEnabled=false;target.drawImage(f,x-300*s,y-240*s,600*s,256*s);target.restore();}
 return Object.freeze({load,preload:()=>Promise.all(C.views.map(load)),frame,draw,getConfig:()=>C.clone(c),definition});
}
async function open(libraryURL,id=root.CrimeRushNativeVehicles.defaultId){const d=root.CrimeRushNativeVehicles.get(id);if(!d)throw Error('Unknown native vehicle: '+id);const response=await fetch(new URL(d.passport,libraryURL));if(!response.ok)throw Error('Паспорт '+id+': '+response.status);return create(libraryURL,await response.json(),d);}
root.CrimeRushT1R11=Object.freeze({create,open});
})(globalThis);
