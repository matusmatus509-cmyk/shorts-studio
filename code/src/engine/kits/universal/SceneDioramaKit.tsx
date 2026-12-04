// SceneDioramaKit — Hybrid Nano Banana 2.1 Illustrated Cutouts + 2.5D Parallax Dioramas in 3D Space.
// Use this instead of building complex buildings, vehicles, hero props, or pets out of primitive cones/spheres!
// Every prop/layer sits in real 3D space with depthWrite: true (so DOF focuses cleanly on it!), grounded contact shadows,
// and full 3D camera parallax, push-ins, cranes, and arcs.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useAiTexture, useCutoutAiTexture } from '../../look/aiTexture';
import { PaintedPlane } from './PaintedGeo';
import type { Surface, PaintOpts } from '../../look/paint';

export type V3 = [number, number, number];

const contactTex = (() => {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 4, 64, 64, 60);
  r.addColorStop(0, 'rgba(12,10,24,0.62)');
  r.addColorStop(0.55, 'rgba(12,10,24,0.28)');
  r.addColorStop(1, 'rgba(12,10,24,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

/**
 * Illustrated Nano Banana 2.1 Hero Prop / Vehicle / Building / Pet Cutout in 3D Space!
 * Pivots cleanly at its bottom edge (`position[1]` = ground height y=0) so it NEVER floats or sinks.
 * Automatically keys out pure #FFFFFF background and adds a grounded soft contact shadow!
 */
export const AiPropCutout: React.FC<{
  asset: string;
  size: [number, number];
  position?: V3;
  rotation?: V3;
  scale?: number | V3;
  tint?: string;
  tolerance?: number;
  clearOuterWhite?: boolean;
  shadow?: boolean;
  shadowScale?: [number, number];
  faceCam?: THREE.Vector3;
}> = ({
  asset,
  size,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  tint = '#ffffff',
  tolerance = 36,
  clearOuterWhite = false,
  shadow = true,
  shadowScale,
  faceCam,
}) => {
  const [w, h] = size;
  const map = useCutoutAiTexture(asset, { tolerance, clearOuterWhite });
  const ry = faceCam ? Math.atan2(faceCam.x - position[0], faceCam.z - position[2]) : rotation[1];
  const sc: V3 = Array.isArray(scale) ? scale : [scale, scale, scale];
  const sw = shadowScale ? shadowScale[0] : w * 0.85;
  const sd = shadowScale ? shadowScale[1] : w * 0.42;

  return (
    <group position={position} rotation={[rotation[0], ry, rotation[2]]} scale={sc}>
      <mesh position={[0, h / 2, 0]} castShadow>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial
          map={map}
          color={tint}
          transparent
          alphaTest={0.25}
          roughness={0.95}
          metalness={0}
          side={THREE.DoubleSide}
        />
      </mesh>
      {shadow && (
        <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[sw, sd]} />
          <meshBasicMaterial map={contactTex} transparent depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

/**
 * Full-Painted 2.5D Layered Scene Diorama!
 * Stacks a full Nano Banana 2.1 Far Horizon/Sky Plate + Midground Hero Architecture/Landscape Cutout +
 * Optional Foreground Framing Cutouts at real 3D Z-depths above a hand-painted 3D `PaintedPlane` floor!
 */
export const ParallaxScene25D: React.FC<{
  position?: V3;
  groundSurface?: Surface;
  groundOpts?: PaintOpts;
  groundSize?: [number, number];
  farAsset?: string;
  farSize?: [number, number];
  farZ?: number;
  farY?: number;
  midAsset?: string;
  midSize?: [number, number];
  midZ?: number;
  midCutout?: boolean;
  midTint?: string;
  fgAsset?: string;
  fgSize?: [number, number];
  fgZ?: number;
}> = ({
  position = [0, 0, 0],
  groundSurface = 'slabs',
  groundOpts = {},
  groundSize = [36, 36],
  farAsset,
  farSize = [34, 19],
  farZ = -18,
  farY = 7.5,
  midAsset,
  midSize = [16, 9],
  midZ = -6.5,
  midCutout = true,
  midTint = '#ffffff',
  fgAsset,
  fgSize = [7, 5],
  fgZ = 3.2,
}) => {
  const farMap = useAiTexture(farAsset, { fallback: '#96b4d8' });
  const midFullMap = useAiTexture(midCutout ? null : midAsset, { fallback: '#c8bfb0' });
  const midCutMap = useCutoutAiTexture(midCutout ? midAsset : null, { tolerance: 36 });
  const fgMap = useCutoutAiTexture(fgAsset, { tolerance: 36, clearOuterWhite: true });

  const farMat = useMemo(() => new THREE.MeshBasicMaterial({ map: farMap, fog: false }), [farMap]);

  return (
    <group position={position}>
      <PaintedPlane position={[0, 0, 0]} size={groundSize} surface={groundSurface} paintOpts={groundOpts} />
      {farAsset && (
        <mesh position={[0, farY, farZ]} material={farMat}>
          <planeGeometry args={farSize} />
        </mesh>
      )}
      {midAsset && (
        <mesh position={[0, midSize[1] / 2 - 0.05, midZ]} receiveShadow>
          <planeGeometry args={midSize} />
          <meshStandardMaterial
            map={midCutout ? midCutMap : midFullMap}
            color={midTint}
            transparent={midCutout}
            alphaTest={midCutout ? 0.25 : 0}
            roughness={0.96}
            metalness={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
      {fgAsset && (
        <mesh position={[0, fgSize[1] / 2, fgZ]}>
          <planeGeometry args={fgSize} />
          <meshStandardMaterial
            map={fgMap}
            transparent
            alphaTest={0.25}
            roughness={0.95}
            metalness={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
};
