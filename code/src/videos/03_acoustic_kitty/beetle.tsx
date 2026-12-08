// 03_acoustic_kitty v3 cyborg beetle: glossy teal-green wing cases with a seam, black pronotum and head, glossy eyes with highlights,
// mandibles, beaded antennae with clubs, six 3-part legs on a tripod gait, and the "cyborg" kit on its back: a green circuit board
// with chips, gold pads, a silver battery, a blinking blue LED and gold wires running to the antennae.
// Local frame: forward = +x, up = +y. Body length ~0.2 (scale it in the set).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import type {V3} from './fx';

const SPH = new THREE.SphereGeometry(1, 28, 20), CYL = new THREE.CylinderGeometry(1, 1, 1, 10, 1), BOXG = new THREE.BoxGeometry(1, 1, 1);
const UPV = new THREE.Vector3(0, 1, 0);
const frac = (x: number) => x - Math.floor(x);
const Ball: React.FC<{p: V3; s: V3 | number; m: THREE.Material; r?: V3}> = ({p, s, m, r = [0, 0, 0]}) => (
  <mesh geometry={SPH} position={p} rotation={r} scale={typeof s === 'number' ? [s, s, s] : s} material={m} castShadow receiveShadow dispose={null} />);
const Box: React.FC<{p: V3; s: V3; m: THREE.Material}> = ({p, s, m}) => <mesh geometry={BOXG} position={p} scale={s} material={m} castShadow dispose={null} />;
const Bone: React.FC<{a: V3; b: V3; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = Math.max(1e-4, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(UPV, d.normalize());
  return <mesh geometry={CYL} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[r, L, r]} material={m} castShadow dispose={null} />;
};

export const Beetle3D: React.FC<{p: V3; ry: number; ph: number; f: number; cam: THREE.Vector3; scale?: number}> = ({p, ry, ph, f, scale = 1}) => {
  const M = useMemo(() => ({
    wing: lookToon({color: '#1f9a78'}, 1.6), wing2: lookToon({color: '#157560'}, 1.6), pron: lookToon({color: '#1d3a36'}, 1.4), head: lookToon({color: '#16282a'}, 1.2),
    leg: lookToon({color: '#20302e'}, 0.8), eye: lookToon({color: '#0c0c10'}, 2.0), hl: new THREE.MeshBasicMaterial({color: '#ffffff'}),
    pcb: lookToon({color: '#1f8a3e'}, 0.6), chip: lookToon({color: '#1a1a20'}, 0.8), gold: lookToon({color: '#e8b440'}, 1.8), silver: lookToon({color: '#d4dae2'}, 1.8),
    ledOn: new THREE.MeshBasicMaterial({color: '#5fe0ff'}), ledOff: new THREE.MeshBasicMaterial({color: '#1a4a5a'}),
    red: new THREE.MeshBasicMaterial({color: '#ff3b30'}),
  }), []);
  const t = f / 30, blink = frac(t * 1.6) < 0.5;
  const bob = 0.003 * Math.sin(ph * Math.PI * 4);
  // legs: [x attach, z side, foot reach x], tripod groups A = (L1, R2, L3), B = (R1, L2, R3)
  const legs: [number, number, number, number][] = [[0.085, -1, 0.06, 0], [0.04, -1, 0.0, 0.5], [-0.005, -1, -0.07, 0], [0.085, 1, 0.06, 0.5], [0.04, 1, 0.0, 0], [-0.005, 1, -0.07, 0.5]];
  const antenna = (sd: number) => Array.from({length: 9}, (_, k) => {
    const wv = 0.004 * Math.sin(t * 5 + k * 0.6 + sd);
    return {p: [0.165 + k * 0.012, 0.075 + k * 0.012 - k * k * 0.0005 + wv, sd * (0.016 + k * 0.006)] as V3, r: k >= 6 ? 0.0058 : 0.0036};
  });
  return (
    <group position={p} rotation={[0, ry, 0]} scale={scale}>
      <group position={[0, bob, 0]}>
        {/* wing cases + seam + pronotum + head */}
        {[-1, 1].map((sd) => <Ball key={'w' + sd} p={[-0.01, 0.068, sd * 0.029]} s={[0.1, 0.052, 0.036]} m={sd > 0 ? M.wing : M.wing2} />)}
        <Box p={[-0.01, 0.119, 0]} s={[0.17, 0.004, 0.004]} m={M.head} />
        <Ball p={[0.094, 0.062, 0]} s={[0.04, 0.038, 0.052]} m={M.pron} />
        <Ball p={[0.142, 0.052, 0]} s={[0.03, 0.026, 0.036]} m={M.head} />
        {[-1, 1].map((sd) => (<group key={'e' + sd}>
          <Ball p={[0.156, 0.064, sd * 0.028]} s={0.012} m={M.eye} />
          <Ball p={[0.163, 0.071, sd * 0.032]} s={0.0042} m={M.hl} />
          <Bone a={[0.165, 0.04, sd * 0.016]} b={[0.19, 0.036, sd * 0.004]} r={0.0045} m={M.head} />
        </group>))}
        {/* beaded antennae with clubs */}
        {[-1, 1].map((sd) => antenna(sd).map((b, k) => <Ball key={'a' + sd + k} p={b.p} s={b.r} m={M.head} />))}
        {/* the cyborg kit: circuit board, chips, battery, LED, gold wires to the antennae */}
        <Box p={[-0.012, 0.124, 0]} s={[0.075, 0.006, 0.056]} m={M.pcb} />
        <Box p={[-0.022, 0.13, 0.011]} s={[0.022, 0.006, 0.016]} m={M.chip} />
        <Box p={[0.012, 0.13, -0.013]} s={[0.016, 0.006, 0.014]} m={M.chip} />
        {[-0.03, -0.018, -0.006, 0.006, 0.018].map((x) => <Box key={x} p={[x, 0.128, -0.026]} s={[0.006, 0.003, 0.004]} m={M.gold} />)}
        <mesh geometry={CYL} position={[-0.045, 0.136, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.012, 0.042, 0.012]} material={M.silver} castShadow dispose={null} />
        <Ball p={[0.026, 0.131, 0.016]} s={0.006} m={blink ? M.ledOn : M.ledOff} />
        <Ball p={[0.026, 0.131, -0.004]} s={0.004} m={M.red} />
        {[-1, 1].map((sd) => <Bone key={'g' + sd} a={[0.03, 0.128, sd * 0.02]} b={[0.165, 0.078, sd * 0.016]} r={0.0014} m={M.gold} />)}
        {/* six legs: coxa -> knee (up and out) -> foot, tripod gait */}
        {legs.map(([x, sd, reach, off], i) => {
          const u = frac(ph * 2 + off), st = u < 0.5, s = st ? u / 0.5 : (u - 0.5) / 0.5;
          const sw = st ? 0.022 - 0.044 * s : -0.022 + 0.044 * s, lift = st ? 0 : 0.018 * Math.sin(Math.PI * s);
          const hip: V3 = [x, 0.045, sd * 0.03], foot: V3 = [x + reach + sw, 0.003 + lift - bob, sd * 0.125];
          const knee: V3 = [(hip[0] + foot[0]) / 2 + reach * 0.2, 0.085 + lift * 0.5, sd * 0.085];
          return (<group key={'l' + i}>
            <Bone a={hip} b={knee} r={0.0055} m={M.leg} /><Ball p={knee} s={0.0062} m={M.leg} />
            <Bone a={knee} b={foot} r={0.0038} m={M.leg} /><Ball p={foot} s={0.0045} m={M.leg} />
          </group>);
        })}
      </group>
    </group>
  );
};
