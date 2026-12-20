(() => {
  const dpr = window.devicePixelRatio || 1;
  const sw = Math.max(screen.width, screen.height) * dpr;
  const sh = Math.min(screen.width, screen.height) * dpr;
  const vw = Math.max(innerWidth, innerHeight);
  const vh = Math.min(innerWidth, innerHeight);
  if (!(sw >= 1280 && sh >= 720 && vw >= 640 && vh >= 360)) {
    document.getElementById('cr-display-denied').hidden = false;
    return;
  }
  const source = JSON.parse(document.getElementById('cr-project-source').textContent);
  document.addEventListener('DOMContentLoaded', () => {
    document.open();
    document.write(source);
    document.close();
  }, {once: true});
})();
