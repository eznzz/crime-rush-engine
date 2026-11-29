// Layered pixel-art shoulder. World-space noise keeps soil attached to the road.
window.RoadsideSoil=(()=>{
 const surface=window.CrimeRushSurfaceState,hash=surface.hash;
 function extent(z,side){return surface.shoulder(z,side).extent;}
 const gravelColors=['#494641','#a0927a','#6b6257','#b0a088'],grassColors=['#596432','#768246','#847866'];
 function draw(c,project,distance,depth,width){
  c.save();c.imageSmoothingEnabled=false;
  // Scanline bands follow the exact road projection, with independent irregular edges.
  const near=project(0),far=project(depth);
  for(let y=Math.ceil(far.y);y<=Math.floor(near.y);y++){
   const q=(y-far.y+far.q*(near.y-far.y)/(1-far.q))/((near.y-far.y)/(1-far.q));
   if(q<=0||q>1.001)continue;
   const z=Math.max(0,155*(1/q-1)),p=project(z),world=distance+z;if(window.CrimeRushEnvironment?.layerAt?.('soil',world,true)===false||DriveCrossroads.blocked(world))continue;
   for(const side of [-1,1]){
    const edge=p.center+side*p.half,g=surface.shoulder(world,side),span=g.extent*p.half;if(side<0?edge<0:edge>width)continue;
    const band=(a,b,color)=>{const x1=Math.round(edge+side*a),x2=Math.round(edge+side*b);if(x1===x2)return;c.fillStyle=color;c.fillRect(Math.min(x1,x2),y,Math.abs(x2-x1),1)};
    band(0,g.edgeEnd*p.half,'#514b46');
    band(g.edgeEnd*p.half,g.gravelEnd*p.half,'#807463');
    band(g.gravelEnd*p.half,span,'#6b6556');
    band(span,g.grassEnd*p.half,'#596432');
   }
  }
  // Scattered soil/gravel pixels and green islands soften the transition.
  const step=12,first=Math.floor(distance/step),last=Math.ceil((distance+Math.min(depth,155*(1/.075-1)))/step);
  for(let i=last;i>=first;i--)for(const side of [-1,1])for(let j=0;j<6;j++){
   const n=i*193+side*71+j*29,world=i*step+hash(n+1)*step,z=world-distance;
   if(z<0||z>depth||window.CrimeRushEnvironment?.layerAt?.('soil',world,true)===false||DriveCrossroads.blocked(world,15))continue;
   const p=project(z),q=p.q;if(q<.075)continue;
   if(p.center+side*p.half<-p.half*.3||p.center+side*p.half>width+p.half*.3)continue;
   const span=extent(world,side)*p.half,t=hash(n+2)*1.32;
   const x=p.center+side*(p.half+span*t),w=Math.max(1,Math.round((2+hash(n+3)*6)*q)),h=Math.max(1,Math.round((1+hash(n+4)*2)*q));
   const dx=side<0?Math.floor(x-w):Math.ceil(x);
   if(dx+w<0||dx>width)continue;
   const colors=t>.75?grassColors:gravelColors;
   c.globalAlpha=Math.min(.9,(q-.075)/.15);
   c.fillStyle=colors[Math.floor(hash(n+5)*colors.length)];c.fillRect(dx,Math.round(p.y),w,h);
  }
  c.restore();
 }
 return {draw};
})();
