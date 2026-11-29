/* Shared instance-based facade for native vehicles. Legacy sprite drawing stays on its existing path. */
(function(root){'use strict';
async function open(library,id){
 const d=root.CrimeRushVehicleRegistry.resolve(id);
 if(!d||d.renderer==='legacy')throw Error('Unknown procedural vehicle: '+id);
 if(d.renderer==='t1-r11')return root.CrimeRushT1R11.open(library,id);
 if(d.renderer!=='t1-r13')throw Error('Unsupported renderer: '+d.renderer);
 const instance=root.CrimeRushT1R13Drive.createInstance();
 const directory=new URL('./',new URL(d.passport,library));
 if(!await instance.prepare(id,directory.href,{libraryURL:directory}))throw Error('Vehicle loading cancelled: '+id);
 function load(view){if(!d.views.includes(view))return Promise.reject(Error('Unknown view: '+view));return Promise.resolve();}
 function frame(view,opts={}){if(!d.views.includes(view))throw Error('Unknown view: '+view);const phase=typeof opts.phase==='number'?opts.phase:0;return instance.renderView(view,{rotation:phase,kmh:opts.speed??0,bob:opts.bodyBob??0,brake:!!opts.brake,debug:!!opts.debug});}
 function draw(ctx,view,x,y,width,opts={}){if(!Number.isFinite(width)||width<=0)throw Error('Invalid canvas width');const image=frame(view,opts),s=width/d.canvas.width;ctx.save();try{ctx.imageSmoothingEnabled=false;ctx.translate(x,y);if(opts.mirror)ctx.scale(-1,1);ctx.drawImage(image,-d.canvas.anchorX*s,-d.canvas.anchorY*s,d.canvas.width*s,d.canvas.height*s);}finally{ctx.restore();}}
 return Object.freeze({definition:d,load,preload:()=>Promise.all(d.views.map(load)),frame,draw,getConfig:instance.getConfig,setView:instance.setView,setBodyDy:instance.setBodyDy,validateView:instance.validateView,installConfig:instance.installConfig});
}
root.CrimeRushVehicleRuntime=Object.freeze({open});
})(globalThis);
