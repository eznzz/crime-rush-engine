const assert=require('node:assert/strict'),fs=require('node:fs/promises');
module.exports=async function readEditorSnapshot(page,editor,host='#chatExport'){
 const button=page.locator(host).getByRole('button',{name:'JSON для ChatGPT',exact:true});
 const [file]=await Promise.all([page.waitForEvent('download',{timeout:15000}),button.click()]);
 assert.ok(file.suggestedFilename().endsWith('-chat-config.json'));
 const data=JSON.parse(await fs.readFile(await file.path(),'utf8'));
 assert.equal(data.schema,'crime-rush.editor-snapshot');assert.equal(data.schemaVersion,1);assert.equal(data.editor,editor);assert.equal(data.repository,'eznzz/crime-rush-engine');assert.ok(data.sourceFiles.length);assert.ok(data.configuration);return data;
};