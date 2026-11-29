/* Experimental ground-only road lighting. World-relative samples, no DOM or frame caches. */
(function(root){'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),finite=Number.isFinite;
function validate(p){if(!p||!finite(p.frontOffset)||p.frontOffset<0||!Number.isInteger(p.segments)||p.segments<4||p.segments>64||!Number.isInteger(p.edgeBands)||p.edgeBands<2||p.edgeBands>12)throw Error('Invalid road light profile');for(const k of ['low','high']){const s=p[k];if(!s||![s.range,s.nearWidth,s.farWidth,s.alpha].every(finite)||s.range<=0||s.nearWidth<=0||s.farWidth<s.nearWidth||s.alpha<0||s.alpha>1)throw Error('Invalid beam profile');}return p;}
function geometry(project,{lane,z,angle=0,mode,anchors,profile,roadBounds=()=>[-1,1]}){
 if(mode!=='low'&&mode!=='high')return [];
 validate(profile);if(typeof project!=='function'||![lane,z,angle].every(finite)||z<0||!Array.isArray(anchors)||anchors.length>2||anchors.some(a=>!finite(a)))throw Error('Invalid beam pose');
 const s=profile[mode],front=z+profile.frontOffset,turn=clamp(angle,-20,20)*Math.PI/180;
 // Road-relative steering approximation, not a physical ray trace.
 return anchors.map(anchor=>{const rows=[];for(let i=0;i<=profile.segments;i++){
  const t=i/profile.segments,depth=front+t*s.range,p=project(depth),bounds=roadBounds(depth);
  if(!p||![p.center,p.half,p.y].every(finite)||p.half<=0||!Array.isArray(bounds)||bounds.length!==2||!bounds.every(finite)||bounds[0]>=bounds[1])throw Error('Invalid beam projection');
  const center=lane+anchor+Math.tan(turn)*(depth-front)/600,halfWidth=s.nearWidth+(s.farWidth-s.nearWidth)*t;
  rows.push({z:depth,t,y:p.y,center:p.center+p.half*center,halfWidth:p.half*halfWidth,min:p.center+p.half*bounds[0],max:p.center+p.half*bounds[1]});
 }return rows;});
}
function ribbon(rows,fraction){const left=[],right=[];for(const r of rows){left.push([clamp(r.center-r.halfWidth*fraction,r.min,r.max),r.y]);right.push([clamp(r.center+r.halfWidth*fraction,r.min,r.max),r.y]);}return [...left,...right.reverse()];}
function draw(c,project,options){const beams=geometry(project,options);if(!beams.length)return {mode:options.mode,beams:0,range:0};const p=options.profile,s=p[options.mode];c.save();try{c.globalCompositeOperation='screen';for(const rows of beams){const near=rows[0],far=rows[rows.length-1];if(near.y<=far.y)continue;const g=c.createLinearGradient(0,near.y,0,far.y);g.addColorStop(0,'rgba(255,239,183,0)');g.addColorStop(.12,'rgba(255,239,183,1)');g.addColorStop(.52,'rgba(255,239,183,.72)');g.addColorStop(1,'rgba(255,239,183,0)');c.fillStyle=g;c.globalAlpha=1-Math.pow(1-s.alpha,1/p.edgeBands);for(let band=p.edgeBands;band>=1;band--){const points=ribbon(rows,band/p.edgeBands);c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();c.fill();}}}finally{c.restore();}return {mode:options.mode,beams:beams.length,range:s.range};}
const api=Object.freeze({validate,geometry,ribbon,draw});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushRoadLightProjection=api;
})(globalThis);
