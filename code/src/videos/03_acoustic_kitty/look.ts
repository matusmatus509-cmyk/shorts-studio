// 03_acoustic_kitty light story. Interiors are lit by window daylight (cool) + a warm practical; the park is blue-hour dusk.
// INTERIOR is mutated per shot by setInterior(zone) (called from stage()), because the lamp / pool positions differ in each of the 3 rooms.
import {LOOK_PREM, type Tod} from '../../engine/look/look';
// v5: a tighter AO radius for this film. The engine's 0.9 m radius is bigger than the whole cat, so it painted a dark plum smudge
// around and between its legs in every close-up (the "unsharp" look). 0.25 m still keeps the contact shadows under furniture.
// Set from setInterior (stage() runs in the parent render, before the post chain is built): engine look.ts imports this file,
// so LOOK_PREM is not initialised yet while this module evaluates.
const AO_RADIUS = 0.25;
import {SHOT_REAL as R} from './timeline';
import {LX, AX, HX, DESK, TABLE, type Zone} from './world';

export const TOD: [number, Tod][] = [[0, 'workshop'], [R.war, 'dusk'], [R.surgeons, 'workshop'], [R.bench, 'dusk'], [R.officer, 'workshop']];

type V3 = [number, number, number];
type Cfg = {centre: [number, number]; pool: V3; lamp: V3; lampPt: V3; cool: V3; warm: V3};
const CFG: Record<'lab' | 'arc' | 'home', Cfg> = {
  lab: {centre: [LX, 0], pool: [LX - 0.5, 0, 1.6], lamp: [LX + 4.2, 4.0, 4.2], lampPt: [LX + 2.5, 3.0, 2.5], cool: [LX - 0.5, 2.2, -3.4], warm: [LX + 2.6, 3.0, 2.8]},
  arc: {centre: [AX, 0], pool: [DESK.x, 0, DESK.z + 0.4], lamp: [AX + 3.2, 3.5, 3.2], lampPt: [DESK.x - 0.85, 1.3, DESK.z - 0.1], cool: [AX + 1.7, 2.2, -3.4], warm: [AX + 2.4, 3.0, 2.0]},
  home: {centre: [HX, 0], pool: [HX, 0, -0.4], lamp: [HX + 1.9, 2.6, 1.9], lampPt: [HX - 1.4, 1.1, -1.5], cool: [HX + 2.3, 1.9, 0], warm: [HX + 1.0, 2.5, 1.5]},
};
export const INTERIOR = {
  shots: ['hook', 'hook2', 'surgeons', 'ear', 'skull', 'wire', 'hungry', 'name', 'wants', 'distance', 'officer', 'sewn', 'lived', 'memo', 'found', 'year', 'bug'] as string[],
  ...CFG.lab,
};
export function setInterior(zone: Zone) {
  LOOK_PREM.ao.radius = AO_RADIUS;
  if (zone === 'park') return;
  Object.assign(INTERIOR, CFG[zone]);
}
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
