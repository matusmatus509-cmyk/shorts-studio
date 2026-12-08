// Cast for 02_zlato_do_ponozky. Characters keep the engine's white-ball-head look.
// Engine limits (Look type): no mitre, no beard. Nicholas uses the gold `cloche` as a stand-in hat and the long `dress`
// robe; a small mitre prop can be added to set.tsx later if the stills need it.
// Torso colours are chosen to separate from the rooms: cool teal father vs warm fire room, red Nicholas vs blue night.
import { registerCast, type CustomCharDef } from '../../engine/chars/registry';

export const CAST: Record<string, CustomCharDef> = {
  nicholas: {
    look: {
      skin: '#f4dcc6',
      hair: '#f1eee8',
      hairStyle: 'bald',          // the bishop's mitre, white beard and crozier are drawn by set.tsx (MikulasLook) on the rig's head / hand points
      outfit: 'dress',
      main: '#b3262e',
      second: '#f6efe0',
      accent: '#d9a521',
      mustache: true,
      scale: 1.07,
      wide: 1.1,
      shoe: '#3a2418',
    },
    shape: { w: 1.03, h: 0.98, jaw: 0.06, sq: 2.1, sk: 0.0, lean: 0.01, tilt: 0.04 },
  },
  father: {
    look: {
      skin: '#f2d6bd',
      hair: '#5a4a3a',
      hairStyle: 'messy',
      outfit: 'vest',
      main: '#5f8294',
      second: '#e6dcc6',
      accent: '#8a5a3a',
      pants: '#4a4036',
      mustache: true,
      shoe: '#3a2a20',
    },
    shape: { w: 1.02, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.02, lean: -0.012, tilt: -0.08 },
  },
  daughter1: {
    look: {
      skin: '#f8e6d6',
      hair: '#7a3b22',
      hairStyle: 'ponytail',
      outfit: 'dress',
      main: '#6fb7a0',
      second: '#f6efe0',
      accent: '#2f6f73',
      scale: 0.93,
      shoe: '#4a2418',
    },
    shape: { w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.015, tilt: 0 },
  },
  daughter2: {
    look: {
      skin: '#f5dec9',
      hair: '#2a1f1a',
      hairStyle: 'bob',
      outfit: 'dress',
      main: '#e0b04a',
      second: '#fdf5e6',
      accent: '#8a5a3a',
      scale: 0.9,
      shoe: '#3a2620',
    },
    shape: { w: 1.01, h: 0.98, jaw: -0.03, sq: 2.05, sk: 0.02, lean: -0.01, tilt: 0.06 },
  },
  daughter3: {
    look: {
      skin: '#fbeadb',
      hair: '#e0a040',
      hairStyle: 'bun',
      outfit: 'dress',
      main: '#9b7fc0',
      second: '#f6efe0',
      accent: '#5a4a80',
      scale: 0.86,
      shoe: '#4a3a5a',
    },
    shape: { w: 1.0, h: 1.0, jaw: -0.05, sq: 2.0, sk: 0.0, lean: 0.0, tilt: -0.05 },
  },
  // the weddings: the same two daughters in white, and two grooms (veil + bouquet are 3D props in set.tsx)
  bride1: {
    look: {skin: '#f8e6d6', hair: '#7a3b22', hairStyle: 'ponytail', outfit: 'dress', main: '#f1ebe0', second: '#ffffff', accent: '#6fb7a0', scale: 0.93, shoe: '#d8cbb8'},
    shape: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.015, tilt: 0},
  },
  bride2: {
    look: {skin: '#f5dec9', hair: '#2a1f1a', hairStyle: 'bob', outfit: 'dress', main: '#f1ebe0', second: '#ffffff', accent: '#e0b04a', scale: 0.9, shoe: '#d8cbb8'},
    shape: {w: 1.01, h: 0.98, jaw: -0.03, sq: 2.05, sk: 0.02, lean: -0.01, tilt: 0.06},
  },
  groom1: {
    look: {skin: '#f2d6bd', hair: '#3a2a22', hairStyle: 'part', outfit: 'suit', main: '#3d4a66', second: '#f4ead6', accent: '#b2391f', pants: '#2c3449', shoe: '#2a1d1a'},
    shape: {w: 1.02, h: 0.98, jaw: 0.08, sq: 2.3, sk: 0.02, lean: 0.01, tilt: 0},
  },
  groom2: {
    look: {skin: '#e2b48e', hair: '#6a4a2a', hairStyle: 'slick', outfit: 'vest', main: '#6b5440', second: '#f4ead6', accent: '#2f6f73', pants: '#4a3a2c', mustache: true, shoe: '#3a2620'},
    shape: {w: 1.04, h: 0.97, jaw: 0.12, sq: 2.4, sk: -0.02, lean: 0.0, tilt: 0},
  },
  // epilogue (modern kids, take 14-15)
  kid_a: {
    look: {
      skin: '#f8e6d6',
      hair: '#7a4a2a',
      hairStyle: 'kid',
      hat: 'beanie',
      hatCol: '#e0634f',
      hatBand: '#f6efe0',
      outfit: 'kid',
      main: '#4a8fe7',
      second: '#e8f0fa',
      accent: '#233b6e',
      scale: 0.64,
      headK: 1.12,
      shoe: '#3a2620',
    },
    shape: { w: 1.02, h: 0.97, jaw: 0.04, sq: 2.0, sk: 0.03, lean: 0.0, tilt: -0.2 },
  },
  kid_b: {
    look: {
      skin: '#dcae8c',
      hair: '#1e1612',
      hairStyle: 'ponytail',
      outfit: 'kid',
      main: '#e2a833',
      second: '#f6efe0',
      accent: '#a8443a',
      scale: 0.68,
      headK: 1.1,
      shoe: '#2a1d1a',
    },
    shape: { w: 1.0, h: 0.98, jaw: 0.0, sq: 2.05, sk: -0.02, lean: 0.01, tilt: 0.12 },
  },
};

registerCast(CAST);
