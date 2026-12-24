const { chromium } = require('playwright'), fs = require('fs');
(async () => { const [, , out, ...ts] = process.argv; fs.mkdirSync(out, { recursive: true });
 const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
 const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
 p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CON', m.text().slice(0, 300)));
 await p.goto('http://127.0.0.1:8772/index.html'); await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
 const t0 = Date.now();
 for (const t of ts) { const r = await p.evaluate(t => window.renderFrame(t), +t); fs.writeFileSync(`${out}/${(+t).toFixed(2).padStart(6, '0')}.jpg`, Buffer.from(r.img.split(',')[1], 'base64')); }
 console.log(ts.length, 'frames', Math.round((Date.now() - t0) / ts.length), 'ms/frame'); await b.close(); })();
