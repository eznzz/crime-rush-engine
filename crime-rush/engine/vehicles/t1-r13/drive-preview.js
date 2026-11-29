/* Isolated R13 native experimental drive adapter. Never mutates R11 or production catalog. */
(function(root,factory){const api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushT1R13Drive=api;})(globalThis,root=>{
'use strict';
const angles=Object.freeze([0,3,6,9,11,15]),ids=Object.freeze(['side-90','front-00','front-turn-01','front-turn-02','rear-00',...angles.slice(1).map((_,i)=>'rear-turn-0'+(i+1))]),modelIds=['t1-master-white-r13','t1-yaichnitsa-r5'],clone=x=>JSON.parse(JSON.stringify(x)),clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),scale=349/2424;
function select(angle,rearNose='right',previous=null){
 const a=clamp(Number.isFinite(angle)?angle:0,-15,15),abs=Math.abs(a);let i=angles.reduce((best,v,k)=>Math.abs(v-abs)<Math.abs(angles[best]-abs)?k:best,0);
 // Small hysteresis prevents oscillation around a frame boundary; no affine deformation.
 if(Number.isInteger(previous)&&previous>=0&&previous<angles.length&&i!==previous&&Math.abs(abs-angles[previous])<=Math.abs(abs-angles[i])+.5)i=previous;
 const id=i?'rear-turn-0'+i:'rear-00',flip=i>0&&a<0,mirror=i>0&&(rearNose==='left'?!flip:flip);
 return {name:'rear',nativeId:id,index:i,flip,mirror,visualAngle:abs,signedAngle:a,keyAngle:angles[i],shear:0,playerLoad:true,calibrated:false};
}
function validateView(v){if(!v||!Array.isArray(v.wheels)||v.wheels.length<2||v.wheels.length>4||!Array.isArray(v.brakes)||v.brakes.length>2)throw Error('Неверная структура калибровки');
 const keys=new Set();for(const w of v.wheels){if(!['FL','FR','RL','RR'].includes(w.id)||keys.has(w.id)||!Number.isFinite(w.x)||w.x<0||w.x>600||!Number.isFinite(w.ground)||w.ground<205||w.ground>240||!Number.isFinite(w.treadPx)||w.treadPx<0||w.treadPx>30||!Number.isFinite(w.face)||w.face<0||w.face>1||![-1,0,1].includes(w.dir)||!Number.isFinite(w.depth)||w.depth< -10||w.depth>10)throw Error('Неверная геометрия колеса');keys.add(w.id);}
 for(const b of v.brakes){if(!Array.isArray(b)||b.length!==4||!b.every(Number.isInteger)||b[0]<0||b[1]<0||b[2]<1||b[3]<1||b[0]+b[2]>600||b[1]+b[3]>256)throw Error('Неверная область оптики');}return clone(v);
}
function layout(model,id){const v=model.views[id],r=model.wheels.tireOuterDiameterMm*scale/2;return {bodyDy:model.bodyDy,wheels:v.wheels.map(w=>({...w,r,rx:r*w.face,tread:w.treadPx,y:w.ground-r})).sort((a,b)=>a.depth-b.depth),brakes:v.brakes};}
const renderScale=height=>height/199;
function footprintFor(bounds,height){return (bounds[2]-bounds[0])*renderScale(height);}
function projectContacts(wheels,mirror,x,y,height){const s=renderScale(height);return wheels.map(w=>({x:x+(mirror?-1:1)*(w.x-300)*s,y:y+(w.ground-240)*s}));}
let missionMode=false,selected=null,loaded=new Map(),request=0,phase=0,speed=0,previous=null,currentFrame=null,library=null,definitions=null,renderer=null,canvas=null,ctx=null,initial=null;
function active(){return !!selected&&(missionMode||root.CrimeRushDrivingLab?.active()===true);}
async function loadJSON(url){const r=await fetch(url);if(!r.ok)throw Error('HTTP '+r.status+' '+url.pathname);return r.json();}
function makeCanvas(){const c=document.createElement('canvas');c.width=600;c.height=256;return c;}
function brakeMask(im,boxes){const out=makeCanvas(),g=out.getContext('2d'),src=makeCanvas(),sc=src.getContext('2d');sc.drawImage(im,0,0);const a=sc.getImageData(0,0,600,256),d=g.createImageData(600,256);for(const [x,y,w,h] of boxes)for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const k=(j*600+i)*4,[r,b,c,alpha]=a.data.subarray(k,k+4);if(alpha>=128&&r>110&&r>b*1.85&&r>c*1.6){d.data[k]=255;d.data[k+1]=45;d.data[k+2]=30;d.data[k+3]=Math.round(alpha*.65);}}g.putImageData(d,0,0);return out;}
async function prepare(id,pageURL,{mission=false,libraryURL=null}={}){if(!modelIds.includes(id))throw Error('Unknown R13 artwork');const token=++request;library=libraryURL?new URL(libraryURL):new URL('../../../crime-rush-library/vehicles/t1-sg-1.8/',pageURL);
 if(!definitions)definitions=await loadJSON(new URL('experimental-drive.json',library));const seed=definitions.models.find(m=>m.id===id);if(!seed)throw Error('Нет конфигурации '+id);
 let item=loaded.get(id);if(!item){const manifest=await loadJSON(new URL(seed.manifest,library));if(manifest.views.length!==ids.length||ids.some(v=>!manifest.views.some(q=>q.id===v)))throw Error('Неверный набор R13');
 const model=clone(seed);for(const v of ids)model.views[v]=validateView(model.views[v]);root.CrimeRushSideWheels.normalize(model.wheels);
 const images=new Map(),bounds=new Map(),masks=new Map();await Promise.all(manifest.views.map(async v=>{const im=new Image();im.src=new URL(seed.directory+'/'+v.file,library).href;await im.decode();if(im.naturalWidth!==600||im.naturalHeight!==256)throw Error('Неверный холст '+v.file);images.set(v.id,im);bounds.set(v.id,v.alpha128Bounds);masks.set(v.id,brakeMask(im,model.views[v.id].brakes));}));item={model,images,bounds,masks};loaded.set(id,item);}
 if(token!==request)return false;selected=item;missionMode=mission;initial=clone(seed);previous=null;currentFrame=null;phase=0;speed=0;renderer??=root.CrimeRushSideWheels.createRenderer();canvas??=makeCanvas();ctx??=canvas.getContext('2d');return true;
}
function clear(){request++;missionMode=false;selected=null;previous=null;currentFrame=null;}
function frame(angle,forced=false){if(!selected)return null;const v=select(angle,selected.model.rearNose,forced?null:previous);previous=v.index;currentFrame=v;return v;}
function tick(dt,kmh){if(!selected)return;speed=Math.max(0,Number.isFinite(kmh)?kmh:0);phase=root.CrimeRushSideWheels.advance(phase,speed,clamp(Number.isFinite(dt)?dt:0,0,.1),selected.model.wheels.tireOuterDiameterMm);}
// x denotes the complete projected tire centre. One rounded silhouette covers tread and sidewall.
function wheel(g,w,m){const {x,y,r,rx,tread,dir}=w,half=rx+tread/2;if(half<=0)return;const l=x-half,b=2*half,corner=Math.min(4,half*.45);g.save();g.imageSmoothingEnabled=false;g.beginPath();g.roundRect(l,y-r,b,2*r,corner);g.clip();g.fillStyle='#24272a';g.fillRect(l,y-r,b,2*r);const gradient=g.createLinearGradient(0,y-r,0,y+r);gradient.addColorStop(0,'#393c40');gradient.addColorStop(.16,'#292b2e');gradient.addColorStop(.83,'#232528');gradient.addColorStop(1,'#181a1c');g.fillStyle=gradient;g.fillRect(l,y-r,b,2*r);if(tread>0&&speed>0){g.fillStyle='#36393c';for(let t=y-r+phase*8%8;t<y+r;t+=8)g.fillRect(l,t,b,1);}if(rx>.4){const faceX=x+dir*tread/2,tex=renderer.texture(m.wheels,{size:80,phase,speedKmh:speed});g.drawImage(tex,faceX-rx,y-r,2*rx,2*r);}g.restore();}
function compose(id,brake=false,debug=false,bob=0){const m=selected.model,g=layout(m,id);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,600,256);ctx.imageSmoothingEnabled=false;for(const w of g.wheels)wheel(ctx,w,m);ctx.drawImage(selected.images.get(id),0,g.bodyDy+Math.max(-1,Math.min(1,Math.round(bob))));if(brake){ctx.save();ctx.globalCompositeOperation='screen';ctx.drawImage(selected.masks.get(id),0,g.bodyDy);ctx.restore();}if(debug){ctx.fillStyle='#70e0b4';for(const w of g.wheels){ctx.fillRect(w.x-3,w.ground-1,6,2);ctx.fillRect(w.x-4,w.y,8,1);ctx.fillRect(w.x,w.y-4,1,8);}}return canvas;}
function draw(target,f,x,y,height,brake=false){if(!active()||!f.nativeId)return false;const s=renderScale(height);target.save();try{target.imageSmoothingEnabled=false;target.translate(x,y);if(f.mirror)target.scale(-1,1);target.filter='brightness(.88) saturate(.72)';target.drawImage(compose(f.nativeId,brake,root.CrimeRushDrivingLab?.overlay?.()),-300*s,-240*s,600*s,256*s);}finally{target.restore();}return true;}
function footprint(f,height){return selected?footprintFor(selected.bounds.get('rear-00'),height):0;}
function effects(f,x,y,height){if(!selected||!f.nativeId)return null;const b=selected.bounds.get(f.nativeId),s=renderScale(height),g=layout(selected.model,f.nativeId);return {contacts:projectContacts(g.wheels,f.mirror,x,y,height),smoke:null,width:(b[2]-b[0])*s,height,centerX:x+(f.mirror?-1:1)*((b[0]+b[2])/2-300)*s};}
function info(f,height){if(!selected||!f?.nativeId)return null;const b=selected.bounds.get(f.nativeId),s=renderScale(height);return {modelId:selected.model.id,view:f.nativeId,mirror:f.mirror,keyAngle:f.keyAngle,anchorX:.5,anchorY:240/256,visibleWidth:(b[2]-b[0])*s,visibleHeight:199*s,footprint:footprint(f,height),calibration:'experimental-seeds'};}
function getConfig(){return selected?clone(selected.model):null;}
function setView(id,value){if(!selected||!ids.includes(id))throw Error('Нет ракурса R13');const v=validateView(value===null?initial.views[id]:value);selected.model.views[id]=v;selected.masks.set(id,brakeMask(selected.images.get(id),v.brakes));return clone(v);}
function setBodyDy(n){if(!selected||!Number.isInteger(n)||n< -20||n>10)throw Error('Смещение кузова: -20…10 px');selected.model.bodyDy=n;}
function sideFrame({rotation=0,kmh=0,bob=0}={}){if(!selected)throw Error('R13 not loaded');phase=rotation;speed=kmh;return compose('side-90',false,false,bob);}
function drawSide(target,x,y,width,opts={}){const s=width/600;target.save();target.imageSmoothingEnabled=false;target.drawImage(sideFrame(opts),x-300*s,y-240*s,width,256*s);target.restore();}
function preview(target,id){if(!selected||!ids.includes(id))return false;const g=target.getContext('2d');g.clearRect(0,0,600,256);g.imageSmoothingEnabled=false;g.drawImage(compose(id,false,true),0,0);return true;}
return Object.freeze({ids,angles,modelIds,select,layout,validateView,renderScale,footprintFor,projectContacts,prepare,clear,active,frame,tick,draw,footprint,effects,info,getConfig,setView,setBodyDy,preview,sideFrame,drawSide,selectedId:()=>selected?.model.id??null});
});
