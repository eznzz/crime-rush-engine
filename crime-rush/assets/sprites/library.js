window.SpriteLibrary = (()=>{
 const catalog=window.SPRITE_CATALOG;
 const driveQuery=new URLSearchParams(location.search),vehicleLabPreview=driveQuery.get('vehicleLab')==='1'&&driveQuery.has('roadLab')&&driveQuery.has('drivingLab')&&!driveQuery.has('integration');
 const root=new URL('../../../crime-rush-library/',document.currentScript.src);
 const registry=window.CrimeRushSpriteRegistry;
 const displayLabel=(kind,id)=>window.CrimeRushSpriteIdentity?.label(kind,id)??registry[kind]?.[id]?.label??id;
 const url=p=>new URL(p.split('/').map(encodeURIComponent).join('/'),root).href;
 const select=(el,items)=>{el.replaceChildren();for(const [id,label] of items){const o=new Option(label,id);el.add(o);}};
 const poses={'man-front':'Спереди','man':'¾ спереди','man-side':'Сбоку'};
 function setupCharacters(assets,library){
  for(const [id,files] of Object.entries(catalog.characters)){const p={};for(const pose of Object.keys(poses)){if(files[pose]){const key='character:'+id+':'+pose;assets[key]=[url(files[pose])+(id==='alex'?'?v=28.84':'?v=28.83')];p[pose]=key;}}if(Object.keys(p).length)library.characters[id]={poses:p};}
  if(!Object.keys(library.characters).length)throw Error('Нет подходящих персонажей в каталоге');
  const m=document.getElementById('manChoice'),p=document.getElementById('pose');
  select(m,Object.keys(library.characters).map(x=>[x,displayLabel('characters',x)]));if(library.characters[registry.defaultCharacter])m.value=registry.defaultCharacter;
  const update=()=>{const old=p.value;select(p,Object.keys(library.characters[m.value].poses).map(x=>[x,poses[x]]));if([...p.options].some(o=>o.value===old))p.value=old;};m.addEventListener('change',update);update();
 }
 let activeDrive=null;
 // A resource is published only after a successful load. Concurrent requests share
 // one promise; failures remain retryable. Existing images are never replaced mid-frame.
 const pendingByStore=new WeakMap();
 async function loadAssets(assets,images,keys=Object.keys(assets),priority='auto'){
  let pending=pendingByStore.get(images);if(!pending){pending=new Map();pendingByStore.set(images,pending);}
  const list=[...new Set(keys)],results=[];let cursor=0;async function worker(){while(cursor<list.length){const key=list[cursor++];results.push(await loadOne(key));}}function loadOne(key){
   if(Object.hasOwn(images,key)&&images[key]?.naturalWidth)return Promise.resolve(null);
   if(pending.has(key))return pending.get(key);
   const urls=Object.hasOwn(assets,key)?assets[key]:null;if(!Array.isArray(urls)||!urls.length)return Promise.resolve(key+': отсутствует в каталоге');
   const task=new Promise(resolve=>{const img=new Image();let i=0;img.fetchPriority=priority;img.decoding='async';
    const next=()=>{if(++i<urls.length)img.src=urls[i];else resolve(key+': '+urls.join(' | '));};
    img.onload=()=>{if(!img.naturalWidth){next();return;}Object.defineProperty(images,key,{value:img,writable:true,enumerable:true,configurable:true});resolve(null);};
    img.onerror=next;
    img.src=urls[0];
   }).finally(()=>pending.delete(key));pending.set(key,task);return task;
  }await Promise.all(Array.from({length:Math.min(4,list.length)},worker));const missing=results.filter(Boolean);if(missing.length)throw Error('Не удалось загрузить спрайты: '+missing.join(', '));
 }
 // 204 is the established road projection calibration, not a donor image dimension.
 function driveReferenceHeight(images){return window.CrimeRushVehicleRenderer?.active()||vehicleLabPreview?204:activeDrive?.modern?204:images.rear.height;}
 // Calibrate independently drawn M412 and Sputnik once using the straight rear view of the VAZ.
 // Keep one source-pixel scale for every angle, preserving natural perspective.
 const normalizedCars=new Set(['yaichnitsa','sputnik','pobeditel','vasilek']);
 const sizeFactor=id=>id==='pobeditel'?1.1:1;
 function staticCarHeight(images,library,id,base){
  if(!normalizedCars.has(id))return base;
  const a=images[library.vehicles[id]?.side],ref=images[library.vehicles[registry.referenceVehicle]?.side];
  if(!a?.naturalWidth||!ref?.naturalWidth)return base*sizeFactor(id);
  return base*ref.naturalWidth/ref.naturalHeight*a.naturalHeight/a.naturalWidth*sizeFactor(id);
 }
 // M412 HD frames have different canvas proportions. Measure the visible
 // silhouette once per image, independently of transparent export margins.
 const silhouetteCache=new WeakMap();
 function silhouette(image){
  if(!image?.naturalWidth||!image.naturalHeight)return {height:1,bottom:1};
  if(silhouetteCache.has(image))return silhouetteCache.get(image);
  let result={height:1,bottom:1};
  try{
   const cv=document.createElement('canvas');cv.width=image.naturalWidth;cv.height=image.naturalHeight;
   const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
   const data=ctx.getImageData(0,0,cv.width,cv.height).data;
   let top=cv.height,bottom=-1;
   for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){
    if(data[(y*cv.width+x)*4+3]>=128){top=Math.min(top,y);bottom=y;break;}
   }
   if(bottom>=top)result={height:(bottom-top+1)/cv.height,bottom:(bottom+1)/cv.height};
  }catch(e){/* Full canvas fallback if pixels are unavailable. */}
  silhouetteCache.set(image,result);return result;
 }
 // Character contact correction is cached by source image; keep the original sprite scale.
 function characterGroundOffset(image,height){return height*(1-silhouette(image).bottom);}
 function driveGroundOffset(images,role,height){
  if(!['vasilek'].includes(activeDrive?.id))return 0;
  return height*(1-silhouette(images[role]).bottom);
 }
 function drivePlayerHeight(images,role,baseHeight,visualAngle){
  const id=activeDrive?.id,current=images[role],reference=images['drive:'+registry.referenceVehicle+':rear'];
  if(!current?.naturalWidth||!reference?.naturalWidth)return baseHeight;
  // Lock vertical scale to the straight rear silhouette; turning changes only
  // the natural aspect ratio of the selected sprite, not the car's zoom.
  if(normalizedCars.has(id)){
   const rear=images['drive:'+id+':rear'];
   if(!rear?.naturalWidth||!rear.naturalHeight)return baseHeight*sizeFactor(id);
   const h=baseHeight*(reference.naturalWidth/reference.naturalHeight)/(rear.naturalWidth/rear.naturalHeight)*sizeFactor(id);
   return ['vasilek'].includes(id)?h*silhouette(rear).height/silhouette(current).height:h;
  }
  return baseHeight;
 }

 return {prepareSilhouette:silhouette,characterGroundOffset,setupCharacters,loadAssets,driveReferenceHeight,drivePlayerHeight,driveGroundOffset,staticCarHeight};
})();
