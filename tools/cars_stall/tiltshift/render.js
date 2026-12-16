// node render.js <outDir> <a:b frame range | t1,t2,...> [index.html|cel.html]   (needs: python3 -m http.server 8767 in this folder)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [,, outDir, times, page = 'index.html'] = process.argv; fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('err:', e.message));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'log') console.log('console:', m.text()); });
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 8767) + '/' + page);
  await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  let frames;
  if (times.includes(':')) { const [a, z] = times.split(':').map(Number); frames = []; for (let i = a; i < z; i++) frames.push([String(i).padStart(5, '0'), i / 30]); }
  else frames = times.split(',').map(Number).map(t => [`t${t}`, t]);
  const t0 = Date.now();
  for (const [name, t] of frames) { const url = await p.evaluate(t => window.renderFrame(t), t); fs.writeFileSync(`${outDir}/${name}.jpg`, Buffer.from(url.split(',')[1], 'base64')); }
  console.log('done', frames.length, ((Date.now() - t0) / frames.length).toFixed(0), 'ms/frame');
  await b.close();
})();
