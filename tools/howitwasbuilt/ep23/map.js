// Karten-Einblendung „Wo steht das Bauwerk?“ im Stil von Alis Prompt (17.12.): gealterte Papierkarte, warme gedämpfte Töne,
// rote Markierung/Route, fette Serifen-Labels, langsame ruhige Kamerafahrt, keine Deko-Muster, keine anderen Texte.
// Daten: Natural Earth (world-atlas land-10m) per ../mkmap.mjs auf den Ausschnitt zugeschnitten.
// const map = await makeMap({ land: 'map_land.json', from: [lon, lat, pxPerDeg], to: [lon, lat, pxPerDeg], site: {lon, lat, name},
//   big: [{text, lon, lat, at}], light: [{text, lon, lat, at, peak?}] });  pro Bild: map.draw(ctx, u /*0..1*/, t)
globalThis.makeMap = async function makeMap(o) {
  const W = 1080, H = 1920;
  for (const [fam, file, w, st] of [['MapSerif', 'playfair-display-latin-900-normal.woff2', 900, 'normal'], ['MapSerif', 'playfair-display-latin-700-normal.woff2', 700, 'normal'], ['MapItalic', 'eb-garamond-latin-500-italic.woff2', 500, 'italic']]) {
    const f = new FontFace(fam, `url(./fonts/${file})`, { weight: String(w), style: st }); await f.load(); document.fonts.add(f); }
  const rings = await (await fetch(o.land)).json();
  const merc = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) * 180 / Math.PI;
  // Papier einmal vorberechnen: Grundton, feine Körnung, Flecken, Vignette
  const paper = document.createElement('canvas'); paper.width = W; paper.height = H; { const x = paper.getContext('2d');
    x.fillStyle = '#E6D8BA'; x.fillRect(0, 0, W, H); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 60; i++) { const gx = r() * W, gy = r() * H, g = x.createRadialGradient(gx, gy, 0, gx, gy, 80 + r() * 260); g.addColorStop(0, `rgba(150,115,70,${0.03 + r() * 0.04})`); g.addColorStop(1, 'rgba(150,115,70,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    const id = x.getImageData(0, 0, W, H); for (let i = 0; i < id.data.length; i += 4) { const n = (r() - 0.5) * 14; id.data[i] += n; id.data[i + 1] += n; id.data[i + 2] += n * 0.8; } x.putImageData(id, 0, 0);
    const v = x.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75); v.addColorStop(0, 'rgba(90,60,30,0)'); v.addColorStop(1, 'rgba(90,60,30,0.38)'); x.fillStyle = v; x.fillRect(0, 0, W, H); }
  const ease = u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, cl = x => Math.max(0, Math.min(1, x));
  function draw(ctx, u, t) {
    const e = ease(cl(u)); const k = Math.exp(Math.log(o.from[2]) * (1 - e) + Math.log(o.to[2]) * e);
    const cx = o.from[0] + (o.to[0] - o.from[0]) * e, cy = merc(o.from[1]) + (merc(o.to[1]) - merc(o.from[1])) * e;
    const P = (lo, la) => [W / 2 + (lo - cx) * k, H * 0.46 - (merc(la) - cy) * k];
    ctx.save(); ctx.drawImage(paper, 0, 0);
    // Wasser leicht kühler und dunkler, Land heller: zuerst alles Wasser tönen, dann Land
    ctx.fillStyle = 'rgba(120,112,96,0.20)'; ctx.fillRect(0, 0, W, H);
    ctx.beginPath(); for (const r of rings) { r.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); }
    ctx.save(); ctx.strokeStyle = 'rgba(120,92,58,0.18)'; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();   // weicher Küstensaum im Wasser
    ctx.save(); ctx.clip(); ctx.drawImage(paper, 0, 0); ctx.fillStyle = 'rgba(255,240,205,0.50)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.strokeStyle = '#6E5A40'; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke();
    const fade = (at, d = 0.5) => cl((t - at) / d);
    // leichte Hintergrund-Namen (Meere, Berge)
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const L of o.light || []) { const a = fade(L.at) * (L.zmin ? cl((k - L.zmin) / (L.zmin * 0.4)) : 1) * (L.zmax ? cl((L.zmax - k) / (L.zmax * 0.3)) : 1); if (a <= 0) continue; const [x, y] = P(L.lon, L.lat);
      ctx.globalAlpha = a * 0.75; ctx.fillStyle = '#7A6A52';
      if (L.peak) { ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x + 12, y + 8); ctx.lineTo(x - 12, y + 8); ctx.closePath(); ctx.fill(); }
      ctx.font = `italic 500 ${L.size || 40}px MapItalic`; const sp = L.spacing ?? 6; drawSpaced(ctx, L.text, x + (L.tx || 0), y + (L.ty ?? (L.peak ? 40 : 0)), sp); }
    ctx.globalAlpha = 1;
    // fette Serifen-Namen (Insel/Region)
    for (const L of o.big || []) { const a = fade(L.at, 0.4) * (L.zmax ? cl((L.zmax - k) / (L.zmax * 0.3)) : 1); if (a <= 0) continue; const [x, y] = P(L.lon, L.lat); ctx.globalAlpha = a; ctx.font = `900 ${L.size || 64}px MapSerif`; ctx.fillStyle = '#4A3A28'; drawSpaced(ctx, L.text, x, y, L.spacing ?? 10); }
    ctx.globalAlpha = 1;
    // Verlauf (z. B. Mauer von Küste zu Küste): rote Linie zeichnet sich von West nach Ost
    const R = o.route; if (R && t > R.at) { const a = cl((t - R.at) / (R.dur || 1)); const pts = R.pts.map(([lo, la]) => P(lo, la));
      const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
      ctx.save(); ctx.strokeStyle = '#B8322A'; ctx.lineWidth = R.width || 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(...pts[0]); let rem = a * tot;
      for (let i = 1; i < pts.length && rem > 0; i++) { const f = Math.min(1, rem / L[i - 1]); ctx.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f); rem -= L[i - 1]; }
      ctx.stroke(); ctx.restore(); }
    // Ort: roter Punkt, Kreis zeichnet sich, Label mit Linie
    const s = o.site; if (s && t > s.at) { const [x, y] = P(s.lon, s.lat); const a = cl((t - s.at) / 0.6);
      ctx.strokeStyle = '#B8322A'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, 34, -Math.PI / 2, -Math.PI / 2 + a * Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#B8322A'; ctx.beginPath(); ctx.arc(x, y, 11 * Math.min(1, a * 2), 0, 7); ctx.fill();
      const la = cl((t - s.at - 0.35) / 0.35); if (la > 0) { ctx.globalAlpha = la; const lx = x + (s.dx ?? 0), ly = y + (s.dy ?? -150);
        ctx.lineWidth = 3; ctx.beginPath(); const dn = ly > y; ctx.moveTo(x, y + (dn ? 36 : -36)); ctx.lineTo(lx, ly + (dn ? -50 : 44)); ctx.stroke();
        ctx.font = `900 ${s.size || 76}px MapSerif`; ctx.fillStyle = '#2E2216'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(236,224,196,0.9)'; ctx.lineJoin = 'round';
        ctx.strokeText(s.name, lx, ly); ctx.fillText(s.name, lx, ly); ctx.globalAlpha = 1; } }
    ctx.restore();
  }
  function drawSpaced(ctx, text, x, y, sp) { const ws = [...text].map(c => ctx.measureText(c).width); const tw = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); let px = x - tw / 2;
    ctx.save(); ctx.textAlign = 'left'; [...text].forEach((c, i) => { ctx.fillText(c, px, y); px += ws[i] + sp; }); ctx.restore(); }
  return { draw };
}
