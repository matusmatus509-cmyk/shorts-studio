// UNIVERSAL STUDIO TEMPLATE set.tsx — Rich Out-of-the-Box 100% True 3D World + Audio/SFX + SpeedLines!
// Uses PropBank (HorizonWorldRing3D, DetailedBuilding3D with lit interior windows, OfficeDesk3D, WallClock3D, PlushSofa3D),
// PaintedBox (hand-painted stone/wood/slabs/grass with metric boxUVs), RoomKit, and WorldFXKit!
import React from 'react';
import * as THREE from 'three';
import './cast';
import type { Tod } from '../../engine/look/look';
import type { Stage } from './stage';
import { preloadAiTextures } from '../../engine/look/aiTexture';
import { DoorwayWall, FramedArt, LightShaft, PracticalLamp } from '../../engine/kits/universal/RoomKit';
import { PaintedBox } from '../../engine/kits/universal/PaintedGeo';
import { SkyDome, GrassField } from '../../engine/kits/universal/WorldFXKit';
import {
  HorizonWorldRing3D,
  OfficeDesk3D,
  PlushSofa3D,
  WallClock3D,
  RecessedWindow3D,
} from '../../engine/kits/universal/PropBank';
import type { SpeedBurst } from '../../engine/render/SpeedLines';

preloadAiTextures([]);

export const AUDIO: {
  voice: string | null;
  bed: string | null;
  bedVolume?: number;
  sfx?: { at: number; src: string; vol?: number }[];
  bursts?: SpeedBurst[];
} = {
  voice: null,
  bed: null,
  bedVolume: 0.15,
  sfx: [
    { at: 0.05, src: 'sfx/ui_pop.wav', vol: 0.42 },
    { at: 0.98, src: 'sfx/impact_hit.wav', vol: 0.55 },
    { at: 2.15, src: 'sfx/whoosh_fast.wav', vol: 0.42 },
  ],
  bursts: [{ a: 0.96, b: 1.35, cx: 0.5, cy: 0.45 }],
};

export const useSetData = () => null;

type P = { d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod };

export const SetBefore: React.FC<P> = ({ f, cam, tod }) => (
  <>
    {/* Seamless 360° Sky + Surrounding 3D Neighborhood Ring so NO camera angle EVER sees an empty void! */}
    <SkyDome tod={tod} f={f} cam={cam} />
    <HorizonWorldRing3D center={[0, 0, 0]} radius={28} count={10} kind="town" />
    <PaintedBox position={[0, -0.08, 0]} size={[72, 0.1, 72]} surface="grass" paintOpts={{ tint: '#a6bc8a', seed: 5 }} castShadow={false} />
    <GrassField f={f} center={[0, 0, -6]} area={[16, 8]} count={360} color="#628444" />

    {/* Rich Hand-Painted 3D Room Interior (Wood plank floor + Aged plaster walls + Doorway + Lit Recessed Window!) */}
    <PaintedBox position={[0, -0.03, 0]} size={[6.8, 0.08, 6.0]} surface="wood" paintOpts={{ base: '#8c623e', seed: 11, scale: 0.8 }} />
    <PaintedBox position={[0, 1.65, -3.0]} size={[6.8, 3.3, 0.18]} surface="plaster" paintOpts={{ base: '#e8dec8', seed: 12, grime: 0.28 }} />
    <PaintedBox position={[-3.4, 1.65, 0]} size={[0.18, 3.3, 6.0]} surface="plaster" paintOpts={{ base: '#e2d7c0', seed: 13, grime: 0.28 }} />
    <DoorwayWall position={[3.4, 0, -0.4]} rotation={[0, -Math.PI / 2, 0]} wallWidth={6.0} wallHeight={3.3} openAngle={1.2} />

    {/* Recessed 3D Window + Ticking Wall Clock + Framed Art + Desk + Sofa */}
    <RecessedWindow3D position={[-1.4, 1.75, -2.88]} size={[1.25, 1.45]} shutterColor="#385e4c" lit />
    <WallClock3D position={[0.2, 2.15, -2.88]} f={f} speed={2} />
    <FramedArt position={[1.55, 1.75, -2.88]} size={[0.72, 0.92]} fallbackColor="#f2e4c6" />
    <OfficeDesk3D position={[1.45, 0, -1.65]} rotation={[0, -0.25, 0]} />
    <PlushSofa3D position={[-1.65, 0, -1.55]} rotation={[0, 0.35, 0]} />

    {/* Warm Practical Lamp + Diagonal Window Sunbeam */}
    <PracticalLamp position={[0.2, 2.65, -0.8]} color="#ffc875" intensity={9} cam={cam} />
    <LightShaft position={[-1.1, 1.65, -1.4]} rotation={[0, 0.25, 0.34]} color="#ffe28a" opacity={0.18} />
  </>
);

export const SetAfter: React.FC<P> = () => null;
