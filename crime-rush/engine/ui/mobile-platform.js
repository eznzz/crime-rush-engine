// Classify the current screen once so embedded runtime pages receive the same
// mobile fit rules as their standalone entry points.
(()=>{
  const root=document.documentElement,q=new URLSearchParams(location.search),path=location.pathname;
  const handheld=matchMedia('(max-width: 820px), (any-pointer: coarse), (hover: none), (orientation: portrait)').matches;
  let mode=root.dataset.crMobile;
  if(/\/modules\/drive(?:\/|\/index\.html$)/.test(path)){
    if(q.has('mission')&&q.has('stage')||q.has('roadLab')&&q.has('drivingLab'))mode='drive';
  }else if(/\/modules\/garage(?:\/|\/index\.html$)/.test(path))mode='garage';
  else if(/\/mission\.html$/.test(path))mode='mission';
  else if(/\/scene-lab\/|\/vehicle-lab\//.test(path))mode='editor';
  else if(!mode)mode='workspace';
  if(mode)root.dataset.crMobile=mode;
  if(handheld)root.classList.add('cr-mobile-device');
})();
