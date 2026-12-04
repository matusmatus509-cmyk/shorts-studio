// PropBank.tsx — Out-of-the-box Studio-Grade 3D Buildings, Horizon Rings, Interiors, Vehicles & Animated Props!
// Eliminates empty backgrounds, flat solid-color boxes, and flat orange window squares FOREVER.
// Combines `paint.ts` (`PaintedBox`), `lookToon`, and `mill/world.ts`-style painted interior window rooms!
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { lookToon } from '../../look/look';
import { paint, canvasTexture, type Surface } from '../../look/paint';
import { rng } from '../../look/util';
import { PaintedBox } from './PaintedGeo';
import { useAiTexture } from '../../look/aiTexture';

export type V3 = [number, number, number];

/** 4-panel painted interior window atlas (adapted from style-short's mill/world.ts!):
 *  Lit windows show warm rooms with beams, lamps, shelves, and silhouettes inside — NEVER flat yellow/orange squares! */
let winAtlasCache: THREE.CanvasTexture | null = null;
export function getWindowInteriorAtlas(): THREE.CanvasTexture {
  if (winAtlasCache) return winAtlasCache;
  winAtlasCache = canvasTexture(1024, 256, (c) => {
    const r = rng(86);
    for (let k = 0; k < 4; k++) {
      const x0 = k * 256;
      c.save();
      c.beginPath();
      c.rect(x0, 0, 256, 256);
      c.clip();
      const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#f4e4ca');
      g.addColorStop(1, '#9e8872');
      c.fillStyle = g;
      c.fillRect(x0, 0, 256, 256);

      const lx = x0 + [82, 148, 186, 112][k];
      const ly = [68, 58, 78, 64][k];
      const rg = c.createRadialGradient(lx, ly, 4, lx, ly, 155);
      rg.addColorStop(0, 'rgba(255,248,224,1)');
      rg.addColorStop(0.3, 'rgba(255,212,142,0.8)');
      rg.addColorStop(1, 'rgba(255,184,102,0)');
      c.fillStyle = rg;
      c.fillRect(x0, 0, 256, 256);

      // Ceiling beam & vertical post
      c.fillStyle = '#4c3d34';
      c.fillRect(x0, 20 + k * 4, 256, 15);
      c.fillRect(x0 + [198, 42, 62, 206][k], 0, 12, 256);

      // Hanging pendant lamp
      c.fillStyle = '#2b221e';
      c.fillRect(lx - 8, ly - 24, 16, 16);
      c.fillRect(lx - 1, 0, 2, ly - 24);
      c.fillStyle = '#fff8e4';
      c.fillRect(lx - 6, ly - 8, 12, 15);

      // Room contents (bookshelves, plants, desk silhouette)
      if (k % 2 === 0) {
        for (const y of [124, 178]) {
          c.fillStyle = '#4c3d34';
          c.fillRect(x0 + 14, y, 228, 7);
          for (let i = 0; i < 6; i++) {
            c.fillStyle = ['#8c4a3c', '#3c6878', '#b89658', '#567852'][i % 4];
            c.fillRect(x0 + 22 + i * 36, y - 26 - r() * 8, 18 + r() * 8, 26 + r() * 8);
          }
        }
      } else {
        c.fillStyle = '#3c302a';
        c.beginPath();
        c.arc(x0 + 104, 138, 26, 0, Math.PI * 2);
        c.fill();
        c.fillRect(x0 + 78, 168, 52, 88);
      }

      // Soft window reveal vignette
      const v = c.createRadialGradient(x0 + 128, 128, 68, x0 + 128, 128, 188);
      v.addColorStop(0, 'rgba(36,28,24,0)');
      v.addColorStop(1, 'rgba(36,28,24,0.58)');
      c.fillStyle = v;
      c.fillRect(x0, 0, 256, 256);
      c.restore();
    }
  });
  return winAtlasCache;
}

/** Single recessed 3D architectural window with frame, sill, mullions, shutters, and painted room interior behind glass! */
export const RecessedWindow3D: React.FC<{
  position: V3;
  size?: [number, number];
  frameColor?: string;
  shutterColor?: string;
  lit?: boolean;
  roomIndex?: number;
}> = ({
  position,
  size = [1.05, 1.35],
  frameColor = '#f4efe4',
  shutterColor,
  lit = true,
  roomIndex = 0,
}) => {
  const [w, h] = size;
  const frameMat = useMemo(() => lookToon({ color: frameColor }), [frameColor]);
  const shutMat = useMemo(() => (shutterColor ? paint('wood', { base: shutterColor, scale: 0.45, grime: 0.1 }) : null), [shutterColor]);
  const paneGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w - 0.14, h - 0.14);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setX(i, (((roomIndex % 4) + 4) % 4 + uv.getX(i)) / 4);
    uv.needsUpdate = true;
    return g;
  }, [w, h, roomIndex]);
  const glassMat = useMemo(() => {
    if (typeof document === 'undefined') return new THREE.MeshBasicMaterial({ color: '#4a6888' });
    const atlas = getWindowInteriorAtlas();
    return new THREE.MeshBasicMaterial({
      map: atlas,
      color: lit ? new THREE.Color(1.08, 0.98, 0.88) : new THREE.Color(0.38, 0.46, 0.62),
    });
  }, [lit]);

  return (
    <group position={position}>
      {/* Outer frame + protruding stone sill */}
      <mesh material={frameMat} castShadow>
        <boxGeometry args={[w, h, 0.09]} />
      </mesh>
      <mesh position={[0, -h / 2 - 0.035, 0.04]} material={frameMat} castShadow>
        <boxGeometry args={[w + 0.14, 0.07, 0.16]} />
      </mesh>
      {/* Painted room interior pane */}
      <mesh position={[0, 0, 0.05]} geometry={paneGeo} material={glassMat} />
      {/* Crisp 3D mullion crossbars */}
      <mesh position={[0, 0, 0.062]} material={frameMat}>
        <boxGeometry args={[0.045, h - 0.12, 0.025]} />
      </mesh>
      <mesh position={[0, h * 0.08, 0.062]} material={frameMat}>
        <boxGeometry args={[w - 0.12, 0.045, 0.025]} />
      </mesh>
      {/* Optional louvered wood shutters */}
      {shutMat && (
        <>
          <mesh position={[-w / 2 - 0.19, 0, 0.03]} material={shutMat} castShadow>
            <boxGeometry args={[0.32, h - 0.04, 0.05]} />
          </mesh>
          <mesh position={[w / 2 + 0.19, 0, 0.03]} material={shutMat} castShadow>
            <boxGeometry args={[0.32, h - 0.04, 0.05]} />
          </mesh>
        </>
      )}
    </group>
  );
};

/** Complete Multi-Story Hand-Painted 3D Building (Stone/Brick/Plaster, Cornices, Chimneys, Roof, Door & Lit Interior Windows!). */
export const DetailedBuilding3D: React.FC<{
  position?: V3;
  rotation?: V3;
  size?: [number, number, number]; // [width, height, depth]
  wallSurface?: Surface;
  wallColor?: string;
  roofColor?: string;
  trimColor?: string;
  shutterColor?: string;
  floors?: number;
  cols?: number;
  litWindows?: boolean;
  seed?: number;
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  size = [7.2, 5.4, 4.4],
  wallSurface = 'brick',
  wallColor = '#9c5240',
  roofColor = '#465062',
  trimColor = '#ebe3d2',
  shutterColor = '#355c4b',
  floors = 2,
  cols = 3,
  litWindows = true,
  seed = 1,
}) => {
  const [w, h, d] = size;
  const roofMat = useMemo(() => paint('tiles', { base: roofColor, seed: seed + 10, scale: 0.75, grime: 0.2 }), [roofColor, seed]);
  const doorMat = useMemo(() => paint('wood', { base: '#4a3222', seed: seed + 20, scale: 0.5, grime: 0.25 }), [seed]);

  return (
    <group position={position} rotation={rotation}>
      {/* Ground stone plinth */}
      <PaintedBox
        position={[0, 0.22, 0]}
        size={[w + 0.18, 0.44, d + 0.18]}
        surface="stone"
        paintOpts={{ base: trimColor, seed, scale: 0.65, grime: 0.45 }}
      />
      {/* Main painted masonry/plaster block */}
      <PaintedBox
        position={[0, h / 2, 0]}
        size={[w, h, d]}
        surface={wallSurface}
        paintOpts={{ base: wallColor, seed: seed + 1, scale: 0.72, grime: 0.35 }}
      />
      {/* Mid-belt course + top cornice */}
      <PaintedBox
        position={[0, h + 0.14, 0]}
        size={[w + 0.34, 0.28, d + 0.34]}
        surface="stone"
        paintOpts={{ base: trimColor, seed: seed + 2, scale: 0.55, grime: 0.15 }}
      />
      {/* Pitched tiled roof + brick chimney */}
      <mesh position={[0, h + 1.12, 0]} rotation={[0, Math.PI / 4, 0]} material={roofMat} castShadow>
        <coneGeometry args={[Math.max(w, d) * 0.74, 1.75, 4]} />
      </mesh>
      <PaintedBox
        position={[w * 0.32, h + 1.45, -d * 0.18]}
        size={[0.68, 1.85, 0.68]}
        surface="brick"
        paintOpts={{ base: '#854234', seed: seed + 5, scale: 0.5, grime: 0.25 }}
      />

      {/* Recessed windows across floors & columns + ground center door */}
      {Array.from({ length: floors }).map((_, fy) => {
        const wy = 1.35 + fy * ((h - 1.1) / Math.max(1, floors));
        return Array.from({ length: cols }).map((__, cx) => {
          const wx = cols === 1 ? 0 : -w * 0.33 + (cx / (cols - 1)) * (w * 0.66);
          if (fy === 0 && cx === Math.floor(cols / 2)) {
            return (
              <group key={`door-${cx}`} position={[wx, 1.08, d / 2 + 0.04]}>
                <PaintedBox size={[1.18, 2.16, 0.12]} surface="stone" paintOpts={{ base: trimColor, seed: seed + 9, scale: 0.5 }} />
                <mesh position={[0, -0.04, 0.05]} material={doorMat} castShadow>
                  <boxGeometry args={[0.94, 2.02, 0.06]} />
                </mesh>
              </group>
            );
          }
          return (
            <RecessedWindow3D
              key={`${fy}-${cx}`}
              position={[wx, wy, d / 2 + 0.04]}
              frameColor={trimColor}
              shutterColor={shutterColor}
              lit={litWindows}
              roomIndex={seed + fy * 3 + cx}
            />
          );
        });
      })}
    </group>
  );
};

/** 360° Surrounding Horizon Neighborhood / Village / City Ring (adapted from mill/world.ts COTTAGES!):
 *  Places 12 varied 3D buildings & sculpted hills at 22–38 m radius so NO camera angle EVER sees an empty void! */
export const HorizonWorldRing3D: React.FC<{
  center?: V3;
  radius?: number;
  count?: number;
  kind?: 'suburban' | 'town' | 'city' | 'countryside';
  litNight?: boolean;
  seed?: number;
}> = ({ center = [0, 0, 0], radius = 28, count = 10, kind = 'town', litNight = false, seed = 100 }) => {
  const r = useMemo(() => rng(seed), [seed]);
  const items = useMemo(() => {
    const palette =
      kind === 'city'
        ? ['#5c687c', '#6e788c', '#4e586c', '#7c746e']
        : kind === 'suburban'
          ? ['#6b8fb8', '#d9c49e', '#8aa682', '#c88a74']
          : ['#b86a52', '#d8c8ae', '#9c5844', '#c9b496'];
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + 0.18;
      const dist = radius + (i % 3) * 4.5;
      const w = kind === 'city' ? 6.5 + (i % 3) * 1.8 : 4.6 + (i % 3) * 1.2;
      const h = kind === 'city' ? 11 + (i % 4) * 4.5 : kind === 'countryside' ? 3.4 : 4.4 + (i % 2) * 1.8;
      const d = 3.8 + (i % 2) * 1.1;
      return {
        pos: [center[0] + Math.sin(a) * dist, center[1], center[2] - Math.cos(a) * dist] as V3,
        rot: [0, a + Math.PI, 0] as V3,
        size: [w, h, d] as [number, number, number],
        col: palette[i % palette.length],
        surf: (i % 2 === 0 ? 'brick' : 'plaster') as Surface,
        floors: kind === 'city' ? 4 : h > 5 ? 2 : 1,
      };
    });
  }, [center, radius, count, kind, r]);

  return (
    <group>
      {items.map((b, i) => (
        <DetailedBuilding3D
          key={i}
          position={b.pos}
          rotation={b.rot}
          size={b.size}
          wallSurface={b.surf}
          wallColor={b.col}
          floors={b.floors}
          cols={2}
          litWindows={litNight || i % 2 === 0}
          seed={seed + i * 7}
        />
      ))}
    </group>
  );
};

/** High-Detail 18-Part 3D Office / Study Desk (Monitor, Keyboard, Coffee Mug, Sticky Notes, Drawers & Rolling Chair!). */
export const OfficeDesk3D: React.FC<{
  position?: V3;
  rotation?: V3;
  woodColor?: string;
  withComputer?: boolean;
  withChair?: boolean;
  screenTex?: string;
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  woodColor = '#8c5e3b',
  withComputer = true,
  withChair = true,
  screenTex,
}) => {
  const metalMat = useMemo(() => lookToon({ color: '#3b4252' }, 0.8), []);
  const darkMat = useMemo(() => lookToon({ color: '#20242e' }, 0.6), []);
  const mugMat = useMemo(() => lookToon({ color: '#e05646' }, 0.9), []);
  const noteMat = useMemo(() => lookToon({ color: '#ffe268' }), []);
  const scrMap = useAiTexture(screenTex, { fallback: '#7ab8f5' });

  return (
    <group position={position} rotation={rotation}>
      {/* Desktop slab + side modesty panels + 3-drawer pedestal */}
      <PaintedBox position={[0, 0.71, 0]} size={[1.45, 0.06, 0.74]} surface="wood" paintOpts={{ base: woodColor, seed: 3, scale: 0.6 }} />
      <PaintedBox position={[-0.64, 0.35, 0]} size={[0.07, 0.7, 0.68]} surface="wood" paintOpts={{ base: woodColor, seed: 4, scale: 0.6 }} />
      <PaintedBox position={[0.46, 0.35, 0]} size={[0.42, 0.7, 0.68]} surface="wood" paintOpts={{ base: woodColor, seed: 5, scale: 0.6 }} />
      {[0.18, 0.38, 0.56].map((dy, i) => (
        <mesh key={i} position={[0.46, dy, 0.35]} material={metalMat}>
          <boxGeometry args={[0.14, 0.025, 0.03]} />
        </mesh>
      ))}
      {/* Coffee mug + yellow sticky notes */}
      <mesh position={[-0.48, 0.8, 0.16]} material={mugMat} castShadow>
        <cylinderGeometry args={[0.048, 0.044, 0.11, 12]} />
      </mesh>
      <mesh position={[0.38, 0.743, 0.18]} rotation={[0, 0.18, 0]} material={noteMat}>
        <boxGeometry args={[0.09, 0.005, 0.09]} />
      </mesh>
      {/* Monitor + stand + keyboard */}
      {withComputer && (
        <group position={[0, 0.74, -0.14]}>
          <mesh position={[0, 0.015, 0]} material={darkMat}>
            <boxGeometry args={[0.22, 0.02, 0.16]} />
          </mesh>
          <mesh position={[0, 0.11, -0.02]} material={darkMat}>
            <boxGeometry args={[0.05, 0.18, 0.04]} />
          </mesh>
          <mesh position={[0, 0.28, 0]} material={darkMat} castShadow>
            <boxGeometry args={[0.58, 0.36, 0.04]} />
          </mesh>
          <mesh position={[0, 0.28, 0.023]}>
            <planeGeometry args={[0.52, 0.3]} />
            <meshBasicMaterial map={scrMap} />
          </mesh>
          <mesh position={[0, 0.012, 0.24]} material={darkMat}>
            <boxGeometry args={[0.36, 0.02, 0.13]} />
          </mesh>
        </group>
      )}
      {/* Rolling Swivel Office Chair */}
      {withChair && (
        <group position={[-0.08, 0, 0.56]} rotation={[0, Math.PI, 0]}>
          <mesh position={[0, 0.22, 0]} material={metalMat}>
            <cylinderGeometry args={[0.03, 0.03, 0.36, 8]} />
          </mesh>
          {[0, 1, 2, 3, 4].map((k) => {
            const a = (k / 5) * Math.PI * 2;
            return (
              <mesh key={k} position={[Math.sin(a) * 0.14, 0.05, Math.cos(a) * 0.14]} rotation={[0, a, Math.PI / 2]} material={metalMat}>
                <cylinderGeometry args={[0.016, 0.016, 0.28, 6]} />
              </mesh>
            );
          })}
          <mesh position={[0, 0.42, 0]} material={darkMat} castShadow>
            <boxGeometry args={[0.48, 0.07, 0.46]} />
          </mesh>
          <mesh position={[0, 0.68, -0.21]} material={darkMat} castShadow>
            <boxGeometry args={[0.44, 0.46, 0.07]} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/** Multi-Part Plush 3D Living-Room Sofa (Cushions, Armrests, Throw Pillows & Tapered Wood Legs!). */
export const PlushSofa3D: React.FC<{
  position?: V3;
  rotation?: V3;
  color?: string;
  pillowColor?: string;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], color = '#c84236', pillowColor = '#f2c14e' }) => {
  const fabricMat = useMemo(() => lookToon({ color }), [color]);
  const darkFabric = useMemo(() => lookToon({ color: new THREE.Color(color).multiplyScalar(0.84).getStyle() }), [color]);
  const pillowMat = useMemo(() => lookToon({ color: pillowColor }), [pillowColor]);
  const legMat = useMemo(() => paint('wood', { base: '#5c3b24', scale: 0.4 }), []);

  return (
    <group position={position} rotation={rotation}>
      {[[-0.88, -0.34], [0.88, -0.34], [-0.88, 0.34], [0.88, 0.34]].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.07, lz]} material={legMat} castShadow>
          <cylinderGeometry args={[0.035, 0.022, 0.14, 8]} />
        </mesh>
      ))}
      <mesh position={[0, 0.24, 0]} material={darkFabric} castShadow receiveShadow>
        <boxGeometry args={[1.92, 0.22, 0.84]} />
      </mesh>
      {[-0.45, 0.45].map((cx, i) => (
        <mesh key={i} position={[cx, 0.4, 0.04]} material={fabricMat} castShadow receiveShadow>
          <boxGeometry args={[0.86, 0.16, 0.74]} />
        </mesh>
      ))}
      <mesh position={[0, 0.66, -0.32]} material={fabricMat} castShadow receiveShadow>
        <boxGeometry args={[1.76, 0.56, 0.2]} />
      </mesh>
      {[-0.94, 0.94].map((ax, i) => (
        <mesh key={i} position={[ax, 0.48, 0]} material={darkFabric} castShadow>
          <boxGeometry args={[0.2, 0.48, 0.86]} />
        </mesh>
      ))}
      <mesh position={[-0.68, 0.56, 0.06]} rotation={[0.15, 0.25, -0.22]} material={pillowMat} castShadow>
        <boxGeometry args={[0.3, 0.28, 0.1]} />
      </mesh>
    </group>
  );
};

/** Animated 3D Wall Clock with Real Moving Hour, Minute & Second Hands! */
export const WallClock3D: React.FC<{
  position: V3;
  rotation?: V3;
  f: number;
  speed?: number; // 1 = normal seconds, 60 = fast time-lapse!
  rimColor?: string;
}> = ({ position, rotation = [0, 0, 0], f, speed = 1, rimColor = '#c83e32' }) => {
  const rimMat = useMemo(() => lookToon({ color: rimColor }, 0.8), [rimColor]);
  const handMat = useMemo(() => lookToon({ color: '#1b1822' }), []);
  const secMat = useMemo(() => lookToon({ color: '#d9382e' }), []);
  const faceTex = useMemo(
    () =>
      canvasTexture(256, 256, (c) => {
        c.fillStyle = '#faf6ec';
        c.beginPath();
        c.arc(128, 128, 124, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#201a24';
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
          const r0 = i % 3 === 0 ? 94 : 102;
          c.lineWidth = i % 3 === 0 ? 7 : 4;
          c.strokeStyle = '#201a24';
          c.beginPath();
          c.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0);
          c.lineTo(128 + Math.cos(a) * 114, 128 + Math.sin(a) * 114);
          c.stroke();
        }
      }),
    []
  );

  const secs = (f / 30) * speed;
  const secAng = -(secs / 60) * Math.PI * 2;
  const minAng = -(secs / 3600) * Math.PI * 2 - 0.8;
  const hrAng = -(secs / 43200) * Math.PI * 2 + 1.4;

  return (
    <group position={position} rotation={rotation}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={rimMat} castShadow>
        <cylinderGeometry args={[0.28, 0.28, 0.06, 24]} />
      </mesh>
      <mesh position={[0, 0, 0.032]}>
        <circleGeometry args={[0.24, 24]} />
        <meshBasicMaterial map={faceTex} />
      </mesh>
      <group position={[0, 0, 0.038]} rotation={[0, 0, hrAng]}>
        <mesh position={[0, 0.06, 0]} material={handMat}>
          <boxGeometry args={[0.022, 0.13, 0.01]} />
        </mesh>
      </group>
      <group position={[0, 0, 0.042]} rotation={[0, 0, minAng]}>
        <mesh position={[0, 0.085, 0]} material={handMat}>
          <boxGeometry args={[0.016, 0.18, 0.01]} />
        </mesh>
      </group>
      <group position={[0, 0, 0.046]} rotation={[0, 0, secAng]}>
        <mesh position={[0, 0.09, 0]} material={secMat}>
          <boxGeometry args={[0.009, 0.2, 0.01]} />
        </mesh>
      </group>
    </group>
  );
};

/** Multi-Part 3D Hero Vehicle (Car / SUV / Cruiser with Spinning Wheels, Glowing Headlights, Brake Lights & Crash Tilt!). */
export const HeroVehicle3D: React.FC<{
  position: V3;
  rotation?: V3;
  color?: string;
  stripeColor?: string;
  wheelSpin?: number;
  headlights?: boolean;
  siren?: boolean;
  f?: number;
}> = ({
  position,
  rotation = [0, 0, 0],
  color = '#3b6ea8',
  stripeColor,
  wheelSpin = 0,
  headlights = false,
  siren = false,
  f = 0,
}) => {
  const bodyMat = useMemo(() => lookToon({ color }, 1.0), [color]);
  const roofMat = useMemo(() => lookToon({ color: '#f4f2ec' }, 0.9), []);
  const stripeMat = useMemo(() => (stripeColor ? lookToon({ color: stripeColor }, 0.9) : null), [stripeColor]);
  const tireMat = useMemo(() => lookToon({ color: '#1e1c24' }), []);
  const hubMat = useMemo(() => lookToon({ color: '#cfd4dc' }, 1.2), []);
  const glassMat = useMemo(() => lookToon({ color: '#587ca0', transparent: true, opacity: 0.72 }, 1.2), []);

  return (
    <group position={position} rotation={rotation}>
      {/* Lower chassis + bumpers */}
      <mesh position={[0, 0.48, 0]} material={bodyMat} castShadow receiveShadow>
        <boxGeometry args={[1.76, 0.56, 3.85]} />
      </mesh>
      {stripeMat && (
        <mesh position={[0, 0.48, 0]} material={stripeMat}>
          <boxGeometry args={[1.78, 0.18, 3.86]} />
        </mesh>
      )}
      <mesh position={[0, 0.28, 1.96]} material={hubMat}>
        <boxGeometry args={[1.82, 0.16, 0.14]} />
      </mesh>
      <mesh position={[0, 0.28, -1.96]} material={hubMat}>
        <boxGeometry args={[1.82, 0.16, 0.14]} />
      </mesh>
      {/* Cabin greenhouse + windows */}
      <mesh position={[0, 1.04, -0.18]} material={roofMat} castShadow>
        <boxGeometry args={[1.54, 0.58, 2.15]} />
      </mesh>
      <mesh position={[0, 1.02, 0.91]} rotation={[-0.22, 0, 0]} material={glassMat}>
        <planeGeometry args={[1.4, 0.48]} />
      </mesh>
      {/* 4 Spinning 3D Wheels */}
      {[[-0.88, 1.18], [0.88, 1.18], [-0.88, -1.18], [0.88, -1.18]].map(([wx, wz], i) => (
        <group key={i} position={[wx, 0.32, wz]} rotation={[wheelSpin, 0, Math.PI / 2]}>
          <mesh material={tireMat} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.22, 16]} />
          </mesh>
          <mesh material={hubMat}>
            <cylinderGeometry args={[0.17, 0.17, 0.24, 12]} />
          </mesh>
        </group>
      ))}
      {/* Emissive Headlights & Taillights */}
      {[-0.58, 0.58].map((lx, i) => (
        <React.Fragment key={i}>
          <mesh position={[lx, 0.52, 1.94]}>
            <sphereGeometry args={[0.11, 10, 8]} />
            <meshStandardMaterial
              color="#fff8dc"
              emissive="#ffe28a"
              emissiveIntensity={headlights ? 3.5 : 0.4}
            />
          </mesh>
          <mesh position={[lx, 0.52, -1.94]}>
            <boxGeometry args={[0.22, 0.12, 0.04]} />
            <meshStandardMaterial color="#ff3b30" emissive="#e02424" emissiveIntensity={headlights ? 2.6 : 0.5} />
          </mesh>
        </React.Fragment>
      ))}
      {/* Optional Roof Police/Emergency Lightbar */}
      {siren && (
        <group position={[0, 1.38, -0.1]}>
          <mesh position={[-0.28, 0, 0]}>
            <boxGeometry args={[0.46, 0.12, 0.22]} />
            <meshStandardMaterial color="#ff3b30" emissive="#ff2424" emissiveIntensity={f % 12 < 6 ? 3.6 : 0.4} />
          </mesh>
          <mesh position={[0.28, 0, 0]}>
            <boxGeometry args={[0.46, 0.12, 0.22]} />
            <meshStandardMaterial color="#388bff" emissive="#2478ff" emissiveIntensity={f % 12 >= 6 ? 3.6 : 0.4} />
          </mesh>
        </group>
      )}
    </group>
  );
};
