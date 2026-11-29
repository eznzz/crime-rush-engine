/* Shared immutable resource cache. Mutable passports and byte arrays are copied at the scope boundary. */
(function(root){'use strict';
function create({fetcher=(...a)=>root.fetch(...a),decodeImage=browserImage,maxIdle=24,base=root.location?.href}={}){
 if(!Number.isSafeInteger(maxIdle)||maxIdle<0)throw Error('Invalid idle resource limit');
 const entries=new Map();let hits=0,misses=0,failures=0,evictions=0,sequence=0;
 function urlFor(value){const url=new URL(value,base);if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw Error('Unsupported resource URL');url.hash='';return url.href;}
 function trim(limit=maxIdle){const idle=[...entries.values()].filter(e=>e.refs===0&&e.ready).sort((a,b)=>a.used-b.used);while(idle.length>limit){const e=idle.shift();entries.delete(e.key);evictions++;}}
 async function bytes(url){const r=await fetcher(url,{cache:'no-cache'});if(!r.ok)throw Error('HTTP '+r.status+' '+url);return new Uint8Array(await r.arrayBuffer());}
 async function pinned(url,integrity){const b=await bytes(url);if(b.length!==integrity.bytes)throw Error('Resource size mismatch: '+url);const prefix=new TextEncoder().encode('blob '+b.length+'\0'),data=new Uint8Array(prefix.length+b.length);data.set(prefix);data.set(b,prefix.length);const hash=Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-1',data)),x=>x.toString(16).padStart(2,'0')).join('');if(hash!==integrity.gitBlobSHA1)throw Error('Resource integrity mismatch: '+url);return b;}
 function spec(kind,value,options={}){
  const url=urlFor(value),{integrity=null,width=null,height=null}=options;
  if(integrity&&(!Number.isSafeInteger(integrity.bytes)||integrity.bytes<0||!/^[a-f0-9]{40}$/.test(integrity.gitBlobSHA1)))throw Error('Invalid integrity metadata');
  const pin=integrity?{bytes:integrity.bytes,gitBlobSHA1:integrity.gitBlobSHA1}:null;
  return {key:JSON.stringify([kind,url,pin,width,height]),kind,url,pin,width,height};
 }
 function acquire(s){
  let e=entries.get(s.key);
  if(e){hits++;}else{misses++;e={key:s.key,refs:0,ready:false,used:++sequence};entries.set(s.key,e);
   e.promise=Promise.resolve().then(async()=>{if(s.kind==='bytes')return s.pin?pinned(s.url,s.pin):bytes(s.url);
    if(s.kind==='json')return JSON.parse(new TextDecoder().decode(await bytes(s.url)));
    const b=s.pin?await pinned(s.url,s.pin):null,image=await decodeImage(s.url,b);
    if(!image?.naturalWidth||!image.naturalHeight||s.width!==null&&image.naturalWidth!==s.width||s.height!==null&&image.naturalHeight!==s.height)throw Error('Invalid image dimensions: '+s.url);return image;
   }).then(v=>{e.ready=true;e.value=v;trim();return v;},err=>{failures++;if(entries.get(s.key)===e)entries.delete(s.key);throw err;});
  }
  e.refs++;e.used=++sequence;return e;
 }
 function scope(){
  const held=new Map();let disposed=false;
  async function get(kind,value,options){if(disposed)throw Error('Asset scope disposed');const s=spec(kind,value,options);let e=held.get(s.key);if(!e){e=acquire(s);held.set(s.key,e);}try{const v=await e.promise;if(disposed)throw Error('Asset scope disposed');return kind==='json'?JSON.parse(JSON.stringify(v)):kind==='bytes'?v.slice():v;}catch(err){if(held.get(s.key)===e){held.delete(s.key);e.refs--;trim();}throw err;}}
  function dispose(){if(disposed)return;disposed=true;for(const e of held.values()){e.refs--;e.used=++sequence;}held.clear();trim();}
  return Object.freeze({image:(u,o)=>get('image',u,o),json:u=>get('json',u),bytes:(u,o)=>get('bytes',u,o),dispose});
 }
 function stats(){const all=[...entries.values()];return {entries:all.length,pending:all.filter(e=>!e.ready).length,retained:all.filter(e=>e.refs>0).length,idle:all.filter(e=>e.refs===0&&e.ready).length,hits,misses,failures,evictions,estimatedBytes:all.reduce((n,e)=>n+(e.ready?(e.value instanceof Uint8Array?e.value.byteLength:e.value?.naturalWidth?e.value.naturalWidth*e.value.naturalHeight*4:0):0),0)};}
 return Object.freeze({scope,stats,purgeIdle:()=>trim(0)});
}
async function browserImage(url,bytes){const im=new root.Image(),src=bytes?root.URL.createObjectURL(new Blob([bytes],{type:'image/webp'})):url;try{im.src=src;await im.decode();return im;}finally{if(bytes)root.URL.revokeObjectURL(src);}}
const api=Object.freeze({create,shared:create()});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushAssets=api;
})(globalThis);
