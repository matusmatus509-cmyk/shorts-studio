// UNIVERSAL TEMPLATE set.tsx (engine v3 showcase) - three complete, isolated 3D places. Copy the zone you need and re-dress it.
// Rules this file demonstrates (references/03_WORLD_BUILDER.md, 10_FRAME_AUDIT.md):
//  - ONE camera-locked SkyDome, and every zone is surrounded (cliffs / mesas / houses) so no camera angle sees a void
//  - only the zone the camera is in is mounted (cam.x decides) -> fast renders, no zone bleeding into another
//  - every ground has 3 layers of detail: macro shape (TerrainPatch), mid props (track, sidewalk, lawn), micro scatter (rocks, grass)
//  - interiors are fully enclosed (4 walls + ceiling) with a real window opening, cool daylight vs warm practical lamp
import React, {useMemo} from 'react';
import * as THREE from 'three';
import './cast';
import {lookToon, type Tod} from '../../engine/look/look';
import type {Stage} from './stage';
import {preloadAiTextures} from '../../engine/look/aiTexture';
import {canvasTexture} from '../../engine/look/paint';
import {FramedArt, PracticalLamp, LightShaft} from '../../engine/kits/universal/RoomKit';
import {PaintedBox} from '../../engine/kits/universal/PaintedGeo';
import {SkyDome, GrassField} from '../../engine/kits/universal/WorldFXKit';
import {StrataCliff, TerrainPatch, RockScatter, MesaRing, PalmTree3D, LeafyBush} from '../../engine/kits/universal/NatureKit';
import {HorizonWorldRing3D, DetailedBuilding3D, OfficeDesk3D, WallClock3D} from '../../engine/kits/universal/PropBank';
import type {SpeedBurst} from '../../engine/render/SpeedLines';

preloadAiTextures([]);

export const AUDIO: {voice: string | null; bed: string | null; bedVolume?: number; sfx?: {at: number; src: string; vol?: number}[]; bursts?: SpeedBurst[]} = {
  voice: null, bed: null, bedVolume: 0.15,
  sfx: [{at: 0.05, src: 'sfx/impact_hit.wav', vol: 0.5}, {at: 0.86, src: 'sfx/whoosh_fast.wav', vol: 0.42}, {at: 9.1, src: 'sfx/whoosh_deep.wav', vol: 0.4}],
  bursts: [{a: 0.86, b: 1.2, cx: 0.5, cy: 0.45}],
};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ------------------------------------------------------------------ zone A: canyon railroad
const Track: React.FC<{z0: number; z1: number; gapAt?: number}> = ({z0, z1, gapAt}) => {
  const sleepers = useMemo(() => {
    const mat = lookToon({color: '#ffffff'}), geo = new THREE.BoxGeometry(2.3, 0.11, 0.24), n = Math.floor((z1 - z0) / 0.62);
    const m = new THREE.InstancedMesh(geo, mat, n), d = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      d.position.set((hash(i) - 0.5) * 0.06, 0.13, z0 + i * 0.62); d.rotation.set(0, (hash(i * 3) - 0.5) * 0.05, 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, new THREE.Color('#7a5a42').multiplyScalar(0.8 + hash(i * 7) * 0.35));
    }
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; if (m.instanceColor) m.instanceColor.needsUpdate = true; return m;
  }, [z0, z1]);
  const steel = useMemo(() => lookToon({color: '#8a8f98'}, 1.2), []);
  const rust = useMemo(() => lookToon({color: '#5e4034'}), []);
  const bed = useMemo(() => lookToon({color: '#8d7462'}), []);
  const len = z1 - z0, mid = (z0 + z1) / 2;
  const rail = (x: number, a: number, b: number, k: string) => (<group key={k}>
    <mesh material={rust} position={[x, 0.24, (a + b) / 2]} castShadow receiveShadow><boxGeometry args={[0.13, 0.05, b - a]} /></mesh>
    <mesh material={rust} position={[x, 0.3, (a + b) / 2]} castShadow><boxGeometry args={[0.035, 0.1, b - a]} /></mesh>
    <mesh material={steel} position={[x, 0.37, (a + b) / 2]} castShadow><boxGeometry args={[0.075, 0.05, b - a]} /></mesh>
  </group>);
  return (<group>
    <mesh material={bed} position={[0, 0.04, mid]} receiveShadow><boxGeometry args={[3.4, 0.12, len]} /></mesh>
    <primitive object={sleepers} />
    {rail(-0.72, z0, z1, 'l')}
    {gapAt === undefined ? rail(0.72, z0, z1, 'r') : <>{rail(0.72, z0, gapAt - 0.05, 'r1')}{rail(0.72, gapAt + 0.05, z1, 'r2')}</>}
    {/* ballast: dense near the camera, sparse far away */}
    <RockScatter center={[0, 0.1, 3]} area={[3.4, 16]} count={5200} size={[0.02, 0.055]} seed={3} colors={['#6e5a52', '#8a6e60', '#5a4a46', '#9a8478', '#74706c']} />
    <RockScatter center={[0, 0.1, -30]} area={[3.4, 50]} count={3000} size={[0.035, 0.08]} seed={5} colors={['#6e5a52', '#8a6e60', '#5a4a46', '#9a8478']} />
  </group>);
};
const Pole: React.FC<{p: [number, number, number]}> = ({p}) => {
  const m = useMemo(() => lookToon({color: '#6b4a34'}), []);
  return (<group position={p}>
    <mesh material={m} position={[0, 3.2, 0]} castShadow><cylinderGeometry args={[0.07, 0.1, 6.4, 7]} /></mesh>
    <mesh material={m} position={[0, 5.9, 0]} castShadow><boxGeometry args={[1.5, 0.09, 0.09]} /></mesh>
  </group>);
};
const ZoneCanyon: React.FC<{f: number}> = ({f}) => (<group>
  <TerrainPatch position={[0, 0, -20]} size={[260, 260]} hills={2.6} seed={7} flatAt={[0, 20]} flat={12} colors={['#c8875a', '#dca46e', '#b06c44']} />
  <Track z0={-90} z1={14} gapAt={3.2} />
  <StrataCliff position={[-7.5, 0, -30]} rotation={[0, Math.PI / 2, 0]} size={[130, 24]} depth={2.6} seed={4} />
  <StrataCliff position={[34, 0, -40]} rotation={[0, -Math.PI / 2, 0]} size={[150, 15]} depth={3} seed={9} palette={['#a8573a', '#d27c4c', '#e8a066', '#c0663e']} />
  <MesaRing center={[0, 0, -20]} radius={92} count={16} height={[9, 26]} color="#c58560" />
  {[-36, -24, -12, 0, 12].map((z) => <Pole key={z} p={[2.4, 0, z]} />)}
  <GrassField f={f} center={[3.2, 0.02, 0]} area={[3.0, 26]} count={900} bladeHeight={0.32} color="#b49a54" seed={11} />
  <RockScatter center={[-4.4, 0, -4]} area={[4.5, 30]} count={160} size={[0.25, 0.9]} seed={8} colors={['#a05a3c', '#c27248', '#8a4c34']} />
  {[[3.6, 4.4], [4.6, -3], [-3.6, 6.2], [5.2, -12]].map(([x, z], i) => <LeafyBush key={i} position={[x, 0, z]} radius={0.55} height={0.62} leaves={300} seed={i + 2} colors={['#7a8a3e', '#96a24c', '#5e6e32', '#a8a858']} f={f} />)}
</group>);

// ------------------------------------------------------------------ zone B: palm-lined town street (x = 40)
const ZoneStreet: React.FC<{f: number}> = ({f}) => {
  const asphalt = useMemo(() => lookToon({color: '#5f5a62'}), []);
  const paint = useMemo(() => lookToon({color: '#f2ead8'}), []);
  const curb = useMemo(() => lookToon({color: '#b9b0a2'}), []);
  return (<group>
    <TerrainPatch position={[40, 0, 0]} size={[200, 200]} hills={1.2} seed={3} flatAt={[0, 0]} flat={22} colors={['#6e9a48', '#86ac54', '#5a8040']} />
    <mesh material={asphalt} position={[40, 0.02, 4.8]} receiveShadow><boxGeometry args={[120, 0.06, 7]} /></mesh>
    {Array.from({length: 20}, (_, i) => <mesh key={i} material={paint} position={[10 + i * 3.2, 0.06, 4.8]}><boxGeometry args={[1.5, 0.01, 0.14]} /></mesh>)}
    <mesh material={curb} position={[40, 0.08, 1.22]} castShadow receiveShadow><boxGeometry args={[120, 0.16, 0.2]} /></mesh>
    <PaintedBox position={[40, 0.06, 0.1]} size={[120, 0.12, 2.1]} surface="slabs" paintOpts={{base: '#b2a898', seed: 4, scale: 0.6, grime: 0.15}} />
    <GrassField f={f} center={[40, 0.03, -2.4]} area={[40, 2.6]} count={2600} bladeHeight={0.22} color="#5f9a3e" seed={21} />
    {[34, 38.5, 44.5, 49].map((x, i) => <LeafyBush key={i} position={[x, 0, -3.4]} radius={0.85} height={1.0} leaves={480} seed={i + 9} f={f} />)}
    {[[36.2, -2.2, 0.7], [43.2, -2.5, -0.9], [47.6, -2.2, 0.5], [39.4, 9.2, -0.6], [46, 9.6, 0.8]].map(([x, z, l], i) => <PalmTree3D key={i} position={[x, 0, z]} height={6 + hash(i) * 2} lean={l} ry={i * 1.3} f={f} seed={i} />)}
    {[[34.5, '#e8b88a'], [41, '#9cc0c8'], [47.5, '#f0d08a'], [54, '#d99a84']].map(([x, c], i) => (
      <DetailedBuilding3D key={i} position={[x as number, 0, -8]} size={[5.6, 4.6, 4.4]} wallSurface="plaster" wallColor={c as string} roofColor="#b4583e" floors={1} cols={3} litWindows={false} seed={30 + i * 5} />))}
    {[[33, '#c9b08a'], [40.5, '#e6c79a'], [48, '#a7c4b0']].map(([x, c], i) => (
      <DetailedBuilding3D key={'s' + i} position={[x as number, 0, 14.5]} rotation={[0, Math.PI, 0]} size={[6, 5.2, 4.4]} wallSurface="plaster" wallColor={c as string} roofColor="#9a4a36" floors={2} cols={2} litWindows={false} seed={50 + i * 5} />))}
    <HorizonWorldRing3D center={[40, 0, 2]} radius={34} count={12} kind="suburban" seed={140} />
  </group>);
};

// ------------------------------------------------------------------ zone C: enclosed office (x = -40)
const OX = -40, RW = 7, RD = 6.4, RH = 3.2;
const ZoneOffice: React.FC<{f: number; cam: THREE.Vector3}> = ({f, cam}) => {
  const ceil = useMemo(() => lookToon({color: '#eef0f2'}), []);
  const grid = useMemo(() => lookToon({color: '#c9ced6'}), []);
  const frame = useMemo(() => lookToon({color: '#f4f1ea'}), []);
  const books = useMemo(() => ['#c2493a', '#2f6f9a', '#e0a83a', '#3e8a5a', '#6a4a8a'].map((c) => lookToon({color: c})), []);
  const mapTex = useMemo(() => canvasTexture(512, 384, (c) => {
    c.fillStyle = '#d8c59a'; c.fillRect(0, 0, 512, 384);   // parchment, not paper white (HOT under the lamp)
    c.strokeStyle = '#7aa6c8'; c.lineWidth = 14; c.beginPath(); c.moveTo(0, 300); c.bezierCurveTo(160, 220, 300, 340, 512, 260); c.stroke();
    c.strokeStyle = '#5a4030'; c.lineWidth = 5; c.setLineDash([16, 10]); c.beginPath(); c.moveTo(40, 40); c.lineTo(220, 180); c.lineTo(420, 120); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#c2392a'; c.beginPath(); c.arc(420, 120, 16, 0, 6.28); c.fill();
    c.strokeStyle = '#2a2420'; c.lineWidth = 6; c.strokeRect(6, 6, 500, 372);
  }), []);
  const mapMat = useMemo(() => lookToon({map: mapTex, color: '#ffffff'}), [mapTex]);
  const wall = {surface: 'plaster' as const, paintOpts: {base: '#7fae9e', seed: 3, grime: 0.18}};
  return (<group>
    {/* floor, ceiling with panel grid */}
    <PaintedBox position={[OX, -0.05, 0]} size={[RW, 0.1, RD]} surface="wood" paintOpts={{base: '#9a6c44', seed: 2, scale: 0.7}} />
    <mesh material={ceil} position={[OX, RH + 0.05, 0]}><boxGeometry args={[RW, 0.1, RD]} /></mesh>
    {Array.from({length: 6}, (_, i) => <mesh key={'gx' + i} material={grid} position={[OX - RW / 2 + (i + 0.5) * (RW / 6), RH - 0.01, 0]}><boxGeometry args={[0.05, 0.03, RD]} /></mesh>)}
    {Array.from({length: 5}, (_, i) => <mesh key={'gz' + i} material={grid} position={[OX, RH - 0.01, -RD / 2 + (i + 0.5) * (RD / 5)]}><boxGeometry args={[RW, 0.03, 0.05]} /></mesh>)}
    {/* back wall with a REAL window opening (x -1.8..-0.2, y 1.0..2.3) */}
    <PaintedBox position={[OX - 2.65, RH / 2, -RD / 2]} size={[1.7, RH, 0.18]} {...wall} />
    <PaintedBox position={[OX + 1.9, RH / 2, -RD / 2]} size={[3.2, RH, 0.18]} {...wall} />
    <PaintedBox position={[OX - 1.0, 0.5, -RD / 2]} size={[1.6, 1.0, 0.18]} {...wall} />
    <PaintedBox position={[OX - 1.0, 2.75, -RD / 2]} size={[1.6, 0.9, 0.18]} {...wall} />
    {[[-1.8, 1.65, 0.08, 1.4], [-0.2, 1.65, 0.08, 1.4], [-1.0, 1.0, 1.68, 0.08], [-1.0, 2.3, 1.68, 0.08], [-1.0, 1.65, 0.05, 1.3]].map(([x, y, w, h], i) => (
      <mesh key={'wf' + i} material={frame} position={[OX + x, y, -RD / 2 + 0.06]} castShadow><boxGeometry args={[w, h, 0.12]} /></mesh>))}
    <PaintedBox position={[OX - RW / 2, RH / 2, 0]} size={[0.18, RH, RD]} {...wall} paintOpts={{...wall.paintOpts, seed: 4}} />
    <PaintedBox position={[OX + RW / 2, RH / 2, 0]} size={[0.18, RH, RD]} {...wall} paintOpts={{...wall.paintOpts, seed: 5}} />
    <PaintedBox position={[OX, RH / 2, RD / 2]} size={[RW, RH, 0.18]} {...wall} paintOpts={{...wall.paintOpts, seed: 6}} />
    {/* skirting */}
    {[[0, -RD / 2 + 0.11, RW, 0.04], [0, RD / 2 - 0.11, RW, 0.04], [-RW / 2 + 0.11, 0, 0.04, RD], [RW / 2 - 0.11, 0, 0.04, RD]].map(([x, z, w, d], i) => (
      <mesh key={'sk' + i} material={frame} position={[OX + x, 0.07, z]}><boxGeometry args={[w, 0.14, d]} /></mesh>))}
    {/* outside the window: a street to look at */}
    <HorizonWorldRing3D center={[OX, 0, -12]} radius={9} count={7} kind="town" seed={77} />
    {/* furniture */}
    <OfficeDesk3D position={[OX + 0.6, 0, -1.25]} rotation={[0, 0.1, 0]} withChair={false} withComputer={false} />
    <mesh material={mapMat} position={[OX + 0.45, 0.785, -1.05]} rotation={[-Math.PI / 2, 0, 0.12]}><planeGeometry args={[0.62, 0.46]} /></mesh>
    <group position={[OX + 2.7, 0, -2.7]}>
      <PaintedBox position={[0, 1.0, 0]} size={[1.3, 2.0, 0.42]} surface="wood" paintOpts={{base: '#6e4a30', seed: 8, scale: 0.5}} />
      {[0.45, 0.95, 1.45].map((y, r) => Array.from({length: 8}, (_, i) => <mesh key={r + '-' + i} material={books[(i + r * 3) % 5]} position={[-0.5 + i * 0.135, y + 0.17, 0.22]} castShadow><boxGeometry args={[0.1, 0.32 + hash(i + r * 9) * 0.08, 0.26]} /></mesh>))}
    </group>
    <WallClock3D position={[OX + 1.2, 2.45, -RD / 2 + 0.12]} f={f} speed={2} />
    <FramedArt position={[OX - RW / 2 + 0.12, 1.7, -0.8]} rotation={[0, Math.PI / 2, 0]} size={[0.8, 1.0]} fallbackColor="#e8c88a" />
    <LeafyBush position={[OX - 2.9, 0, -2.6]} radius={0.38} height={0.95} leaves={260} seed={6} f={f} />
    <PracticalLamp position={[OX + 1.4, 2.6, -0.6]} color="#ffc070" intensity={7} cam={cam} />
    <LightShaft position={[OX - 1.0, 1.3, -2.75]} rotation={[0.5, 0, 0.15]} scale={[1.3, 2.6, 1]} color="#dfeaff" opacity={0.1} />
  </group>);
};

export const SetBefore: React.FC<P> = ({f, cam, tod}) => {
  const zone = cam.x < -20 ? 'office' : cam.x > 20 ? 'street' : 'canyon';
  return (<>
    <SkyDome tod={tod} f={f} cam={cam} />
    {zone === 'canyon' && <ZoneCanyon f={f} />}
    {zone === 'street' && <ZoneStreet f={f} />}
    {zone === 'office' && <ZoneOffice f={f} cam={cam} />}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
