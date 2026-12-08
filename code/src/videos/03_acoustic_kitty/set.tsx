// 03_acoustic_kitty set (engine v3): four isolated 3D places, only the zone of the current shot is mounted.
//   A LAB (x = -40, enclosed)   B PARK + EMBASSY STREET (x = 0, exterior, dusk)   C ARCHIVE (x = -80, enclosed)   D HOME (x = 40, enclosed)
// Rules (references/03_WORLD_BUILDER.md): one camera-locked SkyDome; every exterior is surrounded; interiors have 4 walls, a ceiling and a real
// window with a view; macro shape + mid props + micro scatter near the lens; cool window light against a warm practical.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import './cast';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import type {Stage} from './stage';
import {preloadAiTextures} from '../../engine/look/aiTexture';
import {PracticalLamp, LightShaft, ParallaxBackdrop, FramedArt} from '../../engine/kits/universal/RoomKit';
import {PaintedBox, PaintedPlane} from '../../engine/kits/universal/PaintedGeo';
import {SkyDome, GrassField} from '../../engine/kits/universal/WorldFXKit';
import {TerrainPatch, LeafyBush} from '../../engine/kits/universal/NatureKit';
import {HorizonWorldRing3D, DetailedBuilding3D, PlushSofa3D} from '../../engine/kits/universal/PropBank';
import {shotAt} from '../../engine/core/clock';
import type {SpeedBurst} from '../../engine/render/SpeedLines';
import {A, TexBox, TexGround, useToon, Bx, Cy, type V3} from './fx';
import {LX, AX, HX, LAB, ARC, HOME, ZONE_OF, TABLE, BOWL, CART, GATE, BENCH, CURB_Z, DESK, TAXI_Z, catAt, taxiAt, type Zone, T_MIC, T_TX, T_W0, T_W1, CARRIER, T_DOOR, PILE, T_CASH, T_YEARS, TREAT, TAPE, T_SEW0, T_SEW1, EMB_WIN, PLAQUE, FLAG_POLE} from './world';
import {Cat3D, Beetle3D, Taxi3D} from './cat';
import {catMarks} from './catrig';
import {Drape, EcgMonitor, TapeMeasure, Tweezers, CallTag, Carrier, WallCalendar, FishTreat, GoalFlag, ImplantTray} from './surgery';
import {SovietFlag, TalkWindow, PlaquePillar} from './embassy';
import {catBackAt} from './catrig';
import {MoneyPile} from './money';
import {sm, cl} from './fx';
import {SHOT_REAL as R} from './timeline';
import {
  SteelTable, SurgicalLamp, InstrumentCart, CageRow, CatChart, CashStack, FoodBowl, Ceiling, SkirtingAndTrim, FileCabinet, ArchiveBoxes, PaperScatter,
  Desk, OfficeChair, GreenLamp, RedPhone, Typewriter, Pendant, CorkMap, SecretFolder, MemoStamp, DeskCalendar, BareTree, IronFence, ParkBench, StreetLamp,
  LeafScatter, SunnySky,
} from './props';

preloadAiTextures(['tex_wall_lab_tile.jpg', 'tex_floor_lab.jpg', 'tex_wall_archive.jpg', 'tex_floor_archive.jpg', 'tex_path_leaves.jpg', 'view_dc_dusk.jpg', 'view_lab_lot.jpg',
  'decal_cash_band.jpg', 'decal_secret_folder.jpg', 'decal_memo.jpg'].map(A));

export const AUDIO: {voice: string | null; bed: string | null; bedVolume?: number; sfx?: {at: number; src: string; vol?: number}[]; bursts?: SpeedBurst[]; fade?: {inS: number; outS: number}} = {
  voice: 'vo/03_acoustic_kitty.mp3', bed: null, bedVolume: 0.15,
  fade: {inS: 0, outS: 0.7},
  sfx: [
    {at: 0.05, src: 'sfx/ui_pop.wav', vol: 0.35},
    {at: 0.12, src: 'sfx/impact_hit.wav', vol: 0.16},      // bundles thud onto the pile
    {at: 0.36, src: 'sfx/impact_hit.wav', vol: 0.14},
    {at: 0.58, src: 'sfx/impact_hit.wav', vol: 0.16},
    {at: 0.8, src: 'sfx/impact_hit.wav', vol: 0.14},
    {at: 0.98, src: 'sfx/impact_hit.wav', vol: 0.15},
    {at: 1.16, src: 'sfx/impact_hit.wav', vol: 0.66},      // punch 1: the hero brick slams down on "$20"
    {at: 1.2, src: 'sfx/reveal_ding.wav', vol: 0.32},
    {at: 2.2, src: 'sfx/whoosh_fast.wav', vol: 0.45},      // punch 2: whip onto the cat on "million"
    {at: 2.88, src: 'sfx/whoosh_deep.wav', vol: 0.4},      // pull back to the lab
    {at: 4.15, src: 'sfx/whoosh_fast.wav', vol: 0.32},     // cut to the archive
    {at: 7.4, src: 'sfx/whoosh_fast.wav', vol: 0.3},       // the embassy gate
    {at: 8.45, src: 'sfx/whoosh_fast.wav', vol: 0.22},     // cat paws
    {at: 10.18, src: 'sfx/whoosh_fast.wav', vol: 0.34},    // surgeons
    {at: 11.84, src: 'sfx/ui_pop.wav', vol: 0.4},          // microphone
    {at: 13.04, src: 'sfx/ui_pop.wav', vol: 0.4},          // transmitter
    {at: 14.86, src: 'sfx/ui_pop.wav', vol: 0.4},          // wire
    {at: 16.36, src: 'sfx/whoosh_fast.wav', vol: 0.3},     // the second surgery / the bowl
    {at: 18.84, src: 'sfx/whoosh_fast.wav', vol: 0.3},     // the folder
    {at: 19.5, src: 'sfx/impact_hit.wav', vol: 0.5},       // folder lands on "Acoustic"
    {at: 19.55, src: 'sfx/reveal_ding.wav', vol: 0.3},
    {at: 20.45, src: 'sfx/whoosh_fast.wav', vol: 0.3},
    {at: 21.72, src: 'sfx/whoosh_fast.wav', vol: 0.22},    // the cat turns its back
    {at: 22.3, src: 'sfx/whoosh_fast.wav', vol: 0.3},      // whip to the calendar
    {at: 22.36, src: 'sfx/clock_tick.wav', vol: 0.3},      // pages flip: 1961 .. 1966
    {at: 22.56, src: 'sfx/clock_tick.wav', vol: 0.3},
    {at: 22.76, src: 'sfx/clock_tick.wav', vol: 0.3},
    {at: 22.96, src: 'sfx/clock_tick.wav', vol: 0.3},
    {at: 23.16, src: 'sfx/clock_tick.wav', vol: 0.3},
    {at: 23.55, src: 'sfx/whoosh_fast.wav', vol: 0.26},
    {at: 26.82, src: 'sfx/whoosh_deep.wav', vol: 0.36},    // the bench
    {at: 30.0, src: 'sfx/whoosh_fast.wav', vol: 0.28},
    {at: 31.3, src: 'sfx/riser.wav', vol: 0.4},            // riser into the taxi
    {at: 32.82, src: 'sfx/impact_hit.wav', vol: 0.62},     // "taxi"
    {at: 32.84, src: 'sfx/whoosh_fast.wav', vol: 0.4},
    {at: 34.92, src: 'sfx/whoosh_deep.wav', vol: 0.34},    // home: the cat sleeps
    {at: 38.72, src: 'sfx/whoosh_fast.wav', vol: 0.3},     // the memo
    {at: 40.52, src: 'sfx/impact_hit.wav', vol: 0.62},     // NOT PRACTICAL stamp
    {at: 40.56, src: 'sfx/reveal_ding.wav', vol: 0.34},
    {at: 42.56, src: 'sfx/reveal_ding.wav', vol: 0.34},    // DECLASSIFIED
    {at: 43.88, src: 'sfx/ui_pop.wav', vol: 0.4},          // 2006
    {at: 44.92, src: 'sfx/whoosh_fast.wav', vol: 0.3},
    {at: 46.1, src: 'sfx/reveal_ding.wav', vol: 0.34},     // cyborg
  ],
  bursts: [{a: 1.16, b: 1.5, cx: 0.5, cy: 0.55}, {a: 2.2, b: 2.55, cx: 0.5, cy: 0.5}, {a: 32.8, b: 33.12, cx: 0.5, cy: 0.5}, {a: 40.5, b: 40.82, cx: 0.5, cy: 0.5}],
};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

// ================================================================== shared: enclosed room with a window opening in the back wall
/** walls (4), floor, ceiling, trim. The window opening is in the back (-z) wall: [x centre, width, y0, y1]. Walls are textured boxes. */
const Room: React.FC<{x: number; w: number; d: number; h: number; wallTex: string; wallTile: [number, number]; floorTex: string; floorTile: [number, number];
  win: [number, number, number, number]; wallColor?: string; floorColor?: string; ceilColor?: string; grid?: string; trim?: string; seed?: number}> =
  ({x, w, d, h, wallTex, wallTile, floorTex, floorTile, win, wallColor = '#ffffff', floorColor = '#ffffff', ceilColor, grid, trim = '#e6e0d2', seed = 1}) => {
    const [wx, ww, y0, y1] = win, t = 0.18, frame = useToon('#f2eee4'), sill = useToon('#cfc6b4');
    const wl = x - w / 2, wr = x + w / 2, o0 = wx - ww / 2, o1 = wx + ww / 2;
    const bz = -d / 2 - t / 2;
    return (<group>
      <TexBox tex={floorTex} tile={floorTile} size={[w, 0.1, d]} position={[x, -0.05, 0]} color={floorColor} seed={seed} cast={false} />
      <Ceiling x={x} w={w} d={d} h={h} color={ceilColor} grid={grid} />
      {/* back wall in 4 pieces around the window */}
      <TexBox tex={wallTex} tile={wallTile} size={[o0 - wl, h, t]} position={[(wl + o0) / 2, h / 2, bz]} color={wallColor} seed={seed + 1} />
      <TexBox tex={wallTex} tile={wallTile} size={[wr - o1, h, t]} position={[(o1 + wr) / 2, h / 2, bz]} color={wallColor} seed={seed + 2} />
      <TexBox tex={wallTex} tile={wallTile} size={[ww, y0, t]} position={[wx, y0 / 2, bz]} color={wallColor} seed={seed + 3} />
      <TexBox tex={wallTex} tile={wallTile} size={[ww, h - y1, t]} position={[wx, (y1 + h) / 2, bz]} color={wallColor} seed={seed + 4} />
      {/* window frame + mullion + sill */}
      <Bx p={[o0, (y0 + y1) / 2, -d / 2 + 0.02]} s={[0.08, y1 - y0 + 0.08, 0.12]} m={frame} />
      <Bx p={[o1, (y0 + y1) / 2, -d / 2 + 0.02]} s={[0.08, y1 - y0 + 0.08, 0.12]} m={frame} />
      <Bx p={[wx, y0, -d / 2 + 0.02]} s={[ww + 0.08, 0.08, 0.12]} m={frame} />
      <Bx p={[wx, y1, -d / 2 + 0.02]} s={[ww + 0.08, 0.08, 0.12]} m={frame} />
      <Bx p={[wx, (y0 + y1) / 2, -d / 2 + 0.02]} s={[0.05, y1 - y0, 0.08]} m={frame} />
      <Bx p={[wx, (y0 + y1) / 2, -d / 2 + 0.02]} s={[ww, 0.05, 0.08]} m={frame} />
      <Bx p={[wx, y0 - 0.02, -d / 2 + 0.16]} s={[ww + 0.3, 0.05, 0.3]} m={sill} />
      {/* west / east / front walls */}
      <TexBox tex={wallTex} tile={wallTile} size={[t, h, d + 0.36]} position={[wl - t / 2, h / 2, 0]} color={wallColor} seed={seed + 5} />
      <TexBox tex={wallTex} tile={wallTile} size={[t, h, d + 0.36]} position={[wr + t / 2, h / 2, 0]} color={wallColor} seed={seed + 6} />
      <TexBox tex={wallTex} tile={wallTile} size={[w, h, t]} position={[x, h / 2, d / 2 + t / 2]} color={wallColor} seed={seed + 7} />
      <SkirtingAndTrim x={x} w={w} d={d} color={trim} />
    </group>);
  };

// ================================================================== A: LAB
const ZoneLab: React.FC<{f: number; cam: THREE.Vector3}> = ({f, cam}) => {
  const t = f / 30, cat = catAt(t), w = LAB.w, d = LAB.d, h = LAB.h;
  const white = useToon('#e9eef0', 1.0), steel = useToon('#b9c3cc', 1.6), dark = useToon('#4a5560'), black = useToon('#22222a');
  const cable = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(LX + 0.6, 0.03, 0.1), new THREE.Vector3(LX + 1.4, 0.03, 0.9), new THREE.Vector3(LX + 2.1, 0.03, 0.4), new THREE.Vector3(LX + 3.0, 0.03, 1.2), new THREE.Vector3(LX + 3.8, 0.03, 0.8)]), 40, 0.025, 6, false), []);
  const showCash = t < R.war;
  const surg = t >= R.surgeons && t < R.hungry, mk = surg && cat ? catMarks(cat, t) : null;
  const mkWire = surg && cat ? catMarks({...cat, wireK: 0.45}, t).wire : null;
  const nrm = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const lin = (a: number, b: number) => cl((t - a) / (b - a));
  const tw = (mark: V3, dir: V3, tA: number, tB: number, tC: number, tD: number) => {
    if (t < tA || t > tD) return null;
    const u = t < tB ? 1 - sm(lin(tA, tB)) : t < tC ? 0 : sm(lin(tC, tD)), n = nrm(dir), d = 0.003 + 0.36 * u;
    return {tip: [mark[0] + n[0] * d, mark[1] + n[1] * d, mark[2] + n[2] * d] as V3, dir: n, carry: t < tB + 0.01};
  };
  const twMic = mk && tw(mk.mic, [0.3, 0.8, 0.5], 11.6, T_MIC, T_MIC + 0.14, 12.45);
  const twTx = mk && tw(mk.tx, [-0.45, 0.8, 0.3], 13.0, T_TX, T_TX + 0.12, 13.8);
  const twW = mk && tw(mk.wire, [0.15, 0.85, 0.5], 14.62, T_W0, T_W1, 16.3);
  // "sewn up again": the needle holder runs along the back laying stitches (small up/down stitching bob)
  const sewn = t >= R.sewn && t < R.lived && cat ? cat : null;
  const sewTip = sewn ? catBackAt(sewn, t, 0.8 - 0.58 * sm(lin(T_SEW0, T_SEW1))) : null;
  const twSew = sewTip && tw([sewTip[0], sewTip[1] + 0.012 * Math.abs(Math.sin(t * 13)), sewTip[2]], [0.2, 0.85, 0.45], R.sewn, T_SEW0, T_SEW1, T_SEW1 + 0.25);
  return (<group>
    <Room x={LX} w={w} d={d} h={h} wallTex="tex_wall_lab_tile.jpg" wallTile={[1.5, 1.5]} floorTex="tex_floor_lab.jpg" floorTile={[2.4, 2.4]}
      win={[LX, 3.2, 1.0, 2.6]} floorColor="#d9b58c" wallColor="#a6d2c3" ceilColor="#c8d0cd" grid="#aeb8b4" trim="#d9ded8" seed={11} />
    <ParallaxBackdrop position={[LX, 3.2, -d / 2 - 6]} size={[16, 9]} tex={A('view_lab_lot.jpg')} fallbackColor="#2a2640" />
    {/* the steel operating table, the big lamp, the cart */}
    <SteelTable p={[TABLE.c[0], 0, TABLE.c[1]]} len={TABLE.len} dep={TABLE.dep} top={TABLE.top} />
    <SurgicalLamp p={[TABLE.c[0] - 0.7, 2.15, TABLE.c[1]]} h={h - 2.15} cam={cam} />
    <InstrumentCart p={CART} />
    <FoodBowl p={BOWL} />
    {showCash && <MoneyPile c={PILE} t={t} tSlam={T_CASH} tEnd={R.war} />}
    {/* v3 training story: the year calendar on the back wall, the treat, the 10 ft flag at the end of the tape */}
    <WallCalendar p={[LX - 2.9, 1.9, -d / 2 + 0.03]} t={t} t0={T_YEARS} step={0.2} />
    {t >= R.wants && t < R.distance && <FishTreat p={TREAT} />}
    <GoalFlag p={[TAPE.x1, 0, TAPE.z + 0.12]} t={t} text="10 FT" />
    {/* west wall: cages + the cat chart */}
    <CageRow p={[LX - w / 2 + 0.4, 0, -0.2]} />
    <CatChart p={[LX - w / 2 + 0.04, 1.95, -0.2]} rot={[0, Math.PI / 2, 0]} />
    {/* east wall: counter, sink, cabinets */}
    <Bx p={[LX + w / 2 - 0.4, 0.45, -0.6]} s={[0.7, 0.9, 3.6]} m={white} />
    <Bx p={[LX + w / 2 - 0.4, 0.92, -0.6]} s={[0.76, 0.05, 3.7]} m={steel} />
    <Bx p={[LX + w / 2 - 0.25, 1.95, -0.6]} s={[0.4, 0.9, 3.0]} m={white} />
    {[-1.6, -0.6, 0.4].map((z) => <Bx key={z} p={[LX + w / 2 - 0.045, 1.95, z]} s={[0.02, 0.8, 0.94]} m={dark} shadow={false} />)}
    <Cy p={[LX + w / 2 - 0.5, 1.12, -1.4]} r0={0.025} h={0.35} m={steel} />
    <Bx p={[LX + w / 2 - 0.55, 0.93, -0.8]} s={[0.4, 0.04, 0.5]} m={dark} />
    {/* floor micro detail near the lens: cables, a bucket, paper scraps, a drain */}
    <mesh geometry={cable} material={black} receiveShadow castShadow />
    <Cy p={[LX - 2.4, 0.18, 2.5]} r0={0.16} r1={0.2} h={0.36} m={steel} />
    <PaperScatter p={[LX - 0.8, 0.01, 2.6]} n={5} r={0.8} seed={4} />
    <Cy p={[LX + 0.2, 0.006, 2.2]} r0={0.12} h={0.012} m={dark} />
    {/* a wall clock */}
    <Cy p={[LX + 2.8, 2.5, -d / 2 + 0.05]} r0={0.28} h={0.05} m={white} rot={[Math.PI / 2, 0, 0]} />
    <Bx p={[LX + 2.8, 2.5, -d / 2 + 0.08]} s={[0.02, 0.2, 0.01]} m={black} shadow={false} />
    <Bx p={[LX + 2.85, 2.5, -d / 2 + 0.08]} s={[0.14, 0.02, 0.01]} m={black} shadow={false} />
    <LightShaft position={[LX - 0.2, 1.5, -2.6]} rotation={[0.55, 0, 0.1]} scale={[2.6, 3.2, 1]} color="#cfe0ff" opacity={0.08} />
    {/* v2 story dressing: drape on the table, heart monitor, the tape measure the cat walks along */}
    <Drape c={TABLE.c} top={TABLE.top} chin={surg || !!sewn} />
    {sewn && <ImplantTray p={[LX + 0.45, TABLE.top + 0.014, TABLE.c[1] + 0.24]} ry={0.3} />}
    {twSew && <Tweezers tip={twSew.tip} dir={twSew.dir} />}
    <EcgMonitor p={[LX - 1.9, 0, -0.55]} ry={0.7} t={t} />
    <TapeMeasure x0={TAPE.x0} x1={TAPE.x1} z={TAPE.z} />
    {/* the surgery: tweezers place each implant on its word, a tag names it */}
    {twMic && <Tweezers tip={twMic.tip} dir={twMic.dir} carry={twMic.carry ? 'mic' : null} />}
    {twTx && <Tweezers tip={twTx.tip} dir={twTx.dir} carry={twTx.carry ? 'tx' : null} />}
    {twW && <Tweezers tip={twW.tip} dir={twW.dir} />}
    {mk && t < R.skull && <CallTag at={mk.mic} text="MICROPHONE" t={t} t0={T_MIC + 0.03} cam={cam} sx={0.4} sy={0.66} size={0.82} />}
    {mk && t >= R.skull && t < R.wire && <CallTag at={mk.tx} text="TRANSMITTER" t={t} t0={T_TX + 0.03} cam={cam} sx={0.4} sy={0.66} size={0.82} />}
    {mkWire && t >= R.wire && <CallTag at={mkWire} text="WIRE" t={t} t0={15.05} cam={cam} size={0.6} />}
    {cat && cat.zone === 'lab' && <Cat3D c={cat} f={f} cam={cam} />}
  </group>);
};

// ================================================================== C: ARCHIVE
const ZoneArchive: React.FC<{f: number; cam: THREE.Vector3}> = ({f, cam}) => {
  const t = f / 30, w = ARC.w, d = ARC.d, h = ARC.h, top = DESK.top;
  const cork = useToon('#a07a4c'), clip = useToon('#d8c9a0'), steel = useToon('#9aa1ab', 1.2);
  const showBeetle = t >= R.bug;
  const bu = sm(Math.min(1, Math.max(0, (t - R.bug) / 1.5)));
  return (<group>
    <Room x={AX} w={w} d={d} h={h} wallTex="tex_wall_archive.jpg" wallTile={[3.2, 3.2]} floorTex="tex_floor_archive.jpg" floorTile={[2.4, 2.4]}
      win={[AX + 1.7, 1.8, 0.95, 2.35]} ceilColor="#cfcdb8" grid="#9a9a86" trim="#6e6a50" seed={31} />
    <ParallaxBackdrop position={[AX + 1.7, 3.4, -d / 2 - 5]} size={[16, 9]} tex={A('view_dc_dusk.jpg')} fallbackColor="#3a3a60" />
    {/* west wall: a row of steel file cabinets with boxes on top */}
    {[0, 1, 2, 3, 4, 5].map((i) => <FileCabinet key={i} p={[AX - w / 2 + 0.3, 0, -2.75 + i * 0.52]} ry={Math.PI / 2} h={i % 2 ? 1.3 : 1.5} />)}
    {[0, 2, 4].map((i) => <ArchiveBoxes key={'ab' + i} p={[AX - w / 2 + 0.3, i % 2 ? 1.3 : 1.5, -2.75 + i * 0.52]} ry={Math.PI / 2} />)}
    {/* back wall left of the window: two more cabinets */}
    {[0, 1].map((i) => <FileCabinet key={'bc' + i} p={[AX - 1.2 + i * 0.52, 0, -d / 2 + 0.3]} ry={0} h={1.3} />)}
    {/* east wall: the cork map and a few clipboards */}
    <CorkMap p={[AX + w / 2 - 0.05, 1.7, -0.7]} rot={[0, -Math.PI / 2, 0]} />
    {[-0.1, 0.2].map((dz, i) => (<group key={i} position={[AX + w / 2 - 0.05, 1.0 + i * 0.15, 1.1 + dz * 3]} rotation={[0, -Math.PI / 2, 0]}>
      <Bx p={[0, 0, 0]} s={[0.26, 0.34, 0.02]} m={cork} /><Bx p={[0, 0, 0.015]} s={[0.22, 0.3, 0.01]} m={clip} shadow={false} /></group>))}
    {/* the desk and everything on it */}
    <Desk p={[DESK.x, 0, DESK.z]} w={DESK.w} d={DESK.d} top={top} />
    <OfficeChair p={[DESK.x - 1.4, 0, DESK.z - 0.9]} ry={0.6} />
    <GreenLamp p={[DESK.x - 0.85, top, DESK.z - 0.1]} cam={cam} />
    <RedPhone p={[DESK.x + 0.75, top, DESK.z - 0.22]} ry={-0.35} />
    <Typewriter p={[DESK.x + 0.2, top, DESK.z - 0.22]} ry={0.1} />
    <DeskCalendar p={[DESK.x - 0.35, top, DESK.z - 0.27]} f={f} ry={0.05} />
    <SecretFolder p={[DESK.x - 0.5, top + 0.003, DESK.z + 0.14]} f={f} ry={0.12} />
    <MemoStamp p={[DESK.x + 0.52, top + 0.003, DESK.z + 0.08]} f={f} ry={-0.08} />
    {showBeetle && <Beetle3D p={[DESK.x + 0.05, top + 0.002, DESK.z - 0.1 + bu * 0.2]} ry={-Math.PI / 2} ph={bu * 2.4} f={f} cam={cam} scale={1.25} />}
    {/* floor micro detail + ceiling lamps */}
    <ArchiveBoxes p={[AX - 1.3, 0, 1.9]} ry={0.4} />
    <ArchiveBoxes p={[AX - 0.5, 0, 2.3]} ry={-0.2} />
    <PaperScatter p={[AX - 0.3, 0.01, 0.9]} n={9} r={1.3} seed={7} />
    <PaperScatter p={[AX + 1.6, 0.01, 1.8]} n={5} r={0.9} seed={13} />
    <Pendant p={[AX - 0.9, 2.55, 0.5]} ceilY={h} cam={cam} />
    <Pendant p={[AX + 1.5, 2.55, -1.2]} ceilY={h} cam={cam} />
    <Bx p={[AX + 2.6, 0.4, 1.9]} s={[0.5, 0.8, 0.5]} m={steel} />
    <LightShaft position={[AX + 1.7, 1.2, -2.2]} rotation={[0.5, 0, -0.1]} scale={[1.7, 3.0, 1]} color="#bcd0ff" opacity={0.1} />
  </group>);
};

// ================================================================== D: HOME
const ZoneHome: React.FC<{f: number; cam: THREE.Vector3}> = ({f, cam}) => {
  const t = f / 30, cat = catAt(t), w = HOME.w, d = HOME.d, h = HOME.h;
  const trim = useToon('#f2ead8'), wood = useToon('#6e4a30', 0.6), lampM = useToon('#d9a85a', 1.4);
  const rugTex = useMemo(() => {
    if (typeof document === 'undefined') return null as unknown as THREE.Texture;
    const c = document.createElement('canvas'); c.width = 256; c.height = 192; const g = c.getContext('2d')!;
    g.fillStyle = '#9a4a3a'; g.fillRect(0, 0, 256, 192); g.strokeStyle = '#e8d0a0'; g.lineWidth = 8; g.strokeRect(14, 14, 228, 164);
    g.strokeStyle = '#3a6a78'; g.lineWidth = 6; g.strokeRect(34, 34, 188, 124);
    for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#e8d0a0' : '#3a6a78'; g.beginPath(); g.moveTo(128, 50 + i * 20); g.lineTo(150, 70 + i * 20); g.lineTo(128, 90 + i * 20); g.lineTo(106, 70 + i * 20); g.fill(); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  }, []);
  const rugM = useMemo(() => lookToon({map: rugTex, color: '#ffffff'}), [rugTex]);
  const t0 = HX - w / 2, t1 = HX + w / 2, wz0 = -0.8, wz1 = 0.8, wy0 = 0.9, wy1 = 2.1, th = 0.18;
  const pb = {surface: 'plaster' as const};
  return (<group>
    <PaintedBox position={[HX, -0.05, 0]} size={[w, 0.1, d]} surface="wood" paintOpts={{base: '#a8794a', seed: 3, scale: 0.7}} />
    <Ceiling x={HX} w={w} d={d} h={h} color="#f0e6d0" grid="#d0c4a8" />
    <PaintedBox position={[HX, h / 2, -d / 2 - th / 2]} size={[w, h, th]} {...pb} paintOpts={{base: '#e3b684', seed: 3, grime: 0.12}} />
    <PaintedBox position={[HX, h / 2, d / 2 + th / 2]} size={[w, h, th]} {...pb} paintOpts={{base: '#e3b684', seed: 4, grime: 0.12}} />
    <PaintedBox position={[t0 - th / 2, h / 2, 0]} size={[th, h, d + 2 * th]} {...pb} paintOpts={{base: '#d9a678', seed: 5, grime: 0.12}} />
    {/* east wall with a real window opening */}
    <PaintedBox position={[t1 + th / 2, h / 2, (-d / 2 + wz0) / 2 - th / 2]} size={[th, h, wz0 + d / 2 + th]} {...pb} paintOpts={{base: '#d9a678', seed: 6, grime: 0.12}} />
    <PaintedBox position={[t1 + th / 2, h / 2, (d / 2 + wz1) / 2 + th / 2]} size={[th, h, d / 2 - wz1 + th]} {...pb} paintOpts={{base: '#d9a678', seed: 7, grime: 0.12}} />
    <PaintedBox position={[t1 + th / 2, wy0 / 2, 0]} size={[th, wy0, wz1 - wz0]} {...pb} paintOpts={{base: '#d9a678', seed: 8, grime: 0.12}} />
    <PaintedBox position={[t1 + th / 2, (wy1 + h) / 2, 0]} size={[th, h - wy1, wz1 - wz0]} {...pb} paintOpts={{base: '#d9a678', seed: 9, grime: 0.12}} />
    {[wy0, wy1].map((y) => <Bx key={y} p={[t1 - 0.03, y, 0]} s={[0.1, 0.08, wz1 - wz0 + 0.1]} m={trim} />)}
    {[wz0, wz1].map((z) => <Bx key={z} p={[t1 - 0.03, (wy0 + wy1) / 2, z]} s={[0.1, wy1 - wy0, 0.08]} m={trim} />)}
    <Bx p={[t1 - 0.03, (wy0 + wy1) / 2, 0]} s={[0.07, wy1 - wy0, 0.05]} m={trim} />
    <SunnySky p={[t1 + 5, 1.6, 0]} ry={-Math.PI / 2} size={[14, 7]} />
    <SkirtingAndTrim x={HX} w={w} d={d} color="#f0e6d0" />
    {/* time passes on "a long, happy life": the month pages flip fast */}
    <WallCalendar p={[HX + 1.45, 1.55, -d / 2 + 0.03]} t={t} t0={37.55} step={0.075} head="#3a7a8c" title="" marks={false}
      labels={['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']} />
    {/* sofa with the sleeping cat, rug, side table + lamp, plant, a picture */}
    <PlushSofa3D position={[HX, 0, -d / 2 + 0.62]} color="#3a5566" pillowColor="#e8b04a" />
    <mesh position={[HX, 0.012, 0.15]} rotation={[-Math.PI / 2, 0, 0]} material={rugM} receiveShadow><planeGeometry args={[2.5, 1.9]} /></mesh>
    <Bx p={[HX - 1.45, 0.3, -d / 2 + 0.5]} s={[0.5, 0.6, 0.5]} m={wood} />
    <Cy p={[HX - 1.45, 0.65, -d / 2 + 0.5]} r0={0.05} h={0.1} m={lampM} />
    <mesh position={[HX - 1.45, 0.85, -d / 2 + 0.5]} material={lampM}><coneGeometry args={[0.2, 0.28, 12, 1, true]} /></mesh>
    <LeafyBush position={[HX - 1.75, 0, 1.55]} radius={0.4} height={1.0} leaves={260} seed={9} f={f} />
    <FramedArt position={[HX, 1.55, -d / 2 + 0.03]} size={[0.9, 0.62]} fallbackColor="#c9a46a" />
    <PaperScatter p={[HX + 0.2, 0.014, 0.5]} n={3} r={0.6} seed={21} />
    {/* sunbeam falling from the window onto the sofa */}
    <LightShaft position={[HX + 0.9, 1.15, -0.55]} rotation={[0.2, 0.5, 0.95]} scale={[1.2, 3.4, 1]} color="#ffe1a0" opacity={0.2} />
    <PracticalLamp position={[HX - 1.45, 1.0, -d / 2 + 0.5]} color="#ffcf88" intensity={2.5} distance={5} glowScale={0.9} cam={cam} />
    {cat && cat.zone === 'home' && <Cat3D c={cat} f={f} cam={cam} />}
  </group>);
};

// ================================================================== B: PARK + EMBASSY
const ZonePark: React.FC<{f: number; cam: THREE.Vector3}> = ({f, cam}) => {
  const t = f / 30, cat = catAt(t), taxi = taxiAt(t);
  const asphalt = useToon('#4b4953'), paint = useToon('#e9d79a'), curb = useToon('#aaa296'), booth = useToon('#d9d2c0'), glass = useMemo(() => lookToon({color: '#7a98b8', transparent: true, opacity: 0.7}, 1.2), []);
  const pole = useToon('#cfc8b8');
  return (<group>
    <TerrainPatch position={[0, -0.04, 0]} size={[320, 320]} hills={0.8} seed={6} flatAt={[0, 4]} flat={40} colors={['#4a5d3a', '#56693f', '#3e4f33']} />
    {/* macro: lawn, path, curb, street, embassy sidewalk */}
    <PaintedPlane size={[90, 36]} surface="grass" paintOpts={{base: '#566f3e', seed: 5, scale: 0.8}} position={[0, 0.005, -18.2]} />
    <TexGround tex="tex_path_leaves.jpg" tile={2.4} size={[90, CURB_Z + 0.2]} position={[0, 0.02, (CURB_Z - 0.2) / 2 + 0.0]} color="#d8d4e0" />
    <Bx p={[0, 0.08, CURB_Z + 0.08]} s={[90, 0.18, 0.2]} m={curb} />
    <Bx p={[0, 0.0, 6.7]} s={[90, 0.06, 6.4]} m={asphalt} />
    {Array.from({length: 30}, (_, i) => <Bx key={i} p={[-43 + i * 3, 0.035, 6.6]} s={[1.4, 0.01, 0.14]} m={paint} shadow={false} />)}
    <PaintedBox position={[0, 0.06, 11.5]} size={[90, 0.12, 3.4]} surface="slabs" paintOpts={{base: '#a8a094', seed: 4, scale: 0.6, grime: 0.2}} />
    <Bx p={[0, 0.08, 9.8]} s={[90, 0.16, 0.2]} m={curb} />
    {/* the embassy: stately stone front, fence with an open gate, guard booth, flag pole */}
    <DetailedBuilding3D position={[6, 0, 19]} rotation={[0, Math.PI, 0]} size={[18, 9, 6]} wallSurface="stone" wallColor="#b9b2a4" roofColor="#5a5f6c" trimColor="#e6e0d0" floors={3} cols={7} litWindows seed={61} />
    {[[-14, '#c9b79a', 1], [-22, '#a9b4a8', 2], [26, '#c4a89a', 3], [34, '#b0b6c8', 4]].map(([x, c, s], i) => (
      <DetailedBuilding3D key={i} position={[x as number, 0, 18.5]} rotation={[0, Math.PI, 0]} size={[7, 8 + (i % 2) * 2, 5.5]} wallSurface="brick" wallColor={c as string} roofColor="#5a4a48" floors={3} cols={3} litWindows seed={70 + (s as number) * 5} />))}
    <IronFence x0={-4} x1={20} z={13.2} gap={[GATE.x - 1.1, GATE.x + 1.1]} />
    <group position={[GATE.x + 2.6, 0, 12.5]}>
      <Bx p={[0, 1.05, 0]} s={[1.3, 2.1, 1.3]} m={booth} />
      <Bx p={[0, 2.18, 0]} s={[1.6, 0.14, 1.6]} m={pole} />
      <Bx p={[-0.2, 1.4, -0.66]} s={[0.7, 0.6, 0.03]} m={glass} />
    </group>
    <Cy p={[FLAG_POLE[0], FLAG_POLE[1] / 2, FLAG_POLE[2]]} r0={0.07} r1={0.05} h={FLAG_POLE[1]} m={pole} />
    <SovietFlag pole={FLAG_POLE} t={t} />
    <TalkWindow p={EMB_WIN} t={t} />
    <PlaquePillar p={PLAQUE} />
    {/* park: bench, bare trees, lamps, bushes, grass, fallen leaves (micro layer for low cameras) */}
    <ParkBench p={[BENCH.x, 0, BENCH.z]} ry={0} />
    {[[-3.8, -2.8, 5.8, 1], [5.2, -3.6, 6.4, 2], [-9.5, -1.8, 5.4, 3], [10.5, -2.4, 6.0, 4], [-15, -4, 6.6, 5], [16.5, -5, 5.9, 6], [0.5, -8.5, 6.8, 7], [-6, -12, 6.2, 8], [8, -13, 6.6, 9]].map(([x, z, h, s], i) => (
      <BareTree key={i} p={[x as number, 0, z as number]} h={h as number} seed={s as number} />))}
    {[-5, 8, -13, 16].map((x) => <StreetLamp key={x} p={[x, 0, CURB_Z - 0.4]} cam={cam} f={f} />)}
    <StreetLamp p={[GATE.x - 3.2, 0, 10.6]} cam={cam} f={f} />
    {[[-6.2, 0.9], [3.3, 1.1], [9.4, 0.8], [-11, 1.0]].map(([x, z], i) => <LeafyBush key={i} position={[x, 0, z]} radius={0.55} height={0.55} leaves={260} seed={i + 21} colors={['#6e5a34', '#8a6a3a', '#58502e', '#7a6a3e']} f={f} />)}
    <GrassField f={f} center={[0, 0.02, -7]} area={[44, 12]} count={2400} bladeHeight={0.2} color="#58703c" seed={31} />
    <LeafScatter area={[-14, 16, -0.2, 3.3]} count={520} seed={3} />
    <LeafScatter area={[-14, 16, -9, -0.4]} count={360} seed={17} y={0.03} />
    <LeafScatter area={[-4, 16, 9.9, 13.1]} count={160} seed={29} y={0.14} />
    <LeafScatter area={[-10, 16, 3.6, 9.6]} count={260} seed={41} y={0.04} />
    <PaperScatter p={[GATE.x, 0.13, 10.8]} n={7} r={2.2} seed={9} />
    {/* cars on the far lane + the driving taxi */}
    <Taxi3D x={-9} z={8.3} f={f} color="#e8b020" />
    <Taxi3D x={15} z={8.3} f={f} color="#6a7a98" />
    {taxi.vis && <Taxi3D x={taxi.x} z={TAXI_Z} f={f} moving color="#f2b81c" />}
    {/* ring of houses + a far dusk skyline so no direction is empty */}
    <HorizonWorldRing3D center={[0, 0, 2]} radius={34} count={14} kind="town" seed={120} />
    <ParallaxBackdrop position={[0, 26, -70]} size={[140, 78.7]} tex={A('view_dc_dusk.jpg')} fallbackColor="#4a4a70" />
    {t >= R.release && <Carrier p={CARRIER} t={t} tOpen={T_DOOR} />}
    {cat && cat.zone === 'park' && <Cat3D c={cat} f={f} cam={cam} />}
  </group>);
};

export const SetBefore: React.FC<P> = ({f, cam, tod}) => {
  const zone: Zone = ZONE_OF[shotAt(f).name] ?? 'lab';
  return (<>
    <SkyDome tod={tod} f={f} cam={cam} />
    {zone === 'lab' && <ZoneLab f={f} cam={cam} />}
    {zone === 'arc' && <ZoneArchive f={f} cam={cam} />}
    {zone === 'home' && <ZoneHome f={f} cam={cam} />}
    {zone === 'park' && <ZonePark f={f} cam={cam} />}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
