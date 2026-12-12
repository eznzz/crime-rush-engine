// Candidate pixel-art modules, generated once at native raster size; transparent surfaces.
// These are calibration placeholders, not approved final HD artwork.
(function(root){'use strict';
const assets=Object.freeze({
 roof:{w:560,h:118,height:108,anchor:0},support:{w:36,h:172,height:172,anchor:0},pump:{w:72,h:112,height:110,anchor:0},shop:{w:420,h:210,height:205,anchor:0},garage:{w:460,h:235,height:228,anchor:0},pylon:{w:86,h:254,height:250,anchor:0},table:{w:126,h:124,height:120,anchor:0}
});
const hdFiles=Object.freeze({roof:'fuel-canopy-hd.webp',support:'fuel-support-hd.webp',pump:'fuel-pump-island-hd.webp',shop:'fuel-shop-hd.webp',garage:'auto-service-hd.webp',pylon:'fuel-pylon-hd.webp',table:'cafe-table-hd.webp'});
const hdBase=typeof document!=='undefined'&&document.currentScript?new URL('hd-v1/',document.currentScript.src):null,hdImages=new Map();
function image(id){if(!hdBase||typeof Image!=='function')return raster(id);if(!hdImages.has(id)){const a=new Image();a.decoding='async';a.src=new URL(hdFiles[id],hdBase).href;hdImages.set(id,a);}const a=hdImages.get(id);return a.complete&&a.naturalWidth>0?a:raster(id);}
function status(){return Object.fromEntries(Object.keys(hdFiles).map(id=>{const a=hdImages.get(id);return [id,!a?'idle':!a.complete?'loading':a.naturalWidth?'hd':'fallback'];}));}
const cache=new Map(),pal={red:'#ad3d35',redLight:'#cd5548',blue:'#355775',blueLight:'#577894',cream:'#d4c9b3',light:'#e6ddc9',dark:'#393b40',glass:'#516777',shadow:'#84817b'};
function raster(id,create=()=>document.createElement('canvas')){
 if(cache.has(id))return cache.get(id);const a=assets[id];if(!a)throw Error('Unknown roadside module '+id);const cv=create();cv.width=a.w;cv.height=a.h;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
 const poly=(points,col)=>{c.fillStyle=col;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
 const label=(txt,x,y,size)=>{c.fillStyle=pal.light;c.font='bold '+size+'px monospace';c.textAlign='center';c.fillText(txt,x,y);};
 const wall=(x,y,w,h)=>{r(x,y,w,h,pal.dark);r(x+3,y+3,w-6,h-6,pal.cream);for(let yy=y+12;yy<y+h-5;yy+=19)r(x+4,yy,w-8,1,'#bdb4a4');};
 const window=(x,y,w,h)=>{r(x,y,w,h,pal.dark);r(x+4,y+4,w-8,h-8,pal.glass);for(let xx=x+16;xx<x+w-5;xx+=25)r(xx,y+4,3,h-8,'#bdb3a1');r(x+4,y+11,w-8,3,'#8da0a6');};
 if(id==='roof'){poly([[0,40],[165,3],[559,26],[559,80],[395,115],[0,85]],pal.dark);poly([[4,40],[165,6],[554,29],[391,65]],pal.redLight);poly([[4,42],[391,66],[391,91],[4,66]],pal.red);poly([[394,66],[554,29],[554,61],[394,94]],'#8f342f');poly([[4,66],[391,91],[391,101],[4,76]],pal.light);poly([[4,76],[391,101],[554,68],[554,78],[394,114],[4,87]],pal.blue);label('АЗС',220,76,28);}
 if(id==='support'){r(4,0,28,169,pal.dark);r(7,0,20,169,pal.cream);r(7,0,5,169,pal.light);r(7,139,20,30,pal.red);r(0,169,36,3,pal.shadow);}
 if(id==='pump'){r(0,104,72,8,pal.shadow);r(10,13,48,92,pal.dark);r(13,16,42,86,pal.cream);r(13,16,42,15,pal.red);r(20,36,28,24,pal.blue);r(23,39,22,10,'#b9d0b6');r(19,68,31,20,pal.red);r(57,42,4,50,pal.dark);r(61,74,5,17,pal.dark);label('2',34,28,13);}
 if(id==='shop'||id==='garage'){const w=a.w,h=a.h;poly([[2,40],[w-74,4],[w-2,30],[w-2,h-34],[w-74,h-2],[2,h-2]],pal.dark);wall(5,43,w-83,h-47);poly([[w-78,42],[w-5,30],[w-5,h-35],[w-78,h-5]],pal.shadow);r(5,28,w-83,43,pal.blue);r(5,28,w-83,7,pal.red);label(id==='shop'?'МАГАЗИН':'АВТОСЕРВИС',(w-83)/2,58,24);if(id==='shop'){for(let x=19;x<w-115;x+=88)window(x,83,74,103);r(w-135,104,43,h-109,pal.dark);r(w-131,108,35,h-117,pal.glass);}else{for(let x=18;x<w-134;x+=120){r(x,84,108,h-91,pal.dark);r(x+4,88,100,h-99,'#73787b');for(let y=94;y<h-12;y+=13)r(x+4,y,100,2,'#555c61');}}}
 if(id==='pylon'){r(0,248,86,6,pal.shadow);r(7,0,72,248,pal.dark);r(10,3,66,242,pal.cream);r(10,3,66,65,pal.red);label('АЗС',43,43,20);for(let i=0;i<3;i++){r(15,80+i*42,56,30,pal.blue);label(['95','92','ДТ'][i],43,102+i*42,18);}r(10,211,66,34,pal.red);label('→',43,237,26);}
 if(id==='table'){poly([[2,43],[25,10],[64,2],[102,10],[124,43]],pal.red);poly([[25,10],[64,2],[56,43],[35,43]],pal.light);poly([[64,2],[102,10],[95,43],[72,43]],pal.light);r(3,43,120,5,pal.dark);r(61,48,4,73,pal.dark);r(23,80,80,9,'#a0825b');r(28,89,5,30,pal.dark);r(93,89,5,30,pal.dark);r(6,98,24,7,'#8c7457');r(100,98,24,7,'#8c7457');r(9,105,4,15,pal.dark);r(114,105,4,15,pal.dark);}
 cache.set(id,cv);return cv;
}
function placements(L){const w=L.site.world,o=1.90,outer=L.width(w);const p=L.fuel?[{id:'shop',world:w-220,offset:2.15+(L.configuration.shopType==='small'?.88:1.18)/2,scale:L.configuration.shopType==='small'?.75:1},{id:'support',world:w-125,offset:o+.45},{id:'support',world:w-15,offset:o+.45},{id:'pump',world:w-70,offset:1.60},{id:'roof',world:w-70,offset:o,lift:160,layer:'overhead'},{id:'pylon',world:L.site.start-65,offset:.75},{id:'table',world:w+180,offset:2.74}]:[{id:'garage',world:w,offset:2.74}];if(L.fuel&&L.configuration.hasService)p.push({id:'garage',world:w+200,offset:outer-.65});return p.map((a,i)=>Object.freeze({...a,key:L.site.id+':'+i}));}
const api=Object.freeze({assets,raster,placements,image,status,hdFiles});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushRoadsideArt=api;
})(globalThis);
