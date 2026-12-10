/* Optional R11 garage preview. Legacy garage and mission selections remain untouched. */
(function(root){'use strict';
function requested(search,topLevel){const p=new URLSearchParams(search);return topLevel&&p.get('compat')!=='legacy'&&!p.has('integration')&&p.get('missionPair')!=='1'&&!p.has('mission')||!topLevel&&p.get('mission')==='t1-native-mission'&&p.get('stage')==='select'&&p.get('missionPair')==='1'&&!p.has('integration');}
function widthFor(referenceHeight,scale){return referenceHeight*scale*600/199;}
function script(url){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url.href;s.onload=resolve;s.onerror=()=>reject(Error('Не загружен '+url.pathname));document.head.append(s);});}
async function load(pageURL){const engine=new URL('../../engine/vehicles/t1-r11/',pageURL),lib=new URL('../../../crime-rush-library/',pageURL);
 if(!root.CrimeRushAssets)await script(new URL('../../assets/manager.js?v=1',engine));
 if(!root.CrimeRushNativeVehicles)await script(new URL('vehicles/catalog.js?v=final-review1',lib));
 for(const [path,global] of [['t1-r11/side-wheels.js','CrimeRushSideWheels'],['wheel-runtime.js','CrimeRushWheelRuntime'],['suspension-runtime.js','CrimeRushSuspension'],['instance-state.js','CrimeRushVehicleInstanceState'],['lighting-passport.js','CrimeRushLightingPassport'],['lighting-runtime.js','CrimeRushVehicleLighting'],['lighting-masks.js','CrimeRushLightingMasks'],['hitbox.js','CrimeRushHitbox'],['t1-r13/drive-preview.js','CrimeRushT1R13Drive'],['runtime.js','CrimeRushVehicleRuntime']])if(!root[global])await script(new URL('../'+path+'?v=arch3',engine));
 const id=new URL(pageURL).searchParams.get('nativeVehicle')??root.CrimeRushNativeVehicles.defaultId;const definition=root.CrimeRushVehicleRegistry.resolve(id);if(!definition||definition.renderer!=='t1-r13'||!definition.capabilities.garage)throw Error('Неизвестный личный автомобиль: '+id);const renderer=await root.CrimeRushVehicleRuntime.open(lib,definition.id);let frame;try{await renderer.load('side-90');frame=renderer.capture('side-90',{speed:0,phase:0,showShadow:false,showFx:false}).image;}finally{renderer.dispose();}
 return {id,title:definition.title,draw(ctx,x,y,width){const s=width/600;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(frame,x-300*s,y-240*s,width,256*s);ctx.restore();}};
}
root.CrimeRushT1GaragePreview=Object.freeze({requested,widthFor,load});
})(globalThis);
