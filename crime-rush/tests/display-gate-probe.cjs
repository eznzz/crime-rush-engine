const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const base = 'http://127.0.0.1:8000';
(async () => {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      for (const route of ['/', '/crime-rush-library/?standalone=1']) {
        for (const allowed of [false, true]) {
          const size = allowed ? {width:640,height:360} : {width:568,height:320};
          const context = await browser.newContext({viewport:size,screen:size,deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
          try {
            const page = await context.newPage(), requests = [], errors = [];
            page.on('request', r => requests.push(r.url()));
            page.on('pageerror', e => errors.push(e.message));
            await page.goto(base + route, {waitUntil:'load'});
            if (!allowed) {
              await page.locator('#cr-display-denied').waitFor({state:'visible'});
              await page.waitForLoadState('networkidle');
              const gate = base + '/crime-rush-library/support/display-gate.js';
              assert.deepEqual(requests.filter(u => u !== base + route && u !== gate), []);
              assert.equal(await page.locator('.platform-grid, #filter, canvas').count(), 0);
            } else {
              await page.locator('#cr-display-denied').waitFor({state:'detached'});
              if (route === '/') {
                await page.locator('.platform-grid a').first().waitFor();
                assert.equal(await page.locator('.platform-grid a').count(), 3);
              } else {
                await page.locator('#grid article').first().waitFor();
                assert.equal(await page.locator('#engineLink').isVisible(), false);
                await page.locator('#filter').fill('motorway-');
                assert.ok(await page.locator('#grid article').count() > 0);
              }
              await page.waitForLoadState('networkidle');
            }
            assert.deepEqual(errors, []);
            console.log(engine.name(), route, allowed ? 'ALLOW' : 'BLOCK', 'PASS');
          } finally { await context.close(); }
        }
      }
    } finally { await browser.close(); }
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
