// 02_zlato_do_ponozky takes (engine v3, references/09_CINEMATOGRAPHY.md): wide lenses, 4 height bands, word-locked moves.
// Take names = staging beats (timeline.ts SHOT_REAL), so every take snaps to its beat's first frame.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {groundInsert, lowHeroWide, dutchPush, overShoulder, wordWhipZoom} from '../../engine/camera/presets';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {LX, TX} from './stage';

export const PROPS: Props = {
  // ROOM
  sackA: [[-0.1, 2.05, -2.1], [0.3, 0.25, 0.3]],          // the bag mid-flight between window and stocking (frame 0)
  stocking: [[-2.47, 0.98, -0.5], [0.24, 0.42, 0.24]],
  window: [[0.9, 1.65, -3.15], [0.8, 0.7, 0.25]],
  chest: [[0.3, 0.66, 1.6], [0.52, 0.2, 0.32]],
  chestLid: [[0.3, 0.95, 1.5], [0.55, 0.5, 0.45]],            // the open lid standing up behind the chest (it slams shut on "future")
  purse: [[-1.55, 1.1, 1.0], [0.24, 0.3, 0.2]],                // the empty purse on the table + the moths flying out ("zero money")
  candle: [[-1.1, 1.0, 1.4], [0.16, 0.24, 0.16]],
  // LANE
  windowA: [[LX + 3.15, 1.5, -4.0], [0.2, 0.6, 0.7]],
  chimney: [[LX + 5.7, 6.4, -3.7], [0.6, 0.8, 0.6]],
  village: [[LX + 0.5, 3.0, -14], [7, 3, 14]],
  // TODAY
  facadeWide: [[TX - 3.5, 3.2, 0], [0.6, 3.2, 3.6]],
  sill_boots: [[TX - 3.2, 1.05, 0], [0.18, 0.16, 0.75]],
  boot_hero: [[TX - 3.22, 1.03, 0.28], [0.12, 0.13, 0.12]],
};

export const TAKES: Take[] = [
  // 0-2.9  frame 0: close on Mikulas (mitre, beard, crozier) with the GOLD bag in his hand at the poor man's window -> he throws
  // on "threw" -> whip with the bag onto the window ("gold") -> cut inside: it drops into the stocking, coins burst (punch 2, 2.0 s)
  // -> pull back to the open window ("window")
  {
    name: 'hook', why: 'frame 0: low close push on Mikulas holding the bag -> whip onto the window as the bag flies in',
    keys: [
      K(R.hook, 'nicholas', 'MS', -22, -10, 60, {push: 1.22, arc: 10, settle: [0.1, 0.22]}),
      K(T('hook', 'gold'), 'prop:windowA', 'CU', -30, 4, 56, {move: 'whip', lead: 0.06, dur: 0.24, push: 1.14, roll: -4, roll1: 0}),
    ],
  },
  {
    name: 'hookin', why: 'inside: ground insert as the bag drops into the stocking (coins burst) -> pull back to the open window',
    keys: [
      K(R.hookin, 'prop:stocking', 'MCU', 40, -8, 58, {push: 1.16, arc: -10, settle: [0.08, 0.2]}),
      K(T('hookin', 'window'), 'prop:window', 'WS', -16, -6, 64, {move: 'pullpush', bump: 0.3, lead: 0.08, dur: 0.36, push: 1.08, arc: -8}),
    ],
  },
  {
    name: 'hook2', why: 'today: low on the kids at the windowsill -> whip onto the row of boots on "boots"',
    keys: [
      lowHeroWide(R.hook2, ['kid_a', 'kid_b'], {az: 40, el: -16}),
      {...wordWhipZoom(T('hook2', 'boots'), 'prop:sill_boots', 58, 8), dof: 10},
    ],
  },
  {
    name: 'beds', why: 'high corner of the room: three daughters in a depth row in front of their beds, the father in the foreground',
    keys: [
      K(R.beds, ['father', 'daughter1', 'daughter2', 'daughter3'], 'FS', -60, 30, 62, {push: 1.12, arc: 10, settle: [0.08, 0.3]}),
      K(T('beds', 'daughters'), ['daughter2', 'daughter3'], 'MS', -45, 26, 58, {move: 'dolly', lead: 0.14, dur: 0.6, push: 1.1}),
    ],
  },
  {
    name: 'chest', why: 'high into the empty chest ("an empty chest") -> insert on the empty purse ("zero money")',
    keys: [
      K(R.chest, 'prop:chest', 'MCU', -30, 42, 60, {push: 1.14, arc: 10}),
      groundInsert(T('chest', 'zero'), 'prop:purse', {az: 100, el: 18, dof: 10}),
    ],
  },
  {
    // "...for weddings. Back then, no wedding money meant no future." ACTED on the voice (stage.ts case 'then'): a suitor with a bouquet in front of the three
    // daughters ("Back then"), he drops the bouquet on "no" while the father shows empty hands ("no wedding money"), turns and walks away ("meant"),
    // the daughters' heads sink on "future". The camera follows the action: wide group -> the suitor + the father -> the sinking daughters.
    name: 'then', why: 'group of the family and the suitor, push to the dropped bouquet + empty hands on "no", then onto the sinking daughters on "future"',
    keys: [
      K(R.then, ['groom1', 'father', 'daughter1', 'daughter2'], 'FS', 0, 22, 72, {push: 1.04, arc: 6, settle: [0.04, 0.2]}),
      K(T('then', 'no'), ['groom1', 'father'], 'MS', 10, 8, 58, {move: 'arc', lead: 0.2, dur: 0.6, push: 1.14, arc: 8}),
      K(T('then', 'future'), ['daughter1', 'daughter2', 'daughter3'], 'MS', -12, 6, 60, {move: 'arc', lead: 0.2, dur: 0.6, push: 1.1, arc: 4}),
    ],
  },
  {
    name: 'nicholas', why: 'lane: low ahead of Nicholas walking in with the sack -> MCU on "plan" -> dutch push on "secret"',
    keys: [
      lowHeroWide(R.nicholas, 'nicholas', {az: 160, el: -10}),
      K(T('nicholas', 'plan'), 'nicholas', 'MCU', 196, -4, 56, {move: 'arc', lead: 0.12, dur: 0.5, push: 1.12, arc: 8}),
      dutchPush(T('nicholas', 'secret'), 'nicholas', {az: 172}),
    ],
  },
  {
    name: 'throw', why: 'behind Nicholas toward the lit window -> low under the window as the bag flies in -> snap onto "window"',
    keys: [
      K(R.throw, ['nicholas', 'prop:windowA'], 'FS', -40, 6, 60, {push: 1.12, arc: 10}),
      K(T('throw', 'tossed'), 'prop:windowA', 'MS', -120, -12, 62, {move: 'arc', lead: 0.12, dur: 0.6, push: 1.12, arc: 8}),
      wordWhipZoom(T('throw', 'window'), 'prop:windowA', -30, 4),
    ],
  },
  {
    name: 'sock', why: 'ground insert on the stocking as the bag drops in -> lower, looking up into the fire glow on "fire"',
    keys: [
      groundInsert(R.sock, 'prop:stocking', {az: 30, el: 10}),
      K(T('sock', 'fire'), 'prop:stocking', 'CU', -12, -12, 64, {move: 'arc', lead: 0.12, dur: 0.5, push: 1.14, arc: 8}),
    ],
  },
  {name: 'wedding', why: 'the first wedding: low on the bride in white and her groom, petals falling, father cheering in the foreground',
    keys: [lowHeroWide(R.wedding, ['bride1', 'groom1'], {az: -75, el: -12, push: 1.16})]},
  {
    name: 'second', why: 'high over the lane: the second bag flies into the window -> dolly down onto the window on "bag"',
    keys: [
      K(R.second, ['prop:windowA', 'nicholas'], 'WS', -35, 34, 62, {push: 1.1, arc: 12}),
      K(T('second', 'bag'), 'prop:windowA', 'CU', -50, 12, 58, {move: 'dolly', lead: 0.14, dur: 0.5, push: 1.12}),
    ],
  },
  {name: 'wedding2', why: 'the second wedding: a different angle (high corner) on the second bride and groom, petals',
    keys: [K(R.wedding2, ['bride2', 'groom2'], 'MS', -115, 26, 60, {push: 1.14, arc: 12})]},
  {
    name: 'watch', why: 'dutch on the sleepless father -> low behind the candle on "three" -> insert on the candle on "waiting"',
    keys: [
      dutchPush(R.watch, 'father', {az: 150, el: -8}),
      // "Who IS this?" (voice 25.34-26.12): a wider dutch frame so the arms-spread shrug is fully in the picture on "IS"
      K(25.22, 'father', 'MS', 150, -6, 58, {move: 'arc', lead: 0.1, dur: 0.4, push: 1.1, arc: 6, roll: 6, roll1: 10}),
      lowHeroWide(T('watch', 'three'), 'father', {az: 110, el: -16}),
      groundInsert(T('watch', 'waiting'), 'prop:candle', {az: 60, el: 10}),
    ],
  },
  {
    name: 'catch', why: 'high on the third bag -> low on the father bursting out of the door ("leaps") -> whip onto the grab ("cloak")',
    keys: [
      K(R.catch, ['prop:windowA', 'nicholas'], 'FS', -45, 28, 62, {push: 1.1, arc: 10}),
      lowHeroWide(T('catch', 'leaps'), 'father', {az: -120, el: -16}),
      K(T('catch', 'cloak'), ['father', 'nicholas'], 'MS', -100, 4, 56, {move: 'whip', lead: 0.08, dur: 0.26, push: 1.14}),
    ],
  },
  {
    name: 'secret', why: 'over Nicholas\'s shoulder onto the father ("it\'s you!") -> reverse over the father onto Nicholas ("tell no one")',
    keys: [
      // DIALOGUE, one side of the line (az 205-270: father on the screen LEFT, Nicholas on the RIGHT, they look at each other, stage.ts):
      // two-shot while the father speaks -> Nicholas pleading ("And Nicholas begs") -> closer on his "tell no one"
      K(R.secret, ['father', 'nicholas'], 'MCU', 238, 3, 52, {push: 1.12, arc: -6, settle: [0.04, 0.2]}),
      K(T('secret', 'and'), 'nicholas', 'MCU', 228, 2, 50, {move: 'dolly', lead: 0.16, dur: 0.5, push: 1.08, arc: -4, sx: 0.12}),
      K(T('secret', 'tell'), 'nicholas', 'CU', 236, 0, 46, {move: 'dolly', lead: 0.1, dur: 0.4, push: 1.1, arc: -3}),
    ],
  },
  {
    name: 'spread', why: 'low in the lane looking up at the smoking chimney -> one rise to the whole village on "one"',
    keys: [
      K(R.spread, ['prop:chimney', 'prop:windowA'], 'WS', -25, -12, 62, {push: 1.12, arc: 10}),
      K(T('spread', 'one'), 'prop:village', 'WS', -15, 40, 60, {move: 'arc', lead: 0.2, dur: 1.2, push: 1.06, arc: 14}),
    ],
  },
  {name: 'stock2', why: 'that stocking by the fire, one more time', keys: [groundInsert(R.stock2, 'prop:stocking', {az: 35, el: 14, arc: 14})]},
  {
    // ONE continuous take, no cut: the drone dives from high over the town down onto the row of boots on "windowsill" and STAYS on the boots
    // (the kids cheer beside them, "Every December 5th, kids line them up") -> whip down the street to Nicholas on "He wanted nobody to know"
    name: 'today', why: 'drone high over the facade of boots -> one slow dive onto the boot row, hold on the boots -> whip to Nicholas',
    keys: [
      K(R.today, 'prop:facadeWide', 'WS', 70, 48, 58, {push: 1.12, arc: 14, crane: -6}),
      K(T('today', 'windowsill'), 'prop:sill_boots', 'MCU', 60, 6, 56, {move: 'dolly', lead: 0.2, dur: 1.3, push: 1.04, arc: -10, dof: 10}),
      K(T('today', 'he'), 'nicholas', 'FS', -20, 2, 54, {move: 'whip', lead: 0.08, dur: 0.3, push: 1.12}),
    ],
  },
  // ENDING: hard cut on "Now" to the shining boot, the gold coin drops in on "everybody" and glows, then one slow pull-back + rise over the whole
  // street on "name": every boot on every windowsill lights up, Nicholas waves from far down the street, the picture holds and fades out (TAIL 1.5 s)
  {
    name: 'endboot', why: 'insert on the shining boot as the coin lands -> slow rise to the whole glowing street with Nicholas waving',
    keys: [
      groundInsert(T('today', 'now'), 'prop:boot_hero', {az: 58, el: 16, size: 'MCU', dof: 8, push: 1.06}),
      K(48.45, ['nicholas', 'prop:facadeWide'], 'WS', 8, 12, 56, {move: 'dolly', lead: 0.3, dur: 1.8, push: 1, arc: -8, crane: 10, dof: 6}),
    ],
  },
];

export const KICKS: Kick[] = [{t: 2.17, a: 0.1, z: 0.05}, {t: T('catch', 'cloak'), a: 0.08, z: 0.04}];
// every cut that changes the PLACE (room / lane / today) is a short whip-pan smash cut: 3 frames of motion blur on both sides, the pan continues
// across the cut (alternating direction), and a soft whoosh (set.tsx). Cuts inside one place are cuts on the voice (speech onsets).
const wp = (n: string, s: number): Whip => ({t: R[n], s});
export const WHIPS: Whip[] = [wp('hookin', -5), wp('hook2', 5), wp('beds', -5), wp('nicholas', 5), wp('sock', -5), wp('second', 5), wp('wedding2', -5), wp('catch', 5), wp('stock2', -5), wp('today', 5)];
export const FLASHES: Flash[] = [];