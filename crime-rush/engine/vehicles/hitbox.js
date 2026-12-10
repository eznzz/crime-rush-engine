/* Experimental, normalized road-plane footprint. Never changes collision policy. */
(function(root){'use strict';
const clone=v=>JSON.parse(JSON.stringify(v));
const defaults=()=>({schemaVersion:1,points:[[-.5,-1],[.5,-1],[.5,1],[-.5,1]]});
function validate(v){if(!v||v.schemaVersion!==1||!Array.isArray(v.points)||v.points.length<4||v.points.length>8||v.points.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||Math.abs(p[0])>2||Math.abs(p[1])>4))throw Error('Invalid experimental hitbox');const a=v.points,n=a.length;if(new Set(a.map(p=>p.join(','))).size!==n)throw Error('Duplicate hitbox vertex');const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);const direction=Math.sign(cross(a[0],a[1],a[2]));if(!direction)throw Error('Degenerate hitbox');for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(j===i||j===(i+1)%n)continue;if(direction*cross(a[i],a[(i+1)%n],a[j])<=1e-8)throw Error('Hitbox must be strictly convex');}return clone(v);}
function draw(ctx,points,color='#54e5a4',handles=false){ctx.save();ctx.strokeStyle=color;ctx.fillStyle=color+'22';ctx.lineWidth=1.5;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill();ctx.stroke();if(handles){ctx.fillStyle=color;for(const [x,y] of points)ctx.fillRect(x-4,y-4,8,8);}ctx.restore();}
// Road-plane coordinates: positive longitudinal coordinate points away from camera.
function footprint(hitbox,lane,z,halfWidth,halfLength,direction=1){return (hitbox??defaults()).points.map(([x,y])=>[lane+x*halfWidth*2*direction,z+y*halfLength*direction]);}
function separation(a,b){let gap=-Infinity;for(const poly of [a,b])for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy);if(!len)continue;const nx=-dy/len,ny=dx/len,pa=a.map(p=>p[0]*nx+p[1]*ny),pb=b.map(p=>p[0]*nx+p[1]*ny);gap=Math.max(gap,Math.min(...pb)-Math.max(...pa),Math.min(...pa)-Math.max(...pb));}return gap;}
function state(a,b){const metric=p=>p.map(([x,y])=>[x,y/100]);const gap=separation(metric(a),metric(b));return gap<=0?'contact':gap<=.06?'near':'clear';}
const colors={contact:'#ff6262',near:'#ffcf55',clear:'#54e5a4'};
const api=Object.freeze({defaults,validate,draw,footprint,separation,state,colors});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushHitbox=api;
})(globalThis);
