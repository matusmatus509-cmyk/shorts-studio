// UNIVERSAL TEMPLATE solids: every wall, desk, shelf, tree trunk or building box [x0, x1, y0, y1, z0, z1, 'name'] so the gates
// prove ZERO walk-throughs, ZERO cameras inside geometry and ZERO hidden faces.
export type Box = [number, number, number, number, number, number, string];

export const SOLIDS: Box[] = [
  // zone A canyon
  [-9.5, -7.0, 0, 24, -95, 35, 'left cliff'],
  // zone C office (x = -40): walls, ceiling, desk, shelf
  [-43.6, -43.4, 0, 3.2, -3.3, 3.3, 'office west wall'],
  [-36.6, -36.4, 0, 3.2, -3.3, 3.3, 'office east wall'],
  [-43.5, -36.5, 0, 3.2, -3.3, -3.1, 'office back wall'],
  [-43.5, -36.5, 0, 3.2, 3.1, 3.3, 'office front wall'],
  [-43.5, -36.5, 3.18, 3.4, -3.3, 3.3, 'office ceiling'],
  [-40.2, -38.6, 0, 0.78, -1.65, -0.85, 'desk'],
  [-37.95, -36.65, 0, 2.0, -2.95, -2.45, 'shelf'],
  // zone B street houses
  [31.6, 57, 0, 6.5, -10.3, -5.7, 'north houses'],
  [29.8, 51.2, 0, 7, 12.2, 16.8, 'south houses'],
];
// people-vs-solid logic is a floor-plan (x/z) test: ceilings and overhead parts belong in SOLIDS only
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => !b[6].includes('ceiling'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
