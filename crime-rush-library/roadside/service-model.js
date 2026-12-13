// Roadside Service System 2.0: independent world-space design contract.
// Shared by the native drive loop and Roadside Lab; release layouts use three functional parcels.
(function(root){'use strict';
const A=typeof module==='object'&&module.exports?require('../presets/motorway-assets.js'):root.CrimeRushMotorwayAssets;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
const rules=Object.freeze({speedLimit:20,reverseLimit:8,stopSpeed:.5,serviceHalfLength:24,serviceHalfWidth:.16,vehicleHalfWidth:.20,vehicleHalfLength:26});
const nativeRouteOffset=.750,nativeSpeedLimit=25;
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
function buildingGeometry(c,w,station,p=null,release=false){const big=c.shopType==='big',facade=station?station.offset+station.width/2+(release?.58:.4):2.22,length=big?176:108,width=big?1.18:.88;const shop=station?Object.freeze({id:big?'shop-big':'shop-small',world:station.world,offset:facade+width/2,length,width,height:big?(p?.bigShopHeight??150):(p?.smallShopHeight??120)}):null;const garage=c.hasService?Object.freeze({id:'garage',world:shop?shop.world+shop.length/2+(release?(big?110:140):60)+82:w,offset:facade+.59,length:shop?164:200,width:1.18,height:p?.garageHeight??150}):null;return Object.freeze({facade,shop,garage});}
const configurations=Object.freeze(Object.fromEntries([['fuel-small',true,false,'small'],['fuel-big',true,false,'big'],['fuel-service-small',true,true,'small'],['fuel-service-big',true,true,'big'],['service-only',false,true,'none']].map(([id,hasFuel,hasService,shopType])=>[id,Object.freeze({id,hasFuel,hasService,shopType})])));
const fuelTypes=Object.freeze(Object.keys(configurations).filter(id=>configurations[id].hasFuel));
const weights=Object.freeze(Object.fromEntries(Object.entries({motorway:[15,30,20,35],town:[20,35,15,30],industrial:[20,10,40,30],village:[70,10,15,5],rural:[55,15,20,10],forest:[80,5,15,0]}).map(([k,v])=>[k,Object.freeze(v)])));
function chooseType(site,environment='rural',seed=1){if(site.asset==='motorway-service-area')return 'service-only';if(site.asset!=='motorway-fuel-station')throw Error('Invalid complex asset');let hash=2166136261;for(const c of String(seed)+':'+site.id+':'+site.world){hash=Math.imul(hash^c.charCodeAt(0),16777619);}let roll=(hash>>>0)/4294967296*100;const row=weights[environment]??weights.rural;for(let i=0;i<row.length;i++){if(roll<row[i])return fuelTypes[i];roll-=row[i];}return fuelTypes[3];}
// Deterministic decorative parcels, with explicit reserved footprints.
// Reused billboard art is confined to the parcel by the renderer.
const decorCatalog=Object.freeze(Object.fromEntries(Object.entries({
'cafe-table':[9,.10,48,0],'car-01':[26,.20,105,0],'car-02':[26,.20,105,0],'town-parked-truck-01':[34,.23,125,0],
'motorway-lamp-single':[5,.045,285,0],'shrub-flower-02':[12,.09,42,1],'flower-02':[10,.08,24,1],'flower-03':[10,.08,24,1],'shrub-02':[12,.10,48,1],'village-blossom-01':[18,.16,110,1],'town-fence-01':[16,.09,55,0],'bin':[4,.035,28,0],'motorway-power-cabinet':[10,.09,65,1],'motorway-utility-box':[7,.065,45,0],'motorway-service-parking':[7,.05,60,0]
}).map(([key,v])=>[key,Object.freeze(v)])));
const decorIntersects=(a,b)=>Math.abs(a.world-b.world)<a.halfLength+b.halfLength+3&&Math.abs(a.offset-b.offset)<a.halfWidth+b.halfWidth+.025;
function decorate(L,entries){if(!Array.isArray(entries)||entries.length>80)throw Error('Invalid decor list');const items=[],parcels=[],fixed=L.obstacles.filter(b=>!b.id.startsWith('decor-')&&!b.id.startsWith('parking-'));
for(const [i,e] of entries.entries()){if(!e||!Object.hasOwn(decorCatalog,e.key)||!Number.isFinite(e.delta)||!Number.isFinite(e.offset)||!Number.isFinite(e.scale??1)||(e.scale??1)<.6||(e.scale??1)>1.4)throw Error('Invalid decor item '+i);const [l,w,h,parcel]=decorCatalog[e.key],scale=e.scale??1,car=/^(car-|town-parked-truck)/.test(e.key),b={id:'decor-'+i,key:e.key,delta:e.delta,world:L.site.world+e.delta,offset:e.offset,scale,mirror:!!e.mirror,halfLength:l*scale,halfWidth:w*scale,height:h*scale,car};
const margin=parcel?.025:0,greenAllowed=/^(shrub|flower|village-blossom|town-fence|motorway-lamp)/.test(b.key),samples=Array.from({length:9},(_,j)=>b.world+(j/4-1)*(b.halfLength+3)),low=b.offset-b.halfWidth-margin,high=b.offset+b.halfWidth+margin;
const paved=samples.every(z=>z>=L.site.start&&z<=L.site.end&&low>=L.maneuverWidth+.12&&high<=L.width(z)-.04);
const verge=greenAllowed&&samples.every(z=>z>=L.site.start&&z<=L.site.end&&low>=Math.max(L.width(z)+.025,1.35)&&high<=L.fullWidth+1.15);
if(!(paved||verge)||[...fixed,...L.zones,...items,...(L.parkingSpots??[]).filter(p=>!car)].some(a=>decorIntersects(a,b)))throw Error('Decor collision/outside: '+i+' '+b.key);b.ground=verge?'green':'paved';
items.push(Object.freeze(b));if(parcel&&b.ground==='paved')parcels.push(Object.freeze({...b,halfLength:b.halfLength+1,halfWidth:b.halfWidth+.008}));}
return Object.freeze({items:Object.freeze(items),parcels:Object.freeze(parcels)});}
// Three longitudinal parcels; landscaping follows the actual tapered apron.
function territoryFor(L){
 const buildings=[L.buildings.shop,L.buildings.garage].filter(Boolean),roof=L.station;
 const structures=roof?[...buildings,roof]:buildings,near=Math.min(...structures.map(b=>b.world-b.length/2)),far=Math.max(...structures.map(b=>b.world+b.length/2));
 return Object.freeze({near:Object.freeze({start:L.site.start,end:near-4}),buildings:Object.freeze({start:near,end:far}),far:Object.freeze({start:far+4,end:L.site.end}),buildingEdge:Math.max(...buildings.map(b=>b.offset+b.width/2))});
}
function gardensFor(L){
 const out=[],small=L.configuration.shopType==='small',service=!L.fuel,s=L.buildings.shop??L.buildings.garage;
 // All five complexes use paired landscape islands.
 for(const [name,p,sign] of [['before',L.territory.near,-1],['after',L.territory.far,1]]){
  // In a service pocket trucks occupy the inner row, planting fills the outer strip.
  const low=service?2.16:s.offset-s.width/2,high=Math.min(L.fullWidth-.08,s.offset+s.width/2),width=high-low,offset=(low+high)/2;
  const inner=sign<0?p.end-5:p.start+5;let outer=inner;
  for(let w=inner;w>=p.start&&w<=p.end;w+=sign*2){if(L.width(w)<high+.04)break;outer=w;}
  // The combined complex extends into the exit taper; use a shallower island on that taper if necessary.
  if(Math.abs(outer-inner)<100&&L.configuration.hasService&&L.fuel&&sign>0){
   const lo=L.maneuverWidth+.24,hi=Math.min(L.width(inner)-.06,2.0);if(hi-lo<.25)continue;
   outer=inner;for(let w=inner;w<=p.end;w+=2){if(L.width(w)<hi+.04)break;outer=w;}
   const length=outer-inner;if(length>=32)out.push(Object.freeze({id:'garden-'+name,world:(inner+outer)/2,offset:(lo+hi)/2,length,width:hi-lo,height:8,halfLength:length/2,halfWidth:(hi-lo)/2}));continue;
  }
  const length=Math.abs(outer-inner);if(length>=32)out.push(Object.freeze({id:'garden-'+name,world:(inner+outer)/2,offset,length,width,height:8,halfLength:length/2,halfWidth:width/2}));
 }
 return Object.freeze(out);
}
// Dedicated pedestrian terrace in the near pocket, independent of the shop facade.
function fencesFor(L){
 const segments=[];function line(id,a,b,lift=0){const n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0])/16,Math.abs(b[1]-a[1])/.14)));const point=t=>Object.freeze(t===0?[...a]:t===1?[...b]:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);for(let i=0;i<n;i++)segments.push(Object.freeze({id,from:point(i/n),to:point((i+1)/n),lift}));}
 for(const g of L.gardens){const a=g.world-g.halfLength+3,b=g.world+g.halfLength-3,l=g.offset-g.halfWidth+.025,r=g.offset+g.halfWidth-.025,p=[[a,l],[b,l],[b,r],[a,r]];for(let i=0;i<4;i++)line(g.id,p[i],p[(i+1)%4],g.height);}
 return Object.freeze(segments);
}
function parkingFor(L){
 const fixed=L.obstacles.filter(b=>!b.id.startsWith('parking-')&&!b.id.startsWith('decor-')),spots=[],groups=[];
 const approach=L.station?{world:L.station.world-L.station.length/2-24,offset:(1+L.fullWidth)/2,halfLength:24,halfWidth:(L.fullWidth-1)/2}:null;if(approach)fixed.push(approach);if(L.foodZone)fixed.push(L.foodZone);
 const fits=b=>[b.world-b.halfLength,b.world+b.halfLength].every(w=>w>=L.site.start&&w<=L.site.end&&b.offset+b.halfWidth<=L.width(w)-.05)&&b.offset-b.halfWidth>=L.maneuverWidth+.18&&![...fixed,...L.zones,...spots].some(a=>decorIntersects(a,b));
 function row(world,offset,n,truck=false,direction=1){offset=Math.max(offset,L.maneuverWidth+.18+(truck?.30:.24)+.01);if(approach&&world< L.station.world&&world+ (truck?39:29)>approach.world-approach.halfLength-3)world=approach.world-approach.halfLength-(truck?39:29)-4;const group=[];for(let i=0;i<n;i++){const b={world:world+direction*i*(truck?84:64),offset,halfLength:truck?39:29,halfWidth:truck?.30:.24,truck};if(!fits(b))break;group.push(b);spots.push(b);}if(group.length)groups.push(Object.freeze(group.map(Object.freeze)));}
 const c=L.site.world,s=L.buildings.shop,g=L.buildings.garage,big=L.configuration.shopType==='big';
 if(!s){
  for(const sign of [-1,1]){row(c+sign*148,1.56,2,true,sign);row(c+sign*148,2.0,1,false,sign);if(!spots.some(p=>!p.truck&&Math.sign(p.world-c)===sign))row(c+sign*320,1.56,1,false,sign);}
  const frontage={world:g.world,offset:Math.max(1.55,L.maneuverWidth+.43),halfLength:29,halfWidth:.24,truck:false,unmarked:true};if(fits(frontage))spots.push(frontage);
 }else if(big){
  for(const sign of [-1,1]){const p=sign<0?L.territory.near:L.territory.far,edge=sign<0?p.end:p.start;for(const o of [1.50,2.10,2.70,3.30].filter(o=>o+.29<=L.fullWidth))row(edge+sign*36,o,4,false,sign);}
 }else{
  // Limited passenger bays inside the pocket, with planting on the building axis.
  for(const sign of [-1,1]){const p=sign<0?L.territory.near:L.territory.far;row((sign<0?p.end:p.start)+sign*36,1.44,2,false,sign);}
  if(L.configuration.hasService){const edge=L.territory.near.end;row(edge-212,1.44,2,false,-1);}
 }
 return Object.freeze({spots:Object.freeze(spots.map(Object.freeze)),groups:Object.freeze(groups)});
}
function landscaping(L){
 const entries=[];function place(key,w,o,scale=1,mirror=false){const e={key,delta:w-L.site.world,offset:o,scale,mirror};try{decorate(L,[...entries,e]);entries.push(e);return true;}catch{return false;}}
 const shop=L.buildings.shop;
 const marked=L.parkingSpots.filter(p=>!p.unmarked),occupied=[],side=p=>p.world<L.site.world?-1:1;
 if(!shop){for(const sign of [-1,1])for(const truck of [true,false]){const p=marked.find(p=>side(p)===sign&&p.truck===truck);if(p)occupied.push(p);}occupied.push(...L.parkingSpots.filter(p=>p.unmarked));}
 else{const cap=({ 'fuel-small':3,'fuel-big':5,'fuel-service-small':4,'fuel-service-big':6})[L.configuration.id];const sides=[marked.filter(p=>side(p)<0),marked.filter(p=>side(p)>0)];while(occupied.length<cap&&sides.some(a=>a.length)){for(const a of sides){if(a.length&&occupied.length<cap){const i=Math.floor((a.length-1)/2);occupied.push(a.splice(i,1)[0]);}}}}
 for(const [i,p] of occupied.entries())if(!place(p.truck?'town-parked-truck-01':i%2?'car-02':'car-01',p.world,p.offset))throw Error('Occupied parking placement '+i);
 for(let w=L.site.start+80,i=0;w<=L.site.end-80;w+=88,i++){const edge=Math.max(...[-24,0,24].map(d=>L.width(w+d)));if(edge<1.4)continue;const green=['shrub-flower-02','village-blossom-01','shrub-02','flower-03'][i%4];place(green,w,edge+.36);}
 
 return decorate(L,entries);
}
function withDecor(L,entries){const decor=decorate(L,entries),fixed=L.obstacles.filter(b=>!b.id.startsWith('decor-')&&!b.id.startsWith('parking-'));const parking=L.parkingSpots??Object.freeze([]);return Object.freeze({...L,decor,parking:Object.freeze(parking),obstacles:Object.freeze([...fixed,...decor.items])});}
function layout(site,overrides=null,release=false){
 if(!site||!Number.isFinite(site.world)||site.side!==1||!['motorway-fuel-station','motorway-service-area'].includes(site.asset))throw Error('Invalid service site');
 const configuration=configurations[site.complexType??(site.asset==='motorway-fuel-station'?'fuel-service-big':'service-only')];if(!configuration||configuration.hasFuel!==(site.asset==='motorway-fuel-station'))throw Error('Invalid complex configuration');
 const calibration=overrides===null?null:validateCalibration(overrides,configuration.shopType),fuel=configuration.hasFuel,station=fuelGeometry(configuration,site.world,calibration,release),buildings=buildingGeometry(configuration,site.world,station,calibration,release),p=A.serviceSiteProfile(site),start=site.world-p.before,end=site.world+p.after;
 const main=release?nativeRouteOffset:serviceZone.throughOffset,target=release?nativeRouteOffset:serviceZone.serviceOffset,split=start+p.taper,join=end-p.taper;
 const maneuverWidth=release?1.12:serviceZone.maneuverWidth; // Two .50 road lanes, measured from the road edge.
 const area={...site,start,end};
 const baseWidth=configuration.shopType==='big'?4.60:!fuel?3.60:p.width;
 const buildingEdge=Math.max(...[buildings.shop,buildings.garage].filter(Boolean).map(b=>b.offset+b.width/2));
 const fullWidth=release?buildingEdge+.08:calibration?Math.max(baseWidth,buildingEdge+.24):baseWidth;
 const width=world=>A.accessWidth(world,area)*fullWidth/p.width;
 function offset(world,route='through'){
  if(!['through','service'].includes(route))throw Error('Unknown service route');
  const taper=smooth(Math.min((world-start)/p.taper,(end-world)/p.taper));
  return taper*(route==='service'?target:main);
 }
 const commonActions=[...(configuration.hasService?['repair']:[]),...(configuration.shopType!=='none'?['shop']:[])];
 const zones=Object.freeze((fuel?[{id:'fuel-stop',world:release?station.world:site.world-70,offset:target,actions:['refuel',...(release&&configuration.hasService?['repair']:[]),...(configuration.shopType!=='none'?['shop']:[])]},...(!release?[{id:'service-stop',world:buildings.garage?.world??site.world+70,offset:target,actions:commonActions}]:[])]:[{id:'service-stop',world:site.world,offset:target,actions:commonActions}]).map(z=>Object.freeze({...z,halfLength:release&&z.id==='fuel-stop'?Math.max(52.5,(station.pumps[1].world-station.pumps[0].world)/2+26):serviceZone.serviceZoneLength/2*(release&&!fuel?1.5:1),halfWidth:serviceZone.serviceZoneWidth/2*(release&&!fuel?1.5:1),actions:Object.freeze(z.actions)})));
 const markingZones=Object.freeze(zones.map(z=>Object.freeze({...z,offset:z.offset+(release?.065:0)})));
 const activationZones=Object.freeze(zones.map(z=>Object.freeze({...z,halfLength:z.halfLength*1.2,halfWidth:z.halfWidth*1.2})));
 const stop=Object.freeze({world:zones[0].world,offset:target,action:fuel?'refuel':'repair'});
 const parking=Object.freeze((configuration.shopType==='big'?[]:fuel?[-200,310]:[-160,160]).map(delta=>Object.freeze({world:site.world+delta,offset:fullWidth-.32})));
 const obstacles=Object.freeze([...(station?[...station.pumps,...station.supports].map(b=>({id:b.primary?'fixed-equipment':b.id,world:b.world,offset:b.offset,halfLength:b.length/2,halfWidth:b.width/2})):[]),...(station?[...station.islands,...station.bollards].map(b=>({id:b.id,world:b.world,offset:b.offset,halfLength:b.length/2,halfWidth:b.width/2})):[]),...[buildings.shop,buildings.garage].filter(Boolean).map(b=>({id:b.id,world:b.world,offset:b.offset,halfLength:b.length/2,halfWidth:b.width/2})),...parking.map((s,i)=>({id:'parking-'+i,...s,halfLength:26,halfWidth:.20}))].map(Object.freeze));
 const result={site:Object.freeze(area),configuration,zones,markingZones,activationZones,fuel,station,buildings,calibration,release,fullWidth,split,join,stop,parking,obstacles,offset,maneuverWidth,maneuverEdge:world=>maneuverWidth*smooth(Math.min((world-start)/p.taper,(end-world)/p.taper)),width,actions:Object.freeze([...new Set(zones.flatMap(z=>z.actions))])};
if(release){const parcelled={...result,territory:territoryFor(result)},gardens=gardensFor(parcelled),edgeIsland=Object.freeze({id:'edge-island',world:station?.world??site.world,offset:.285,length:(station?.length??200)*.70,width:.11,height:8,halfLength:(station?.length??200)*.35,halfWidth:.055}),reserved={...parcelled,foodZone:null,gardens,edgeIsland,obstacles:Object.freeze([...obstacles,...gardens,edgeIsland])},p=parkingFor(reserved),planned={...reserved,parkingSpots:p.spots,parkingGroups:p.groups,fences:fencesFor(reserved)};return withDecor(planned,landscaping(planned).items);}return Object.freeze({...result,decor:Object.freeze({items:Object.freeze([]),parcels:Object.freeze([])})});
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
function collision(L,from,to,halfLength=rules.vehicleHalfLength,halfWidth=rules.vehicleHalfWidth){if(![from.world,from.offset,to.world,to.offset,halfLength,halfWidth].every(Number.isFinite)||halfLength<0||halfWidth<0)throw Error('Invalid collision envelope');for(const b of L.obstacles){let lo=0,hi=1;for(const [k,h] of [['world',halfLength+b.halfLength],['offset',halfWidth+b.halfWidth]]){const a=from[k]-b[k],d=to[k]-from[k];if(Math.abs(d)<1e-10){if(Math.abs(a)>=h){lo=2;break;}continue;}const x=(-h-a)/d,y=(h-a)/d;lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));}if(lo<=hi&&hi>=0&&lo<=1){if(hi<=1e-10)continue;const x=from.world-b.world,y=from.offset-b.offset,X=to.world-b.world,Y=to.offset-b.offset,a=halfLength+b.halfLength,k=halfWidth+b.halfWidth;const embedded=Math.abs(x)<a&&Math.abs(y)<k,escape=(Math.abs(X)>Math.abs(x)&&X*x>=0&&Math.abs(Y)>=Math.abs(y))||(Math.abs(Y)>Math.abs(y)&&Y*y>=0&&Math.abs(X)>=Math.abs(x));if(embedded&&escape)continue;return b.id;}}return null;}
function serviceSpeedLimit(L,world,offset){if(!L||!inside(L,world,offset))return Infinity;if(!L.release)return rules.speedLimit;const edge=L.edgeIsland?L.edgeIsland.offset+L.edgeIsland.halfWidth:.34;return offset>edge?nativeSpeedLimit:Infinity;}
function islandIntent(L,from,to,halfLength=rules.vehicleHalfLength,halfWidth=rules.vehicleHalfWidth,input=0,previous=null){const b=L.edgeIsland;if(!L.release||!b)return null;const dir=Math.sign(to.world-from.world)||previous?.dir||1,near=b.world-dir*(b.halfLength+halfLength),far=b.world+dir*(b.halfLength+halfLength),remaining=dir*(near-from.world),lead=400;if(remaining>lead||dir*(from.world-far)>0)return null;const left=b.offset-b.halfWidth-halfWidth-.018,right=b.offset+b.halfWidth+halfWidth+.018;let side=previous?.id===L.site.id&&previous.dir===dir?previous.side:0;const explicit=Math.abs(input)>.15?Math.sign(input):0;if(remaining>12&&explicit)side=explicit;if(!side){if(from.offset<left||from.offset>right)return null;side=explicit||(from.offset<=b.offset?-1:1);}if(remaining<=12){if(from.offset<=left)side=-1;else if(from.offset>=right)side=1;}return {id:L.site.id,dir,side};}
function guideIsland(L,from,to,halfLength=rules.vehicleHalfLength,halfWidth=rules.vehicleHalfWidth,intent=null){const b=L.edgeIsland;if(!b||!L.release||to.world===from.world)return to;const dir=Math.sign(to.world-from.world),margin=.018,left=b.offset-b.halfWidth-halfWidth-margin,right=b.offset+b.halfWidth+halfWidth+margin,near=b.world-dir*(b.halfLength+halfLength),lead=400,remaining=dir*(near-from.world),step=Math.abs(to.world-from.world);if(remaining>lead||dir*(from.world-(b.world+dir*(b.halfLength+halfLength)))>0)return to;const side=intent?.side??(from.offset<=b.offset?-1:1),target=side<0?left:right;if(side<0&&from.offset<=left&&to.offset<=left||side>0&&from.offset>=right&&to.offset>=right)return to;if(remaining<=0&&(from.offset<=left||from.offset>=right))return to;const delta=target-from.offset,progress=Math.max(0,Math.min(1,1-remaining/lead)),ramp=progress*progress*(3-2*progress),maxShift=step*(.001+.004*ramp),ease=Math.min(1,Math.abs(delta)/.08),offset=from.offset+Math.sign(delta)*Math.min(Math.abs(delta),maxShift*Math.max(.25,ease));const guided={world:to.world,offset};if(!collision(L,from,guided,halfLength,halfWidth))return guided;const slide={world:from.world,offset};if(!collision(L,from,slide,halfLength,halfWidth))return slide;return from;}
function equipmentEdge(L,fromWorld,toWorld,halfLength=rules.vehicleHalfLength,halfWidth=rules.vehicleHalfWidth,lead=0){if(!L.release||!L.station)return Infinity;const a=Math.min(fromWorld,toWorld)-halfLength-lead,b=Math.max(fromWorld,toWorld)+halfLength+lead;let edge=Infinity;for(const o of L.obstacles){if(!/^(fixed-equipment|pump-|support-|island-|bollard-)/.test(o.id)||o.world+o.halfLength<a||o.world-o.halfLength>b)continue;edge=Math.min(edge,o.offset-o.halfWidth-halfWidth-.025);}return edge;}
function guideEquipment(L,from,to,halfLength=rules.vehicleHalfLength,halfWidth=rules.vehicleHalfWidth){if(!L.release||!L.station||to.world===from.world)return to;const edge=equipmentEdge(L,from.world,to.world,halfLength,halfWidth,160);if(!Number.isFinite(edge)||Math.max(from.offset,to.offset)<=edge)return to;const step=Math.abs(to.world-from.world),target=Math.min(edge,nativeRouteOffset),shift=Math.min(Math.max(0,from.offset-target),Math.max(.001,step*.004)),offset=Math.min(to.offset,from.offset-shift),guided={world:to.world,offset};if(!collision(L,from,guided,halfLength,halfWidth))return guided;const slide={world:from.world,offset};if(!collision(L,from,slide,halfLength,halfWidth))return slide;return from;}
function overlapRatio(zone,{world,offset,halfLength=rules.vehicleHalfLength,halfWidth=rules.vehicleHalfWidth}){if(![world,offset,halfLength,halfWidth].every(Number.isFinite)||halfLength<=0||halfWidth<=0)return 0;const len=Math.max(0,Math.min(world+halfLength,zone.world+zone.halfLength)-Math.max(world-halfLength,zone.world-zone.halfLength)),wid=Math.max(0,Math.min(offset+halfWidth,zone.offset+zone.halfWidth)-Math.max(offset-halfWidth,zone.offset-zone.halfWidth));return len*wid/(4*halfLength*halfWidth);}
function context(L,{world,offset,speed,halfLength=rules.vehicleHalfLength,halfWidth=rules.vehicleHalfWidth}){
 const active=inside(L,world,offset),stopped=Number.isFinite(speed)&&Math.abs(speed)<=1e-6;
 const pavedClear=L.release&&[world-halfLength,world,world+halfLength].every(w=>w>L.site.start&&w<L.site.end&&offset+halfWidth<=L.width(w))&&offset>=halfWidth&&!L.obstacles.some(o=>Math.abs(world-o.world)<halfLength+o.halfLength&&Math.abs(offset-o.offset)<halfWidth+o.halfWidth);
 const zone=stopped&&(L.release?pavedClear:active&&clear(L,world,offset,halfLength,halfWidth))?(L.release?L.activationZones:L.zones).find(z=>{if(L.release){const paint=L.markingZones.find(p=>p.id===z.id);if(Math.abs(world-paint.world)<=paint.halfLength+1e-8&&Math.abs(offset-paint.offset)<=paint.halfWidth+1e-8)return true;}return overlapRatio(z,{world,offset,halfLength,halfWidth})+1e-9>=serviceZone.minOverlap;}):null;
 return Object.freeze({active:active||!!zone,zone:zone?.id??null,firstButton:zone?'service-menu':null,canReverse:active&&stopped&&clear(L,world,offset,halfLength,halfWidth),actions:Object.freeze((zone?(L.release?['refuel','repair','shop']:zone.actions):[]).map(id=>Object.freeze({id,enabled:zone.actions.includes(id)})))});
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
const api=Object.freeze({rules,serviceZone,nativeRouteOffset,nativeSpeedLimit,ownerCalibration,architecture,calibrationFields,calibrationDefaults,validateCalibration,configurations,weights,chooseType,layout,landscaping,decorCatalog,withDecor,inside,clear,collision,serviceSpeedLimit,islandIntent,guideIsland,equipmentEdge,guideEquipment,overlapRatio,context,reverseStep,step});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushRoadsideService=api;
})(globalThis);
