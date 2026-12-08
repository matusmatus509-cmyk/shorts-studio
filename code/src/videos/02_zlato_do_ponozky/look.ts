// 02_zlato_do_ponozky light story: [start seconds, tod]. The legend happens at night (room + lane), the epilogue at dusk.
// Night is lit by practicals so every subject separates: fire + candle inside (warm) against moonlight through the window (cool);
// lanterns and lit windows outside (warm) against the blue snow.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
export const TOD: [number, Tod][] = [[0, 'night'], [R.hook2, 'dusk'], [R.beds, 'night'], [R.today, 'dusk']];   // wedding2 is inside the night block
export const INTERIOR = {
  shots: ['hookin', 'beds', 'chest', 'then', 'sock', 'wedding', 'wedding2', 'watch', 'stock2'] as string[],
  centre: [0, 0] as [number, number],
  pool: [-1.6, 0, -0.35] as [number, number, number],      // the fire's light pool on the floorboards in front of the hearth
  lamp: [-2.35, 1.15, -0.5] as [number, number, number],   // the "lamp" spot = the fire mouth
  lampPt: [-2.7, 0.55, -0.5] as [number, number, number],
  cool: [0.6, 3.0, 1.0] as [number, number, number],       // cool moon fill high over the room centre (lights the chest; no hot spot on the window wall)
  warm: [-1.45, 1.4, 1.2] as [number, number, number],
};
/** night mood 0..1 (0 = none): the night grade already lives in the tod */
export const MOOD = (_f: number) => 0;
