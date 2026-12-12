(()=>{'use strict';
const $=id=>document.getElementById(id),cv=$('cv'),c=cv.getContext('2d'),S=CrimeRushRoadsideService,C=CrimeRushRoadCurvature,P=CrimeRushProjectionState.create(),Core=CrimeRushRoadsideCore,world=8000,W=cv.width,H=cv.height,horizon=H*.62;
const R=CrimeRushRoadsideProjection,registry=CrimeRushVehicleRegistry,car=CrimeRushT1R13Drive.createInstance(),libraryURL=new URL('../../crime-rush-library/',location.href).href;
const controls=['type','curve','lane','distance','surface','vehicle','position','view'];
for(const d of registry.nativeModels.filter(d=>d.renderer==='t1-r13')){const o=document.createElement('option');o.value=d.id;o.textContent=d.title;$('vehicle').append(o);}
$('vehicle').value='t1-master-white';
let carStatus='loading',loadToken=0,carImage=null,carContacts=null;
async function loadCar(){const token=++loadToken,id=$('vehicle').value;carImage=null;carContacts=null;carStatus=id==='none'?'hidden':'loading';if(id==='none'){car.clear();draw();return;}try{if(!await car.prepare(id,location.href,{libraryURL})||token!==loadToken)return;const source=car.renderView('rear-00'),cv=document.createElement('canvas');cv.width=600;cv.height=256;cv.getContext('2d').drawImage(source,0,0);carImage=cv;carContacts=car.contactGeometry();carStatus='ready';}catch(e){if(token!==loadToken)return;carStatus='error: '+e.message;}draw();}
const params=new URLSearchParams(location.search);
for(const id of controls)if(params.has(id)&&([...($(id).options||[])].some(x=>x.value===params.get(id))||id==='distance'&&Number.isFinite(Number(params.get(id)))))$(id).value=params.get(id);
$('guides').checked=params.get('guides')!=='0';
function carPosition(L){const mode=$('position').value,z=mode==='service'?L.zones.at(-1):L.zones[0];return mode==='approach'?{world:L.split-30,offset:L.offset(L.split-30)}:mode==='road'?{world:z.world,offset:-.25}:{world:z.world,offset:z.offset};}
function line(points,color){c.strokeStyle=color;c.lineWidth=1;c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();}
function topView(L,position){const sx=110,sy=(H-42)/(L.site.end-L.site.start),xy=(w,o)=>[155+o*sx,H-21-(w-L.site.start)*sy];c.fillStyle='#69765e';c.fillRect(0,0,W,H);c.fillStyle='#45494e';c.fillRect(0,0,155,H);const ws=Array.from({length:161},(_,i)=>L.site.start+i*(L.site.end-L.site.start)/160);poly([...ws.map(w=>xy(w,L.width(w)+.22)),xy(L.site.end,0),xy(L.site.start,0)],'#76787b');poly([...ws.map(w=>xy(w,L.maneuverEdge(w))),xy(L.site.end,0),xy(L.site.start,0)],'#92958f');line(ws.map(w=>xy(w,L.offset(w))),'#fff');function rect(w,o,l,b,color){const [x,y]=xy(w+l/2,o-b/2);c.fillStyle=color;c.fillRect(x,y,b*sx,l*sy);}for(const z of L.zones)rect(z.world,z.offset,z.halfLength*2,z.halfWidth*2,z.id==='fuel-stop'?'#d9b95b':'#bce6ed');for(const b of R.plan(L).objects){if(b.id==='pylon')continue;rect(b.world,b.offset,b.length,b.width,b.solid?'#b8b2a5':'#ad5750');const [x,y]=xy(b.world,b.offset);if(!b.id.startsWith('support')){c.fillStyle='#20252a';c.font='11px monospace';c.fillText(b.id,x,y);}}if(carImage){rect(position.world,position.offset,S.rules.vehicleHalfLength*2,S.rules.vehicleHalfWidth*2,'#dde8f0');if($('guides').checked&&carContacts){const [x,y]=xy(position.world,position.offset);c.fillStyle='#222';c.font='11px monospace';c.fillText('R13 envelope (candidate)',x+26,y);}}}
function poly(points,color){c.beginPath();points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=color;c.fill();}
function draw(){const type=$('type').value,asset=type==='service-only'?'motorway-service-area':'motorway-fuel-station',L=S.layout({id:'core-review',asset,world,side:1,complexType:type}),delta=Number($('distance').value),distance=world-delta,curve=C.config({profile:$('curve').value,strength:.14}),layout=CrimeRushRoadLayout;
const lane=$('lane').value,base=layout.at(distance,true),lateral=lane==='0'?0:base.anchor+base.outer+(lane==='architecture'?2:L.offset(distance,lane));
P.prepare({distance,width:W,height:H,horizon,layout,motorway:true,curve:C.camera(distance,curve,lateral),curvature:C});
const project=P.project,geometry=P.geometry,frame={distance,project,geometry,surfaceTest:$('surface').value==='test'};const point=(z,o)=>{const q=project(z),g=geometry(distance+z);return [q.center+q.half*(g.outer+o),q.y];};
c.fillStyle='#9da7b2';c.fillRect(0,0,W,H);c.fillStyle='#68765d';c.fillRect(0,horizon,W,H-horizon);
for(let z=2600;z>1;){const n=Math.max(1,z-Math.max(2,z/40)),g=geometry(distance+z),gn=geometry(distance+n);const a=project(z),b=project(n);
poly([[a.center-a.half*g.outer,a.y],[a.center+a.half*g.outer,a.y],[b.center+b.half*gn.outer,b.y],[b.center-b.half*gn.outer,b.y]],'#4e5056');
poly([point(z,0),point(z,.22+L.width(distance+z)),point(n,.22+L.width(distance+n)),point(n,0)],'#76787b');
if(distance+z>L.site.start&&distance+n<L.site.end)poly([point(z,0),point(z,L.maneuverEdge(distance+z)),point(n,L.maneuverEdge(distance+n)),point(n,0)],'#92958f');z=n;}
for(const zone of L.zones){const near=zone.world-zone.halfLength-distance,far=zone.world+zone.halfLength-distance;if(near<1)continue;c.strokeStyle=zone.id==='fuel-stop'?'#d9b95b':'#e0e0ce';c.lineWidth=2;c.beginPath();[[near,-1],[far,-1],[far,1],[near,1]].forEach(([z,s],i)=>{const p=point(z,zone.offset+s*zone.halfWidth);i?c.lineTo(...p):c.moveTo(...p);});c.closePath();c.stroke();}
const jobs=[],position=carPosition(L),z=position.world-distance;Core.queueCore(c,(z,fn,layer)=>jobs.push({z,fn,layer}),L,frame,W);
if(carImage&&z>=R.units.nearDepth){const p=R.point([position.world,position.offset,0],frame),cp=registry.typeProfiles.t1.contactProjection;
 // Match road-plane reference axle track, not arbitrary sprite canvas width.
 const s=project(z).half*2*cp.referenceHalfTrackLane/cp.referenceTrackPx;
 jobs.push({z,layer:3,fn:()=>{c.save();c.imageSmoothingEnabled=false;c.drawImage(carImage,p.x-300*s,p.y-240*s,600*s,256*s);if($('guides').checked){c.strokeStyle='#7ed9ff';c.strokeRect(p.x-300*s,p.y-240*s,600*s,256*s);line([[p.x-6,p.y],[p.x+6,p.y]],'#fff');line([[p.x,p.y-6],[p.x,p.y+6]],'#fff');c.fillStyle='#fff';c.font='12px monospace';c.fillText('R13',p.x+12,p.y-12);}c.restore();}});
}
jobs.sort((a,b)=>b.z-a.z||a.layer-b.layer).forEach(j=>j.fn());
if($('view').value==='top')topView(L,position);
$('depth').textContent=delta;$('status').textContent=type+' / '+curve.profile+' / distance '+delta+' / '+jobs.length+' draw jobs\n'+'Vehicle: '+carStatus+' / '+$('vehicle').value+' / depth '+z+'\n'+JSON.stringify(carContacts,null,2)+'\n'+JSON.stringify(Core.status(),null,2);
const url=new URL(location.href);for(const id of controls)url.searchParams.set(id,$(id).value);url.searchParams.set('guides',$('guides').checked?'1':'0');history.replaceState(null,'',url);
}
for(const id of controls)$(id).addEventListener('input',id==='vehicle'?loadCar:draw);$('guides').addEventListener('change',draw);
$('save').onclick=()=>{const a=document.createElement('a');a.download='roadside-'+$('type').value+'-'+$('curve').value+'-'+$('lane').value+'-'+$('distance').value+'-'+$('surface').value+'-'+$('vehicle').value+'-'+$('position').value+'-'+$('view').value+'.png';a.href=cv.toDataURL('image/png');a.click();};
draw();loadCar();setInterval(draw,500);
})();
