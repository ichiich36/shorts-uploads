// Mercedes E-Class saloon (W213, 2020) after the factory drawing, no star and no lettering. Model: modell/eklasse.py. Same interface, seats and drivetrain as limo.js:
//   await loadE(); const c = eklasse({ glass: 0.22 }); E.SEAT for the dummies, c.screen(cockpitScreen) from sportlimo.js
import { loadCar, makeCar } from './suv.js'; import { LIMO } from './limo.js'; import { R as WR } from './wheel.js';
export const E = { ...LIMO, RAW: null, url: '/tools/cars_look/modell/eklasse', spring: 0x24262a, R: 0.332, K: 0.332 / WR, AX: [1.4695, -1.4695], TRACK: 0.790, plates: [[0.868, 0.418], [-3.982, 0.836, 0.05]], roofY: 1.33, cab: { ...LIMO.cab, x0: -2.10 } };
export const loadE = () => loadCar(E), eklasse = (o = {}) => makeCar(E, { paint: [16, 30, 78], flake: 1, style: 'multi', seats: 0xc9b797, lining: 0x7d7264, ...o });
// tuning version after the top model (Ali 24.12.2026): wider arches, carbon lip, skirts, diffuser and small ducktail, four tailpipes, rims from felgen.js. Build: modell/eklasse.py --tuning
export const ET = { ...E, RAW: null, url: E.url + '_tuning', TRACK: 0.805 };
export const loadET = () => loadCar(ET), eTuning = (o = {}) => makeCar(ET, { paint: [16, 30, 78], flake: 1, style: 'kreuz', finish: 'cut', caliper: 0xd9a514, seats: 0x2a2a2e, lining: 0x2c2c30, ...o });
