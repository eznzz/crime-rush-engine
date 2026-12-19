'use strict';
const fs=require('node:fs'),cp=require('node:child_process');
const allowedPaths=Object.freeze([
  "crime-rush-library/presets/motorway-assets.js",
  "crime-rush/engine/world/environment.js",
  "crime-rush/engine/gameplay/road-obstacles.js",
  "crime-rush-library/assets/webp/drive/road-event-tire.webp",
  "crime-rush-library/manifest.js",
  "crime-rush-library/vehicles/models/bus-pazik/vehicle.json",
  "crime-rush/modules/drive/index.html",
  "crime-rush/tests/road-model.test.cjs",
  "current.md",
  "ROADMAP.md",
  ".github/workflows/browser-release.yml",
  ".github/workflows/crime-rush-tests.yml",
  ".github/workflows/targeted-road.yml"
]);
function active(pr){return pr?.draft===true&&Array.isArray(pr.labels)&&pr.labels.some(label=>label.name==='ci: targeted-road');}
function changes(pr){
 const range=pr.base.sha+'...'+pr.head.sha;
 const diff=(args)=>cp.execFileSync('git',['diff','--no-renames',...args,'--name-only','-z',range],{encoding:'utf8'}).split('\0').filter(Boolean);
 return {files:diff([]),removed:diff(['--diff-filter=D']).length>0};
}
function assertScope({files,removed}){
 if(removed)throw new Error('Deletion or rename requires full CI; remove targeted-road label.');
 for(const file of files)if(!allowedPaths.includes(file))throw new Error('Outside targeted scope: '+JSON.stringify(file)+'. Remove the targeted label for full CI.');
}
if(require.main===module){
 const pr=JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')).pull_request;
 if(active(pr))assertScope(changes(pr));
}
module.exports={allowedPaths,active,changes,assertScope};
