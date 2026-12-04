// Dynamic Character Cast Registry — lets every video define unlimited custom characters
// without touching engine code or repeating the old 1930s presets.
import { LOOKS as LOOKS_LITE, SHAPES as SHAPES_LITE, type Look, type Shape } from './charparts';
import { LOOKS as LOOKS_FULL, SHAPES as SHAPES_FULL } from '../chars_full/charparts';

export type CustomCharDef = {
  look: Look;
  shape?: Partial<Shape>;
};

const DEFAULT_SHAPE: Shape = {
  w: 1.01,
  h: 0.99,
  jaw: 0.02,
  sq: 2.15,
  sk: 0.01,
  lean: 0.0,
  tilt: 0.0,
};

/**
 * Register a video's custom cast into both Lite and Full character tables.
 * Call once at top-level in your video's `cast.ts`.
 */
export function registerCast(cast: Record<string, CustomCharDef>): void {
  for (const [id, def] of Object.entries(cast)) {
    const shape: Shape = { ...DEFAULT_SHAPE, ...(def.shape ?? {}) };
    LOOKS_LITE[id] = def.look;
    SHAPES_LITE[id] = shape;
    LOOKS_FULL[id] = def.look;
    SHAPES_FULL[id] = shape;
  }
}
