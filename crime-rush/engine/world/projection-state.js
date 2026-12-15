/* Independent road projection and per-frame geometry cache. No DOM or globals. */
(function(root){'use strict';
function create({maxEntries=16000}={}){
 if(!Number.isSafeInteger(maxEntries)||maxEntries<0)throw Error('Invalid projection cache limit');
 let frame=null;const geometries=new Map(),projections=new Map();
 function prepare(value){
  if(!value||![value.distance,value.width,value.height,value.horizon].every(Number.isFinite)||value.width<=0||value.height<=0||!value.layout?.at||value.curve&&!value.curvature?.project)throw Error('Invalid projection frame');
  frame={...value};geometries.clear();projections.clear();
 }
 function ready(){if(!frame)throw Error('Projection not prepared');return frame;}
 function compute(world){const {layout,segments,motorway}=ready();return geometryAt(layout,segments,motorway,world);}

 function geometry(world){if(geometries.has(world))return geometries.get(world);const g=compute(world);if(geometries.size<maxEntries)geometries.set(world,g);return g;}
 function project(z){
  if(projections.has(z))return projections.get(z);
  const f=ready(),q=1/(1+z/155),half=600*q,anchor=(f.motorway||f.segments)?geometry(f.distance+z).anchor:0;
  const p=f.curve?f.curvature.project(f.curve,z,f.width,f.horizon,f.height,anchor):{q,y:f.horizon+(f.height-f.horizon)*q,half,center:f.width/2+28*Math.sin(f.distance/800+z/700)*q*(1-q)+half*anchor};
  if(projections.size<maxEntries)projections.set(z,p);return p;
 }
 function horizonX(){const f=ready();return f.curve?f.curvature.vanishing(f.curve,f.width):f.width/2;}
 function clear(){frame=null;geometries.clear();projections.clear();}
 return Object.freeze({prepare,geometry,project,horizonX,clear,stats:()=>({geometries:geometries.size,projections:projections.size})});
}
function geometryAt(L,segments,motorway,world){
  if(!segments)return L.at(world,motorway);
  let i=segments.length-1;while(i>0&&world<segments[i].world)i--;const s=segments[i];
  if(s.environment!=='motorway')return {...L.at(world,false),shoulder:1,rail:1};
  const end=segments[i+1]?.world??Infinity,g=L.at(world),smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);},factor=Math.min(smooth((world-s.world)/2400),smooth((end-world)/2400)),level=g.level*factor,median=.23*Math.min(1,level),extra=.5*Math.max(0,level-1),outer=median+1+extra,innerRail=median-.085*Math.min(1,level);
  return {...g,level,median,inner:median,outer,extra,innerRail,anchor:-(median+outer)/2*Math.min(1,level),shoulder:outer+.22*Math.min(1,level),rail:outer+.28*Math.min(1,level)};
}
// Canonical road projection calibration; independent of sprite dimensions.
const api=Object.freeze({create,geometryAt,vehicleReferenceHeight:204});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushProjectionState=api;
})(globalThis);
