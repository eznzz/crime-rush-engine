/* R11 road preview: explicit Driving Lab visual override, not a mission vehicle. */
(function(root){'use strict';
const views=['rear-00','rear-05','rear-10','rear-15','rear-20'];let frames=null,referenceHeight=1,error=null,runtime=null,passport=null,phase={F:0,R:0},speedKmh=0;
function requested(search){const p=new URLSearchParams(search);return p.get('t1Preview')==='1'&&p.has('roadLab')&&p.has('drivingLab')&&!p.has('mission')&&!p.has('integration');}
function select(frame){const angle=Number(frame.name.split('-')[1])||0;const a=[0,5,10,15,20].reduce((b,n)=>Math.abs(n-angle)<Math.abs(b-angle)?n:b,0);return {id:'rear-'+String(a).padStart(2,'0'),flip:a>0&&!!frame.flip};}
function script(url){return new Promise((ok,fail)=>{const s=document.createElement('script');s.src=url.href;s.onload=ok;s.onerror=()=>fail(Error('Не загружен '+url.pathname));document.head.append(s);});}
function measure(cv){const data=cv.getContext('2d').getImageData(0,0,600,256).data;let left=600,right=-1,top=256,bottom=-1;for(let y=0;y<256;y++)for(let x=0;x<600;x++)if(data[(y*600+x)*4+3]>=128){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}if(right<0)throw Error('Пустой кадр T1');return {width:right-left+1,height:bottom-top+1,left,right,top,bottom};}
async function prepare(pageURL){
 if(!requested(new URL(pageURL).search))return false;
 try{const engine=new URL('../../engine/vehicles/t1-r11/',pageURL),lib=new URL('../../../crime-rush-library/',pageURL);
 for(const [name,g] of [['calibration','T1Calibration'],['side-wheels','CrimeRushSideWheels'],['render','T1CalibratedRenderer'],['adapter','CrimeRushT1R11']])if(!root[g])await script(new URL(name+'.js?v=r11-motion1',engine));
 const response=await fetch(new URL('vehicles/t1-sg-1.6/vehicle-config.json',lib));if(!response.ok)throw Error('Паспорт T1: '+response.status);
 runtime=root.CrimeRushT1R11.create(lib,await response.json());await Promise.all(views.map(v=>runtime.load(v)));
 passport=runtime.getConfig();phase={F:0,R:0};speedKmh=0;const ready=new Map();for(const id of views){const source=runtime.frame(id,{showShadow:false,showFx:false});const canvas=document.createElement('canvas');canvas.width=600;canvas.height=256;const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.filter='brightness(.88) saturate(.72)';ctx.drawImage(source,0,0);const layout=root.T1Calibration.layout(passport,id),smoke=root.T1Calibration.smokeAnchor(passport,id);ready.set(id,{canvas,...measure(canvas),layout,smoke});}
 referenceHeight=ready.get('rear-00').height;frames=ready;return true;
 }catch(e){error=e.message;frames=null;runtime=null;passport=null;console.warn('T1 preview:',e);return false;}
}
function tick(dt,kmh){if(!frames||!passport)return;speedKmh=Math.max(0,Number.isFinite(kmh)?kmh:0);const elapsed=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));if(elapsed<=0||speedKmh<=0)return;phase.F=root.CrimeRushSideWheels.advance(phase.F,speedKmh,elapsed,passport.wheels.front.tireOuterDiameterMm);phase.R=root.CrimeRushSideWheels.advance(phase.R,speedKmh,elapsed,passport.wheels.rear.tireOuterDiameterMm);}
function draw(ctx,frame,x,y,height){if(!frames)return false;const selected=select(frame),f=frames.get(selected.id),s=height/referenceHeight;if(!f||!Number.isFinite(s)||s<=0)return false;ctx.save();try{ctx.imageSmoothingEnabled=false;ctx.translate(x,y);if(selected.flip)ctx.scale(-1,1);if(speedKmh>0&&runtime){ctx.filter='brightness(.88) saturate(.72)';ctx.drawImage(runtime.frame(selected.id,{phase,speed:speedKmh,showShadow:false,showFx:false}),-300*s,-240*s,600*s,256*s);}else ctx.drawImage(f.canvas,-300*s,-240*s,600*s,256*s);}finally{ctx.restore();}return true;}
// All effects use the same canonical transform as draw(), including mirroring.
function projectEffects(f,flip,x,y,s){
 const point=(u,v)=>({x:x+(flip?-1:1)*(u-300)*s,y:y+(v-240)*s});
 const wheels=f.layout.wheels.map(w=>point(w.x-w.dir*w.tread/2,w.ground));
 const a=f.smoke,source=a?.enabled?{...point(a.x,a.y+Math.round(f.layout.bodyDy)),angleDeg:flip?180-a.angleDeg:a.angleDeg}:null;
 const center=point((f.left+f.right)/2,240);
 return {contacts:wheels,smoke:source,width:f.width*s,height:f.height*s,centerX:center.x};
}
function effects(frame,x,y,height){if(!frames)return null;const v=select(frame),f=frames.get(v.id),s=height/referenceHeight;return f&&Number.isFinite(s)&&s>0?projectEffects(f,v.flip,x,y,s):null;}
function footprint(frame,height){const f=frames?.get(select(frame).id);return f?f.width*height/referenceHeight:0;}
root.CrimeRushT1DrivePreview=Object.freeze({requested,select,prepare,tick,draw,footprint,effects,projectEffects,active:()=>!!frames,error:()=>error});
})(globalThis);
