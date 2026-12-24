// Second car of the series since 24.12.2026: big family SUV after Ali's pictures, no badge and no lettering. Model: modell/xc.py. Same interface as x5m.js:
//   await loadXC(); const c = xc({ glass: 0.22 }); XC.SEAT for the dummies
import { loadCar, makeCar } from './suv.js'; import { LIMO } from './limo.js'; import { R as WR } from './wheel.js';
const UP = 0.195, up = p => [p[0], p[1] + UP, p[2]], seat = s => ({ ...s, hip: up(s.hip), ...(s.wheel ? { wheel: up(s.wheel) } : {}), feet: Object.fromEntries(Object.entries(s.feet).map(([k, f]) => [k, { ...f, p: up(f.p) }])) });
export const XC = { ...LIMO, RAW: null, spring: 0x24262a, lens: 0.35, kennzeichen: 'HCW 052', url: '/tools/cars_look/modell/xc', R: 0.375, K: 0.375 / WR, AX: [1.492, -1.492], TRACK: 0.850, plates: [[0.908, 0.588], [-3.987, 0.935, 0.10]], roofY: 1.60, wheelAt: up(LIMO.wheelAt), cab: { x0: -2.45, x1: 0.95, x1low: 0.95, y0: 0.42, zy: 1.10, w: 0.85, c: [-0.5, 1.22] }, SEAT: { driver: seat(LIMO.SEAT.driver), passenger: seat(LIMO.SEAT.passenger) } };
const heben = c => { c.parts.belly.position.y += 0.10; return c; };      // the shared underbody plate hangs too low for this body
export const loadXC = () => loadCar(XC), xc = (o = {}) => heben(makeCar(XC, { paint: [24, 42, 70], flake: 0.45, style: 'doppel7', finish: 'cut', caliper: 0x2a2c30, seats: 0xa89a8c, lining: 0xc9c0b4, ...o }));
