// Portable scene schema; all resource references are relative to LIBRARY.
(function(root){
const clone=x=>JSON.parse(JSON.stringify(x)), number=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max;
const times=['day','dawn','sunset','night'],weather=['clear','fog','rain'];
const old=typeof module!=='undefined'&&module.exports?require('../../../crime-rush-library/vehicles/catalog.js'):root.CrimeRushNativeVehicles;
const unified=old.unified,models=[...unified.nativeModels,...unified.calibrationModels].filter(d=>d.capabilities.sceneLab),get=id=>models.find(d=>d.id===unified.canonicalId(id))||null;
const registry=Object.freeze({get,has:id=>!!get(id),list:()=>[...models],bodyPath(id,v){const d=get(id);if(!d||!d.views.includes(v))throw Error('Unknown native view: '+id+'/'+v);return d.bodyPaths[v];}});
const nativeId=old.defaultId,nativeViews=old.views;
const legacySprite=id=>typeof id==='string'&&id.startsWith('legacy:')?id.slice(7):id;
// Historical scene IDs are import aliases, never replacement vehicles.
const historicalViews=Object.freeze({side:'side-90',front:'front-00',rear:'rear-00','front-quarter':'front-turn-01'});
function migrateVehicleActor(a){
 if(a.kind!=='vehicles')return a;
 const raw=legacySprite(a.sprite),id=unified.canonicalId(raw==='vasilek'?'vasilisa':raw),d=registry.get(id);
 if(!d)throw Error('Unknown scene vehicle: '+a.sprite);
 const view=Object.hasOwn(historicalViews,a.view)?historicalViews[a.view]:a.view;
 if(!d.views.includes(view))throw Error('Unsupported scene vehicle view: '+a.sprite+'/'+a.view);
 return a.sprite===d.id&&a.view===view?a:{...a,sprite:d.id,view};
}
const isNative=a=>a?.kind==='vehicles'&&!!registry.get(a.sprite)?.views.includes(a.view);
const actorVehicleId=a=>migrateVehicleActor(a).sprite;
const nativePath=(v,id=nativeId)=>registry.bodyPath(id,v);
function withNativeCatalog(catalog){return {...catalog,vehicles:{...Object.fromEntries(Object.entries(catalog.vehicles).map(([id,v])=>[id.startsWith('legacy:')?id:'legacy:'+id,v])),...Object.fromEntries(registry.list().map(d=>[d.id,d.bodyPaths]))}};}

const gradeDefaults=Object.freeze({brightness:1,contrast:1,saturation:1,warmth:0});
const gradeLimits=Object.freeze({brightness:[.5,1.5],contrast:[.5,1.5],saturation:[0,2],warmth:[-1,1]});
function colorGrade(value){if(value===undefined)return {...gradeDefaults};if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!Object.hasOwn(gradeLimits,k)))throw Error('Некорректная цветокоррекция');const g={...gradeDefaults,...value};for(const [k,[lo,hi]] of Object.entries(gradeLimits))if(!number(g[k],lo,hi))throw Error('Некорректная цветокоррекция: '+k);return g;}
function neutralGrade(value){const g=colorGrade(value);return Object.keys(gradeDefaults).every(k=>g[k]===gradeDefaults[k]);}
function gradePixels(pixels,value){const g=colorGrade(value);if(neutralGrade(g))return pixels;for(let i=0;i<pixels.length;i+=4){if(!pixels[i+3])continue;const r=(pixels[i]*g.brightness-127.5)*g.contrast+127.5,b=(pixels[i+2]*g.brightness-127.5)*g.contrast+127.5,v=(pixels[i+1]*g.brightness-127.5)*g.contrast+127.5,l=.2126*r+.7152*v+.0722*b;pixels[i]=l+(r-l)*g.saturation+24*g.warmth;pixels[i+1]=l+(v-l)*g.saturation;pixels[i+2]=l+(b-l)*g.saturation-24*g.warmth;}return pixels;}
function validate(s,catalog,assets){
 if(!s||s.schemaVersion!==1||!/^[-a-z0-9]+$/.test(s.id)||typeof s.title!=='string'||!number(s.width,1,4096)||!number(s.height,1,4096)||!times.includes(s.timeOfDay)||!weather.includes(s.atmosphere)||!Array.isArray(s.layers)||!Array.isArray(s.actors)||s.layers.length+s.actors.length>200)throw Error('Некорректная конфигурация сцены');
 colorGrade(s.colorGrade);for(const o of [...s.layers,...s.actors])colorGrade(o.colorGrade);
 const ids=new Set();for(const o of [...s.layers,...s.actors]){if(typeof o.id!=='string'||!o.id||ids.has(o.id)||!number(o.x,-4096,8192)||!number(o.y,-4096,8192)||!number(o.z,-1000,1000)||!number(o.height,1,4096))throw Error('Некорректный объект: '+o.id);ids.add(o.id);}
 for(const l of s.layers)if(!assets.includes(l.asset)||!number(l.width,1,4096)||![undefined,'drift'].includes(l.motion))throw Error('Неизвестный слой: '+l.id);
 const migrated=s.actors.map(migrateVehicleActor);
 for(const a of migrated){if(a.kind==='vehicles'){if(!isNative(a)||!assets.includes(nativePath(a.view,a.sprite))||typeof a.shadow!=='boolean'||(a.mirror!==undefined&&typeof a.mirror!=='boolean'))throw Error('Некорректный автомобиль: '+a.id);}else {const views=catalog.characters?.[a.sprite];if(a.kind!=='characters'||!views||!Object.hasOwn(views,a.view)||typeof a.shadow!=='boolean')throw Error('Неизвестный спрайт: '+a.id);}}
 for(const a of s.actors)if(a.animation!==undefined){const q=a.animation;if(a.kind!=='characters'||!q||q.type!=='breathing'||typeof q.enabled!=='boolean'||!number(q.amplitude,0,.025)||!number(q.frequency,0,20)||typeof q.lockFeet!=='boolean')throw Error('Некорректная анимация: '+a.id);}
 // Commit identity changes only after the whole scene passes validation.
 for(let i=0;i<migrated.length;i++)if(migrated[i]!==s.actors[i])Object.assign(s.actors[i],migrated[i]);
 return s;
}
const api={clone,validate,colorGrade,neutralGrade,gradePixels,gradeDefaults,gradeLimits,times,weather,nativeId,nativeViews,registry,isNative,actorVehicleId,migrateVehicleActor,nativePath,withNativeCatalog,fromPreset:p=>{const s={schemaVersion:1,...clone(p)};s.actors=s.actors.map(migrateVehicleActor);return s;}};if(typeof module!=='undefined')module.exports=api;else root.CrimeRushSceneModel=api;
})(typeof window!=='undefined'?window:globalThis);
