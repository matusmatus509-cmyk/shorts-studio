// Shared layout data for set.tsx (what is drawn) and solids.ts (what the gates test). One source, so they never disagree.
import {LX, TX} from './stage';

// ---------------------------------------------------------------- ROOM (x = 0)
export const ROOM = {x0: -3.5, x1: 3.5, z0: -3.2, z1: 3.2, h: 3.8, t: 0.22};
export const WIN = {x0: 0.2, x1: 1.6, y0: 1.0, y1: 2.3};                   // window opening in the back wall
export const HEARTH = {x0: -3.5, x1: -2.75, z0: -1.45, z1: 0.45, mantelY: 1.36, boxZ0: -1.1, boxZ1: 0.1, boxH: 1.0};
export const TABLE = {x0: -2.0, x1: -0.9, z0: 0.85, z1: 1.55, h: 0.8};
export const BEDS = [-2.15, -0.75, 0.65].map((z) => ({x0: 1.75, x1: 3.5, z0: z - 0.5, z1: z + 0.5}));
export const CHEST = {x0: -0.2, x1: 0.8, z0: 1.3, z1: 1.9, h: 0.58};

// ---------------------------------------------------------------- LANE (x = 60)
/** a cottage: facade centre (fx, fz) on the lane side, facing +x or -x; w along the lane, d deep, h wall height */
export type Cottage = {fx: number; fz: number; face: 1 | -1; w: number; d: number; h: number; wall: string; seed: number; lit: number[]; chimney?: number; hero?: boolean};
export const COTTAGES: Cottage[] = [
  {fx: LX + 3.2, fz: -4.5, face: -1, w: 6.0, d: 5.0, h: 3.3, wall: '#d9c7a6', seed: 1, lit: [], chimney: 0.8, hero: true},   // house A (the poor man)
  {fx: LX + 3.4, fz: -12.6, face: -1, w: 5.6, d: 5.0, h: 3.0, wall: '#c9b79a', seed: 2, lit: [0], chimney: -1.2},
  {fx: LX + 3.6, fz: -20.4, face: -1, w: 5.4, d: 5.0, h: 3.4, wall: '#d4bfa0', seed: 3, lit: [1], chimney: 1.0},
  {fx: LX + 3.3, fz: 5.6, face: -1, w: 5.4, d: 5.0, h: 3.1, wall: '#cdbb9c', seed: 4, lit: [0], chimney: -0.8},
  {fx: LX - 3.3, fz: -2.8, face: 1, w: 5.8, d: 5.0, h: 3.2, wall: '#c7b394', seed: 5, lit: [1], chimney: 1.1},
  {fx: LX - 3.5, fz: -11.2, face: 1, w: 5.6, d: 5.0, h: 3.5, wall: '#d6c4a4', seed: 6, lit: [0, 1], chimney: -1.0},
  {fx: LX - 3.4, fz: -19.4, face: 1, w: 5.2, d: 5.0, h: 3.0, wall: '#cbb898', seed: 7, lit: [], chimney: 0.9},
  {fx: LX - 3.3, fz: 6.2, face: 1, w: 5.6, d: 5.0, h: 3.2, wall: '#d2bf9e', seed: 8, lit: [0], chimney: 1.0},
  {fx: LX - 2.6, fz: -29.0, face: 1, w: 5.0, d: 4.6, h: 3.0, wall: '#c9b596', seed: 9, lit: [0], chimney: 0.8},
  {fx: LX + 2.8, fz: -28.2, face: -1, w: 5.0, d: 4.6, h: 3.2, wall: '#d0bc9c', seed: 10, lit: [1], chimney: -0.9},
];
/** floor-plan box of a cottage [x0, x1, z0, z1] */
export const cottageBox = (c: Cottage): [number, number, number, number] => {
  const xa = c.fx, xb = c.fx - c.face * c.d;
  return [Math.min(xa, xb), Math.max(xa, xb), c.fz - c.w / 2, c.fz + c.w / 2];
};
export const LANTERNS: [number, number][] = [[LX - 1.95, 1.2], [LX + 2.15, -9.0], [LX - 2.0, -16.5], [LX + 2.1, -24.5], [LX - 2.05, 9.5]];
export const CHURCH = {x: LX + 0.4, z: -40, w: 5, d: 6, h: 7.5, tower: 16};

// ---------------------------------------------------------------- TODAY (x = -60)
export const FACADE = {x: TX - 3.5, houses: [{z0: -12.4, z1: -4.2, h: 11.2, col: '#9fb0c4'}, {z0: -4.2, z1: 4.2, h: 12.6, col: '#d9a77c'}, {z0: 4.2, z1: 12.4, h: 10.4, col: '#c8b48e'}]};
/** window grid on the facade: [z, y of the sill top] (y 0.93 = ground floor) */
export const FACADE_WINDOWS: [number, number][] = (() => {
  const out: [number, number][] = [];
  for (const h of FACADE.houses) {
    const n = 3, step = (h.z1 - h.z0) / n;
    for (let i = 0; i < n; i++) for (const y of [0.93, 4.1, 7.25]) if (y + 2 < h.h) out.push([h.z0 + step * (i + 0.5), y]);
  }
  return out;
})();
export const OPPOSITE = {x: TX + 5.6, z0: -24, z1: 24};
export const TODAY_LAMPS: [number, number][] = [[TX - 1.85, -7.2], [TX - 1.85, 6.8], [TX + 3.85, -1.2], [TX - 1.85, -20], [TX + 3.85, 14]];
