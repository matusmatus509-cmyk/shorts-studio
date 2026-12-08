// 03_acoustic_kitty staging: who stands where in every shot. The cat, the cyborg beetle and the taxi are drawn by set.tsx (pure functions of time).
//   zone A LAB x = -40    zone B PARK + EMBASSY x = 0    zone C ARCHIVE x = -80    zone D HOME x = 40
import './cast';
import {TOTAL, shotAt} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {LX, AX, ZONE_OF, TABLE, GATE, BENCH, DESK} from './world';
import {setInterior} from './look';
import {SHOT_REAL as SR} from './timeline';

export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

const TBL: [number, number, number] = [TABLE.c[0], 0.95, TABLE.c[1]];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  const zone = ZONE_OF[s.name] ?? 'lab';
  setInterior(zone);   // this shot's room decides where the practical lamp and the cool window light sit
  switch (s.name) {
    case 'hook': case 'hook2':   // the agent has just slammed the cash on the table; two surgeons stare at the cat
      P.push({who: 'agent', p: [LX + 1.0, 0, -1.55], ...seq(lf, [[0, 'point', 'proud'], [42, 'cross', 'smug']]), gaze: TBL} as PersonP);
      P.push({who: 'surg1', p: [LX - 1.2, 0, -1.55], ...seq(lf, [[0, 'idle', 'surprised']]), gaze: TBL} as PersonP);
      P.push({who: 'surg2', p: [LX - 0.1, 0, -1.7], ...seq(lf, [[0, 'idle', 'worried']]), gaze: TBL} as PersonP);
      break;
    case 'surgeons':   // seen from above: one surgeon on each side of the table
      P.push({who: 'surg1', p: [LX - 0.9, 0, 0.95], ...seq(lf, [[0, 'think', 'neutral']]), gaze: TBL} as PersonP);
      P.push({who: 'surg2', p: [LX + 0.65, 0, 0.95], ...seq(lf, [[0, 'point', 'neutral']]), gaze: TBL} as PersonP);
      P.push({who: 'surg3', p: [LX - 0.1, 0, -1.45], ...seq(lf, [[0, 'idle', 'neutral']]), gaze: TBL} as PersonP);
      break;
    case 'ear': case 'skull': case 'wire':   // the macros: all three work from behind the table so nobody stands between lens and cat
      P.push({who: 'surg1', p: [LX - 1.0, 0, -1.5], ...seq(lf, [[0, 'think', 'neutral']]), gaze: TBL} as PersonP);
      P.push({who: 'surg2', p: [LX + 0.3, 0, -1.55], ...seq(lf, [[0, 'point', 'neutral']]), gaze: TBL} as PersonP);
      P.push({who: 'surg3', p: [LX + 1.5, 0, -1.4], ...seq(lf, [[0, 'idle', 'neutral']]), gaze: TBL} as PersonP);
      break;
    case 'hungry':
      P.push({who: 'surg1', p: [LX + 1.7, 0, 1.4], ...seq(lf, [[0, 'idle', 'worried']]), gaze: [LX - 1.55, 0.2, 1.2]} as PersonP);
      break;
    case 'wants': {   // a trainer offers a treat; the cat turns its back on it at "wants" and lies down; the trainers give up
      const cg: [number, number, number] = [LX - 0.2, 0.2, 1.65], k = Math.round((21.74 - SR.wants) * 30);
      P.push({who: 'surg2', p: [LX + 1.35, 0, 1.5], ...seq(lf, [[0, 'point', 'happy'], [k + 6, 'think', 'worried'], [k + 54, 'cross', 'worried']]), gaze: cg} as PersonP);
      P.push({who: 'surg1', p: [LX + 1.9, 0, 0.75], ...seq(lf, [[0, 'cheer', 'happy'], [k + 10, 'idle', 'surprised'], [k + 60, 'think', 'worried']]), gaze: cg} as PersonP);
      break;
    }
    case 'distance': {   // the trainer waits at the 10 ft flag and cheers; the cat stops after 3 ft
      const k = Math.round((25.7 - SR.distance) * 30);
      P.push({who: 'surg1', p: [LX + 2.95, 0, 2.75], ...seq(lf, [[0, 'cheer', 'happy'], [k, 'think', 'worried']]), gaze: [LX + 0.3, 0.2, 2.3]} as PersonP);
      break;
    }
    case 'war':   // the Soviet embassy at dusk: the guard stands at the gate
      P.push({who: 'guard', p: [GATE.x - 0.65, 0, GATE.z], ...seq(lf, [[0, 'idle', 'neutral']]), gaze: [GATE.x - 0.65, 1.2, 6]} as PersonP);
      break;
    case 'sewn':   // the other account: the surgeons sew the cat up again
      P.push({who: 'surg1', p: [LX - 0.6, 0, -1.5], ...seq(lf, [[0, 'think', 'neutral']]), gaze: TBL} as PersonP);
      P.push({who: 'surg2', p: [LX + 0.5, 0, -1.55], ...seq(lf, [[0, 'point', 'happy']]), gaze: TBL} as PersonP);
      break;
    case 'name':
      P.push({who: 'agent', p: [DESK.x - 1.55, 0, -0.9], ...seq(lf, [[0, 'point', 'proud']]), gaze: [DESK.x - 0.5, 0.8, DESK.z + 0.14]} as PersonP);
      break;
    case 'search': case 'walks':
      P.push({who: 'guard', p: [GATE.x - 0.65, 0, GATE.z], ...seq(lf, [[0, 'idle', 'neutral']]), gaze: [GATE.x + 0.65, 1, GATE.z]} as PersonP);
      P.push({who: 'agent', p: [GATE.x + 0.65, 0, GATE.z], ...seq(lf, [[0, 'cheer', 'worried']]), gaze: [GATE.x - 0.65, 1, GATE.z]} as PersonP);
      break;
    case 'bench': case 'release': case 'street':
      P.push({who: 'sov1', p: [BENCH.x - 0.4, 0, BENCH.z], ...seq(lf, [[0, 'talk', 'neutral']]), sit: true, talk: true, view: 'front'} as PersonP);
      P.push({who: 'sov2', p: [BENCH.x + 0.4, 0, BENCH.z], ...seq(lf, [[0, 'idle', 'smirk']]), sit: true, view: 'front'} as PersonP);
      if (s.name !== 'bench') P.push({who: 'agent', p: [1.3, 0, 1.95], ...seq(lf, [[0, 'point', 'smug']]), gaze: s.name === 'release' ? [2.4, 0.2, 2.55] : [2.75, 0.2, 3.6]} as PersonP);
      break;
    case 'officer':
      P.push({who: 'clerk', p: [DESK.x + 1.5, 0, -1.2], ...seq(lf, [[0, 'talk', 'neutral']]), talk: true, gaze: 'cam'} as PersonP);
      P.push({who: 'agent', p: [DESK.x + 0.55, 0, -0.1], ...seq(lf, [[0, 'idle', 'neutral']]), view: 'back', gaze: [DESK.x + 1.5, 1, -1.2]} as PersonP);
      break;
    case 'memo': case 'found': case 'year': case 'bug':
      P.push({who: 'clerk', p: [DESK.x + 0.2, 0, -2.45], ...seq(lf, [[0, 'present', 'neutral']]), gaze: [DESK.x + 0.5, 0.8, DESK.z + 0.1]} as PersonP);
      P.push({who: 'agent', p: [DESK.x - 1.2, 0, -0.35], ...seq(lf, [[0, 'cross', 'smug']]), gaze: [DESK.x + 0.5, 0.8, DESK.z + 0.1]} as PersonP);
      break;
    default: break;   // lived (home): the cat sleeps alone
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 18 + f / 30 / 120, nStoryCars: 0};
}



