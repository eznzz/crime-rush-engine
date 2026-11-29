(()=>{'use strict';
const $=id=>document.getElementById(id),root=new URL('../../crime-rush-library/vehicles/t1-sg-1.8/',location.href);
const json=async p=>{const r=await fetch(new URL(p,root));if(!r.ok)throw Error('HTTP '+r.status+' '+p);return r.json();};
const image=async p=>{const im=new Image();im.src=new URL(p,root);await im.decode();if(im.naturalWidth!==600||im.naturalHeight!==256)throw Error('Неверный размер '+p);return im;};
let token=0;
(async()=>{try{const [ref,r5]=await Promise.all([json('reference.json'),json('yaichnitsa-r5/artwork.json')]);for(const v of r5.views){const o=document.createElement('option');o.value=v.id;o.textContent=v.id+' · цель '+v.targetYaw+'°';$('view').append(o);}
async function draw(){const n=++token,v=r5.views.find(v=>v.id===$('view').value);$('status').textContent='Загрузка '+v.file;try{const imgs=await Promise.all([image(ref.bodyDirectory+'/'+v.file),image('yaichnitsa-r5/'+r5.bodyDirectory+'/'+v.file)]);if(n!==token)return;for(const [i,id] of ['master','r5'].entries()){const cv=$(id),g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,600,256);if($('mirror').checked)g.setTransform(-1,0,0,1,600,0);g.imageSmoothingEnabled=false;g.drawImage(imgs[i],0,0);g.setTransform(1,0,0,1,0,0);} $('status').textContent=v.file+' · '+v.bytes+' Б · alpha отличается в '+v.alphaDifferentPixels+' пикселях · нужна отдельная калибровка';}catch(e){if(n===token)$('status').textContent=e.message;}}
$('view').disabled=false;$('view').onchange=draw;$('mirror').onchange=draw;$('bg').onchange=()=>{for(const id of ['master','r5'])$(id).style.background=$('bg').value;};await draw();
}catch(e){$('status').textContent=e.message;}})();
})();