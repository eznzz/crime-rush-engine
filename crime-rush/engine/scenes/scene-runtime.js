/* Static scene adapter for the public engine lifecycle. */
(function(root){'use strict';
function adapter({catalog,assets,scene=null,animate=()=>true}={}){
 return ({canvas,library})=>{
  const renderer=root.CrimeRushSceneRenderer.create(canvas,library,catalog,assets);
  return {initialize:async()=>{if(scene&&!await renderer.setScene(scene))throw Error('Scene initialization cancelled');},setScene:renderer.setScene,render:f=>renderer.draw(root.document?.documentElement.dataset.crMobile==='editor'?f.time:f.now/1000,animate()),snapshot:renderer.snapshot,dispose:renderer.dispose};
 };
}
root.CrimeRushSceneRuntime=Object.freeze({adapter});
})(globalThis);
