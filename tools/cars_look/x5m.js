// Main car of the series since 24.12.2026: black SUV with the size of an X5 M of 2015 and our own face, lamps, tail and rims (Ali: "ändere es leicht"), no badge and no lettering. Model: modell/x5m.py. Same interface as x5.js:
//   await loadX5M(); const c = x5m({ glass: 0.22 }); XM.SEAT for the dummies; x5m({ style: 'turbine', finish: 'schwarz' }) = black multi-spoke rims
import { loadCar, makeCar } from './suv.js'; import { LIMO } from './limo.js'; import { R as WR } from './wheel.js';
const UP = 0.155, up = p => [p[0], p[1] + UP, p[2]], seat = s => ({ ...s, hip: up(s.hip), ...(s.wheel ? { wheel: up(s.wheel) } : {}), feet: Object.fromEntries(Object.entries(s.feet).map(([k, f]) => [k, { ...f, p: up(f.p) }])) });
export const XM = { ...LIMO, RAW: null, spring: 0x24262a, lens: 0.35, url: '/tools/cars_look/modell/x5m', R: 0.370, K: 0.370 / WR, AX: [1.4665, -1.4665], TRACK: 0.866, plates: [[0.902, 0.528], [-3.876, 0.965, 0.10]], roofY: 1.57, wheelAt: up(LIMO.wheelAt), cab: { x0: -2.40, x1: 0.92, x1low: 0.92, y0: 0.42, zy: 1.08, w: 0.85, c: [-0.5, 1.20] }, SEAT: { driver: seat(LIMO.SEAT.driver), passenger: seat(LIMO.SEAT.passenger) } };
// second tail lamp: light band over the full width, build with x5m.py --licht2
export const XM2 = { ...XM, url: XM.url + '_r2' };
export const loadX5M = (S = XM) => loadCar(S), x5m = (o = {}, S = XM) => makeCar(S, { paint: [187, 171, 146], flake: 0, style: 'ypaar', finish: 'glanz', caliper: 0x1c4fa8, seats: 0x2a2a2e, lining: 0x2c2c30, ...o });
