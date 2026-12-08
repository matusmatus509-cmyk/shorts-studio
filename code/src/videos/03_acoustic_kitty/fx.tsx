// Small shared 3D helpers for 03_acoustic_kitty: Nano Banana textured boxes/ground, glow card, toon material hook, canvas sprites.
// Everything is a pure function of the frame (deterministic for Remotion workers).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {useAiTexture} from '../../engine/look/aiTexture';
import {boxUVs} from '../../engine/look/paint';
import {rng} from '../../engine/look/util';

export type V3 = [number, number, number];
export const A = (p: string) => `assets/03_acoustic_kitty/${p}`;
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const faceY = (p: V3, cam: THREE.Vector3) => Math.atan2(cam.x - p[0], cam.z - p[2]);

export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  if (typeof document === 'undefined') return null as unknown as THREE.Texture;
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
export const GLOW = canvasTex(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,0.42)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
});

/** additive camera-facing glow card (fades when the lens comes close, so inserts never get a white veil) */
export const Glow: React.FC<{p: V3; cam: THREE.Vector3; color: string; size: number; opacity?: number}> = ({p, cam, color, size, opacity = 0.6}) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({color, map: GLOW, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}), [color, opacity]);
  const d = Math.hypot(cam.x - p[0], cam.y - p[1], cam.z - p[2]);
  mat.opacity = opacity * cl((d - 0.4) / 1.2);
  return <mesh position={p} rotation={[0, faceY(p, cam), 0]} scale={size} material={mat}><planeGeometry args={[1, 1]} /></mesh>;
};

/** box with metre UVs and a Nano Banana seamless texture; tile = [width, height] in metres of one texture repeat */
export const TexBox: React.FC<{tex: string; tile: [number, number]; size: V3; position?: V3; rotation?: V3; color?: string; seed?: number; cast?: boolean}> =
  ({tex, tile, size, position = [0, 0, 0], rotation = [0, 0, 0], color = '#ffffff', seed = 1, cast = true}) => {
    const map = useAiTexture(A(tex), {repeat: [1 / tile[0], 1 / tile[1]], fallback: '#8a7a6a'});
    const mat = useMemo(() => lookToon({map, color}), [map, color]);
    const geo = useMemo(() => { const g = new THREE.BoxGeometry(...size); boxUVs(g, size[0], size[1], size[2], rng(seed * 31 + 7)); return g; }, [size[0], size[1], size[2], seed]);
    return <mesh geometry={geo} material={mat} position={position} rotation={rotation} castShadow={cast} receiveShadow />;
  };

/** flat textured ground plane (lies on y) with metre UVs, `tile` metres per repeat */
export const TexGround: React.FC<{tex: string; tile: number; size: [number, number]; position: V3; color?: string}> = ({tex, tile, size, position, color = '#ffffff'}) => {
  const map = useAiTexture(A(tex), {repeat: [1 / tile, 1 / tile], fallback: '#8a8a8a'});
  const mat = useMemo(() => lookToon({map, color}), [map, color]);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(size[0], size[1]); const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * size[0], uv.getY(k) * size[1]);
    return g;
  }, [size[0], size[1]]);
  return <mesh geometry={geo} material={mat} position={position} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />;
};

/** a flat picture plane (decal) showing a Nano Banana image */
export const Decal: React.FC<{tex: string; position: V3; rotation?: V3; size: [number, number]; fallback?: string; color?: string}> = ({tex, position, rotation = [0, 0, 0], size, fallback = '#d8c8a0', color = '#ffffff'}) => {
  const map = useAiTexture(A(tex), {fallback});
  const mat = useMemo(() => new THREE.MeshBasicMaterial({map, color, toneMapped: true}), [map, color]);
  return <mesh position={position} rotation={rotation} material={mat} receiveShadow><planeGeometry args={size} /></mesh>;
};

export const useToon = (c: string, gloss = 0) => useMemo(() => lookToon({color: c}, gloss), [c, gloss]);

/** tiny box helper */
export const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; shadow?: boolean}> = ({p, s, m, r = [0, 0, 0], shadow = true}) => (
  <mesh position={p} rotation={r} material={m} castShadow={shadow} receiveShadow><boxGeometry args={s} /></mesh>
);
export const Cy: React.FC<{p: V3; r0: number; r1?: number; h: number; m: THREE.Material; rot?: V3; seg?: number; shadow?: boolean}> = ({p, r0, r1, h, m, rot = [0, 0, 0], seg = 12, shadow = true}) => (
  <mesh position={p} rotation={rot} material={m} castShadow={shadow} receiveShadow><cylinderGeometry args={[r1 ?? r0, r0, h, seg]} /></mesh>
);
