// Universal 3D Room & World Kit — build ANY interior or exterior with Nano Banana 2.1 textures,
// real 3D doorways, recessed windows with parallax backdrops, framed art, practical lamps, and light shafts.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useAiTexture } from '../../look/aiTexture';
import { lookToon } from '../../look/look';

export type V3 = [number, number, number];

const shaftTex = (() => {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 256;
  const g = c.getContext('2d')!;
  const v = g.createLinearGradient(0, 0, 0, 256);
  v.addColorStop(0, 'rgba(255,255,255,0.85)');
  v.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = v; g.fillRect(0, 0, 64, 256);
  g.globalCompositeOperation = 'destination-in';
  const h = g.createLinearGradient(0, 0, 64, 0);
  h.addColorStop(0, 'rgba(0,0,0,0)');
  h.addColorStop(0.5, 'rgba(0,0,0,1)');
  h.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = h; g.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

const glowTex = (() => {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

/** A 3D architectural room shell with AI-textured walls/floor, baseboards, and optional ceiling. */
export const RoomShell: React.FC<{
  position?: V3;
  size: [number, number, number]; // [width, height, depth]
  wallTex?: string;
  floorTex?: string;
  wallColor?: string;
  floorColor?: string;
  ceilingColor?: string;
  baseboardColor?: string;
  wallRepeat?: [number, number];
  floorRepeat?: [number, number];
  openWalls?: { back?: boolean; left?: boolean; right?: boolean; front?: boolean; ceiling?: boolean };
}> = ({
  position = [0, 0, 0],
  size,
  wallTex,
  floorTex,
  wallColor = '#ede5d5',
  floorColor = '#b9936c',
  ceilingColor = '#f4f0e8',
  baseboardColor = '#ffffff',
  wallRepeat = [3, 2],
  floorRepeat = [3, 3],
  openWalls = { front: true, ceiling: false },
}) => {
  const [w, h, d] = size;
  const wMap = useAiTexture(wallTex, { repeat: wallRepeat, fallback: wallColor });
  const fMap = useAiTexture(floorTex, { repeat: floorRepeat, fallback: floorColor });
  const wallTint = wallTex ? '#ffffff' : wallColor;
  const floorTint = floorTex ? '#ffffff' : floorColor;
  const wallMat = useMemo(() => lookToon({ map: wMap, color: wallTint }), [wMap, wallTint]);
  const floorMat = useMemo(() => lookToon({ map: fMap, color: floorTint }), [fMap, floorTint]);
  const ceilMat = useMemo(() => lookToon({ color: ceilingColor }), [ceilingColor]);
  const baseMat = useMemo(() => lookToon({ color: baseboardColor }), [baseboardColor]);
  const t = 0.12; // wall thickness

  return (
    <group position={position}>
      {/* Floor */}
      <mesh position={[0, -0.05, 0]} material={floorMat} receiveShadow>
        <boxGeometry args={[w, 0.1, d]} />
      </mesh>

      {/* Ceiling (omit for top-down overhead shots!) */}
      {!openWalls.ceiling && (
        <mesh position={[0, h + 0.05, 0]} material={ceilMat}>
          <boxGeometry args={[w, 0.1, d]} />
        </mesh>
      )}

      {/* Back wall (-z) */}
      {!openWalls.back && (
        <group position={[0, h / 2, -d / 2 - t / 2]}>
          <mesh material={wallMat} receiveShadow castShadow>
            <boxGeometry args={[w + t * 2, h, t]} />
          </mesh>
          <mesh position={[0, -h / 2 + 0.06, t / 2 + 0.015]} material={baseMat} receiveShadow>
            <boxGeometry args={[w, 0.12, 0.03]} />
          </mesh>
        </group>
      )}

      {/* Left wall (-x) */}
      {!openWalls.left && (
        <group position={[-w / 2 - t / 2, h / 2, 0]}>
          <mesh material={wallMat} receiveShadow castShadow>
            <boxGeometry args={[t, h, d]} />
          </mesh>
          <mesh position={[t / 2 + 0.015, -h / 2 + 0.06, 0]} material={baseMat} receiveShadow>
            <boxGeometry args={[0.03, 0.12, d]} />
          </mesh>
        </group>
      )}

      {/* Right wall (+x) */}
      {!openWalls.right && (
        <group position={[w / 2 + t / 2, h / 2, 0]}>
          <mesh material={wallMat} receiveShadow castShadow>
            <boxGeometry args={[t, h, d]} />
          </mesh>
          <mesh position={[-t / 2 - 0.015, -h / 2 + 0.06, 0]} material={baseMat} receiveShadow>
            <boxGeometry args={[0.03, 0.12, d]} />
          </mesh>
        </group>
      )}

      {/* Front wall (+z) */}
      {!openWalls.front && (
        <mesh position={[0, h / 2, d / 2 + t / 2]} material={wallMat} receiveShadow castShadow>
          <boxGeometry args={[w + t * 2, h, t]} />
        </mesh>
      )}
    </group>
  );
};

/** 3D wall segment with an actual cutout doorway + animated swinging door (for doorway camera fly-throughs!). */
export const DoorwayWall: React.FC<{
  position?: V3;
  rotation?: V3;
  wallWidth?: number;
  wallHeight?: number;
  doorWidth?: number;
  doorHeight?: number;
  openAngle?: number; // radians, 0 = closed, ~1.4 = wide open
  wallTex?: string;
  wallColor?: string;
  frameColor?: string;
  doorColor?: string;
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  wallWidth = 4.5,
  wallHeight = 3.0,
  doorWidth = 1.0,
  doorHeight = 2.1,
  openAngle = 0,
  wallTex,
  wallColor = '#e6dfd1',
  frameColor = '#f4efe6',
  doorColor = '#5e7da6',
}) => {
  const wMap = useAiTexture(wallTex, { repeat: [2, 2], fallback: wallColor });
  const sideW = Math.max(0.1, (wallWidth - doorWidth) / 2);
  const topH = Math.max(0.1, wallHeight - doorHeight);
  const t = 0.14;

  return (
    <group position={position} rotation={rotation}>
      {/* Left & right wall piers */}
      <mesh position={[-(doorWidth / 2 + sideW / 2), wallHeight / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[sideW, wallHeight, t]} />
        <meshStandardMaterial map={wMap} color={wallTex ? '#ffffff' : wallColor} roughness={0.92} />
      </mesh>
      <mesh position={[doorWidth / 2 + sideW / 2, wallHeight / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[sideW, wallHeight, t]} />
        <meshStandardMaterial map={wMap} color={wallTex ? '#ffffff' : wallColor} roughness={0.92} />
      </mesh>
      {/* Header above door */}
      <mesh position={[0, doorHeight + topH / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[doorWidth, topH, t]} />
        <meshStandardMaterial map={wMap} color={wallTex ? '#ffffff' : wallColor} roughness={0.92} />
      </mesh>

      {/* Door jamb frame */}
      <mesh position={[-doorWidth / 2 - 0.03, doorHeight / 2, 0]} castShadow>
        <boxGeometry args={[0.06, doorHeight, t + 0.04]} />
        <meshStandardMaterial color={frameColor} roughness={0.85} />
      </mesh>
      <mesh position={[doorWidth / 2 + 0.03, doorHeight / 2, 0]} castShadow>
        <boxGeometry args={[0.06, doorHeight, t + 0.04]} />
        <meshStandardMaterial color={frameColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, doorHeight + 0.03, 0]} castShadow>
        <boxGeometry args={[doorWidth + 0.12, 0.06, t + 0.04]} />
        <meshStandardMaterial color={frameColor} roughness={0.85} />
      </mesh>

      {/* Hinged door leaf (pivots around left jamb) */}
      <group position={[-doorWidth / 2, 0, 0]} rotation={[0, openAngle, 0]}>
        <mesh position={[doorWidth / 2, doorHeight / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[doorWidth - 0.02, doorHeight - 0.02, 0.06]} />
          <meshStandardMaterial color={doorColor} roughness={0.82} />
        </mesh>
        {/* Handle */}
        <mesh position={[doorWidth - 0.12, 0.92, 0.05]} castShadow>
          <boxGeometry args={[0.14, 0.035, 0.06]} />
          <meshStandardMaterial color="#e0b84c" roughness={0.4} metalness={0.3} />
        </mesh>
      </group>
    </group>
  );
};

/** 3D Framed Wall Art / Poster / Sign displaying a Nano Banana 2.1 image. */
export const FramedArt: React.FC<{
  position: V3;
  rotation?: V3;
  size?: [number, number];
  artTex?: string;
  fallbackColor?: string;
  frameColor?: string;
}> = ({
  position,
  rotation = [0, 0, 0],
  size = [0.7, 0.9],
  artTex,
  fallbackColor = '#f4ebd4',
  frameColor = '#4a3222',
}) => {
  const [w, h] = size;
  const map = useAiTexture(artTex, { fallback: fallbackColor });
  const fw = 0.045;
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w + fw * 2, h + fw * 2, 0.04]} />
        <meshStandardMaterial color={frameColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0, 0.023]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={map} roughness={0.9} />
      </mesh>
    </group>
  );
};

/** 2.5D Parallax Backdrop plane (for window views, skylines, or multi-layer establishing exteriors). */
export const ParallaxBackdrop: React.FC<{
  position: V3;
  rotation?: V3;
  size: [number, number];
  tex?: string;
  fallbackColor?: string;
  transparent?: boolean;
}> = ({
  position,
  rotation = [0, 0, 0],
  size,
  tex,
  fallbackColor = '#7ea8dc',
  transparent = false,
}) => {
  const map = useAiTexture(tex, { fallback: fallbackColor });
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} transparent={transparent} fog={false} />
    </mesh>
  );
};

/** Soft diagonal volumetric-style window sunbeam / light shaft. */
export const LightShaft: React.FC<{
  position: V3;
  rotation?: V3;
  scale?: V3;
  color?: string;
  opacity?: number;
}> = ({
  position,
  rotation = [0, 0, 0.35],
  scale = [1.4, 3.6, 1],
  color = '#ffe28a',
  opacity = 0.22,
}) => {
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color,
        map: shaftTex,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        fog: false,
      }),
    [color, opacity]
  );
  return (
    <mesh position={position} rotation={rotation} scale={scale} material={mat}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
};

/** Practical lamp glow + warm point light pool for any interior or night shot. */
export const PracticalLamp: React.FC<{
  position: V3;
  color?: string;
  intensity?: number;
  distance?: number;
  glowScale?: number;
  cam?: THREE.Vector3;
}> = ({
  position,
  color = '#ffbe68',
  intensity = 10,
  distance = 7,
  glowScale = 1.1,
  cam,
}) => {
  const ry = cam ? Math.atan2(cam.x - position[0], cam.z - position[2]) : 0;
  // v3: the additive glow card fades out when the camera comes close (it washed overhead / close shots into a white veil)
  const dist = cam ? Math.hypot(cam.x - position[0], cam.y - position[1], cam.z - position[2]) : 9;
  const near = Math.min(1, Math.max(0, (dist - 0.9) / 1.6));
  return (
    <group position={position}>
      <pointLight color={color} intensity={intensity} distance={distance} decay={1.5} />
      <mesh rotation={[0, ry, 0]} scale={glowScale}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          color={color}
          map={glowTex}
          transparent
          opacity={0.55 * near}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </mesh>
    </group>
  );
};
