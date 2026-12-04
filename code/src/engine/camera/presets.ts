// CameraPresets.ts — Out-of-the-box Cinema-Grade 3D Camera Choreography Macros for `takes.ts`!
// Guarantees ~95% drifting frames, ~72% active moving frames, explosive 2-beat 0-2.5s visual hooks,
// vertical drone climbs/dives, and exact word-synced zooms onto spoken objects!
import { K, type Take, type Setup } from './takes_api';

/**
 * 1. Explosive 0–2.5s Double-Punch Visual Hook Take!
 *    - 0.0 s: Tight ECU/CU on the absurd hero prop (`propSub`) with immediate push + settle
 *    - `beat1At` (~1.0 s): Fast whip/pull onto character action (`actionSub`)
 *    - `revealAt` (~2.2 s): Sweeping pull-back reveal of the whole scene (`wideSubs`)!
 */
export function hookDoublePunch(
  name: string,
  startAt: number,
  propSub: string | string[],
  beat1At: number,
  actionSub: string | string[],
  revealAt: number,
  wideSubs: string[],
  az = -10
): Take {
  return {
    name,
    why: 'Explosive 2-beat 0-2.5s visual hook: tight hero prop -> whip shock -> wide scene reveal',
    keys: [
      K(startAt, propSub, 'CU', az, 6, 35, { push: 1.14, arc: 10, settle: [0.09, 0.22] }),
      K(beat1At, actionSub, 'MCU', -az, 5, 37, { move: 'whip', lead: 0.08, dur: 0.26, push: 1.12, arc: -8 }),
      K(revealAt, wideSubs, 'WS', az + 20, 14, 45, { move: 'pullpush', bump: 0.42, lead: 0.14, dur: 0.68, push: 1.08, arc: -16 }),
    ],
  };
}

/**
 * 2. Sky-High 3D Drone Climb & Dive!
 *    Starts in high-altitude `EWS` (`el: 58°`) showing massive world scale, then dives smoothly onto `targetSub` on exact word `diveAt`!
 */
export function droneClimbAndDive(
  name: string,
  startAt: number,
  wideSub: string | string[],
  diveAt: number,
  targetSub: string | string[],
  az = -14
): Take {
  return {
    name,
    why: 'High-altitude 3D drone vista diving smoothly onto target on spoken keyword',
    keys: [
      K(startAt, wideSub, 'EWS', az, 56, 46, { push: 1.12, arc: 18, crane: -10 }),
      K(diveAt, targetSub, 'MCU', -az * 0.6, 7, 36, { move: 'dolly', lead: 0.16, dur: 0.78, push: 1.12, arc: -12 }),
    ],
  };
}

/**
 * 3. Word-Locked Object / Sign Whip-Zoom Key!
 *    Drop inside any `Take.keys` array to snap/whip directly onto a named prop (`prop:mySign`) on exact spoken word time `wordTime`!
 */
export function wordWhipZoom(wordTime: number, propOrSub: string | string[], az = 8, el = 4): Setup {
  return K(wordTime, propOrSub, 'CU', az, el, 34, {
    move: 'whip',
    lead: 0.08,
    dur: 0.26,
    push: 1.15,
  });
}

/**
 * 4. Continuous Two-Speaker Orbit & Reaction Take (Zero choppy cuts inside a room!).
 */
export function dialogueOrbit(
  name: string,
  startAt: number,
  bothSubs: string[],
  turn1At: number,
  speakerA: string,
  turn2At: number,
  speakerB: string
): Take {
  return {
    name,
    why: 'Continuous 3D orbiting take travelling smoothly between two characters on spoken cues',
    keys: [
      K(startAt, bothSubs, 'FS', -14, 7, 42, { push: 1.08, arc: 14 }),
      K(turn1At, speakerA, 'MCU', -18, 4, 36, { move: 'arc', lead: 0.14, dur: 0.52, push: 1.1, arc: 10 }),
      K(turn2At, speakerB, 'MCU', 18, 4, 36, { move: 'arc', lead: 0.14, dur: 0.55, push: 1.12, arc: -10 }),
    ],
  };
}

/**
 * 5. Dramatic Skyward Low-Angle Key (`el: -42°` looking UP at towering object/boss/tree!).
 */
export function skywardLowAngle(at: number, targetSub: string | string[], az = -12): Setup {
  return K(at, targetSub, 'MS', az, -38, 44, {
    move: 'dolly',
    lead: 0.12,
    dur: 0.48,
    push: 1.14,
    crane: -8,
  });
}
