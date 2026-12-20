const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),S=require('../engine/ui/editor-snapshot.js');
const root=path.resolve(__dirname,'../..'),now=new Date('2026-01-01T00:00:00Z'),data={configuration:{a:1,enabled:false,nested:{x:5}},context:{modelId:'t1-example'},diagnostics:{fps:60,invalid:Infinity},pending:{applied:false}};
function readProjectHtml(file) {
  const content = fs.readFileSync(path.join(root, file), 'utf8');
  const payload = content.match(/<script type="application\/json" id="cr-project-source">([\s\S]*?)<\/script>/);
  return payload ? JSON.parse(payload[1]) : content;
}
const result=S.create('vehicle-lab',['crime-rush/vehicle-lab/manager.js','crime-rush/vehicle-lab/manager.js'],data,now);
assert.equal(result.schema,'crime-rush.editor-snapshot');assert.equal(result.schemaVersion,1);assert.equal(result.repository,'eznzz/crime-rush-engine');assert.equal(result.capturedAt,now.toISOString());assert.equal(result.sourceFiles.length,1);assert.deepEqual(result.configuration,data.configuration);assert.equal(result.diagnostics.invalid,null);assert.equal(result.pending.applied,false);result.configuration.nested.x=2;assert.equal(data.configuration.nested.x,5);
for(const file of ['../secret','crime-rush/../secret','https://example.com/x','crime-rush//file'])assert.throws(()=>S.create('vehicle-lab',[file],data,now));assert.throws(()=>S.create('vehicle-lab',['crime-rush/x'],{},now));
const els=[{id:'speed',type:'range',valueAsNumber:115},{id:'checkbox',type:'checkbox',checked:false},{id:'owner',type:'select-one',value:'schoolboy'},{id:'num',type:'number',valueAsNumber:NaN},{id:'zip',type:'file',value:'private'},{id:'password',type:'password',value:'private'},{id:'hidden',type:'hidden',value:'private'},{id:'radio',type:'radio',checked:false,value:'off'}];
assert.deepEqual(S.controls({querySelectorAll:()=>els}),{speed:115,checkbox:false,owner:'schoolboy',num:null});
const surfaces=['crime-rush/vehicle-lab/index.html','crime-rush/scene-lab/index.html','crime-rush/scene-lab/road/index.html','crime-rush/scene-lab/driving/index.html'];
for(const file of surfaces){const content=readProjectHtml(file);assert.ok(content.includes('editor-snapshot.js'),file);if(!file.includes('mission-lab'))assert.ok(content.includes('id="chatExport"'),file);}
console.log('Editor snapshot schema, source validation, detached configuration, control types, privacy exclusions and 4 editor entry points OK');

assert.ok(!readProjectHtml('crime-rush/mission-lab/index.html').includes('CrimeRushEditorSnapshot.mount'));

for(const file of ['crime-rush/modules/garage/index.html','crime-rush/modules/drive/index.html']){const content=readProjectHtml(file);assert.ok(!content.includes('id="chatExport"'),file);assert.ok(!content.includes('CrimeRushEditorSnapshot.mount'),file);}
