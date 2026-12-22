// node render.mjs <module path in the repo> <outDir> <t1,t2,... | a:b (frames, 30 fps)> [workers]
// Serves the repo root itself, opens one browser per worker and saves window.renderFrame(t) as JPEG.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { execSync } from 'child_process';
let chromium; const req = createRequire(import.meta.url);
try { ({ chromium } = req('playwright')); } catch { ({ chromium } = req(path.join(execSync('npm root -g').toString().trim(), 'playwright'))); }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const [,, mod, outDir, times, nw = '1'] = process.argv; fs.mkdirSync(outDir, { recursive: true });
const TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT + path.sep)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const jobs = [];
if (times.includes(':')) { const [a, z] = times.split(':').map(Number); for (let i = a; i < z; i++) { const n = String(i).padStart(5, '0'); if (!fs.existsSync(`${outDir}/${n}.jpg`)) jobs.push([n, i / 30]); } }
else for (const t of times.split(',')) jobs.push([`t${Number(t).toFixed(2).padStart(5, '0')}`, Number(t)]);
const N = Math.min(+nw, jobs.length), t0 = Date.now(); let done = 0, next = 0, failed = false;
await Promise.all([...Array(N).keys()].map(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage();
  p.on('pageerror', e => { console.log('page error:', e.message); failed = true; });
  p.on('console', m => { if (m.type() !== 'debug' && !/GPU stall|GL Driver/.test(m.text())) console.log(m.type() + ':', m.text().slice(0, 1500)); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/tools/cars_look/view.html?m=/${mod}`);
  await p.waitForFunction(() => window.ready === true, null, { timeout: 90000 });
  // blocks of 40 neighbouring frames from a shared queue: few scene changes, no idle worker at the end
  for (let mine; (mine = jobs.slice(next, next + 40)).length;) { next += 40; for (const [n, t] of mine) { const t1 = Date.now(), url = await p.evaluate(x => window.renderFrame(x), t); fs.writeFileSync(`${outDir}/${n}.jpg`, Buffer.from(url.split(',')[1], 'base64')); done++; if (jobs.length <= 24) console.log(n, Date.now() - t1, 'ms'); }
    if (jobs.length > 24) console.log(`${done}/${jobs.length}`); }
  await b.close();
}));
console.log('frames', done, ((Date.now() - t0) / Math.max(1, done)).toFixed(0), 'ms/frame'); srv.close(); process.exit(failed || done < jobs.length ? 1 : 0);
