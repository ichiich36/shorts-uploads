const { chromium } = require('playwright'), fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
 for (const s of process.argv.slice(2)) { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('CON', m.text().slice(0, 400)));
  await p.goto('http://127.0.0.1:8773/index2.html?shot=' + s); await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
  const u = await p.evaluate(() => window.shot()); fs.writeFileSync(`/tmp/nb2/s${s}.jpg`, Buffer.from(u.split(',')[1], 'base64')); await p.close(); }
 await b.close(); })();
