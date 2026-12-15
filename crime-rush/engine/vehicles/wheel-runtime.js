/* Shared wheel geometry, axle phase and projected drawing; existing raster backend is retained. */
(function(root){'use strict';
const raster=typeof module==='object'&&module.exports?require('./side-wheels.js'):root.CrimeRushSideWheels;
if(!raster)throw Error('Wheel raster backend unavailable');
const axes=Object.freeze([['front','F'],['rear','R']].map(Object.freeze));
function options(wheels,view,w){const {front,rear,...style}=wheels,axis=w.id[0]==='F'?front:rear;return {...style,...axis,outwardOffsetMm:view.outwardOffsetMm??axis.outwardOffsetMm};}
function validateAxles(wheels){for(const [axis] of axes){const a=wheels?.[axis];if(!a||!Number.isFinite(a.rimDiameterInch)||!Number.isFinite(a.tireOuterDiameterMm)||!Number.isFinite(a.tireWidthMm)||a.tireWidthMm<135||a.tireWidthMm>325||!Number.isFinite(a.outwardOffsetMm)||a.outwardOffsetMm< -40||a.outwardOffsetMm>120)throw Error('Неверные параметры оси '+axis);raster.normalize({...wheels,...a});}}
function geometry(wheels,view,profile){const {pixelsPerMm,referenceRadiusPx,referenceDiameterMm,neutralWidthMm}=profile;return view.wheels.map(w=>{const config=options(wheels,view,w),project=w.treadFactor??Math.sqrt(1-w.face*w.face),factor=w.referenceRadius/referenceRadiusPx,r=w.referenceRadius*config.tireOuterDiameterMm/referenceDiameterMm,tread=config.tireWidthMm*pixelsPerMm*factor*project,x=w.x+w.dir*(config.outwardOffsetMm+(config.tireWidthMm-neutralWidthMm)/2)*pixelsPerMm*factor*project;return {...w,x,r,rx:r*w.face,tread,config,y:w.ground-r};}).sort((a,b)=>a.depth-b.depth);}
// Road-aligned wheel centres, derived from canonical views, not the current camera or yaw frame.
function validateContactViews(model,profile){
 for(const id of profile.views){const view=model.views[id],raw=view.wheels,projected=geometry(model.wheels,view,profile.wheelProjection);
  if(id===profile.wheelProjection.sideView){if(raw.length!==2||raw.filter(w=>w.id.startsWith('F')).length!==1||raw.filter(w=>w.id.startsWith('R')).length!==1||Math.abs(projected[0].x-projected[1].x)<1)throw Error('Неверная база колёс: '+id);continue;}
  const axle=id.startsWith('front-')?'F':'R',l=raw.find(w=>w.id===axle+'L'),r=raw.find(w=>w.id===axle+'R'),pl=projected.find(w=>w.id===axle+'L'),pr=projected.find(w=>w.id===axle+'R');
  if(!l||!r||id.endsWith('-00')&&raw.length!==2||Math.abs(l.x-r.x)<1||Math.abs(pl.x-pr.x)<1||Math.sign(l.x-r.x)!==Math.sign(pl.x-pr.x))throw Error('Неверная колея ракурса: '+id);
 }
 return contactGeometry(model,profile);
}
// Backing is anchored to the neutral body opening, not the moving tire. Use
// actual silhouette columns so the cavity does not extend beyond the body.
function archPixels(body,width,height,view,profile){
 const out=new Uint8ClampedArray(width*height*4),bottom=new Int16Array(width).fill(-1);
 for(let x=0;x<width;x++)for(let y=height-1;y>=0;y--)if(body[(y*width+x)*4+3]>=128){bottom[x]=y;break;}
 for(const wheel of view.wheels){
  // End-on tires do not expose a side wheel opening.
  if(wheel.face<.08)continue;
  const r=wheel.referenceRadius,half=r*wheel.face+Math.sqrt(1-wheel.face*wheel.face)*profile.neutralWidthMm*profile.pixelsPerMm*(r/profile.referenceRadiusPx)/2+Math.max(3,r*.18),left=Math.max(0,Math.floor(wheel.x-half)),right=Math.min(width-1,Math.ceil(wheel.x+half));
  // Require opaque shoulders on BOTH sides of the opening. Never extrapolate a sill from one side.
  const top=Math.max(0,Math.floor(wheel.ground-r*2.12)),limit=Math.min(height-1,Math.floor(wheel.ground-r*.22));
  for(let x=left;x<=right;x++){if(bottom[x]<top||bottom[x]>=limit)continue;const u=(x-wheel.x)/half;if(Math.abs(u)>=1)continue;
   const cap=Math.max(top,Math.round(wheel.ground-r-r*Math.sqrt(1-u*u)));
   for(let y=Math.max(cap,bottom[x]+1);y<=limit;y++){
    let l=x-1,q=x+1;while(l>=left&&body[(y*width+l)*4+3]<128)l--;while(q<=right&&body[(y*width+q)*4+3]<128)q++;
    // Fill only a bounded concavity within the actual opaque row, not the exterior silhouette.
    if(l<left||q>right)continue;const i=(y*width+x)*4;if(body[i+3])continue;out[i]=35;out[i+1]=39;out[i+2]=43;out[i+3]=255;
   }
  }
 }return out;}
// Model-specific cavity extraction: close only a wheel opening with actual
// body shoulders, using the lower silhouette and a local sill chord.
// No backing for an end-on wheel or an unbounded exterior gap.
function silhouetteArchPixels(body,width,height,view,profile){
 const out=new Uint8ClampedArray(width*height*4),bottom=new Int16Array(width).fill(-1);
 for(let x=0;x<width;x++)for(let y=height-1;y>=0;y--)if(body[(y*width+x)*4+3]>=128){bottom[x]=y;break;}
 for(const wheel of view.wheels){
  if(wheel.face<.08)continue;
  const r=wheel.referenceRadius,half=r*wheel.face+Math.sqrt(1-wheel.face*wheel.face)*profile.neutralWidthMm*profile.pixelsPerMm*(r/profile.referenceRadiusPx)/2+r*.35;
  const lo=Math.max(0,Math.floor(wheel.x-half)),hi=Math.min(width-1,Math.ceil(wheel.x+half)),mid=Math.round(wheel.x);
  if(mid<=lo||mid>=hi)continue;
  const top=wheel.ground-r*2.25,lower=wheel.ground-r*.18;
  let l=-1,q=-1;
  for(let x=lo;x<mid;x++)if(bottom[x]>=top&&bottom[x]<=lower&&(l<0||bottom[x]>bottom[l]))l=x;
  for(let x=mid+1;x<=hi;x++)if(bottom[x]>=top&&bottom[x]<=lower&&(q<0||bottom[x]>bottom[q]))q=x;
  if(l<0||q<0||q-l<4)continue;
  for(let x=l+1;x<q;x++){
   const sill=Math.floor(bottom[l]+(bottom[q]-bottom[l])*(x-l)/(q-l));
   if(bottom[x]<top||bottom[x]>=sill-1)continue;
   for(let y=bottom[x]+1;y<=sill;y++){
    const k=(y*width+x)*4;if(body[k+3])continue;
    let a=x-1,b=x+1;while(a>=l&&body[(y*width+a)*4+3]<128)a--;while(b<=q&&body[(y*width+b)*4+3]<128)b++;
    if(a<l||b>q)continue;
    out[k]=35;out[k+1]=39;out[k+2]=43;out[k+3]=255;
   }
  }
 }
 return out;
}
// Individually traced polygons in original sprite coordinates. Only transparent
// pixels inside a bounded opening may receive backing; opaque artwork is immutable.
function validateArchMask(polygons,width=600,height=256,wheelIds=null){
 const bound=Array.isArray(polygons)?polygons.filter(p=>!Array.isArray(p)):[];if(bound.length){const seen=new Set();for(const p of bound){if(!p||!['FL','FR','RL','RR'].includes(p.wheelId)||seen.has(p.wheelId)||wheelIds&&!wheelIds.has(p.wheelId)||!Array.isArray(p.points)||p.points.length<3||p.points.length>5)throw Error('Invalid wheel arch binding');seen.add(p.wheelId);const q=p.points;validateArchMask([q],width,height);if(new Set(q.map(x=>x.join(','))).size!==q.length||Math.abs(q.reduce((a,x,i)=>{const y=q[(i+1)%q.length];return a+x[0]*y[1]-y[0]*x[1];},0))<1)throw Error('Degenerate arch polygon');const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);for(let i=0;i<q.length;i++)for(let j=i+2;j<q.length;j++){if(i===0&&j===q.length-1)continue;const a=q[i],b=q[(i+1)%q.length],c=q[j],d=q[(j+1)%q.length];if(cross(a,b,c)*cross(a,b,d)<=0&&cross(c,d,a)*cross(c,d,b)<=0&&Math.max(Math.min(a[0],b[0]),Math.min(c[0],d[0]))<=Math.min(Math.max(a[0],b[0]),Math.max(c[0],d[0]))&&Math.max(Math.min(a[1],b[1]),Math.min(c[1],d[1]))<=Math.min(Math.max(a[1],b[1]),Math.max(c[1],d[1])))throw Error('Self-intersecting arch polygon');}}validateArchMask(polygons.filter(Array.isArray),width,height);if(polygons.length>4)throw Error('Too many arch masks');return polygons;}

 if(!Array.isArray(polygons)||polygons.length>4||polygons.some(p=>!Array.isArray(p)||p.length<3||p.length>32||p.some(q=>!Array.isArray(q)||q.length!==2||!q.every(Number.isInteger)||q[0]<0||q[0]>=width||q[1]<0||q[1]>=height)))throw Error('Invalid manual arch mask');
 return polygons;
}
function manualArchPixels(body,width,height,polygons,{sealEdges=false}={}){
 validateArchMask(polygons,width,height);
 const out=new Uint8ClampedArray(width*height*4);
 for(const entry of polygons){
  const polygon=Array.isArray(entry)?entry:entry.points;
  const left=Math.min(...polygon.map(p=>p[0])),right=Math.max(...polygon.map(p=>p[0])),top=Math.min(...polygon.map(p=>p[1])),bottom=Math.max(...polygon.map(p=>p[1]));
  for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
   let inside=false;for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){const [ax,ay]=polygon[i],[bx,by]=polygon[j];if((ay>y+.5)!==(by>y+.5)&&x+.5<(bx-ax)*(y+.5-ay)/(by-ay)+ax)inside=!inside;}
   const k=(y*width+x)*4;if(!inside||(sealEdges?body[k+3]===255:body[k+3]!==0))continue;
   out[k]=35;out[k+1]=39;out[k+2]=43;out[k+3]=255;
  }
 }
 return out;
}
// Transfer the accepted side-view backing relative to the two wheel hubs.
// Preserve source artwork and never extend the reference mask below its sill.
function transferSideArchPixels(reference,body,width,height,referenceWheels,wheels){
 const out=new Uint8ClampedArray(width*height*4);
 for(const wheel of wheels){
  const origin=referenceWheels.find(w=>w.id===wheel.id);if(!origin)continue;
  const dx=Math.round(wheel.x-origin.x),dy=Math.round(wheel.ground-origin.ground);
  for(let y=0;y<height;y++)for(let x=Math.max(0,Math.floor(origin.x-origin.referenceRadius*1.5));x<Math.min(width,Math.ceil(origin.x+origin.referenceRadius*1.5));x++){
   const k=(y*width+x)*4;if(!reference[k+3])continue;
   const tx=x+dx,ty=y+dy;if(tx<0||tx>=width||ty<0||ty>=height)continue;
   const j=(ty*width+tx)*4;if(body[j+3])continue;
   out.set(reference.subarray(k,k+4),j);
  }
 }
 return out;
}
// Side-only cavity backing: calibrated sill chord and continuous opaque spans.
// Drawn BEHIND the untouched source, including a small overlap under its alpha edge.
// The local lower silhouette must meet the sill on both sides; no exterior fill.
function solidSideArchPixels(body,width,height,openings){
 const out=new Uint8ClampedArray(width*height*4);
 for(const {left,right,top,sill} of openings){
  if(![left,right,top,sill].every(Number.isInteger)||left<0||right>=width||top<0||sill>=height||left>=right||top>=sill)throw Error('Invalid side arch opening');
  // Locate the connected transparent opening at the sill, starting at its center.
  const mid=Math.round((left+right)/2),alpha=(x,y)=>body[(y*width+x)*4+3];
  let l=mid,r=mid;
  if(alpha(mid,sill)>=128)continue;
  while(l>left&&alpha(l-1,sill)<128)l--;
  while(r<right&&alpha(r+1,sill)<128)r++;
  // Include one column under each body shoulder to seal antialiased seams.
  l=Math.max(left,l-1);r=Math.min(right,r+1);
  for(let x=l;x<=r;x++){
   let roof=-1;
   for(let y=sill;y>=top;y--)if(alpha(x,y)>=128){roof=y;break;}
   if(roof<0)continue;
   for(let y=Math.max(top,roof-2);y<=sill;y++){
    const k=(y*width+x)*4;out[k]=35;out[k+1]=39;out[k+2]=43;out[k+3]=255;
   }
  }
 }
 return out;
}
function contactGeometry(model,profile){const p=profile.contactProjection;if(!p||!['referenceTrackPx','referenceHalfTrackLane','referenceWheelbasePx','referenceWheelbaseWorld'].every(k=>Number.isFinite(p[k])&&p[k]>0))throw Error('Invalid contact projection');
 const track=id=>{const w=geometry(model.wheels,model.views[id],profile.wheelProjection);if(w.length!==2)throw Error('Invalid axle contact geometry');return Math.abs(w[0].x-w[1].x);};
 const side=geometry(model.wheels,model.views[profile.wheelProjection.sideView],profile.wheelProjection),f=side.find(w=>w.id.startsWith('F')),r=side.find(w=>w.id.startsWith('R'));if(!f||!r)throw Error('Missing wheelbase geometry');
 const wheelbaseWorld=Math.abs(f.x-r.x)/p.referenceWheelbasePx*p.referenceWheelbaseWorld,frontHalfTrackLane=track('front-00')/p.referenceTrackPx*p.referenceHalfTrackLane,rearHalfTrackLane=track('rear-00')/p.referenceTrackPx*p.referenceHalfTrackLane;
 if(![wheelbaseWorld,frontHalfTrackLane,rearHalfTrackLane].every(v=>Number.isFinite(v)&&v>0)||wheelbaseWorld>200||frontHalfTrackLane>.5||rearHalfTrackLane>.5)throw Error('Invalid wheel contacts');return Object.freeze({wheelbaseWorld,frontHalfTrackLane,rearHalfTrackLane});
}
function advancePhases(phase,wheels,kmh,dt){return Object.fromEntries(axes.map(([axis,key])=>[key,raster.advance(phase[key],kmh,dt,wheels[axis].tireOuterDiameterMm)]));}
function cornerRadius(profile,view,width,radius){const p=profile.straightTireRounding;if(!p?.views.includes(view)||width<=0||radius<=0)return 0;return Math.min(p.maxPx,width*p.widthRatio,radius*p.radiusRatio,width/2,radius);}
// The original fillRect already supplies edge coverage. Extend the clip outside
// the straight edges so fractional wheel coordinates are not antialiased twice.
// Only the four corner arcs intersect the original painted band.
function roundedBand(ctx,x,y,w,h,r){const p=2;ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+r,y-p);ctx.lineTo(x+w-r,y-p);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w+p,y+r);ctx.lineTo(x+w+p,y+h-r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+w-r,y+h+p);ctx.lineTo(x+r,y+h+p);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x-p,y+h-r);ctx.lineTo(x-p,y+r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();}
// Bounded shared angular geometry: 2 styles x 32 pitch phases x 2 detail levels.
// No canvas, vehicle ID, dimensions or position in the cache key.
const treadBins=32,treadMaxEntries=128,treadPlans=new Map(),arc=Array.from({length:17},(_,i)=>{const a=-Math.PI/2+i*Math.PI/16;return [Math.sin(a),Math.cos(a)];});
let treadHits=0,treadMisses=0;
function treadPlan(style,phase,detail){
 const pitch=Math.PI*2/(style==='T02'?32:36),cycle=((phase%pitch)+pitch)%pitch/pitch,bin=Math.round(cycle*treadBins)%treadBins,key=style+'|'+bin+'|'+Number(detail);
 if(treadPlans.has(key)){treadHits++;return treadPlans.get(key);}
 const point=(u,a)=>[u,Math.sin(a),Math.cos(a)],segment=(u,a,v,z)=>[point(u,a),point(v,z)],rows=[];
 for(let a=-Math.PI/2+bin/treadBins*pitch;a<Math.PI/2-1e-12;a+=pitch){
  const z=Math.min(Math.PI/2,a+pitch*.28),m=Math.min(Math.PI/2,a+pitch*.12),h=Math.min(Math.PI/2,a+pitch*.13),hz=Math.min(Math.PI/2,z+pitch*.13);
  rows.push({dark:[segment(.06,a,.29,z),segment(.29,z,.48,m),segment(.52,m,.71,z),segment(.71,z,.94,a)],light:detail?[segment(.08,h,.27,hz),segment(.73,hz,.92,h)]:[]});
 }
 const plan={grooves:style==='T02'?[.25,.5,.75]:[.30,.70],rows};treadPlans.set(key,plan);treadMisses++;return plan;
}
function treadStats(){return {entries:treadPlans.size,hits:treadHits,misses:treadMisses,maxEntries:treadMaxEntries,phaseBins:treadBins};}
const wheelLevels=Object.freeze([{phases:24,maxSize:192},{phases:16,maxSize:64},{phases:8,maxSize:32},{phases:1,maxSize:16}].map(Object.freeze));
function wheelLOD(radius,scale=null){const diameter=radius*2*scale;return scale===null||!Number.isFinite(scale)||scale<=0||diameter>=64?0:diameter>=32?1:diameter>=16?2:3;}
function textureOptions(r,level){const l=wheelLevels[level];return {size:Math.max(16,Math.min(l.maxSize,Math.round(r*2))),phases:l.phases};}
function createRenderer(profile,opts={}){const renderer=raster.createRenderer(opts);
const oval=(ctx,x,y,rx,ry,c)=>{if(rx<=0||ry<=0)return;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
// Project angular coordinates on the visible half of the tire cylinder.
// The near face is opaque and painted last; the far shoulder curves with yaw.
function movingTread(ctx,l,y,b,r,rx,outward,phase,speed,style,level){
 if(b<2||r<3||level===3)return;
 const velocity=Math.abs(speed||0),detail=level===0&&r>=15&&velocity<30,plan=treadPlan(style,level===2?Math.round(phase*8/(Math.PI*2))*Math.PI*2/8:phase,detail);
 const point=(u,s,c)=>rx<=.5?[l+Math.min(b-Math.min(2,b/2),Math.max(Math.min(2,b/2),b*u)),y+Math.max(-r+3,Math.min(r-3,r*s))]:[l+b*u-outward*rx*c,y+r*s];
 const emit=(p,move)=>{const q=point(...p);if(move)ctx.moveTo(...q);else ctx.lineTo(...q);};
 ctx.save();
 if(rx>.5){ctx.beginPath();for(let i=0;i<arc.length;i++)emit([0,...arc[i]],i===0);for(let i=arc.length-1;i>=0;i--)emit([1,...arc[i]],false);ctx.closePath();ctx.clip();}
 ctx.globalAlpha*=velocity>=30?.18:velocity>0?.36:.78;
 const width=Math.max(.55,Math.min(1.3,b*.045));ctx.lineWidth=width;ctx.strokeStyle='#111416';
 for(const u of plan.grooves){ctx.beginPath();for(let i=0;i<arc.length;i++)emit([u,...arc[i]],i===0);ctx.stroke();}
 // Keep original compositing order, including overlapping groove highlights.
 for(const [index,row] of plan.rows.entries()){if(level===2&&index%2)continue;for(const [p,q] of row.dark){ctx.beginPath();emit(p,true);emit(q,false);ctx.stroke();}
 if(row.light.length){ctx.strokeStyle='#46494b';ctx.lineWidth=.55;for(const [p,q] of row.light){ctx.beginPath();emit(p,true);emit(q,false);ctx.stroke();}ctx.strokeStyle='#111416';ctx.lineWidth=width;}}
 ctx.restore();
}
function projectedRim(ctx,o,x,y,rx,r,phase,speed,level){if(!(rx>.5))return;const k=o.rimDiameterInch*25.4/o.tireOuterDiameterMm,{size,phases}=textureOptions(r,level),texture=renderer.texture(o,{size,phase,speedKmh:speed,phases}),crop=size*k;ctx.save();ctx.beginPath();ctx.ellipse(x,y,rx*k,r*k,0,0,Math.PI*2);ctx.clip();ctx.imageSmoothingEnabled=false;ctx.drawImage(texture,(size-crop)/2,(size-crop)/2,crop,crop,x-rx*k,y-r*k,2*rx*k,2*r*k);ctx.restore();}
function drawProjected(ctx,w,id,phase,speed,level){const {x,y,radius:r,rx,tread,dir,config:o}=w;if(id===profile.sideView){renderer.draw(ctx,o,{x,y,radius:r,phase:typeof phase==='number'?phase:phase[w.id[0]],speedKmh:speed,textureSize:textureOptions(r,level).size,phases:wheelLevels[level].phases});return;}const wheelPhase=typeof phase==='number'?phase:(phase[w.id[0]]??0);const ax=x-dir*tread;const reverse=!!w.reverseFace!==!!w.innerFace,visibleX=reverse?ax:x,hiddenX=reverse?x:ax;const l=Math.min(x,ax),b=Math.abs(x-ax);oval(ctx,hiddenX,y,rx,r,'#292c2f');const corner=cornerRadius(profile,id,b,r);if(corner>0){ctx.save();roundedBand(ctx,l,y-r,b,2*r,corner);ctx.clip();}ctx.fillStyle='#292c2f';ctx.fillRect(l,y-r,b,2*r);if(corner>0)ctx.restore();/* Paint details strictly inside the band, independently of the corner clip. */const inset=Math.min(2,b/4);ctx.fillStyle='#3b3d40';ctx.fillRect(l+inset,y-r*.82,b-2*inset,Math.max(1,r*.08));ctx.fillStyle='#171a1c';ctx.fillRect(l+inset,y+r*.78,b-2*inset,r*.13);movingTread(ctx,l,y,b,r,rx,Math.sign(visibleX-hiddenX)||1,wheelPhase,speed,o.tireStyle,level);if(rx>.5){ctx.save();try{oval(ctx,visibleX,y,rx,r,'#222527');if(w.innerFace){const k=o.rimDiameterInch*25.4/o.tireOuterDiameterMm;oval(ctx,visibleX,y,rx*k,r*k,'#34383b');oval(ctx,visibleX,y,rx*k*.72,r*k*.72,'#202427');oval(ctx,visibleX,y,rx*k*.25,r*k*.25,'#565d61');return;}const k=o.rimDiameterInch*25.4/o.tireOuterDiameterMm;if(o.tireStyle==='T02'){oval(ctx,visibleX,y,rx*(k+(1-k)*.65),r*(k+(1-k)*.65),'#e6e6dc');oval(ctx,visibleX,y,rx*(k+(1-k)*.51),r*(k+(1-k)*.51),'#292c2f');}oval(ctx,visibleX,y,rx*k,r*k,o.rimColor);oval(ctx,visibleX,y,rx*k*.72,r*k*.72,'#596268');oval(ctx,visibleX,y,rx*k*.25,r*k*.25,'#9ba3a7');projectedRim(ctx,o,visibleX,y,rx,r,wheelPhase,speed,level);}finally{ctx.restore();}}}

function wheel(g,w,id,phase,speed,scale=null){const side=id===profile.sideView,outer=w.x+w.dir*w.tread/2;drawProjected(g,{...w,x:side?w.x:outer,radius:w.r,innerFace:!!w.innerFace},id,phase,speed,wheelLOD(w.r,scale));}

// Warm only the first useful variants. Never evict an existing raster during warmup.
async function warmup(model,{traffic=false,active=()=>true,yieldTask=()=>new Promise(resolve=>setTimeout(resolve,0))}={}){
 const limit=traffic?2:8,views=traffic?['rear-00','front-00','side-90','rear-turn-01','front-turn-01']:['rear-00','rear-turn-01','side-90','front-turn-01','front-00'];
 let attempted=0,generated=0,reused=0,skipped=0;
 const seen=new Set();
 for(const id of views){if(!model.views[id])continue;for(const wheel of geometry(model.wheels,model.views[id],profile)){
 if(!active()||attempted>=limit)return {attempted,generated,reused,skipped,cancelled:!active()};
 const level=traffic?2:0,options=textureOptions(wheel.r,level),key=JSON.stringify([raster.normalize(wheel.config),options]);
 if(id!==profile.sideView&&(wheel.innerFace||wheel.rx<=.5)){if(wheel.tread>=2)treadPlan(wheel.config.tireStyle,0,!traffic&&wheel.r>=15);continue;}
 if(seen.has(key))continue;seen.add(key);
 attempted++;const before=renderer.stats().misses;
 const image=renderer.texture(wheel.config,{...options,phase:0,speedKmh:traffic?80:0,warm:true});
 if(!image)skipped++;else if(renderer.stats().misses===before)reused++;else generated++;
 treadPlan(wheel.config.tireStyle,0,!traffic&&wheel.r>=15);
 await yieldTask();
 }}
 return {attempted,generated,reused,skipped,cancelled:!active()};
}
function warmVariant(w,id,phase=0,speed=0,scale=null){
 if(id!==profile.sideView&&(w.innerFace||w.rx<=.5))return 'not-needed';
 const level=wheelLOD(w.r,scale),before=renderer.stats().misses;
 const image=renderer.texture(w.config,{...textureOptions(w.r,level),phase,speedKmh:speed,warm:true});
 return !image?'skipped':renderer.stats().misses===before?'reused':'generated';
}
return Object.freeze({draw:wheel,warmup,warmVariant,clear:renderer.clear,stats:()=>({...renderer.stats(),tread:treadStats()})});
}
const api=Object.freeze({DESIGNS:raster.DESIGNS,TIRES:raster.TIRES,normalize:raster.normalize,sidewall:raster.sidewall,validateAxles,geometry,validateContactViews,contactGeometry,archPixels,silhouetteArchPixels,validateArchMask,manualArchPixels,transferSideArchPixels,solidSideArchPixels,advancePhases,cornerRadius,wheelLOD,createRenderer});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushWheelRuntime=api;
})(globalThis);
