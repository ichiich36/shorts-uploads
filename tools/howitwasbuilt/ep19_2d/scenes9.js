  Studio.film({
    async init() { const s = S.shot('map');
      globalThis.MAP = await globalThis.makeMap({ land: 'map_land.json', from: [110, 35, 22], to: [117.6, 38.9, 104],
        light: [{ text: 'GOBI DESERT', lon: 106, lat: 42.5, at: s.t0 + 0.15, size: 46, zmax: 60 }, { text: 'YELLOW SEA', lon: 123.2, lat: 35.2, at: s.t0 + 0.3, size: 42, zmax: 70 }, { text: 'BOHAI SEA', lon: 119.7, lat: 38.55, at: s.t0 + 0.9, size: 38, zmin: 50, spacing: 2 }, { text: 'Taihang Mts', lon: 113.9, lat: 37.6, at: s.t0 + 1.0, peak: true, size: 38, spacing: 1, zmin: 50 }, { text: 'KOREA', lon: 126.4, lat: 38.9, at: s.t0 + 1.2, size: 40, zmin: 40, zmax: 90 }],
        big: [{ text: 'CHINA', lon: 108.5, lat: 33.5, at: s.t0 + 0.05, size: 78, spacing: 16, zmax: 60 }, { text: 'BEIJING', lon: 114.3, lat: 39.92, at: S.beijingT - 0.1, size: 58, spacing: 6 }],
        site: { lon: 116.397, lat: 39.917, name: 'FORBIDDEN CITY', at: S.palaceT - 0.15, dx: 0, dy: -260, size: 70 } }); },
    draw(ctx, t) {
      ctx.imageSmoothingQuality = 'high'; let n = S.shots.findIndex((x) => t >= x.t0 && t < x.t1); if (n < 0) n = S.shots.length - 1; const s = S.shots[n];
      const scene = (x, m, tt) => { const q = S.shots[m]; L.ENV.cast = ({ ice: 0, raft: 0, map: 0, forest: 0.12, lab: 0.16, storm: 0.16 })[q.name] ?? 0.26; L.ENV.dir = ({ quarry: -1, kiln: -1 })[q.name] || 1; x.save(); SH[q.name](x, tt, tt - q.t0, q.t1 - q.t0); x.restore(); };
      const CUT = { plinth: 'zoom', scale: 'down', map: 'zoom', forest: 'zoom', drag: 'left', raft: 'left', quarry: 'left', ice: 'left', sledge: 'left', kiln: 'left', floor: 'left', dougong: 'up', quake: 'down', lab: 'left', storm: 'left', end: 'left' }, u = n > 0 ? (t - s.t0 + 1 / 60) / 0.3 : 1;
      if (u < 1) L.moveCut(ctx, u, CUT[s.name], (x) => scene(x, n - 1, s.t0 - 0.02), (x) => scene(x, n, t)); else scene(ctx, n, t);
      L.finish(ctx, s.name === 'map' ? { relief: 0.25, bloom: 0 } : {}); title(ctx, t); subs(ctx, t); },
    post: { paper: 0.03, vignette: 0.16, grain: 0.015 }, fadeOut: 0,
  });
})();
