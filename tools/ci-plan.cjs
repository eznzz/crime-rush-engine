'use strict';
const fs=require('node:fs'),roadScope=require('./road-scope.cjs');
const groups=Object.freeze({
  "core": [
    "render-startup-browser",
    "browser-smoke",
    "mobile-selection"
  ],
  "mobile": [
    "mobile-webkit",
    "mobile-platform"
  ],
  "labs": [
    "lab-visual-browser",
    "driving-workspace-browser",
    "scene-lab-browser",
    "dialogue-roadside-browser",
    "t1-r13-drive-browser",
    "vehicle-registry-browser",
    "vehicle-lab-r13-browser"
  ],
  "world": [
    "simple-traffic-browser",
    "world-atmosphere-browser",
    "animation-clip-browser",
    "t1-acceptance-browser",
    "lighting-masks-browser",
    "lighting-emission-browser",
    "road-light-projection-browser"
  ],
  "mission": [
    "native-mission-browser",
    "new-vehicles-mission-browser"
  ],
  "performance": [
    "lighting-performance-browser",
    "suspension-performance-browser",
    "wheel-performance-browser",
    "city-station-transition-browser"
  ]
});
const all=Object.keys(groups);
function plan({draft=false,files=[],forceFull=false,removed=false,targetedRoad=false}={}){
 if(!draft||forceFull||removed||!files.length)return {mode:'full',groups:all};
 const selected=new Set(targetedRoad?['core','labs','world','mission']:['core']);
 for(const file of files){
  if(/^(?:README|ROADMAP|current)\.md$/.test(file)||/^crime-rush-library\/docs\/[^/]+\.md$/.test(file))continue;
  if(/^crime-rush-library\/vehicles\/(?:models|t[1-6])\/[^/]+\/(?:vehicle\.json|artwork\.json|sprites\/body-[^/]+\.webp)$/.test(file)){for(const g of ['labs','mission','world','performance','mobile'])selected.add(g);continue;}
  if(/^crime-rush-library\/vehicles\/trfc\/[^/]+\/(?:vehicle\.json|artwork\.json|sprites\/body-[^/]+\.webp)$/.test(file)){for(const g of ['labs','world','mission','performance','mobile'])selected.add(g);continue;}
  if(/^crime-rush-library\/assets\/sprites\/characters\/[^/]+\/(?:front|front-quarter|side)\.webp$/.test(file)){for(const g of ['labs','mission','mobile'])selected.add(g);continue;}
  if(/^crime-rush\/engine\/(?:vehicles\/lighting-[^/]+|world\/road-light-projection)\.js$/.test(file)){for(const g of ['labs','world','mission','performance','mobile'])selected.add(g);continue;}
  if(/^crime-rush\/engine\/world\/|^crime-rush-library\/presets\/motorway-assets\.js$/.test(file)){for(const g of ['labs','world','mission','performance','mobile'])selected.add(g);continue;}
  if(/^crime-rush\/engine\/roadside\/|^crime-rush-library\/presets\/(?:service-sites|motorway-assets)\.js$/.test(file)){for(const g of ['labs','world','mission','performance','mobile'])selected.add(g);continue;}
  if(/^crime-rush\/engine\/core\/performance\.js$/.test(file)){for(const g of ['world','mission','performance','mobile'])selected.add(g);continue;}
  if(/^crime-rush\/engine\/vehicles\/(?:lighting-[^/]+|wheel-runtime|suspension-runtime)\.js$/.test(file)){for(const g of ['labs','world','mission','performance','mobile'])selected.add(g);continue;}
  if(/^crime-rush\/(?:scene-lab|vehicle-lab|mission-lab)\//.test(file)){for(const g of ['labs','mobile','mission','world','performance'])selected.add(g);continue;}
  // Unknown paths, manifests, shared code, CI and tests always fail closed to full coverage.
  return {mode:'full',groups:all};
 }
 return {mode:selected.size===1?'core':'targeted',groups:all.filter(g=>selected.has(g))};
}
function matrix(p){return {include:p.groups.flatMap(group=>group==='mission' ? [...['classic','yaichnitsa'].map(model=>({group:'mission-'+model,suites:'native-mission-browser',functional:p.mode!=='full',model,browsers:'chromium'})),{group:'new-vehicle-missions',suites:'new-vehicles-mission-browser',functional:p.mode!=='full',model:'all',browsers:'chromium'}] : [{group,suites:groups[group].join(' '),functional:false,model:'all',browsers:['core','mobile'].includes(group)?'chromium webkit':'chromium'}])};}
if(require.main===module){
 const event=JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')),pr=event.pull_request;
 let files=[],removed=false,forceFull=!pr||process.env.GITHUB_EVENT_NAME!=='pull_request';
 if(!forceFull){
  try{({files,removed}=roadScope.changes(pr));}catch(e){if(roadScope.active(pr))throw e;forceFull=true;}
  if(roadScope.active(pr))roadScope.assertScope({files,removed});
 }
 const p=plan({draft:pr?.draft===true,files,forceFull,removed,targetedRoad:roadScope.active(pr)});console.log(JSON.stringify({files,removed,...p},null,2));
 fs.appendFileSync(process.env.GITHUB_OUTPUT,'mode='+p.mode+'\nmatrix='+JSON.stringify(matrix(p))+'\n');
}
module.exports={groups,plan,matrix};
