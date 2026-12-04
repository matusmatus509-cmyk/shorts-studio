// UNIVERSAL TEMPLATE staging: custom cast from ./cast.ts, zero hardcoded cars/meters.
import './cast';
import { TOTAL, shotAt, W } from '../../engine/core/clock';
import { autoGaze } from '../../engine/core/staging';
import { PersonP, seq } from '../../engine/chars/rig';
import type { CarP, MeterP, Things } from '../../engine/kits/downtown/street';
import type { CartP } from '../../engine/kits/grocery/store';

export { TOTAL, shotAt };
export type Stage = {
  people: PersonP[];
  carts: CartP[];
  extra: string[];
  cars: CarP[];
  meters: MeterP[];
  things: Things;
  clock: number;
  nStoryCars: number;
};

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  switch (s.name) {
    case 'intro':
      P.push({ who: 'hero', p: [-0.6, 0, -0.4], ...seq(lf, [[0, 'idle', 'happy'], [20, 'present', 'proud']]), gaze: 'cam' });
      P.push({ who: 'partner', p: [0.85, 0, -0.2], act: 'idle', expr: 'smug' });
      break;
    case 'wave':
      P.push({ who: 'hero', p: [-0.6, 0, -0.4], ...seq(lf, [[0, 'wave', 'happy'], [W('wave', 'wave') + 10, 'cheer', 'grin']]), gaze: 'cam' });
      P.push({ who: 'partner', p: [0.85, 0, -0.2], act: 'idle', expr: 'happy' });
      break;
  }
  autoGaze(P, []);
  return { people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 9 + f / 30 / 120, nStoryCars: 0 };
}
