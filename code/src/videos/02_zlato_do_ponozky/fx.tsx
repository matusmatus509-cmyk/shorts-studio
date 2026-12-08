// Small shared 3D pieces for 02_zlato_do_ponozky: textured boxes, glows, fire, candle, snowfall, sky, smoke, coins, the bag of gold.
// Everything is a pure function of the frame (deterministic for Remotion workers).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {useAiTexture, useCutoutAiTexture} from '../../engine/look/aiTexture';
import {boxUVs} from '../../engine/look/paint';
import {rng} from '../../engine/look/util';

export type V3 = [number, number, number];
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const A = (p: string) => `assets/02_zlato_do_ponozky/${p}`;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const faceY = (p: V3, cam: THREE.Vector3) => Math.atan2(cam.x - p[0], cam.z - p[2]);

// ------------------------------------------------------------------ canvas sprites
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  if (typeof document === 'undefined') return null as unknown as THREE.Texture;
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
export const GLOW = canvasTex(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,0.42)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
});
const FLAME = canvasTex(64, 128, (g) => {
  const r = g.createRadialGradient(32, 92, 2, 32, 80, 60);
  r.addColorStop(0, 'rgba(255,248,210,1)'); r.addColorStop(0.35, 'rgba(255,190,80,0.95)'); r.addColorStop(0.7, 'rgba(240,90,30,0.55)'); r.addColorStop(1, 'rgba(200,40,10,0)');
  g.fillStyle = r; g.beginPath(); g.moveTo(32, 2); g.bezierCurveTo(58, 56, 62, 100, 32, 126); g.bezierCurveTo(2, 100, 6, 56, 32, 2); g.fill();
});
const PUFF = canvasTex(64, 64, (g) => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.6, 'rgba(255,255,255,0.35)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
});

/** additive camera-facing glow card */
export const Glow: React.FC<{p: V3; cam: THREE.Vector3; color: string; size: number; opacity?: number}> = ({p, cam, color, size, opacity = 0.6}) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({color, map: GLOW, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}), [color, opacity]);
  const d = Math.hypot(cam.x - p[0], cam.y - p[1], cam.z - p[2]);
  mat.opacity = opacity * cl((d - 0.4) / 1.2);   // fades when the lens comes close (no white veil on inserts)
  return <mesh position={p} rotation={[0, faceY(p, cam), 0]} scale={size} material={mat}><planeGeometry args={[1, 1]} /></mesh>;
};

// ------------------------------------------------------------------ textured box (Nano Banana texture, metric UVs)
/** box with metre UVs and a Nano Banana seamless texture; tile = [width, height] in metres of one texture repeat */
export const TexBox: React.FC<{tex: string; tile: [number, number]; size: V3; position?: V3; rotation?: V3; color?: string; seed?: number; cast?: boolean}> =
  ({tex, tile, size, position = [0, 0, 0], rotation = [0, 0, 0], color = '#ffffff', seed = 1, cast = true}) => {
    const map = useAiTexture(A(tex), {repeat: [1 / tile[0], 1 / tile[1]], fallback: '#8a7a6a'});
    const mat = useMemo(() => lookToon({map, color}), [map, color]);
    const geo = useMemo(() => { const g = new THREE.BoxGeometry(...size); boxUVs(g, size[0], size[1], size[2], rng(seed * 31 + 7)); return g; }, [size[0], size[1], size[2], seed]);
    return <mesh geometry={geo} material={mat} position={position} rotation={rotation} castShadow={cast} receiveShadow />;
  };
/** flat textured ground plane (rotated to lie on y) with metre UVs */
export const TexGround: React.FC<{tex: string; tile: number; size: [number, number]; position: V3; color?: string}> = ({tex, tile, size, position, color = '#ffffff'}) => {
  const map = useAiTexture(A(tex), {repeat: [1 / tile, 1 / (tile * 16 / 9)], fallback: '#cfd6e4'});
  const mat = useMemo(() => lookToon({map, color}), [map, color]);
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(size[0], size[1]); const uv = g.attributes.uv as THREE.BufferAttribute; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * size[0], uv.getY(k) * size[1]); return g; }, [size[0], size[1]]);
  return <mesh geometry={geo} material={mat} position={position} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />;
};
export const useToon = (c: string, gloss = 0) => useMemo(() => lookToon({color: c}, gloss), [c, gloss]);

// ------------------------------------------------------------------ fire, candle
export const Fire: React.FC<{p: V3; f: number; cam: THREE.Vector3; scale?: number}> = ({p, f, cam, scale = 1}) => {
  const mats = useMemo(() => [0, 1, 2].map((i) => new THREE.MeshBasicMaterial({map: FLAME, color: ['#fff0c8', '#ffb060', '#ff7a30'][i], transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide})), []);
  const log = useToon('#4a2e20'), ember = useToon('#ff6a24');
  const ry = faceY(p, cam), t = f / 30;
  const fl = (i: number) => 0.82 + 0.18 * Math.sin(t * (9 + i * 2.3) + i * 1.7) + 0.08 * Math.sin(t * 23 + i * 4.1);
  return (<group position={p} scale={scale}>
    {[[-0.18, 0.05, 0.3], [0.15, 0.07, -0.25], [0, 0.13, 0.05]].map(([x, y, r], i) => (
      <mesh key={'l' + i} material={log} position={[x * 0.5, y, 0]} rotation={[0, r * 3, Math.PI / 2]} castShadow><cylinderGeometry args={[0.055, 0.06, 0.62, 8]} /></mesh>))}
    {Array.from({length: 7}, (_, i) => <mesh key={'e' + i} material={ember} position={[(hash(i) - 0.5) * 0.5, 0.02, (hash(i + 9) - 0.5) * 0.3]}><sphereGeometry args={[0.03 + hash(i + 3) * 0.02, 6, 5]} /></mesh>)}
    {[0, 1, 2, 3, 4].map((i) => { const k = i % 3, h = (0.55 - k * 0.12) * fl(i);
      return <mesh key={'f' + i} material={mats[k]} position={[(i - 2) * 0.1, 0.1 + h / 2, 0.02 * i]} rotation={[0, ry + (i - 2) * 0.2, Math.sin(t * 5 + i) * 0.08]} scale={[0.26 - k * 0.04, h, 1]}><planeGeometry args={[1, 1]} /></mesh>; })}
    <pointLight position={[0.15, 0.45, 0]} color="#ff9a48" intensity={5.5 * fl(1)} distance={8} decay={1.4} />
  </group>);
};
export const Candle: React.FC<{p: V3; f: number; cam: THREE.Vector3}> = ({p, f, cam}) => {
  const wax = useToon('#efe3c6'), dish = useToon('#8a6a48');
  const mat = useMemo(() => new THREE.MeshBasicMaterial({map: FLAME, color: '#ffd27a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}), []);
  const t = f / 30, fl = 0.9 + 0.1 * Math.sin(t * 13) + 0.05 * Math.sin(t * 31);
  const fp: V3 = [p[0], p[1] + 0.19, p[2]];
  return (<group>
    <mesh material={dish} position={[p[0], p[1] + 0.01, p[2]]} castShadow><cylinderGeometry args={[0.08, 0.09, 0.02, 16]} /></mesh>
    <mesh material={wax} position={[p[0], p[1] + 0.085, p[2]]} castShadow><cylinderGeometry args={[0.03, 0.032, 0.15, 12]} /></mesh>
    <mesh material={mat} position={fp} rotation={[0, faceY(fp, cam), 0]} scale={[0.045, 0.09 * fl, 1]}><planeGeometry args={[1, 1]} /></mesh>
    <Glow p={fp} cam={cam} color="#ffc06a" size={0.5} opacity={0.45} />
    <pointLight position={[p[0], p[1] + 0.3, p[2]]} color="#ffc070" intensity={2.4 * fl} distance={4} decay={1.5} />
  </group>);
};

// ------------------------------------------------------------------ night sky, snow, smoke
export const MoonAndStars: React.FC<{cam: THREE.Vector3; dir?: V3; dusk?: boolean}> = ({cam, dir = [-0.35, 0.42, -0.84], dusk = false}) => {
  const stars = useMemo(() => {
    const n = 420, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = hash(i) * Math.PI * 2, e = 0.12 + Math.pow(hash(i + 77), 0.7) * 1.3, r = 170; pos[i * 3] = Math.cos(a) * Math.cos(e) * r; pos[i * 3 + 1] = Math.sin(e) * r; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(g, new THREE.PointsMaterial({color: '#f4f2ff', size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: dusk ? 0.35 : 0.85, depthWrite: false}));
  }, [dusk]);
  const moon = useMemo(() => new THREE.MeshBasicMaterial({color: '#f2f0e6', fog: false}), []);
  const halo = useMemo(() => new THREE.MeshBasicMaterial({color: '#9fb4ff', map: GLOW, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}), []);
  const d = new THREE.Vector3(...dir).normalize(), mp = cam.clone().addScaledVector(d, 160);
  const ry = Math.atan2(cam.x - mp.x, cam.z - mp.z);
  return (<group>
    <primitive object={stars} position={[cam.x, cam.y, cam.z]} />
    {!dusk && <mesh material={moon} position={mp} rotation={[0, ry, 0]}><circleGeometry args={[7.5, 48]} /></mesh>}
    {!dusk && <mesh material={halo} position={mp} rotation={[0, ry, 0]} scale={46}><planeGeometry args={[1, 1]} /></mesh>}
  </group>);
};
/** falling snow in a box that travels with the camera (wraps, so it never runs out) */
export const SnowFall: React.FC<{f: number; cam: THREE.Vector3; count?: number; color?: string}> = ({f, cam, count = 1500, color = '#eef2ff'}) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({color, map: GLOW, transparent: true, opacity: 0.9, depthWrite: false, fog: true}), count);
    m.frustumCulled = false; return m;
  }, [count, color]);
  const t = f / 30, B = [26, 16, 26], d = new THREE.Object3D(), ry = 0;
  for (let i = 0; i < count; i++) {
    const wrap = (v: number, s: number, c: number) => c - s / 2 + ((((v - (c - s / 2)) % s) + s) % s);
    const x = wrap(hash(i) * 200 + Math.sin(t * 0.7 + i) * 0.35 + t * 0.25, B[0], cam.x);
    const y = wrap(hash(i + 31) * 200 - t * (0.55 + hash(i + 5) * 0.35), B[1], cam.y + 3);
    const z = wrap(hash(i + 63) * 200 + Math.cos(t * 0.6 + i * 1.3) * 0.3, B[2], cam.z);
    const dist = Math.hypot(x - cam.x, y - cam.y, z - cam.z), s = (0.035 + hash(i + 9) * 0.03) * (dist < 0.6 ? 0 : 1);
    d.position.set(x, Math.max(0.05, y), z); d.rotation.set(0, Math.atan2(cam.x - x, cam.z - z) + ry, 0); d.scale.set(s, s, s); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};
export const Smoke: React.FC<{p: V3; f: number; cam: THREE.Vector3; seed?: number; color?: string}> = ({p, f, cam, seed = 0, color = '#aab4cc'}) => {
  const mats = useMemo(() => Array.from({length: 7}, () => new THREE.MeshBasicMaterial({color, map: PUFF, transparent: true, opacity: 0.4, depthWrite: false, fog: true})), [color]);
  const t = f / 30;
  return (<group>{mats.map((m, i) => {
    const u = ((t / 4.2 + i / mats.length + seed * 0.13) % 1 + 1) % 1, q: V3 = [p[0] + Math.sin(u * 3 + seed) * 0.4 + u * 0.9, p[1] + u * 3.2, p[2] + Math.cos(u * 2 + seed) * 0.3];
    m.opacity = 0.42 * Math.sin(Math.PI * u) * (1 - u * 0.4);
    return <mesh key={i} material={m} position={q} rotation={[0, faceY(q, cam), u * 2]} scale={0.5 + u * 1.6}><planeGeometry args={[1, 1]} /></mesh>;
  })}</group>);
};

// ------------------------------------------------------------------ coins
/** a burst of gold coins from a point at time t0 (seconds): they fly up, spin, fall with gravity and lie on the floor */
export const CoinBurst: React.FC<{o: V3; t0: number; f: number; n?: number; floor?: number; seed?: number}> = ({o, t0, f, n = 22, floor = 0.02, seed = 1}) => {
  const gold = useToon('#e3a92a', 1.2);
  const dt = f / 30 - t0;
  if (dt < 0) return null;
  return (<group>{Array.from({length: n}, (_, i) => {
    const a = (hash(i + seed * 11) - 0.5) * 2.6, v = 1.2 + hash(i + seed * 7) * 1.6, vy = 1.6 + hash(i + 3 + seed) * 1.8;
    const tl = (vy + Math.sqrt(vy * vy + 19.6 * Math.max(0, o[1] - floor))) / 9.8, tx = Math.min(dt, tl), landed = dt >= tl;
    const y = landed ? floor : o[1] + vy * tx - 4.9 * tx * tx;
    const x = o[0] + Math.cos(a) * v * tx * 0.6, z = o[2] + Math.sin(a) * v * tx * 0.6;
    return <mesh key={i} material={gold} position={[x, y, z]} rotation={landed ? [0, a, 0] : [tx * 9 + i, tx * 6, i]} castShadow><cylinderGeometry args={[0.028, 0.028, 0.007, 14]} /></mesh>;
  })}</group>);
};

// ------------------------------------------------------------------ the bag of gold (Nano Banana cut-out, painted like the characters)
export const GoldSack: React.FC<{p: V3; cam: THREE.Vector3; f: number; size?: number; spin?: number}> = ({p, cam, f, size = 0.36, spin = 0}) => {
  const base = useCutoutAiTexture(A('decal_gold_sack.jpg'), {tolerance: 30, fallback: '#b89a6a'});
  const map = useMemo(() => { const t = base.clone(); t.repeat.set(0.86, 0.63); t.offset.set(0.07, 0.185); t.needsUpdate = true; return t; }, [base]);
  const mat = useMemo(() => lookToon({map, color: '#ffffff', transparent: true, alphaTest: 0.45, side: THREE.DoubleSide}), [map]);
  const glow = useMemo(() => new THREE.MeshBasicMaterial({color: '#ffcf6a', map: GLOW, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}), []);
  const t = f / 30;
  return (<group position={p}>
    <mesh material={glow} rotation={[0, faceY(p, cam), 0]} scale={size * 2.4}><planeGeometry args={[1, 1]} /></mesh>
    <mesh material={mat} rotation={[0, faceY(p, cam), Math.sin(t * 9) * 0.12 + spin]} scale={[size, size * 1.12, 1]} castShadow><planeGeometry args={[1, 1]} /></mesh>
  </group>);
};

// ------------------------------------------------------------------ dust puff (soft, small, fades): the kit's ParticleBurst 'dust' draws big hard white lumps that read as rocks in an insert
/** a burst of soft dust puffs from a point at time t0 (seconds): they drift outward + up, grow and fade out in `life` seconds */
export const DustPuff: React.FC<{o: V3; t0: number; f: number; cam: THREE.Vector3; n?: number; reach?: number; color?: string; life?: number; size?: number}> =
  ({o, t0, f, cam, n = 9, reach = 0.3, color = '#cdbfae', life = 1.1, size = 0.16}) => {
    const mats = useMemo(() => Array.from({length: n}, () => new THREE.MeshBasicMaterial({color, map: PUFF, transparent: true, opacity: 0, depthWrite: false, fog: true})), [n, color]);
    const dt = f / 30 - t0;
    if (dt < 0 || dt > life) return null;
    const u = dt / life;
    return (<group>{mats.map((m, i) => {
      const a = hash(i + 5) * Math.PI * 2, sp = 0.4 + hash(i + 17) * 0.6, e = 1 - (1 - u) * (1 - u);
      const q: V3 = [o[0] + Math.cos(a) * reach * sp * e, o[1] + 0.05 + (0.12 + hash(i + 29) * 0.2) * e, o[2] + Math.sin(a) * reach * sp * e];
      m.opacity = 0.5 * (1 - u) * Math.min(1, dt * 12);
      return <mesh key={i} material={m} position={q} rotation={[0, faceY(q, cam), a + u]} scale={size * (0.6 + 1.6 * e) * (0.7 + hash(i + 41) * 0.6)}><planeGeometry args={[1, 1]} /></mesh>;
    })}</group>);
  };
