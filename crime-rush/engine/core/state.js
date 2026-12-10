const CRIME_RUSH_GAME=new URLSearchParams(location.search).has('integration');
const I={},driveSurface=CrimeRushCanvasSurface.create(cv,I),c=driveSurface.context;let mode=0,paused=CRIME_RUSH_GAME,t=0,distance=0,x=.25*600*(211/249)/450,steer=0,steerInput=0,keys={};const BASE_W=CrimeRushWorld.width,H=CrimeRushWorld.height,hy=H*CrimeRushWorld.horizonRatio,depth=CrimeRushWorld.depth;let W=BASE_W;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const {poly,rect,img,sprite}=driveSurface;
// M412 has independently drawn turning silhouettes. Cache a ground footprint
// in source coordinates, then use the identical scale and mirror as the body.
