// TEMPLATE light story: [start seconds, tod]. Interiors list their shots in INTERIOR (window daylight + practical lamp pool).
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
export const TOD: [number, Tod][] = [[0, 'day'], [R.street, 'golden'], [R.office, 'workshop']];
export const INTERIOR = {
  shots: ['office'] as string[],
  centre: [-40, 0] as [number, number],
  pool: [-39.4, 0, -1.1] as [number, number, number],      // where the lamp's pool lands (desk)
  lamp: [-39.0, 3.0, -0.4] as [number, number, number],     // shadowed spot (the practical)
  lampPt: [-38.6, 2.5, -0.6] as [number, number, number],
  cool: [-41.0, 1.8, -2.6] as [number, number, number],     // cool daylight just inside the window (complementary colour)
  warm: [-39.0, 2.7, 0.0] as [number, number, number],
};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
