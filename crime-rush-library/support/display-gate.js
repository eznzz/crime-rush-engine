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
  document.addEventListener('DOMContentLoaded', async () => {
    document.documentElement.dataset.crDisplayStartup = 'loading';
    const parsed = new DOMParser().parseFromString(
      source, 'text/html'
    );
    const scripts = [...parsed.querySelectorAll('script')];
    document.replaceChild(
      document.adoptNode(parsed.documentElement),
      document.documentElement
    );
    document.documentElement.dataset.crDisplayStartup = 'loading';
    for (const original of scripts) {
      const script = document.createElement('script');
      for (const attr of original.attributes) {
        script.setAttribute(attr.name, attr.value);
      }
      script.textContent = original.textContent;
      if (original.hasAttribute('src')) {
        script.async = false;
        await new Promise((resolve, reject) => {
          script.onload = resolve;
          script.onerror = () => reject(
            new Error('Script load failed: ' + script.src)
          );
          original.replaceWith(script);
        });
      } else {
        original.replaceWith(script);
      }
    }
    document.documentElement.dataset.crDisplayStartup = 'ready';
  }, {once: true});
})();
