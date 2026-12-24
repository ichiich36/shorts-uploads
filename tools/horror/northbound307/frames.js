const { chromium } = require('playwright'), fs = require('fs');
(async () => { const [, , out, a, z] = process.argv; fs.mkdirSync(out, { recursive: true });
 const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
 const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('ERR', e.message));
 await p.goto('http://127.0.0.1:8772/index.html'); await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
 const meta = {};
 for (let i = +a; i < +z; i++) { const f = `${out}/${String(i).padStart(5, '0')}.jpg`; const r = await p.evaluate(t => window.renderFrame(t), i / 30);
   fs.writeFileSync(f, Buffer.from(r.img.split(',')[1], 'base64')); meta[i] = { blur: r.blur }; }
 fs.writeFileSync(`${out}/meta_${a}.json`, JSON.stringify(meta)); await b.close(); })();
