// 03_acoustic_kitty: world constants shared by set / stage / takes / solids / look, plus the cat and the taxi as pure functions of time.
import * as THREE from 'three';
import {SHOT_REAL as R, SHOT_START, FPS} from './timeline';

export type V3 = [number, number, number];
export type Zone = 'lab' | 'arc' | 'park' | 'home';

// zone centres on the x axis (every zone is isolated; only the zone of the current shot is mounted)
export const LX = -40;   // A  LAB (enclosed)
export const AX = -80;   // C  ARCHIVE (enclosed)
export const HX = 40;    // D  HOME (enclosed, one take)
// B  PARK + EMBASSY street is centred on x = 0 (exterior)

export const LAB = {w: 10, d: 10, h: 4.2};
export const ARC = {w: 8, d: 8, h: 3.8};
export const HOME = {w: 4.6, d: 4.2, h: 2.8};

export const ZONE_OF: Record<string, Zone> = {
  hook: 'lab', hook2: 'lab', war: 'park', search: 'park', sewn: 'lab', walks: 'park', surgeons: 'lab', ear: 'lab', skull: 'lab', wire: 'lab', hungry: 'lab',
  name: 'arc', wants: 'lab', distance: 'lab', bench: 'park', release: 'park', street: 'park', officer: 'arc', lived: 'home', memo: 'arc',
  found: 'arc', year: 'arc', bug: 'arc',
};

// ---- LAB layout ----
export const TABLE = {c: [LX, -0.2] as [number, number], len: 2.3, dep: 0.92, top: 0.88};
export const BOWL: V3 = [LX - 1.8, 0, 1.9];
export const CART: V3 = [LX + 3.0, 0, 1.6];

// ---- PARK layout (x = 0): street z 3.4..9.8, embassy sidewalk 9.8..13.2, fence z 13.2, embassy z 18 ----
export const GATE = {x: 6, z: 11.6};
export const BENCH = {x: 0, z: 0.4};
export const CURB_Z = 3.4;
// "Cold War" beat (v4): the embassy flag pole (x, top height, z), a lit 2nd-floor window, the brass plaque pillar at the gate
export const FLAG_POLE: V3 = [-2.5, 7, 14.6];
export const EMB_WIN: V3 = [8.6, 4.6, 15.88];
export const PLAQUE: V3 = [GATE.x - 1.35, 0, 13.2];

// ---- ARCHIVE layout ----
export const DESK = {x: AX + 0.2, z: -1.4, top: 0.78, w: 1.9, d: 0.85};

// ---- cat ----
export type CatPose = 'walk' | 'stand' | 'sit' | 'lie' | 'loaf' | 'sleep' | 'sniff';
/** pose blends into pose2 by k (0..1); look = world point or 'cam'; ears = flatten 0..1; wireK = how much of the back wire is laid */
export type CatP = {zone: Zone; p: V3; th: number; pose: CatPose; ph: number; implants: {mic: boolean; tx: boolean; wire: boolean};
  pose2?: CatPose; k?: number; look?: V3 | 'cam'; ears?: number; wireK?: number; stitch?: number};
const ALL = {mic: true, tx: true, wire: true};
const sm = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const L = (a: number, b: number, u: number) => a + (b - a) * u;
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const wrapA = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const lerpA = (a: number, b: number, k: number) => a + wrapA(b - a) * k;
const STRIDE = 0.26;   // metres per walk cycle (must match catrig SLEN)

// surgery beats (word times): microphone 11.85, transmitter 13.05, wire 14.87
export const T_MIC = 11.95, T_TX = 13.3, T_W0 = 14.9, T_W1 = 15.9;
// the other account ("sewn up again" 36.46): the removed implants lie in a tray, the needle runs along the back
export const T_SEW0 = 35.6, T_SEW1 = 37.1;
export const CARRIER: V3 = [2.05, 0.02, 2.5];
export const T_DOOR = 30.42;   // the carrier door swings open ("released" 30.49)

const curve = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
const C_GATE = curve([[GATE.x + 0.06, 0.12, GATE.z - 1.0], [GATE.x, 0.12, GATE.z], [GATE.x - 0.05, 0.12, GATE.z + 1.0]]);
const C_HUNG = curve([[LX - 0.5, 0, 1.72], [LX - 1.0, 0, 1.86], [BOWL[0] + 0.34, 0, BOWL[2] - 0.02]]);
// training (v3): the cat sits facing a trainer with a treat, turns its back and lies down; then walks 3 ft of a 10 ft tape and sits
export const W_SIT: V3 = [LX + 0.3, 0, 1.5], TREAT: V3 = [LX + 0.85, 0.012, 1.5];
const C_WANTS = curve([[W_SIT[0], 0, W_SIT[2]], [LX - 0.05, 0, 1.6], [LX - 0.55, 0, 1.72]]);
export const TAPE = {x0: LX - 0.45, x1: LX + 2.6, z: 2.42};
const C_DIST = curve([[LX - 0.35, 0, 2.3], [LX + 0.1, 0, 2.3], [LX + 0.55, 0, 2.3]]);
// hook (v3): a pyramid of $100 bundles on the steel table, the cat sits on top
export const PILE: V3 = [LX - 0.3, TABLE.top + 0.012, TABLE.c[1]];
export const PILE_TOP = PILE[1] + 7 * 0.03;
const C_OUT = curve([[CARRIER[0], 0.05, CARRIER[2]], [2.35, 0.03, 2.56], [2.6, 0.02, 2.62]]);
const C_ST = curve([[2.6, 0.02, 2.62], [2.66, 0.02, 3.0], [2.72, 0.17, 3.4], [2.77, 0.03, 3.8], [2.82, 0.03, 4.25]]);
/** walk along a curve between t0 and t1 (eased), feet planted: ph = distance / stride */
function walkOn(c: THREE.CatmullRomCurve3, t: number, t0: number, t1: number) {
  const s = sm(lin(t, t0, t1)), P = c.getPointAt(s), T = c.getTangentAt(s);
  return {p: [P.x, P.y, P.z] as V3, th: Math.atan2(-T.z, T.x), ph: (s * c.getLength()) / STRIDE, moving: t > t0 && t < t1};
}
const endTh = (c: THREE.CatmullRomCurve3, u: number) => { const T = c.getTangentAt(u); return Math.atan2(-T.z, T.x); };

/** the surgery implants appear on the words; the cat in the hook already wears all of them */
function implantsAt(t: number) {
  if (t < R.war) return {impl: ALL, wireK: 1};
  return {impl: {mic: t >= T_MIC, tx: t >= T_TX, wire: t >= T_W0}, wireK: sm(lin(t, T_W0, T_W1))};
}

export function catAt(t: number): CatP | null {
  // a shot's first frame can sit a few ms before its real start (frame rounding): snap it onto the start so the cat never blinks out
  for (const k in SHOT_START) { const a = SHOT_START[k] / FPS; if (t >= a - 1e-6 && t < R[k]) { t = R[k]; break; } }
  // hook: the finished spy cat sits on the steel table, startles at the cash slam, then looks into the lens on "spy"
  if (t < R.war) {
    const ears = sm(lin(t, T_CASH - 0.02, T_CASH + 0.08)) * (1 - sm(lin(t, 1.7, 2.0)));
    // v5: stares into the lens for the opening close-up, glances up at the falling bundles, down at the slam, back into the lens
    const look: V3 | 'cam' = t < 0.72 ? 'cam' : t < T_CASH - 0.05 ? [PILE[0] + 0.3 * Math.sin(t * 3), PILE[1] + 1.1 - t * 0.5, PILE[2] + 0.4] : t < 2.25 ? [PILE[0], PILE[1] + 0.12, PILE[2] + 0.42] : 'cam';
    return {zone: 'lab', p: [PILE[0], PILE_TOP, PILE[2]], th: -Math.PI / 2, pose: 'sit', ph: 0, implants: ALL, wireK: 1, ears, look};
  }
  // embassy gate: the cat trots between the frisked man and the guard, straight through the gate
  if (t >= R.walks && t < R.surgeons) {
    const w = walkOn(C_GATE, t, 8.5, 10.2);
    return {zone: 'park', p: w.p, th: w.th, pose: 'walk', pose2: 'stand', k: lin(t, 10.05, 10.3), ph: w.ph, implants: ALL, look: [GATE.x, 0.6, GATE.z + 4]};
  }
  // surgery: asleep under anaesthesia, belly down on the drape; mic, transmitter and wire go in on their words
  if (t >= R.surgeons && t < R.hungry) {
    const {impl, wireK} = implantsAt(t);
    return {zone: 'lab', p: [LX - 0.2, TABLE.top + 0.012, TABLE.c[1]], th: 0, pose: 'lie', ph: 0, implants: impl, wireK};
  }
  // "hungry": walks to the empty bowl, sniffs it, sits and looks up on "hungry"
  if (t >= R.hungry && t < R.name) {
    const w = walkOn(C_HUNG, t, 16.45, 17.5), th = endTh(C_HUNG, 1);
    if (t < 17.45) return {zone: 'lab', p: w.p, th: w.th, pose: 'walk', ph: w.ph, implants: ALL, look: [BOWL[0], 0.05, BOWL[2]]};
    if (t < 18.2) return {zone: 'lab', p: w.p, th, pose: 'walk', pose2: 'sniff', k: lin(t, 17.45, 17.75), ph: w.ph, implants: ALL};
    return {zone: 'lab', p: w.p, th, pose: 'sniff', pose2: 'sit', k: lin(t, 18.2, 18.5), ph: w.ph, implants: ALL, look: 'cam'};
  }
  // "a cat does what a cat wants": sits facing the trainers, gets up, turns its back and walks off, tail up
  if (t >= R.wants && t < R.distance) {
    if (t < 21.74) return {zone: 'lab', p: W_SIT, th: 0, pose: 'sit', pose2: 'stand', k: lin(t, 21.35, 21.7), ph: 0, implants: ALL, look: t < 21.2 ? TREAT : [LX + 1.35, 0.9, 1.5]};
    const w = walkOn(C_WANTS, t, 21.74, 22.85), th = lerpA(0, w.th, sm(lin(t, 21.7, 22.15)));
    if (t < 22.85) return {zone: 'lab', p: w.p, th, pose: 'walk', ph: w.ph, implants: ALL};
    return {zone: 'lab', p: w.p, th: endTh(C_WANTS, 1), pose: 'stand', pose2: 'loaf', k: lin(t, 22.85, 23.3), ph: w.ph, implants: ALL, look: [LX - 1.5, 0.3, 2.6]};
  }
  // "short distances": the trainer waits at the 10 ft flag; the cat walks 3 ft and sits down
  if (t >= R.distance && t < R.bench) {
    const w = walkOn(C_DIST, t, 24.25, 25.65);
    return {zone: 'lab', p: w.p, th: w.th, pose: 'walk', pose2: 'sit', k: lin(t, 25.55, 25.9), ph: w.ph, implants: ALL, look: t > 25.85 ? 'cam' : [TAPE.x1, 0.9, 2.6]};
  }
  // released from the carrier near the bench, wanders across the path, over the curb and into the street
  if (t >= R.release && t < R.officer) {
    const bench: V3 = [0, 0.9, 0.4];
    if (t < 30.55) return {zone: 'park', p: [CARRIER[0], 0.05, CARRIER[2]], th: 0, pose: 'loaf', ph: 0, implants: ALL, look: [2.8, 0.25, 2.6]};
    if (t < 31.15) { const w = walkOn(C_OUT, t, 30.55, 31.15); return {zone: 'park', p: w.p, th: w.th, pose: 'loaf', pose2: 'walk', k: lin(t, 30.5, 30.78), ph: w.ph, implants: ALL, look: bench}; }
    const th0 = endTh(C_OUT, 1);
    if (t < 31.3) return {zone: 'park', p: [2.6, 0.02, 2.62], th: th0, pose: 'walk', pose2: 'stand', k: lin(t, 31.1, 31.25), ph: (C_OUT.getLength()) / STRIDE, implants: ALL, look: bench};
    const w = walkOn(C_ST, t, 31.3, 32.55), taxi = taxiAt(t);
    const look: V3 | undefined = t > 32.3 ? [taxi.x + 2, 0.55, TAXI_Z] : undefined;
    return {zone: 'park', p: w.p, th: lerpA(th0, w.th, sm(lin(t, 31.25, 31.6))), pose: 'walk', pose2: 'stand', k: lin(t, 32.4, 32.6), ph: w.ph, implants: ALL,
      look, ears: sm(lin(t, 32.5, 32.7))};
  }
  // the other account: back on the table, the equipment comes out and the cat is sewn up again (stitches run along the back on "sewn up")
  if (t >= R.sewn && t < R.lived) {
    return {zone: 'lab', p: [LX - 0.2, TABLE.top + 0.012, TABLE.c[1]], th: 0, pose: 'lie', ph: 0, implants: {mic: false, tx: false, wire: false}, wireK: 0,
      stitch: sm(lin(t, T_SEW0, T_SEW1))};
  }
  // home: curled up asleep on the sofa, the equipment is gone
  if (t >= R.lived && t < R.memo) return {zone: 'home', p: [HX + 0.05, 0.5, -1.5], th: 0.1, pose: 'sleep', ph: 0, implants: {mic: false, tx: false, wire: false}, wireK: 0};
  return null;
}

// ---- taxi: drives in from -x on the near lane and brakes in front of the camera on the word "taxi" ----
export function taxiAt(t: number): {x: number; vis: boolean} {
  const t0 = R.street, tHit = 32.84, tEnd = 33.3;
  if (t < t0 - 0.2 || t > R.officer) return {x: -30, vis: false};
  const x0 = -16, x1 = 3.0, x2 = 3.5;
  if (t <= tHit) return {x: L(x0, x1, lin(t, t0 - 0.2, tHit)), vis: true};
  return {x: L(x1, x2, sm(lin(t, tHit, tEnd))), vis: true};
}
export const TAXI_Z = 5.9;

// ---- archive animation times ----
export const T_FOLDER = 19.55;     // "Acoustic": the folder lands on the desk
export const T_STAMP = 40.55;      // "not": the stamp hits the memo
export const T_DECL = 42.58;       // "2001": DECLASSIFIED stamp
export const T_2006 = 43.89;       // "2006": the calendar page
export const T_CASH = 1.18;        // "$20" (1.16): the hero brick slams onto the pile
export const T_YEARS = 22.36;      // "After years of training": the wall calendar flips 1961 -> 1966



