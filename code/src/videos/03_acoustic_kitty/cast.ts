// 03_acoustic_kitty cast: same white-ball-head characters as always, fresh 1960s spy / lab / embassy people.
// Every character in one place has a distinct torso colour against that place's walls.
import {registerCast, type CustomCharDef} from '../../engine/chars/registry';

export const CAST: Record<string, CustomCharDef> = {
  // CIA agent: tan trench coat + fedora, red tie
  agent: {
    look: {skin: '#f6dcc4', hair: '#2a2420', hairStyle: 'slick', hat: 'fedora', hatCol: '#7d6a4c', hatBand: '#2a2018', outfit: 'suit',
      main: '#b39a62', second: '#f4efe2', accent: '#a8322a', pants: '#5a4e3a', shoe: '#2a1f18'},
    shape: {w: 1.02, h: 0.98, jaw: 0.08, sq: 2.3, sk: 0.02, lean: 0.012, tilt: 0.05},
  },
  // surgeons: white coats, mint scrub caps, medical masks, three different silhouettes
  surg1: {
    look: {skin: '#f3d8c0', hair: '#3a2c24', hairStyle: 'part', hat: 'beanie', hatCol: '#7fc9b6', hatBand: '#5fb09c', outfit: 'labcoat',
      main: '#f2f5f6', second: '#8fd0c0', accent: '#2d6f66', pants: '#cfd8dc', mask: 'medical', shoe: '#e6e6e6'},
    shape: {w: 1.0, h: 0.99, jaw: 0.02, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0},
  },
  surg2: {
    look: {skin: '#e8c3a2', hair: '#1c1816', hairStyle: 'part', hat: 'beanie', hatCol: '#a9c8ec', hatBand: '#7ea6d6', outfit: 'labcoat',
      main: '#f2f5f6', second: '#a9c8ec', accent: '#3b5f93', pants: '#cfd8dc', mask: 'medical', glasses: true, wide: 1.1, scale: 1.05, shoe: '#e6e6e6'},
    shape: {w: 1.04, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.02, lean: 0.01, tilt: 0},
  },
  surg3: {
    look: {skin: '#fbe6d4', hair: '#8a4a2a', hairStyle: 'ponytail', outfit: 'labcoat',
      main: '#f2f5f6', second: '#8fd0c0', accent: '#2d6f66', pants: '#cfd8dc', mask: 'medical', scale: 0.94, shoe: '#e6e6e6'},
    shape: {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.02, lean: -0.01, tilt: 0},
  },
  // embassy guard
  guard: {
    look: {skin: '#efd2b6', hair: '#2a1f1a', hairStyle: 'part', hat: 'police', hatCol: '#2b3a5c', outfit: 'uniform',
      main: '#3a4a6e', second: '#e8eaf0', accent: '#d8b040', pants: '#2b3a5c', mustache: true, wide: 1.12, shoe: '#16161c'},
    shape: {w: 1.03, h: 0.98, jaw: 0.1, sq: 2.4, sk: 0.0, lean: 0.0, tilt: 0},
  },
  // the two men on the park bench outside the embassy
  sov1: {
    look: {skin: '#f2d6bd', hair: '#4a3a30', hairStyle: 'part', hat: 'beanie', hatCol: '#6b6358', hatBand: '#4a443c', outfit: 'suit',
      main: '#6c4a3a', second: '#e8e0d0', accent: '#8a2f2a', pants: '#3a3028', mustache: true, wide: 1.14, shoe: '#241a14'},
    shape: {w: 1.05, h: 0.97, jaw: 0.12, sq: 2.45, sk: 0.03, lean: 0.01, tilt: -0.1},
  },
  sov2: {
    look: {skin: '#f6dcc6', hair: '#8a8a90', hairStyle: 'slick', hat: 'fedora', hatCol: '#4c525e', hatBand: '#22262e', outfit: 'vest',
      main: '#56657c', second: '#d8d4c8', accent: '#c09040', pants: '#38404e', glasses: true, shoe: '#1c1a1c'},
    shape: {w: 0.99, h: 1.0, jaw: -0.03, sq: 2.2, sk: -0.03, lean: -0.012, tilt: 0.08},
  },
  // the archive clerk (the "former officer" telling the story)
  clerk: {
    look: {skin: '#f0d4ba', hair: '#6f6a66', hairStyle: 'part', outfit: 'shirt_tie', main: '#e8dcc0', second: '#f6f1e4', accent: '#a8322a',
      pants: '#4a4a40', glasses: true, lanyard: true, shoe: '#2a2118', scale: 1.0},
    shape: {w: 1.0, h: 0.99, jaw: 0.02, sq: 2.15, sk: 0.0, lean: 0.008, tilt: 0},
  },
};

registerCast(CAST);
