    draw(ctx, t) {
      ctx.imageSmoothingQuality = 'high';
      let n = S.shots.findIndex((x) => t >= x.t0 && t < x.t1); if (n < 0) n = S.shots.length - 1;
      const s = S.shots[n];
      const scene = (cx, m, tt) => {
        const q = S.shots[m], c = LOOK[q.name] || {}, lt = tt - q.t0, d = q.t1 - q.t0, u = clamp(lt / d);
        NOW.shot = q.name; NOW.mood = c.mood || 'day'; NOW.labels = []; NOW.labelY = c.labelY || 335; const md = mood();
        L.ENV.cast = c.cast ?? (NOW.mood === 'storm' ? 0.12 : 0.24); L.ENV.dir = c.dir || (md.sun && md.sun[0] > 540 ? -1 : 1);
        const A = (ANG[q.name] || []).filter((a) => tt >= a[0]).pop();
        cx.save(); PUNCH.base = cx.getTransform(); PUNCH.on = false; PUNCH.used = [];
        if (A) { const [ta, z0, fxa, fy0] = A, z = z0 * (1 + 0.025 * (tt - ta)), fx0 = typeof fxa === 'function' ? fxa(tt) : fxa, fx = Math.max(540 / z, Math.min(1080 - 540 / z, fx0)), fy = Math.max(1000 / z, Math.min(1920 - 920 / z, fy0)); cx.translate(540, 1000); cx.scale(z, z); cx.translate(-fx, -fy); }
        else if (q.name !== 'map' && c.cam !== false) { const z = 1.025 + 0.055 * u, dir = m % 2 ? -1 : 1; cx.translate(540 + dir * 540 * (z - 1) * 0.7 * (1 - 2 * u), 1000); cx.scale(z, z); cx.translate(-540, -1000); } // the camera always travels a little
        SH[q.name](cx, tt, lt, d);
        if (q.name !== 'map') { if (c.fg) c.fg(cx, tt, lt); if (c.motes !== false) L.motes(cx, tt, 26, NOW.mood === 'storm' ? '200,220,255' : '255,236,190', 0.4, m + 3); if (md.wash) L.wash(cx, ...md.wash); }
        cx.restore(); if (tt < S.endCard) flushLabels(cx);
      };
      const k = n > 0 ? (t - s.t0 + 1 / 60) / 0.3 : 1, kind = s.name === 'map' ? 'zoom' : (LOOK[s.name] || {}).cut || ['left', 'zoom', 'left', 'up'][n % 4];
      if (k < 1) L.moveCut(ctx, k, kind, (x) => scene(x, n - 1, s.t0 - 0.02), (x) => scene(x, n, t)); else scene(ctx, n, t);
      L.finish(ctx, s.name === 'map' ? { relief: 0.25, bloom: 0 } : {});
      if (t >= S.endCard) { L.pill(ctx, 'HOW IT WAS BUILT', 540, 820, t, S.endCard, { size: 76, red: true }); L.pill(ctx, NEXT, 540, 970, t, S.endCard + 0.45, { size: 50, rot: 0.02 }); }
      title(ctx, t); subs(ctx, t);
    },
