// THE FILM: municipal tap water as a macro, top-down printed circuit board. Every visual is a pure function of t.
// One flat laminate surface, a 2D camera (pan + zoom only, never tilted). Silkscreen plots stroke by stroke.
// Water = layered cyan streamlines with a parabolic speed profile and additive glow. Events come from score.js.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { EV, BEATS, VO, GRID, HOUSES, kf } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const io = ease.inOutCubic;
  const tw = (t, t0, dur, e = io) => { const u = clamp((t - t0) / dur); return u <= 0 ? 0 : u >= 1 ? 1 : e(u); };
  const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------- palette (from the brief) ----------
  const C = { lam: '#05190F', mask: '#1C6A44', rim: '#4AA977', gold: '#D9B25B', silk: '#F2EEE1', water: '#AAE0EB', core: '#FFFFFF', amber: '#FFBE54' };
  const FONT = 'Share Tech Mono', SUB = 'Inter';
  const GAP = 14; // isolation channel width

  // ---------- geometry (world units; the board is ~2700 x 5000) ----------
  const cham = (x0, y0, x1, y1, c) => [[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c], [x0 + c, y0]];
  const circlePts = (x, y, r, n = 40, a0 = -Math.PI / 2) => Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos(a0 + (i / n) * Math.PI * 2), y + r * Math.sin(a0 + (i / n) * Math.PI * 2)]);

  const POURS = [
    cham(230, 330, 1170, 980, 40), cham(440, 1020, 960, 2270, 30), cham(480, 2280, 920, 2620, 24), cham(1040, 1280, 1460, 2250, 30),
    cham(1380, 560, 2280, 1240, 36), cham(2020, 1300, 2500, 2900, 30), cham(1040, 2330, 1880, 2950, 30), cham(1110, 3380, 2490, 4460, 50),
    cham(1250, 120, 2400, 520, 30), cham(80, 1050, 420, 2650, 24), cham(80, 2700, 1040, 4600, 30), cham(1110, 4520, 2490, 4900, 30),
  ];
  const KEEPOUTS = [
    { x0: 2060, y0: 1500, x1: 2440, y1: 1700, t0: 14.9 }, { x0: 160, y0: 1500, x1: 380, y1: 1800, t0: 7.8 },
    { x0: 1200, y0: 2700, x1: 1420, y1: 2880, t0: 14.7 }, { x0: 300, y0: 3200, x1: 760, y1: 3420, t0: 0 },
  ];
  const FIDS = [[60, 60], [2640, 60], [60, 4940], [2640, 4940], [1875, 4395], [2185, 4395], [500, 2290], [905, 2610], [260, 360], [1140, 950], [1530, 610], [1990, 600]];

  // traces: w = copper width. Paths run in the direction water flows.
  const TR = {
    plant1a: { w: 24, pts: [[640, 800], [640, 1310]] }, plant2a: { w: 24, pts: [[760, 800], [760, 1310]] },
    plant1b: { w: 24, pts: [[640, 1570], [640, 2300]] }, plant2b: { w: 24, pts: [[760, 1570], [760, 2300]] },
    cl2: { w: 8, pts: [[985, 2050], [880, 2050], [840, 2010], [772, 2010]] },
    pumpOut: { w: 28, pts: [[720, 2400], [840, 2400]] },
    bus: { w: 28, pts: [[840, 2400], [1450, 2400], [1550, 2300], [1550, 1050], [1642, 958]] },
    trunk: { w: 32, pts: [[1858, 958], [1950, 1050], [1950, 3000]] },
    brL: { w: 22, pts: [[1950, 3000], [1650, 3300]] }, brR: { w: 22, pts: [[1950, 3000], [2250, 3300]] },
    fL: { w: 16, pts: [[1650, 3300], [1650, 4100]] }, fR: { w: 16, pts: [[2250, 3300], [2250, 4100]] },
    svc: { w: 12, pts: [[2030, 4100], [2030, 4201]] },
    tap: { w: 8, pts: [[2030, 4229], [2030, 4268], [2072, 4310], [2111, 4310]] },
    hiddenA: { w: 10, pts: [[300, 1100], [300, 1400], [360, 1460], [360, 2500]] },
    hiddenB: { w: 10, pts: [[2400, 1320], [2400, 1450], [2300, 1550], [2300, 2850]] },
    hiddenC: { w: 10, pts: [[150, 2800], [150, 3100], [250, 3200], [850, 3200]] },
    hiddenD: { w: 8, pts: [[1300, 200], [1700, 200], [1780, 280], [2300, 280]] },
  };
  // grid lines: each half runs outward from a feeder
  const gridPaths = [];
  GRID.ys.forEach((y, r) => {
    const [a, b] = GRID.feeders, mid = (a + b) / 2;
    gridPaths.push({ w: 12, start: GRID.start[r], pts: [[a, y], [GRID.x0, y]] }, { w: 12, start: GRID.start[r], pts: [[a, y], [mid, y]] },
      { w: 12, start: GRID.start[r], pts: [[b, y], [mid, y]] }, { w: 12, start: GRID.start[r], pts: [[b, y], [GRID.x1, y]] });
  });
  // house footprints: 150 x 110, a service stub, a 3 x 2 via array
  const houses = HOUSES.map((h, i) => {
    const y0 = h.side > 0 ? h.y + 45 : h.y - 155, y1 = y0 + 110;
    return { ...h, i, x0: h.x - 75, x1: h.x + 75, y0, y1, stub: { w: 6, pts: [[h.x, h.y], [h.x, h.side > 0 ? y0 + 10 : y1 - 10]] } };
  });
  const HOME = { x0: 1900, y0: 4140, x1: 2160, y1: 4365, valve: [2030, 4215], sink: [2125, 4310] };
  const RES = { x0: 430, y0: 560, x1: 970, y1: 800 };
  const TOWER = { x: 1750, y: 850, r: 150 };
  const TANK = { x0: 500, y0: 1310, x1: 900, y1: 1570 };
  const MESH = { x0: 580, y0: 1095, x1: 820, y1: 1225 };
  const FILT = { cols: [580, 700, 820], rows: [1670, 1735, 1800, 1865] };
  const CL2 = [1000, 2050];

  // ---------- polyline helpers ----------
  function prep(p) { const cum = [0]; for (let i = 1; i < p.pts.length; i++) cum.push(cum[i - 1] + Math.hypot(p.pts[i][0] - p.pts[i - 1][0], p.pts[i][1] - p.pts[i - 1][1])); p.cum = cum; p.L = cum[cum.length - 1]; return p; }
  Object.values(TR).forEach(prep); gridPaths.forEach(prep); houses.forEach((h) => prep(h.stub));
  function pointAt(p, d) {
    d = clamp(d, 0, p.L);
    for (let i = 1; i < p.pts.length; i++) if (d <= p.cum[i] || i === p.pts.length - 1) {
      const u = (d - p.cum[i - 1]) / Math.max(1e-6, p.cum[i] - p.cum[i - 1]), a = p.pts[i - 1], b = p.pts[i];
      return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])];
    }
    return [...p.pts[p.pts.length - 1], 0];
  }
  function sub(p, a, b) {
    a = clamp(a, 0, p.L); b = clamp(b, 0, p.L); if (b - a < 0.5) return null;
    const out = [pointAt(p, a).slice(0, 2)];
    for (let i = 1; i < p.pts.length - 1; i++) if (p.cum[i] > a && p.cum[i] < b) out.push(p.pts[i]);
    out.push(pointAt(p, b).slice(0, 2));
    return out;
  }
  function offsetPts(pts, off) {
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[Math.min(n - 1, i + 1)];
      let n1x = 0, n1y = 0, n2x = 0, n2y = 0;
      if (i > 0) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; n1x = -dy / l; n1y = dx / l; }
      if (i < n - 1) { const dx = c[0] - b[0], dy = c[1] - b[1], l = Math.hypot(dx, dy) || 1; n2x = -dy / l; n2y = dx / l; }
      if (i === 0) { n1x = n2x; n1y = n2y; } if (i === n - 1) { n2x = n1x; n2y = n1y; }
      let mx = n1x + n2x, my = n1y + n2y; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
      const k = 1 / Math.max(0.5, mx * n1x + my * n1y);
      out.push([b[0] + mx * off * k, b[1] + my * off * k]);
    }
    return out;
  }
  const line = (ctx, pts) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); };
  const polyLen = (pts) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };

  // ---------- camera: pan + zoom only ----------
  const CAM = [
    [0, 2030, 4245, 3.3], [2.75, 2030, 4240, 3.45],
    [6.2, 700, 720, 1.3], [8.2, 700, 780, 0.92], [9.6, 710, 1120, 0.98], [11.0, 710, 1480, 0.98], [12.4, 710, 1880, 0.98], [13.3, 710, 2290, 1.05],
    [14.6, 720, 2330, 1.12], [16.6, 1180, 1650, 0.56], [18.2, 1720, 1000, 1.02], [20.0, 1745, 985, 1.06],
    [21.2, 1880, 1650, 0.86], [23.2, 1900, 2750, 0.76], [26.05, 1820, 3780, 0.72], [26.95, 2030, 4240, 3.3], [31.5, 2030, 4232, 3.5],
  ];
  // the whip runs backward along the actual conduit: home -> main -> feeder -> trunk -> tower -> bus -> pump -> plant -> reservoir
  const WHIP = prep({ pts: [[2030, 4240], [2030, 4100], [2250, 4100], [2250, 3300], [1950, 3000], [1950, 1050], [1858, 958], [1750, 850], [1642, 958], [1550, 1050], [1550, 2300], [1450, 2400], [720, 2400], [700, 2300], [700, 720]] });
  const zl = (a, b, u) => Math.exp(lerp(Math.log(a), Math.log(b), u));
  function camAt(t) {
    const [w0, w1] = EV.whip;
    if (t > w0 && t < w1) {
      const u = (t - w0) / (w1 - w0), s = io(u);
      const [x, y] = pointAt(WHIP, s * WHIP.L);
      const z = u < 0.22 ? zl(3.45, 0.85, io(u / 0.22)) : u < 0.8 ? 0.85 : zl(0.85, 1.3, io((u - 0.8) / 0.2));
      return { x, y, z };
    }
    let i = 1; while (i < CAM.length - 1 && t > CAM[i][0]) i++;
    const a = CAM[i - 1], b = CAM[i];
    const crash = a[0] === 26.05;
    const u = clamp((t - a[0]) / (b[0] - a[0]));
    const e = crash ? (u < 0.5 ? 8 * u ** 4 : 1 - 8 * (1 - u) ** 4) : io(u);
    return { x: lerp(a[1], b[1], e), y: lerp(a[2], b[2], e), z: zl(a[3], b[3], e) };
  }

  // ---------- silkscreen: everything plots stroke by stroke ----------
  const SS = []; // { pts, t0, dur, lw } or { text, x, y, size, t0, dur, align }
  const ssPath = (pts, t0, dur, lw = 2.4, col = C.silk) => SS.push({ pts, t0, dur, lw, col, L: polyLen(pts) });
  const ssText = (text, x, y, size, t0, dur = null, align = 'left', col = C.silk) => SS.push({ text, x, y, size, t0, dur: dur ?? Math.max(0.35, text.length * 0.045), align, col });
  function buildSilk() {
    // home (beat 1): outline, valve tag, faucet, sink
    ssPath(cham(HOME.x0, HOME.y0, HOME.x1, HOME.y1, 16), 0.15, 0.9, 1.3);
    ssText('HOME_0427', HOME.x0 + 14, HOME.y0 + 26, 13, 0.35, 0.6);
    ssText('VALVE_01', 2058, 4206, 11, 0.55, 0.55);
    ssText('SINK', 2104, 4345, 9, 0.9, 0.3);
    ssPath(circlePts(HOME.valve[0], HOME.valve[1], 22, 36), EV.faucetPlot[0], 0.45, 1.2);
    ssPath(cham(1950, 4190, 1975, 4240, 6), 0.65, 0.35, 1.1); // faucet base block
    ssText('RES_ZONE_04', 1130, 3362, 30, 2.3, 0.7);
    ssPath(cham(1115, 3385, 2485, 4455, 50), 2.3, 1.2, 2.2);
    // catchment + plant (beat 2)
    ssText('CATCHMENT RES-A', 420, 312, 40, 6.05, 0.75);
    ssPath(cham(RES.x0 - 16, RES.y0 - 16, RES.x1 + 16, RES.y1 + 16, 14), 6.2, 0.8, 2.6);
    ssText('INFLOW: RAIN', RES.x1 - 230, RES.y0 - 30, 20, 6.8, 0.5);
    ssPath(cham(MESH.x0 - 14, MESH.y0 - 14, MESH.x1 + 14, MESH.y1 + 14, 10), 8.5, 0.6, 2.2); ssText('SCRN_01 MESH', 850, 1150, 26, 8.7, 0.55);
    ssPath(cham(TANK.x0 - 12, TANK.y0 - 12, TANK.x1 + 12, TANK.y1 + 12, 14), 9.2, 0.7, 2.2); ssText('SETTLE_TK1', 925, 1430, 26, 9.4, 0.5);
    ssPath(cham(530, 1630, 870, 1905, 12), 10.5, 0.7, 2.2); ssText('QTZ_FILTER x12', 885, 1760, 26, 10.7, 0.6);
    ssPath(circlePts(CL2[0], CL2[1], 34, 32), 11.6, 0.45, 2.2); ssText('CL2_INJ', 1045, 2058, 26, 11.75, 0.45);
    // pump + bus + tower (beat 3)
    ssPath(cham(560, 2300, 880, 2510, 18), EV.pumpPlot[0], EV.pumpPlot[1], 2.4); ssText('PUMP_01', 560, 2560, 34, EV.pumpPlot[0] + 0.2, 0.5);
    ssText('BOOST 3x 250kW', 560, 2600, 20, 13.5, 0.6);
    ssPath(circlePts(TOWER.x, TOWER.y, TOWER.r + 70, 48), EV.towerPlot[0], 0.8, 3);
    ssText('TOWER_01 ELEV: 45M', TOWER.x, TOWER.y - TOWER.r - 92, 40, EV.towerPlot[0] + 0.3, 0.9, 'center');
    // height ruler along the bus: 0 m at the pump's level, 45 m at the tower
    const rx = 1475, ry0 = 2300, ry1 = 1060;
    ssPath([[rx, ry0], [rx, ry1]], EV.ruler[0], 0.6, 2.2);
    for (let m = 0; m <= 45; m += 5) {
      const y = lerp(ry0, ry1, m / 45), big = m % 15 === 0, tt = EV.ruler[0] + 0.5 + (m / 45) * 0.9;
      ssPath([[rx, y], [rx - (big ? 30 : 16), y]], tt, 0.12, 2);
      if (big) ssText(`${m}M`, rx - 40, y + 7, 20, tt + 0.05, 0.25, 'right');
    }
    ssPath([[1990, 1150], [2200, 1150], [2215, 1165], [2215, 1300], [1990, 1300], [1990, 1150]], EV.head - 0.25, 0.4, 2);
    ssText('HEAD: 0.44 MPa', 2005, 1190, 22, EV.head, 0.6);
    ssText('Q: 1,240 m3/h', 2005, 1230, 20, EV.head + 0.35, 0.5);
    ssText('LVL: 92%', 2005, 1268, 20, EV.head + 0.65, 0.4);
    // gravity zone (beat 4)
    ssText('GRAVITY FEED', 1990, 2420, 30, EV.zonePlot[0], 0.6); ssText('NO PUMPS BELOW', 1990, 2460, 22, EV.zonePlot[0] + 0.5, 0.6);
    ssPath([[2005, 2490], [2005, 2640], [1990, 2625], [2005, 2640], [2020, 2625]], EV.zonePlot[0] + 0.9, 0.4, 2.2);
    houses.forEach((h, i) => { const t0 = EV.zonePlot[0] + 0.3 + (i % 12) * 0.12 + (i >= 12 ? 0.6 : 0); ssPath(cham(h.x0, h.y0, h.x1, h.y1, 10), t0, 0.5, 1.8); ssText(`H${String(i + 1).padStart(2, '0')}`, h.x0 + 10, h.y0 + 24, 16, t0 + 0.3, 0.2); });
    ssText('ZONE N-04 // 23 HOMES', 1135, 3440, 26, EV.zonePlot[0] + 1.2, 0.7);
    // keep-outs and fiducial tags
    for (const k of KEEPOUTS) {
      ssPath(cham(k.x0, k.y0, k.x1, k.y1, 0).slice(0, 5), k.t0, 0.5, 2);
      const n = Math.floor((k.x1 - k.x0 + k.y1 - k.y0) / 34);
      for (let i = 1; i < n; i++) { // 45 degree hatch, clipped to the box
        const s = i * 34; const a = [k.x0 + Math.max(0, s - (k.y1 - k.y0)), k.y0 + Math.min(s, k.y1 - k.y0)], b = [k.x0 + Math.min(s, k.x1 - k.x0), k.y0 + Math.max(0, s - (k.x1 - k.x0))];
        ssPath([a, b], k.t0 + 0.4 + i * 0.03, 0.12, 1.4);
      }
      ssText('KEEP-OUT', k.x0 + 8, k.y1 + 24, 18, k.t0 + 0.6, 0.35);
    }
    ssText('FID1', 1840, 4430, 9, 1.0, 0.25); ssText('FID2', 2165, 4430, 9, 1.1, 0.25);
    // end tag under the home
    ssText('GRAVITY-FED  0.44 MPa @ TAP', HOME.x0 + 130, HOME.y1 + 40, 13, EV.endCard[0], EV.endCard[1], 'center');
  }

  function drawSilk(ctx, t, view) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'miter';
    for (const s of SS) {
      if (t < s.t0) continue;
      const u = clamp((t - s.t0) / s.dur);
      if (s.pts) {
        ctx.strokeStyle = s.col; ctx.lineWidth = s.lw; ctx.globalAlpha = 0.92;
        ctx.setLineDash(u < 1 ? [s.L * u, s.L + 10] : []);
        line(ctx, s.pts); ctx.stroke(); ctx.setLineDash([]);
        if (u < 1) { const p = penPoint(s.pts, s.L * u); pen(ctx, p[0], p[1], s.lw * 2.2); }
      } else {
        ctx.font = `${s.size}px "${FONT}"`; ctx.fillStyle = s.col; ctx.globalAlpha = 0.95; ctx.textAlign = 'left';
        const cw = s.size * 0.5, n = s.text.length, x0 = s.align === 'center' ? s.x - (n * cw) / 2 : s.align === 'right' ? s.x - n * cw : s.x;
        const k = u * n, full = Math.floor(k);
        if (full > 0) ctx.fillText(s.text.slice(0, full), x0, s.y);
        if (full < n) {
          const p = k - full, cx = x0 + full * cw;
          // the partial glyph is revealed by the plotter head sweeping across it (left to right, then down)
          ctx.save(); ctx.beginPath(); ctx.rect(cx - 1, s.y - s.size, cw * p + 1, s.size * 1.35); ctx.clip(); ctx.fillText(s.text[full], cx, s.y); ctx.restore();
          pen(ctx, cx + cw * p, s.y - s.size * 0.32, s.size * 0.12);
        }
      }
    }
    ctx.globalAlpha = 1;
  }
  function penPoint(pts, d) { let acc = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + l >= d) { const u = (d - acc) / (l || 1); return [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]; } acc += l; } return pts[pts.length - 1]; }
  function pen(ctx, x, y, r) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.35, 'rgba(242,238,225,0.45)'); g.addColorStop(1, 'rgba(242,238,225,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  // ---------- copper ----------
  let VIAS = [], lamPattern = null;
  const ALLTR = () => [...Object.values(TR), ...gridPaths, ...houses.map((h) => h.stub)];
  function segDist(px, py, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1; const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / l2); return Math.hypot(px - a[0] - u * dx, py - a[1] - u * dy); }
  function inPoly(x, y, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }
  function buildVias() {
    const trs = ALLTR();
    const blocks = [[RES.x0 - 40, RES.y0 - 40, RES.x1 + 40, RES.y1 + 40], [TANK.x0 - 30, TANK.y0 - 30, TANK.x1 + 30, TANK.y1 + 30], [MESH.x0 - 40, MESH.y0 - 40, MESH.x1 + 40, MESH.y1 + 40],
      [520, 1620, 880, 1915], [550, 2290, 890, 2520], [HOME.x0 - 30, HOME.y0 - 30, HOME.x1 + 30, HOME.y1 + 30], [1960, 1130, 2240, 1320], ...KEEPOUTS.map((k) => [k.x0 - 20, k.y0 - 20, k.x1 + 20, k.y1 + 40]),
      ...houses.map((h) => [h.x0 - 25, h.y0 - 25, h.x1 + 25, h.y1 + 25]), [CL2[0] - 70, CL2[1] - 70, CL2[0] + 70, CL2[1] + 70]];
    for (const poly of POURS) {
      const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
      for (let y = Math.min(...ys) + 40; y < Math.max(...ys) - 30; y += 72) for (let x = Math.min(...xs) + 40 + ((y / 72) % 2) * 36; x < Math.max(...xs) - 30; x += 72) {
        if (!inPoly(x, y, poly)) continue;
        if (Math.hypot(x - TOWER.x, y - TOWER.y) < TOWER.r + 120) continue;
        if (blocks.some((b) => x > b[0] && x < b[2] && y > b[1] && y < b[3])) continue;
        if (FIDS.some((f) => Math.hypot(x - f[0], y - f[1]) < 70)) continue;
        if (trs.some((tr) => tr.pts.some((p, i) => i > 0 && segDist(x, y, tr.pts[i - 1], p) < tr.w / 2 + GAP + 22))) continue;
        VIAS.push([x, y]);
      }
    }
  }
  function makeLaminate() {
    const s = 64, c = G.makeCanvas(s, s), x = c.getContext('2d');
    x.fillStyle = C.lam; x.fillRect(0, 0, s, s);
    // glass-fibre weave: bundles alternate warp / weft in a checker, each bundle a few fine fibres
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const horiz = (i + j) % 2 === 0, x0 = i * 16, y0 = j * 16;
      x.fillStyle = horiz ? 'rgba(28,70,48,0.55)' : 'rgba(20,56,38,0.55)'; x.fillRect(x0 + 1, y0 + 1, 14, 14);
      x.strokeStyle = 'rgba(70,130,95,0.22)'; x.lineWidth = 0.6;
      for (let k = 3; k < 15; k += 3) { x.beginPath(); if (horiz) { x.moveTo(x0 + 1, y0 + k); x.lineTo(x0 + 15, y0 + k); } else { x.moveTo(x0 + k, y0 + 1); x.lineTo(x0 + k, y0 + 15); } x.stroke(); }
    }
    for (let k = 0; k < 140; k++) { x.fillStyle = `rgba(${hash(k, 1) > 0.5 ? '90,150,110' : '0,0,0'},${0.06 + hash(k, 2) * 0.08})`; x.fillRect(hash(k, 3) * s, hash(k, 4) * s, 1, 1); }
    return c;
  }

  function rimW(z) { return (1.6 * Math.sqrt(z)) / z; }
  function drawCopper(ctx, t, cam, view) {
    const z = cam.z, rw = rimW(z);
    // laminate
    ctx.fillStyle = lamPattern; ctx.fillRect(view.x0, view.y0, view.x1 - view.x0, view.y1 - view.y0);
    // ground pours with bevelled rims
    for (const p of POURS) { line(ctx, p); ctx.closePath(); ctx.fillStyle = C.mask; ctx.fill(); ctx.strokeStyle = C.rim; ctx.lineWidth = rw; ctx.stroke(); }
    // isolation channels (bare laminate) around traces, pads and keep-outs
    ctx.save(); ctx.fillStyle = lamPattern; ctx.strokeStyle = lamPattern; ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    for (const tr of ALLTR()) { ctx.lineWidth = tr.w + 2 * GAP; line(ctx, tr.pts); ctx.stroke(); }
    const rect = (x0, y0, x1, y1) => { ctx.fillRect(x0, y0, x1 - x0, y1 - y0); };
    rect(RES.x0 - GAP * 1.5, RES.y0 - GAP * 1.5, RES.x1 + GAP * 1.5, RES.y1 + GAP * 1.5);
    rect(TANK.x0, TANK.y0, TANK.x1, TANK.y1);
    rect(MESH.x0 - GAP, MESH.y0 - GAP, MESH.x1 + GAP, MESH.y1 + GAP);
    for (const k of KEEPOUTS) rect(k.x0, k.y0, k.x1, k.y1);
    ctx.beginPath(); ctx.arc(TOWER.x, TOWER.y, TOWER.r + 58, 0, Math.PI * 2); ctx.fill();
    for (const f of FIDS) { ctx.beginPath(); ctx.arc(f[0], f[1], 38, 0, Math.PI * 2); ctx.fill(); }
    ctx.beginPath(); ctx.arc(CL2[0], CL2[1], 36, 0, Math.PI * 2); ctx.fill();
    for (const h of houses) rect(h.x - 46, (h.y0 + h.y1) / 2 - 34, h.x + 46, (h.y0 + h.y1) / 2 + 34);
    rect(HOME.valve[0] - 30, HOME.valve[1] - 30, HOME.valve[0] + 30, HOME.valve[1] + 30);
    rect(HOME.sink[0] - 26, HOME.sink[1] - 22, HOME.sink[0] + 26, HOME.sink[1] + 22);
    ctx.restore();
    // settling tank floor: etched clearance with faint baffle copper
    ctx.save(); ctx.fillStyle = 'rgba(28,106,68,0.18)'; for (let i = 0; i < 4; i++) ctx.fillRect(TANK.x0 + 30, TANK.y0 + 40 + i * 60, TANK.x1 - TANK.x0 - 60, 6); ctx.restore();
    // traces: copper under solder mask, bevelled rim + a faint top-left highlight
    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    for (const tr of ALLTR()) {
      line(ctx, tr.pts); ctx.strokeStyle = C.rim; ctx.lineWidth = tr.w + 2 * rw; ctx.stroke();
      ctx.strokeStyle = C.mask; ctx.lineWidth = tr.w; ctx.stroke();
      ctx.save(); ctx.translate(-0.25 * tr.w, -0.25 * tr.w); ctx.strokeStyle = 'rgba(122,214,160,0.16)'; ctx.lineWidth = tr.w * 0.18; line(ctx, tr.pts); ctx.stroke(); ctx.restore();
    }
    // stitching vias (tented): copper ring + drill
    for (const [x, y] of VIAS) {
      if (x < view.x0 - 20 || x > view.x1 + 20 || y < view.y0 - 20 || y > view.y1 + 20) continue;
      ctx.fillStyle = C.rim; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0A2A1B'; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
    }
    // fiducials: bare copper dot (ENIG) in a mask-free ring
    for (const [x, y] of FIDS) { goldDisc(ctx, x, y, 13); ctx.strokeStyle = 'rgba(74,169,119,0.5)'; ctx.lineWidth = rw; ctx.beginPath(); ctx.arc(x, y, 38, 0, Math.PI * 2); ctx.stroke(); }
    // ENIG pads
    goldRect(ctx, RES.x0, RES.y0, RES.x1, RES.y1, 10);
    goldRect(ctx, MESH.x0, MESH.y0, MESH.x1, MESH.y1, 6);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { const x = MESH.x0 + 18 + i * 25.5, y = MESH.y0 + 22 + j * 29; ctx.fillStyle = '#0A2A1B'; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); }
    for (const x of FILT.cols) for (const y of FILT.rows) goldRect(ctx, x - 17, y - 17, x + 17, y + 17, 3);
    goldDisc(ctx, CL2[0], CL2[1], 20);
    goldRect(ctx, 610, 2290, 670, 2330, 4); goldRect(ctx, 730, 2290, 790, 2330, 4); goldRect(ctx, 700, 2380, 740, 2420, 4);
    goldDisc(ctx, TOWER.x, TOWER.y, TOWER.r);
    for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, x = TOWER.x + Math.cos(a) * (TOWER.r + 32), y = TOWER.y + Math.sin(a) * (TOWER.r + 32); ctx.fillStyle = C.rim; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#0A2A1B'; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); }
    for (const h of houses) { const cy = (h.y0 + h.y1) / 2; for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) goldDisc(ctx, h.x - 28 + i * 28, cy - 14 + j * 28, 8); }
    goldDisc(ctx, HOME.valve[0], HOME.valve[1], 14);
    goldRect(ctx, HOME.sink[0] - 14, HOME.sink[1] - 10, HOME.sink[0] + 14, HOME.sink[1] + 10, 3);
  }
  function goldRect(ctx, x0, y0, x1, y1, r) {
    ctx.fillStyle = '#0B2A1A'; ctx.beginPath(); ctx.roundRect(x0 - 3, y0 - 3, x1 - x0 + 6, y1 - y0 + 6, r + 2); ctx.fill();
    const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#EBCB7A'); g.addColorStop(0.45, C.gold); g.addColorStop(1, '#B38D3E');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, r); ctx.fill();
  }
  function goldDisc(ctx, x, y, r) {
    ctx.fillStyle = '#0B2A1A'; ctx.beginPath(); ctx.arc(x, y, r + 3, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, '#F4DB98'); g.addColorStop(0.55, C.gold); g.addColorStop(1, '#A88438');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  // ---------- water: layered streamlines, parabolic speed profile, additive glow ----------
  function stream(ctx, p, front, t, { alpha = 1, tail = Infinity, glow = 1, lanes = null, speed = 1, w = null, seed = 0 } = {}) {
    if (front <= 0) return;
    const pts = sub(p, Math.max(0, front - tail), front); if (!pts) return;
    const ww = w || p.w, n = lanes || Math.max(3, Math.min(7, Math.round(ww / 5)));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (glow > 0) {
      line(ctx, pts); ctx.strokeStyle = `rgba(170,224,235,${0.07 * alpha * glow})`; ctx.lineWidth = ww * 2.4; ctx.stroke();
      ctx.strokeStyle = `rgba(170,224,235,${0.16 * alpha * glow})`; ctx.lineWidth = ww * 0.95; ctx.stroke();
    }
    for (let i = 0; i < n; i++) {
      const f = n === 1 ? 0 : (i / (n - 1)) * 2 - 1, h = hash(i + 1, seed + 7);
      const lane = offsetPts(pts, f * ww * 0.36);
      const v = (260 + 120 * h) * (1 - 0.6 * f * f) * speed; // centre lanes run fastest
      const dl = ww * (1.2 + 1.6 * h), gl = ww * (0.5 + 0.9 * hash(i, seed + 3));
      ctx.setLineDash([dl, gl]); ctx.lineDashOffset = -t * v - h * 500;
      line(ctx, lane); ctx.strokeStyle = `rgba(170,224,235,${(0.55 + 0.35 * (1 - Math.abs(f))) * alpha})`; ctx.lineWidth = Math.max(1, ww * 0.085); ctx.stroke();
    }
    // white core
    ctx.setLineDash([ww * 3, ww * 1.2]); ctx.lineDashOffset = -t * 430 * speed;
    line(ctx, pts); ctx.strokeStyle = `rgba(255,255,255,${0.75 * alpha})`; ctx.lineWidth = Math.max(0.8, ww * 0.06); ctx.stroke();
    ctx.setLineDash([]);
    // the advancing front glows
    if (front < p.L && alpha > 0.4) {
      const [x, y] = pointAt(p, front), r = ww * 2.2;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${0.9 * alpha})`); g.addColorStop(0.3, `rgba(170,224,235,${0.45 * alpha})`); g.addColorStop(1, 'rgba(170,224,235,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  const glowDot = (ctx, x, y, r, a, col = '170,224,235') => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.3, `rgba(${col},${a * 0.55})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  };

  function drawWater(ctx, t) {
    const DIM = { alpha: 0.2, glow: 0, speed: 0.5 };
    // the network is always faintly live (it is pressurised); the bright parcel we follow fills over it
    for (const tr of [TR.trunk, TR.brL, TR.brR, TR.fL, TR.fR, ...gridPaths, TR.svc, TR.bus, TR.plant1a, TR.plant2a, TR.plant1b, TR.plant2b, TR.pumpOut]) stream(ctx, tr, tr.L, t, DIM);

    // beat 1: the tap opens; a pulse runs valve -> sink, then keeps flowing
    const [p0, p1] = EV.pulse;
    if (t > p0) {
      const d = TR.tap.L * tw(t, p0, p1 - p0, ease.outCubic);
      stream(ctx, TR.tap, d, t, { alpha: t < EV.crash[0] ? 1 : 0.9 });
      stream(ctx, TR.svc, TR.svc.L, t, { alpha: 0.7, speed: 0.8 });
    }

    // beat 2: rain condenses into the reservoir pad
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const [r0, r1] = EV.rain;
    for (let i = 0; i < 80; i++) {
      const ts = r0 + hash(i, 11) * (r1 - r0 - 0.8);
      if (t < ts - 0.35 || t > ts + 1.1) continue;
      const lx = 270 + hash(i, 12) * 860, ly = 370 + hash(i, 13) * 570;
      const tx = clamp(lx, RES.x0 + 20, RES.x1 - 20), ty = clamp(ly, RES.y0 + 20, RES.y1 - 20);
      if (t < ts) { const u = (t - (ts - 0.35)) / 0.35; glowDot(ctx, lx, ly, lerp(46, 9, u), 0.12 + 0.6 * u); continue; } // a drop falls toward the lens and lands
      const u = clamp((t - ts) / 0.75), e = ease.inCubic(u);
      ctx.strokeStyle = `rgba(170,224,235,${0.5 * (1 - clamp((t - ts) / 0.4))})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(lx, ly, 8 + 34 * clamp((t - ts) / 0.4), 0, Math.PI * 2); ctx.stroke();
      if (u < 1) glowDot(ctx, lerp(lx, tx, e), lerp(ly, ty, e), 14 * (1 - 0.5 * u), 0.85);
    }
    ctx.restore();
    const fill = tw(t, EV.resFill[0], EV.resFill[1] - EV.resFill[0], ease.outCubic);
    if (fill > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(170,224,235,${0.22 * fill})`; ctx.beginPath(); ctx.roundRect(RES.x0, RES.y0, RES.x1 - RES.x0, RES.y1 - RES.y0, 10); ctx.fill();
      ctx.beginPath(); ctx.roundRect(RES.x0, RES.y0, RES.x1 - RES.x0, RES.y1 - RES.y0, 10); ctx.clip();
      for (let k = 0; k < 9; k++) { // slow horizontal swirl lanes converging on the two outlets
        const y = RES.y0 + 22 + k * 25, h = hash(k, 21);
        ctx.setLineDash([60 + 80 * h, 40 + 50 * hash(k, 22)]); ctx.lineDashOffset = -t * (60 + 50 * h) * (k % 2 ? 1 : -1);
        ctx.strokeStyle = `rgba(170,224,235,${0.5 * fill})`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(RES.x0, y); ctx.lineTo(RES.x1, y); ctx.stroke();
      }
      ctx.setLineDash([]); ctx.restore();
    }

    // the dual traces through the plant (slow in the settling tank)
    const d = kf(EV.plantFlow, t);
    if (d > 0) {
      stream(ctx, TR.plant1a, d, t, { seed: 1 }); stream(ctx, TR.plant2a, d, t, { seed: 2 });
      const dt = d - 490;
      if (dt > 0) { // the tank: a broad, slow sheet of streamlines
        const tank = TANK, k = clamp(dt / 260);
        ctx.save(); ctx.beginPath(); ctx.rect(tank.x0, tank.y0, tank.x1 - tank.x0, (tank.y1 - tank.y0) * k); ctx.clip();
        const sheet = prep({ w: 330, pts: [[700, tank.y0], [700, tank.y1]] });
        stream(ctx, sheet, sheet.L, t, { lanes: 13, speed: 0.22, glow: 0.25, alpha: 0.55, seed: 5 });
        ctx.restore();
      }
      const db = d - 750;
      if (db > 0) { stream(ctx, TR.plant1b, db, t, { seed: 3 }); stream(ctx, TR.plant2b, db, t, { seed: 4 }); }
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      // mesh screen vias flicker as the water passes through
      if (t > EV.stages.screen - 0.1) for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) {
        const x = MESH.x0 + 18 + i * 25.5, y = MESH.y0 + 22 + j * 29, a = clamp((d - (y - 800)) / 60) * (0.35 + 0.35 * Math.sin(t * 9 + i * 1.7 + j));
        if (a > 0) glowDot(ctx, x, y, 12, a);
      }
      // quartz pads light up row by row
      for (const y of FILT.rows) { const a = clamp((d + 260 - (y - 800)) / 80) ; if (a > 0) for (const x of FILT.cols) { ctx.fillStyle = `rgba(170,224,235,${0.28 * a})`; ctx.fillRect(x - 17, y - 17, 34, 34); glowDot(ctx, x, y, 26, 0.25 * a * (0.7 + 0.3 * Math.sin(t * 5 + x))); } }
      ctx.restore();
      // chlorine: white-silver pulses injected into the right-hand trace
      if (t > EV.stages.chlorine - 0.35) {
        const cd = TR.cl2.L * tw(t, EV.stages.chlorine - 0.35, 0.35);
        stream(ctx, TR.cl2, cd, t, { lanes: 2, speed: 1.4, seed: 9 });
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, CL2[0], CL2[1], 36, 0.4 + 0.25 * Math.sin(t * 7), '255,255,255'); ctx.restore();
      }
    }

    // beat 3: pump inductor pulses amber, the bus carries the water up to the tower
    if (t > EV.pumpOn) {
      const on = clamp((t - EV.pumpOn) / 0.3), beat = 0.5 + 0.5 * Math.sin((t - EV.pumpOn) * Math.PI * 2 * 2.2);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      glowDot(ctx, 720, 2410, 170, 0.35 * on * (0.55 + 0.45 * beat), '255,190,84');
      ctx.restore();
      stream(ctx, TR.pumpOut, TR.pumpOut.L, t, { speed: 1.6 });
    }
    const bd = kf(EV.busFlow, t);
    if (bd > 0) stream(ctx, TR.bus, bd, t, { speed: 1.8, seed: 6 });
    // tower accumulates charge: concentric streamlines rotating at different speeds
    const lv = tw(t, EV.towerFill[0], EV.towerFill[1] - EV.towerFill[0], ease.outCubic);
    if (lv > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const R = TOWER.r * 0.92 * Math.sqrt(lv);
      const g = ctx.createRadialGradient(TOWER.x, TOWER.y, 0, TOWER.x, TOWER.y, R); g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(0.5, 'rgba(170,224,235,0.32)'); g.addColorStop(1, 'rgba(170,224,235,0.12)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(TOWER.x, TOWER.y, R, 0, Math.PI * 2); ctx.fill();
      for (let k = 1; k <= 7; k++) {
        const r = (k / 7.5) * R, h = hash(k, 31);
        ctx.setLineDash([r * 0.9, r * 0.5]); ctx.lineDashOffset = -t * (90 + 120 * h) * (k % 2 ? 1 : -0.6);
        ctx.strokeStyle = `rgba(170,224,235,${0.6})`; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(TOWER.x, TOWER.y, r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.setLineDash([]); ctx.restore();
    }

    // beat 4: gravity pushes it out: trunk, 45-degree branches, feeders, grid
    const td = kf(EV.trunkFlow, t); if (td > 0) stream(ctx, TR.trunk, td, t, { speed: 1.5, seed: 8 });
    const brd = kf(EV.branchFlow, t); if (brd > 0) { stream(ctx, TR.brL, brd, t, { speed: 1.4, seed: 10 }); stream(ctx, TR.brR, brd, t, { speed: 1.4, seed: 11 }); }
    const gd = kf(EV.gridFlow, t);
    if (gd > 0) {
      stream(ctx, TR.fL, gd, t, { seed: 12 }); stream(ctx, TR.fR, gd, t, { seed: 13 });
      gridPaths.forEach((gp, i) => stream(ctx, gp, gd - gp.start, t, { seed: 20 + i, speed: 1.1 }));
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const h of houses) {
      if (t < h.lit - 0.12) continue;
      stream(ctx, h.stub, h.stub.L * tw(t, h.lit - 0.12, 0.2), t, { lanes: 2, glow: 0.6, seed: h.i });
      const a = tw(t, h.lit, 0.25), cy = (h.y0 + h.y1) / 2;
      for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) glowDot(ctx, h.x - 28 + i * 28, cy - 14 + j * 28, 20, a * (0.45 + 0.15 * Math.sin(t * 6 + i + j * 2 + h.i)));
    }
    ctx.restore();

    // beat 5: the parcel arrives: service line, valve flash, continuous pressurised stream to the sink
    const sd = kf(EV.serviceFlow, t);
    if (sd > 0) stream(ctx, TR.svc, sd, t, { speed: 1.4, seed: 40 });
    if (t > EV.flash) {
      stream(ctx, TR.tap, TR.tap.L, t, { speed: 2.2, seed: 41, glow: 1.4 });
      const f = clamp((t - EV.flash) / 0.9);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      glowDot(ctx, HOME.valve[0], HOME.valve[1], 30 + 60 * f, 0.9 * (1 - f) + 0.35, '170,224,235');
      glowDot(ctx, HOME.sink[0], HOME.sink[1], 24 + 30 * f, 0.7 * (1 - f) + 0.3, '170,224,235');
      ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - f)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(HOME.valve[0], HOME.valve[1], 20 + 90 * f, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    // valve pad glows from the moment it opens
    if (t > EV.leverOpen) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, HOME.valve[0], HOME.valve[1], 34, 0.35 + 0.1 * Math.sin(t * 4)); ctx.restore(); }
  }

  // amber inductor symbol + faucet lever (they move, so they are drawn here rather than in the static silkscreen list)
  function drawSymbols(ctx, t) {
    // inductor: four coil humps between the pump pads, plotted in amber
    const [p0, pd] = EV.pumpPlot;
    if (t > p0) {
      const pts = [[600, 2410]]; for (let k = 0; k < 4; k++) for (let i = 1; i <= 12; i++) { const a = Math.PI - (i / 12) * Math.PI; pts.push([620 + k * 40 + 20 - 20 * Math.cos(Math.PI - a), 2410 - 22 * Math.sin(a)]); }
      pts.push([800, 2410]);
      const L = polyLen(pts), u = clamp((t - p0) / pd);
      const beat = t > EV.pumpOn ? 0.5 + 0.5 * Math.sin((t - EV.pumpOn) * Math.PI * 2 * 2.2) : 0;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(u < 1 ? [L * u, L + 10] : []);
      if (t > EV.pumpOn) { ctx.globalCompositeOperation = 'lighter'; line(ctx, pts); ctx.strokeStyle = `rgba(255,190,84,${0.25 + 0.3 * beat})`; ctx.lineWidth = 16; ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
      line(ctx, pts); ctx.strokeStyle = C.amber; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
      if (u < 1) { const p = penPoint(pts, L * u); pen(ctx, p[0], p[1], 6); }
      // core lines of the inductor
      if (u >= 1) { ctx.strokeStyle = C.amber; ctx.lineWidth = 3; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(620, 2365); ctx.lineTo(780, 2365); ctx.moveTo(620, 2355); ctx.lineTo(780, 2355); ctx.stroke(); ctx.globalAlpha = 1; }
    }
    // faucet lever: plots, then turns 90 degrees open
    const [f0, fd] = EV.faucetPlot;
    if (t > f0 + 0.4) {
      const u = clamp((t - f0 - 0.4) / (fd - 0.4)), open = tw(t, EV.leverOpen, 0.3, ease.outBack);
      const a = lerp(Math.PI, Math.PI * 1.5, open), [vx, vy] = HOME.valve;
      const pts = [[vx, vy], [vx + Math.cos(a) * 46, vy + Math.sin(a) * 46]];
      ctx.save(); ctx.strokeStyle = C.silk; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.setLineDash(u < 1 ? [46 * u, 60] : []); line(ctx, pts); ctx.stroke();
      if (u >= 1) { ctx.fillStyle = C.silk; ctx.beginPath(); ctx.arc(pts[1][0], pts[1][1], 4.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      if (u >= 1) { ctx.save(); ctx.strokeStyle = C.silk; ctx.lineWidth = 1; ctx.globalAlpha = 0.6 * tw(t, EV.leverOpen, 0.3); ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(vx, vy, 34, Math.PI, a); ctx.stroke(); ctx.restore(); }
    }
    // moving elevation marker riding up the bus
    const bd = kf(EV.busFlow, t);
    if (t > EV.ruler[0] + 0.6 && bd > 0 && t < 20.5) {
      const ry0 = 2300, ry1 = 1060, [, y] = pointAt(TR.bus, bd), m = clamp((ry0 - y) / (ry0 - ry1)) * 45;
      const yy = clamp(y, ry1, ry0);
      ctx.fillStyle = C.silk; ctx.font = `22px "${FONT}"`; ctx.textAlign = 'left';
      ctx.beginPath(); ctx.moveTo(1490, yy); ctx.lineTo(1508, yy - 9); ctx.lineTo(1508, yy + 9); ctx.closePath(); ctx.fill();
      ctx.fillText(`ELEV ${m.toFixed(1)}M`, 1600, yy + 8);
    }
  }

  // ---------- screen space: depth of field, motes, HUD, subtitles ----------
  let dofMask = null;
  function dof(ctx) {
    const cv = ctx.canvas, w = Math.ceil(cv.width / 4), h = Math.ceil(cv.height / 4);
    const a = G.scratch('dofA', w, h), ax = a.getContext('2d');
    ax.globalCompositeOperation = 'source-over'; ax.clearRect(0, 0, w, h); ax.filter = 'blur(6px)'; ax.drawImage(cv, 0, 0, w, h); ax.filter = 'none';
    if (!dofMask || dofMask.height !== h) {
      dofMask = G.makeCanvas(w, h); const mx = dofMask.getContext('2d'), g = mx.createLinearGradient(0, 0, 0, h);
      const b = 180 / H, r = 140 / H; // 180 px blurred bands (the brief's 120 px, scaled to 1080 x 1920) with a soft ramp
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(b, 'rgba(0,0,0,1)'); g.addColorStop(b + r, 'rgba(0,0,0,0)');
      g.addColorStop(1 - b - r, 'rgba(0,0,0,0)'); g.addColorStop(1 - b, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,1)');
      mx.fillStyle = g; mx.fillRect(0, 0, w, h);
    }
    ax.globalCompositeOperation = 'destination-in'; ax.drawImage(dofMask, 0, 0); ax.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(a, 0, 0, w, h, 0, 0, cv.width, cv.height); ctx.restore();
  }
  function smear(ctx, vx, vy) {
    const sp = Math.hypot(vx, vy); if (sp < 14) return;
    const cv = ctx.canvas, w = Math.ceil(cv.width / 2), h = Math.ceil(cv.height / 2), k = G.scale || 1;
    const a = G.scratch('smear', w, h), ax = a.getContext('2d'); ax.clearRect(0, 0, w, h); ax.drawImage(cv, 0, 0, w, h);
    const n = 4, len = Math.min(sp, 160) * 0.9, ux = vx / sp, uy = vy / sp;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 1; i <= n; i++) { ctx.globalAlpha = 0.5 / (i + 0.6); ctx.drawImage(a, 0, 0, w, h, -ux * len * k * (i / n), -uy * len * k * (i / n), cv.width, cv.height); }
    ctx.restore();
  }
  function motes(ctx, t, cam) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) {
      const par = 0.12 + 0.2 * hash(i, 51);
      const x = ((hash(i, 52) * W * 1.4 - cam.x * cam.z * par * 0.25 + t * 14 * (hash(i, 53) - 0.5)) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2;
      const y = ((hash(i, 54) * H * 1.2 - cam.y * cam.z * par * 0.25 - t * 10 * (0.3 + hash(i, 55))) % (H * 1.2) + H * 1.2) % (H * 1.2) - H * 0.1;
      const r = 26 + 70 * hash(i, 56), col = hash(i, 57) > 0.6 ? '217,178,91' : hash(i, 57) > 0.25 ? '170,224,235' : '242,238,225';
      const a = 0.05 + 0.07 * hash(i, 58) * (0.7 + 0.3 * Math.sin(t * 0.8 + i));
      const g = ctx.createRadialGradient(x, y, r * 0.55, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.85, `rgba(${col},${a * 0.8})`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // screen text that plots like silkscreen (left-to-right plotter sweep)
  function hudText(ctx, str, x, y, size, t0, dur, t, { align = 'left', col = C.silk, alpha = 1 } = {}) {
    if (t < t0) return;
    ctx.save(); ctx.font = `${size}px "${FONT}"`; ctx.fillStyle = col; ctx.globalAlpha = alpha; ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 8;
    const cw = ctx.measureText('M').width, n = str.length, x0 = align === 'right' ? x - n * cw : align === 'center' ? x - (n * cw) / 2 : x;
    const k = clamp((t - t0) / dur) * n, full = Math.floor(k);
    if (full > 0) ctx.fillText(str.slice(0, full), x0, y);
    if (full < n) { const p = k - full, cx = x0 + full * cw; ctx.save(); ctx.beginPath(); ctx.rect(cx - 1, y - size, cw * p + 1, size * 1.4); ctx.clip(); ctx.fillText(str[full], cx, y); ctx.restore(); ctx.shadowBlur = 0; pen(ctx, cx + cw * p, y - size * 0.3, size * 0.1); }
    ctx.restore();
  }
  // subtitles: short chunks timed across each voice line
  const CHUNKS = [];
  VO.forEach((v) => {
    const words = v.text.split(' '), parts = []; let cur = [];
    for (const w of words) { cur.push(w); if (cur.length >= 5 || (/[,.:]$/.test(w) && cur.length >= 3)) { parts.push(cur.join(' ')); cur = []; } }
    if (cur.length) { if (cur.length < 2 && parts.length) parts[parts.length - 1] += ' ' + cur.join(' '); else parts.push(cur.join(' ')); }
    const total = parts.reduce((s, p) => s + p.length, 0); let acc = 0;
    parts.forEach((p) => { const a = v.at + (acc / total) * v.len; acc += p.length; CHUNKS.push({ text: p, t0: a, t1: v.at + (acc / total) * v.len + 0.12 }); });
  });
  function subtitles(ctx, t) {
    const c = CHUNKS.find((k) => t >= k.t0 && t < k.t1); if (!c) return;
    const a = Math.min(clamp((t - c.t0) / 0.08), clamp((c.t1 - t) / 0.08));
    ctx.save(); ctx.globalAlpha = a; ctx.font = `700 44px "${SUB}"`; ctx.textAlign = 'center';
    const y = 1440, w = ctx.measureText(c.text).width;
    ctx.fillStyle = 'rgba(5,25,15,0.62)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2 - 22, y - 44, w + 44, 62, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(74,169,119,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = C.silk; ctx.fillText(c.text, W / 2, y);
    ctx.restore();
  }
  let scrim = null;
  function hud(ctx, t, cam) {
    const x = 64;
    if (!scrim) { scrim = ctx.createLinearGradient(0, 0, 0, 440); scrim.addColorStop(0, 'rgba(3,14,9,0.7)'); scrim.addColorStop(0.7, 'rgba(3,14,9,0.45)'); scrim.addColorStop(1, 'rgba(3,14,9,0)'); }
    ctx.fillStyle = scrim; ctx.fillRect(0, 0, W, 440);
    hudText(ctx, 'HOW TAP WATER WORKS', x, 262, 64, EV.title[0], EV.title[1], t);
    if (t > EV.title[0] + 0.9) { const u = tw(t, EV.title[0] + 0.9, 0.4); ctx.fillStyle = C.gold; ctx.fillRect(x, 282, 120 * u, 5); }
    hudText(ctx, 'NET: MUNICIPAL_H2O  LAYER: TOP  REV C', x, 322, 21, 0.9, 0.9, t, { alpha: 0.85 });
    const bi = BEATS.findIndex((b) => t >= b.t0 && t < b.t1), b = BEATS[Math.max(0, bi)];
    hudText(ctx, `0${BEATS.indexOf(b) + 1}/05 ${b.tag}`, x, 360, 26, b.t0 + 0.15, 0.6, t, { col: C.water });
    // live telemetry, top right
    const q = t < EV.pulse[0] ? 0 : 0.18 + 0.02 * Math.sin(t * 3);
    hudText(ctx, `T+${t.toFixed(2).padStart(5, '0')}s`, W - 64, 322, 21, 0.9, 0.5, t, { align: 'right', alpha: 0.85 });
    hudText(ctx, `Q ${q.toFixed(2)} L/s  P 0.44MPa`, W - 64, 360, 21, 1.2, 0.6, t, { align: 'right', alpha: 0.85 });
  }

  // ---------- the frame ----------
  Studio.film({
    async init() {
      await Studio.loadFont(FONT, 'assets/ShareTechMono-Regular.ttf', '400');
      G.setStyle('flat');
      buildSilk(); buildVias();
      const ctx = document.getElementById('c').getContext('2d');
      lamPattern = ctx.createPattern(makeLaminate(), 'repeat');
    },
    draw(ctx, t) {
      const cam = camAt(t), prev = camAt(Math.max(0, t - 1 / 30));
      const view = { x0: cam.x - W / 2 / cam.z, x1: cam.x + W / 2 / cam.z, y0: cam.y - H / 2 / cam.z, y1: cam.y + H / 2 / cam.z };
      ctx.save();
      ctx.translate(W / 2, H / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
      drawCopper(ctx, t, cam, view);
      drawSilk(ctx, t, view);
      drawSymbols(ctx, t);
      drawWater(ctx, t);
      ctx.restore();
      smear(ctx, (cam.x - prev.x) * cam.z, (cam.y - prev.y) * cam.z);
      dof(ctx);
      motes(ctx, t, cam);
      hud(ctx, t, cam);
      subtitles(ctx, t);
    },
    post: { paper: 0, vignette: 0.42, grain: 0.03, bloom: 0.35 },
    fadeOut: 0.9,
  });
})();
