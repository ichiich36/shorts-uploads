const { chromium } = require('playwright'), fs = require('fs'); const shots = JSON.parse(process.argv[2]);
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CON', m.text().slice(0, 300)); });
  await p.goto('http://127.0.0.1:8780/autokultur/duell/canyon.html'); await p.waitForFunction(() => window.ready, null, { timeout: 300000 });
  for (let i = 0; i < shots.length; i++) { const u = await p.evaluate(a => window.shot(...a), shots[i]); fs.writeFileSync(`/tmp/cy_${i}.jpg`, Buffer.from(u.split(',')[1], 'base64')); } await b.close(); })();
