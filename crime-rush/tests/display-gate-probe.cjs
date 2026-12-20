const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const base = 'http://127.0.0.1:8000';
(async () => {
  let passed = 0, failed = 0;
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      for (const route of [
        '/',
        '/crime-rush-library/?standalone=1',
        '/crime-rush/',
        '/crime-rush/sandbox/',
        '/crime-rush/mission-lab/',
        '/crime-rush/scene-lab/',
        '/crime-rush/scene-lab/driving/',
        '/crime-rush/scene-lab/road/',
        '/crime-rush/scene-lab/roadside/',
        '/crime-rush/vehicle-lab/',
        '/crime-rush/acceptance/'
      ]) {
        for (const size of [{width:640,height:360},{width:960,height:540}]) {
          const label = [engine.name(), route, size.width === 640 ? 'HD' : 'FULL HD'].join(' ');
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
            {
              await page.locator('#cr-display-denied').waitFor({state:'detached'});
              if (route === '/') {
                await page.locator('.platform-grid a').first().waitFor();
                assert.equal(await page.locator('.platform-grid a').count(), 3);
              } else if (route === '/crime-rush/') {
                const buttons = page.locator('.cr-button');
                await buttons.first().waitFor();
                assert.equal(await buttons.count(), 3);
                assert.deepEqual(await buttons.evaluateAll(nodes => nodes.map(n => n.getAttribute('href'))), ['sandbox/', '../crime-rush-library/', 'mission-lab/']);
                await page.waitForFunction(() => window.CrimeRushTouchGuard === true);
              } else if (route === '/crime-rush/sandbox/') {
                await page.locator('#modules .cr-button').first().waitFor();
                await page.locator('#labs .cr-button').first().waitFor();
                await page.getByRole('link', {name:'Гараж', exact:true}).waitFor();
              } else if (route === '/crime-rush/mission-lab/') {
                await page.locator('#missions article').first().waitFor();
                const vehicle = page.locator('#missionLabVehicle');
                const character = page.locator('#missionLabCharacter');
                const launch = page.locator('#missions a.cr-button').first();
                await vehicle.waitFor();
                await character.waitFor();
                assert.ok(await vehicle.locator('option').count() > 1);
                assert.ok(await character.locator('option').count() > 0);
                await vehicle.selectOption({index:1});
                const url = new URL(await launch.getAttribute('href'), page.url());
                assert.equal(url.pathname, '/crime-rush/mission.html');
                assert.equal(url.searchParams.get('id'), 't1-native-mission');
                assert.equal(url.searchParams.get('nativeVehicle'), await vehicle.inputValue());
                assert.equal(url.searchParams.get('nativeCharacter'), await character.inputValue());
              } else if (route === '/crime-rush/scene-lab/') {
                const canvas = page.locator('#sceneCanvas');
                await canvas.waitFor({state:'visible'});
                assert.deepEqual(await canvas.evaluate(c => [c.width, c.height]), [864, 486]);
                await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Сцена готова');
                assert.ok(await page.locator('#preset option').count() > 0);
                assert.equal(await page.locator('#preset').evaluate(el => typeof el.onchange), 'function');
              } else if (route.startsWith('/crime-rush/scene-lab/') && route !== '/crime-rush/scene-lab/') {
                const frameId = {'/crime-rush/scene-lab/driving/':'driveFrame','/crime-rush/scene-lab/road/':'roadFrame','/crime-rush/scene-lab/roadside/':'scene'}[route];
                await page.locator('#'+frameId).waitFor({state:'attached'});
                await page.waitForFunction(id => {
                  const frame = document.getElementById(id);
                  return frame?.contentDocument?.readyState === 'complete' && frame.contentWindow.location.href !== 'about:blank';
                }, frameId);
                await page.waitForFunction(() => window.CrimeRushTouchGuard === true);
              } else if (route === '/crime-rush/vehicle-lab/') {
                const canvas = page.locator('#r13Stage');
                const catalog = page.locator('#r13Catalog');
                await canvas.waitFor({state:'visible'});
                await page.waitForFunction(() => /^(Автомобиль готов|Калибровка готова) · /.test(document.getElementById('r13Status')?.textContent || ''));
                assert.deepEqual(await canvas.evaluate(c => [c.width, c.height]), [600, 256]);
                assert.ok(await catalog.locator('option').count() > 1);
                assert.ok(await page.locator('#r13View option').count() > 1);
                await catalog.selectOption('classic');
                await page.waitForFunction(() => document.getElementById('r13Catalog')?.value === 'classic' && !document.getElementById('r13Catalog').disabled && /^(Автомобиль готов|Калибровка готова) · /.test(document.getElementById('r13Status')?.textContent || ''));
                const href = await page.locator('#vehicleTestDrive').evaluate(a => {
                  a.addEventListener('click', e => e.preventDefault(), {once:true});
                  a.click();
                  return a.href;
                });
                const url = new URL(href);
                assert.equal(url.pathname, '/crime-rush/scene-lab/driving/');
                assert.equal(url.searchParams.get('testDrive'), '1');
                assert.equal(url.searchParams.get('vehicle'), 'classic');
              } else if (route === '/crime-rush/acceptance/') {
                const links = page.locator('.platform-grid .cr-button');
                await links.first().waitFor({state:'visible'});
                assert.equal(await links.count(), 7);
                assert.deepEqual(await links.evaluateAll(nodes => nodes.map(n => n.getAttribute('href'))), [
                  '../vehicle-lab/',
                  '../scene-lab/driving/',
                  '../scene-lab/',
                  '../mission-lab/',
                  '../scene-lab/roadside/',
                  '../mission.html?id=t1-native-mission&nativeVehicle=classic',
                  '../mission.html?id=t1-native-mission&nativeVehicle=yaichnitsa'
                ]);
                await page.waitForFunction(() => window.CrimeRushTouchGuard === true);
              } else {
                await page.locator('#grid article').first().waitFor();
                assert.equal(await page.locator('#engineLink').isVisible(), false);
                await page.locator('#filter').fill('motorway-');
                assert.ok(await page.locator('#grid article').count() > 0);
              }
              await page.waitForFunction(() => document.documentElement.dataset.crDisplayStartup === 'ready');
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
  console.log(`HD GATE: ${passed}/44 PASS, ${failed} FAIL`);
  assert.equal(passed, 44);
  assert.equal(failed, 0);
})().catch(e => { console.error(e); process.exitCode = 1; });
