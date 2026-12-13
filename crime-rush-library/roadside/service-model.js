// Roadside Service System 2.0: independent world-space design contract.
// Not activated by the live drive loop until sprite footprints and collision integration are accepted.
(function(root){'use strict';
const A=typeof module==='object'&&module.exports?require('../presets/motorway-assets.js'):root.CrimeRushMotorwayAssets;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
const rules=Object.freeze({speedLimit:20,reverseLimit:8,stopSpeed:.5,serviceHalfLength:24,serviceHalfWidth:.16,vehicleHalfWidth:.20,vehicleHalfLength:26});
const serviceZone=Object.freeze({maneuverWidth:1,throughOffset:.25,serviceOffset:.795,serviceZoneWidth:.36,serviceZoneLength:105,minOverlap:.60});
const ownerCalibration=Object.freeze({autoCanopy:true,canopyWidth:1.35,canopyLength:310,canopyHeight:280,canopyThickness:60,pumpWidth:.1,pumpLength:18,pumpHeight:110,pumpGapLongitudinal:150,pumpGapLateral:.82,supportWidth:.12,supportLength:6,edgeClearanceLongitudinal:40,edgeClearanceLateral:.18,smallShopHeight:240,bigShopHeight:240,garageHeight:240});
const architecture=Object.freeze({canopyOffset:1.55,canopyWidth:1.06,canopyLength:120,supportWidth:.12,supportLength:6,pumpOffset:1.21,pumpWidth:.22,pumpLength:24,facadeOffset:2.22,shopDelta:-220,garageDelta:200});
const calibrationFields=Object.freeze({canopyWidth:[.3,3,.01],canopyLength:[80,500,5],canopyHeight:[100,280,5],canopyThickness:[10,60,2],pumpWidth:[.05,.25,.01],pumpLength:[10,40,1],pumpHeight:[40,120,1],pumpGapLongitudinal:[60,240,5],pumpGapLateral:[.35,1.5,.01],supportWidth:[.02,.15,.01],supportLength:[3,16,1],edgeClearanceLongitudinal:[10,100,5],edgeClearanceLateral:[.03,.8,.01],smallShopHeight:[80,240,5],bigShopHeight:[80,240,5],garageHeight:[80,240,5]});
function calibrationDefaults(type){return {autoCanopy:false,canopyWidth:type==='big'?1.736:1.06,canopyLength:310,canopyHeight:180,canopyThickness:30,pumpWidth:.10,pumpLength:18,pumpHeight:72,pumpGapLongitudinal:150,pumpGapLateral:8/7.5,supportWidth:.05,supportLength:6,edgeClearanceLongitudinal:40,edgeClearanceLateral:.18,smallShopHeight:145,bigShopHeight:165,garageHeight:175};}
function validateCalibration(input,type){if(input===null||typeof input!=='object'||Array.isArray(input))throw Error('Invalid calibration');const p=calibrationDefaults(type);for(const [k,v] of Object.entries(input)){if(k==='autoCanopy'){if(typeof v!=='boolean')throw Error(k);p[k]=v;continue;}const range=calibrationFields[k];if(!Object.hasOwn(calibrationFields,k)||!Number.isFinite(v)||v<range[0]||v>range[1])throw Error('Invalid '+k);p[k]=v;}return Object.freeze(p);}
function fuelGeometry(configuration,w,calibration=null,release=false){if(!configuration.hasFuel)return null;const big=configuration.shopType==='big',rows=big?2:1,cols=2,p=calibration,step=p?.pumpGapLongitudinal??150,cross=p?.pumpGapLateral??8/7.5,pumpWidth=p?.pumpWidth??architecture.pumpWidth,pumpLength=p?.pumpLength??architecture.pumpLength,supportWidth=p?.supportWidth??architecture.supportWidth,supportLength=p?.supportLength??architecture.supportLength,extent=Math.max(pumpWidth,supportWidth)/2,first=p?.autoCanopy?1.02+p.edgeClearanceLateral+extent:architecture.pumpOffset,length=p?.autoCanopy?step+pumpLength+2*p.edgeClearanceLongitudinal:p?.canopyLength??310,width=p?.autoCanopy?(rows-1)*cross+2*(extent+p.edgeClearanceLateral):p?.canopyWidth??(big?1.736:1.06),offset=1.02+width/2,center=w-70+step/2,pumps=[],supports=[];
for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){const primary=row===0&&col===0;pumps.push(Object.freeze({id:primary?'pump':'pump-'+row+'-'+col,world:center+(col-(cols-1)/2)*step,offset:first+row*cross,length:pumpLength,width:pumpWidth,number:row*cols+col+1,primary}));}
// Two supports on the same longitudinal axis as each pair of pumps, at the inner thirds.
for(let row=0;row<rows;row++)for(const side of [-1,1])supports.push(Object.freeze({id:'support-'+row+'-'+side,world:center+side*step/6,offset:first+row*cross,length:supportLength,width:supportWidth}));
const islands=[],bollards=[];const foundationHeight=release?8:0;
if(release)for(let row=0;row<rows;row++){const axis=first+row*cross,protectionWidth=.035,postLength=4,postGap=6;islands.push(Object.freeze({id:'island-'+row,world:center,offset:axis,length:step+pumpLength+36,width:Math.max(pumpWidth,supportWidth)+.08,height:foundationHeight}));for(const pump of pumps.filter(b=>b.offset===axis))for(const side of [-1,1])bollards.push(Object.freeze({id:'bollard-'+pump.number+'-'+side,world:pump.world+side*(pump.length/2+postGap),offset:axis,length:postLength,width:protectionWidth,height:30}));}
return Object.freeze({world:center,offset,length,width,foundationHeight,islands:Object.freeze(islands),bollards:Object.freeze(bollards),canopyHeight:p?.canopyHeight??180,canopyThickness:p?.canopyThickness??20,pumpHeight:p?.pumpHeight??72,pumps:Object.freeze(pumps),supports:Object.freeze(supports)});}
function buildingGeometry(c,w,station,p=null){const big=c.shopType==='big',facade=station?station.offset+station.width/2+.4:2.22,length=big?176:108,width=big?1.18:.88;const shop=station?Object.freeze({id:big?'shop-big':'shop-small',world:station.world,offset:facade+width/2,length,width,height:big?(p?.bigShopHeight??150):(p?.smallShopHeight??120)}):null;const garage=c.hasService?Object.freeze({id:'garage',world:shop?shop.world+shop.length/2+60+82:w,offset:facade+.59,length:shop?164:200,width:1.18,height:p?.garageHeight??150}):null;return Object.freeze({facade,shop,garage});}
const configurations=Object.freeze(Object.fromEntries([['fuel-small',true,false,'small'],['fuel-big',true,false,'big'],['fuel-service-small',true,true,'small'],['fuel-service-big',true,true,'big'],['service-only',false,true,'none']].map(([id,hasFuel,hasService,shopType])=>[id,Object.freeze({id,hasFuel,hasService,shopType})])));
const fuelTypes=Object.freeze(Object.keys(configurations).filter(id=>configurations[id].hasFuel));
const weights=Object.freeze(Object.fromEntries(Object.entries({motorway:[15,30,20,35],town:[20,35,15,30],industrial:[20,10,40,30],village:[70,10,15,5],rural:[55,15,20,10],forest:[80,5,15,0]}).map(([k,v])=>[k,Object.freeze(v)])));
function chooseType(site,environment='rural',seed=1){if(site.asset==='motorway-service-area')return 'service-only';if(site.asset!=='motorway-fuel-station')throw Error('Invalid complex asset');let hash=2166136261;for(const c of String(seed)+':'+site.id+':'+site.world){hash=Math.imul(hash^c.charCodeAt(0),16777619);}let roll=(hash>>>0)/4294967296*100;const row=weights[environment]??weights.rural;for(let i=0;i<row.length;i++){if(roll<row[i])return fuelTypes[i];roll-=row[i];}return fuelTypes[3];}
// Deterministic decorative parcels, with explicit reserved footprints.
// Reused billboard art is confined to the parcel by the renderer.
function landscaping(L){const items=[],parcels=[];const fits=b=>[b.world-b.halfLength,b.world,b.world+b.halfLength].every(w=>w>=L.split&&w<=L.join&&b.offset-b.halfWidth>=L.maneuverWidth+.08&&b.offset+b.halfWidth<=L.width(w)-.04);
const intersects=(a,b)=>Math.abs(a.world-b.world)<a.halfLength+b.halfLength+3&&Math.abs(a.offset-b.offset)<a.halfWidth+b.halfWidth+.025;
function place(key,w,o,halfLength,halfWidth,height,parcel=false){const b={id:'decor-'+items.length,key,world:w,offset:o,halfLength,halfWidth,height};if(!fits(b)||[...L.obstacles,...L.zones,...items].some(a=>intersects(a,b)))return false;items.push(Object.freeze(b));if(parcel)parcels.push(Object.freeze({...b,halfLength:halfLength+1,halfWidth:halfWidth+.008}));return true;}
for(const b of [L.buildings.shop,L.buildings.garage].filter(Boolean)){const edge=b.offset-b.width/2;for(const sign of [-1,1]){const w=b.world+sign*(b.length/2-13);place('shrub-flower-02',w,edge-.16,10,.065,42,true);place('bin',w+sign*16,edge-.16,4,.028,28);}
if(b.id==='garage'){const w=b.world+b.length/2+17;place('motorway-power-cabinet',w,b.offset,10,.09,65,true);place('motorway-utility-box',w,b.offset+.24,7,.065,45);}}
for(const w of [L.split+24,L.join-24]){place('motorway-lamp-single',w,L.maneuverWidth+.30,8,.06,285);place('shrub-02',w,L.maneuverWidth+.51,12,.10,45,true);}
for(const p of L.parking){const w=p.world-40;place('motorway-service-parking',w,p.offset,7,.05,60);}
const perimeter=['shrub-flower-02','flower-02','shrub-02','flower-03','village-blossom-01','town-fence-01'];for(let w=L.split+35,i=0;w<=L.join-35;w+=43,i++){const key=perimeter[i%perimeter.length],big=key==='village-blossom-01',fence=key==='town-fence-01';place(key,w,L.fullWidth-.17,16,.11,big?110:fence?55:key.startsWith('flower')?24:48,!fence&&!big);}
return Object.freeze({items:Object.freeze(items),parcels:Object.freeze(parcels)});}
function layout(site,overrides=null,release=false){
 if(!site||!Number.isFinite(site.world)||site.side!==1||!['motorway-fuel-station','motorway-service-area'].includes(site.asset))throw Error('Invalid service site');
 const configuration=configurations[site.complexType??(site.asset==='motorway-fuel-station'?'fuel-service-big':'service-only')];if(!configuration||configuration.hasFuel!==(site.asset==='motorway-fuel-station'))throw Error('Invalid complex configuration');
 const calibration=overrides===null?null:validateCalibration(overrides,configuration.shopType),fuel=configuration.hasFuel,station=fuelGeometry(configuration,site.world,calibration,release),buildings=buildingGeometry(configuration,site.world,station,calibration),p=A.serviceSiteProfile(site),start=site.world-p.before,end=site.world+p.after;
 const main=serviceZone.throughOffset,target=serviceZone.serviceOffset,split=start+p.taper,join=end-p.taper;
 const maneuverWidth=serviceZone.maneuverWidth; // Two .50 road lanes, measured from the road edge.
 const area={...site,start,end};
 const baseWidth=configuration.shopType==='big'?4.60:!fuel?3.60:p.width;
 const fullWidth=calibration?Math.max(baseWidth,...[buildings.shop,buildings.garage].filter(Boolean).map(b=>b.offset+b.width/2+.24)):baseWidth;
 const width=world=>A.accessWidth(world,area)*fullWidth/p.width;
 function offset(world,route='through'){
  if(!['through','service'].includes(route))throw Error('Unknown service route');
  const taper=smooth(Math.min((world-start)/p.taper,(end-world)/p.taper));
  return taper*(route==='service'?target:main);
 }
 const commonActions=[...(configuration.hasService?['repair']:[]),...(configuration.shopType!=='none'?['shop']:[])];
 const zones=Object.freeze((fuel?[{id:'fuel-stop',world:site.world-70,offset:target,actions:['refuel',...(configuration.shopType!=='none'?['shop']:[])]},...((!release||configuration.hasService)?[{id:'service-stop',world:buildings.garage?.world??site.world+70,offset:target,actions:commonActions}]:[])]:[{id:'service-stop',world:site.world,offset:target,actions:commonActions}]).map(z=>Object.freeze({...z,halfLength:serviceZone.serviceZoneLength/2,halfWidth:serviceZone.serviceZoneWidth/2,actions:Object.freeze(z.actions)})));
 const stop=Object.freeze({world:zones[0].world,offset:target,action:fuel?'refuel':'repair'});
 const parking=Object.freeze((configuration.shopType==='big'?[]:fuel?[-200,310]:[-160,160]).map(delta=>Object.freeze({world:site.world+delta,offset:fullWidth-.32})));
 const obstacles=Object.freeze([...(station?[...station.pumps,...station.supports].map(b=>({id:b.primary?'fixed-equipment':b.id,world:b.world,offset:b.offset,halfLength:b.length/2,halfWidth:b.width/2})):[]),...(station?[...station.islands,...station.bollards].map(b=>({id:b.id,world:b.world,offset:b.offset,halfLength:b.length/2,halfWidth:b.width/2})):[]),...[buildings.shop,buildings.garage].filter(Boolean).map(b=>({id:b.id,world:b.world,offset:b.offset,halfLength:b.length/2,halfWidth:b.width/2})),...parking.map((s,i)=>({id:'parking-'+i,...s,halfLength:26,halfWidth:.20}))].map(Object.freeze));
 const result={site:Object.freeze(area),configuration,zones,fuel,station,buildings,calibration,release,fullWidth,split,join,stop,parking,obstacles,offset,maneuverWidth,maneuverEdge:world=>maneuverWidth*smooth(Math.min((world-start)/p.taper,(end-world)/p.taper)),width,actions:Object.freeze([...new Set(zones.flatMap(z=>z.actions))])};
const decor=release?landscaping(result):Object.freeze({items:Object.freeze([]),parcels:Object.freeze([])});return Object.freeze({...result,decor,obstacles:Object.freeze([...obstacles,...decor.items])});
}
function inside(L,world,offset){return Number.isFinite(world)&&Number.isFinite(offset)&&world>L.site.start&&world<L.site.end&&offset>0&&offset<=L.maneuverEdge(world);}
function clear(L,world,offset,halfLength=rules.vehicleHalfLength,halfWidth=rules.vehicleHalfWidth){
 if(![world,offset,halfLength,halfWidth].every(Number.isFinite)||halfLength<0||halfWidth<0)return false;
 return [world-halfLength,world,world+halfLength].every(w=>inside(L,w,offset+halfWidth))&&offset>=halfWidth&&!L.obstacles.some(o=>Math.abs(world-o.world)<halfLength+o.halfLength&&Math.abs(offset-o.offset)<halfWidth+o.halfWidth);
}
// A complete forward/reverse maneuver is sampled in world space, including the vehicle envelope.
function step(L,state,input,dt){
 const {world,offset,speed,worldPerKmh}=state;if(![world,offset,speed,worldPerKmh,dt].every(Number.isFinite)||dt<0||worldPerKmh<=0)throw Error('Invalid maneuver state');
 const d=Math.min(dt,.05);if(!d)return {...state,advance:0};
 const reverse=!!input.reverse,gas=!!input.gas&&!reverse&&!input.brake;
 let v=reverse?(speed>rules.stopSpeed?Math.max(0,speed-30*d):-Math.min(rules.reverseLimit,Math.max(0,-speed)+4*d)):speed<0?0:input.brake?Math.max(0,speed-30*d):gas?Math.min(rules.speedLimit,speed+8*d):Math.max(0,speed-4*d);
 const next=world+v*worldPerKmh*d,side=clamp(Number(input.steer)||0,-1,1)*.65*d*(v<0?-1:1),lateral=offset+(Math.abs(v)>.05?side:0);
 const valid=(w,o)=>[w-rules.vehicleHalfLength,w,w+rules.vehicleHalfLength].every(z=>z>=L.site.start&&z<=L.site.end&&o+rules.vehicleHalfWidth<=L.maneuverEdge(z))&&o>=-0.8&&!L.obstacles.some(b=>Math.abs(w-b.world)<rules.vehicleHalfLength+b.halfLength&&Math.abs(o-b.offset)<rules.vehicleHalfWidth+b.halfWidth);
 // Reverse may not cross the apron boundary or move back onto the main road.
 if((v<0&&!clear(L,next,lateral))||!valid(next,lateral)||collision(L,{world,offset},{world:next,offset:lateral}))return {...state,speed:0,advance:0,blocked:true};
 return {...state,world:next,offset:lateral,speed:v,advance:next-world,blocked:false};
}
// Swept axis-aligned vehicle envelope against solid footprints, including reverse travel.
function collision(L,from,to,halfLength=rules.vehicleHalfLength,halfWidth=rules.vehicleHalfWidth){if(![from.world,from.offset,to.world,to.offset,halfLength,halfWidth].every(Number.isFinite)||halfLength<0||halfWidth<0)throw Error('Invalid collision envelope');for(const b of L.obstacles){let lo=0,hi=1;for(const [k,h] of [['world',halfLength+b.halfLength],['offset',halfWidth+b.halfWidth]]){const a=from[k]-b[k],d=to[k]-from[k];if(Math.abs(d)<1e-10){if(Math.abs(a)>=h){lo=2;break;}continue;}const x=(-h-a)/d,y=(h-a)/d;lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));}if(lo<=hi&&hi>=0&&lo<=1)return b.id;}return null;}
function overlapRatio(zone,{world,offset,halfLength=rules.vehicleHalfLength,halfWidth=rules.vehicleHalfWidth}){if(![world,offset,halfLength,halfWidth].every(Number.isFinite)||halfLength<=0||halfWidth<=0)return 0;const len=Math.max(0,Math.min(world+halfLength,zone.world+zone.halfLength)-Math.max(world-halfLength,zone.world-zone.halfLength)),wid=Math.max(0,Math.min(offset+halfWidth,zone.offset+zone.halfWidth)-Math.max(offset-halfWidth,zone.offset-zone.halfWidth));return len*wid/(4*halfLength*halfWidth);}
function context(L,{world,offset,speed,halfLength=rules.vehicleHalfLength,halfWidth=rules.vehicleHalfWidth}){
 const active=inside(L,world,offset),stopped=Number.isFinite(speed)&&Math.abs(speed)<=1e-6;
 const zone=active&&stopped&&clear(L,world,offset,halfLength,halfWidth)?L.zones.find(z=>overlapRatio(z,{world,offset,halfLength,halfWidth})+1e-9>=serviceZone.minOverlap):null;
 return Object.freeze({active,zone:zone?.id??null,firstButton:zone?'service-menu':null,canReverse:active&&stopped&&clear(L,world,offset,halfLength,halfWidth),actions:Object.freeze((zone?.actions??[]).map(id=>Object.freeze({id,enabled:true})))});
}
function reverseStep(L,state,dt,held){
 const {world,offset,speed}=state;if(![world,offset,speed,dt].every(Number.isFinite)||dt<0)throw Error('Invalid reverse state');
 if(!held||speed>rules.stopSpeed||speed< -rules.reverseLimit||!clear(L,world,offset))return Object.freeze({world,offset,speed:0,advance:0});
 // Adapter supplies world units per km/h per second; default is intentionally not guessed.
 const factor=state.worldPerKmh;if(!Number.isFinite(factor)||factor<=0)throw Error('Missing world speed conversion');
 const seconds=Math.min(dt,.05),nextSpeed=-Math.min(rules.reverseLimit,Math.max(0,-speed)+4*seconds),advance=nextSpeed*factor*seconds,next=world+advance;
 if(!clear(L,next,offset))return Object.freeze({world,offset,speed:0,advance:0});
 return Object.freeze({world:next,offset,speed:nextSpeed,advance});
}
const api=Object.freeze({rules,serviceZone,ownerCalibration,architecture,calibrationFields,calibrationDefaults,validateCalibration,configurations,weights,chooseType,layout,landscaping,inside,clear,collision,overlapRatio,context,reverseStep,step});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushRoadsideService=api;
})(globalThis);
