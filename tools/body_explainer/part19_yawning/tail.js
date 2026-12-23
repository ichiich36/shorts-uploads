  const SUBS = {};
  function drawScene(ctx, sc, t) { ctx.save(); DRAW[sc.id](ctx, t); ctx.restore(); chrome(ctx, sc, t); }

  // CAPTIONS: big word-by-word subtitles of the voice (many watch muted). Times come from caps.js
  // (node engine/tools/caps.js writes it from the vo/*.wav files), otherwise estimated from the line length.
  function captionLines() {
    if (SUBS.list) return SUBS.list;
    const src = globalThis.CAPS || (S.VO || []).map((v) => ({ t: v.at, end: v.at + v.text.split(/\s+/).length / 2.9, text: v.text }));
    const out = [];
    for (const l of src) {
      const ws = (l.words && l.words.length ? l.words.map((w, i, a) => ({ w: w.w, t: w.t, end: w.end ?? (a[i + 1] ? a[i + 1].t : l.end) })) : Subs.words(l));
      let i = 0;
      while (i < ws.length) {
        let n = Math.min(4, ws.length - i);
        if (ws.length - i - n > 0 && ws.length - i - n < 2) n = Math.min(ws.length - i, n + 1); // no lonely last word
        for (let k = n; k >= 2; k--) if (/[,.;:!?]$/.test(ws[i + k - 1].w)) { n = k; break; }
        const ch = ws.slice(i, i + n);
        const next = ws[i + n];
        out.push({ t: ch[0].t, end: Math.min(next ? next.t : l.end + 0.35, ch[ch.length - 1].end + 0.6), words: ch });
        i += n;
      }
    }
    return (SUBS.list = out);
  }
  function captions(ctx, t) {
    const sc = SCENES[Math.min(SCENES.length - 1, Math.floor(t / (SCENES[0].t1 - SCENES[0].t0)))];
    const ln = captionLines().find((c) => t >= c.t - 0.03 && t < c.end);
    if (!ln) return;
    const tech = sc.kind === 'tech';
    const size = V ? 58 : 50, cx = V ? 470 : W / 2, yTop = V ? 1352 : H - 170, maxW = V ? 790 : W * 0.7;
    const ws = ln.words.map((w) => ({ ...w, s: w.w.toLowerCase().replace(/[.,;:!]$/, '') }));
    const sp = size * 0.55;
    const wid = ws.map((w) => G.measure(ctx, w.s, size, MONO, 700));
    // wrap into max 2 lines
    const rows = [[]]; let rw = 0;
    ws.forEach((w, i) => { if (rw + wid[i] > maxW && rows[rows.length - 1].length) { rows.push([]); rw = 0; } rows[rows.length - 1].push(i); rw += wid[i] + sp; });
    const lh = size * 1.18, top = yTop, y = top + (rows.length - 1) * lh;
    const pin = ease.outBack(clamp((t - ln.t + 0.03) / 0.16));
    const widest = Math.max(...rows.map((r) => r.reduce((a, i) => a + wid[i], 0) + sp * (r.length - 1)));
    ctx.save();
    ctx.translate(cx, y - size * 0.3); ctx.scale(0.9 + 0.1 * pin, 0.9 + 0.1 * pin); ctx.translate(-cx, -(y - size * 0.3));
    ctx.globalAlpha *= clamp((t - ln.t + 0.03) / 0.08) * (1 - clamp((t - ln.end + 0.08) / 0.08));
    // a card behind the words (navy on blueprint, paper on storybook), with a soft drop shadow
    ctx.shadowColor = 'rgba(0,0,0,0.28)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.fillStyle = tech ? 'rgba(10,15,48,0.92)' : 'rgba(255,253,246,0.96)';
    ctx.beginPath(); ctx.roundRect(cx - widest / 2 - 30, top - size * 0.95, widest + 60, rows.length * lh + size * 0.32, 22); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = tech ? 'rgba(232,236,255,0.35)' : 'rgba(59,42,30,0.35)'; ctx.lineWidth = 3; ctx.stroke();
    rows.forEach((r, ri) => {
      const tot = r.reduce((a, i) => a + wid[i], 0) + sp * (r.length - 1);
      let x = cx - tot / 2;
      for (const i of r) {
        const w = ws[i], said = t >= w.t - 0.02, cur = said && (i === ws.length - 1 || t < ws[i + 1].t);
        const base = tech ? BP.line : SB.ink, hot = tech ? '#FFD166' : SB.red;
        const pop = cur ? 1 + 0.12 * Math.max(0, 1 - (t - w.t) / 0.14) : 1;
        ctx.save(); ctx.translate(x + wid[i] / 2, top + ri * lh - size * 0.32); ctx.scale(pop, pop);
        ctx.globalAlpha *= said ? 1 : 0.38;
        mono(ctx, w.s, 0, size * 0.32, { size, color: cur ? hot : base, align: 'center' });
        ctx.restore();
        x += wid[i] + sp;
      }
    });
    ctx.restore();
  }

  Studio.film({
    async init() {
      await Studio.loadFont(MONO, 'assets/JetBrainsMono-Bold.ttf', '700');
      await Studio.loadFont(MONO, 'assets/JetBrainsMono-Regular.ttf', '400');
      L.initTextures();
      G.C.claude = SB.red; // the red mascot
      G.C.ink = SB.ink;
    },
    draw(ctx, t) {
      const k = Math.min(SCENES.length - 1, Math.floor(t / (SCENES[0].t1 - SCENES[0].t0)));
      const cur = SCENES[k], nxt = SCENES[k + 1];
      // wipe: the next scene sweeps in diagonally, centred on the boundary
      if (nxt && nxt.in === 'wipe' && t > nxt.t0 - WIPE / 2) {
        drawWipe(ctx, cur, nxt, t, io(clamp((t - (nxt.t0 - WIPE / 2)) / WIPE)));
        captions(ctx, t);
        return;
      }
      if (cur.in === 'wipe' && t < cur.t0 + WIPE / 2 && k > 0) {
        drawWipe(ctx, SCENES[k - 1], cur, t, io(clamp((t - (cur.t0 - WIPE / 2)) / WIPE)));
        captions(ctx, t);
        return;
      }
      drawScene(ctx, cur, t);
      captions(ctx, t);
    },
    post: (t) => {
      const k = Math.min(SCENES.length - 1, Math.floor(t / (SCENES[0].t1 - SCENES[0].t0)));
      return SCENES[k].kind === 'story' ? { paper: 0.45, vignette: 0.25, grain: 0.04 } : { paper: 0, vignette: 0.3, grain: 0.03 };
    },
    fadeOut: 1.2,
  });

  function drawWipe(ctx, a, b, t, p) {
    const slant = 300, edge = lerp(-slant - 60, W + 60, p);
    drawScene(ctx, a, t);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(edge + slant, -10); ctx.lineTo(edge, H + 10); ctx.lineTo(-10, H + 10); ctx.closePath(); ctx.clip();
    drawScene(ctx, b, t);
    ctx.restore();
    // the wipe's leading edge: three pastel bands
    const cols = b.kind === 'story' ? [SB.s1, SB.s2, SB.s3] : [BP.acc, BP.grid, BP.line];
    cols.forEach((c, i) => {
      const e = edge + 14 + i * 16;
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(e + slant, -10); ctx.lineTo(e + slant + 14, -10); ctx.lineTo(e + 14, H + 10); ctx.lineTo(e, H + 10); ctx.closePath(); ctx.fill();
    });
  }
})();
