import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const $=id=>document.getElementById(id), status=s=>$('status').textContent=s;
const canvas=$('view'), renderer=new THREE.WebGLRenderer({canvas,antialias:false});
renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x29313a);
const camera=new THREE.PerspectiveCamera(37,1,.1,100);
const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.minDistance=3;controls.maxDistance=14;
function reset(){camera.position.set(5,3.1,6);controls.target.set(0,.7,0);controls.update()}reset();
scene.add(new THREE.HemisphereLight(0xffffff,0x59616b,2));
const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(4,7,5);scene.add(light);
let model=null,paints=[],style=null,baseMaps=[],generation=0,guideUrl=null,styleGeneration=0;
function apply(){for(let i=0;i<paints.length;i++){const m=paints[i];m.color.set($('paint').value);m.map=style||baseMaps[i];m.needsUpdate=true}}
function disposeModel(){if(!model)return;scene.remove(model);const materials=new Set(),textures=new Set();model.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material]){materials.add(m);for(const v of Object.values(m))if(v?.isTexture&&v!==style)textures.add(v)}}});for(const t of baseMaps)if(t)textures.add(t);for(const t of textures)t.dispose();for(const m of materials)m.dispose();model=null;paints=[];baseMaps=[]}
$('model').onchange=async()=>{const f=$('model').files[0];if(!f)return;const token=++generation;try{status('Загрузка GLB…');const gltf=await new GLTFLoader().parseAsync(await f.arrayBuffer(),'');if(token!==generation)return;disposeModel();model=gltf.scene;model.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])if(m.name==='paint'&&!paints.includes(m)){paints.push(m);baseMaps.push(m.map)}});scene.add(model);apply();reset();status('GLB загружен · вращайте модель мышью или пальцем · материалов окраски: '+paints.length)}catch(e){status('Ошибка GLB: '+e.message)}};
$('paint').oninput=apply;$('reset').onclick=reset;$('clear').onclick=()=>{styleGeneration++;const old=style;style=null;apply();old?.dispose();$('style').value='';status('Стиль сброшен')};
$('style').onchange=async()=>{const f=$('style').files[0];if(!f)return;const token=++styleGeneration;try{const image=await createImageBitmap(f);if(token!==styleGeneration){image.close();return}if(image.width!==512||image.height!==512){image.close();throw Error('требуется PNG 512×512')}const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,512,512);ctx.drawImage(image,0,0);image.close();const t=new THREE.CanvasTexture(c);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;const old=style;style=t;apply();old?.dispose();status('PNG применён к окрашиваемым поверхностям')}catch(e){status('Ошибка PNG: '+e.message)}};
$('guide').onchange=()=>{const f=$('guide').files[0];if(!f)return;if(guideUrl)URL.revokeObjectURL(guideUrl);guideUrl=URL.createObjectURL(f);$('uv').src=guideUrl;$('uv').hidden=false};
function draw(){const w=Math.max(1,Math.round(canvas.clientWidth/2)),h=Math.max(1,Math.round(canvas.clientHeight/2));if(canvas.width!==w||canvas.height!==h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}controls.update();renderer.render(scene,camera);requestAnimationFrame(draw)}draw();status('Готово · выберите vehicle.glb');
