// 03_acoustic_kitty actors that are not people: the cat (4 poses + the 3 implants), the cyborg beetle, the taxi.
// Local cat frame: origin on the floor under the cat, forward = +x, up = +y, the cat's right side = +z.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {HeroVehicle3D} from '../../engine/kits/universal/PropBank';
import {useToon, canvasTex, Glow, hash, cl, sm, lerp, type V3} from './fx';

const Ell: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3}> = ({p, s, m, r = [0, 0, 0]}) => (
  <mesh position={p} scale={s} rotation={r} material={m} castShadow receiveShadow><sphereGeometry args={[1, 18, 14]} /></mesh>
);
const Cyl: React.FC<{p: V3; r0: number; r1?: number; h: number; m: THREE.Material; rot?: V3}> = ({p, r0, r1, h, m, rot = [0, 0, 0]}) => (
  <mesh position={p} rotation={rot} material={m} castShadow><cylinderGeometry args={[r1 ?? r0, r0, h, 10]} /></mesh>
);

export {Cat3D} from './catrig';

// ------------------------------------------------------------------ cyborg beetle (the last beat)
export {Beetle3D} from './beetle';
/** v2 beetle, replaced by beetle.tsx (kept for reference) */
export const Beetle3DOld: React.FC<{p: V3; ry: number; ph: number; f: number; cam: THREE.Vector3; scale?: number}> = ({p, ry, ph, f, cam, scale = 1}) => {
  const shell = useToon('#3f6a7c', 1.4), shell2 = useToon('#2c4c5a', 1.2), legM = useToon('#18222a'), pack = useToon('#b9c2cc', 1.6), eye = useToon('#e8e0c0');
  const led = useMemo(() => new THREE.MeshBasicMaterial({color: '#ff3b30'}), []);
  const bead = useMemo(() => new THREE.MeshBasicMaterial({color: '#6cf0ff'}), []);
  const t = f / 30, blink = Math.sin(t * 8) > 0;
  const legs = [-1, 0, 1].flatMap((row) => [-1, 1].map((sd) => ({row, sd})));
  return (
    <group position={p} rotation={[0, ry, 0]} scale={scale}>
      <group position={[0, 0.035 + 0.003 * Math.sin(ph * 12), 0]}>
        <Ell p={[0, 0.02, 0]} s={[0.1, 0.045, 0.06]} m={shell} />
        <mesh position={[0, 0.062, 0]} material={shell2}><boxGeometry args={[0.16, 0.004, 0.006]} /></mesh>
        <Ell p={[0.105, 0.012, 0]} s={[0.04, 0.032, 0.04]} m={shell2} />
        {[-1, 1].map((sd) => <Ell key={sd} p={[0.135, 0.025, sd * 0.022]} s={[0.011, 0.011, 0.011]} m={eye} />)}
        {/* antennae with a glowing bead */}
        {[-1, 1].map((sd) => (<group key={sd} position={[0.13, 0.04, sd * 0.02]} rotation={[sd * 0.5, sd * -0.3, 0.7]}>
          <Cyl p={[0, 0.05, 0]} r0={0.0035} h={0.1} m={legM} />
          <mesh position={[0, 0.105, 0]} material={bead}><sphereGeometry args={[0.009, 8, 6]} /></mesh>
        </group>))}
        {/* the tiny transmitter backpack */}
        <mesh position={[-0.01, 0.075, 0]} material={pack} castShadow><boxGeometry args={[0.06, 0.022, 0.05]} /></mesh>
        <mesh position={[-0.01, 0.09, 0.012]} material={blink ? led : legM}><sphereGeometry args={[0.006, 8, 6]} /></mesh>
        <Cyl p={[-0.03, 0.12, 0]} r0={0.002} h={0.08} m={pack} rot={[0, 0, 0.3]} />
        {/* six legs */}
        {legs.map(({row, sd}, i) => {
          const sw = Math.sin(ph * Math.PI * 2 * 3 + (i % 2) * Math.PI) * 0.5;
          return (<group key={i} position={[row * 0.05, 0.015, sd * 0.045]} rotation={[sd * 0.9, sw, 0]}>
            <Cyl p={[0, 0, sd * 0.03]} r0={0.004} h={0.07} m={legM} rot={[Math.PI / 2, 0, 0]} />
            <Cyl p={[0.0, -0.022, sd * 0.065]} r0={0.003} h={0.05} m={legM} rot={[0.3 * sd, 0, 0]} />
          </group>);
        })}
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ taxi (heads +x)
const SIGN = canvasTex(256, 96, (g) => {
  g.fillStyle = '#fff6d8'; g.fillRect(0, 0, 256, 96);
  g.fillStyle = '#241726'; g.font = 'bold 66px "Archivo Black", Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TAXI', 128, 52);
  g.strokeStyle = '#241726'; g.lineWidth = 8; g.strokeRect(0, 0, 256, 96);
});
export const Taxi3D: React.FC<{x: number; z: number; f: number; moving?: boolean; color?: string; heading?: number}> = ({x, z, f, moving = false, color = '#f2b81c', heading = Math.PI / 2}) => {
  const signM = useMemo(() => new THREE.MeshBasicMaterial({map: SIGN}), []);
  const body = useToon('#2a2830');
  const spin = moving ? x / 0.32 : 0;
  return (
    <group position={[x, 0, z]} rotation={[0, heading, 0]}>
      <HeroVehicle3D position={[0, 0, 0]} color={color} stripeColor="#1f1d24" wheelSpin={spin} headlights f={f} />
      <mesh position={[0, 1.44, -0.1]} material={signM}><boxGeometry args={[0.6, 0.2, 0.26]} /></mesh>
      <mesh position={[0, 1.37, -0.1]} material={body}><boxGeometry args={[0.2, 0.06, 0.1]} /></mesh>
      {/* checker stripe along the doors */}
      {Array.from({length: 9}, (_, i) => [-1, 1].map((sd) => (
        <mesh key={i + '-' + sd} position={[sd * 0.891, 0.5, -1.45 + i * 0.36]} material={i % 2 ? body : signM}><boxGeometry args={[0.01, 0.1, 0.18]} /></mesh>)))}
      {/* front grille + plate */}
      <mesh position={[0, 0.46, 1.975]} material={body}><boxGeometry args={[1.0, 0.26, 0.04]} /></mesh>
      {[-0.35, -0.12, 0.12, 0.35].map((gx, i) => <mesh key={i} position={[gx, 0.46, 1.998]} material={signM}><boxGeometry args={[0.05, 0.22, 0.02]} /></mesh>)}
    </group>
  );
};
