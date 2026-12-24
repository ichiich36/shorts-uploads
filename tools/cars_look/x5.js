// BMW X5 (G05, 2018) after the factory drawing, no badge and no lettering. Model: modell/x5.py. Same interface as limo.js, seats 17.5 cm higher:
//   await loadX5(); const c = x5({ glass: 0.22 }); X5.SEAT for the dummies
import { loadCar, makeCar } from './suv.js'; import { LIMO } from './limo.js'; import { R as WR } from './wheel.js';
const UP = 0.175, up = p => [p[0], p[1] + UP, p[2]], seat = s => ({ ...s, hip: up(s.hip), ...(s.wheel ? { wheel: up(s.wheel) } : {}), feet: Object.fromEntries(Object.entries(s.feet).map(([k, f]) => [k, { ...f, p: up(f.p) }])) });
export const X5 = { ...LIMO, RAW: null, spring: 0x24262a, url: '/tools/cars_look/modell/x5', R: 0.3745, K: 0.3745 / WR, AX: [1.4875, -1.4875], TRACK: 0.842, plates: [[0.880, 0.575], [-3.918, 0.940, 0.18]], roofY: 1.60, wheelAt: up(LIMO.wheelAt), cab: { x0: -2.40, x1: 0.92, x1low: 0.92, y0: 0.42, zy: 1.10, w: 0.86, c: [-0.5, 1.22] }, SEAT: { driver: seat(LIMO.SEAT.driver), passenger: seat(LIMO.SEAT.passenger) } };
export const loadX5 = () => loadCar(X5), x5 = (o = {}) => makeCar(X5, { paint: [222, 226, 230], flake: 0.3, style: 'star', seats: 0xc9b797, lining: 0x7d7264, ...o });
// tuning version after the top model (Ali 24.12.2026): wider arches, carbon lip, skirts, diffuser and roof spoiler, four round tailpipes, rims from felgen.js. Build: modell/x5.py --tuning
export const XT = { ...X5, RAW: null, url: X5.url + '_tuning', TRACK: 0.861 };
export const loadXT = () => loadCar(XT), xTuning = (o = {}) => makeCar(XT, { paint: [222, 226, 230], flake: 0.3, style: 'doppel', finish: 'cut', caliper: 0x1c4fa8, seats: 0x2a2a2e, lining: 0x2c2c30, ...o });
