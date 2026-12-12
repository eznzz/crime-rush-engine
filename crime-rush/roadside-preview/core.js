(()=>{'use strict';
const $=id=>document.getElementById(id),cv=$('cv'),c=cv.getContext('2d'),S=CrimeRushRoadsideService,C=CrimeRushRoadCurvature,P=CrimeRushProjectionState.create(),Core=CrimeRushRoadsideCore,world=8000,W=cv.width,H=cv.height,horizon=H*.62;
const params=new URLSearchParams(location.search);
for(const id of ['type','curve','lane','distance','surface'])if(params.has(id)&&([...($(id).options||[])].some(x=>x.value===params.get(id))||id==='distance'&&Number.isFinite(Number(params.get(id)))))$(id).value=params.get(id);
function poly(points,color){c.beginPath();points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=color;c.fill();}
function draw(){const type=$('type').value,asset=type==='service-only'?'motorway-service-area':'motorway-fuel-station',L=S.layout({id:'core-review',asset,world,side:1,complexType:type}),delta=Number($('distance').value),distance=world-delta,curve=C.config({profile:$('curve').value,strength:.14}),layout=CrimeRushRoadLayout;
const lane=$('lane').value,base=layout.at(distance,true),lateral=lane==='0'?0:base.anchor+base.outer+L.offset(distance,lane);
P.prepare({distance,width:W,height:H,horizon,layout,motorway:true,curve:C.camera(distance,curve,lateral),curvature:C});
const project=P.project,geometry=P.geometry,frame={distance,project,geometry,surfaceTest:$('surface').value==='test'};const point=(z,o)=>{const q=project(z),g=geometry(distance+z);return [q.center+q.half*(g.outer+o),q.y];};
c.fillStyle='#9da7b2';c.fillRect(0,0,W,H);c.fillStyle='#68765d';c.fillRect(0,horizon,W,H-horizon);
for(let z=2600;z>1;){const n=Math.max(1,z-Math.max(2,z/40)),g=geometry(distance+z),gn=geometry(distance+n);const a=project(z),b=project(n);
poly([[a.center-a.half*g.outer,a.y],[a.center+a.half*g.outer,a.y],[b.center+b.half*gn.outer,b.y],[b.center-b.half*gn.outer,b.y]],'#4e5056');
poly([point(z,0),point(z,.22+L.width(distance+z)),point(n,.22+L.width(distance+n)),point(n,0)],'#76787b');
if(distance+z>L.site.start&&distance+n<L.site.end)poly([point(z,0),point(z,L.maneuverEdge(distance+z)),point(n,L.maneuverEdge(distance+n)),point(n,0)],'#92958f');z=n;}
for(const zone of L.zones){const near=zone.world-zone.halfLength-distance,far=zone.world+zone.halfLength-distance;if(near<1)continue;c.strokeStyle=zone.id==='fuel-stop'?'#d9b95b':'#e0e0ce';c.lineWidth=2;c.beginPath();[[near,-1],[far,-1],[far,1],[near,1]].forEach(([z,s],i)=>{const p=point(z,zone.offset+s*zone.halfWidth);i?c.lineTo(...p):c.moveTo(...p);});c.closePath();c.stroke();}
const jobs=[];Core.queueCore(c,(z,fn,layer)=>jobs.push({z,fn,layer}),L,frame,W);jobs.sort((a,b)=>b.z-a.z||a.layer-b.layer).forEach(j=>j.fn());
$('depth').textContent=delta;$('status').textContent=type+' / '+curve.profile+' / distance '+delta+' / '+jobs.length+' draw jobs\n'+JSON.stringify(Core.status(),null,2);
const url=new URL(location.href);for(const id of ['type','curve','lane','distance','surface'])url.searchParams.set(id,$(id).value);history.replaceState(null,'',url);
}
for(const id of ['type','curve','lane','distance','surface'])$(id).addEventListener('input',draw);
$('save').onclick=()=>{const a=document.createElement('a');a.download='roadside-'+$('type').value+'-'+$('curve').value+'-'+$('lane').value+'-'+$('distance').value+'-'+$('surface').value+'.png';a.href=cv.toDataURL('image/png');a.click();};
draw();setInterval(draw,500);
})();
