  Studio.film({
    async init() { const s = S.shot('map');
      globalThis.MAP = await globalThis.makeMap({ land: 'map_land.json', from: [106, 33, 20], to: [116.4, 39.9, 150], light: [{ text: 'Yellow Sea', lon: 123.4, lat: 35.4, at: s.t0 + 0.3, size: 38, spacing: 1, zmax: 190 }, { text: 'Gobi Desert', lon: 105, lat: 43.5, at: s.t0 + 0.3, size: 38, spacing: 2, zmax: 60 }], big: [{ text: 'CHINA', lon: 104, lat: 34, at: s.t0 + 0.05, size: 84, spacing: 16, zmax: 60 }], site: { lon: 116.4, lat: 39.92, name: 'BEIJING', at: s.t0 + 1.7, dx: 0, dy: 150, size: 88 } }); },
    draw(ctx, t) { ctx.imageSmoothingQuality = 'high'; const s = S.shots.find((x) => t >= x.t0 && t < x.t1) || S.shots[S.shots.length - 1]; ctx.save(); (SH[s.name] || SH.hook)(ctx, t, t - s.t0, s.t1 - s.t0); ctx.restore(); title(ctx, t); subs(ctx, t); },
    post: { paper: 0.03, vignette: 0.16, grain: 0.015 }, fadeOut: 0,
  });
})();
