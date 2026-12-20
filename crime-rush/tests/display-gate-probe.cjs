const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const base = 'http://127.0.0.1:8000';
(async () => {
  let passed = 0, failed = 0;
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      for (const route of ['/', '/crime-rush-library/?standalone=1']) {
        for (const allowed of [false, true]) {
          const label = [engine.name(), route, allowed ? 'ALLOW' : 'BLOCK'].join(' ');
          const size = allowed ? {width:640,height:360} : {width:568,height:320};
          let context, page;
          const requests = [], errors = [];
          try {
            context = await browser.newContext({viewport:size,screen:size,deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
            page = await context.newPage();
            page.on('request', r => requests.push(r.url()));
            page.on('pageerror', e => {
              errors.push(e.message);
              console.error(label, 'PAGEERROR', e.message);
            });
            await page.goto(base + route, {waitUntil:'load'});
            const metrics = await page.evaluate(() => ({
              screen: [screen.width, screen.height],
              viewport: [innerWidth, innerHeight],
              dpr: devicePixelRatio,
              readyState: document.readyState
            }));
            console.log(label, JSON.stringify(metrics));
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
            passed++;
            console.log(label, 'PASS');
          } catch (error) {
            failed++;
            console.error(label, 'FAIL', error.message);
            console.error('REQUESTS', requests);
            console.error('PAGEERRORS', errors);
          } finally { if (context) await context.close(); }
        }
      }
    } finally { await browser.close(); }
  }
  console.log(`HD GATE: ${passed}/8 PASS, ${failed} FAIL`);
  assert.equal(passed, 8);
})().catch(e => { console.error(e); process.exitCode = 1; });
