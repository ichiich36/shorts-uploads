// Example car of the series since 23.12.2026: mid-size saloon, proportions of a real car (see modell/limo.py), face and badges are our own. Same interface as suv():
//   await loadLimo(); const c = limo({ paint, glass: 0.22 }); c.group, c.roll(d, steer), c.steer(a), c.lights(k), c.brake(k), c.blink(k), c.xray(k), c.parts, LIMO.SEAT
// Engine lengthwise in front, gearbox behind it, propeller shaft (shaft_k), rear differential (shaft_diff), driven rear axle (shaft_r), battery in the boot.
import { loadCar, makeCar } from './suv.js'; import { R as WR } from './wheel.js';
export const LIMO = { url: '/tools/cars_look/modell/limo', R: 0.338, AX: [1.4255, -1.4255], TRACK: 0.795, K: 0.338 / WR, plates: [[0.862, 0.428], [-3.874, 0.800]], wheelAt: [0.2655, 1.0, -0.37], tilt: 0.4115,
  cab: { x0: -2.05, x1: 0.92, x1low: 0.92, y0: 0.32, zy: 0.93, w: 0.80, c: [-0.45, 1.05] },
  // seats for the dummy: scale 0.82, add d.group to c.body
  SEAT: { driver: { hip: [-0.08, 0.700, -0.37], wheel: [0.2655, 1.0, -0.37], r: 0.175, tilt: 0.4115, lean: -0.46, feet: { R: { p: [0.60, 0.455, -0.28], pitch: 0.6 }, L: { p: [0.53, 0.430, -0.48], pitch: 0.35 } } }, passenger: { hip: [-0.08, 0.700, 0.37], lean: -0.46, feet: { R: { p: [0.54, 0.425, 0.46], pitch: 0.3 }, L: { p: [0.52, 0.425, 0.29], pitch: 0.3 } } } } };
export const loadLimo = () => loadCar(LIMO), limo = o => makeCar(LIMO, o);
