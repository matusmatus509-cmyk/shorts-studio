// UNIVERSAL TEMPLATE staging (engine v3 showcase): three ISOLATED zones, each a complete 3D place.
//   zone A  x = 0    canyon railroad (exterior, day)      shots hook, canyon
//   zone B  x = 40   palm-lined town street (exterior)    shot street
//   zone C  x = -40  enclosed office with ceiling          shot office
import './cast';
import {TOTAL, shotAt, W} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';

export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t));

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  switch (s.name) {
    case 'hook':
      P.push({who: 'hero', p: [-1.25, 0, 2.4], ...seq(lf, [[0, 'think', 'worried'], [W('hook', 'no'), 'point', 'surprised']]), gaze: 'cam'} as PersonP);
      break;
    case 'canyon': {   // walks toward the camera along the track
      const t = lf / 90;
      P.push({who: 'hero', p: [-1.25, 0, lerp(-3.5, 1.2, t)], act: 'walk', expr: 'tired', view: 'front', dir: 1} as PersonP);
      break;
    }
    case 'street':
      P.push({who: 'partner', p: [41.6, 0, 0.3], ...seq(lf, [[0, 'cross', 'smug'], [W('street', 'knew'), 'present', 'smirk']]), gaze: 'cam'} as PersonP);
      break;
    case 'office':
      P.push({who: 'partner', p: [-39.3, 0, -0.35], ...seq(lf, [[0, 'think', 'smirk'], [W('office', 'said'), 'present', 'proud']])} as PersonP);
      P.push({who: 'hero', p: [-41.25, 0, 0.9], act: 'idle', expr: 'surprised', view: 'back'} as PersonP);
      break;
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 9 + f / 30 / 120, nStoryCars: 0};
}
