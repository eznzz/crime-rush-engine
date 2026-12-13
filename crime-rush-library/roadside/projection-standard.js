/* Phase 5C: road-aligned architectural reference, not live collision geometry. */
(function(root){'use strict';
const S=typeof module==='object'&&module.exports?require('./service-model.js'):root.CrimeRushRoadsideService;
const A=typeof module==='object'&&module.exports?require('../presets/motorway-assets.js'):root.CrimeRushMotorwayAssets;
const units=Object.freeze({longitudinal:'engine-world',lateral:'road-half-width',vertical:'reference-screen-pixels-at-q1',horizonRatio:.62,nearDepth:1});
const box=(id,world,offset,length,width,height,bottom=0,solid=true)=>Object.freeze({id,world,offset,length,width,height,bottom,solid});
function plan(L){
 const w=L.site.world,a=S.architecture,c=L.configuration,objects=[],station=L.station;
 if(c.hasFuel){
  const roof=box('canopy',station.world,station.offset,station.length,station.width,station.canopyThickness,station.canopyHeight,false);objects.push(roof);
  for(const b of station.islands)objects.push(box(b.id,b.world,b.offset,b.length,b.width,b.height));
  for(const b of station.supports)objects.push(box(b.id,b.world,b.offset,b.length,b.width,station.canopyHeight-station.foundationHeight,station.foundationHeight));
  for(const b of station.pumps)objects.push(box(b.id,b.world,b.offset,b.length,b.width,station.pumpHeight,station.foundationHeight));
  for(const b of station.bollards)objects.push(box(b.id,b.world,b.offset,b.length,b.width,b.height,station.foundationHeight));
  const b=L.buildings.shop,h=station.foundationHeight*.05;if(L.release)objects.push(box('foundation-shop',b.world,b.offset,b.length+.8,b.width+.012,h,0,false));objects.push(box(b.id,b.world,b.offset,b.length,b.width,b.height,h));
  const pylon=L.release?A.integrationPylon(L.site):{world:L.site.start-65,offset:.75,halfWidth:.12};if(L.release)objects.push(box('foundation-pylon',pylon.world,pylon.offset,22,pylon.halfWidth*2,station.foundationHeight,0,false));objects.push(box('pylon',pylon.world,pylon.offset,12,.20,250,station.foundationHeight));
 }
 for(const b of L.gardens??[])objects.push(box('foundation-'+b.id,b.world,b.offset,b.length,b.width,b.height,0,false));
 if(c.hasService){const b=L.buildings.garage;objects.push(box(b.id,b.world,b.offset,b.length,b.width,b.height));}
 return Object.freeze({configuration:c,objects:Object.freeze(objects),zones:L.zones,parking:L.parking,site:L.site});
}
function corners(b,height=0){const a=b.world-b.length/2,d=b.world+b.length/2,l=b.offset-b.width/2,r=b.offset+b.width/2;return [[a,l,height],[d,l,height],[d,r,height],[a,r,height]];}
// Chamfered ends are projected as quads; collision remains conservative AABB.
function beveledFaces(b,post=false){const a=b.world-b.length/2,d=b.world+b.length/2,l=b.offset-b.width/2,r=b.offset+b.width/2,ch=Math.min(b.length*.25,post?1:8),cw=Math.min(b.width*.25,post?.009:.035);
 const ring=h=>[[a+ch,l,h],[d-ch,l,h],[d,l+cw,h],[d,r-cw,h],[d-ch,r,h],[a+ch,r,h],[a,r-cw,h],[a,l+cw,h]];
 const top=ring(b.bottom+b.height),out=[{id:'roof',points:top,color:post?'#c5a34d':'#b4b5ab'}];
 const bands=post?[[0,.23,'#c5a34d'],[.23,.40,'#41464a'],[.40,.64,'#c5a34d'],[.64,.81,'#41464a'],[.81,1,'#c5a34d']]:[[0,1,'#90928a']];
 for(const [lo,hi,color] of bands){const bottom=ring(b.bottom+b.height*lo),upper=ring(b.bottom+b.height*hi);for(let i=0;i<8;i++){const j=(i+1)%8;out.push({id:i===0?'road':i===4?'outer':i<4?'far':'near',points:[bottom[i],bottom[j],upper[j],upper[i]],color:!post&&i>=4?'#7d817a':color});}}
 return out;}
function faces(b){if(b.id.startsWith('island-')||b.id.startsWith('foundation-'))return beveledFaces(b);if(b.id.startsWith('bollard-'))return beveledFaces(b,true);const floor=corners(b,b.bottom),top=corners(b,b.bottom+b.height);return [{id:'roof',points:top},{id:'underside',points:[...floor].reverse()},...['road','far','outer','near'].map((id,i)=>({id,points:[floor[i],floor[(i+1)%4],top[(i+1)%4],top[i]]}))];}
// Clip in world coordinates before perspective division. UV interpolation is
// reserved for renderer phase; these reference polygons carry geometry only.
function clipNear(points,distance,near=units.nearDepth){const edge=distance+near,out=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],ina=a[0]>=edge,inb=b[0]>=edge;if(ina)out.push(a);if(ina!==inb){const t=(edge-a[0])/(b[0]-a[0]);out.push(a.map((x,j)=>x+(b[j]-x)*t));}}return out;}
function point(p,{distance,project,geometry,nearDepth=units.nearDepth}){const [w,o,h]=p,z=w-distance;if(z<nearDepth-1e-8)throw Error('Vertex behind near plane');const q=project(z),g=geometry(w);return {x:q.center+q.half*(g.outer+o),y:q.y-h*q.q,z,q:q.q};}
function projectPlan(P,frame){return P.objects.flatMap(b=>faces(b).flatMap(f=>{const clipped=clipNear(f.points,frame.distance,frame.nearDepth??units.nearDepth);return clipped.length<3?[]:[{object:b.id,face:f.id,points:clipped.map(p=>point(p,frame))}];}));}
function validatePlan(L,P=plan(L)){const errors=[];const solid=P.objects.filter(b=>b.solid&&b.id!=='pylon');for(const b of solid){for(const [w,o] of corners(b))if(w<L.site.start||w>L.site.end||o<L.maneuverWidth||o>L.width(w)+1e-8)errors.push(b.id+':outside');for(const z of L.zones)if(Math.abs(b.world-z.world)<(b.length/2+z.halfLength)&&Math.abs(b.offset-z.offset)<(b.width/2+z.halfWidth))errors.push(b.id+':zone:'+z.id);}
 const overlap=(a,b)=>Math.abs(a.world-b.world)<(a.length+b.length)/2-1e-8&&Math.abs(a.offset-b.offset)<(a.width+b.width)/2-1e-8;
 const mounted=(base,item)=>base.id.startsWith('island-')&&/^(pump|support-|bollard-)/.test(item.id)&&item.bottom===base.bottom+base.height&&Math.abs(base.world-item.world)+item.length/2<=base.length/2+1e-8&&Math.abs(base.offset-item.offset)+item.width/2<=base.width/2+1e-8;
 for(let i=0;i<solid.length;i++)for(let j=i+1;j<solid.length;j++)if(overlap(solid[i],solid[j])&&!mounted(solid[i],solid[j])&&!mounted(solid[j],solid[i]))errors.push(solid[i].id+':overlap:'+solid[j].id);
 if(L.release&&L.station){for(const b of solid.filter(b=>/^(pump|support-|bollard-)/.test(b.id)))if(solid.filter(a=>mounted(a,b)).length!==1)errors.push(b.id+':missing-island');}
 for(const b of solid)for(const p of L.parking)if(overlap(b,{...p,length:(p.halfLength??26)*2,width:(p.halfWidth??.20)*2}))errors.push(b.id+':parking-overlap');
 const roof=P.objects.find(b=>b.id==='canopy');if(roof){for(const b of P.objects.filter(b=>b.id.startsWith('pump')||b.id.startsWith('support-'))){if(Math.abs(b.world-roof.world)+b.length/2>roof.length/2+1e-8||Math.abs(b.offset-roof.offset)+b.width/2>roof.width/2+1e-8)errors.push(b.id+':outside-canopy');}for(const b of solid.filter(b=>b.id.startsWith('shop-')||b.id==='garage'))if(overlap(roof,b))errors.push(b.id+':canopy-overlap');}
 return errors;}
const api=Object.freeze({units,plan,corners,faces,clipNear,point,projectPlan,validatePlan});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushRoadsideProjection=api;
})(globalThis);
