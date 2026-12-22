  // ---------- v3: finishing pass and moving cuts ----------
  const tmp = {}; const canv = (k, w, h) => { let c = tmp[k]; if (!c || c.width !== w || c.height !== h) { c = tmp[k] = document.createElement('canvas'); c.width = w; c.height = h; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; return [c, x]; };
  // relief light: every edge catches light from the upper left and drops shade to the lower right; then lamps, fire and sun bleed into the air
  function finish(ctx, { relief = 0.55, bloom = 0.42, lx = 1, ly = 1 } = {}) {
    const src = ctx.canvas, w = src.width, h = src.height, W2 = w >> 1, H2 = h >> 1;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    let bc = null; if (bloom > 0) { const bw = Math.round(w / 8), bh = Math.round(h / 8); const [a, ax] = canv('ba', bw, bh); ax.imageSmoothingQuality = 'medium'; ax.drawImage(src, 0, 0, bw, bh); const [b, bx] = canv('bb', bw, bh); bx.clearRect(0, 0, bw, bh); bx.filter = 'contrast(2.6) brightness(0.5) saturate(1.35) blur(5px)'; bx.drawImage(a, 0, 0); bx.filter = 'none'; bc = b; }
    if (relief > 0) { const [c, x] = canv('em', W2, H2); x.drawImage(src, 0, 0, W2, H2); const [i, ix] = canv('em2', W2, H2); ix.filter = 'invert(1)'; ix.drawImage(c, 0, 0); ix.filter = 'none'; x.globalAlpha = 0.5; x.drawImage(i, 1.6 * lx, 1.6 * ly); x.globalAlpha = 1; const [g, gx] = canv('em3', W2, H2); gx.filter = 'grayscale(1) contrast(1.7)'; gx.drawImage(c, 0, 0); gx.filter = 'none'; ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = relief; ctx.drawImage(g, 0, 0, w, h); }
    if (bc) { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = bloom; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(bc, 0, 0, w, h); }
    ctx.restore();
  }
  // cut that travels: the old picture slides out while the new one slides in (kind: left | right | up | down | zoom), 0.3 s, with motion blur
  function moveCut(ctx, u, kind, drawOld, drawNew) {
    const w = ctx.canvas.width, h = ctx.canvas.height, sc = G.scale; const [A, ax] = canv('cutA', w, h), [B, bx] = canv('cutB', w, h); for (const x of [ax, bx]) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(sc, 0, 0, sc, 0, 0); x.imageSmoothingQuality = 'high'; }
    ax.save(); drawOld(ax); ax.restore(); bx.save(); drawNew(bx); bx.restore(); const e = 1 - (1 - u) ** 3, sp = 3 * (1 - u) ** 2; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (kind === 'zoom') { const z = 1 + 0.9 * e; ctx.drawImage(B, 0, 0); ctx.globalAlpha = clamp(1 - e * 1.25); ctx.translate(w / 2, h * 0.42); ctx.scale(z, z); ctx.drawImage(A, -w / 2, -h * 0.42); }
    else { const dx = kind === 'left' ? -1 : kind === 'right' ? 1 : 0, dy = kind === 'up' ? -1 : kind === 'down' ? 1 : 0; const n = 14; for (let i = 0; i < n; i++) { const q = e - (i / n) * 0.055 * sp; ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(A, dx * q * w, dy * q * h); ctx.drawImage(B, dx * (q - 1) * w, dy * (q - 1) * h); } }
    ctx.restore();
  }
