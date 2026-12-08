// 02_zlato_do_ponozky set (engine v3): three isolated, fully surrounded 3D places (references/03_WORLD_BUILDER.md).
//   ROOM  x = 0   enclosed stone-and-timber room: 4 walls, beamed ceiling, open window with the night village behind it,
//                 a real fireplace (fire light), the stocking, the empty chest, three beds, table with a candle
//   LANE  x = 60  snowy night lane: 10 timber cottages with snowy roofs, lanterns, smoking chimneys, church at the end, hills
//   TODAY x = -60 modern town street at dusk: townhouse facade with a pair of boots on every windowsill, fairy lights
// Only the zone the camera is in is mounted (cam.x), one camera-locked SkyDome, snowfall travels with the camera.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import './cast';
import {lookToon, LOOK_CHAR_TINT, type Tod} from '../../engine/look/look';
import type {Stage} from './stage';
import {stage, FLIGHTS, flightAt, LX, TX} from './stage';
import {SHOT_REAL as R} from './timeline';
import {preloadAiTextures} from '../../engine/look/aiTexture';
import {canvasTexture} from '../../engine/look/paint';
import {FramedArt, ParallaxBackdrop, LightShaft} from '../../engine/kits/universal/RoomKit';
import {PaintedBox} from '../../engine/kits/universal/PaintedGeo';
import {SkyDome} from '../../engine/kits/universal/WorldFXKit';
import {charPts, viewOf} from '../../engine/camera/camera';
import {TerrainPatch, RockScatter, MesaRing, LeafyBush, PineTree3D} from '../../engine/kits/universal/NatureKit';
import {HorizonWorldRing3D, DetailedBuilding3D, RecessedWindow3D} from '../../engine/kits/universal/PropBank';
import type {SpeedBurst} from '../../engine/render/SpeedLines';
import {A, hash, Glow, TexBox, TexGround, useToon, Fire, Candle, DustPuff, MoonAndStars, SnowFall, Smoke, CoinBurst, GoldSack, type V3} from './fx';
import {ROOM, WIN, HEARTH, TABLE, BEDS, CHEST, COTTAGES, type Cottage, LANTERNS, CHURCH, FACADE, FACADE_WINDOWS, OPPOSITE, TODAY_LAMPS} from './world';

preloadAiTextures(['tex_wall_stone.jpg', 'tex_floor_planks.jpg', 'tex_ceiling_beams.jpg', 'tex_snow_ground.jpg', 'tex_cobble_snow.jpg',
  'view_night_village.jpg', 'view_dusk_town.jpg', 'decal_gold_sack.jpg', 'art_family_portrait.jpg'].map(A));

export const AUDIO: {voice: string | null; bed: string | null; bedVolume?: number; sfx?: {at: number; src: string; vol?: number}[]; bursts?: SpeedBurst[]; fade?: {inS: number; outS: number}} = {
  voice: 'vo/02_zlato_do_ponozky.mp3', bed: null, bedVolume: 0.15,
  sfx: [
    {at: 0.78, src: 'sfx/whoosh_fast.wav', vol: 0.42},    // Mikulas throws on "threw"
    {at: 1.0, src: 'sfx/whoosh_fast.wav', vol: 0.4},      // whip with the bag onto the window ("gold")
    {at: 1.44, src: 'sfx/whoosh_fast.wav', vol: 0.2},     // smash cut into the room (place change)
    {at: 2.17, src: 'sfx/impact_hit.wav', vol: 0.55},     // punch 2: the bag lands in the stocking on "window", coins burst
    {at: 2.19, src: 'sfx/reveal_ding.wav', vol: 0.4},
    {at: 2.4, src: 'sfx/whoosh_deep.wav', vol: 0.4},      // pull back to the window
    {at: 2.72, src: 'sfx/whoosh_fast.wav', vol: 0.22},    // cut to today
    {at: 3.74, src: 'sfx/whoosh_fast.wav', vol: 0.42},    // whip onto the boots
    {at: 4.72, src: 'sfx/whoosh_fast.wav', vol: 0.22},    // cut back to the room
    {at: 7.39, src: 'sfx/ui_pop.wav', vol: 0.36},         // "zero": dust + moths out of the empty purse
    {at: 8.55, src: 'sfx/ui_pop.wav', vol: 0.3},          // "Back then": a suitor with a bouquet steps up to the daughters
    {at: 9.17, src: 'sfx/ui_pop.wav', vol: 0.4},          // "no": the bouquet is dropped, the father shows his empty hands
    {at: 10.06, src: 'sfx/whoosh_fast.wav', vol: 0.3},    // "meant": the suitor turns and walks away
    {at: 10.63, src: 'sfx/impact_hit.wav', vol: 0.45},    // "future": the daughters' heads sink
    {at: 10.87, src: 'sfx/whoosh_fast.wav', vol: 0.22},   // cut out to the lane
    {at: 16.0, src: 'sfx/whoosh_fast.wav', vol: 0.38},    // the throw
    {at: 17.68, src: 'sfx/whoosh_fast.wav', vol: 0.22},   // cut into the room
    {at: 18.5, src: 'sfx/reveal_ding.wav', vol: 0.42},    // lands in the stocking
    {at: 20.65, src: 'sfx/reveal_ding.wav', vol: 0.42},   // first wedding ("Married")
    {at: 21.13, src: 'sfx/whoosh_fast.wav', vol: 0.22},
    {at: 21.86, src: 'sfx/whoosh_fast.wav', vol: 0.36},
    {at: 22.48, src: 'sfx/whoosh_fast.wav', vol: 0.22},
    {at: 22.5, src: 'sfx/reveal_ding.wav', vol: 0.38},   // second bag
    {at: 23.4, src: 'sfx/reveal_ding.wav', vol: 0.42},    // second wedding
    {at: 25.5, src: 'sfx/ui_pop.wav', vol: 0.34},         // "Who IS this?": the shrug lands on "is"
    {at: 25.4, src: 'sfx/clock_tick.wav', vol: 0.3},
    {at: 26.9, src: 'sfx/clock_tick.wav', vol: 0.3},
    {at: 27.7, src: 'sfx/riser.wav', vol: 0.36},          // into the catch
    {at: 28.57, src: 'sfx/whoosh_fast.wav', vol: 0.22},
    {at: 29.05, src: 'sfx/whoosh_fast.wav', vol: 0.38},   // third bag
    {at: 32.4, src: 'sfx/whoosh_fast.wav', vol: 0.42},
    {at: 32.5, src: 'sfx/impact_hit.wav', vol: 0.55},     // grabs the cloak
    {at: 35.34, src: 'sfx/ui_pop.wav', vol: 0.3},         // "tell no one"
    {at: 37.85, src: 'sfx/whoosh_deep.wav', vol: 0.42},   // rise over the village
    {at: 40.4, src: 'sfx/whoosh_fast.wav', vol: 0.22},
    {at: 41.7, src: 'sfx/whoosh_fast.wav', vol: 0.22},
    {at: 42.78, src: 'sfx/whoosh_deep.wav', vol: 0.42},   // dive onto the boots
    {at: 46.2, src: 'sfx/whoosh_fast.wav', vol: 0.4},     // whip to Nicholas
    {at: 48.0, src: 'sfx/reveal_ding.wav', vol: 0.5},     // the coin lands in the boot
    {at: 48.3, src: 'sfx/whoosh_deep.wav', vol: 0.3},     // the slow rise over the glowing street
  ],
  bursts: [{a: 2.17, b: 2.5, cx: 0.5, cy: 0.5}, {a: 32.48, b: 32.8, cx: 0.5, cy: 0.45}],
  fade: {inS: 0, outS: 0.7},    // fade to black over the last 0.7 s of the picture (the tail after the voice)
};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

const STONE: [number, number] = [2.4, 4.27], PLANK: [number, number] = [2.6, 4.62], BEAM: [number, number] = [2.2, 3.9];
const stoneTex = 'tex_wall_stone.jpg';
const filledAt = (t: number) => (t >= 2.17 && t < R.hook2) || t >= 18.5;
const SNOW = ['#e6ecf6', '#d2dbec', '#f1f4fa', '#bfcbe0'];

// ================================================================== ZONE ROOM (x = 0)
const Stocking: React.FC<{t: number}> = ({t}) => {
  const stripes = useMemo(() => canvasTexture(128, 128, (c) => {
    c.fillStyle = '#9e2f28'; c.fillRect(0, 0, 128, 128);
    c.fillStyle = '#e2d3b4'; for (let i = 0; i < 3; i++) c.fillRect(0, 22 + i * 40, 128, 8);
    c.strokeStyle = 'rgba(80,50,40,0.25)'; c.lineWidth = 1; for (let x = 0; x < 128; x += 6) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 3, 128); c.stroke(); }
  }), []);
  const knit = useMemo(() => lookToon({map: stripes, color: '#ffffff'}), [stripes]);
  const cuff = useToon('#f2eadb'), nail = useToon('#2a2422'), gold = useToon('#e3a92a', 1.2);
  const full = filledAt(t), land = t >= 18.5 ? 18.5 : 2.17, pop = full ? 1 + 0.25 * Math.exp(-(t - land) * 5) * Math.cos((t - land) * 18) : 1;
  const bulge = full ? 1.28 * pop : 1;
  return (<group position={[-2.47, 1.3, -0.5]}>
    <mesh material={nail} position={[-0.06, 0.02, 0]}><cylinderGeometry args={[0.012, 0.012, 0.1, 6]} /></mesh>
    <mesh material={cuff} position={[0, -0.05, 0]} castShadow><cylinderGeometry args={[0.088 * Math.min(bulge, 1.15), 0.085 * Math.min(bulge, 1.15), 0.1, 16]} /></mesh>
    <mesh material={knit} position={[0, -0.27, 0]} scale={[bulge, 1, bulge]} castShadow><cylinderGeometry args={[0.072, 0.07, 0.36, 16]} /></mesh>
    <mesh material={knit} position={[0.06, -0.47, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, bulge, bulge]} castShadow><capsuleGeometry args={[0.07, 0.12, 6, 12]} /></mesh>
    {full && [0, 1, 2, 3].map((i) => <mesh key={i} material={gold} position={[(i - 1.5) * 0.03, 0.02 + (i % 2) * 0.02, (i % 2 - 0.5) * 0.04]} rotation={[0.6 + i, i, 0.4]}><cylinderGeometry args={[0.03, 0.03, 0.008, 14]} /></mesh>)}
  </group>);
};

const Bed: React.FC<{z: number; seed: number}> = ({z, seed}) => {
  const frame = useToon('#5e3e28'), sheet = useToon('#d8ccb2'), pillow = useToon('#ece2cc');
  const quiltTex = useMemo(() => canvasTexture(256, 256, (c) => {
    const pal = ['#8a5a4a', '#5f7a8a', '#b0884a', '#6f8a5a', '#9a6a7a', '#c8b48a', '#4f5f7a'];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { c.fillStyle = pal[Math.floor(hash(i * 7 + j * 13 + seed) * pal.length)]; c.fillRect(i * 43, j * 43, 43, 43); }
    c.strokeStyle = 'rgba(40,28,24,0.55)'; c.lineWidth = 3; c.setLineDash([7, 5]);
    for (let i = 0; i <= 6; i++) { c.beginPath(); c.moveTo(i * 43, 0); c.lineTo(i * 43, 256); c.stroke(); c.beginPath(); c.moveTo(0, i * 43); c.lineTo(256, i * 43); c.stroke(); }
  }), [seed]);
  const quilt = useMemo(() => lookToon({map: quiltTex, color: '#ffffff'}), [quiltTex]);
  const x0 = 1.75, x1 = 3.48, xm = (x0 + x1) / 2;
  return (<group>
    {[[x0 + 0.05, z - 0.45], [x0 + 0.05, z + 0.45], [x1 - 0.05, z - 0.45], [x1 - 0.05, z + 0.45]].map(([x, zz], i) => (
      <mesh key={i} material={frame} position={[x, i > 1 ? 0.48 : 0.3, zz]} castShadow><boxGeometry args={[0.08, i > 1 ? 0.96 : 0.6, 0.08]} /></mesh>))}
    <mesh material={frame} position={[xm, 0.26, z - 0.46]} castShadow><boxGeometry args={[x1 - x0, 0.12, 0.05]} /></mesh>
    <mesh material={frame} position={[xm, 0.26, z + 0.46]} castShadow><boxGeometry args={[x1 - x0, 0.12, 0.05]} /></mesh>
    <mesh material={frame} position={[x1 - 0.04, 0.72, z]} castShadow><boxGeometry args={[0.05, 0.42, 0.9]} /></mesh>
    <mesh material={sheet} position={[xm, 0.38, z]} castShadow receiveShadow><boxGeometry args={[x1 - x0 - 0.1, 0.16, 0.86]} /></mesh>
    <mesh material={quilt} position={[xm - 0.18, 0.49, z]} rotation={[0, 0, 0.02]} castShadow receiveShadow><boxGeometry args={[x1 - x0 - 0.42, 0.07, 0.96]} /></mesh>
    <mesh material={pillow} position={[x1 - 0.3, 0.52, z]} rotation={[0, 0, -0.12]} castShadow><boxGeometry args={[0.32, 0.1, 0.62]} /></mesh>
  </group>);
};

/** the empty chest of the poor man's room (open lid, hollow inside, a cobweb) */
const Chest: React.FC<{f: number}> = ({f}) => {
  const band = useToon('#2c2828', 0.7), inside = useToon('#2a1c14');
  const web = useMemo(() => {
    const tex = canvasTexture(256, 256, (c) => {
      c.clearRect(0, 0, 256, 256); c.strokeStyle = 'rgba(235,235,245,0.85)'; c.lineWidth = 1.6;
      for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 250, Math.sin(a) * 250); c.stroke(); }
      for (let r = 30; r < 250; r += 30) { c.beginPath(); for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2, rr = r * (0.9 + 0.1 * Math.sin(i * 2 + r)); i ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.stroke(); }
    });
    return new THREE.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.75});
  }, []);
  const {x0, x1, z0, z1, h} = CHEST, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  return (<group>
    {/* hollow box: bottom + 4 walls, so the camera sees that it is EMPTY */}
    <mesh material={inside} position={[cx, 0.05, cz]} receiveShadow><boxGeometry args={[w - 0.08, 0.04, d - 0.08]} /></mesh>
    {[[cx, z0 + 0.03, w, 0.06], [cx, z1 - 0.03, w, 0.06]].map(([x, z, a, b], i) => <PaintedBox key={'cw' + i} position={[x, (h - 0.08) / 2, z]} size={[a, h - 0.08, b]} surface="wood" paintOpts={{base: '#6a4630', seed: 12, scale: 0.5, grime: 0.2}} />)}
    {[[x0 + 0.03, cz, 0.06, d - 0.12], [x1 - 0.03, cz, 0.06, d - 0.12]].map(([x, z, a, b], i) => <PaintedBox key={'cs' + i} position={[x, (h - 0.08) / 2, z]} size={[a, h - 0.08, b]} surface="wood" paintOpts={{base: '#6a4630', seed: 12, scale: 0.5, grime: 0.2}} />)}
    {[-0.32, 0.32].map((dx, i) => <mesh key={i} material={band} position={[cx + dx, (h - 0.08) / 2, cz]}><boxGeometry args={[0.05, h - 0.06, d + 0.02]} /></mesh>)}
    <group position={[cx, h - 0.08, z0]} rotation={[f / 30 >= R.then ? 0 : -1.95, 0, 0]}>   {/* open until 8.14, shut afterwards: a standing lid would block the suitor scene */}
      <PaintedBox position={[0, 0.04, d / 2]} size={[w + 0.02, 0.08, d]} surface="wood" paintOpts={{base: '#6a4630', seed: 13, scale: 0.5}} />
      {[-0.32, 0.32].map((dx, i) => <mesh key={i} material={band} position={[dx, 0.04, d / 2]}><boxGeometry args={[0.05, 0.09, d + 0.02]} /></mesh>)}
    </group>
    <mesh material={web} position={[x1 - 0.2, h - 0.22, z1 - 0.2]} rotation={[0, Math.PI * 0.75, 0]}><planeGeometry args={[0.36, 0.36]} /></mesh>
  </group>);
};

/** "Back then, no wedding money meant no future": a suitor (groom1) stands with a bouquet in front of the daughters; on "no" (9.17) he DROPS it.
 *  The bouquet hangs on the rig's right hand until the drop, then falls to the floor (gravity, tumble) and lies there. */
const DROP_T = 9.17;
const GroomBouquet: React.FC<{st: Stage; f: number; cam: THREE.Vector3}> = ({st, f, cam}) => {
  const fl = [useToon('#f4b6c2'), useToon('#fff4e8'), useToon('#f2c14e')], stem = useToon('#5f8a4a');
  const t = f / 30, g = st.people.find((p) => p.who === 'groom1');
  if (t < R.then - 0.02 || t >= R.nicholas || !g) return null;
  let pos: THREE.Vector3, tilt = 0;
  if (t < DROP_T) pos = charPts(g, f, cam, null).handR.clone();
  else {
    const f0 = DROP_T * 30, g0 = stage(f0).people.find((p) => p.who === 'groom1')!, h0 = charPts(g0, f0, cam, null).handR, dt = t - DROP_T, fall = 0.5 * 9.8 * dt * dt;
    const y = Math.max(0.03, h0.y - fall), landed = h0.y - fall <= 0.03;
    pos = new THREE.Vector3(h0.x + 0.12 * Math.min(dt, 0.35), y, h0.z + 0.05 * Math.min(dt, 0.35)); tilt = landed ? 1.35 : Math.min(1.35, dt * 5);
  }
  return (<group position={pos} rotation={[tilt * 0.6, 0, tilt]} scale={1.7}>
    {Array.from({length: 7}, (_, k) => <mesh key={k} material={fl[k % 3]} position={[Math.cos(k * 0.9) * 0.035, 0.045 + (k % 2) * 0.02, Math.sin(k * 0.9) * 0.035]}><sphereGeometry args={[0.026, 10, 8]} /></mesh>)}
    <mesh material={stem} position={[0, -0.02, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.03, 0.1, 8]} /></mesh>
  </group>);
};

/** "zero money": a cloth purse lying open on the floor by the chest; on "zero" a puff of dust and two moths flutter out of it */
const PURSE: V3 = [0, 0, 0], ZERO_T = 7.39;   // local frame: the purse group sits on the table, its mouth turned to the room (+x)
const Purse: React.FC<{f: number; cam: THREE.Vector3}> = ({f, cam}) => {
  const cloth = useToon('#7a5636'), dark = useToon('#1e1410'), cord = useToon('#c9a26a'), moth = useToon('#d9d1c2');
  const t = f / 30, mouth: V3 = [PURSE[0], 0.09, PURSE[2] + 0.19];
  return (<group position={[-1.72, TABLE.h, 1.0]} rotation={[0, Math.PI / 2, 0]}>
    <mesh material={cloth} position={[PURSE[0], 0.085, PURSE[2]]} scale={[1.25, 0.7, 1.05]} castShadow receiveShadow><sphereGeometry args={[0.12, 20, 14]} /></mesh>
    <mesh material={cloth} position={[PURSE[0], 0.09, PURSE[2] + 0.14]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.055, 0.045, 0.1, 16, 1, true]} /></mesh>
    <mesh material={dark} position={mouth} rotation={[0, 0, 0]}><circleGeometry args={[0.052, 16]} /></mesh>
    <mesh material={cord} position={[PURSE[0], 0.09, PURSE[2] + 0.11]} rotation={[0, 0, 0]}><torusGeometry args={[0.05, 0.007, 6, 20]} /></mesh>
    <mesh material={cord} position={[PURSE[0] + 0.08, 0.02, PURSE[2] + 0.2]} rotation={[0, 0.6, Math.PI / 2]}><cylinderGeometry args={[0.005, 0.005, 0.16, 5]} /></mesh>
    {[0, 1, 2].map((k) => { const u = t - ZERO_T + 0.05 - k * 0.22; if (u < 0 || u > 3.2) return null;
      const q: V3 = [mouth[0] + Math.sin(u * 3 + k * 2) * 0.2 * Math.min(1, u * 2), mouth[1] + 0.03 + u * 0.42, mouth[2] + 0.04 + Math.cos(u * 2.4 + k) * 0.14 * Math.min(1, u * 2) + u * 0.1], fl = Math.sin(t * 42 + k * 3) * 0.9;
      return (<group key={k} position={q} rotation={[0, u * 1.7 + k, 0]}>
        <mesh material={moth}><capsuleGeometry args={[0.01, 0.034, 4, 8]} /></mesh>
        <mesh material={moth} position={[0.03, 0, 0]} rotation={[0, 0, fl]}><boxGeometry args={[0.055, 0.003, 0.042]} /></mesh>
        <mesh material={moth} position={[-0.03, 0, 0]} rotation={[0, 0, -fl]}><boxGeometry args={[0.055, 0.003, 0.042]} /></mesh>
      </group>); })}
    {/* no coins: one lonely button rolls out of the purse */}
    {t >= ZERO_T && <mesh material={cord} position={[mouth[0] + Math.min(0.18, (t - ZERO_T) * 0.3), 0.012, mouth[2] + Math.min(0.12, (t - ZERO_T) * 0.2)]} rotation={[Math.PI / 2, 0, (t - ZERO_T) * 6]}><cylinderGeometry args={[0.014, 0.014, 0.006, 12]} /></mesh>}
    <DustPuff o={[mouth[0], mouth[1], mouth[2]]} t0={ZERO_T} f={f} cam={cam} n={8} reach={0.18} size={0.1} life={1.1} />
  </group>);
};

/** the weddings: a veil and a flower crown on the bride's head, a bouquet in her hand (placed on the rig's own head / hand points),
 *  petals raining down over the couple */
const WeddingDress: React.FC<{st: Stage; f: number; cam: THREE.Vector3}> = ({st, f, cam}) => {
  // veil shape: rounded top behind the crown, widening to soft scalloped ends at the shoulders (a plain plane read as a white card)
  const veil = useMemo(() => {
    const tex = canvasTexture(128, 256, (c) => {
      c.clearRect(0, 0, 128, 256);
      const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0.45)');
      c.fillStyle = g; c.beginPath(); c.moveTo(64, 6); c.bezierCurveTo(104, 6, 112, 60, 116, 120); c.lineTo(124, 236);
      for (let k = 0; k < 5; k++) c.quadraticCurveTo(118 - k * 24, 256, 112 - k * 24 - 12, 238);
      c.lineTo(12, 120); c.bezierCurveTo(16, 60, 24, 6, 64, 6); c.fill();
      c.strokeStyle = 'rgba(200,190,200,0.6)'; c.lineWidth = 1.5; for (let x = 34; x < 100; x += 16) { c.beginPath(); c.moveTo(64, 20); c.lineTo(x, 236); c.stroke(); }
    });
    return lookToon({map: tex, color: '#ffffff', transparent: true, alphaTest: 0.05, depthWrite: false, side: THREE.DoubleSide});
  }, []);
  const fl = [useToon('#f4b6c2'), useToon('#fff4e8'), useToon('#f2c14e')], stem = useToon('#5f8a4a');
  const petalMats = useMemo(() => ['#f6c6d0', '#fff2ea', '#f4a8b8'].map((c) => lookToon({color: c, side: THREE.DoubleSide})), []);
  const t = f / 30, inWed = (t >= R.wedding && t < R.second) || (t >= R.wedding2 && t < R.watch), t0 = t < R.second ? R.wedding : R.wedding2;
  if (!inWed) return null;
  return (<group>
    {st.people.filter((p) => p.who.startsWith('bride')).map((p, i) => {
      const q = charPts(p, f, cam, null), yaw = Math.atan2(cam.x - p.p[0], cam.z - p.p[2]);
      const away = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      const vc = q.top.clone().add(new THREE.Vector3(0, -0.3, 0)).addScaledVector(away, 0.06);
      return (<group key={i}>
        <mesh material={veil} position={vc} rotation={[0, yaw, 0]} renderOrder={-2}><planeGeometry args={[q.rx * 2.9, 0.7]} /></mesh>
        {[-2, -1, 0, 1, 2].map((k) => <mesh key={k} material={fl[(k + 5) % 3]} position={q.top.clone().addScaledVector(right, k * q.rx * 0.38).add(new THREE.Vector3(0, -0.015 - Math.abs(k) * 0.012, 0)).addScaledVector(away, -0.02)}><sphereGeometry args={[0.022, 10, 8]} /></mesh>)}
        <group position={q.handR}>
          {Array.from({length: 7}, (_, k) => <mesh key={k} material={fl[k % 3]} position={[Math.cos(k * 0.9) * 0.035, 0.045 + (k % 2) * 0.02, Math.sin(k * 0.9) * 0.035]}><sphereGeometry args={[0.026, 10, 8]} /></mesh>)}
          <mesh material={stem} position={[0, -0.02, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.03, 0.1, 8]} /></mesh>
        </group>
      </group>);
    })}
    {Array.from({length: 90}, (_, i) => { const u = ((t - t0) * (0.35 + hash(i) * 0.25) + hash(i + 40)) % 1;
      const x = 0.1 + hash(i + 3) * 2.0 + Math.sin(t * 1.5 + i) * 0.12, z = -1.8 + hash(i + 7) * 2.6, y = 3.3 - u * 3.3;
      return <mesh key={'pt' + i} material={petalMats[i % 3]} position={[x, Math.max(0.01, y), z]} rotation={[t * 3 + i, t * 2 + i * 0.7, i]}><planeGeometry args={[0.035, 0.024]} /></mesh>; })}
  </group>);
};

const ZoneRoom: React.FC<{f: number; cam: THREE.Vector3; st: Stage}> = ({f, cam, st}) => {
  const t = f / 30, Rm = ROOM, T2 = Rm.t;
  const beam = useToon('#3e2a1e'), wood = useToon('#6a4a32'), frameW = useToon('#4a3424'), soot = useToon('#1c1412');
  const clay = useToon('#a8643e'), clay2 = useToon('#7a8a8a'), herb = useToon('#6e7a3e'), straw = useToon('#c09a52'), bread = useToon('#b07a3e');
  const glass = useMemo(() => new THREE.MeshBasicMaterial({color: '#9fb4e0', transparent: true, opacity: 0.18, depthWrite: false}), []);
  const rugTex = useMemo(() => canvasTexture(256, 160, (c) => {
    c.fillStyle = '#7a3e32'; c.fillRect(0, 0, 256, 160); c.fillStyle = '#c8a46a';
    for (let y = 18; y < 160; y += 24) c.fillRect(0, y, 256, 6);
    c.strokeStyle = '#3a2420'; c.lineWidth = 6; c.strokeRect(6, 6, 244, 148);
  }), []);
  const rug = useMemo(() => lookToon({map: rugTex, color: '#ffffff'}), [rugTex]);
  const wy = (WIN.y0 + WIN.y1) / 2, wx = (WIN.x0 + WIN.x1) / 2, ww = WIN.x1 - WIN.x0, wh = WIN.y1 - WIN.y0, bz = Rm.z0 - T2 / 2;
  const leaf = (hinge: number, side: 1 | -1) => (
    <group position={[hinge, wy, Rm.z0 + 0.02]} rotation={[0, side * -1.15, 0]}>
      {[[ww / 4, wh / 2 - 0.03, ww / 2, 0.06], [ww / 4, -wh / 2 + 0.03, ww / 2, 0.06], [0.03, 0, 0.06, wh], [ww / 2 - 0.03, 0, 0.06, wh], [ww / 4, 0, ww / 2, 0.04], [ww / 4, 0, 0.04, wh]].map(([x, y, a, b], i) => (
        <mesh key={i} material={frameW} position={[side * x, y, 0]} castShadow><boxGeometry args={[a, b, 0.05]} /></mesh>))}
      <mesh material={glass} position={[side * ww / 4, 0, 0]}><planeGeometry args={[ww / 2 - 0.08, wh - 0.08]} /></mesh>
    </group>);
  const fl = FLIGHTS.filter((q) => Math.abs(q.a[0]) < 20).map((q) => flightAt(q, t)).find((p) => p);
  return (<group>
    {/* soft room fill (warm floor bounce, cool ceiling): v1 MP4 measured the room shots at brightness 0.33-0.42 */}
    <hemisphereLight args={['#b6bede', '#c49a74', 0.75]} />
    {/* floor, ceiling + beams */}
    <TexBox tex="tex_floor_planks.jpg" tile={PLANK} size={[Rm.x1 - Rm.x0, 0.1, Rm.z1 - Rm.z0]} position={[0, -0.05, 0]} seed={2} />
    <TexBox tex="tex_ceiling_beams.jpg" tile={BEAM} size={[Rm.x1 - Rm.x0 + 2 * T2, 0.16, Rm.z1 - Rm.z0 + 2 * T2]} position={[0, Rm.h + 0.08, 0]} seed={3} cast={false} />
    {[-2.0, 0, 2.0].map((z, i) => <mesh key={'b' + i} material={beam} position={[0, Rm.h - 0.13, z]} castShadow><boxGeometry args={[Rm.x1 - Rm.x0, 0.26, 0.24]} /></mesh>)}
    <mesh material={beam} position={[Rm.x0 + 0.12, Rm.h / 2, Rm.z1 - 0.12]}><boxGeometry args={[0.22, Rm.h, 0.22]} /></mesh>
    <mesh material={beam} position={[Rm.x1 - 0.12, Rm.h / 2, Rm.z0 + 0.12]}><boxGeometry args={[0.22, Rm.h, 0.22]} /></mesh>
    {/* walls: back wall around the real window opening */}
    <TexBox tex={stoneTex} tile={STONE} size={[WIN.x0 - (Rm.x0 - T2), Rm.h, T2]} position={[(Rm.x0 - T2 + WIN.x0) / 2, Rm.h / 2, bz]} seed={4} />
    <TexBox tex={stoneTex} tile={STONE} size={[Rm.x1 + T2 - WIN.x1, Rm.h, T2]} position={[(Rm.x1 + T2 + WIN.x1) / 2, Rm.h / 2, bz]} seed={5} />
    <TexBox tex={stoneTex} tile={STONE} size={[ww, WIN.y0, T2]} position={[wx, WIN.y0 / 2, bz]} seed={6} />
    <TexBox tex={stoneTex} tile={STONE} size={[ww, Rm.h - WIN.y1, T2]} position={[wx, (Rm.h + WIN.y1) / 2, bz]} seed={7} />
    <TexBox tex={stoneTex} tile={STONE} size={[T2, Rm.h, Rm.z1 - Rm.z0 + 2 * T2]} position={[Rm.x0 - T2 / 2, Rm.h / 2, 0]} seed={8} />
    <TexBox tex={stoneTex} tile={STONE} size={[T2, Rm.h, Rm.z1 - Rm.z0 + 2 * T2]} position={[Rm.x1 + T2 / 2, Rm.h / 2, 0]} seed={9} />
    <TexBox tex={stoneTex} tile={STONE} size={[Rm.x1 - Rm.x0, Rm.h, T2]} position={[0, Rm.h / 2, Rm.z1 + T2 / 2]} seed={10} />
    {/* window: frame, inner sill, open casements, the village behind it, moonlight */}
    {[[wx, WIN.y1 + 0.04, ww + 0.16, 0.08], [wx, WIN.y0 - 0.04, ww + 0.16, 0.08], [WIN.x0 - 0.04, wy, 0.08, wh], [WIN.x1 + 0.04, wy, 0.08, wh]].map(([x, y, a, b], i) => (
      <mesh key={'wf' + i} material={frameW} position={[x, y, bz + 0.03]} castShadow><boxGeometry args={[a, b, T2 + 0.06]} /></mesh>))}
    <mesh material={wood} position={[wx, WIN.y0 - 0.02, Rm.z0 + 0.08]} castShadow><boxGeometry args={[ww + 0.3, 0.05, 0.2]} /></mesh>
    {leaf(WIN.x0, 1)}{leaf(WIN.x1, -1)}
    <TexGround tex="tex_snow_ground.jpg" tile={3} size={[24, 10]} position={[wx, 0.0, Rm.z0 - 5.4]} />
    <ParallaxBackdrop position={[wx, 2.4, -11]} size={[17, 9.6]} tex={A('view_night_village.jpg')} />
    <Glow p={[wx, wy, Rm.z0 - 0.4]} cam={cam} color="#8ea6ff" size={2.2} opacity={0.28} />
    <LightShaft position={[wx + 0.1, 1.15, Rm.z0 + 0.9]} rotation={[0.75, 0, 0.05]} scale={[1.3, 2.4, 1]} color="#a8bcff" opacity={0.1} />
    {/* fireplace (x0..x1 = wall..front face), firebox opening boxZ0..boxZ1 */}
    <PaintedBox position={[(HEARTH.x0 + HEARTH.x1) / 2, Rm.h / 2, (HEARTH.z0 + HEARTH.boxZ0) / 2]} size={[HEARTH.x1 - HEARTH.x0, Rm.h, HEARTH.boxZ0 - HEARTH.z0]} surface="stone" paintOpts={{base: '#a39684', seed: 21, scale: 0.6, grime: 0.3}} />
    <PaintedBox position={[(HEARTH.x0 + HEARTH.x1) / 2, Rm.h / 2, (HEARTH.boxZ1 + HEARTH.z1) / 2]} size={[HEARTH.x1 - HEARTH.x0, Rm.h, HEARTH.z1 - HEARTH.boxZ1]} surface="stone" paintOpts={{base: '#a39684', seed: 22, scale: 0.6, grime: 0.3}} />
    <PaintedBox position={[(HEARTH.x0 + HEARTH.x1) / 2, (Rm.h + HEARTH.boxH) / 2, (HEARTH.boxZ0 + HEARTH.boxZ1) / 2]} size={[HEARTH.x1 - HEARTH.x0, Rm.h - HEARTH.boxH, HEARTH.boxZ1 - HEARTH.boxZ0]} surface="stone" paintOpts={{base: '#9c8f7e', seed: 23, scale: 0.6, grime: 0.15}} />
    <mesh material={soot} position={[HEARTH.x0 + 0.12, HEARTH.boxH / 2, (HEARTH.boxZ0 + HEARTH.boxZ1) / 2]}><boxGeometry args={[0.24, HEARTH.boxH, HEARTH.boxZ1 - HEARTH.boxZ0]} /></mesh>
    <mesh material={soot} position={[(HEARTH.x0 + HEARTH.x1) / 2 + 0.1, 0.02, (HEARTH.boxZ0 + HEARTH.boxZ1) / 2]}><boxGeometry args={[0.55, 0.04, HEARTH.boxZ1 - HEARTH.boxZ0]} /></mesh>
    <PaintedBox position={[HEARTH.x1 + 0.22, 0.03, (HEARTH.z0 + HEARTH.z1) / 2]} size={[0.44, 0.06, HEARTH.z1 - HEARTH.z0 + 0.3]} surface="stone" paintOpts={{base: '#8e8478', seed: 24, scale: 0.5}} />
    <PaintedBox position={[HEARTH.x1 + 0.08, HEARTH.mantelY, (HEARTH.z0 + HEARTH.z1) / 2]} size={[0.5, 0.12, HEARTH.z1 - HEARTH.z0 + 0.36]} surface="wood" paintOpts={{base: '#5a3a26', seed: 25, scale: 0.6}} />
    {[[-1.35, clay], [-1.18, clay2], [0.35, clay]].map(([z, m], i) => <mesh key={'j' + i} material={m as THREE.Material} position={[HEARTH.x1 + 0.12, HEARTH.mantelY + 0.14, z as number]} castShadow><cylinderGeometry args={[0.05 + i * 0.01, 0.07, 0.18 + i * 0.04, 12]} /></mesh>)}
    <Fire p={[HEARTH.x0 + 0.42, 0.04, (HEARTH.boxZ0 + HEARTH.boxZ1) / 2]} f={f} cam={cam} />
    <Glow p={[HEARTH.x0 + 0.5, 0.4, (HEARTH.boxZ0 + HEARTH.boxZ1) / 2]} cam={cam} color="#ff9a4a" size={1.1} opacity={0.24} />
    <Stocking t={t} />
    {(t < R.hook2) && <CoinBurst o={[-2.42, 1.42, -0.5]} t0={2.17} f={f} floor={0.012} seed={1} />}
    {t >= 18.5 && <CoinBurst o={[-2.42, 1.42, -0.5]} t0={18.5} f={f} floor={0.012} seed={2} n={16} />}
    {fl && <GoldSack p={fl} cam={cam} f={f} size={0.46} />}
    {/* table, candle, stools, bread */}
    <PaintedBox position={[(TABLE.x0 + TABLE.x1) / 2, TABLE.h - 0.035, (TABLE.z0 + TABLE.z1) / 2]} size={[TABLE.x1 - TABLE.x0, 0.07, TABLE.z1 - TABLE.z0]} surface="wood" paintOpts={{base: '#7a5638', seed: 31, scale: 0.6}} />
    {[[TABLE.x0 + 0.08, TABLE.z0 + 0.08], [TABLE.x1 - 0.08, TABLE.z0 + 0.08], [TABLE.x0 + 0.08, TABLE.z1 - 0.08], [TABLE.x1 - 0.08, TABLE.z1 - 0.08]].map(([x, z], i) => (
      <mesh key={'tl' + i} material={wood} position={[x, (TABLE.h - 0.07) / 2, z]} castShadow><boxGeometry args={[0.07, TABLE.h - 0.07, 0.07]} /></mesh>))}
    <Candle p={[-1.1, TABLE.h, 1.4]} f={f} cam={cam} />
    <mesh material={clay} position={[-1.5, TABLE.h + 0.04, 1.42]} castShadow><cylinderGeometry args={[0.12, 0.08, 0.08, 14]} /></mesh>
    <mesh material={bread} position={[-1.05, TABLE.h + 0.05, 1.0]} scale={[1.3, 0.7, 1]} castShadow><sphereGeometry args={[0.08, 12, 8]} /></mesh>
    <mesh material={clay2} position={[-1.85, TABLE.h + 0.12, 1.38]} castShadow><cylinderGeometry args={[0.06, 0.08, 0.24, 12]} /></mesh>
    {[[-2.35, 1.2], [2.65, 2.35]].map(([x, z], i) => (<group key={'st' + i} position={[x, 0, z]}>
      <mesh material={wood} position={[0, 0.44, 0]} castShadow><cylinderGeometry args={[0.2, 0.2, 0.06, 14]} /></mesh>
      {[0, 2.1, 4.2].map((a, j) => <mesh key={j} material={wood} position={[Math.cos(a) * 0.12, 0.21, Math.sin(a) * 0.12]} rotation={[Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15]} castShadow><cylinderGeometry args={[0.025, 0.03, 0.44, 6]} /></mesh>)}
    </group>))}
    {/* beds, quilts, the empty chest, the family portrait */}
    {BEDS.map((b, i) => <Bed key={i} z={(b.z0 + b.z1) / 2} seed={i * 5 + 1} />)}
    <Chest f={f} />
    <GroomBouquet st={st} f={f} cam={cam} />
    {f / 30 < R.nicholas && <Purse f={f} cam={cam} />}
    <WeddingDress st={st} f={f} cam={cam} />
    <FramedArt position={[Rm.x1 - 0.03, 1.95, -1.45]} rotation={[0, -Math.PI / 2, 0]} size={[0.42, 0.75]} artTex={A('art_family_portrait.jpg')} frameColor="#4a3222" />
    {/* shelf with pots, herbs hanging from the beam, a rug, broom, basket */}
    <mesh material={wood} position={[-1.6, 1.95, Rm.z0 + 0.14]} castShadow><boxGeometry args={[1.6, 0.05, 0.26]} /></mesh>
    {[-2.2, -1.85, -1.45, -1.05].map((x, i) => <mesh key={'p' + i} material={i % 2 ? clay2 : clay} position={[x, 2.06 + i * 0.01, Rm.z0 + 0.14]} castShadow><cylinderGeometry args={[0.06 + hash(i) * 0.03, 0.07, 0.16 + hash(i + 4) * 0.1, 12]} /></mesh>)}
    {[-1.4, -0.9, -0.4, 2.2, 2.7].map((x, i) => (<group key={'h' + i} position={[x, Rm.h - 0.32, -2.0]}>
      <mesh material={straw} position={[0, -0.04, 0]}><cylinderGeometry args={[0.012, 0.012, 0.1, 5]} /></mesh>
      <mesh material={herb} position={[0, -0.22, 0]} rotation={[Math.PI, 0, 0]} castShadow><coneGeometry args={[0.08, 0.32, 7]} /></mesh>
    </group>))}
    <mesh material={rug} position={[0.15, 0.006, -0.55]} rotation={[-Math.PI / 2, 0, 0.04]} receiveShadow><planeGeometry args={[2.0, 1.3]} /></mesh>
    <group position={[-2.55, 0, 1.95]} rotation={[0, 0, 0.22]}>
      <mesh material={wood} position={[0, 0.75, 0]} castShadow><cylinderGeometry args={[0.018, 0.018, 1.3, 6]} /></mesh>
      <mesh material={straw} position={[0, 0.12, 0]} castShadow><coneGeometry args={[0.13, 0.3, 9]} /></mesh>
    </group>
    <mesh material={straw} position={[-3.0, 0.16, 1.4]} castShadow><cylinderGeometry args={[0.22, 0.17, 0.32, 14]} /></mesh>
  </group>);
};

// ================================================================== ZONE LANE (x = 60)
const Win: React.FC<{x: number; lit: boolean; open?: boolean}> = ({x, lit, open}) => {
  const frame = useToon('#3a2a20'), shut = useToon('#3d5a6a'), snow = useToon('#e6ecf6');
  const glass = useMemo(() => (lit ? new THREE.MeshBasicMaterial({color: open ? '#ffbf6e' : '#f0a85a'}) : lookToon({color: '#2e3a5a'}, 0.8)), [lit, open]);
  const w = 0.9, h = 1.0, y = 1.5;
  return (<group position={[x, y, 0]}>
    <mesh material={glass} position={[0, 0, 0.004]}><planeGeometry args={[w, h]} /></mesh>
    {[[0, h / 2 + 0.04, w + 0.16, 0.08], [0, -h / 2 - 0.04, w + 0.16, 0.08], [-w / 2 - 0.04, 0, 0.08, h], [w / 2 + 0.04, 0, 0.08, h]].map(([a, b, c, d], i) => (
      <mesh key={i} material={frame} position={[a, b, 0.04]} castShadow><boxGeometry args={[c, d, 0.1]} /></mesh>))}
    {!open && <><mesh material={frame} position={[0, 0, 0.02]}><boxGeometry args={[0.05, h, 0.03]} /></mesh><mesh material={frame} position={[0, 0.08, 0.02]}><boxGeometry args={[w, 0.05, 0.03]} /></mesh></>}
    {open && [-1, 1].map((s) => (<group key={s} position={[s * w / 2, 0, 0.04]} rotation={[0, s * 1.25, 0]}>
      <mesh material={frame} position={[-s * w / 4, 0, 0]} castShadow><boxGeometry args={[w / 2, h, 0.05]} /></mesh>
    </group>))}
    {[-1, 1].map((s) => <mesh key={'s' + s} material={shut} position={[s * (w / 2 + 0.3), 0, 0.03]} castShadow><boxGeometry args={[0.44, h + 0.06, 0.05]} /></mesh>)}
    <mesh material={frame} position={[0, -h / 2 - 0.1, 0.1]} castShadow><boxGeometry args={[w + 0.3, 0.06, 0.24]} /></mesh>
    <mesh material={snow} position={[0, -h / 2 - 0.05, 0.1]} castShadow><boxGeometry args={[w + 0.32, 0.06, 0.26]} /></mesh>
    <mesh material={snow} position={[0, h / 2 + 0.1, 0.05]} castShadow><boxGeometry args={[w + 0.24, 0.06, 0.2]} /></mesh>
  </group>);
};
/** world position of a point given in a cottage's local frame (facade at z = 0, facing +z) */
const cottageWorld = (c: Cottage, lx: number, ly: number, lz: number): V3 => {
  const ry = c.face === 1 ? Math.PI / 2 : -Math.PI / 2;
  return [c.fx + Math.sin(ry) * lz + Math.cos(ry) * lx, ly, c.fz + Math.cos(ry) * lz - Math.sin(ry) * lx];
};
const winXs = (c: Cottage) => (c.hero ? [0.5] : [-c.w / 4, c.w / 4]);
/** warm glows in front of the lit windows (drawn in world space so they face the camera) */
const CottageGlows: React.FC<{c: Cottage; cam: THREE.Vector3}> = ({c, cam}) => (<>{winXs(c).map((x, i) => (c.hero || c.lit.includes(i)) && (
  <Glow key={i} p={cottageWorld(c, x, 1.5, 0.3)} cam={cam} color="#ffb05a" size={c.hero ? 2.6 : 1.7} opacity={c.hero ? 0.5 : 0.3} />))}</>);

const CottageM: React.FC<{c: Cottage}> = ({c}) => {
  const timber = useToon('#3b2b22'), roofUnder = useToon('#4a3a30'), snow = useToon('#e8eef8'), door = useToon('#5a3a28'), iron = useToon('#2a2626', 0.6);
  const plaster = useToon(c.wall);
  const {w, d, h} = c, pitch = 0.7, rise = (d / 2) * Math.tan(pitch), L = (d / 2 + 0.45) / Math.cos(pitch), zr = -d / 2, yr = h + rise;
  const dz = (L / 2) * Math.cos(pitch), dy = (L / 2) * Math.sin(pitch);
  const gable = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(d, 0); s.lineTo(d / 2, rise); s.closePath(); return new THREE.ExtrudeGeometry(s, {depth: 0.12, bevelEnabled: false}); }, [d, rise]);
  const ry = c.face === 1 ? Math.PI / 2 : -Math.PI / 2;
  const winX = winXs(c);
  const doorX = c.hero ? -1.7 : 0;
  const posts = c.hero ? [-w / 2 + 0.06, -0.85, w / 2 - 0.06] : [-w / 2 + 0.06, w / 2 - 0.06];
  const chX = c.chimney ?? 0;
  return (<group position={[c.fx, 0, c.fz]} rotation={[0, ry, 0]}>
    <PaintedBox position={[0, 0.3, -d / 2]} size={[w, 0.6, d]} surface="stone" paintOpts={{base: '#8c8478', seed: 1, scale: 0.55, grime: 0.3}} />
    <mesh material={plaster} position={[0, 0.6 + (h - 0.6) / 2, -d / 2]} castShadow receiveShadow><boxGeometry args={[w - 0.04, h - 0.6, d - 0.04]} /></mesh>
    {/* timber frame on the facade */}
    {posts.map((x, i) => <mesh key={'v' + i} material={timber} position={[x, 0.6 + (h - 0.6) / 2, 0.01]} castShadow><boxGeometry args={[0.13, h - 0.6, 0.07]} /></mesh>)}
    {[0.66, 2.32, h - 0.07].filter((y) => y < h - 0.3 || y === h - 0.07).map((y, i) => <mesh key={'hz' + i} material={timber} position={[0, y, 0.015]} castShadow><boxGeometry args={[w, 0.12, 0.07]} /></mesh>)}
    {[-1, 1].map((s) => <mesh key={'br' + s} material={timber} position={[s * (w / 2 - 0.42), (2.32 + h) / 2, 0.02]} rotation={[0, 0, s * 0.75]}><boxGeometry args={[0.1, Math.max(0.5, (h - 2.32) * 1.25), 0.06]} /></mesh>)}
    {/* gables, roof slabs with a thick snow layer, rounded snow at the eaves */}
    {[-1, 1].map((s) => <mesh key={'g' + s} geometry={gable} material={plaster} position={[s > 0 ? w / 2 - 0.06 : -w / 2 - 0.06, h, 0]} rotation={[0, Math.PI / 2, 0]} castShadow />)}
    {[1, -1].map((s) => (<group key={'r' + s} position={[0, yr - dy, zr + s * dz]} rotation={[s * pitch, 0, 0]}>
      <mesh material={roofUnder} castShadow receiveShadow><boxGeometry args={[w + 0.6, 0.14, L]} /></mesh>
      <mesh material={snow} position={[0, 0.15, 0]} castShadow receiveShadow><boxGeometry args={[w + 0.66, 0.2, L + 0.04]} /></mesh>
      <mesh material={snow} position={[0, 0.12, s * L / 2]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.13, 0.13, w + 0.66, 10]} /></mesh>
    </group>))}
    <mesh material={snow} position={[0, yr + 0.2, zr]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.17, 0.17, w + 0.66, 10]} /></mesh>
    {/* chimney + smoke */}
    <PaintedBox position={[chX, yr + 0.2, zr]} size={[0.62, 1.7, 0.62]} surface="stone" paintOpts={{base: '#8a7e72', seed: 40, scale: 0.5}} />
    <mesh material={snow} position={[chX, yr + 1.08, zr]} castShadow><boxGeometry args={[0.72, 0.1, 0.72]} /></mesh>
    {/* windows, door */}
    {winX.map((x, i) => <Win key={i} x={x} lit={!!c.hero || c.lit.includes(i)} open={!!c.hero} />)}
    <mesh material={door} position={[doorX, 1.0, 0.04]} castShadow><boxGeometry args={[0.95, 2.0, 0.08]} /></mesh>
    {[0.5, 1.5].map((y, i) => <mesh key={'hi' + i} material={iron} position={[doorX - 0.1, y, 0.09]}><boxGeometry args={[0.6, 0.05, 0.02]} /></mesh>)}
    <mesh material={timber} position={[doorX, 2.06, 0.06]} castShadow><boxGeometry args={[1.15, 0.12, 0.1]} /></mesh>
    {c.hero && <pointLight position={[0.5, 1.5, 1.0]} color="#ffb060" intensity={4} distance={6} decay={1.5} />}
  </group>);
};
const chimneyTop = (c: Cottage): V3 => cottageWorld(c, c.chimney ?? 0, c.h + (c.d / 2) * Math.tan(0.7) + 1.15, -c.d / 2);

const Lantern: React.FC<{x: number; z: number; cam: THREE.Vector3; light: boolean}> = ({x, z, cam, light}) => {
  const iron = useToon('#26262c', 0.7), snow = useToon('#e8eef8');
  const glass = useMemo(() => new THREE.MeshBasicMaterial({color: '#ffcf7a'}), []);
  const side = x < LX ? 1 : -1, hx = x + side * 0.42;
  return (<group>
    <mesh material={iron} position={[x, 1.3, z]} castShadow><cylinderGeometry args={[0.05, 0.07, 2.6, 8]} /></mesh>
    <mesh material={iron} position={[x + side * 0.22, 2.55, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.025, 0.5, 6]} /></mesh>
    <mesh material={glass} position={[hx, 2.28, z]}><boxGeometry args={[0.22, 0.3, 0.22]} /></mesh>
    <mesh material={iron} position={[hx, 2.47, z]} castShadow><coneGeometry args={[0.19, 0.14, 4]} /></mesh>
    <mesh material={snow} position={[hx, 2.55, z]}><sphereGeometry args={[0.11, 8, 6]} /></mesh>
    <mesh material={snow} position={[x, 2.63, z]}><sphereGeometry args={[0.08, 8, 6]} /></mesh>
    <Glow p={[hx, 2.28, z]} cam={cam} color="#ffbe62" size={1.5} opacity={0.55} />
    {light && <pointLight position={[hx, 2.1, z]} color="#ffb860" intensity={9} distance={12} decay={1.3} />}
  </group>);
};
const Fence: React.FC<{x: number; z0: number; z1: number}> = ({x, z0, z1}) => {
  const wood = useToon('#5a4030'), snow = useToon('#e8eef8');
  const n = Math.max(2, Math.round(Math.abs(z1 - z0) / 1.1)), len = Math.abs(z1 - z0), zm = (z0 + z1) / 2;
  return (<group>
    {Array.from({length: n + 1}, (_, i) => { const z = z0 + (z1 - z0) * i / n; return (<group key={i}>
      <mesh material={wood} position={[x, 0.5, z]} rotation={[0, 0, (hash(i + x) - 0.5) * 0.1]} castShadow><boxGeometry args={[0.09, 1.0, 0.09]} /></mesh>
      <mesh material={snow} position={[x, 1.03, z]}><sphereGeometry args={[0.07, 7, 5]} /></mesh>
    </group>); })}
    {[0.4, 0.78].map((y, i) => <mesh key={'rl' + i} material={wood} position={[x, y, zm]} castShadow><boxGeometry args={[0.05, 0.08, len]} /></mesh>)}
    <mesh material={snow} position={[x, 0.84, zm]}><boxGeometry args={[0.08, 0.05, len]} /></mesh>
  </group>);
};
const Church: React.FC<{cam: THREE.Vector3}> = ({cam}) => {
  const slate = useToon('#3c4458'), snow = useToon('#e8eef8'), lit = useMemo(() => new THREE.MeshBasicMaterial({color: '#f2a858'}), []);
  const {x, z, w, d, h, tower} = CHURCH;
  return (<group>
    <PaintedBox position={[x, h / 2, z - 1]} size={[w, h, d]} surface="plaster" paintOpts={{base: '#cfc4b0', seed: 61, grime: 0.25}} />
    <PaintedBox position={[x, tower / 2, z + d / 2 - 0.4]} size={[2.6, tower, 2.6]} surface="plaster" paintOpts={{base: '#d6ccb8', seed: 62, grime: 0.25}} />
    <mesh material={slate} position={[x, tower + 2.4, z + d / 2 - 0.4]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[2.0, 4.8, 4]} /></mesh>
    <mesh material={snow} position={[x, tower + 0.6, z + d / 2 - 0.4]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[2.05, 1.2, 4, 1, true]} /></mesh>
    {[2.2, 5.0, 9.5, 13].map((y, i) => <mesh key={i} material={lit} position={[x, y, z + d / 2 + 0.92]}><planeGeometry args={[0.6, 1.1]} /></mesh>)}
    <Glow p={[x, 9.5, z + d / 2 + 1.2]} cam={cam} color="#ffb05a" size={2.2} opacity={0.35} />
    <mesh material={snow} position={[x, h + 0.1, z - 1]}><boxGeometry args={[w + 0.3, 0.25, d + 0.3]} /></mesh>
  </group>);
};

const ZoneLane: React.FC<{f: number; cam: THREE.Vector3}> = ({f, cam}) => {
  const t = f / 30;
  const fl = FLIGHTS.filter((q) => q.a[0] > 30).map((q) => flightAt(q, t)).find((p) => p);
  const nearest = useMemo(() => LANTERNS.map((l, i) => [i, Math.hypot(l[0] - cam.x, l[1] - cam.z)] as [number, number]).sort((a, b) => a[1] - b[1]).slice(0, 3).map((q) => q[0]), [Math.round(cam.x * 2), Math.round(cam.z * 2)]);
  return (<group>
    <TerrainPatch position={[LX, 0, -10]} size={[260, 260]} hills={2.4} seed={4} flatAt={[0, 0]} flat={22} colors={['#dbe3f1', '#c5d0e6', '#eef2fa']} />
    <TexGround tex="tex_snow_ground.jpg" tile={3.2} size={[44, 70]} position={[LX, 0.004, -10]} />
    <TexGround tex="tex_cobble_snow.jpg" tile={1.7} size={[3.4, 58]} position={[LX, 0.012, -12]} color="#c6cde0" />
    <RockScatter center={[LX - 1.95, 0.02, -12]} area={[0.7, 56]} count={260} size={[0.12, 0.38]} seed={41} colors={SNOW} flatten={0.42} />
    <RockScatter center={[LX + 1.95, 0.02, -12]} area={[0.7, 56]} count={260} size={[0.12, 0.38]} seed={42} colors={SNOW} flatten={0.42}
      avoid={(x, z) => Math.hypot(x - (LX + 1.55), z + 2.75) < 1.4} />{/* keep the throw spot clear: lumps hid the GOLD bag in frame 0 */}
    <RockScatter center={[LX, 0.01, -12]} area={[2.8, 56]} count={500} size={[0.03, 0.08]} seed={43} colors={['#7c7870', '#8e8a82', '#6a6660']} flatten={0.5} />
    {COTTAGES.map((c, i) => <CottageM key={i} c={c} />)}
    {COTTAGES.map((c, i) => <CottageGlows key={'cg' + i} c={c} cam={cam} />)}
    {COTTAGES.map((c, i) => <Smoke key={'sm' + i} p={chimneyTop(c)} f={f} cam={cam} seed={i} />)}
    <Fence x={LX + 2.55} z0={-1.2} z1={2.6} /><Fence x={LX - 2.5} z0={-9.2} z1={-6.2} /><Fence x={LX + 2.6} z0={-9.4} z1={-7.8} />
    {LANTERNS.map(([x, z], i) => <Lantern key={i} x={x} z={z} cam={cam} light={nearest.includes(i)} />)}
    <Church cam={cam} />
    {[[LX - 7, -1], [LX - 8.5, -9], [LX + 8.5, -6], [LX + 9, -15], [LX - 9, -22], [LX + 7.5, 4], [LX - 6.5, 10], [LX + 4, 13], [LX - 2, 16], [LX + 7, -33], [LX - 7, -34], [LX + 11, -26], [LX - 12, -14]].map(([x, z], i) => (
      <PineTree3D key={'pt' + i} position={[x, 0, z]} height={5 + hash(i) * 4} seed={i + 3} color="#2b4642" />))}
    {[[LX + 2.9, 3.4], [LX - 2.8, -6.5], [LX + 2.9, -9.8], [LX - 2.9, 3.4], [LX + 2.7, -16.2], [LX - 2.9, -15.5]].map(([x, z], i) => (
      <LeafyBush key={'lb' + i} position={[x, 0, z]} radius={0.55} height={0.7} leaves={240} seed={i + 20} colors={SNOW} f={0} />))}
    {/* moonlit snow fill: the night rig alone left the lane at brightness 0.17-0.31 and saturation 0.8+ (deep blue sheet) */}
    <hemisphereLight args={['#c4c8e4', '#8c8496', 1.65]} />
    <ambientLight intensity={0.3} color="#dcd6e6" />
    <MesaRing center={[LX, 0, -10]} radius={84} count={15} height={[8, 20]} color="#c3cde4" kind="hills" seed={5} />
    <MoonAndStars cam={cam} />
    <SnowFall f={f} cam={cam} />
    {fl && <GoldSack p={fl} cam={cam} f={f} size={0.34} />}
  </group>);
};

// ================================================================== ZONE TODAY (x = -60)
const Boot: React.FC<{p: V3; ry: number; col: string; treats: number; seed: number; shine?: boolean}> = ({p, ry, col, treats, seed, shine}) => {
  const rub = useToon(col, shine ? 1.0 : 0.5), sole = useToon('#1e1c20'), gold = useToon('#e3a92a', 1.2);
  const candy = [useToon('#d8342c'), useToon('#2f8a5a'), useToon('#e8c23a'), useToon('#3a6ab0')];
  const cuff = useToon(shine ? '#f2ece0' : '#2a262c'), cane = useToon('#f4efe6');
  // v2 boot (side profile along the sill): a lathe-turned shaft with a real open top, a contrasting cuff band and a pull loop,
  // a long foot with a rounded toe cap, a ribbed tread sole and a heel. Shared geometry (BOOT_GEO) = cheap for 48 boots.
  return (<group position={p} rotation={[0, ry - Math.PI / 2, 0]}>
    <mesh geometry={BOOT_GEO.shaft} material={rub} position={[-0.02, 0, 0]} castShadow receiveShadow />
    <mesh material={cuff} position={[-0.02, 0.262, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.061, 0.009, 8, 24]} /></mesh>
    <mesh material={cuff} position={[-0.085, 0.27, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.018, 0.005, 6, 12]} /></mesh>
    <mesh material={rub} position={[0.055, 0.045, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.86, 1, 0.96]} castShadow><capsuleGeometry args={[0.045, 0.12, 8, 16]} /></mesh>
    <mesh material={rub} position={[0.13, 0.04, 0]} scale={[1.15, 0.85, 1]} castShadow><sphereGeometry args={[0.047, 16, 12]} /></mesh>
    <mesh material={sole} position={[0.04, 0.008, 0]} castShadow><boxGeometry args={[0.3, 0.018, 0.104]} /></mesh>
    {[-0.07, -0.02, 0.03, 0.08, 0.13].map((x, i) => <mesh key={'tr' + i} material={sole} position={[x, 0.019, 0]}><boxGeometry args={[0.012, 0.008, 0.106]} /></mesh>)}
    <mesh material={sole} position={[-0.065, 0.024, 0]}><boxGeometry args={[0.075, 0.034, 0.1]} /></mesh>
    {Array.from({length: treats}, (_, i) => i % 3 === 1 ? (
      <mesh key={i} material={gold} position={[-0.02 + (hash(seed + i) - 0.5) * 0.04, 0.28 + i * 0.012, (hash(seed + i + 3) - 0.5) * 0.04]} rotation={[0.8 + i, i, 0.3]}><cylinderGeometry args={[0.024, 0.024, 0.006, 16]} /></mesh>
    ) : i % 3 === 2 ? (
      <group key={i} position={[-0.02, 0.27, 0.01]} rotation={[0, i, 0.25]}>
        <mesh material={candy[0]} position={[0, 0.05, 0]}><cylinderGeometry args={[0.007, 0.007, 0.1, 8]} /></mesh>
        <mesh material={cane} position={[0.014, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.014, 0.007, 6, 10, Math.PI]} /></mesh>
      </group>
    ) : (
      <mesh key={i} material={candy[(seed + i) % 4]} position={[-0.02 + (hash(seed + i) - 0.5) * 0.04, 0.285 + i * 0.012, (hash(seed + i + 5) - 0.5) * 0.04]} rotation={[0.4, i, 0.6]}><capsuleGeometry args={[0.017, 0.045, 4, 10]} /></mesh>
    ))}
  </group>);
};
/** shared boot geometry: outer profile up, lip, inner wall down = a shaft that is really open at the top */
const BOOT_GEO = (() => {
  const prof = [[0.046, 0.03], [0.054, 0.06], [0.052, 0.12], [0.054, 0.19], [0.059, 0.245], [0.062, 0.27], [0.057, 0.275], [0.05, 0.26], [0.045, 0.12], [0.03, 0.05]];
  return {shaft: new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 28)};
})();
const BOOT_COLS = ['#232228', '#b8322e', '#2f5f9a', '#e2b23a', '#3e7a5a', '#6a4432', '#c85a8a'];
const FairyLights: React.FC<{z: number; cam: THREE.Vector3}> = ({z, cam}) => {
  const bulb = useMemo(() => new THREE.MeshBasicMaterial({color: '#ffd88a'}), []);
  const wire = useToon('#2a2a30');
  const xa = FACADE.x + 0.1, xb = OPPOSITE.x - 0.1, y0 = 5.0, n = 26;
  const pt = (u: number): V3 => [xa + (xb - xa) * u, y0 - 0.9 * 4 * u * (1 - u), z + Math.sin(u * 3) * 0.1];
  return (<group>
    {Array.from({length: n}, (_, i) => { const p = pt((i + 0.5) / n); return <group key={i}><mesh material={bulb} position={p}><sphereGeometry args={[0.045, 8, 6]} /></mesh>{i % 3 === 0 && <Glow p={p} cam={cam} color="#ffc870" size={0.7} opacity={0.45} />}</group>; })}
    {Array.from({length: n}, (_, i) => { const a = pt(i / n), b = pt((i + 1) / n), m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.03, (a[2] + b[2]) / 2], len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      return <mesh key={'w' + i} material={wire} position={m} rotation={[0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])]}><boxGeometry args={[len, 0.012, 0.012]} /></mesh>; })}
  </group>);
};
const StreetLamp: React.FC<{x: number; z: number; cam: THREE.Vector3; light: boolean}> = ({x, z, cam, light}) => {
  const iron = useToon('#26262c', 0.7), glass = useMemo(() => new THREE.MeshBasicMaterial({color: '#ffd08a'}), []);
  return (<group>
    <mesh material={iron} position={[x, 1.9, z]} castShadow><cylinderGeometry args={[0.06, 0.09, 3.8, 10]} /></mesh>
    <mesh material={glass} position={[x, 4.0, z]}><cylinderGeometry args={[0.16, 0.11, 0.38, 6]} /></mesh>
    <mesh material={iron} position={[x, 4.26, z]}><coneGeometry args={[0.24, 0.18, 6]} /></mesh>
    <Glow p={[x, 4.0, z]} cam={cam} color="#ffc070" size={1.8} opacity={0.55} />
    {light && <pointLight position={[x, 3.7, z]} color="#ffc47a" intensity={5} distance={11} decay={1.4} />}
  </group>);
};
/** distant town blocks around the street: plain toon boxes + lit window dots. (HorizonWorldRing3D = 14 DetailedBuilding3D with
 *  unique paint seeds = ~100 big canvas textures: the GPU context died on Windows/ANGLE after a few frames.) */
const DistantBlocks: React.FC = () => {
  const mats = [useToon('#5c5672'), useToon('#6a5c6e'), useToon('#4f4c68')], snow = useToon('#d8dcea');
  const lit = useMemo(() => new THREE.MeshBasicMaterial({color: '#f0b060'}), []);
  const blocks = useMemo(() => {
    const out: {x: number; z: number; w: number; d: number; h: number; m: number; ry: number}[] = [];
    for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, r = 34 + hash(i) * 12; out.push({x: TX + Math.cos(a) * r, z: Math.sin(a) * r * 1.25, w: 6 + hash(i + 3) * 6, d: 6, h: 8 + hash(i + 7) * 10, m: i % 3, ry: -a}); }
    return out;
  }, []);
  return (<group>{blocks.map((b, i) => (<group key={i} position={[b.x, 0, b.z]} rotation={[0, b.ry, 0]}>
    <mesh material={mats[b.m]} position={[0, b.h / 2, 0]}><boxGeometry args={[b.d, b.h, b.w]} /></mesh>
    <mesh material={snow} position={[0, b.h + 0.1, 0]}><boxGeometry args={[b.d + 0.2, 0.2, b.w + 0.2]} /></mesh>
    {Array.from({length: 6}, (_, k) => hash(i * 9 + k) > 0.45 && <mesh key={k} material={lit} position={[-b.d / 2 - 0.01, 2 + (k % 3) * 2.6, (Math.floor(k / 3) - 0.5) * b.w * 0.5]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.9, 1.2]} /></mesh>)}
  </group>))}</group>);
};
/** townhouse wall: toon plaster colour (the paint.ts plaster material fails shader validation next to the street lamps on ANGLE) */
const FacadeWall: React.FC<{position: V3; size: V3; col: string}> = ({position, size, col}) => { const m = useToon(col); return <mesh material={m} position={position} castShadow receiveShadow><boxGeometry args={size} /></mesh>; };
const ZoneToday: React.FC<{f: number; cam: THREE.Vector3}> = ({f, cam}) => {
  const t = f / 30, fx = FACADE.x;
  const trim = useToon('#ece2cf'), stone = useToon('#a49c92'), roof = useToon('#4a4e5e'), snow = useToon('#e8eef8'), doorM = useToon('#3a4a5e'), curb = useToon('#8c8680');
  const coinT = 47.74, coinU = Math.min(1, Math.max(0, (t - coinT) / 0.26));
  return (<group>
    {/* street: cobbles + sidewalks flush at y = 0, curbs as stone strips */}
    <TexGround tex="tex_cobble_snow.jpg" tile={1.5} size={[5.2, 70]} position={[TX + 1.0, 0.004, 0]} />
    <PaintedBox position={[fx + 0.95, -0.05, 0]} size={[1.9, 0.1, 70]} surface="slabs" paintOpts={{base: '#9a948e', seed: 71, scale: 0.6, grime: 0.1}} />
    <PaintedBox position={[OPPOSITE.x - 1.0, -0.05, 0]} size={[2.0, 0.1, 70]} surface="slabs" paintOpts={{base: '#9a948e', seed: 71, scale: 0.6, grime: 0.1}} />
    <mesh material={curb} position={[fx + 1.92, 0.005, 0]}><boxGeometry args={[0.16, 0.02, 70]} /></mesh>
    <mesh material={curb} position={[OPPOSITE.x - 2.02, 0.005, 0]}><boxGeometry args={[0.16, 0.02, 70]} /></mesh>
    <mesh material={useToonStatic('#e6ebf4')} position={[fx + 0.2, 0.02, 0]}><boxGeometry args={[0.4, 0.04, 25]} /></mesh>
    <PaintedBox position={[TX, -0.12, 0]} size={[60, 0.1, 90]} surface="slabs" paintOpts={{base: '#7e7a78', seed: 75, scale: 0.8}} />
    {/* facade: three townhouses, cornices, string courses, snowy roofs, dormers */}
    {FACADE.houses.map((h, i) => { const zc = (h.z0 + h.z1) / 2, wz = h.z1 - h.z0; return (<group key={'h' + i}>
      <FacadeWall position={[fx - 3.5, h.h / 2, zc]} size={[7, h.h, wz - 0.04]} col={h.col} />
      <mesh material={stone} position={[fx + 0.04, 0.4, zc]} castShadow><boxGeometry args={[0.1, 0.8, wz - 0.04]} /></mesh>
      {[3.4, 6.6].filter((y) => y < h.h - 2).map((y, j) => <mesh key={j} material={trim} position={[fx + 0.07, y, zc]} castShadow><boxGeometry args={[0.14, 0.14, wz - 0.02]} /></mesh>)}
      <mesh material={trim} position={[fx + 0.16, h.h - 0.2, zc]} castShadow><boxGeometry args={[0.36, 0.36, wz + 0.04]} /></mesh>
      <group position={[fx - 1.75, h.h + 1.2, zc]} rotation={[0, 0, -0.6]}>
        <mesh material={roof} castShadow><boxGeometry args={[4.3, 0.16, wz + 0.1]} /></mesh>
        <mesh material={snow} position={[0, 0.14, 0]} castShadow><boxGeometry args={[4.35, 0.16, wz + 0.12]} /></mesh>
      </group>
      {[-0.25, 0.25].map((u, j) => (<group key={'dm' + j} position={[fx - 1.0, h.h + 0.8, zc + u * wz]}>
        <mesh material={trim} castShadow><boxGeometry args={[0.9, 1.2, 1.0]} /></mesh>
        <mesh material={snow} position={[0, 0.66, 0]}><boxGeometry args={[1.0, 0.14, 1.1]} /></mesh>
        <group position={[0.46, -0.05, 0]} rotation={[0, Math.PI / 2, 0]}><RecessedWindow3D position={[0, 0, 0]} size={[0.62, 0.8]} lit roomIndex={i + j} /></group>
      </group>))}
      <group position={[fx + 0.05, 1.15, h.z0 + 0.9]} rotation={[0, Math.PI / 2, 0]}><mesh material={doorM} castShadow><boxGeometry args={[1.0, 2.3, 0.1]} /></mesh></group>
    </group>); })}
    {/* windows with deep sills: a pair of boots on every one */}
    {FACADE_WINDOWS.map(([z, y], i) => (<group key={'w' + i}>
      <group position={[fx + 0.05, y + 0.7, z]} rotation={[0, Math.PI / 2, 0]}><RecessedWindow3D position={[0, 0, 0]} size={[1.05, 1.35]} lit={hash(i + 3) > 0.15} roomIndex={i} shutterColor={i % 3 === 0 ? '#3d5a6a' : undefined} /></group>
      <mesh material={stone} position={[fx + 0.17, y - 0.04, z]} castShadow receiveShadow><boxGeometry args={[0.34, 0.08, 1.25]} /></mesh>
      <mesh material={snow} position={[fx + 0.2, y + 0.005, z]}><boxGeometry args={[0.3, 0.02, 1.2]} /></mesh>
      <Boot p={[fx + 0.18, y + 0.015, z - 0.2]} ry={(hash(i) - 0.5) * 0.6} col={BOOT_COLS[i % BOOT_COLS.length]} treats={y < 1 ? 4 : 2 + (i % 3)} seed={i * 3} shine={y < 1 && Math.abs(z) < 0.5} />
      <Boot p={[fx + 0.18, y + 0.015, z + 0.2]} ry={(hash(i + 7) - 0.5) * 0.6} col={BOOT_COLS[(i + 3) % BOOT_COLS.length]} treats={y < 1 ? 3 : 1 + (i % 2)} seed={i * 3 + 1} shine={y < 1 && Math.abs(z) < 0.5} />
    </group>))}
    {/* the hero boot gets its gold coin on "everybody" */}
    {coinU > 0 && coinU < 1 && <mesh material={useToonStatic('#f0b830')} position={[fx + 0.18, 1.7 - 0.62 * coinU * coinU, 0.2]} rotation={[t * 14, 0, 0.4]}><cylinderGeometry args={[0.028, 0.028, 0.007, 14]} /></mesh>}
    {t >= coinT + 0.26 && <Glow p={[fx + 0.2, 1.24, 0.2]} cam={cam} color="#ffd060" size={0.9} opacity={0.6 * Math.exp(-(t - coinT - 0.26) * 2.5)} />}
    {/* the finale: after the coin every boot on the facade lights up in a wave that runs away from the hero boot */}
    {t > 48.0 && FACADE_WINDOWS.map(([z, y], i) => { const u = Math.min(1, Math.max(0, (t - 48.1 - Math.abs(z) * 0.06) / 0.55)); return u > 0 ? <Glow key={'bg' + i} p={[fx + 0.42, y + 0.2, z]} cam={cam} color="#ffd060" size={1.9 * u} opacity={0.7 * u} /> : null; })}
    {/* across the street, lamps, fairy lights, distant town */}
    {[-18, -10, -2, 6, 14].map((z, i) => <DetailedBuilding3D key={'o' + i} position={[OPPOSITE.x + 2.2, 0, z]} rotation={[0, -Math.PI / 2, 0]} size={[7.6, 9 + hash(i) * 3, 4.4]} wallSurface="brick" wallColor={['#b07a62', '#8a6a5a', '#b07a62', '#8a6a5a', '#b07a62'][i]} roofColor="#4a4e5e" floors={3} cols={3} litWindows seed={90} />)}
    {TODAY_LAMPS.map(([x, z], i) => <StreetLamp key={'sl' + i} x={x} z={z} cam={cam} light={i < 3} />)}
    {[-3.2, 4.6, -10.8].map((z, i) => <FairyLights key={'fl' + i} z={z} cam={cam} />)}
    <DistantBlocks />
    {/* cool blue-hour sky fill: dusk sun + lamps alone measured bright 0.29, hue dominance 0.83 (all orange) */}
    <hemisphereLight args={['#aebce8', '#8a8296', 1.7]} />
    <ambientLight intensity={0.28} color="#c8d0ec" />
    <ParallaxBackdrop position={[TX + 2, 9, -70]} size={[90, 50.6]} tex={A('view_dusk_town.jpg')} />
    <MoonAndStars cam={cam} dusk />
    <SnowFall f={f} cam={cam} count={900} />
  </group>);
};
const _static = new Map<string, THREE.Material>();
const useToonStatic = (c: string) => { let m = _static.get(c); if (!m) { m = lookToon({color: c}, 1.2); _static.set(c, m); } return m; };

export const SetBefore: React.FC<P> = ({f, cam, tod, st}) => {
  const zone = cam.x < -30 ? 'today' : cam.x > 30 ? 'lane' : 'room';
  return (<>
    <SkyDome tod={tod} f={f} cam={cam} />
    {zone === 'room' && <ZoneRoom f={f} cam={cam} st={st} />}
    {zone === 'lane' && <ZoneLane f={f} cam={cam} />}
    {zone === 'today' && <ZoneToday f={f} cam={cam} />}
  </>);
};
// ================================================================== Mikulas: mitre, white beard, crozier, the bag in his hand
// Painted 2D cards in the characters' own style (ink outline #241726, unlit like the rig, tinted with the rig's light colour),
// pinned to the rig's head / mouth / hand points every frame and rolled with the head, so they move with him.
const INK = '#241726';
const mitreTex = () => canvasTexture(256, 320, (c) => {
  c.clearRect(0, 0, 256, 320); c.lineJoin = 'round';
  const shape = () => { c.beginPath(); c.moveTo(30, 304); c.bezierCurveTo(14, 170, 40, 70, 128, 12); c.bezierCurveTo(216, 70, 242, 170, 226, 304); c.closePath(); };
  shape(); c.fillStyle = '#b8282e'; c.fill();
  c.save(); shape(); c.clip();
  c.fillStyle = '#e8b232'; c.fillRect(114, 0, 28, 320); c.fillRect(0, 248, 256, 56);
  c.fillStyle = '#f6d878'; c.fillRect(119, 0, 6, 320); c.fillRect(0, 252, 256, 8);
  c.fillStyle = '#e8b232'; c.fillRect(92, 150, 72, 20); c.fillRect(118, 124, 20, 72);
  c.restore();
  c.strokeStyle = INK; c.lineWidth = 9; shape(); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(24, 248); c.lineTo(232, 248); c.stroke();
});
const beardTex = () => canvasTexture(256, 256, (c) => {
  c.clearRect(0, 0, 256, 256); c.lineJoin = 'round';
  const shape = () => { c.beginPath(); c.moveTo(18, 14);
    const pts: [number, number][] = [[14, 70], [30, 128], [58, 178], [92, 222], [128, 246], [164, 222], [198, 178], [226, 128], [242, 70], [238, 14]];
    let px = 18, py = 14; for (const [x, y] of pts) { c.quadraticCurveTo((px + x) / 2 + (x < 128 ? -12 : 12), (py + y) / 2 + 6, x, y); px = x; py = y; }
    c.quadraticCurveTo(128, 64, 18, 14); c.closePath(); };
  shape(); c.fillStyle = '#f4f1ea'; c.fill();
  c.save(); shape(); c.clip(); c.strokeStyle = '#cfc9c0'; c.lineWidth = 4;
  for (let i = 0; i < 14; i++) { const x = 40 + (i % 5) * 44, y = 70 + Math.floor(i / 5) * 52; c.beginPath(); c.arc(x, y, 14, 0.2, 2.6); c.stroke(); }
  c.restore(); c.strokeStyle = INK; c.lineWidth = 8; shape(); c.stroke();
});
const holdsBag = (t: number) => (t < 0.8) || (t >= R.throw && t < 16.17) || (t >= R.second && t < 21.88) || (t >= R.catch && t < 29.05);
const MikulasLook: React.FC<P> = ({st, f, cam, vel, tod}) => {
  const tint = LOOK_CHAR_TINT[tod] ?? '#ffffff';
  const mats = useMemo(() => ({
    mitre: new THREE.MeshBasicMaterial({map: mitreTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide}),
    beard: new THREE.MeshBasicMaterial({map: beardTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide}),
  }), []);
  mats.mitre.color.set(tint); mats.beard.color.set(tint);
  const crozier = useMemo(() => lookToon({color: '#e3b23a', side: THREE.DoubleSide}, 1.2), []);
  const t = f / 30;
  return (<>{st.people.map((p, i) => {
    if (p.who !== 'nicholas' || (p.bg && Math.abs(p.p[0] - cam.x) > 32)) return null;
    const v = vel[i] ?? null, q = charPts(p, f, cam, v), {view} = viewOf(p, cam, v);
    const yaw = Math.atan2(cam.x - p.p[0], cam.z - p.p[2]), right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), toCam = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const axis = q.top.clone().sub(q.chin).normalize(), roll = -Math.atan2(axis.dot(right), axis.y), rx = q.rx;
    const mw = rx * 2.2, mh = rx * 2.6, mBase = q.top.clone().addScaledVector(axis, -rx * 0.8);
    const mC = mBase.clone().addScaledVector(axis, mh / 2).addScaledVector(toCam, 0.09);   // in front of the head card: the mitre sits ON the crown
    const bw = rx * 1.95, bh = rx * 1.6, bTop = q.mouth.clone().addScaledVector(axis, -0.022);
    const bC = bTop.clone().addScaledVector(axis, -bh / 2).addScaledVector(toCam, 0.1);
    // CROZIER: it must never cross the face. (1) it leans AWAY from the head just enough that its top + hook stay outside the
    // head / mitre / beard silhouette; (2) the hook curls away from the head; (3) it is drawn behind the cards (renderOrder < 3, depth test on).
    const hl = q.handL, TOP = 0.62;
    const dx = hl.clone().sub(q.head).dot(right), sdir = dx >= 0 ? 1 : -1;
    const need = rx * 1.5 + 0.14, shift = Math.max(0, need - Math.abs(dx)), tilt = Math.min(0.5, Math.atan2(shift, TOP));
    return (<group key={i}>
      <mesh material={mats.mitre} position={mC} rotation={[0, yaw, roll]} renderOrder={3}><planeGeometry args={[mw, mh]} /></mesh>
      {view !== 'back' && <mesh material={mats.beard} position={bC} rotation={[0, yaw, roll]} renderOrder={3}><planeGeometry args={[bw, bh]} /></mesh>}
      <group position={[hl.x, hl.y, hl.z]} rotation={[0, yaw, 0]}>
        <group rotation={[0, 0, -sdir * tilt]} position={[0, 0, 0.05]}>   {/* IN FRONT of the character card (cards do not write depth: a staff behind the robe shone through it), behind the beard card (+0.1) */}
          <mesh material={crozier} position={[0, (TOP - hl.y) / 2, 0]} renderOrder={1} castShadow><cylinderGeometry args={[0.016, 0.018, TOP + hl.y, 10]} /></mesh>
          <group position={[0, TOP, 0]} scale={[sdir, 1, 1]}>
            <mesh material={crozier} position={[0.065, 0, 0]} rotation={[0, 0, -0.55 * Math.PI]} renderOrder={1}><torusGeometry args={[0.065, 0.016, 8, 22, Math.PI * 1.55]} /></mesh>
          </group>
        </group>
      </group>
      {holdsBag(t) && <GoldSack p={[q.handR.x, q.handR.y - 0.1, q.handR.z].map((x, k) => x + toCam.toArray()[k] * 0.06) as V3} cam={cam} f={f} size={0.3} />}
    </group>);
  })}</>);
};
export const SetAfter: React.FC<P> = (props) => <MikulasLook {...props} />;
