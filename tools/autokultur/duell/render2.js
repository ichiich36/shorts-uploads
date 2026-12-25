// node render2.js <folge> <ordner> <t1,t2,...>  oder  <folge> <ordner> <von>:<bis> (Bildnummern, 30 fps; fertige Bilder werden uebersprungen, nach einem Abbruch einfach neu starten)
const { chromium } = require('playwright'), fs = require('fs'); const [folge, dir, sel] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CON', m.text().slice(0, 300)); });
  await p.goto(`http://127.0.0.1:8780/autokultur/duell/${folge}/film2.html`); await p.waitForFunction(() => window.ready, null, { timeout: 300000 });
  const list = sel.includes(':') ? (([a, c]) => Array.from({ length: c - a }, (_, k) => ({ n: a + k, t: (a + k) / 30 })))(sel.split(':').map(Number)) : sel.split(',').map((t, k) => ({ n: Math.round(t * 30), t: +t }));
  for (const { n, t } of list) { const ziel = `${dir}/${String(n).padStart(5, '0')}.jpg`; if (sel.includes(':') && fs.existsSync(ziel)) continue; const z = Date.now(), u = await p.evaluate(t => window.frame(t), t); if (!sel.includes(':')) console.log(t, Date.now() - z, 'ms'); fs.writeFileSync(ziel + '.neu', Buffer.from(u.split(',')[1], 'base64')); fs.renameSync(ziel + '.neu', ziel); }
  await b.close(); })();
