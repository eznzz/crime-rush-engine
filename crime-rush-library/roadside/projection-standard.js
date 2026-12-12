/* Phase 5C: road-aligned architectural reference, not live collision geometry. */
(function(root){'use strict';
const S=typeof module==='object'&&module.exports?require('./service-model.js'):root.CrimeRushRoadsideService;
const units=Object.freeze({longitudinal:'engine-world',lateral:'road-half-width',vertical:'reference-screen-pixels-at-q1',horizonRatio:.62,nearDepth:1});
const box=(id,world,offset,length,width,height,bottom=0,solid=true)=>Object.freeze({id,world,offset,length,width,height,bottom,solid});
function plan(L){
 const w=L.site.world,o=2.00,outer=L.width(w),c=L.configuration,objects=[];
 if(c.hasFuel){
  const roof=box('canopy',w-70,o,148,1.52,20,180,false);objects.push(roof);
  // All four feet and roof corners share the same coordinates.
  for(const a of [-1,1])for(const b of [-1,1])objects.push(box('support-'+a+'-'+b,w-70+a*70,o+b*.70,8,.08,180));
  objects.push(box('pump',w-70,2.30,24,.22,72));
  const big=c.shopType==='big';objects.push(box(big?'shop-big':'shop-small',w-190,outer-.72,big?176:108,big?1.18:.88,big?150:120));
  objects.push(box('pylon',L.site.start-65,.75,12,.20,250));
 }
 if(c.hasService)objects.push(box('garage',w+(c.hasFuel?200:0),outer-.72,c.hasFuel?164:200,1.18,150));
 return Object.freeze({configuration:c,objects:Object.freeze(objects),zones:L.zones,parking:L.parking,site:L.site});
}
function corners(b,height=0){const a=b.world-b.length/2,d=b.world+b.length/2,l=b.offset-b.width/2,r=b.offset+b.width/2;return [[a,l,height],[d,l,height],[d,r,height],[a,r,height]];}
function faces(b){const floor=corners(b,b.bottom),top=corners(b,b.bottom+b.height);return [{id:'roof',points:top},{id:'underside',points:[...floor].reverse()},...['road','far','outer','near'].map((id,i)=>({id,points:[floor[i],floor[(i+1)%4],top[(i+1)%4],top[i]]}))];}
// Clip in world coordinates before perspective division. UV interpolation is
// reserved for renderer phase; these reference polygons carry geometry only.
function clipNear(points,distance,near=units.nearDepth){const edge=distance+near,out=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],ina=a[0]>=edge,inb=b[0]>=edge;if(ina)out.push(a);if(ina!==inb){const t=(edge-a[0])/(b[0]-a[0]);out.push(a.map((x,j)=>x+(b[j]-x)*t));}}return out;}
function point(p,{distance,project,geometry}){const [w,o,h]=p,z=w-distance;if(z<units.nearDepth-1e-8)throw Error('Vertex behind near plane');const q=project(z),g=geometry(w);return {x:q.center+q.half*(g.outer+o),y:q.y-h*q.q,z,q:q.q};}
function projectPlan(P,frame){return P.objects.flatMap(b=>faces(b).flatMap(f=>{const clipped=clipNear(f.points,frame.distance);return clipped.length<3?[]:[{object:b.id,face:f.id,points:clipped.map(p=>point(p,frame))}];}));}
function validatePlan(L,P=plan(L)){const errors=[];const solid=P.objects.filter(b=>b.solid&&b.id!=='pylon');for(const b of solid){for(const [w,o] of corners(b))if(w<L.site.start||w>L.site.end||o<L.maneuverWidth||o>L.width(w)+.22)errors.push(b.id+':outside');for(const z of L.zones)if(Math.abs(b.world-z.world)<(b.length/2+z.halfLength)&&Math.abs(b.offset-z.offset)<(b.width/2+z.halfWidth))errors.push(b.id+':zone:'+z.id);}
 return errors;}
const api=Object.freeze({units,plan,corners,faces,clipNear,point,projectPlan,validatePlan});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushRoadsideProjection=api;
})(globalThis);
