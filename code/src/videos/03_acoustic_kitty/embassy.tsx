// 03_acoustic_kitty v4 "Cold War" beat at the Soviet embassy: a waving red flag on the embassy pole, a lit window where two men
// talk (silhouettes that bob in turn + sound waves rolling out = "they needed ears inside"), and a brass plaque on the gate pillar.
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useToon, Bx, canvasTex, type V3} from './fx';

const star = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath(); g.fill();
};

/** red flag with a gold star and a simple hammer and sickle; the cloth waves (vertex wave rebuilt per frame) */
export const SovietFlag: React.FC<{pole: V3; t: number}> = ({pole, t}) => {
  const tex = useMemo(() => canvasTex(512, 340, (g) => {
    g.fillStyle = '#c8102e'; g.fillRect(0, 0, 512, 340);
    g.fillStyle = '#ffd34a'; star(g, 92, 62, 30);
    g.lineWidth = 16; g.strokeStyle = '#ffd34a'; g.lineCap = 'round';
    g.beginPath(); g.arc(98, 150, 46, Math.PI * 0.95, Math.PI * 0.2, true); g.stroke();
    g.beginPath(); g.moveTo(70, 196); g.lineTo(130, 124); g.stroke(); g.fillRect(112, 104, 44, 22);
  }), []);
  const mat = useMemo(() => new THREE.MeshToonMaterial({map: tex, side: THREE.DoubleSide}), [tex]);
  const W = 1.9, H = 1.25;
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(W, H, 18, 6), P = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i) + W / 2, u = x / W;
      P.setZ(i, Math.sin(x * 3.4 - t * 6.5) * 0.12 * u + Math.sin(x * 7 - t * 9) * 0.03 * u);
      P.setY(i, P.getY(i) - u * u * 0.08 + Math.sin(x * 2 - t * 4) * 0.03 * u);
    }
    g.computeVertexNormals(); return g;
  }, [t]);
  useEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo} material={mat} position={[pole[0] + W / 2 + 0.06, pole[1] - H / 2 - 0.05, pole[2]]} castShadow />;
};

/** a lit window with two talking silhouettes and sound waves rolling out toward -z (the street) */
export const TalkWindow: React.FC<{p: V3; t: number}> = ({p, t}) => {
  const stone = useToon('#d8d0c0'), frame = useToon('#5a4a3c');
  const room = useMemo(() => canvasTex(256, 320, (g) => {
    const gr = g.createRadialGradient(128, 150, 20, 128, 160, 220); gr.addColorStop(0, '#ffe3a0'); gr.addColorStop(1, '#d4833a');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
    g.fillStyle = 'rgba(120,60,20,0.35)'; g.fillRect(0, 230, 256, 90);
  }), []);
  const sil = useMemo(() => [false, true].map((hat) => canvasTex(128, 192, (g) => {
    g.fillStyle = '#2a1a1c';
    g.beginPath(); g.arc(64, 64, 34, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(14, 192); g.quadraticCurveTo(18, 104, 64, 100); g.quadraticCurveTo(110, 104, 114, 192); g.fill();
    if (hat) { g.fillRect(22, 30, 84, 10); g.fillRect(36, 6, 56, 28); }
  })), []);
  const roomM = useMemo(() => new THREE.MeshBasicMaterial({map: room, toneMapped: false}), [room]);
  const silM = useMemo(() => sil.map((s) => new THREE.MeshBasicMaterial({map: s, transparent: true})), [sil]);
  const waveM = useMemo(() => [0, 1, 2].map(() => new THREE.MeshBasicMaterial({color: '#ffe6a8', transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide})), []);
  const W = 1.2, H = 1.55, talkA = Math.sin(t * 5) > 0;
  const waves = [0, 1, 2].map((k) => { const u = (t * 1.25 + k / 3) % 1; return {u, r: 0.35 + u * 1.5, o: (1 - u) * 0.7}; });
  return (<group position={p}>
    {/* stone surround + frame + mullion */}
    <Bx p={[0, 0, 0.06]} s={[W + 0.5, H + 0.5, 0.1]} m={stone} />
    <mesh position={[0, 0, -0.005]} rotation={[0, Math.PI, 0]} material={roomM}><planeGeometry args={[W, H]} /></mesh>
    {[0, 1].map((i) => (
      <mesh key={i} position={[(i ? 0.27 : -0.27), -0.18 + ((i ? !talkA : talkA) ? 0.025 * Math.abs(Math.sin(t * 13)) : 0), -0.012]} rotation={[0, Math.PI, 0]} material={silM[i]}>
        <planeGeometry args={[0.42, 0.63]} /></mesh>))}
    <Bx p={[0, 0, -0.02]} s={[0.06, H, 0.05]} m={frame} />
    <Bx p={[0, 0.2, -0.02]} s={[W, 0.05, 0.05]} m={frame} />
    {[-1, 1].map((s) => <Bx key={'v' + s} p={[s * (W / 2 + 0.02), 0, -0.02]} s={[0.06, H + 0.06, 0.06]} m={frame} />)}
    {[-1, 1].map((s) => <Bx key={'h' + s} p={[0, s * (H / 2 + 0.02), -0.02]} s={[W + 0.1, 0.06, 0.06]} m={frame} />)}
    {/* sound waves roll out toward the street */}
    {waves.map((w, i) => {
      waveM[i].opacity = w.o;
      return <mesh key={'w' + i} position={[0, 0.0, -0.15 - w.u * 1.2]} scale={w.r * 0.5} material={waveM[i]}><torusGeometry args={[1, 0.05, 6, 40]} /></mesh>;
    })}
  </group>);
};

/** stone gate pillar with a brass plaque */
export const PlaquePillar: React.FC<{p: V3}> = ({p}) => {
  const stone = useToon('#cfc6b4'), cap = useToon('#b9b0a0');
  const tex = useMemo(() => canvasTex(512, 300, (g) => {
    g.fillStyle = '#b8862e'; g.fillRect(0, 0, 512, 300); g.strokeStyle = '#6a4a14'; g.lineWidth = 14; g.strokeRect(10, 10, 492, 280);
    g.fillStyle = '#c8102e'; star(g, 256, 74, 40);
    g.fillStyle = '#2a1a08'; g.font = 'bold 50px "Archivo Black", Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('EMBASSY OF THE', 256, 160); g.font = 'bold 76px "Archivo Black", Arial Black, sans-serif'; g.fillText('U.S.S.R.', 256, 232);
  }), []);
  const m = useMemo(() => new THREE.MeshToonMaterial({map: tex}), [tex]);
  return (<group position={p}>
    <Bx p={[0, 1.1, 0]} s={[0.5, 2.2, 0.5]} m={stone} />
    <Bx p={[0, 2.25, 0]} s={[0.6, 0.12, 0.6]} m={cap} />
    <mesh position={[0, 1.45, -0.252]} rotation={[0, Math.PI, 0]} material={m}><planeGeometry args={[0.42, 0.25]} /></mesh>
  </group>);
};
