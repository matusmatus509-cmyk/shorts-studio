// UNIVERSAL TEMPLATE solids: register every wall, desk, tree, couch, or building box [x0, x1, y0, y1, z0, z1, 'name']
// so `npm run gates` mathematically guarantees ZERO walk-throughs, ZERO clipped cameras, and ZERO occluded faces!
export type Box = [number, number, number, number, number, number, string];

export const SOLIDS: Box[] = [
  [-3.15, 3.15, 0, 3.1, -2.9, -2.72, 'back wall'],
  [-3.15, -2.98, 0, 3.1, -2.75, 2.75, 'left wall'],
];

export const LOGIC_SOLIDS: Box[] = [...SOLIDS];

export const GATE_WAIVERS: { key: string; kind: string; why: string }[] = [];
