// Small translucent exhaust puffs, separate from vehicle artwork.
window.DriveExhaust=(()=>{
 const anchors={rear:[681/950,686/730],'rear-10':[525/950,604/638],'rear-15':[435/950,545/576],'rear-20':[311/950,449/470]};
 const sprites=[
 ['.......','..gg...','.gllg..','gllllg.','.gllgg.','..gg...','.......'],
 ['........','...gg...','.ggllg..','glllllg.','gllllgg.','.ggllg..','..gg....','........'],
 ['.........','..gg.....','.gllgg...','glllllg..','.gllllgg.','..ggllg..','...ggg...','.........']
 ];
 const art=sprites.map(rows=>{const a=document.createElement('canvas');a.width=rows[0].length;a.height=rows.length;const c=a.getContext('2d');rows.forEach((row,y)=>[...row].forEach((p,x)=>{if(p==='.')return;c.fillStyle=p==='l'?'#e5e8e6':'#b9c1c0';c.globalAlpha=p==='l'?.8:.44;c.fillRect(x,y,1,1)}));return a});
 const particles=[];let timer=0;
 function update(dt,speed,gas,frame,px,dx,dy,dw,dh,groundY,calibration,explicitSource){
  for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.age+=dt;if(p.age>=p.life){particles.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;}
  if(speed<=0){timer=0;return;}
  const anchor=calibration?calibration.exhaust:anchors[frame.name];if(explicitSource===null||(!explicitSource&&!anchor))return;
  timer-=dt;if(timer>0)return;timer=(gas?.12:.23)+Math.random()*.12;
  const source=explicitSource?explicitSource.x:dx+anchor[0]*dw,y=explicitSource?explicitSource.y:dy+anchor[1]*dh,x=explicitSource?source:(frame.flip?2*px-source:source)+(frame.shear||0)*(y-(groundY??dy+dh));
  const dir=explicitSource?Math.cos(explicitSource.angleDeg*Math.PI/180):frame.name==='rear'?0:frame.flip?1:-1;
  particles.push({x,y:y+1,vx:dir*9+(Math.random()-.5)*7,vy:13+speed*.11,age:0,life:.38+Math.random()*.28,size:Math.max(2,dh*.035),sprite:Math.floor(Math.random()*art.length),alpha:gas?.46:.29});
 }
 function draw(c){c.save();c.imageSmoothingEnabled=false;for(const p of particles){const f=p.age/p.life,d=p.size*(1+f*2.1);c.globalAlpha=p.alpha*(1-f);c.drawImage(art[p.sprite],Math.round(p.x-d/2),Math.round(p.y-d/2),Math.max(1,Math.round(d)),Math.max(1,Math.round(d)));}c.restore();}

 const dust=[],dustCredit=new Map();
 function updateDust(dt,kmh,contacts,height,wet=0,heading=0){
  dt=Math.max(0,Math.min(.1,dt));
  for(let i=dust.length-1;i>=0;i--){const p=dust[i];p.age+=dt;if(p.age>=p.life){dust.splice(i,1);continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;}
  const active=new Set(contacts.map(p=>p.id));for(const id of dustCredit.keys())if(!active.has(id))dustCredit.delete(id);
  const power=Math.max(0,Math.min(1,kmh/65))*(1-Math.max(0,Math.min(1,wet))*.85);
  for(const point of contacts){let credit=(dustCredit.get(point.id)??0)+dt*36*power;while(credit>=1){credit--;if(dust.length>=120)break;const angle=(heading===0?-(point.side??1)*40:-heading*2.7)*Math.PI/180,velocity=height*(.18+Math.random()*.32);dust.push({x:point.x+(Math.random()-.5)*height*.045,y:point.y,vx:velocity*Math.sin(angle),vy:velocity*Math.cos(angle),age:0,life:.55+Math.random()*.35,size:Math.max(3,height*(.035+Math.random()*.035)),alpha:.65*power,dirt:Math.random()<.32});}dustCredit.set(point.id,Math.min(credit,1));}
 }
 function drawDust(c){c.save();try{c.imageSmoothingEnabled=false;for(const p of dust){const f=p.age/p.life,d=p.dirt?Math.max(1,p.size*.38*(1-.45*f)):p.size*(1+2.7*f),x=Math.round(p.x-d/2),y=Math.round(p.y-d/2),w=Math.max(1,Math.round(d));c.globalAlpha=p.alpha*(1-f);if(p.dirt){c.globalAlpha=Math.min(1,p.alpha*1.5)*(1-f);c.fillStyle='#735337';c.fillRect(x,y,w,Math.max(1,Math.round(w*.7)));continue;}c.fillStyle='#aa8c63';c.fillRect(x+Math.round(w*.15),y,w-Math.round(w*.3),w);c.fillRect(x,y+Math.round(w*.25),w,Math.max(1,Math.round(w*.5)));c.globalAlpha*=.45;c.fillStyle='#d5bc8e';c.fillRect(x+Math.round(w*.2),y+Math.round(w*.15),Math.max(1,Math.round(w*.45)),Math.max(1,Math.round(w*.35)));}}finally{c.restore();}}
 return {update,draw,updateDust,drawDust,dustSnapshot:()=>dust.map(p=>({...p}))};
})();
