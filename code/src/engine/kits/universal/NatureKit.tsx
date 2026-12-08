// NatureKit (engine v3) - rich, deterministic 3D nature + terrain for EXTERIORS (frame audit: exteriors were a flat lawn with
// green spikes, blob bushes, zig-zag palms and an empty grey road). Everything is real geometry with ink-friendly facets, colour
// variation and cast shadows, built from seeded hashes (identical on every Remotion worker).
//   StrataCliff     layered canyon / cliff wall with ledges, banded rock colours and erosion (Railroads-style canyon)
//   TerrainPatch    gently rolling ground with mottled colour (no more flat single-colour floors)
//   RockScatter     instanced faceted rocks / pebbles / ballast with per-rock colour (foreground richness for low cameras)
//   MesaRing        distant buttes / hills ring in atmospheric haze (no empty horizon in any direction)
//   PalmTree3D      curved ringed trunk + drooping fronds with leaflets
//   LeafyBush       foliage made of hundreds of small leaves on a clump (not smooth blobs)
//   PineTree3D      jagged tiered conifer
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type V3 = [number, number, number];
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };
/** smooth 2D value noise + fbm (deterministic) */
const vn = (x: number, y: number, s: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const h = (i: number, j: number) => hash(i * 57.13 + j * 311.71 + s * 13.37);
  return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v;
};
const fbm = (x: number, y: number, s: number, oct = 4) => { let a = 0.5, f = 1, t = 0, w = 0; for (let i = 0; i < oct; i++) { t += vn(x * f, y * f, s + i) * a; w += a; a *= 0.5; f *= 2.03; } return t / w; };
const C = (h: string) => new THREE.Color(h);

// ------------------------------------------------------------------ StrataCliff
/** A cliff / canyon wall facing +z (local). Horizontal rock strata with ledges, colour bands and vertical erosion gullies.
 *  palette: bottom -> top bands. size [width, height]; depth = how far the relief pushes out (m). */
export const StrataCliff: React.FC<{
  position?: V3; rotation?: V3; size?: [number, number]; depth?: number; seed?: number;
  palette?: string[]; bands?: number; res?: [number, number];
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], size = [40, 18], depth = 2.2, seed = 3,
  palette = ['#9c4a2e', '#c8643a', '#e08a4c', '#b85434', '#d9774a', '#f0a868', '#a9523a'], bands = 9, res = [120, 60]}) => {
  const geo = useMemo(() => {
    const [w, h] = size, g = new THREE.PlaneGeometry(w, h, res[0], res[1]);
    g.translate(0, h / 2, 0);
    const p = g.attributes.position as THREE.BufferAttribute, col: number[] = [], pal = palette.map(C);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), yn = y / h;
      const band = yn * bands + fbm(x * 0.05, 0.5, seed) * 1.2;
      const step = Math.floor(band), frac = band - step;
      // ledges: each band bulges out at its bottom, recedes toward its top (stepped profile) + erosion gullies
      const ledge = (1 - Math.pow(frac, 0.6)) * 0.55;
      const gully = Math.pow(fbm(x * 0.18, 3.1, seed + 7, 3), 2.2) * 1.4;
      const rough = fbm(x * 0.6, y * 0.6, seed + 2, 3) * 0.5;
      const top = 1 - Math.pow(Math.max(0, yn - 0.88) / 0.12, 2) * 0.6;   // rounded cap
      p.setZ(i, (ledge + rough - gully) * depth * 0.5 * top);
      const k = pal[((step % pal.length) + pal.length) % pal.length].clone();
      const shade = 0.86 + fbm(x * 0.3, y * 0.9, seed + 11, 3) * 0.28 - (frac > 0.85 ? 0.12 : 0);   // dark band seams
      k.multiplyScalar(shade);
      col.push(k.r, k.g, k.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const fg = g.toNonIndexed(); fg.computeVertexNormals();   // faceted rock (MeshToon has no flatShading)
    return fg;
  }, [size[0], size[1], depth, seed, bands, res[0], res[1], palette.join()]);
  const mat = useMemo(() => lookToon({color: '#ffffff', vertexColors: true}), []);
  return <mesh geometry={geo} material={mat} position={position} rotation={rotation} castShadow receiveShadow />;
};

// ------------------------------------------------------------------ TerrainPatch
/** Rolling ground (XZ) with mottled colour. hills = height amplitude (m); flat = radius (m) around `flatAt` kept level for the set. */
export const TerrainPatch: React.FC<{
  position?: V3; size?: [number, number]; hills?: number; seed?: number; colors?: [string, string, string];
  flatAt?: [number, number]; flat?: number; res?: number;
}> = ({position = [0, 0, 0], size = [120, 120], hills = 1.6, seed = 5, colors = ['#c98a52', '#dba36a', '#b47446'], flatAt = [0, 0], flat = 14, res = 90}) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(size[0], size[1], res, res); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute, col: number[] = [], [a, b, c] = colors.map(C);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x - flatAt[0], z - flatAt[1]);
      const k = THREE.MathUtils.smoothstep(d, flat, flat * 2.2);
      p.setY(i, (fbm(x * 0.03, z * 0.03, seed) - 0.45) * hills * 2 * k - 0.02);
      const n = fbm(x * 0.12, z * 0.12, seed + 4, 3), m = fbm(x * 0.6, z * 0.6, seed + 9, 2);
      const q = a.clone().lerp(b, n).lerp(c, Math.max(0, m - 0.55) * 1.6);
      col.push(q.r, q.g, q.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }, [size[0], size[1], hills, seed, colors.join(), flatAt[0], flatAt[1], flat, res]);
  const mat = useMemo(() => lookToon({color: '#ffffff', vertexColors: true}), []);
  return <mesh geometry={geo} material={mat} position={position} receiveShadow />;
};

// ------------------------------------------------------------------ RockScatter
/** Instanced faceted rocks in an area (XZ). Use small sizes for gravel / ballast, big for boulders. */
export const RockScatter: React.FC<{
  center?: V3; area?: [number, number]; count?: number; size?: [number, number]; seed?: number;
  colors?: string[]; flatten?: number; avoid?: (x: number, z: number) => boolean;
}> = ({center = [0, 0, 0], area = [8, 8], count = 300, size = [0.05, 0.18], seed = 9,
  colors = ['#8a6a58', '#a7826a', '#6e5648', '#c09a7e', '#7d7a74'], flatten = 0.55, avoid}) => {
  const mesh = useMemo(() => {
    // smooth pebble (merged detail-1 icosahedron, displaced): facetted detail-0 rocks were outlined on every facet by the ink pass = crumpled paper
    const g0 = new THREE.IcosahedronGeometry(1, 1); g0.deleteAttribute('normal'); g0.deleteAttribute('uv');
    const base = mergeVertices(g0), p = base.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const k = 0.8 + fbm(p.getX(i) * 1.3 + seed, p.getZ(i) * 1.3 + p.getY(i), seed, 2) * 0.4; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
    base.computeVertexNormals();
    const mat = lookToon({color: '#ffffff'});
    const m = new THREE.InstancedMesh(base, mat, count), d = new THREE.Object3D(), pal = colors.map(C);
    let n = 0;
    for (let k = 0; n < count && k < count * 4; k++) {
      const x = center[0] + (hash(seed + k * 1.31) - 0.5) * area[0], z = center[2] + (hash(seed + k * 2.71) - 0.5) * area[1];
      if (avoid && avoid(x, z)) continue;
      const s = size[0] + Math.pow(hash(seed + k * 4.13), 2.2) * (size[1] - size[0]);
      d.position.set(x, center[1] + s * flatten * 0.35, z);
      d.rotation.set(hash(k * 5.1) * 6, hash(k * 6.3) * 6, hash(k * 7.7) * 6);
      d.scale.set(s * (0.8 + hash(k * 8.9) * 0.5), s * flatten, s * (0.8 + hash(k * 9.7) * 0.5));
      d.updateMatrix(); m.setMatrixAt(n, d.matrix);
      m.setColorAt(n, pal[Math.floor(hash(k * 11.3 + seed) * pal.length)].clone().multiplyScalar(0.85 + hash(k * 12.7) * 0.3));
      n++;
    }
    m.count = n; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    return m;
  }, [center.join(), area.join(), count, size.join(), seed, colors.join(), flatten]);
  return <primitive object={mesh} />;
};

// ------------------------------------------------------------------ MesaRing
/** A ring of distant buttes / hills around `center` so no camera direction shows an empty horizon. Fog does the haze. */
export const MesaRing: React.FC<{center?: V3; radius?: number; count?: number; height?: [number, number]; color?: string; seed?: number; kind?: 'mesa' | 'hills'}> =
  ({center = [0, 0, 0], radius = 120, count = 18, height = [8, 22], color = '#c98a64', seed = 21, kind = 'mesa'}) => {
  const items = useMemo(() => Array.from({length: count}, (_, i) => {
    const a = (i / count) * Math.PI * 2 + hash(i + seed) * 0.25, r = radius * (0.9 + hash(i * 3 + seed) * 0.25);
    return {x: center[0] + Math.cos(a) * r, z: center[2] + Math.sin(a) * r, h: height[0] + hash(i * 7 + seed) * (height[1] - height[0]), w: 10 + hash(i * 11 + seed) * 22, ry: hash(i * 13) * 3};
  }), [center.join(), radius, count, height.join(), seed]);
  const mat = useMemo(() => lookToon({color}), [color]);
  const capMat = useMemo(() => lookToon({color: new THREE.Color(color).multiplyScalar(1.12).getStyle()}), [color]);
  return (<group>{items.map((m, i) => kind === 'mesa' ? (
    <group key={i} position={[m.x, 0, m.z]} rotation={[0, m.ry, 0]}>
      <mesh material={mat} position={[0, m.h * 0.5, 0]}><cylinderGeometry args={[m.w * 0.42, m.w * 0.62, m.h, 7, 1]} /></mesh>
      <mesh material={capMat} position={[0, m.h + 0.4, 0]}><cylinderGeometry args={[m.w * 0.45, m.w * 0.42, 0.8, 7, 1]} /></mesh>
      <mesh material={mat} position={[0, 0.8, 0]}><cylinderGeometry args={[m.w * 0.75, m.w, 1.6, 7, 1]} /></mesh>
    </group>) : (
    <mesh key={i} material={mat} position={[m.x, -m.h * 0.25, m.z]} scale={[m.w * 0.8, m.h, m.w * 0.6]}><sphereGeometry args={[1, 9, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
  ))}</group>);
};

// ------------------------------------------------------------------ foliage
/** one leaf (diamond, slightly folded) of unit length along +y */
const leafGeo = (() => { const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -0.32, 0.45, 0.06, 0, 1, 0, 0.32, 0.45, 0.06], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return g; })();

/** Bush / tree crown made of many small leaves on an irregular clump (reads as foliage, catches the ink pass, never a blob). */
export const LeafyBush: React.FC<{position?: V3; radius?: number; height?: number; leaves?: number; colors?: string[]; seed?: number; leafSize?: number; f?: number}> =
  ({position = [0, 0, 0], radius = 0.7, height = 0.9, leaves = 420, colors = ['#3f7a2e', '#5c9a38', '#2f5e26', '#7ab446'], seed = 4, leafSize = 0.16, f = 0}) => {
  const core = useMemo(() => lookToon({color: new THREE.Color(colors[2] ?? colors[0]).multiplyScalar(0.8).getStyle()}), [colors.join()]);
  const mesh = useMemo(() => {
    const mat = lookToon({color: '#ffffff', side: THREE.DoubleSide});
    const m = new THREE.InstancedMesh(leafGeo, mat, leaves), d = new THREE.Object3D(), pal = colors.map(C), up = new THREE.Vector3();
    for (let i = 0; i < leaves; i++) {
      const u = hash(seed + i * 1.7), v = hash(seed + i * 2.9), th = u * Math.PI * 2, ph = Math.acos(1 - 2 * v * 0.92);
      const lump = 0.82 + fbm(Math.cos(th) * 2 + 3, Math.sin(th) * 2 + ph, seed, 2) * 0.4;
      const n = new THREE.Vector3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
      d.position.set(n.x * radius * lump, height * 0.5 + n.y * height * 0.5 * lump, n.z * radius * lump);
      up.copy(n).add(new THREE.Vector3(hash(i * 3.1) - 0.5, 0.6, hash(i * 4.3) - 0.5)).normalize();
      d.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up); d.rotateY(hash(i * 5.9) * 6.28);
      d.scale.setScalar(leafSize * (0.7 + hash(i * 6.7) * 0.6)); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
      const top = Math.max(0, n.y);   // sunlit top leaves lighter
      m.setColorAt(i, pal[Math.floor(hash(i * 8.3 + seed) * pal.length)].clone().multiplyScalar(0.85 + top * 0.3));
    }
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; if (m.instanceColor) m.instanceColor.needsUpdate = true;
    return m;
  }, [radius, height, leaves, colors.join(), seed, leafSize]);
  const sway = Math.sin(f / 30 * 1.4 + seed) * 0.015;
  return (<group position={position} rotation={[0, 0, sway]}>
    <mesh material={core} position={[0, height * 0.48, 0]} scale={[radius * 0.86, height * 0.44, radius * 0.86]} castShadow receiveShadow><icosahedronGeometry args={[1, 1]} /></mesh>
    <primitive object={mesh} />
  </group>);
};

/** Palm: curved, ringed trunk + 9 drooping fronds with leaflets. lean = trunk curve (m at the top). */
export const PalmTree3D: React.FC<{position?: V3; height?: number; lean?: number; ry?: number; f?: number; seed?: number; trunk?: string; frond?: string}> =
  ({position = [0, 0, 0], height = 6.5, lean = 0.9, ry = 0, f = 0, seed = 1, trunk = '#8a6a4c', frond = '#4e8a34'}) => {
  const trunkGeo = useMemo(() => {
    const pts = Array.from({length: 10}, (_, i) => { const t = i / 9; return new THREE.Vector3(lean * t * t, height * t, 0); });
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.17, 7, false);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), ring = 1 + 0.12 * Math.max(0, Math.sin(y * 9.0)); const t = y / height, r = (1.35 - t * 0.5) * ring;
      const cx = lean * t * t; p.setX(i, cx + (p.getX(i) - cx) * r); p.setZ(i, p.getZ(i) * r); }
    g.computeVertexNormals(); return g;
  }, [height, lean]);
  const trunkMat = useMemo(() => lookToon({color: trunk}), [trunk]);
  const frondGeo = useMemo(() => {   // one frond: a drooping spine with leaflets on both sides, length 3.2 m
    const pos: number[] = [], idx: number[] = []; const L = 3.2, N = 14;
    const spine = (t: number) => new THREE.Vector3(0, Math.sin(t * Math.PI * 0.55) * 0.9 - t * t * 1.6, t * L);
    for (let i = 0; i < N; i++) {
      const t = (i + 0.5) / N, p0 = spine(t), len = 0.75 * Math.sin(Math.PI * Math.min(1, t * 1.1)) + 0.1;
      for (const s of [-1, 1]) { const b = pos.length / 3;
        pos.push(p0.x, p0.y, p0.z, p0.x + s * len, p0.y - len * 0.55, p0.z + 0.16, p0.x + s * len * 0.92, p0.y - len * 0.5, p0.z + 0.34, p0.x, p0.y, p0.z + 0.2);
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }, []);
  const frondMat = useMemo(() => lookToon({color: frond, side: THREE.DoubleSide}), [frond]);
  const frondMat2 = useMemo(() => lookToon({color: new THREE.Color(frond).multiplyScalar(0.72).getStyle(), side: THREE.DoubleSide}), [frond]);
  const t = f / 30, top: V3 = [lean, height, 0];
  return (<group position={position} rotation={[0, ry, 0]}>
    <mesh geometry={trunkGeo} material={trunkMat} castShadow receiveShadow />
    <group position={top}>
      {Array.from({length: 9}, (_, i) => { const a = (i / 9) * Math.PI * 2 + hash(seed + i) * 0.4, sw = Math.sin(t * 1.7 + i) * 0.04;
        return <mesh key={i} geometry={frondGeo} material={i % 3 ? frondMat : frondMat2} rotation={[-0.15 + hash(i * 3 + seed) * 0.35 + sw, a, 0]} scale={0.85 + hash(i * 5 + seed) * 0.3} castShadow />; })}
      <mesh material={trunkMat} position={[0, -0.1, 0]}><icosahedronGeometry args={[0.32, 0]} /></mesh>
    </group>
  </group>);
};

/** Conifer: 6 jagged tiers (13-sided, alternating radius) + trunk. */
export const PineTree3D: React.FC<{position?: V3; height?: number; seed?: number; color?: string}> = ({position = [0, 0, 0], height = 7, seed = 2, color = '#2f5a3a'}) => {
  const tierGeo = useMemo(() => { const g = new THREE.ConeGeometry(1, 1, 14, 1, false); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { const k = i % 2 ? 1.12 : 0.82; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, p.getY(i) - (i % 2 ? 0.08 : 0)); }
    g.computeVertexNormals(); return g; }, []);
  const m1 = useMemo(() => lookToon({color}), [color]);
  const m2 = useMemo(() => lookToon({color: new THREE.Color(color).multiplyScalar(1.25).getStyle()}), [color]);
  const tm = useMemo(() => lookToon({color: '#5a3f2c'}), []);
  return (<group position={position}>
    <mesh material={tm} position={[0, height * 0.12, 0]} castShadow><cylinderGeometry args={[0.12, 0.18, height * 0.24, 7]} /></mesh>
    {Array.from({length: 6}, (_, i) => { const t = i / 6, r = (1 - t * 0.78) * height * 0.24, y = height * (0.2 + t * 0.66);
      return <mesh key={i} geometry={tierGeo} material={i % 2 ? m2 : m1} position={[0, y, 0]} rotation={[0, hash(i + seed) * 3, 0]} scale={[r, height * 0.24, r]} castShadow receiveShadow />; })}
  </group>);
};
