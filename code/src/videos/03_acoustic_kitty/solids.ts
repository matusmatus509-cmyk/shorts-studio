// 03_acoustic_kitty solids [x0, x1, y0, y1, z0, z1, 'name']: walls, ceilings, big furniture, buildings, trunks. The gates prove ZERO walk-throughs and
// ZERO cameras inside geometry. Small props (cat, papers, calendar) are not solids.
import {LX, AX, HX, LAB, ARC, HOME, TABLE, CART, GATE, DESK} from './world';
export type Box = [number, number, number, number, number, number, string];

const room = (n: string, x: number, w: number, d: number, h: number, t = 0.2): Box[] => [
  [x - w / 2 - t, x - w / 2, 0, h, -d / 2 - t, d / 2 + t, `${n} west wall`],
  [x + w / 2, x + w / 2 + t, 0, h, -d / 2 - t, d / 2 + t, `${n} east wall`],
  [x - w / 2, x + w / 2, 0, h, -d / 2 - t, -d / 2, `${n} back wall`],
  [x - w / 2, x + w / 2, 0, h, d / 2, d / 2 + t, `${n} front wall`],
  [x - w / 2, x + w / 2, h - 0.02, h + 0.2, -d / 2, d / 2, `${n} ceiling`],
];

export const SOLIDS: Box[] = [
  // ---- A LAB
  ...room('lab', LX, LAB.w, LAB.d, LAB.h),
  [TABLE.c[0] - TABLE.len / 2, TABLE.c[0] + TABLE.len / 2, 0, TABLE.top - 0.02, TABLE.c[1] - TABLE.dep / 2, TABLE.c[1] + TABLE.dep / 2, 'steel table'],
  [LX - 0.6, LX + 0.6, 2.12, 2.4, -0.8, 0.4, 'surgical lamp'],
  [CART[0] - 0.42, CART[0] + 0.42, 0, 0.84, CART[2] - 0.29, CART[2] + 0.29, 'instrument cart'],
  [LX - LAB.w / 2, LX - LAB.w / 2 + 0.75, 0, 1.4, -2.3, 1.9, 'cage bench'],
  [LX + LAB.w / 2 - 0.78, LX + LAB.w / 2, 0, 0.95, -2.45, 1.25, 'lab counter'],
  [LX + LAB.w / 2 - 0.45, LX + LAB.w / 2, 1.5, 2.4, -2.1, 0.9, 'lab wall cabinets'],
  [LX - 2.15, LX - 1.65, 0, 1.62, -0.8, -0.3, 'heart monitor'],
  // ---- C ARCHIVE
  ...room('arc', AX, ARC.w, ARC.d, ARC.h),
  [AX - ARC.w / 2, AX - ARC.w / 2 + 0.6, 0, 1.55, -3.1, 0.2, 'west cabinets'],
  [AX - 1.5, AX - 0.42, 0, 1.35, -ARC.d / 2, -ARC.d / 2 + 0.6, 'back cabinets'],
  [DESK.x - DESK.w / 2, DESK.x + DESK.w / 2, 0, DESK.top, DESK.z - DESK.d / 2, DESK.z + DESK.d / 2, 'archive desk'],
  [AX - 1.65, AX - 0.95, 0, 0.5, 1.65, 2.15, 'floor boxes a'],
  [AX - 0.85, AX - 0.15, 0, 0.5, 2.05, 2.55, 'floor boxes b'],
  [AX + 2.35, AX + 2.85, 0, 0.8, 1.65, 2.15, 'steel stand'],
  // ---- D HOME
  ...room('home', HX, HOME.w, HOME.d, HOME.h),
  [HX - 0.96, HX + 0.96, 0, 0.45, -HOME.d / 2 + 0.2, -HOME.d / 2 + 1.04, 'sofa base'],
  [HX - 0.96, HX + 0.96, 0, 0.95, -HOME.d / 2 + 0.2, -HOME.d / 2 + 0.38, 'sofa back'],
  [HX - 0.96, HX - 0.8, 0, 0.62, -HOME.d / 2 + 0.2, -HOME.d / 2 + 1.04, 'sofa arm l'],
  [HX + 0.8, HX + 0.96, 0, 0.62, -HOME.d / 2 + 0.2, -HOME.d / 2 + 1.04, 'sofa arm r'],
  [HX - 1.7, HX - 1.2, 0, 0.62, -HOME.d / 2 + 0.25, -HOME.d / 2 + 0.75, 'side table'],
  // ---- B PARK + EMBASSY
  [-3, 15, 0, 9.5, 16, 22, 'embassy'],
  [-4.2, GATE.x - 1.2, 0, 1.8, 13.0, 13.4, 'fence west'],
  [GATE.x + 1.2, 20.2, 0, 1.8, 13.0, 13.4, 'fence east'],
  [GATE.x + 1.95, GATE.x + 3.25, 0, 2.3, 11.85, 13.15, 'guard booth'],
  [GATE.x - 1.6, GATE.x - 1.1, 0, 2.3, 12.95, 13.45, 'plaque pillar'],
  [-17.5, -10.5, 0, 10, 16, 21, 'west house a'],
  [-25.5, -18.5, 0, 10, 16, 21, 'west house b'],
  [22.5, 29.5, 0, 10, 16, 21, 'east house a'],
  [30.5, 37.5, 0, 10, 16, 21, 'east house b'],
  [-0.85, 0.85, 0, 1.1, 0.05, 0.75, 'park bench'],
  [1.77, 2.33, 0, 0.47, 2.32, 2.68, 'cat carrier'],
  [-11, -7, 0, 1.45, 7.4, 9.2, 'parked taxi'],
  [13, 17, 0, 1.45, 7.4, 9.2, 'parked car'],
  ...([[-3.8, -2.8], [5.2, -3.6], [-9.5, -1.8], [10.5, -2.4], [-15, -4], [16.5, -5], [0.5, -8.5], [-6, -12], [8, -13]] as [number, number][])
    .map(([x, z]): Box => [x - 0.28, x + 0.28, 0, 2.2, z - 0.28, z + 0.28, `tree ${x},${z}`]),
  ...([-5, 8, -13, 16] as number[]).map((x): Box => [x - 0.2, x + 0.2, 0, 4, 3.0 - 0.2, 3.0 + 0.2, `street lamp ${x}`]),
  [GATE.x - 3.4, GATE.x - 3.0, 0, 4, 10.4, 10.8, 'gate lamp'],
];
// people-vs-solid logic is a floor-plan (x/z) test: ceilings and overhead parts belong in SOLIDS only; the bench is sat on
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => !b[6].includes('ceiling') && !b[6].includes('bench') && !b[6].includes('surgical lamp'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];

