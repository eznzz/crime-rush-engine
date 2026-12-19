const fs=require('node:fs/promises');
const path=require('node:path');

function describeError(error){
 return {name:error?.name,message:error?.message??String(error),stack:error?.stack};
}

// Capture while the browser is still alive; failure of any diagnostic operation
// must not replace the error that caused the test to fail.
async function runMobileSuite(suite,engine,launchOptions,run){
 const engineName=engine.name(),pageErrors=[];
 let browser,page,scenario={stage:'browser launch'},failed=false;
 const diagnostics={
  pageErrors,
  stage(stage,details={}){scenario={stage,...details};},
  attach(target){
   page=target;
   page.on('pageerror',error=>{
    pageErrors.push({...describeError(error),url:target.url(),viewport:target.viewportSize(),scenario});
   });
  }
 };
 async function capture(error){
  const dir=path.join('artifacts','mobile'),prefix=path.join(dir,suite+'-'+engineName+'-failure');
  const artifactErrors=[];
  let viewport=null,url=null,screenshot=null;
  try{viewport=page?.viewportSize()??null;url=page?.url()??null;}catch(e){artifactErrors.push({operation:'page metadata',...describeError(e)});}
  try{await fs.mkdir(dir,{recursive:true});}catch(e){artifactErrors.push({operation:'mkdir',...describeError(e)});}
  if(page){
   try{await page.screenshot({path:prefix+'.png',timeout:5000});screenshot=prefix+'.png';}
   catch(e){artifactErrors.push({operation:'screenshot',...describeError(e)});}
  }
  try{
   await fs.writeFile(prefix+'.json',JSON.stringify({suite,engine:engineName,viewport,url,scenario,error:describeError(error),pageErrors,screenshot,artifactErrors},null,2)+'\n');
  }catch(e){artifactErrors.push({operation:'JSON',...describeError(e)});}
  if(artifactErrors.length)console.error('Mobile diagnostic artifact errors:',artifactErrors);
 }
 async function report(error){
  try{await capture(error);}catch(e){console.error('Mobile diagnostic capture failed:',e);}
 }
 try{
  browser=await engine.launch(launchOptions);
  diagnostics.stage('context setup');
  await run(browser,diagnostics);
 }catch(error){
  failed=true;
  await report(error);
  throw error;
 }finally{
  if(browser){
   try{await browser.close();}
   catch(error){
    if(failed)console.error('Mobile browser cleanup failed:',error);
    else{await report(error);throw error;}
   }
  }
 }
}
module.exports={runMobileSuite};
