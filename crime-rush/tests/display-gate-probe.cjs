const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const base = 'http://127.0.0.1:8000';
const portraitRoutes = new Set(['/', '/crime-rush-library/?standalone=1', '/crime-rush/', '/crime-rush/sandbox/', '/crime-rush/mission-lab/', '/crime-rush/acceptance/', '/crime-rush/vehicle-lab/documentation.html']);
const redirects = {
  '/crime-rush/sandbox/garage.html': '/crime-rush/modules/garage/',
  '/crime-rush/sandbox/scene-preview-drive.html?vehicle=classic': '/crime-rush/scene-lab/driving/?testDrive=1&vehicle=classic',
  '/crime-rush/sandbox/wheel-calibration.html': '/crime-rush/vehicle-lab/?mode=calibration',
  '/crime-rush/vehicle-lab/legacy.html': '/crime-rush/vehicle-lab/index.html?vehicle=classic',
  '/crime-rush/vehicle-lab/t1-r12-review.html': '/crime-rush/vehicle-lab/index.html?vehicle=classic',
  '/crime-rush/vehicle-lab/t1-r5-artwork.html': '/crime-rush/vehicle-lab/index.html?vehicle=yaichnitsa'
};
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
        '/crime-rush/acceptance/',
        '/crime-rush/mission.html?id=t1-native-mission&nativeVehicle=classic&nativeCharacter=alex-vo',
        '/crime-rush/modules/drive/',
        '/crime-rush/modules/garage/',
        '/crime-rush/vehicle-lab/documentation.html',
        ...Object.keys(redirects)
      ]) {
        for (const profile of [{width:640,height:360,dpr:2},{width:960,height:540,dpr:2},{width:1280,height:720,dpr:1},{width:1920,height:1080,dpr:1}, ... (portraitRoutes.has(route)?[{width:360,height:640,dpr:2},{width:540,height:960,dpr:2}]:[])]) {
          const {width,height,dpr} = profile;
          const size = {width,height};
          const label = [engine.name(), route, Math.max(width,height)*dpr === 1280 ? 'HD' : 'FULL HD', dpr===2?'mobile':'desktop',width<height?'portrait':'landscape'].join(' ');
          let context, page;
          const requests = [], errors = [];
          try {
            context = await browser.newContext({viewport:size,screen:size,deviceScaleFactor:dpr,isMobile:dpr===2,hasTouch:dpr===2,serviceWorkers:'block'});
            page = await context.newPage();
            page.on('request', r => requests.push(r.url()));
            page.on('pageerror', e => {
              errors.push(e.message);
              console.error(label, 'PAGEERROR', e.message);
            });
            await page.goto(base + route, {waitUntil:'domcontentloaded'});
            if (redirects[route]) await page.waitForURL(base + redirects[route], {timeout:60000});
            await page.waitForFunction(() => document.documentElement.dataset.crDisplayStartup === 'ready', {}, {timeout:60000});
            const metrics = await page.evaluate(() => ({
              screen: [screen.width, screen.height],
              viewport: [innerWidth, innerHeight],
              dpr: devicePixelRatio,
              readyState: document.readyState
            }));
            console.log(label, JSON.stringify(metrics));
            {
              await page.locator('#cr-display-denied').waitFor({state:'detached'});
              if (redirects[route]) {
                assert.equal(page.url(), base + redirects[route]);
                const target = new URL(page.url()).pathname;
                await page.locator(target.includes('/garage/')?'#cv':target.includes('/driving/')?'#driveFrame':'#r13Stage').waitFor({state:'attached'});
              } else if (route.startsWith('/crime-rush/mission.html')) {
                await page.locator('#stage iframe').waitFor({state:'attached',timeout:60000});
                await page.frameLocator('#stage iframe').locator('#missionStart').waitFor({state:'attached',timeout:120000});
              } else if (route.startsWith('/crime-rush/modules/')) {
                await page.locator('#cv').waitFor({state:'visible'});
                await page.waitForFunction(() => document.getElementById('failrunLoading')?.hidden && document.getElementById('sceneStatus')?.hidden, {}, {timeout:120000});
              } else if (route === '/crime-rush/vehicle-lab/documentation.html') {
                assert.match(await page.locator('h3').first().textContent(), /Vehicle Standard v1/);
                assert.equal(await page.locator('pre').count(),1);
              } else if (route === '/') {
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
  console.log(`HD GATE: ${passed}/196 PASS, ${failed} FAIL`);
  assert.equal(passed, 196);
  assert.equal(failed, 0);
})().catch(e => { console.error(e); process.exitCode = 1; });
