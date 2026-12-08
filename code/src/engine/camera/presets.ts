// CameraPresets (engine v3) - cinematic camera macros for `takes.ts`.
//
// v3 frame audit (references/09_CINEMATOGRAPHY.md): our v1-v7 videos were shot like a THEATRE STAGE - camera at eye height
// (el 2-3 deg), long lens (fov 46-50 = ~29 deg horizontal on 9:16), subject in the middle, empty floor in the lower third,
// push 1.02. The references are shot like a MOVIE: WIDE lens close to the subject (strong perspective), camera LOW near the
// ground or HIGH overhead, foreground objects, dutch tilts, ground-level inserts, one-point perspective down long lines.
//
// Lens rule (vertical fov on 9:16): 56-72 = wide (default for people and inserts), 46-54 = normal (dialogue), < 44 = long
// lens ONLY for a compressed background / a sign read. Elevation rule: pick a DIFFERENT height band for every key:
//   ground   el -25..-10  (camera 0.2-0.7 m, looking up: heroes, bosses, towers, scale)
//   chest    el -6..+8    (dialogue, reactions)
//   high     el 25..45    (geography, groups, a room seen from a corner of the ceiling)
//   overhead el 60..85    (desks, maps, tables, top-down reveals)
// Vertical motion: only ONE direction inside a move (crane up OR down, never up-down-up = the "hore-dole" yo-yo the gates fail).
import {K, type Take, type Setup} from './takes_api';

/** 1. 0-2.5 s double-punch hook: wide-lens insert on the hero prop -> whip onto the action -> low wide reveal. */
export function hookDoublePunch(name: string, startAt: number, propSub: string | string[], beat1At: number, actionSub: string | string[], revealAt: number, wideSubs: string[], az = -14): Take {
  return {
    name,
    why: '2-beat hook: wide-lens insert on the absurd prop -> whip onto the action -> low-angle wide reveal',
    keys: [
      K(startAt, propSub, 'CU', az, 10, 60, {push: 1.16, arc: 12, settle: [0.1, 0.22]}),
      K(beat1At, actionSub, 'MCU', -az, -8, 58, {move: 'whip', lead: 0.08, dur: 0.26, push: 1.14, arc: -10, roll: -4, roll1: 0}),
      K(revealAt, wideSubs, 'WS', az + 24, -6, 64, {move: 'pullpush', bump: 0.42, lead: 0.14, dur: 0.7, push: 1.1, arc: -18}),
    ],
  };
}

/** 2. Drone vista -> dive onto the target on the keyword (vertical motion is one-way: down). */
export function droneClimbAndDive(name: string, startAt: number, wideSub: string | string[], diveAt: number, targetSub: string | string[], az = -14): Take {
  return {
    name,
    why: 'high drone vista diving onto the target on the spoken keyword (one-way vertical move)',
    keys: [
      K(startAt, wideSub, 'EWS', az, 52, 58, {push: 1.12, arc: 18, crane: -6}),
      K(diveAt, targetSub, 'MCU', -az * 0.6, 4, 54, {move: 'dolly', lead: 0.16, dur: 0.8, push: 1.12, arc: -12}),
    ],
  };
}

/** 3. Word-locked whip onto a prop / sign, wide lens so the prop has depth instead of a flat card. */
export function wordWhipZoom(wordTime: number, propOrSub: string | string[], az = 10, el = 6): Setup {
  return K(wordTime, propOrSub, 'CU', az, el, 52, {move: 'whip', lead: 0.08, dur: 0.26, push: 1.16});
}

/** 4. Two-speaker orbit: chest-high, normal lens, travelling between speakers on their cues. */
export function dialogueOrbit(name: string, startAt: number, bothSubs: string[], turn1At: number, speakerA: string, turn2At: number, speakerB: string): Take {
  return {
    name,
    why: 'continuous orbit travelling between two characters on spoken cues',
    keys: [
      K(startAt, bothSubs, 'FS', -18, -4, 56, {push: 1.1, arc: 16}),
      K(turn1At, speakerA, 'MCU', -30, 2, 50, {move: 'arc', lead: 0.14, dur: 0.52, push: 1.12, arc: 10}),
      K(turn2At, speakerB, 'MCU', 30, 2, 50, {move: 'arc', lead: 0.14, dur: 0.55, push: 1.12, arc: -10}),
    ],
  };
}

/** 5. Skyward low angle (towering boss / building / tree): ground-band camera, wide lens. */
export function skywardLowAngle(at: number, targetSub: string | string[], az = -12): Setup {
  return K(at, targetSub, 'MS', az, -30, 64, {move: 'dolly', lead: 0.12, dur: 0.5, push: 1.14, crane: -6});
}

// ------------------------------------------------------------------ v3 cinema keys (drop into any Take.keys)

/** Low hero: camera ~0.4-0.7 m, looking up, wide lens, slow push + arc. The single most-used shot of the references. */
export function lowHeroWide(at: number, sub: string | string[], o: Partial<Setup> = {}): Setup {
  return K(at, sub, 'MS', o.az ?? -18, o.el ?? -14, o.fov ?? 62, {move: 'arc', lead: 0.12, dur: 0.6, push: 1.14, arc: 12, ...o});
}

/** Ground insert: a prop on the floor / rail / table seen from 10-30 cm with a wide lens (coin in the rail gap, a note on a desk). */
export function groundInsert(at: number, prop: string, o: Partial<Setup> = {}): Setup {
  return K(at, prop, 'CU', o.az ?? 24, o.el ?? 16, o.fov ?? 62, {move: 'dolly', lead: 0.1, dur: 0.42, push: 1.18, arc: 10, ...o});
}

/** Overhead: straight down on a desk / map / table / group; slow rotation for life. */
export function topDown(at: number, sub: string | string[], o: Partial<Setup> = {}): Setup {
  return K(at, sub, 'WS', o.az ?? 0, o.el ?? 74, o.fov ?? 54, {move: 'dolly', lead: 0.14, dur: 0.6, push: 1.1, arc: 22, ...o});
}

/** Dutch push: tilted horizon pushing in on a shocked / scheming face (roll eases 6 -> 11 deg). */
export function dutchPush(at: number, sub: string | string[], o: Partial<Setup> = {}): Setup {
  return K(at, sub, 'MCU', o.az ?? 14, o.el ?? -8, o.fov ?? 58, {move: 'arc', lead: 0.1, dur: 0.4, push: 1.18, arc: -8, roll: 6, roll1: 11, ...o});
}

/** One-point perspective: camera low and centred on a long line (rails, corridor, road, row of desks) running away to a vanishing point. */
export function vanishingTrack(at: number, sub: string | string[], o: Partial<Setup> = {}): Setup {
  return K(at, sub, 'FS', o.az ?? 0, o.el ?? 5, o.fov ?? 66, {move: 'dolly', lead: 0.14, dur: 0.7, push: 1.22, arc: 4, ...o});
}

/** Over-the-shoulder: the speaker is the framed subject, shifted off-centre (sx) so the listener's shoulder/head fills the other
 *  edge of the frame as a soft foreground layer. Choose az = direction from the speaker towards the listener +-20 deg.
 *  `listener` is only documentation: it must stand between camera and speaker but NOT over the speaker's face (FGBLOCK gate). */
export function overShoulder(at: number, speaker: string, _listener: string, o: Partial<Setup> = {}): Setup {
  return K(at, speaker, 'MCU', o.az ?? 38, o.el ?? 2, o.fov ?? 54, {move: 'arc', lead: 0.12, dur: 0.5, push: 1.1, arc: -8, sx: 0.2, ...o});
}

/** Crane reveal: chest-high on the subject, then ONE continuous rise to a high wide of the whole place (monotonic vertical). */
export function craneReveal(name: string, at: number, sub: string | string[], revealAt: number, wide: string | string[], az = -10): Take {
  return {
    name,
    why: 'chest-high on the subject -> one continuous crane up to the geography (no up-down yo-yo)',
    keys: [
      K(at, sub, 'MS', az, -2, 58, {push: 1.08, arc: 10}),
      K(revealAt, wide, 'WS', az + 20, 34, 60, {move: 'arc', lead: 0.2, dur: 1.2, push: 1.06, arc: 14}),
    ],
  };
}

/** Foreground wipe: the camera slides past a near object (pillar, door frame, plant, train) that crosses the lens = hidden cut. */
export function foregroundWipe(at: number, sub: string | string[], o: Partial<Setup> = {}): Setup {
  return K(at, sub, 'MS', o.az ?? -40, o.el ?? 0, o.fov ?? 58, {move: 'pan', lead: 0.16, dur: 0.46, push: 1.08, arc: 26, occOK: true, blur: 6, ...o});
}

/** Reference shot palette: a take should combine 2-3 of these; a video should use at least 6 different ones. */
export const SHOT_PALETTE = ['lowHeroWide', 'groundInsert', 'topDown', 'dutchPush', 'vanishingTrack', 'overShoulder', 'craneReveal', 'foregroundWipe', 'skywardLowAngle', 'wordWhipZoom', 'dialogueOrbit', 'droneClimbAndDive', 'hookDoublePunch'] as const;
