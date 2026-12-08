// WorldFXKit — High-craft 3D environment & kinetic FX primitives inspired by top viral animated shorts.
// Deterministic (pure functions of frame `f` — zero physics jitter, 100% Remotion-safe!).
// Uses `lookToon` so every surface integrates with the Premium Light ramp, macro variation, AO, and InkPass outlines.
import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { LOOK_SKY, lookToon, type Tod } from '../../look/look';

export type V3 = [number, number, number];

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

/** 360° painted sky dome + drifting 3D cel-shaded cloud clusters.
 *  ALWAYS pass `cam` so ONE single SkyDome follows the camera across all zones — ZERO sky seams or overlapping sky cylinders! */
export const SkyDome: React.FC<{
  tod: Tod;
  f: number;
  cam?: THREE.Vector3;
  radius?: number;
  cloudCount?: number;
  windSpeed?: number;
}> = ({ tod, f, cam, radius = 190, cloudCount = 16, windSpeed = 0.035 }) => {
  const skyTex = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const S = LOOK_SKY[tod] ?? LOOK_SKY.day;
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 512;
    const g = c.getContext('2d')!;
    const gr = g.createLinearGradient(0, 0, 0, 512);
    for (const [stop, col] of S.stops) gr.addColorStop(stop, col);
    g.fillStyle = gr;
    g.fillRect(0, 0, 32, 512);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  }, [tod]);

  const clouds = useMemo(() => {
    const out: { a0: number; y: number; dist: number; sc: number; puffs: [number, number, number, number][] }[] = [];
    for (let i = 0; i < cloudCount; i++) {
      const a0 = (i / cloudCount) * Math.PI * 2 + hash(i * 7 + 1) * 0.35;
      const y = 20 + hash(i * 13 + 2) * 26;
      const dist = radius * (0.62 + hash(i * 19 + 3) * 0.22);
      const sc = 3.2 + hash(i * 23 + 4) * 4.5;
      const puffs: [number, number, number, number][] = [
        [0, 0, 0, 1.0],
        [-1.1, -0.18, 0.2, 0.72],
        [1.15, -0.15, -0.15, 0.78],
        [0.35, 0.38, 0.1, 0.68],
      ];
      out.push({ a0, y, dist, sc, puffs });
    }
    return out;
  }, [cloudCount, radius]);

  const cloudCol = tod === 'night' ? '#4a5a8a' : tod === 'dusk' ? '#e8b0a4' : tod === 'golden' ? '#ffd9ba' : '#ffffff';
  const cloudMat = useMemo(() => lookToon({ color: cloudCol }), [cloudCol]);
  const cx = cam ? cam.x : 0;
  const cz = cam ? cam.z : 0;

  return (
    <group position={[cx, 0, cz]}>
      {skyTex && (
        <mesh scale={[-1, 1, 1]}>
          <sphereGeometry args={[radius, 32, 24]} />
          <meshBasicMaterial map={skyTex} side={THREE.BackSide} fog={false} depthWrite={false} />
        </mesh>
      )}
      {clouds.map((cl, i) => {
        const a = cl.a0 + (f / 30) * windSpeed * (0.04 + (i % 3) * 0.012);
        const x = Math.cos(a) * cl.dist;
        const z = Math.sin(a) * cl.dist;
        return (
          <group key={i} position={[x, cl.y, z]} rotation={[0, -a + Math.PI / 2, 0]} scale={[cl.sc * 1.45, cl.sc * 0.62, cl.sc * 0.8]}>
            {cl.puffs.map(([px, py, pz, r], j) => (
              <mesh key={j} position={[px, py, pz]} material={cloudMat}>
                <icosahedronGeometry args={[r, 2]} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/** Instanced 3D swaying grass blades — lush foreground depth in low-angle shots with continuous breeze motion! */
export const GrassField: React.FC<{
  f: number;
  center?: V3;
  area?: [number, number]; // [width X, depth Z]
  count?: number;
  bladeHeight?: number;
  color?: string;
  seed?: number;
  excludeRoadX?: [number, number]; // optional [minX, maxX] strip to leave bare for a road/path
}> = ({
  f,
  center = [0, 0, 0],
  area = [16, 24],
  count = 900,
  bladeHeight = 0.34,
  color = '#5ea83b',
  seed = 101,
  excludeRoadX,
}) => {
  // v3 (frame audit): 4-sided cones read as green SPIKES / plastic needles. Now: curved, tapered flat blades (5 segments,
  // double-sided) grown in CLUMPS that splay outward, darker at the root, 4-tone colour variation per blade, bend with the wind.
  const geo = useMemo(() => bladeGeometry(), []);
  const mat = useMemo(() => {
    const m = lookToon({ color: '#ffffff', side: THREE.DoubleSide, vertexColors: true });
    return m;
  }, []);
  const tones = useMemo(() => {
    const base = new THREE.Color(color);
    const hsl = { h: 0, s: 0, l: 0 };
    base.getHSL(hsl);
    return [
      base.clone(),
      new THREE.Color().setHSL(hsl.h + 0.02, Math.min(1, hsl.s * 1.05), Math.min(0.75, hsl.l * 1.22)),   // sunlit tips
      new THREE.Color().setHSL(hsl.h - 0.03, hsl.s * 0.9, hsl.l * 0.78),                                  // shaded
      new THREE.Color().setHSL(hsl.h - 0.07, hsl.s * 0.75, hsl.l * 1.05),                                 // dry / yellowish
    ];
  }, [color]);

  const blades = useMemo(() => {
    const arr: { x: number; z: number; h: number; ry: number; lean: number; ph: number; tone: number }[] = [];
    const perClump = 9;
    let k = 0;
    while (arr.length < count && k < count * 4) {
      k++;
      const cx = center[0] + (hash(seed + k * 3.1) - 0.5) * area[0];
      const cz = center[2] + (hash(seed + k * 7.3) - 0.5) * area[1];
      if (excludeRoadX && cx > excludeRoadX[0] && cx < excludeRoadX[1]) continue;
      const ch = bladeHeight * (0.6 + hash(seed + k * 11.7) * 0.8);
      const n = Math.max(3, Math.round(perClump * (0.5 + hash(seed + k * 5.9))));
      for (let j = 0; j < n && arr.length < count; j++) {
        const a = hash(seed + k * 13.1 + j * 1.7) * Math.PI * 2;
        const rr = 0.05 * hash(seed + k * 3.3 + j * 2.9);
        arr.push({
          x: cx + Math.cos(a) * rr,
          z: cz + Math.sin(a) * rr,
          h: ch * (0.7 + hash(seed + k * 17.1 + j) * 0.5),
          ry: a + (hash(seed + j * 9.1 + k) - 0.5) * 0.8,
          lean: 0.15 + hash(seed + k * 2.3 + j * 4.1) * 0.45,   // splay outward from the clump centre
          ph: hash(seed + k * 23.3 + j) * Math.PI * 2,
          tone: Math.floor(hash(seed + k * 29.7 + j * 3.1) * 4),
        });
      }
    }
    return arr;
  }, [center, area, count, bladeHeight, seed, excludeRoadX]);

  // the instance colours must exist BEFORE the first compile (three picks USE_INSTANCING_COLOR at compile time)
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(geo, mat, Math.max(1, blades.length));
    blades.forEach((b, i) => m.setColorAt(i, tones[b.tone]));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    return m;
  }, [geo, mat, blades, tones]);

  // matrices are written during render (pure function of f), so the frame Remotion captures is always the right one
  useMemo(() => {
    const m = mesh;
    const dummy = new THREE.Object3D();
    const t = f / 30;
    for (let i = 0; i < blades.length; i++) {
      const b = blades[i];
      const gust = Math.sin(t * 1.3 + b.x * 0.35 + b.z * 0.2) * 0.5 + 0.5;
      const sway = (Math.sin(t * 2.6 + b.x * 0.9 + b.ph) * 0.08 + 0.06) * (0.6 + gust);
      dummy.position.set(b.x, center[1], b.z);
      dummy.rotation.set(0, b.ry, 0);
      dummy.rotateX(b.lean + sway);
      dummy.scale.set(1, b.h, 1);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [f, blades, center, mesh]);

  return <primitive object={mesh} />;
};

/** one grass blade, 1 m tall: 5 segments, tapered to a point, curved forward (+z), vertex colour dark root -> light tip */
function bladeGeometry() {
  const seg = 5, w0 = 0.022, pos: number[] = [], colr: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const v = i / seg, w = w0 * (1 - v * 0.92), y = v, z = v * v * 0.28;
    pos.push(-w, y, z, w, y, z);
    const c = 0.42 + 0.58 * Math.pow(v, 0.7);
    colr.push(c, c, c, c, c, c);
    if (i < seg) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Multi-cluster sculpted 3D cel-shaded tree with 3-tone organic foliage & gnarled branches (NEVER bare cones or smooth balls!). */
export const SculptedTree: React.FC<{
  position?: V3;
  scale?: number;
  f?: number;
  trunkColor?: string;
  leafColor?: string;
  leafHighlight?: string;
  leafShadow?: string;
  stumpOnly?: boolean;
  fallAngle?: number; // radians (0 = upright, Math.PI/2 = chopped down!)
}> = ({
  position = [0, 0, 0],
  scale = 1,
  f = 0,
  trunkColor = '#5e432c',
  leafColor = '#4f8f34',
  leafHighlight = '#75b543',
  leafShadow = '#346628',
  stumpOnly = false,
  fallAngle = 0,
}) => {
  const trunkMat = useMemo(() => lookToon({ color: trunkColor }), [trunkColor]);
  const cutWoodMat = useMemo(() => lookToon({ color: '#dfc08e' }), []);
  const leafMid = useMemo(() => lookToon({ color: leafColor }), [leafColor]);
  const leafHi = useMemo(() => lookToon({ color: leafHighlight }), [leafHighlight]);
  const leafLo = useMemo(() => lookToon({ color: leafShadow }), [leafShadow]);
  const sway = Math.sin((f / 30) * 1.6) * 0.02;

  // 14 layered irregular foliage clusters across 3 tonal bands (sunlit crown, mid body, shaded underside)
  const clusters: [V3, number, number][] = [
    [[0, 4.7, 0.05], 1.15, 2],
    [[-0.75, 4.3, 0.45], 0.95, 2],
    [[0.85, 4.35, -0.35], 0.98, 2],
    [[0.2, 4.1, 0.95], 0.85, 2],
    [[0, 3.8, 0], 1.4, 1],
    [[-1.25, 3.45, 0.25], 1.08, 1],
    [[1.25, 3.5, -0.2], 1.12, 1],
    [[0.4, 3.4, 1.15], 0.95, 1],
    [[-0.45, 3.45, -1.1], 1.0, 1],
    [[-1.55, 3.0, -0.45], 0.82, 0],
    [[1.45, 3.05, 0.55], 0.85, 0],
    [[-0.6, 2.9, 0.85], 0.78, 0],
    [[0.55, 2.95, -0.9], 0.8, 0],
    [[0, 2.85, 0.1], 0.95, 0],
  ];

  return (
    <group position={position} scale={scale}>
      {/* Flared roots + stump base */}
      <mesh position={[0, 0.28, 0]} material={trunkMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.36, 0.56, 0.56, 9]} />
      </mesh>
      {stumpOnly && (
        <mesh position={[0, 0.565, 0]} rotation={[-Math.PI / 2, 0, 0]} material={cutWoodMat} receiveShadow>
          <circleGeometry args={[0.35, 12]} />
        </mesh>
      )}

      {/* Upper trunk + forked limbs + multi-tone faceted foliage */}
      {!stumpOnly && (
        <group position={[0, 0.52, 0]} rotation={[0, 0, fallAngle + sway]}>
          <mesh position={[0, 1.45, 0]} material={trunkMat} castShadow receiveShadow>
            <cylinderGeometry args={[0.24, 0.36, 2.9, 9]} />
          </mesh>
          <mesh position={[-0.6, 2.35, 0.15]} rotation={[0.1, 0, 0.68]} material={trunkMat} castShadow>
            <cylinderGeometry args={[0.09, 0.17, 1.45, 7]} />
          </mesh>
          <mesh position={[0.62, 2.4, -0.12]} rotation={[-0.08, 0, -0.65]} material={trunkMat} castShadow>
            <cylinderGeometry args={[0.09, 0.17, 1.45, 7]} />
          </mesh>
          <mesh position={[0.1, 2.55, 0.52]} rotation={[0.62, 0, 0.1]} material={trunkMat} castShadow>
            <cylinderGeometry args={[0.08, 0.14, 1.15, 7]} />
          </mesh>
          {clusters.map(([p, r, tone], i) => (
            <mesh
              key={i}
              position={[p[0], p[1] - 0.52, p[2]]}
              rotation={[hash(i * 3) * 3, hash(i * 5) * 3, hash(i * 7) * 3]}
              material={tone === 2 ? leafHi : tone === 1 ? leafMid : leafLo}
              castShadow
              receiveShadow
            >
              <dodecahedronGeometry args={[r, 1]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

/** Faceted sculpted 3D rock/boulder (for caves, cliffs, gardens — NEVER use smooth untextured sphereGeometry for rocks!). */
export const FacetedRock: React.FC<{
  position: V3;
  scale?: V3;
  rotation?: V3;
  color?: string;
  map?: THREE.Texture | null;
}> = ({ position, scale = [1, 0.85, 1], rotation = [0.2, 0.5, 0.1], color = '#7b7468', map = null }) => {
  const mat = useMemo(() => lookToon({ color, ...(map ? { map } : {}) }), [color, map]);
  return (
    <mesh position={position} scale={scale} rotation={rotation} material={mat} castShadow receiveShadow>
      <dodecahedronGeometry args={[1, 1]} />
    </mesh>
  );
};

/** Chasing glowing marquee bulbs — real emissive meshes that trigger clean LOOK_BLOOM without milky haze! */
export const MarqueeBulbs: React.FC<{
  points: V3[];
  f: number;
  bulbRadius?: number;
  color?: string;
  chaseSpeed?: number; // bulbs per second
}> = ({ points, f, bulbRadius = 0.045, color = '#ffbe44', chaseSpeed = 8 }) => {
  const step = Math.floor((f / 30) * chaseSpeed);
  return (
    <group>
      {points.map((p, i) => {
        const lit = (i + step) % 3 !== 0;
        return (
          <mesh key={i} position={p}>
            <sphereGeometry args={[bulbRadius, 8, 8]} />
            <meshStandardMaterial
              color={lit ? '#fff6d6' : '#6b4c28'}
              emissive={lit ? color : '#000000'}
              emissiveIntensity={lit ? 3.2 : 0}
              roughness={0.3}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/** Deterministic 3D Rain Field for stormy night POV / exterior scenes! */
export const RainField: React.FC<{
  f: number;
  center?: V3;
  area?: [number, number, number];
  count?: number;
  speed?: number;
  color?: string;
}> = ({ f, center = [0, 4, 0], area = [14, 10, 18], count = 320, speed = 16, color = '#adc8ff' }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.CylinderGeometry(0.006, 0.006, 0.42, 4), []);
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.45, depthWrite: false, fog: false }),
    [color]
  );

  const drops = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (hash(i * 5.1 + 1) - 0.5) * area[0],
        y0: hash(i * 9.7 + 2) * area[1],
        z: (hash(i * 13.3 + 3) - 0.5) * area[2],
      })),
    [count, area]
  );

  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    const dummy = new THREE.Object3D();
    const t = f / 30;
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      const y = ((d.y0 - t * speed) % area[1] + area[1]) % area[1];
      dummy.position.set(center[0] + d.x, center[1] - area[1] / 2 + y, center[2] + d.z);
      dummy.rotation.set(0, 0, 0.12);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [f, drops, center, area, speed]);

  return <instancedMesh ref={ref} args={[geo, mat, drops.length]} />;
};

/** Deterministic Impact / Comedy Particle Burst (dust puffs, sparks, flying wood chips, or raining cash!). */
export const ParticleBurst: React.FC<{
  f: number;
  startFrame: number;
  origin: V3;
  kind?: 'dust' | 'sparks' | 'chips' | 'cash';
  count?: number;
  spread?: number;
}> = ({ f, startFrame, origin, kind = 'dust', count = 24, spread = 1.8 }) => {
  const dt = (f - startFrame) / 30;
  if (dt < 0 || dt > 2.5) return null;

  const col =
    kind === 'sparks' ? '#ffbe3b' : kind === 'chips' ? '#b88754' : kind === 'cash' ? '#4ca65b' : '#d8ccb8';

  return (
    <group position={origin}>
      {Array.from({ length: count }, (_, i) => {
        const a = hash(i * 7.1) * Math.PI * 2;
        const spd = (0.4 + hash(i * 11.3) * 0.9) * spread;
        const vy = kind === 'cash' ? 1.2 + hash(i * 17.7) * 1.5 : 2.2 + hash(i * 17.7) * 2.4;
        const grav = kind === 'dust' ? 1.2 : kind === 'cash' ? 2.4 : 6.8;
        const x = Math.cos(a) * spd * dt;
        const z = Math.sin(a) * spd * dt;
        const y = Math.max(0.03, vy * dt - 0.5 * grav * dt * dt);
        const sc = kind === 'dust' ? (0.18 + dt * 0.45) * Math.max(0, 1 - dt / 1.8) : Math.max(0.01, 1 - dt / 2.2);
        return (
          <mesh key={i} position={[x, y, z]} rotation={[dt * 5 + i, dt * 3, i]} scale={sc}>
            {kind === 'cash' ? (
              <boxGeometry args={[0.18, 0.01, 0.09]} />
            ) : kind === 'dust' ? (
              <icosahedronGeometry args={[1, 1]} />
            ) : (
              <boxGeometry args={[0.08, 0.08, 0.08]} />
            )}
            <meshStandardMaterial
              color={col}
              emissive={kind === 'sparks' ? '#ff9824' : '#000000'}
              emissiveIntensity={kind === 'sparks' ? 2.8 : 0}
              roughness={0.85}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/** 2D HTML Eye-Blink / Tunnel-Vision / Peephole Overlay (render above ThreeCanvas for psychological POV shots!). */
export const EyeTunnelOverlay: React.FC<{
  openness: number; // 0 = shut black, 1 = wide open tunnel, >1.4 = fully cleared off screen
  tint?: string;
}> = ({ openness, tint = '#090b16' }) => {
  if (openness >= 1.45) return null;
  const rx = Math.max(0.01, openness * 52);
  const ry = Math.max(0.01, openness * 68);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        background: `radial-gradient(ellipse ${rx}% ${ry}% at 50% 48%, rgba(0,0,0,0) 62%, ${tint} 82%, ${tint} 100%)`,
      }}
    />
  );
};
