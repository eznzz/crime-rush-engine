'use strict';
const fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path');
const roadScope=require('./road-scope.cjs');
const roadSuites=Object.freeze(['architecture','road-model','crime-rush-gameplay','hitbox','road-surface','vehicle-registry','simple-traffic']);
const suites={
 core:['crime-rush-speed','crime-rush-gameplay','roster','mission','t1-r13-drive','responsive-hud','sandbox-navigation','asset-manager','engine-core','input-state','ci-plan','unit-plan'],
 vehicle:['vehicle-registry','vehicle-physics','vehicle-instance','vehicle-motion','wheel-runtime','suspension-runtime','suspension-dynamics','road-surface','vehicle-lighting','lighting-passport','lighting-masks','road-light-projection','hitbox','simple-traffic'],
 world:['road-light-projection','road-surface','road-model','road-state','projection-state','simple-traffic','sky-palette','roadside-service','roadside-projection','roadside-texture-projection','roadside-hd-v2','roadside-core-renderer','roadside-performance-metrics'],
 labs:['scene-model','editor-snapshot','animation-clip','dialogue-model','dialogue-lab-fixtures','economy-model'],
 mission:['driving-state'],
 architecture:['architecture','resource-loader']
};
const every=[...new Set(Object.values(suites).flat())];
function select({files=[],full=false,removed=false,targetedRoad=false}={}){
 const includeRoad=selected=>targetedRoad?[...new Set([...selected,...roadSuites])]:selected;
 if(full||removed||!files.length)return includeRoad(every);
 const groups=new Set(['core']);
 for(const file of files){
  if(/^(?:README|ROADMAP|current)\.md$/.test(file)||/^crime-rush(?:-library)?\/docs\/[^/]+\.md$/.test(file))continue;
  groups.add('architecture');
  if(/^crime-rush\/engine\/roadside\/|^crime-rush-library\/presets\/service-sites\.js$/.test(file)){groups.add('world');groups.add('mission');groups.add('labs');groups.add('vehicle');continue;}
  if(/^crime-rush\/engine\/(?:world|roadside)\/|^crime-rush-library\/presets\/(?:motorway|service|environments)/.test(file)){groups.add('world');groups.add('mission');continue;}
  if(/^crime-rush\/engine\/vehicles\/|^crime-rush-library\/vehicles\//.test(file)){groups.add('vehicle');groups.add('mission');continue;}
  if(/^crime-rush\/engine\/core\/performance\.js$/.test(file)){groups.add('world');groups.add('vehicle');continue;}
  if(/^crime-rush\/(?:scene-lab|vehicle-lab|mission-lab)\//.test(file)){groups.add('labs');groups.add('vehicle');groups.add('mission');continue;}
  // Shared resources, CI configuration, tests and unclassified paths require the complete unit gate.
  return includeRoad(every);
 }
 return includeRoad([...new Set([...groups].flatMap(g=>suites[g]))]);
}
function changes(){
 if(!process.env.GITHUB_EVENT_PATH)return {full:true};
 const event=JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')),pr=event.pull_request;
 if(!pr||process.env.GITHUB_EVENT_NAME!=='pull_request')return {full:true};
 const targetedRoad=roadScope.active(pr);
 let diff;
 try{diff=roadScope.changes(pr);}catch(e){if(targetedRoad)throw e;return {full:true};}
 if(targetedRoad)roadScope.assertScope(diff);
 return {...diff,targetedRoad,full:pr.draft!==true};
}
const roadsideChildren=['roadside-projection','roadside-texture-projection','roadside-core-renderer','roadside-hd-v2'];
function suiteArgs(suite,selected){return [path.join('crime-rush/tests',suite+'.test.cjs'),...(suite==='vehicle-registry'&&selected.includes('architecture')?['--registry-architecture-covered']:[]),...(suite==='mission'&&selected.includes('t1-r13-drive')?['--mission-only']:[]),...(suite==='road-model'&&['roadside-service',...roadsideChildren].every(n=>selected.includes(n))?['--road-model-only']:[]),...(suite==='roadside-service'&&roadsideChildren.every(n=>selected.includes(n))?['--service-only']:[]),...(suite==='roadside-core-renderer'&&selected.includes('architecture')?['--roadside-hashes-covered']:[])];}
if(require.main===module){const selected=select(changes());console.log('Unit suites: '+selected.join(', '));for(const suite of selected){const result=cp.spawnSync(process.execPath,suiteArgs(suite,selected),{stdio:'inherit'});if(result.status!==0)process.exit(result.status||1);}if(every.every(suite=>selected.includes(suite)))for(const dir of ['crime-rush/engine','crime-rush/modules','crime-rush/project','crime-rush-library']){const files=cp.execFileSync('find',[dir,'-name','*.js'],{encoding:'utf8'}).trim().split('\n').filter(Boolean);for(const file of files){const result=cp.spawnSync(process.execPath,['--check',file],{stdio:'inherit'});if(result.status!==0)process.exit(result.status||1);}}}
module.exports={suites,select,roadSuites,changes,suiteArgs};
