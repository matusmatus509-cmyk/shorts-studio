// 02_zlato_do_ponozky staging: three ISOLATED zones (references/03_WORLD_BUILDER.md).
//   ROOM   x = 0    the poor man's stone-and-timber room at night (enclosed)   hook, beds, chest, sock, wedding, watch, stock2
//   LANE   x = 60   snowy village lane at night, house A on the right          nicholas, throw, second, catch, secret, spread
//   TODAY  x = -60  modern town street at dusk, boots on every windowsill      hook2, today, end
import './cast';
import {TOTAL, shotAt, W} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {SHOT_REAL as R} from './timeline';
import {lipAt} from './lipsync';

export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

export const LX = 60, TX = -60;
/** Nicholas is built from the rig head + my mitre / beard cards. His face must stay put: a FIXED front view (the rig re-picks it from the walk
 *  speed), a small FIXED 3/4 turn (the gaze-driven turn slid the features sideways under the beard card and snapped when the gaze target
 *  changed inside a beat), and gaze 'cam' ALWAYS: the rig turns + rolls the head from the gaze target RELATIVE TO THE CAMERA, so while the camera whipped around him\n *  (throw / catch beats) the head swung 12 deg in 3 frames each time the camera crossed the line to the target. 'cam' = no camera dependence. */
const NICK = {view: 'front' as const, dir: 1 as const, turn: 0.1, calm: 0.75};   // calm: the walk bob / think dip / wink nod of the head is damped to 25 %
const cl = (t: number) => Math.min(1, Math.max(0, t));
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * cl(t);
type V3 = [number, number, number];
const path = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], sm(t)), 0, lerp(a[2], b[2], sm(t))];

// key spots (shared with set.tsx / takes.ts)
export const SPOT = {
  windowA: [LX + 3.1, 1.5, -4.0] as V3,          // house A open window (lane side)
  doorA: [LX + 2.75, 0, -6.2] as V3,             // just outside house A's door
  throwAt: [LX + 1.55, 0, -2.75] as V3,          // where Nicholas stands to throw
  sill: [TX - 3.18, 0.93, 0] as V3,              // ground-floor windowsill (top) of the boot window, today
};

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, t = f / 30, P: PersonP[] = [];
  const w = (word: string) => W(s.name, word);
  const fw = (sec: number) => Math.round((sec - R[s.name]) * 30);   // local frame of an absolute time inside the current beat
  switch (s.name) {
    // ---------------------------------------------------------------- TODAY (dusk)
    case 'hook2':
      P.push({who: 'kid_a', p: [TX - 2.25, 0, 0.95], ...seq(lf, [[0, 'present', 'happy']]), gaze: [TX - 3.1, 1.0, 0.1]} as PersonP);
      P.push({who: 'kid_b', p: [TX - 2.35, 0, -1.05], ...seq(lf, [[0, 'bounce', 'happy']]), gaze: [TX - 3.1, 1.0, -0.2]} as PersonP);
      break;
    case 'today':
      // ONE beat from "became boots on every windowsill" to the end of the film: the drone dives onto the boots and STAYS there (no cut, takes.ts),
      // the kids cheer at the sill ("Every December 5th"), Nicholas only appears down the street once the camera whips to him ("He wanted nobody to know")
      P.push({who: 'kid_a', p: [TX - 2.2, 0, -0.95], ...seq(lf, [[0, 'present', 'happy'], [fw(43.57), 'cheer', 'happy'], [w('nobody'), 'present', 'happy']], 10), gaze: [TX - 3.1, 1.0, 0.1]} as PersonP);
      P.push({who: 'kid_b', p: [TX - 2.45, 0, -1.8], ...seq(lf, [[0, 'bounce', 'happy']]), gaze: [TX - 3.1, 1.0, -0.2]} as PersonP);
      if (t >= 45.2) P.push({who: 'nicholas', ...NICK, p: [TX + 1.4, 0, -10], ...seq(lf, [[0, 'idle', 'smirk'], [w('nobody'), 'wink', 'smug'], [fw(47.2), 'wave', 'happy']], 12), gaze: 'cam'} as PersonP);   // the secret is out: he smiles and waves goodbye
      break;
    // ---------------------------------------------------------------- ROOM (night)
    case 'beds':
      P.push({who: 'father', p: [0.3, 0, -1.4], ...seq(lf, [[0, 'think', 'worried'], [w('daughters'), 'point', 'sad']]), gaze: [1.2, 1.2, -0.4]} as PersonP);
      P.push({who: 'daughter1', p: [1.2, 0, -2.15], ...seq(lf, [[0, 'idle', 'sad']]), gaze: [0.3, 1.4, -1.4]} as PersonP);
      P.push({who: 'daughter2', p: [1.2, 0, -0.75], ...seq(lf, [[0, 'idle', 'worried']]), gaze: [-0.45, 1.4, 0.35]} as PersonP);
      P.push({who: 'daughter3', p: [1.2, 0, 0.6], ...seq(lf, [[0, 'idle', 'sad']]), gaze: [-0.45, 1.4, 0.35]} as PersonP);
      break;
    case 'chest':
      P.push({who: 'father', p: [0.35, 0, 0.45], ...seq(lf, [[0, 'slump', 'sad'], [w('zero'), 'shrug', 'worried']]), gaze: [-1.55, 0.9, 1.0]} as PersonP);
      break;
    case 'then': {
      // "...for weddings. Back then, no wedding money meant no future."  Every phrase is acted, on the voice's measured onsets
      // (Back 8.555 | no 9.17, wedding 9.40, money 9.74 | meant 10.06 | no 10.48, future 10.63):
      //  8.14  a suitor (groom1) stands in front of the daughters with a bouquet, they smile (hope)      "weddings / Back then"
      //  9.17  "no": he DROPS the bouquet (set.tsx GroomBouquet), shrugs, the father opens his EMPTY hands, the daughters' faces fall
      //  10.06 "meant": the suitor turns and walks away, arms crossed -> side view
      //  10.63 "future": the daughters' heads sink (slump), the father drops his head
      const walkU = Math.min(1, Math.max(0, (t - 10.06) / 0.7)), gx = lerp(-1.55, -2.2, sm(walkU));
      P.push({who: 'father', p: [-0.75, 0, -1.4], ...seq(lf, [[0, 'slump', 'sad'], [fw(9.17), 'shrug', 'worried'], [fw(10.3), 'tired', 'sad']], 8), gaze: 'cam'} as PersonP);
      P.push({who: 'groom1', p: [gx, 0, -1.4], ...(t >= 10.06 ? {view: 'side' as const, dir: -1 as const} : {view: 'front' as const}),
        ...seq(lf, [[0, 'idle', 'happy'], [fw(9.17), 'shrug', 'surprised'], [fw(9.74), 'cross', 'angry'], [fw(10.06), 'walk', 'angry']], 8), gaze: 'cam'} as PersonP);
      for (const [n, x] of [[1, 0.0], [2, 0.65], [3, 1.3]] as [number, number][])
        P.push({who: 'daughter' + n, p: [x, 0, -1.4], ...seq(lf, [[0, 'idle', 'happy'], [fw(9.17), 'idle', 'sad'], [fw(10.6), 'slump', 'sad']], 10), gaze: 'cam'} as PersonP);
      break;
    }
    case 'wedding':
    case 'wedding2': {
      // the bride (in white, veil + bouquet in set.tsx) beside her groom, the father cheering in the foreground, petals falling
      const n = s.name === 'wedding' ? '1' : '2';
      P.push({who: 'bride' + n, p: [1.2, 0, -0.3], ...seq(lf, [[0, 'proud', 'happy'], [w('married'), 'wave', 'happy']]), gaze: 'cam'} as PersonP);
      P.push({who: 'groom' + n, p: [1.3, 0, -1.1], ...seq(lf, [[0, 'idle', 'happy'], [w('married'), 'cheer', 'happy']]), gaze: [1.2, 1.3, -0.3]} as PersonP);
      P.push({who: 'father', p: [0.05, 0, 0.95], ...seq(lf, [[0, 'cheer', 'happy']]), gaze: [1.2, 1.3, -0.3]} as PersonP);
      break;
    }
    case 'watch':
      P.push({who: 'father', p: [-1.45, 0, 0.3], ...seq(lf, [[0, 'tired', 'tired'], [fw(25.26), 'shrug', 'surprised'], [fw(26.16), 'cross', 'smug'], [w('waiting'), 'think', 'smirk']], 8), gaze: 'cam'} as PersonP);
      // "Who IS this?": the arms-spread shrug starts in the pause before "Who" (the voice resumes at 25.34), is fully open on "IS" (25.56-25.80,
      // measured on the voice) and stays open until "this" ends (26.12). The rig's shrug holds ~0.93 s after a 0.27 s rise, so 25.26 + 0.9 = 26.16.
      break;
    // ---------------------------------------------------------------- LANE (night)
    case 'hook':   // frame 0: Mikulas at the window with the bag of gold in his hand, throws it on "threw"
      P.push({who: 'nicholas', ...NICK, p: SPOT.throwAt, ...seq(lf, [[0, 'idle', 'smirk'], [w('threw') - 5, 'point', 'smug'], [w('window'), 'proud', 'smug']], 12), gaze: 'cam'} as PersonP);
      break;
    case 'nicholas': {
      const go = lf / Math.max(1, w('plan'));
      // one continuous action list (walk -> think -> wink) with a cross-fade, and a FIXED front view: the rig used to re-pick front / side / back
      // from the walking speed every frame, so his head (and my mitre / beard cards) flipped at the start and the end of the walk = the glitch
      P.push({who: 'nicholas', ...NICK, p: path([LX + 0.4, 0, 2.6], [LX + 1.35, 0, -1.9], go), ...seq(lf, [[0, 'walk', 'smirk'], [w('plan'), 'think', 'smirk'], [w('secret'), 'wink', 'smug']], 10), gaze: 'cam'} as PersonP);
      break;
    }
    case 'throw':
    case 'second':
      P.push({who: 'nicholas', ...NICK, p: SPOT.throwAt, ...seq(lf, [[0, 'idle', 'smirk'], [s.name === 'throw' ? w('tossed') - 6 : w('another') - 6, 'point', 'smug'], [s.name === 'throw' ? w('window') : w('bag'), 'proud', 'smug']], 12), gaze: 'cam'} as PersonP);
      break;
    case 'catch': {
      const tBag = R.catch + 0.5, tRun = 30.4, tGrab = 32.5;
      const nRun = (t - (tBag + 0.7)) / (tGrab - tBag - 0.7);
      const nick = path(SPOT.throwAt, [LX + 0.75, 0, -0.95], nRun);
      const fr0 = (x: number) => Math.round((x - R.catch) * 30);
      P.push({who: 'nicholas', ...NICK, p: nick, ...seq(lf, [[0, 'idle', 'smirk'], [w('bag') - 6, 'point', 'smug'], [fr0(tBag + 0.7), 'walk', 'surprised'], [fr0(tGrab), 'shrug', 'surprised']], 8), gaze: 'cam'} as PersonP);
      if (t >= tRun - 0.05) {
        const fr = path(SPOT.doorA, [LX + 1.25, 0, -1.85], (t - tRun) / (tGrab - tRun));
        P.push({who: 'father', p: fr, view: 'front', dir: 1, ...seq(lf, [[fr0(tRun), 'walk', 'angry'], [fr0(tGrab), 'pull', 'surprised']], 6), gaze: t < tGrab ? undefined : [nick[0], 1.5, nick[2]]} as PersonP);
      }
      break;
    }
    case 'secret': {
      // dialogue: the mouth moves (talk) only while that character's own line is spoken; the camera is on the speaker (takes.ts)
      // The voice's own lines (measured on the voice envelope): father "Nicholas, it's you!" 33.04-34.30, Nicholas "tell no one." 35.32-36.18.
      // The mouth shape of every frame comes from the voice (lipsync.ts, tools/lipsync.mjs) so the lips follow the sound.
      // They talk TO EACH OTHER: every camera of this beat stays on one side of the line between them (takes.ts, az 205-270), so on screen the
      // father is always on the LEFT and Nicholas on the RIGHT: fixed look / turn toward the partner (no camera-dependent gaze = no head jumps).
      const fatherLine = t >= 33.04 && t < 34.3, nickLine = t >= 35.32 && t < 36.18;
      P.push({who: 'nicholas', ...NICK, p: [LX + 0.75, 0, -0.95], ...seq(lf, [[0, 'shrug', 'worried'], [w('begs') - 3, 'present', 'sad'], [w('tell') - 2, 'point', 'worried']], 8),
        pointUp: true, look: -0.9, turn: -0.5, talk: nickLine, vis: nickLine ? lipAt(f) : undefined} as PersonP);
      P.push({who: 'father', p: [LX + 1.25, 0, -1.85], view: 'front', dir: 1, ...seq(lf, [[0, 'pull', 'angry'], [fw(33.78), 'point', 'surprised'], [fw(34.4), 'idle', 'worried']], 8),
        look: 0.9, turn: 0.5, talk: fatherLine, vis: fatherLine ? lipAt(f) : undefined} as PersonP);
      break;
    }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 9, nStoryCars: 0};
}

// ---------------------------------------------------------------- sack flights (set.tsx draws, takes.ts frames)
export type Flight = {t0: number; t1: number; a: V3; b: V3; arc: number};
/** every bag of gold in the video: from a throw point to where it lands */
export const FLIGHTS: Flight[] = [
  {t0: 0.8, t1: 1.46, a: [LX + 1.85, 1.35, -3.0], b: [LX + 3.3, 1.6, -4.0], arc: 0.45},     // hook: out of his hand on "threw" into the window
  {t0: 1.5, t1: 2.17, a: [0.75, 1.75, -2.75], b: [-2.48, 1.36, -0.5], arc: 0.4},             // hook, inside: through the window into the stocking
  {t0: 16.17, t1: 17.0, a: [LX + 1.85, 1.35, -3.0], b: [LX + 3.3, 1.6, -4.0], arc: 0.55},    // throw: out of his hand into the window
  {t0: 17.78, t1: 18.5, a: [0.75, 1.75, -2.75], b: [-2.48, 1.36, -0.5], arc: 0.5},          // sock: the same bag lands inside
  {t0: 21.88, t1: 22.5, a: [LX + 1.85, 1.35, -3.0], b: [LX + 3.3, 1.6, -4.0], arc: 0.6},      // second bag
  {t0: 29.05, t1: 29.75, a: [LX + 1.85, 1.35, -3.0], b: [LX + 3.3, 1.6, -4.0], arc: 0.6},      // third bag
];
export const flightAt = (fl: Flight, t: number): V3 | null => {
  if (t < fl.t0 - 0.001 || t > fl.t1 + 0.001) return null;
  const u = cl((t - fl.t0) / (fl.t1 - fl.t0));
  return [lerp(fl.a[0], fl.b[0], u), lerp(fl.a[1], fl.b[1], u) + fl.arc * 4 * u * (1 - u), lerp(fl.a[2], fl.b[2], u)];
};
