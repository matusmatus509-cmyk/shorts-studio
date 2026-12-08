// 02_zlato_do_ponozky solids: every wall, bed, chest, house box [x0, x1, y0, y1, z0, z1, 'name'] so the gates prove
// zero walk-throughs, zero cameras inside geometry and zero hidden faces. Built from world.ts (same data as set.tsx).
import {ROOM, HEARTH, TABLE, BEDS, CHEST, COTTAGES, cottageBox, CHURCH, FACADE, OPPOSITE} from './world';
export type Box = [number, number, number, number, number, number, string];

const R = ROOM;
export const SOLIDS: Box[] = [
  // ---- ROOM (x = 0)
  [R.x0 - R.t, R.x0, 0, R.h, R.z0 - R.t, R.z1 + R.t, 'room west wall'],
  [R.x1, R.x1 + R.t, 0, R.h, R.z0 - R.t, R.z1 + R.t, 'room east wall'],
  [R.x0, R.x1, 0, R.h, R.z0 - R.t, R.z0, 'room back wall'],
  [R.x0, R.x1, 0, R.h, R.z1, R.z1 + R.t, 'room front wall'],
  [R.x0 - R.t, R.x1 + R.t, R.h, R.h + 0.2, R.z0 - R.t, R.z1 + R.t, 'room ceiling'],
  [HEARTH.x0, HEARTH.x1, 0, R.h, HEARTH.z0, HEARTH.z1, 'fireplace'],
  [TABLE.x0, TABLE.x1, 0, TABLE.h, TABLE.z0, TABLE.z1, 'table'],
  ...BEDS.map((b, i) => [b.x0, b.x1, 0, 0.62, b.z0, b.z1, 'bed ' + (i + 1)] as Box),
  [CHEST.x0, CHEST.x1, 0, CHEST.h, CHEST.z0, CHEST.z1, 'chest'],
  // ---- LANE (x = 60): walls + the lower part of the roof (the roof above is a triangle, a box would over-occlude)
  ...COTTAGES.map((c, i) => { const [x0, x1, z0, z1] = cottageBox(c); return [x0, x1, 0, c.h + 1.0, z0, z1, 'cottage ' + i] as Box; }),
  [CHURCH.x - CHURCH.w / 2, CHURCH.x + CHURCH.w / 2, 0, CHURCH.tower, CHURCH.z - CHURCH.d / 2, CHURCH.z + CHURCH.d / 2, 'church'],
  // ---- TODAY (x = -60)
  [FACADE.x - 7, FACADE.x, 0, 12.6, -12.4, 12.4, 'facade houses'],
  [OPPOSITE.x, OPPOSITE.x + 7, 0, 11, OPPOSITE.z0, OPPOSITE.z1, 'opposite houses'],
];
// people-vs-solid logic is a floor-plan (x/z) test: ceilings and overhead parts belong in SOLIDS only
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => !b[6].includes('ceiling'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
