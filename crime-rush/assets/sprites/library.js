window.SpriteLibrary = (()=>{
 const catalog=window.SPRITE_CATALOG;
 const root=new URL('../../../crime-rush-library/',document.currentScript.src);
 const registry=window.CrimeRushSpriteRegistry;
 const displayLabel=(kind,id)=>window.CrimeRushSpriteIdentity?.label(kind,id)??registry[kind]?.[id]?.label??id;
 const url=p=>new URL(p.split('/').map(encodeURIComponent).join('/'),root).href;
 const select=(el,items)=>{el.replaceChildren();for(const [id,label] of items){const o=new Option(label,id);el.add(o);}};
 const poses={'man-front':'Спереди','man':'¾ спереди','man-side':'Сбоку'};
 // All published character artwork was refreshed together; keep one revision
 // for every catalog entry so browsers cannot mix old and new poses.
 const characterAssetRevision=Object.freeze(Object.fromEntries(Object.keys(catalog.characters).map(id=>[id,'sprites-29.02'])));
 function setupCharacters(assets,library){
  for(const [id,files] of Object.entries(catalog.characters)){const p={};for(const pose of Object.keys(poses)){if(files[pose]){const key='character:'+id+':'+pose,revision=characterAssetRevision[id];assets[key]=[url(files[pose])+'?v='+encodeURIComponent(revision)];p[pose]=key;}}if(Object.keys(p).length)library.characters[id]={poses:p};}
  if(!Object.keys(library.characters).length)throw Error('Нет подходящих персонажей в каталоге');
  const m=document.getElementById('manChoice'),p=document.getElementById('pose');
  select(m,Object.keys(library.characters).map(x=>[x,displayLabel('characters',x)]));if(library.characters[registry.defaultCharacter])m.value=registry.defaultCharacter;
  const update=()=>{const old=p.value;select(p,Object.keys(library.characters[m.value].poses).map(x=>[x,poses[x]]));if([...p.options].some(o=>o.value===old))p.value=old;};m.addEventListener('change',update);update();
 }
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
 // Measure visible character contact independently of transparent export margins.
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
 return {prepareSilhouette:silhouette,characterGroundOffset,setupCharacters,loadAssets};
})();
