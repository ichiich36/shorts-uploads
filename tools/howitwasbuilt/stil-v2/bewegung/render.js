const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const [name, only] = process.argv.slice(2); const out = path.join(__dirname, 'frames_' + name); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.join(__dirname, 'index.html')); await p.waitForFunction('window.READY');
  if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
  const dur = await p.evaluate((n) => CLIPS[n].dur, name); const N = Math.round(dur * 30);
  const list = only ? only.split(',').map(Number) : [...Array(N).keys()];
  for (const i of list) { const d = await p.evaluate(([n, t]) => window.frame(n, t), [name, i / 30]); fs.writeFileSync(path.join(out, String(i).padStart(4, '0') + '.png'), Buffer.from(d.split(',')[1], 'base64')); }
  if (errs.length) console.log(errs.join('\n')); console.log('frames', list.length); await b.close();
})();
