// T1-SG-1.5 analytic projection core. Experimental; not connected to active renderer.
export const DIM=Object.freeze({length:4073,width:1611,height:1382,wheelbase:2424,frontOverhang:603,rearOverhang:1046,frontTrack:1349,rearTrack:1305});
export const SCALE=349/2424,W=600,H=256,GROUND=240,STOCK=660,TREAD=175;
export const VIEWS=Object.freeze(['side-90','front-00','front-05','front-10','rear-00','rear-05','rear-10','rear-15','rear-20']);
const X0=-DIM.length/2,X1=DIM.length/2,XF=X0+DIM.frontOverhang,XR=XF+DIM.wheelbase,Z=DIM.width/2;
export function view(id){if(!VIEWS.includes(id))throw new RangeError('unknown view');const rear=id.startsWith('rear'),yaw=Number(id.slice(-2))*Math.PI/180;return {id,rear,yaw,s:Math.sin(yaw),c:Math.cos(yaw),sign:rear?-1:1};}
export function point(v,x,z,h){const u=v.sign*x;return [300+SCALE*(u*v.s+z*v.c),GROUND-SCALE*h,u*v.c-z*v.s];}
export function layout(id,diameter=STOCK,lowering=0){
 if(!Number.isFinite(diameter)||diameter<560||diameter>700||!Number.isFinite(lowering)||lowering<0||lowering>140)throw new RangeError('wheel geometry');
 const v=view(id),radius=diameter/2,r=radius*SCALE,bodyDy=(STOCK/2-radius+lowering)*SCALE,wheels=[];
 for(const [axle,x,track] of [['F',XF,DIM.frontTrack],['R',XR,DIM.rearTrack]])for(const [side,sgn] of [['L',-1],['R',1]]){
 const z=sgn*track/2,p=point(v,x,z,radius),nearEnd=v.rear?'R':'F';
 const visible=id==='side-90'?sgn===1:v.s<1e-6?axle===nearEnd:true;
 wheels.push({id:axle+side,x:p[0],y:p[1],depth:p[2],contactY:GROUND,radius:r,faceRadiusX:r*v.s,treadWidth:TREAD*SCALE*v.c,faceSign:sgn,visible});
 }
 return {id,bodyDy,groundY:GROUND,wheels:wheels.sort((a,b)=>b.depth-a.depth),projectedWidth:SCALE*(DIM.length*v.s+DIM.width*v.c),projectedHeight:DIM.height*SCALE,exhaustAnchor:point(v,X1-105,-Z*.58,210)};
}
