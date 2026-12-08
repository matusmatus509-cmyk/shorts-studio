// UNIVERSAL TEMPLATE takes.ts (engine v3): every take mixes height bands and lenses (references/09_CINEMATOGRAPHY.md).
// hook    ground insert on the rail gap -> whip to a low wide hero -> one-point perspective down the track
// canyon  chest-high on the walking hero -> ONE continuous crane up to the whole canyon
// street  low hero angle under the palms -> dutch push on the punch word
// office  overhead on the map -> over-the-shoulder onto the speaker
import {type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {groundInsert, lowHeroWide, vanishingTrack, craneReveal, dutchPush, topDown, overShoulder} from '../../engine/camera/presets';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  rail_gap: [[0.72, 0.36, 3.2], [0.14, 0.08, 0.14]],
  canyon_wide: [[0, 3, -8], [6, 3, 12]],
  map: [[-39.55, 0.79, -1.05], [0.34, 0.03, 0.26]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'ground insert on the absurd detail -> whip onto the hero from the ground band -> vanishing-point wide',
    keys: [
      groundInsert(R.hook, 'prop:rail_gap', {az: 30, settle: [0.1, 0.22]}),
      lowHeroWide(T('hook', 'rail'), 'hero', {move: 'whip', dur: 0.28, lead: 0.08, az: -26}),
      vanishingTrack(T('hook', 'accident'), ['hero', 'prop:rail_gap'], {az: 6, el: 6}),
    ],
  },
  craneReveal('canyon', R.canyon, 'hero', T('canyon', 'every'), 'prop:canyon_wide', -8),
  {
    name: 'street',
    why: 'low hero angle under the palms, then a dutch push on the punch word',
    keys: [
      lowHeroWide(R.street, 'partner', {az: 24, el: -16}),
      dutchPush(T('street', 'knew'), 'partner', {az: -10}),
    ],
  },
  {
    name: 'office',
    why: 'overhead on the map (the clue) -> over-the-shoulder onto the speaker',
    keys: [
      topDown(R.office, 'prop:map', {size: 'CU', az: 20, el: 72, fov: 60}),
      overShoulder(T('office', 'said'), 'partner', 'hero', {az: -52}),
    ],
  },
];

export const KICKS: Kick[] = [{t: T('hook', 'rail'), a: 0.08, z: 0.04}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
