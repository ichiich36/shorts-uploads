// node dbg.js out.jpg t px,py,pz qx,qy,qz [fov]  -> Standbild mit freier Kamera
const { chromium } = require('playwright'), fs = require('fs');
(async () => { const [, , out, t, p, q, f] = process.argv; const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.log('Fehler:', e.message)); pg.on('console', m => !/GPU stall/.test(m.text()) && console.log('Konsole:', m.text().slice(0, 500)));
  await pg.goto('http://127.0.0.1:8790/film.html'); await pg.waitForFunction(() => window.ready, null, { timeout: 180000 });
  const u = await pg.evaluate(([t, p, q, f]) => { window.CAMO = p ? [p.split(',').map(Number), q.split(',').map(Number), +(f || 32)] : null; return window.renderFrame(+t); }, [t, p, q, f]); fs.writeFileSync(out, Buffer.from(u.split(',')[1], 'base64')); await b.close(); })();
