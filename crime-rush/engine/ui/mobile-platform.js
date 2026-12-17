// The host decides the device mode; each runtime frame measures its own viewport.
// A narrow editor iframe on a desktop is not a phone, and a wide phone iframe
// must not lose its mobile layout when rotating or opening fullscreen.
(()=>{
  const root=document.documentElement,q=new URLSearchParams(location.search),path=location.pathname;
  let mode=root.dataset.crMobile;
  const native=!q.has('integration')&&q.get('compat')!=='legacy';
  if(/\/modules\/drive(?:\/|$)/.test(path))mode=native?'drive':undefined;
  else if(/\/modules\/garage(?:\/|$)/.test(path))mode=native?'garage':undefined;
  else if(/\/mission\.html$/.test(path))mode='mission';
  else if(/\/scene-lab\/|\/vehicle-lab\//.test(path))mode='editor';
  else if(!mode)mode='workspace';
  if(!mode)return;
  root.dataset.crMobile=mode;

  let host=window;
  try{if(window.top!==window&&window.top.location.origin===location.origin)host=window.top;}catch(e){}
  const queries=['(any-pointer: coarse)','(hover: none)','(max-width: 820px)','(orientation: portrait)','(display-mode: standalone)'].map(query=>host.matchMedia(query));
  const mobile=()=>q.get('mobile')==='1'||queries.slice(0,4).some(query=>query.matches)||
    /Android|iPhone|iPad|iPod|Mobile/i.test(host.navigator.userAgent)||
    host.navigator.maxTouchPoints>0&&(queries[4].matches||Math.min(host.screen.width,host.screen.height)<=1024);
  function sync(){
    root.classList.toggle('cr-mobile-device',mobile());
    const visual=window.visualViewport;
    const unzoomed=visual&&Math.abs(visual.scale-1)<.01;
    const width=unzoomed?Math.min(innerWidth,visual.width):innerWidth;
    const height=unzoomed?Math.min(innerHeight,visual.height):innerHeight;
    if(width>0&&height>0){
      root.style.setProperty('--cr-viewport-width',width+'px');
      root.style.setProperty('--cr-viewport-height',height+'px');
    }
  }
  for(const query of queries){
    if(query.addEventListener)query.addEventListener('change',sync);
    else query.addListener(sync);
  }
  for(const event of ['resize','orientationchange','pageshow'])window.addEventListener(event,sync);
  for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,sync);
  window.visualViewport?.addEventListener('resize',sync);
  window.addEventListener('pagehide',e=>{
    if(e.persisted)return;
    for(const query of queries){
      if(query.removeEventListener)query.removeEventListener('change',sync);
      else query.removeListener(sync);
    }
  });
  sync();
})();
