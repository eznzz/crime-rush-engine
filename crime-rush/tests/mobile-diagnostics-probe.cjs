const assert=require('node:assert/strict'),fs=require('node:fs/promises'),{chromium,webkit}=require('playwright'),{runMobileSuite}=require('./mobile-diagnostics.cjs');
(async()=>{for(const engine of [chromium,webkit]){
 const expected=new Error('REG-07 deliberate failure'),name=engine.name(),prefix='artifacts/mobile/reg07-'+name+'-failure';
 await assert.rejects(runMobileSuite('reg07',engine,{},async(browser,d)=>{
  const page=await browser.newPage({viewport:{width:844,height:390}});d.attach(page);d.stage('REG-07 deliberate failure');
  await page.goto('data:text/html,<h1>REG-07 diagnostic probe</h1>');
  const event=page.waitForEvent('pageerror');await page.evaluate(()=>setTimeout(()=>{throw new Error('REG-07 page error')},0));await event;
  throw expected;
 }),e=>e===expected);
 const report=JSON.parse(await fs.readFile(prefix+'.json','utf8')),png=await fs.readFile(prefix+'.png');
 assert.equal(report.engine,name);assert.deepEqual(report.viewport,{width:844,height:390});assert.equal(report.scenario.stage,'REG-07 deliberate failure');assert.equal(report.error.message,expected.message);assert.equal(report.pageErrors.length,1);assert.match(report.pageErrors[0].message,/REG-07 page error/);assert.equal(report.pageErrors[0].url,report.url);assert.deepEqual(report.pageErrors[0].viewport,report.viewport);assert.deepEqual(report.artifactErrors,[]);assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.ok(png.length>100);console.log('REG-07 real browser forced failure PASS '+name);
}})().catch(e=>{console.error(e);process.exitCode=1});
