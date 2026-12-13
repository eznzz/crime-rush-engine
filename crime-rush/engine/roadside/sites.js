// Roadside site discovery and road reservations; independent of resource pickups.
window.CrimeRushRoadsideSites=(()=>{
const cache=new Map();let activeAccess=null;
function reset(){cache.clear();activeAccess=null;}
function sites(from,to){const route=window.CrimeRushMissionBridge?.worldRoute?.(),seed=route?(window.CrimeRushMissionBridge?.seed?.()??1):(window.CrimeRushEnvironment?.seed?.()??1),env=window.CrimeRushEnvironment,A=window.CrimeRushMotorwayAssets;if(!A||!env)return [];
const lo=Math.floor(from/1000)*1000,hi=Math.ceil(to/1000)*1000,segments=route?.segments()||[],key=JSON.stringify([lo,hi,segments,env.get(),seed]);if(cache.has(key))return cache.get(key).filter(s=>s.world>=from&&s.world<=to);
const extra=window.CrimeRushServiceSites.transitions(segments,seed),motor=A.sites(lo,hi,env.seed(),window.CrimeRushRoadLayout.cycle).filter(s=>s.asset==='motorway-fuel-station'&&(route?route.at(s.world)==='motorway':env.get()==='motorway')&&routeRoadGeometry(s.world).level>=.5&&!extra.some(e=>Math.abs(e.world-s.world)<1500));
const cached=[...extra,...motor].filter(s=>s.world>=lo&&s.world<=hi).map(({red,...s})=>Object.freeze(s));if(cache.size>=24)cache.delete(cache.keys().next().value);cache.set(key,cached);return cached.filter(s=>s.world>=from&&s.world<=to);}
function serviceSites(from,to){const A=window.CrimeRushMotorwayAssets,P=A.fuelProfile;return sites(from-P.after,to+P.before).map(s=>({...s,start:s.world-P.before,end:s.world+P.after})).filter(s=>s.end>from&&s.start<to);}
function allSites(from,to){const A=window.CrimeRushMotorwayAssets,E=window.CrimeRushEnvironment;if(!A||!E)return [];const route=window.CrimeRushMissionBridge?.worldRoute?.(),rest=A.serviceSites(from,to,E.seed(),window.CrimeRushRoadLayout.cycle).filter(s=>s.asset==='motorway-service-area'&&s.side===1&&(route?.at(s.world)??E.get())==='motorway'&&routeRoadGeometry(s.world).level>=.5);return [...serviceSites(from,to),...rest].filter(s=>s.side===1).sort((a,b)=>a.world-b.world);}
function prepareAccess(from,to){activeAccess={from,to,sites:serviceSites(from,to)};return activeAccess.sites;}
function accessAt(world,side,margin=0){const lo=world-margin,hi=world+margin;if(!activeAccess||lo<activeAccess.from||hi>activeAccess.to)return serviceSites(lo-1,hi+1).find(s=>s.side===side&&s.start<hi&&s.end>lo)||null;return activeAccess.sites.find(s=>s.side===side&&s.start<hi&&s.end>lo)||null;}
function signs(from,to){const route=window.CrimeRushMissionBridge?.worldRoute?.(),env=window.CrimeRushEnvironment,D=window.CrimeRushMotorwayAssets.fuelAdvance.distance;return sites(from+1200,to+1200).map(s=>({...s,id:s.id+':sign',world:s.world-1200,asset:'motorway-sign-fuel'})).concat(sites(from+D,to+D).filter(s=>s.world>=D&&(route?.at(s.world-D)??env.get())==='motorway'&&(route?.at(s.world)??env.get())==='motorway'&&routeRoadGeometry(s.world-D).level>=.5&&!route?.segments().some(seg=>seg.world>s.world-D&&seg.world<s.world&&seg.environment!=='motorway')).map(s=>({...s,id:s.id+':advance',world:s.world-D,asset:'motorway-fuel-3km',supports:2})));}
function signReservedAt(world,side,margin=0){const r=window.CrimeRushMotorwayAssets.fuelAdvance.reserve;return signs(world-margin-r,world+margin+r).some(s=>s.side===side&&Math.abs(s.world-world)<=margin+(s.supports===2?r:100));}
function reservedAt(world,side,margin=0){return !!accessAt(world,side,margin+100)||signReservedAt(world,side,margin);}
function protectedAt(world){return sites(world-700,world+700).length>0;}
return Object.freeze({reset,sites,serviceSites,allSites,prepareAccess,accessAt,signs,signReservedAt,reservedAt,protectedAt});
})();
