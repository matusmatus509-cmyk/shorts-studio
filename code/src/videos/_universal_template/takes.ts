// UNIVERSAL STUDIO TEMPLATE takes.ts — Uses CameraPresets for Out-of-the-Box Dynamic 3D Camera Motion!
import { K, type Take, type Kick, type Whip, type Flash, type Props } from '../../engine/camera/takes_api';
import { wordWhipZoom } from '../../engine/camera/presets';
import { T } from '../../engine/core/clock';
import { SHOT_REAL as R } from './timeline';

export const PROPS: Props = {
  clock: [[0.2, 2.15, -2.88], [0.35, 0.35, 0.1]],
  desk:  [[1.45, 0.85, -1.65], [0.75, 0.55, 0.45]],
};

export const TAKES: Take[] = [
  {
    name: 'intro',
    why: '2-beat visual hook: tight on hero + ticking clock -> whip-zoom onto clock -> sweeping arc reveal of room',
    keys: [
      K(R.intro, ['hero', 'prop:clock'], 'MCU', -12, 5, 36, { push: 1.12, arc: 12, settle: [0.09, 0.22] }),
      wordWhipZoom(T('intro', 'test'), 'prop:clock', 6, 4),
    ],
  },
  {
    name: 'wave',
    why: 'Energetic reaction push-in with continuous orbit',
    keys: [K(R.wave, ['arms:hero', 'partner'], 'MS', 16, 6, 40, { push: 1.1, arc: -14 })],
  },
];

export const KICKS: Kick[] = [{ t: 0.98, a: 0.08, z: 0.04 }];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
