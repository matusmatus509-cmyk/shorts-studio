// 03_acoustic_kitty props: lab, archive, park and home dressing. Every prop is real multi-part 3D and a pure function of time.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {useAiTexture} from '../../engine/look/aiTexture';
import {canvasTexture} from '../../engine/look/paint';
import {A, useToon, Bx, Cy, Glow, hash, cl, sm, lerp, canvasTex, type V3} from './fx';
import {T_FOLDER, T_STAMP, T_DECL, T_2006, T_CASH} from './world';

// ------------------------------------------------------------------ cropped Nano Banana decal (lit like the rest of the set)
/** crop = [u0, v0, u1, v1] in fractions of the image, origin top-left. Shows only that part of the picture on a plane of `size` metres. */
export const CropDecal: React.FC<{tex: string; crop: [number, number, number, number]; size: [number, number]; position: V3; rotation?: V3; tint?: string; flat?: boolean}> =
  ({tex, crop, size, position, rotation = [0, 0, 0], tint = '#f2ecdc', flat = false}) => {
    const map = useAiTexture(A(tex), {fallback: '#d8c8a0'});
    const m2 = useMemo(() => {
      const t = map.clone(); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      t.repeat.set(crop[2] - crop[0], crop[3] - crop[1]); t.offset.set(crop[0], 1 - crop[3]); t.needsUpdate = true; return t;
    }, [map, crop[0], crop[1], crop[2], crop[3]]);
    const mat = useMemo(() => (flat ? new THREE.MeshBasicMaterial({map: m2, color: tint}) : lookToon({map: m2, color: tint})), [m2, tint, flat]);
    return <mesh position={position} rotation={rotation} material={mat} receiveShadow><planeGeometry args={size} /></mesh>;
  };

// ================================================================== LAB
export const SteelTable: React.FC<{p: V3; len: number; dep: number; top: number}> = ({p, len, dep, top}) => {
  const steel = useToon('#8996a2', 0.9), dark = useToon('#5d6a75', 0.8), rubber = useToon('#2b2f36');
  return (<group position={p}>
    <Bx p={[0, top - 0.04, 0]} s={[len, 0.07, dep]} m={steel} />
    <Bx p={[0, top - 0.09, 0]} s={[len - 0.1, 0.04, dep - 0.1]} m={dark} />
    <Cy p={[0, (top - 0.1) / 2, 0]} r0={0.14} r1={0.1} h={top - 0.1} m={dark} />
    <Bx p={[0, 0.04, 0]} s={[1.3, 0.08, 0.5]} m={dark} />
    {[-0.55, 0.55].map((x) => <Cy key={x} p={[x, 0.025, 0.2]} r0={0.04} h={0.05} m={rubber} />)}
    {[-0.55, 0.55].map((x) => <Cy key={'b' + x} p={[x, 0.025, -0.2]} r0={0.04} h={0.05} m={rubber} />)}
    {/* wheel crank on the side */}
    <Cy p={[len / 2 + 0.02, top - 0.3, 0]} r0={0.12} h={0.05} m={dark} rot={[0, 0, Math.PI / 2]} />
    <Cy p={[len / 2 + 0.08, top - 0.3, 0.1]} r0={0.015} h={0.14} m={steel} />
    {/* raised rim */}
    <Bx p={[0, top + 0.005, dep / 2 - 0.015]} s={[len, 0.02, 0.03]} m={steel} />
    <Bx p={[0, top + 0.005, -dep / 2 + 0.015]} s={[len, 0.02, 0.03]} m={steel} />
  </group>);
};

export const SurgicalLamp: React.FC<{p: V3; h: number; cam: THREE.Vector3}> = ({p, h, cam}) => {
  const steel = useToon('#c9d0d8', 1.6), shell = useToon('#e8ecee', 1.2), glass = useMemo(() => new THREE.MeshBasicMaterial({color: '#fff3d6'}), []);
  return (<group position={p}>
    <Cy p={[0, (h - 0.2) / 2 + 0.2, 0]} r0={0.04} h={h - 0.2} m={steel} />
    <Cy p={[0, 0.2, 0]} r0={0.09} h={0.1} m={steel} />
    <Bx p={[0.35, 0.2, 0]} s={[0.7, 0.05, 0.06]} m={steel} />
    <group position={[0.7, 0.1, 0]}>
      <Cy p={[0, 0, 0]} r0={0.55} r1={0.5} h={0.12} m={shell} seg={32} />
      <mesh position={[0, -0.065, 0]} rotation={[Math.PI / 2, 0, 0]} material={glass}><circleGeometry args={[0.46, 32]} /></mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[Math.cos(i * 1.047) * 0.28, -0.07, Math.sin(i * 1.047) * 0.28]} rotation={[Math.PI / 2, 0, 0]} material={steel}><ringGeometry args={[0.04, 0.07, 14]} /></mesh>)}
      <Cy p={[0, -0.12, 0]} r0={0.05} h={0.12} m={steel} />
      <pointLight position={[0, -0.5, 0]} color="#fff0d8" intensity={2.2} distance={5} decay={1.6} />
      <Glow p={[0, -0.12, 0]} cam={cam} color="#fff1d0" size={1.3} opacity={0.16} />
    </group>
  </group>);
};

export const InstrumentCart: React.FC<{p: V3}> = ({p}) => {
  const steel = useToon('#b9c3cc', 1.6), tray = useToon('#d9dfe4', 1.6), dark = useToon('#5b6671'), copper = useToon('#d88a3e', 1.4), black = useToon('#24222a');
  const tools = useMemo(() => [-0.28, -0.18, -0.08, 0.02, 0.12].map((x, i) => ({x, z: -0.1 + hash(i) * 0.1, r: hash(i + 4) * 0.5 - 0.25, len: 0.2 + hash(i + 2) * 0.1})), []);
  return (<group position={p}>
    {[-0.34, 0.34].flatMap((x) => [-0.22, 0.22].map((z) => <Cy key={x + '' + z} p={[x, 0.4, z]} r0={0.018} h={0.8} m={steel} />))}
    <Bx p={[0, 0.8, 0]} s={[0.84, 0.03, 0.56]} m={steel} />
    <Bx p={[0, 0.82, 0]} s={[0.76, 0.014, 0.48]} m={tray} />
    <Bx p={[0, 0.3, 0]} s={[0.8, 0.03, 0.5]} m={steel} />
    {[-0.34, 0.34].flatMap((x) => [-0.22, 0.22].map((z) => <Cy key={'w' + x + z} p={[x, 0.04, z]} r0={0.04} h={0.04} m={black} rot={[Math.PI / 2, 0, 0]} />))}
    {/* tweezers, scalpels, scissors, the coil of wire and a tiny microphone */}
    {tools.map((t, i) => (<group key={i} position={[t.x, 0.84, t.z]} rotation={[0, t.r, 0]}>
      <Bx p={[0, 0, 0]} s={[0.012, 0.008, t.len]} m={steel} shadow={false} />
      <Bx p={[0, 0, t.len / 2 + 0.04]} s={[0.02, 0.01, 0.08]} m={dark} shadow={false} />
    </group>))}
    <mesh position={[0.24, 0.835, 0.0]} rotation={[Math.PI / 2, 0, 0]} material={copper} castShadow><torusGeometry args={[0.08, 0.01, 8, 28]} /></mesh>
    <mesh position={[0.24, 0.845, 0.0]} rotation={[Math.PI / 2, 0, 0]} material={copper}><torusGeometry args={[0.065, 0.01, 8, 28]} /></mesh>
    <Cy p={[0.28, 0.84, 0.17]} r0={0.014} h={0.05} m={steel} rot={[0, 0, Math.PI / 2]} />
    <Bx p={[-0.2, 0.31, 0]} s={[0.3, 0.1, 0.3]} m={dark} />
  </group>);
};

export const CageRow: React.FC<{p: V3}> = ({p}) => {
  const bar = useToon('#7d8792', 1.2), bench = useToon('#8a7c68'), pad = useToon('#e8d8b0');
  return (<group position={p}>
    <Bx p={[0, 0.78, 0]} s={[0.7, 0.06, 4.1]} m={bench} />
    {[-1.8, 1.8].flatMap((z) => [-0.28, 0.28].map((x) => <Cy key={x + '' + z} p={[x, 0.38, z]} r0={0.03} h={0.76} m={bench} />))}
    {[-1.5, -0.5, 0.5, 1.5].map((z, k) => (<group key={k} position={[0, 0.81, z]}>
      <Bx p={[0, 0.02, 0]} s={[0.58, 0.03, 0.82]} m={bar} />
      <Bx p={[0, 0.05, 0]} s={[0.5, 0.02, 0.7]} m={pad} />
      <Bx p={[0, 0.5, 0]} s={[0.6, 0.03, 0.84]} m={bar} />
      {[-0.29, 0.29].flatMap((x) => [-0.4, 0.4].map((zz) => <Cy key={x + '' + zz} p={[x, 0.26, zz]} r0={0.012} h={0.5} m={bar} />))}
      {Array.from({length: 7}, (_, i) => <Cy key={'f' + i} p={[0.29, 0.26, -0.36 + i * 0.12]} r0={0.006} h={0.5} m={bar} shadow={false} />)}
      {Array.from({length: 7}, (_, i) => <Cy key={'g' + i} p={[-0.29, 0.26, -0.36 + i * 0.12]} r0={0.006} h={0.5} m={bar} shadow={false} />)}
    </group>))}
  </group>);
};

/** wall chart: a cat skeleton drawn in the same ink style (the generated chart had a typo) */
export const CatChart: React.FC<{p: V3; rot?: V3}> = ({p, rot = [0, 0, 0]}) => {
  const tex = useMemo(() => canvasTexture(512, 384, (c) => {
    c.fillStyle = '#e6dcc0'; c.fillRect(0, 0, 512, 384); c.strokeStyle = '#241726'; c.lineWidth = 6; c.strokeRect(5, 5, 502, 374);
    c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(130, 230); c.quadraticCurveTo(260, 170, 380, 220); c.stroke();           // spine
    c.beginPath(); c.ellipse(115, 200, 45, 38, 0, 0, 6.3); c.stroke();                                // skull
    c.beginPath(); c.moveTo(92, 168); c.lineTo(100, 138); c.lineTo(118, 164); c.moveTo(126, 162); c.lineTo(142, 138); c.lineTo(146, 172); c.stroke();
    for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(185 + i * 25, 205 + (i % 2)); c.quadraticCurveTo(190 + i * 25, 255, 205 + i * 22, 268); c.stroke(); }
    c.beginPath(); c.moveTo(150, 235); c.lineTo(138, 320); c.moveTo(220, 240); c.lineTo(228, 322); c.moveTo(330, 232); c.lineTo(320, 322); c.moveTo(380, 222); c.lineTo(392, 320); c.stroke();
    c.beginPath(); c.moveTo(382, 222); c.quadraticCurveTo(470, 210, 470, 130); c.stroke();           // tail
    c.fillStyle = '#241726'; c.font = 'bold 30px "Archivo Black", Arial Black, sans-serif'; c.textAlign = 'left'; c.fillText('CAT', 26, 52);
    c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(26, 70 + i * 12); c.lineTo(110 - (i % 2) * 20, 70 + i * 12); c.stroke(); }
  }), []);
  const mat = useMemo(() => lookToon({map: tex, color: '#f4eede'}), [tex]);
  const frame = useToon('#6a5238');
  return (<group position={p} rotation={rot}>
    <Bx p={[0, 0, 0]} s={[1.42, 1.08, 0.04]} m={frame} />
    <mesh position={[0, 0, 0.023]} material={mat}><planeGeometry args={[1.32, 0.99]} /></mesh>
  </group>);
};

/** the $20,000,000 stack: lands on the table on T_CASH */
export const CashStack: React.FC<{p: V3; f: number; top: number}> = ({p, f, top}) => {
  const t = f / 30, bill = useToon('#78ad6a'), edge = useToon('#4e8442'), paper = useToon('#d9e8c8');
  const fall = cl(t / T_CASH), yy = t < T_CASH ? lerp(1.35, top + 0.1, fall * fall * (1.0 + 0.0)) : top + 0.1 + Math.max(0, 0.05 * Math.sin((t - T_CASH) * 24)) * Math.exp(-(t - T_CASH) * 6);
  const tilt = t < T_CASH ? 0.5 * (1 - fall) : 0;
  return (<group position={[p[0], yy, p[2]]} rotation={[0, 0.1, tilt]}>
    <Bx p={[0, 0, 0]} s={[0.46, 0.2, 0.3]} m={edge} />
    {[0.065, 0.03, -0.005, -0.04, -0.075].map((y, i) => <Bx key={i} p={[0, y, 0]} s={[0.462, 0.012, 0.302]} m={paper} shadow={false} />)}
    <Bx p={[0, 0.103, 0]} s={[0.44, 0.012, 0.29]} m={bill} />
    {[1, -1].map((sd) => <CropDecal key={sd} tex="decal_cash_band.jpg" crop={[0.255, 0.355, 0.745, 0.675]} size={[0.42, 0.28]} position={[0, 0, sd * 0.1525]} rotation={[0, sd > 0 ? 0 : Math.PI, 0]} tint="#f2f0e4" />)}
  </group>);
};

export const FoodBowl: React.FC<{p: V3}> = ({p}) => {
  const bowl = useToon('#d86a50', 1.2), rim = useToon('#f0e8d8'), bone = useToon('#f4efe4'), inside = useToon('#3c2a24');
  return (<group position={p}>
    <Cy p={[0, 0.05, 0]} r0={0.17} r1={0.2} h={0.1} m={bowl} seg={24} />
    <mesh position={[0, 0.098, 0]} rotation={[Math.PI / 2, 0, 0]} material={rim}><torusGeometry args={[0.2, 0.012, 8, 28]} /></mesh>
    <mesh position={[0, 0.082, 0]} rotation={[-Math.PI / 2, 0, 0]} material={inside}><circleGeometry args={[0.17, 24]} /></mesh>
    {/* a clean fish bone beside the empty bowl */}
    <group position={[0.32, 0.012, 0.12]} rotation={[0, 0.5, 0]}>
      <Bx p={[0, 0, 0]} s={[0.26, 0.012, 0.012]} m={bone} />
      {[-0.09, -0.045, 0, 0.045, 0.09].map((x) => <Bx key={x} p={[x, 0, 0]} s={[0.008, 0.01, 0.07]} m={bone} shadow={false} />)}
      <Bx p={[0.15, 0, 0]} s={[0.05, 0.01, 0.05]} m={bone} r={[0, 0.7, 0]} />
    </group>
  </group>);
};

// ================================================================== room shell pieces
/** ceiling with a visible tile grid + structure */
export const Ceiling: React.FC<{x: number; w: number; d: number; h: number; color?: string; grid?: string}> = ({x, w, d, h, color = '#e6e6e0', grid = '#b8bcb8'}) => {
  const ceil = useToon(color), g = useToon(grid), beam = useToon('#9a9c98');
  return (<group>
    <Bx p={[x, h + 0.05, 0]} s={[w, 0.1, d]} m={ceil} shadow={false} />
    {Array.from({length: Math.round(w / 1.0) + 1}, (_, i) => <Bx key={'a' + i} p={[x - w / 2 + i * (w / Math.round(w / 1.0)), h - 0.012, 0]} s={[0.05, 0.03, d]} m={g} shadow={false} />)}
    {Array.from({length: Math.round(d / 1.0) + 1}, (_, i) => <Bx key={'b' + i} p={[x, h - 0.012, -d / 2 + i * (d / Math.round(d / 1.0))]} s={[w, 0.03, 0.05]} m={g} shadow={false} />)}
    {/* a pipe + a beam so the ceiling reads as a structure */}
    <Cy p={[x - w / 2 + 0.6, h - 0.18, 0]} r0={0.05} h={d} m={beam} rot={[Math.PI / 2, 0, 0]} />
    <Bx p={[x + w / 2 - 1.0, h - 0.14, 0]} s={[0.22, 0.2, d]} m={beam} />
  </group>);
};
export const SkirtingAndTrim: React.FC<{x: number; w: number; d: number; color?: string}> = ({x, w, d, color = '#d8d2c4'}) => {
  const m = useToon(color);
  return (<group>
    <Bx p={[x, 0.07, -d / 2 + 0.12]} s={[w, 0.14, 0.04]} m={m} shadow={false} />
    <Bx p={[x, 0.07, d / 2 - 0.12]} s={[w, 0.14, 0.04]} m={m} shadow={false} />
    <Bx p={[x - w / 2 + 0.12, 0.07, 0]} s={[0.04, 0.14, d]} m={m} shadow={false} />
    <Bx p={[x + w / 2 - 0.12, 0.07, 0]} s={[0.04, 0.14, d]} m={m} shadow={false} />
  </group>);
};

// ================================================================== ARCHIVE
export const FileCabinet: React.FC<{p: V3; ry?: number; h?: number; cols?: number}> = ({p, ry = 0, h = 1.3, cols = 4}) => {
  const body = useToon('#8c929c', 1.0), front = useToon('#9aa1ab', 1.0), handle = useToon('#2b2f36'), label = useToon('#efe6c8');
  return (<group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, h / 2, 0]} s={[0.5, h, 0.56]} m={body} />
    {Array.from({length: cols}, (_, i) => { const y = 0.14 + i * ((h - 0.2) / cols);
      return (<group key={i} position={[0, y, 0.285]}>
        <Bx p={[0, 0.1, 0]} s={[0.46, (h - 0.2) / cols - 0.03, 0.03]} m={front} />
        <Bx p={[0, 0.1, 0.025]} s={[0.12, 0.05, 0.01]} m={label} shadow={false} />
        <Bx p={[0, 0.02, 0.03]} s={[0.15, 0.02, 0.03]} m={handle} shadow={false} />
      </group>); })}
  </group>);
};
export const ArchiveBoxes: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => {
  const card = useToon('#bf9a68'), card2 = useToon('#a9854f'), folder = useToon('#d9b873'), paper = useToon('#ece4cc');
  return (<group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.17, 0]} s={[0.6, 0.34, 0.42]} m={card} />
    <Bx p={[0, 0.34, 0.2]} s={[0.6, 0.02, 0.04]} m={card2} shadow={false} />
    {Array.from({length: 9}, (_, i) => <Bx key={i} p={[-0.24 + i * 0.06, 0.38, 0]} s={[0.035, 0.18 + hash(i) * 0.06, 0.34]} m={i % 2 ? folder : paper} r={[0, 0, (hash(i + 3) - 0.5) * 0.18]} shadow={false} />)}
  </group>);
};
export const PaperScatter: React.FC<{p: V3; n?: number; r?: number; seed?: number}> = ({p, n = 8, r = 1.0, seed = 1}) => {
  const paper = useToon('#efe7d0'), folder = useToon('#d3ae68');
  const items = useMemo(() => Array.from({length: n}, (_, i) => ({x: (hash(seed + i) - 0.5) * r * 2, z: (hash(seed + i + 40) - 0.5) * r * 2, ry: hash(seed + i + 80) * 6.28, f: hash(seed + i + 120) > 0.6})), [n, r, seed]);
  return (<group position={p}>
    {items.map((q, i) => <mesh key={i} position={[q.x, 0.008 + i * 0.0012, q.z]} rotation={[-Math.PI / 2, 0, q.ry]} material={q.f ? folder : paper} receiveShadow><planeGeometry args={q.f ? [0.3, 0.38] : [0.22, 0.29]} /></mesh>)}
  </group>);
};

export const Desk: React.FC<{p: V3; w: number; d: number; top: number}> = ({p, w, d, top}) => {
  const wood = useToon('#6e4a30', 0.6), wood2 = useToon('#5a3c26', 0.4), metal = useToon('#2d2f36');
  return (<group position={p}>
    <Bx p={[0, top - 0.035, 0]} s={[w, 0.07, d]} m={wood} />
    <Bx p={[0, top - 0.075, 0]} s={[w - 0.05, 0.02, d - 0.05]} m={wood2} shadow={false} />
    {[-1, 1].map((sd) => <Bx key={sd} p={[sd * (w / 2 - 0.3), (top - 0.07) / 2, 0]} s={[0.55, top - 0.07, d - 0.08]} m={wood2} />)}
    {[-1, 1].flatMap((sd) => [0, 1, 2].map((i) => <Bx key={sd + '-' + i} p={[sd * (w / 2 - 0.3), 0.15 + i * 0.21, d / 2 - 0.035]} s={[0.46, 0.17, 0.02]} m={wood} shadow={false} />))}
    {[-1, 1].flatMap((sd) => [0, 1, 2].map((i) => <Bx key={'h' + sd + i} p={[sd * (w / 2 - 0.3), 0.15 + i * 0.21, d / 2 - 0.015]} s={[0.12, 0.02, 0.02]} m={metal} shadow={false} />))}
    <Bx p={[0, 0.3, -d / 2 + 0.04]} s={[w - 1.2, 0.5, 0.03]} m={wood2} />
  </group>);
};
export const OfficeChair: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => {
  const seat = useToon('#59664a'), metal = useToon('#363a42', 1.2);
  return (<group position={p} rotation={[0, ry, 0]}>
    <Cy p={[0, 0.25, 0]} r0={0.025} h={0.4} m={metal} />
    {[0, 1, 2, 3, 4].map((i) => <Bx key={i} p={[Math.cos(i * 1.257) * 0.17, 0.045, Math.sin(i * 1.257) * 0.17]} s={[0.36, 0.03, 0.05]} m={metal} r={[0, -i * 1.257, 0]} shadow={false} />)}
    <Bx p={[0, 0.46, 0]} s={[0.46, 0.08, 0.44]} m={seat} />
    <Bx p={[0, 0.74, -0.22]} s={[0.44, 0.5, 0.06]} m={seat} r={[-0.1, 0, 0]} />
  </group>);
};
export const GreenLamp: React.FC<{p: V3; cam: THREE.Vector3}> = ({p, cam}) => {
  const brass = useToon('#c9a23c', 1.6), green = useToon('#2f9a62', 1.6);
  return (<group position={p}>
    <Cy p={[0, 0.015, 0]} r0={0.07} h={0.03} m={brass} />
    <Cy p={[0, 0.18, 0]} r0={0.012} h={0.34} m={brass} />
    <mesh position={[0.07, 0.36, 0]} rotation={[0, 0, 0.35]} material={green} castShadow><cylinderGeometry args={[0.04, 0.12, 0.2, 14, 1, true, 0, 3.4]} /></mesh>
    <pointLight position={[0.06, 0.34, 0.02]} color="#ffd88c" intensity={3.2} distance={4.5} decay={1.5} />
    <Glow p={[0.1, 0.3, 0.04]} cam={cam} color="#ffd070" size={0.5} opacity={0.4} />
  </group>);
};
export const RedPhone: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => {
  const red = useToon('#c63a2e', 1.6), dark = useToon('#241f24'), cream = useToon('#efe7d2');
  return (<group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.05, 0]} s={[0.26, 0.1, 0.22]} m={red} />
    <mesh position={[0, 0.112, 0]} rotation={[Math.PI / 2, 0, 0]} material={cream}><ringGeometry args={[0.02, 0.055, 18]} /></mesh>
    <Bx p={[0, 0.125, -0.07]} s={[0.26, 0.04, 0.06]} m={red} />
    <Cy p={[-0.125, 0.14, -0.07]} r0={0.025} h={0.05} m={dark} />
    <Cy p={[0.125, 0.14, -0.07]} r0={0.025} h={0.05} m={dark} />
    <mesh position={[0, 0.21, -0.06]} rotation={[0, 0, Math.PI / 2]} material={red}><torusGeometry args={[0.04, 0.012, 8, 16, Math.PI]} /></mesh>
  </group>);
};
export const Typewriter: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => {
  const body = useToon('#4b5560', 1.2), key = useToon('#efe7d0'), paper = useToon('#f2ead2'), dark = useToon('#1c1a20');
  return (<group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.07, 0]} s={[0.36, 0.12, 0.3]} m={body} />
    <Bx p={[0, 0.16, -0.1]} s={[0.34, 0.1, 0.1]} m={body} />
    {Array.from({length: 12}, (_, i) => <Cy key={i} p={[-0.14 + (i % 6) * 0.056, 0.14 + Math.floor(i / 6) * 0.015, 0.06 + Math.floor(i / 6) * 0.05]} r0={0.014} h={0.012} m={key} shadow={false} />)}
    <Cy p={[0, 0.24, -0.14]} r0={0.03} h={0.36} m={dark} rot={[0, 0, Math.PI / 2]} />
    <mesh position={[0, 0.3, -0.16]} rotation={[-0.15, 0, 0]} material={paper}><planeGeometry args={[0.26, 0.2]} /></mesh>
  </group>);
};
export const Pendant: React.FC<{p: V3; ceilY: number; cam: THREE.Vector3}> = ({p, ceilY, cam}) => {
  const shade = useToon('#59605a', 1.0), cord = useToon('#1c1c20'), bulb = useMemo(() => new THREE.MeshBasicMaterial({color: '#fff0c8'}), []);
  const len = ceilY - p[1];
  return (<group position={p}>
    <Cy p={[0, len / 2, 0]} r0={0.008} h={len} m={cord} shadow={false} />
    <mesh position={[0, 0.07, 0]} material={shade} castShadow><coneGeometry args={[0.24, 0.16, 20, 1, true]} /></mesh>
    <mesh position={[0, 0.0, 0]} material={bulb}><sphereGeometry args={[0.055, 10, 8]} /></mesh>
    <pointLight position={[0, -0.12, 0]} color="#ffe2a8" intensity={2.6} distance={5} decay={1.5} />
    <Glow p={[0, -0.04, 0]} cam={cam} color="#ffe0a0" size={0.7} opacity={0.4} />
  </group>);
};

/** world map on a corkboard with pins and red string; the biggest red string runs to the "Soviet" bloc */
export const CorkMap: React.FC<{p: V3; rot?: V3}> = ({p, rot = [0, 0, 0]}) => {
  const tex = useMemo(() => canvasTexture(768, 512, (c) => {
    c.fillStyle = '#9fc4d2'; c.fillRect(0, 0, 768, 512);
    c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#241726';
    const blob = (pts: [number, number][], col: string) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const q = pts[i], pq = pts[i - 1]; c.quadraticCurveTo(pq[0], pq[1], (pq[0] + q[0]) / 2, (pq[1] + q[1]) / 2); } c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); };
    blob([[60, 120], [150, 70], [250, 90], [290, 170], [240, 250], [170, 270], [110, 210]], '#d9c58e');                     // N. America
    blob([[210, 290], [270, 300], [290, 380], [250, 470], [215, 400]], '#cdbb82');                                          // S. America
    blob([[390, 120], [470, 80], [600, 70], [720, 110], [740, 190], [660, 250], [560, 230], [470, 200], [400, 190]], '#c9806a'); // Eurasia (the red bloc)
    blob([[400, 240], [470, 250], [510, 320], [480, 420], [430, 380], [400, 300]], '#d3c186');                              // Africa
    blob([[620, 340], [700, 350], [720, 410], [650, 430]], '#d9c58e');                                                      // Australia
    c.strokeStyle = 'rgba(36,23,38,0.25)'; c.lineWidth = 2; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, i * 85); c.lineTo(768, i * 85); c.stroke(); }
    c.strokeStyle = '#c4281e'; c.lineWidth = 5; c.beginPath(); c.moveTo(170, 150); c.lineTo(520, 130); c.lineTo(640, 150); c.moveTo(520, 130); c.lineTo(450, 300); c.moveTo(170, 150); c.lineTo(250, 360); c.stroke();
    for (const [x, y] of [[170, 150], [520, 130], [640, 150], [450, 300], [250, 360]]) { c.fillStyle = '#f2c418'; c.beginPath(); c.arc(x, y, 11, 0, 6.3); c.fill(); c.strokeStyle = '#241726'; c.lineWidth = 3; c.stroke(); }
  }), []);
  const mat = useMemo(() => lookToon({map: tex, color: '#f4eede'}), [tex]);
  const frame = useToon('#7a5430');
  return (<group position={p} rotation={rot}>
    <Bx p={[0, 0, 0]} s={[2.0, 1.4, 0.05]} m={frame} />
    <mesh position={[0, 0, 0.03]} material={mat}><planeGeometry args={[1.88, 1.27]} /></mesh>
  </group>);
};

/** the secret folder: slams onto the desk on T_FOLDER. A DECLASSIFIED stamp appears on T_DECL. */
export const SecretFolder: React.FC<{p: V3; f: number; ry?: number}> = ({p, f, ry = 0}) => {
  const t = f / 30, tabM = useToon('#c9a566');
  const fall = cl((t - (T_FOLDER - 0.32)) / 0.32), y = t < T_FOLDER - 0.32 ? 0.9 : lerp(0.9, 0, fall * fall) + Math.max(0, 0.03 * Math.sin((t - T_FOLDER) * 26)) * Math.exp(-(t - T_FOLDER) * 7);
  const slap = t < T_FOLDER ? 0.5 * (1 - fall) : 0;
  const declTex = useMemo(() => canvasTex(512, 160, (g) => {
    g.translate(256, 80); g.rotate(-0.12); g.strokeStyle = '#b3201a'; g.fillStyle = '#b3201a'; g.lineWidth = 9; g.strokeRect(-236, -58, 472, 116);
    g.font = '76px "Archivo Black", Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DECLASSIFIED', 0, -8);
    g.font = '40px "Archivo Black", Arial Black, sans-serif'; g.fillText('2001', 0, 36);
  }), []);
  const declM = useMemo(() => new THREE.MeshBasicMaterial({map: declTex, transparent: true, depthWrite: false}), [declTex]);
  const showDecl = t >= T_DECL;
  const pop = showDecl ? 1 + 0.5 * Math.exp(-(t - T_DECL) * 14) * Math.cos((t - T_DECL) * 30) : 0;
  return (<group position={[p[0], p[1] + y, p[2]]} rotation={[slap, ry, 0]}>
    <CropDecal tex="decal_secret_folder.jpg" crop={[0.07, 0.13, 0.94, 0.87]} size={[0.62, 0.44]} position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} tint="#eee6d4" />
    <Bx p={[0, 0.002, 0]} s={[0.62, 0.006, 0.44]} m={tabM} shadow={false} />
    {showDecl && <mesh position={[0.02, 0.012, 0.0]} rotation={[-Math.PI / 2, 0, 0]} scale={pop} material={declM}><planeGeometry args={[0.52, 0.16]} /></mesh>}
  </group>);
};

/** the final memo + the stamp that hits it on T_STAMP (a patch hides the baked-in stamp until then) */
export const MemoStamp: React.FC<{p: V3; f: number; ry?: number}> = ({p, f, ry = 0}) => {
  const t = f / 30, wood = useToon('#6e4a30', 0.6), rubber = useToon('#c63a2e'), patch = useToon('#ecdfb8');
  const down = cl((t - (T_STAMP - 0.3)) / 0.3), up = cl((t - (T_STAMP + 0.16)) / 0.3);
  const hy = t < T_STAMP - 0.3 ? 0.62 : t < T_STAMP ? lerp(0.62, 0.05, down * down) : t < T_STAMP + 0.16 ? 0.05 : lerp(0.05, 0.7, sm(up));
  const hidden = t < T_STAMP;
  return (<group position={p} rotation={[0, ry, 0]}>
    {/* paper: 0.5 x 0.64 m */}
    <CropDecal tex="decal_memo.jpg" crop={[0.145, 0.045, 0.855, 0.955]} size={[0.5, 0.64]} position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} tint="#eee6d2" />
    {hidden && <mesh position={[0, 0.0065, 0.165]} rotation={[-Math.PI / 2, 0, 0]} material={patch}><planeGeometry args={[0.5, 0.3]} /></mesh>}
    {/* the rubber stamp, held above the lower half of the memo */}
    <group position={[0.02, hy, 0.14]}>
      <Cy p={[0, 0.2, 0]} r0={0.03} h={0.16} m={wood} />
      <Cy p={[0, 0.3, 0]} r0={0.05} r1={0.03} h={0.04} m={wood} />
      <Bx p={[0, 0.06, 0]} s={[0.36, 0.06, 0.15]} m={wood} />
      <Bx p={[0, 0.02, 0]} s={[0.34, 0.03, 0.14]} m={rubber} />
    </group>
  </group>);
};

/** desk calendar: 2001 page, flips to 2006 on T_2006 */
export const DeskCalendar: React.FC<{p: V3; f: number; ry?: number}> = ({p, f, ry = 0}) => {
  const t = f / 30, card = useToon('#f3ead2'), ring = useToon('#2a2d34', 1.2), stand = useToon('#8a6a46');
  const mk = (yr: string) => canvasTex(256, 256, (g) => {
    g.fillStyle = '#f6eed8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c4281e'; g.fillRect(0, 0, 256, 62);
    g.fillStyle = '#fff6e0'; g.font = '44px "Archivo Black", Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('YEAR', 128, 34);
    g.fillStyle = '#241726'; g.font = '96px "Archivo Black", Arial Black, sans-serif'; g.fillText(yr, 128, 150);
    g.strokeStyle = '#241726'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 250);
  });
  const t01 = useMemo(() => mk('2001'), []), t06 = useMemo(() => mk('2006'), []);
  const m01 = useMemo(() => lookToon({map: t01, color: '#f4eede'}), [t01]), m06 = useMemo(() => lookToon({map: t06, color: '#f4eede'}), [t06]);
  const flip = cl((t - T_2006) / 0.22), after = t >= T_2006;
  return (<group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.02, 0]} s={[0.4, 0.04, 0.12]} m={stand} />
    <group position={[0, 0.03, 0]} rotation={[-0.2, 0, 0]}>
      <Bx p={[0, 0.2, 0]} s={[0.36, 0.38, 0.03]} m={card} />
      <mesh position={[0, 0.2, 0.0165]} material={after ? m06 : m01}><planeGeometry args={[0.33, 0.33]} /></mesh>
      {after && flip < 1 && <mesh position={[0, 0.2 + 0.17 * (1 - flip), 0.02]} scale={[1, Math.max(0.02, 1 - flip), 1]} material={m01}><planeGeometry args={[0.33, 0.33]} /></mesh>}
      {[-0.12, -0.04, 0.04, 0.12].map((x) => <Cy key={x} p={[x, 0.385, 0.0]} r0={0.012} h={0.06} m={ring} rot={[Math.PI / 2, 0, 0]} />)}
    </group>
  </group>);
};

// ================================================================== PARK
export const BareTree: React.FC<{p: V3; h?: number; seed?: number}> = ({p, h = 5.5, seed = 1}) => {
  const bark = useToon('#3e352f'), bark2 = useToon('#4a3f37');
  const segs = useMemo(() => {
    const out: {pos: V3; q: THREE.Quaternion; len: number; r: number}[] = [];
    const rec = (base: THREE.Vector3, dir: THREE.Vector3, len: number, r: number, depth: number, s: number) => {
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      const mid = base.clone().addScaledVector(dir.clone().normalize(), len / 2);
      out.push({pos: [mid.x, mid.y, mid.z], q, len, r});
      if (depth <= 0) return;
      const tip = base.clone().addScaledVector(dir.clone().normalize(), len);
      const n = depth === 3 ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + hash(s + i) * 1.2, spread = 0.55 + hash(s + i * 3) * 0.55;
        const nd = new THREE.Vector3(Math.sin(spread) * Math.cos(a), Math.cos(spread) * 0.9 + 0.25, Math.sin(spread) * Math.sin(a)).add(dir.clone().normalize().multiplyScalar(0.6));
        rec(tip.clone().addScaledVector(dir.clone().normalize(), -len * 0.12 * i), nd, len * (0.7 + hash(s + i * 7) * 0.12), r * 0.62, depth - 1, s * 7 + i + 1);
      }
    };
    rec(new THREE.Vector3(0, 0, 0), new THREE.Vector3((hash(seed) - 0.5) * 0.12, 1, (hash(seed + 5) - 0.5) * 0.12), h * 0.42, 0.2, 3, seed * 13 + 1);
    return out;
  }, [h, seed]);
  return (<group position={p}>
    {segs.map((s, i) => (<mesh key={i} position={s.pos} quaternion={s.q} material={i % 3 ? bark : bark2} castShadow><cylinderGeometry args={[s.r * 0.62, s.r, s.len, 7]} /></mesh>))}
  </group>);
};

export const IronFence: React.FC<{x0: number; x1: number; z: number; h?: number; gap?: [number, number]}> = ({x0, x1, z, h = 1.7, gap}) => {
  const iron = useMemo(() => lookToon({color: '#22232b'}, 1.0), []);
  const stone = useToon('#8c8478');
  const bars = useMemo(() => { const a: number[] = []; for (let x = x0; x <= x1; x += 0.2) if (!gap || x < gap[0] || x > gap[1]) a.push(x); return a; }, [x0, x1, gap]);
  const inst = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018, 0.018, h, 6), iron, bars.length), d = new THREE.Object3D();
    bars.forEach((x, i) => { d.position.set(x, h / 2, z); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
    m.castShadow = true; m.frustumCulled = false; return m;
  }, [bars, h, z, iron]);
  const spikes = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.ConeGeometry(0.03, 0.12, 4), iron, bars.length), d = new THREE.Object3D();
    bars.forEach((x, i) => { d.position.set(x, h + 0.05, z); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
    m.frustumCulled = false; return m;
  }, [bars, h, z, iron]);
  const seg = gap ? [[x0, gap[0]], [gap[1], x1]] : [[x0, x1]];
  return (<group>
    <primitive object={inst} /><primitive object={spikes} />
    {seg.map(([a, b], i) => (<group key={i}>
      <Bx p={[(a + b) / 2, h * 0.22, z]} s={[b - a, 0.05, 0.05]} m={iron} />
      <Bx p={[(a + b) / 2, h * 0.9, z]} s={[b - a, 0.05, 0.05]} m={iron} />
      <Bx p={[(a + b) / 2, 0.12, z]} s={[b - a, 0.24, 0.3]} m={stone} />
    </group>))}
    {[x0, x1, ...(gap ? gap : [])].map((x, i) => <Bx key={'p' + i} p={[x, h * 0.62, z]} s={[0.3, h * 1.24, 0.3]} m={stone} />)}
  </group>);
};

export const ParkBench: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => {
  const slat = useToon('#8a5e3a', 0.6), iron = useToon('#26272e', 1.0);
  return (<group position={p} rotation={[0, ry, 0]}>
    {[-0.24, -0.08, 0.08, 0.24].map((z) => <Bx key={z} p={[0, 0.5, z]} s={[1.6, 0.04, 0.12]} m={slat} />)}
    {[0.64, 0.8, 0.96].map((y, i) => <Bx key={y} p={[0, y, -0.3 - i * 0.025]} s={[1.6, 0.11, 0.035]} m={slat} r={[-0.18, 0, 0]} />)}
    {[-0.72, 0.72].map((x) => (<group key={x}>
      <Bx p={[x, 0.25, 0]} s={[0.05, 0.5, 0.58]} m={iron} />
      <Bx p={[x, 0.68, -0.3]} s={[0.05, 0.7, 0.05]} m={iron} r={[-0.18, 0, 0]} />
      <Bx p={[x, 0.62, 0]} s={[0.07, 0.04, 0.6]} m={iron} />
    </group>))}
  </group>);
};

export const StreetLamp: React.FC<{p: V3; cam: THREE.Vector3; f: number}> = ({p, cam, f}) => {
  const iron = useToon('#1f2229', 1.0), lampM = useMemo(() => new THREE.MeshBasicMaterial({color: '#ffe2a0'}), []);
  const fl = 0.95 + 0.05 * Math.sin(f * 0.37 + p[0]);
  return (<group position={p}>
    <Cy p={[0, 0.1, 0]} r0={0.17} r1={0.12} h={0.2} m={iron} />
    <Cy p={[0, 1.7, 0]} r0={0.05} r1={0.035} h={3.2} m={iron} />
    <Cy p={[0, 3.3, 0]} r0={0.1} r1={0.07} h={0.1} m={iron} />
    <mesh position={[0, 3.52, 0]} material={lampM}><cylinderGeometry args={[0.16, 0.12, 0.34, 8]} /></mesh>
    <mesh position={[0, 3.74, 0]} material={iron}><coneGeometry args={[0.24, 0.16, 8]} /></mesh>
    <pointLight position={[0, 3.4, 0.3]} color="#ffc878" intensity={7 * fl} distance={11} decay={1.5} />
    <Glow p={[0, 3.52, 0]} cam={cam} color="#ffc070" size={2.2 * fl} opacity={0.5} />
  </group>);
};

/** fallen leaves: instanced flat quads (micro detail for low cameras) */
export const LeafScatter: React.FC<{area: [number, number, number, number]; count: number; seed?: number; y?: number}> = ({area, count, seed = 1, y = 0.015}) => {
  const inst = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.1, 0.14); geo.rotateX(-Math.PI / 2);
    const mat = lookToon({color: '#ffffff', side: THREE.DoubleSide});
    const m = new THREE.InstancedMesh(geo, mat, count), d = new THREE.Object3D(), cols = ['#a8602c', '#8a4a24', '#c88a3c', '#6e3c20', '#b26e30'];
    for (let i = 0; i < count; i++) {
      d.position.set(lerp(area[0], area[1], hash(seed + i)), y + hash(seed + i + 9) * 0.01, lerp(area[2], area[3], hash(seed + i + 19)));
      d.rotation.set((hash(seed + i + 29) - 0.5) * 0.4, hash(seed + i + 39) * 6.28, (hash(seed + i + 49) - 0.5) * 0.4);
      d.scale.setScalar(0.7 + hash(seed + i + 59) * 1.0); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, new THREE.Color(cols[Math.floor(hash(seed + i + 69) * cols.length)]));
    }
    m.receiveShadow = true; m.frustumCulled = false; if (m.instanceColor) m.instanceColor.needsUpdate = true; return m;
  }, [area[0], area[1], area[2], area[3], count, seed, y]);
  return <primitive object={inst} />;
};

/** a plain sunny sky picture for the window of the home room (no dusk image there) */
export const SunnySky: React.FC<{p: V3; ry?: number; size: [number, number]}> = ({p, ry = 0, size}) => {
  const tex = useMemo(() => canvasTex(512, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#9cc8ec'); gr.addColorStop(0.6, '#ffe2b0'); gr.addColorStop(1, '#ffd08a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    const sun = g.createRadialGradient(380, 160, 4, 380, 160, 90); sun.addColorStop(0, 'rgba(255,250,220,1)'); sun.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = sun; g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#7a9a62'; g.beginPath(); g.moveTo(0, 220); g.quadraticCurveTo(120, 180, 260, 215); g.quadraticCurveTo(400, 190, 512, 225); g.lineTo(512, 256); g.lineTo(0, 256); g.fill();
  }), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({map: tex, fog: false}), [tex]);
  return <mesh position={p} rotation={[0, ry, 0]} material={mat}><planeGeometry args={size} /></mesh>;
};

