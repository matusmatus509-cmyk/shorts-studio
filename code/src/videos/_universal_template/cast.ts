// Custom Cast for THIS video — zero recycled 1930s characters.
// Edit outfits, hair, hats, colors, and silhouettes freely for every new story.
import { registerCast, type CustomCharDef } from '../../engine/chars/registry';

export const CAST: Record<string, CustomCharDef> = {
  hero: {
    look: {
      skin: '#f7e4d2',
      hair: '#1e1b24',
      hairStyle: 'part',
      outfit: 'suit',
      main: '#3b82c4',
      second: '#f4f6fa',
      accent: '#1e325c',
      pants: '#222b3e',
      shoe: '#1f1d24',
    },
    shape: { w: 1.01, h: 0.99, jaw: 0.02, sq: 2.15, sk: 0.01, lean: 0.0, tilt: 0 },
  },
  partner: {
    look: {
      skin: '#f5dec9',
      hair: '#6e3a20',
      hairStyle: 'bob',
      outfit: 'dress',
      main: '#e0634f',
      second: '#fdf5e6',
      accent: '#2c5e63',
      glasses: true,
      scale: 0.96,
      shoe: '#3a221c',
    },
    shape: { w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.02, lean: -0.01, tilt: 0 },
  },
};

registerCast(CAST);
