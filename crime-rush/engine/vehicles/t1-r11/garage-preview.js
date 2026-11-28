/* Optional R11 garage preview. Legacy garage and mission selections remain untouched. */
(function(root){'use strict';
function requested(search,topLevel){const p=new URLSearchParams(search);return topLevel&&p.get('t1Preview')==='1'&&p.get('missionPair')!=='1'&&!p.has('mission')||!topLevel&&p.get('mission')==='t1-native-mission'&&p.get('stage')==='select'&&p.get('missionPair')==='1'&&!p.has('integration');}
function widthFor(referenceHeight,scale){return referenceHeight*scale*600/224;}
function script(url){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url.href;s.onload=resolve;s.onerror=()=>reject(Error('Не загружен '+url.pathname));document.head.append(s);});}
async function load(pageURL){const engine=new URL('../../engine/vehicles/t1-r11/',pageURL),lib=new URL('../../../crime-rush-library/',pageURL);
 if(!root.CrimeRushNativeVehicles)await script(new URL('vehicles/catalog.js?v=stage14',lib));
 for(const [name,global] of [['calibration','T1Calibration'],['side-wheels','CrimeRushSideWheels'],['render','T1CalibratedRenderer'],['adapter','CrimeRushT1R11']])if(!root[global])await script(new URL(name+'.js?v=r11-catalog1',engine));
 const id=new URL(pageURL).searchParams.get('nativeVehicle')??root.CrimeRushNativeVehicles.defaultId;const definition=root.CrimeRushNativeVehicles.get(id);if(!definition||definition.type!=='t1')throw Error('Неизвестный автомобиль T1: '+id);const renderer=await root.CrimeRushT1R11.open(lib,id);await renderer.load('side-90');
 const frame=renderer.frame('side-90',{speed:0,phase:0,showShadow:false,showFx:false});
 return {id,title:definition.title,draw(ctx,x,y,width){const s=width/600;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(frame,x-300*s,y-240*s,width,256*s);ctx.restore();}};
}
root.CrimeRushT1GaragePreview=Object.freeze({requested,widthFor,load});
})(globalThis);
