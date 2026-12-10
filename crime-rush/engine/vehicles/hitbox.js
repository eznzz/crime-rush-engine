/* Experimental, normalized road-plane footprint. Never changes collision policy. */
(function(root){'use strict';
const clone=v=>JSON.parse(JSON.stringify(v));
const defaults=()=>({schemaVersion:1,points:[[-.5,-1],[.5,-1],[.5,1],[-.5,1]]});
function validate(v){if(!v||v.schemaVersion!==1||!Array.isArray(v.points)||v.points.length<4||v.points.length>8||v.points.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||Math.abs(p[0])>2||Math.abs(p[1])>4))throw Error('Invalid experimental hitbox');const a=v.points,n=a.length;if(new Set(a.map(p=>p.join(','))).size!==n)throw Error('Duplicate hitbox vertex');const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);const direction=Math.sign(cross(a[0],a[1],a[2]));if(!direction)throw Error('Degenerate hitbox');for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(j===i||j===(i+1)%n)continue;if(direction*cross(a[i],a[(i+1)%n],a[j])<=1e-8)throw Error('Hitbox must be strictly convex');}return clone(v);}
function draw(ctx,points,color='#54e5a4',handles=false){ctx.save();ctx.strokeStyle=color;ctx.fillStyle=color+'22';ctx.lineWidth=1.5;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill();ctx.stroke();if(handles){ctx.fillStyle=color;for(const [x,y] of points)ctx.fillRect(x-4,y-4,8,8);}ctx.restore();}
const api=Object.freeze({defaults,validate,draw});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushHitbox=api;
})(globalThis);
