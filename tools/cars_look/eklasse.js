// Mercedes E-Class saloon (W213, 2020) after the factory drawing, no star and no lettering. Model: modell/eklasse.py. Same interface, seats and drivetrain as limo.js:
//   await loadE(); const c = eklasse({ glass: 0.22 }); E.SEAT for the dummies, c.screen(cockpitScreen) from sportlimo.js
import { loadCar, makeCar } from './suv.js'; import { LIMO } from './limo.js'; import { R as WR } from './wheel.js';
export const E = { ...LIMO, RAW: null, url: '/tools/cars_look/modell/eklasse', spring: 0x24262a, R: 0.332, K: 0.332 / WR, AX: [1.4695, -1.4695], TRACK: 0.790, plates: [[0.868, 0.418], [-3.982, 0.836, 0.05]], roofY: 1.33, cab: { ...LIMO.cab, x0: -2.10 } };
export const loadE = () => loadCar(E), eklasse = (o = {}) => makeCar(E, { paint: [16, 30, 78], flake: 1, style: 'multi', seats: 0xc9b797, lining: 0x7d7264, ...o });
