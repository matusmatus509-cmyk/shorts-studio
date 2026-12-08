// 03_acoustic_kitty takes (engine v3, references/09_CINEMATOGRAPHY.md): wide lenses, a different height band per key, every move lands on a word.
// Height bands used: ground (el <= -10) lowHeroWide / street dutch, chest, high (28-40) wire / bench / found, overhead (62-74) surgeons / memo.
// Presets used (10): hookDoublePunch-style keys, groundInsert, lowHeroWide, wordWhipZoom, vanishingTrack, topDown, dutchPush, overShoulder,
// foregroundWipe, craneReveal-style rises, droneClimb-style dive.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {groundInsert, lowHeroWide, vanishingTrack, topDown, dutchPush, overShoulder, foregroundWipe, wordWhipZoom} from '../../engine/camera/presets';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {LX, AX, HX, ARC, TABLE, BOWL, GATE, DESK, TAXI_Z, T_CASH} from './world';

const top = TABLE.top, dz = DESK.z, dtop = DESK.top;
export const PROPS: Props = {
  cash: [[LX + 0.6, top + 0.12, TABLE.c[1] + 0.12], [0.3, 0.16, 0.2]],
  cat_table_sit: [[LX - 0.3, top + 0.47, TABLE.c[1] + 0.05], [0.22, 0.28, 0.22]],
  cat_head_hook: [[LX - 0.3, top + 0.66, TABLE.c[1] + 0.1], [0.13, 0.12, 0.13]],
  pile_all: [[LX - 0.3, top + 0.36, TABLE.c[1] + 0.12], [0.5, 0.38, 0.34]],
  pile_cat: [[LX - 0.3, top + 0.44, TABLE.c[1] + 0.12], [0.34, 0.3, 0.26]],
  flag: [[-1.55, 6.3, 14.6], [1.0, 0.65, 0.15]],
  emb_win: [[8.6, 4.6, 15.4], [0.8, 0.85, 0.5]],
  plaque: [[GATE.x - 1.35, 1.45, 12.94], [0.24, 0.15, 0.03]],
  cat_sewn: [[LX + 0.0, top + 0.12, TABLE.c[1] + 0.08], [0.5, 0.13, 0.28]],
  homecal: [[HX + 1.9, 1.62, -2.07], [0.28, 0.34, 0.03]],
  cat_face_home: [[HX + 0.22, 0.6, -1.5], [0.1, 0.08, 0.1]],
  hero_tag: [[LX - 0.3, top + 0.22, TABLE.c[1] + 0.38], [0.17, 0.11, 0.08]],
  cat_w0: [[LX + 0.55, 0.2, 1.5], [0.42, 0.2, 0.2]],
  cat_w1: [[LX - 0.4, 0.2, 1.68], [0.4, 0.2, 0.25]],
  wallcal: [[LX - 2.9, 1.9, -4.97], [0.3, 0.36, 0.05]],
  cat_d0: [[LX - 0.1, 0.22, 2.3], [0.35, 0.22, 0.2]],
  cat_d1: [[LX + 0.55, 0.22, 2.36], [0.22, 0.25, 0.22]],
  cat_lab: [[LX - 0.17, top + 0.14, TABLE.c[1]], [0.34, 0.14, 0.24]],
  cat_head: [[LX + 0.06, top + 0.2, TABLE.c[1] + 0.03], [0.12, 0.1, 0.12]],
  cat_neck: [[LX - 0.0, top + 0.17, TABLE.c[1]], [0.2, 0.12, 0.16]],
  cat_back: [[LX - 0.22, top + 0.24, TABLE.c[1]], [0.28, 0.07, 0.13]],
  bowl: [[BOWL[0] + 0.12, 0.1, BOWL[2]], [0.34, 0.1, 0.22]],
  cat_sit: [[BOWL[0] + 0.28, 0.28, BOWL[2] - 0.02], [0.18, 0.28, 0.18]],
  cat_walk: [[LX + 0.6, 0.25, 1.1], [1.1, 0.25, 0.5]],
  cat_walk2: [[LX + 1.85, 0.25, 1.3], [0.75, 0.25, 0.3]],
  gate_paws: [[GATE.x, 0.32, GATE.z], [0.5, 0.25, 1.1]],
  cat_release: [[2.35, 0.24, 2.56], [0.6, 0.26, 0.3]],
  cat_curb: [[2.72, 0.26, 3.4], [0.35, 0.28, 0.9]],
  taxi_hit: [[3.2, 0.8, TAXI_Z], [3.4, 1.1, 1.5]],
  phone: [[AX + 0.95, dtop + 0.1, dz - 0.22], [0.16, 0.1, 0.12]],
  map: [[AX + ARC.w / 2 - 0.1, 1.7, -0.7], [0.1, 0.65, 0.95]],
  folder: [[DESK.x - 0.5, dtop + 0.05, dz + 0.14], [0.31, 0.06, 0.22]],
  memo: [[DESK.x + 0.52, dtop + 0.03, dz + 0.08], [0.27, 0.04, 0.33]],
  memo_stamp: [[DESK.x + 0.52, dtop + 0.03, dz + 0.23], [0.26, 0.03, 0.13]],
  calendar: [[DESK.x - 0.35, dtop + 0.2, dz - 0.27], [0.19, 0.2, 0.1]],
  beetle: [[DESK.x + 0.05, dtop + 0.09, dz + 0.06], [0.17, 0.09, 0.2]],
  desk_zone: [[DESK.x, 1.0, dz + 0.5], [1.3, 0.8, 1.0]],
  cat_home: [[HX + 0.05, 0.62, -1.5], [0.36, 0.16, 0.2]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: '3-beat hook: frame 0 = the spy cat on a mountain of $100 bundles while more bundles rain in (arc + crane) -> whip onto the brick + tag slamming down on "$20" -> rise up the pile onto the cat on "million"',
    keys: [
      // v5: frame 0 = the spy cat's face staring into the lens (LED blinking on the ear mic) -> fast pull-back on "spent" reveals it sits
      // on a mountain of cash -> whip onto the slammed brick + tag on "$20" -> low hero angle up at the cat on "million"
      K(0, 'prop:cat_head_hook', 'CU', 10, 2, 50, {push: 1.08}),
      K(T('hook', 'spent') - 0.05, 'prop:pile_all', 'MS', 24, 8, 60, {move: 'dolly', lead: 0.04, dur: 0.32, push: 1.05, crane: 5}),
      K(T_CASH - 0.06, 'prop:hero_tag', 'MCU', 8, 12, 54, {move: 'whip', lead: 0.05, dur: 0.2, push: 1.1}),
      K(T('hook', 'million'), 'prop:cat_head_hook', 'MCU', -16, -8, 56, {move: 'dolly', lead: 0.08, dur: 0.5, push: 1.1, crane: 6}),
    ],
  },
  {
    name: 'hook2',
    why: 'low wide reveal of the lab and the cat on the table, then a whip onto the cat on "spy"',
    keys: [
      lowHeroWide(R.hook2, 'prop:cat_table_sit', {size: 'MS', az: -26, el: 6, fov: 62}),
      wordWhipZoom(T('hook2', 'spy'), 'prop:cat_head_hook', 12, 6),
    ],
  },
  {
    name: 'war',
    why: 'Cold War: low angle up at the red flag waving over the embassy -> rise to the lit window where two men talk, sound waves roll out ("ears") -> whip onto the brass plaque EMBASSY OF THE U.S.S.R. ("Soviet")',
    keys: [
      K(R.war, 'prop:flag', 'MS', 196, -20, 56, {push: 1.1, arc: 10}),
      K(T('war', 'ears') - 0.06, 'prop:emb_win', 'MS', 182, 2, 50, {move: 'dolly', lead: 0.12, dur: 0.55, push: 1.1}),
      K(T('war', 'soviet') - 0.1, 'prop:plaque', 'MCU', 190, 2, 50, {move: 'dolly', lead: 0.06, dur: 0.32, push: 1.08}),
    ],
  },
  {name: 'search', why: 'low hero angle on the guard frisking the agent at the embassy gate', keys: [lowHeroWide(R.search, ['guard', 'agent'], {size: 'MCU', az: 158, el: -12, fov: 62})]},
  {
    name: 'walks',
    why: 'ground insert: the cat trots between their shoes, then a side pull on "past"',
    keys: [
      groundInsert(R.walks, 'prop:gate_paws', {az: 196, el: 10, fov: 66}),
      K(T('walks', 'past'), 'prop:gate_paws', 'MS', 178, 2, 60, {move: 'arc', lead: 0.12, dur: 0.5, push: 1.08, arc: -14}),
    ],
  },
  {name: 'surgeons', why: 'overhead: three masked heads around the table', keys: [K(R.surgeons, ['surg1', 'surg2', 'surg3', 'prop:cat_lab'], 'MS', 12, 36, 64, {push: 1.1, arc: 22})]},
  {name: 'ear', why: 'macro on the ear: the tiny microphone', keys: [groundInsert(R.ear, 'prop:cat_head', {az: 28, el: 12, fov: 62})]},
  {name: 'skull', why: 'from behind and above the head: the transmitter goes in at the base of the skull', keys: [K(R.skull, 'prop:cat_neck', 'MCU', -62, 30, 52, {push: 1.12, arc: 12, settle: [0.1, 0.2]})]},
  {name: 'wire', why: 'higher angle along the back: the wire woven into the fur', keys: [K(R.wire, 'prop:cat_back', 'MCU', 8, 30, 58, {push: 1.14, arc: 16, settle: [0.1, 0.2]})]},
  {
    name: 'hungry',
    why: 'ground insert on the empty bowl, then the cat on "hungry"',
    keys: [
      groundInsert(R.hungry, 'prop:bowl', {az: -22, el: 10, fov: 64}),
      K(T('hungry', 'hungry'), 'prop:cat_sit', 'MCU', 20, 2, 54, {move: 'dolly', lead: 0.16, dur: 0.55, push: 1.12, arc: -8}),
    ],
  },
  {
    name: 'name',
    why: 'low hero angle on the agent, whip onto the folder as it lands on "Acoustic"',
    keys: [
      lowHeroWide(R.name, 'agent', {az: -22, el: -14, fov: 62}),
      wordWhipZoom(T('name', 'acoustic'), 'prop:folder', 14, 40),
    ],
  },
  {
    name: 'wants',
    why: 'trainer offers a treat -> the cat turns its back and lies down ("wants") -> whip to the wall calendar flipping 1961..1966 ("years") -> whip back to the trainers giving up',
    keys: [
      K(R.wants, 'prop:cat_w0', 'MS', 26, 10, 64, {push: 1.06, arc: 10}),
      K(21.74, 'prop:cat_w1', 'MS', 22, 6, 56, {move: 'dolly', lead: 0.1, dur: 0.7, push: 1.08}),
      K(T('wants', 'years') - 0.04, 'prop:wallcal', 'MCU', 0, 2, 50, {move: 'whip', lead: 0.06, dur: 0.24, push: 1.1}),
      K(T('wants', 'the'), ['surg2', 'surg1'], 'MS', 44, 10, 62, {move: 'whip', lead: 0.06, dur: 0.3, push: 1.03}),
    ],
  },
  {
    name: 'distance',
    why: 'one-point perspective down the tape: the trainer cheers at the 10 ft flag, the cat walks 3 ft -> on "short" a close look at it sitting on the 3 FT mark',
    keys: [
      K(R.distance, 'prop:cat_d0', 'MS', 22, 14, 64, {push: 1.06, arc: 10}),
      K(T('distance', 'short'), 'prop:cat_d1', 'MS', 58, 18, 56, {move: 'dolly', lead: 0.12, dur: 0.6, push: 1.06}),
    ],
  },
  {
    name: 'bench',
    why: 'high wide on the bench, one-way dive onto the two men on "bench"',
    keys: [
      K(R.bench, ['sov1', 'sov2'], 'WS', -16, 40, 58, {push: 1.1, arc: 16, crane: -6}),
      K(T('bench', 'bench'), ['sov1', 'sov2'], 'MCU', 12, 4, 54, {move: 'dolly', lead: 0.16, dur: 0.8, push: 1.12, arc: -12}),
    ],
  },
  {name: 'release', why: 'low on the carrier door: it swings open on "released" and the cat steps out toward the lens, the agent behind', keys: [K(R.release, 'prop:cat_release', 'MS', 32, 7, 56, {push: 1.08, arc: 8, settle: [0.1, 0.2]})]},
  {
    name: 'street',
    why: 'dutch push on the cat at the curb -> whip onto the taxi grille on "taxi"',
    keys: [
      dutchPush(R.street, 'prop:cat_curb', {size: 'MS', az: 76, el: 5, fov: 60}),
      K(T('street', 'taxi') - 0.06, 'prop:taxi_hit', 'MS', 84, 8, 60, {move: 'whip', lead: 0.06, dur: 0.2, push: 1.1}),
    ],
  },
  {name: 'officer', why: 'over the agent\'s shoulder onto the former officer who tells the story', keys: [overShoulder(R.officer, 'clerk', 'agent', {az: 26, el: 4, fov: 54})]},
  {
    name: 'sewn',
    why: 'the other account: high angle on the cat back on the drape, the removed implants in a tray -> on "sewn" a push onto the needle laying stitches along the back',
    keys: [
      K(R.sewn, 'prop:cat_sewn', 'MS', 24, 34, 58, {push: 1.08, arc: 12}),
      K(T('sewn', 'sewn') - 0.05, 'prop:cat_back', 'MCU', 10, 40, 54, {move: 'dolly', lead: 0.1, dur: 0.5, push: 1.06}),
    ],
  },
  {
    name: 'lived',
    why: 'home: the cat asleep in the sunbeam while the month pages flip fast behind ("long") -> push onto its content face on "happy"',
    keys: [
      K(R.lived, 'prop:cat_home', 'MS', -38, 14, 62, {push: 1.06, arc: 8}),
      K(T('lived', 'long'), 'prop:homecal', 'MS', -6, 4, 50, {move: 'cut', push: 1.05}),
      K(T('lived', 'happy'), 'prop:cat_face_home', 'MS', 62, 16, 50, {move: 'cut', push: 1.03}),
    ],
  },
  {
    name: 'memo',
    why: 'overhead on the memo, whip in on "not" as the stamp lands',
    keys: [
      topDown(R.memo, 'prop:memo', {size: 'CU', az: 10, el: 62, fov: 54}),
      wordWhipZoom(T('memo', 'not'), 'prop:memo_stamp', 22, 44),
    ],
  },
  {
    name: 'found',
    why: 'folder insert, then a rising reveal of the whole archive on "2001"',
    keys: [
      K(R.found, 'prop:folder', 'CU', -16, 18, 58, {push: 1.1, arc: 12, settle: [0.1, 0.2]}),
      K(T('found', '2001'), 'prop:desk_zone', 'MS', -32, 36, 62, {move: 'arc', lead: 0.2, dur: 1.0, push: 1.06, arc: 14}),
    ],
  },
  {name: 'year', why: 'snap onto the calendar page', keys: [K(R.year, 'prop:calendar', 'CU', -10, 8, 56, {push: 1.16, arc: 8, settle: [0.1, 0.2]})]},
  {
    name: 'bug',
    why: 'ground insert: the cyborg beetle walks into the lens',
    keys: [
      groundInsert(R.bug, 'prop:beetle', {size: 'MS', az: 0, el: 16, fov: 60}),
      K(T('bug', 'cyborg'), 'prop:beetle', 'CU', -18, 8, 54, {move: 'dolly', lead: 0.14, dur: 0.7, push: 1.12, arc: 6}),
    ],
  },
];

export const KICKS: Kick[] = [{t: T_CASH, a: 0.08, z: 0.04}, {t: 32.84, a: 0.1, z: 0.05}, {t: 40.55, a: 0.07, z: 0.04}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];




