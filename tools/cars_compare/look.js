// node look.js <old|neu> <out.jpg> "az,el,dist,ty,tx,tz;..."  -> Kontaktbogen zum Pruefen
const { chromium } = require('playwright'), fs = require('fs'), { execFileSync } = require('child_process');
(async () => { const [, , car, out, shots] = process.argv; const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage();
  p.on('pageerror', e => console.log('err', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
  await p.goto(`http://127.0.0.1:8770/look.html?car=${car}`); await p.waitForFunction(() => window.ready, null, { timeout: 90000 }); const f = [];
  for (const [i, s] of shots.split(';').entries()) { const t = Date.now(); const u = await p.evaluate(a => window.shot(...a), s.split(',').map(Number)); console.log(s, Date.now() - t, 'ms'); f.push(`/tmp/lc/l${car}${i}.jpg`); fs.writeFileSync(f[i], Buffer.from(u.split(',')[1], 'base64')); }
  await b.close(); if (f.length > 1) execFileSync('convert', ['montage'].slice(1).concat(f, ['-append', out])); else fs.copyFileSync(f[0], out); })();
