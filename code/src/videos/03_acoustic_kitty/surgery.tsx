// 03_acoustic_kitty v2 story props: surgical drape, heart monitor, floor tape measure, tweezers that place each implant,
// pop-up callout tags (in-world cards with a leader line) and the cat carrier the agent opens in the park.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {lookToon} from '../../engine/look/look';
import {useToon, Bx, Cy, canvasTex, cl, sm, lerp, type V3} from './fx';

const UPV = new THREE.Vector3(0, 1, 0);
const backOut = (u: number) => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };

// ------------------------------------------------------------------ surgical drape + chin roll on the steel table
export const Drape: React.FC<{c: [number, number]; top: number; chin: boolean}> = ({c, top, chin}) => {
  const green = useToon('#3f9a84'), green2 = useToon('#2f806c'), roll = useToon('#d6e6ee');
  return (<group>
    <Bx p={[c[0] - 0.1, top + 0.006, c[1]]} s={[1.55, 0.012, 0.86]} m={green} />
    <Bx p={[c[0] - 0.1, top - 0.11, c[1] + 0.44]} s={[1.55, 0.23, 0.012]} r={[0.08, 0, 0]} m={green2} />
    <Bx p={[c[0] - 0.1, top - 0.11, c[1] - 0.44]} s={[1.55, 0.23, 0.012]} r={[-0.08, 0, 0]} m={green2} />
    {[-0.45, -0.05, 0.32].map((x, i) => <Bx key={i} p={[c[0] + x, top + 0.013, c[1] + 0.3 - i * 0.12]} s={[0.24, 0.006, 0.02]} r={[0, 0.3 + i * 0.4, 0]} m={green2} shadow={false} />)}
    {chin && <Cy p={[c[0] + 0.16, top + 0.04, c[1]]} r0={0.028} h={0.24} m={roll} rot={[Math.PI / 2, 0, 0]} />}
  </group>);
};

// ------------------------------------------------------------------ heart monitor on a pole, the ECG trace scrolls
export const EcgMonitor: React.FC<{p: V3; ry: number; t: number}> = ({p, ry, t}) => {
  const body = useToon('#d9d4c6', 1.0), dark = useToon('#3a3f46'), pole = useToon('#a9b2bb', 1.4);
  const tex = useMemo(() => {
    const tx = canvasTex(512, 256, (g) => {
      g.fillStyle = '#06241c'; g.fillRect(0, 0, 512, 256);
      g.strokeStyle = 'rgba(80,200,150,0.18)'; g.lineWidth = 2;
      for (let x = 0; x <= 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
      for (let y = 0; y <= 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
      g.strokeStyle = '#6cff9a'; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath();
      for (let b = 0; b < 2; b++) {
        const o = b * 256; g.moveTo(o, 150); g.lineTo(o + 70, 150); g.lineTo(o + 84, 132); g.lineTo(o + 96, 150); g.lineTo(o + 112, 150);
        g.lineTo(o + 122, 172); g.lineTo(o + 136, 40); g.lineTo(o + 150, 196); g.lineTo(o + 160, 150); g.lineTo(o + 196, 150); g.lineTo(o + 214, 124); g.lineTo(o + 234, 150); g.lineTo(o + 256, 150);
      }
      g.stroke();
    });
    if (tx) { tx.wrapS = THREE.RepeatWrapping; }
    return tx;
  }, []);
  const scr = useMemo(() => new THREE.MeshBasicMaterial({map: tex, toneMapped: false}), [tex]);
  if (tex) tex.offset.x = (t * 0.55) % 1;
  return (<group position={p} rotation={[0, ry, 0]}>
    <Cy p={[0, 0.65, 0]} r0={0.025} h={1.3} m={pole} />
    <Bx p={[0, 0.03, 0]} s={[0.5, 0.05, 0.08]} m={dark} /><Bx p={[0, 0.03, 0]} s={[0.08, 0.05, 0.5]} m={dark} />
    <Bx p={[0, 1.42, 0]} s={[0.46, 0.32, 0.22]} m={body} />
    <Bx p={[0, 1.42, 0.112]} s={[0.4, 0.26, 0.01]} m={dark} />
    <mesh position={[0, 1.43, 0.118]} material={scr}><planeGeometry args={[0.36, 0.21]} /></mesh>
    <Cy p={[0.18, 1.6, 0]} r0={0.012} h={0.08} m={dark} />
  </group>);
};

// ------------------------------------------------------------------ yellow tape measure on the lab floor (the "short distances")
export const TapeMeasure: React.FC<{x0: number; x1: number; z: number}> = ({x0, x1, z}) => {
  const len = x1 - x0;
  const tex = useMemo(() => canvasTex(1024, 48, (g) => {
    g.fillStyle = '#f2c230'; g.fillRect(0, 0, 1024, 48); g.fillStyle = '#1d1424';
    const ft = 1024 * (0.3048 / len);
    for (let i = 0; i * ft / 12 < 1024; i++) { const x = (i * ft) / 12, big = i % 12 === 0; g.fillRect(x, 0, big ? 5 : 2, big ? 30 : i % 6 === 0 ? 20 : 12); }
    g.font = 'bold 22px "Archivo Black", Arial Black, sans-serif'; g.textBaseline = 'bottom';
    for (let i = 1; i * ft < 1024; i++) g.fillText(`${i} FT`, i * ft + 8, 46);
  }), [len]);
  const m = useMemo(() => lookToon({map: tex, color: '#ffffff'}), [tex]);
  return <mesh position={[(x0 + x1) / 2, 0.004, z]} rotation={[-Math.PI / 2, 0, 0]} material={m} receiveShadow><planeGeometry args={[len, 0.055]} /></mesh>;
};

// ------------------------------------------------------------------ tweezers (tip at `tip`, handle along `dir`), optionally carrying an implant
export const Tweezers: React.FC<{tip: V3; dir: V3; carry?: 'mic' | 'tx' | null}> = ({tip, dir, carry}) => {
  const steel = useToon('#dfe5ea', 1.8), grip = useToon('#7b8794', 1.0), black = useToon('#26232c', 0.8);
  const led = useMemo(() => new THREE.MeshBasicMaterial({color: '#ff3b30'}), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...dir).normalize());
  return (<group position={tip} quaternion={q}>
    {[-1, 1].map((sd) => (<group key={sd} rotation={[0, sd * 0.045, 0]}>
      <Bx p={[sd * 0.003, 0, 0.075]} s={[0.004, 0.007, 0.15]} m={steel} />
      <Bx p={[sd * 0.004, 0, 0.11]} s={[0.006, 0.009, 0.05]} m={grip} shadow={false} />
    </group>))}
    {carry === 'mic' && (<group position={[0, -0.004, 0.004]}>
      <mesh material={steel} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.0085, 0.0085, 0.024, 12]} /></mesh>
      <mesh position={[0, -0.006, 0.012]} material={led}><sphereGeometry args={[0.006, 8, 6]} /></mesh>
    </group>)}
    {carry === 'tx' && (<group position={[0, -0.006, 0.004]}>
      <mesh material={black} scale={[0.026, 0.012, 0.022]}><sphereGeometry args={[1, 16, 12]} /></mesh>
      <mesh position={[0, 0.01, 0.008]} material={led}><sphereGeometry args={[0.0055, 8, 6]} /></mesh>
    </group>)}
  </group>);
};

// ------------------------------------------------------------------ callout tag: a card that pops in beside a part, with a leader line
/** the card is pinned to the upper part of the frame (screen x = sx, y = sy in -1..1), just in front of the part, so it is
 *  always readable and in focus; a leader line runs from the card to the part */
export const CallTag: React.FC<{at: V3; text: string; t: number; t0: number; cam: THREE.Vector3; sx?: number; sy?: number; size?: number}> =
  ({at, text, t, t0, sx = 0.0, sy = 0.56, size = 1}) => {
    const {camera} = useThree();
    const tex = useMemo(() => canvasTex(640, 160, (g) => {
      const r = 34; g.fillStyle = '#1d1424';
      g.beginPath(); g.moveTo(r, 0); g.arcTo(640, 0, 640, 160, r); g.arcTo(640, 160, 0, 160, r); g.arcTo(0, 160, 0, 0, r); g.arcTo(0, 0, 640, 0, r); g.fill();
      g.fillStyle = '#fff4d6'; g.beginPath(); const i = 10, r2 = 26;
      g.moveTo(i + r2, i); g.arcTo(640 - i, i, 640 - i, 160 - i, r2); g.arcTo(640 - i, 160 - i, i, 160 - i, r2); g.arcTo(i, 160 - i, i, i, r2); g.arcTo(i, i, 640 - i, i, r2); g.fill();
      g.fillStyle = '#e8402e'; g.beginPath(); g.arc(70, 80, 24, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1d1424'; g.font = `bold ${text.length > 9 ? 66 : 78}px "Archivo Black", Arial Black, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'center';
      g.fillText(text, 360, 86);
    }), [text]);
    const card = useMemo(() => new THREE.MeshBasicMaterial({map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false}), [tex]);
    const ink = useMemo(() => new THREE.MeshBasicMaterial({color: '#1d1424'}), []);
    const dot = useMemo(() => new THREE.MeshBasicMaterial({color: '#e8402e'}), []);
    if (t < t0) return null;
    const pc = camera as THREE.PerspectiveCamera, A = new THREE.Vector3(...at);
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(pc.quaternion), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(pc.quaternion), upc = new THREE.Vector3(0, 1, 0).applyQuaternion(pc.quaternion);
    const D = Math.max(0.12, A.clone().sub(pc.position).dot(fwd) * 0.94), hh = D * Math.tan((pc.fov * Math.PI) / 360), hw = hh * pc.aspect;
    const w = 2 * hw * 0.6 * size, h = w * 0.25;
    const P = pc.position.clone().addScaledVector(fwd, D).addScaledVector(rt, sx * hw).addScaledVector(upc, sy * hh);
    const sc = Math.max(0.001, backOut(cl((t - t0) / 0.22)));
    const E = P.clone().addScaledVector(upc, -h * 0.5 * sc), d = E.clone().sub(A), L = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(UPV, d.clone().normalize());
    const lineK = sm(cl((t - t0) / 0.14));
    return (<group>
      <mesh position={A.clone().addScaledVector(d, 0.5 * lineK).toArray() as V3} quaternion={q} scale={[w * 0.008, L * lineK, w * 0.008]} material={ink} renderOrder={5}>
        <cylinderGeometry args={[1, 1, 1, 6]} /></mesh>
      <mesh position={at} scale={w * 0.025} material={dot} renderOrder={5}><sphereGeometry args={[1, 10, 8]} /></mesh>
      <mesh position={P.toArray() as V3} quaternion={pc.quaternion.clone()} scale={[sc, sc, sc]} material={card} renderOrder={20}>
        <planeGeometry args={[w, h]} /></mesh>
    </group>);
  };

// ------------------------------------------------------------------ wooden cat carrier with a wire door (door hinge on the -z side of the +x end)
export const Carrier: React.FC<{p: V3; t: number; tOpen: number}> = ({p, t, tOpen}) => {
  const wood = useToon('#b07a44', 0.4), dark = useToon('#7a4f2a'), wire = useToon('#c9ced4', 1.4), pad = useToon('#cf5a4a');
  const a = 1.9 * sm(cl((t - tOpen) / 0.3)) + 0.12 * Math.sin(Math.max(0, t - tOpen - 0.3) * 14) * Math.exp(-Math.max(0, t - tOpen - 0.3) * 6) * (t > tOpen + 0.3 ? 1 : 0);
  const Lx = 0.56, W = 0.36, H = 0.36;
  return (<group position={p}>
    <Bx p={[0, 0.015, 0]} s={[Lx, 0.03, W]} m={dark} />
    <Bx p={[-0.02, 0.035, 0]} s={[Lx - 0.08, 0.012, W - 0.06]} m={pad} />
    {[-1, 1].map((sd) => <group key={sd}>{[0.07, 0.15, 0.23, 0.31].map((y) => <Bx key={y} p={[0, y, sd * (W / 2 - 0.01)]} s={[Lx, 0.05, 0.02]} m={wood} />)}</group>)}
    {[0.07, 0.15, 0.23, 0.31].map((y) => <Bx key={'b' + y} p={[-Lx / 2 + 0.01, y, 0]} s={[0.02, 0.05, W]} m={wood} />)}
    <Bx p={[0, H, 0]} s={[Lx + 0.02, 0.025, W + 0.02]} m={wood} />
    {[-Lx / 2, Lx / 2].flatMap((x) => [-W / 2, W / 2].map((z) => <Bx key={x + '' + z} p={[x, H / 2, z]} s={[0.035, H, 0.035]} m={dark} />))}
    <Bx p={[0, H + 0.09, 0]} s={[0.22, 0.025, 0.03]} m={dark} />
    {[-0.1, 0.1].map((x) => <Bx key={'h' + x} p={[x, H + 0.05, 0]} s={[0.025, 0.08, 0.025]} m={dark} />)}
    {/* the door: hinge at (+Lx/2, -W/2), swings outward */}
    <group position={[Lx / 2 + 0.012, 0, -W / 2 + 0.02]} rotation={[0, a, 0]}>
      <Bx p={[0, H / 2, (W - 0.04) / 2]} s={[0.02, H - 0.02, 0.02]} m={dark} shadow={false} />
      <Bx p={[0, 0.02, (W - 0.04) / 2]} s={[0.02, 0.02, W - 0.04]} m={dark} />
      <Bx p={[0, H - 0.02, (W - 0.04) / 2]} s={[0.02, 0.02, W - 0.04]} m={dark} />
      <Bx p={[0, H / 2, W - 0.04]} s={[0.02, H - 0.02, 0.02]} m={dark} />
      {[0.06, 0.12, 0.18, 0.24, 0.3].map((z) => <Cy key={z} p={[0, H / 2, z]} r0={0.004} h={H - 0.04} m={wire} />)}
      {[0.1, 0.18, 0.26].map((y) => <Bx key={'y' + y} p={[0, y, (W - 0.04) / 2]} s={[0.008, 0.008, W - 0.06]} m={wire} shadow={false} />)}
    </group>
  </group>);
};
export const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ------------------------------------------------------------------ v3: wall calendar that flips the years 1961 -> 1966 ("After years of training")
const YEARS = ['1961', '1962', '1963', '1964', '1965', '1966'];
export const WallCalendar: React.FC<{p: V3; ry?: number; t: number; t0: number; step?: number; labels?: string[]; title?: string; head?: string; marks?: boolean}> =
  ({p, ry = 0, t, t0, step = 0.2, labels = YEARS, title = 'TRAINING LOG', head = '#c8322a', marks = true}) => {
  const pages = useMemo(() => labels.map((y, yi) => {
    const tx = canvasTex(256, 320, (g) => {
      g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 256, 320);
      g.fillStyle = head; g.fillRect(0, 0, 256, 92);
      g.fillStyle = '#ffffff'; g.font = `bold ${y.length > 4 ? 62 : 78}px "Archivo Black", Arial Black, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(y, 128, 50);
      g.fillStyle = '#2a2230'; g.font = 'bold 20px Arial, sans-serif'; g.fillText(title, 128, 116);
      g.strokeStyle = '#c9bfa8'; g.lineWidth = 2;
      for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { g.strokeRect(14 + c * 33, 136 + r * 34, 30, 30); if (marks && (r * 7 + c + yi * 5) % 3 === 0) { g.fillStyle = '#c8322a'; g.font = 'bold 26px Arial'; g.fillText('x', 29 + c * 33, 152 + r * 34); } }
    });
    return new THREE.MeshBasicMaterial({map: tx, side: THREE.FrontSide, toneMapped: true});
  }), [labels.join(','), title, head, marks]);
  const paper = useMemo(() => new THREE.MeshBasicMaterial({color: '#e9e1cf', side: THREE.FrontSide}), []);
  const back = useToon('#5a4636'), ring = useToon('#9aa1ab', 1.4);
  const W = 0.5, H = 0.62, n = labels.length - 1;
  const u = (t - t0) / step, cur = Math.max(0, Math.min(n, Math.floor(u))), fl = u >= 0 && u < n ? sm(u - Math.floor(u)) : 0;
  return (<group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0, -0.012]} s={[W + 0.06, H + 0.08, 0.02]} m={back} />
    <mesh position={[0, 0, 0.001]} material={pages[Math.min(n, cur + (fl > 0 ? 1 : 0))]}><planeGeometry args={[W, H]} /></mesh>
    {fl > 0 && (<group position={[0, H / 2, 0.006]} rotation={[-Math.PI * 0.95 * fl, 0, 0]}>
      <mesh position={[0, -H / 2, 0]} material={pages[cur]}><planeGeometry args={[W, H]} /></mesh>
      <mesh position={[0, -H / 2, -0.001]} rotation={[0, Math.PI, 0]} material={paper}><planeGeometry args={[W, H]} /></mesh>
    </group>)}
    {[-0.16, -0.05, 0.05, 0.16].map((x) => <Cy key={x} p={[x, H / 2 + 0.005, 0.01]} r0={0.01} h={0.03} m={ring} rot={[Math.PI / 2, 0, 0]} />)}
  </group>);
};

// ------------------------------------------------------------------ v3: a fish treat on the floor, and the trainer's 10 ft flag
export const FishTreat: React.FC<{p: V3}> = ({p}) => {
  const m = useToon('#d98a3a', 0.6), d = useToon('#9a5520');
  return (<group position={p}>
    <mesh scale={[0.05, 0.014, 0.022]} material={m} castShadow><sphereGeometry args={[1, 16, 12]} /></mesh>
    <mesh position={[-0.058, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.022, 0.024, 0.006]} material={d}><coneGeometry args={[1, 1, 3]} /></mesh>
  </group>);
};
export const GoalFlag: React.FC<{p: V3; t: number; text: string}> = ({p, t, text}) => {
  const pole = useToon('#d9dde2', 1.4), base = useToon('#3a3f46');
  const tex = useMemo(() => canvasTex(256, 160, (g) => {
    g.fillStyle = '#d8342a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 80); g.lineTo(0, 160); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.font = 'bold 46px "Archivo Black", Arial Black, sans-serif'; g.textBaseline = 'middle'; g.fillText(text, 14, 82);
  }), [text]);
  const flag = useMemo(() => new THREE.MeshBasicMaterial({map: tex, transparent: true, side: THREE.DoubleSide}), [tex]);
  return (<group position={p}>
    <Cy p={[0, 0.02, 0]} r0={0.09} h={0.04} m={base} />
    <Cy p={[0, 0.45, 0]} r0={0.012} h={0.9} m={pole} />
    <mesh position={[0.17, 0.78, 0]} rotation={[0, 0.25 * Math.sin(t * 3), 0.04 * Math.sin(t * 5)]} material={flag}><planeGeometry args={[0.34, 0.21]} /></mesh>
  </group>);
};

// ------------------------------------------------------------------ v4: steel kidney tray with the removed implants (the "sewn up again" account)
export const ImplantTray: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => {
  const steel = useToon('#cfd6de', 1.8), black = useToon('#26232c', 0.8), copper = useToon('#e7943c', 1.6);
  const led = useMemo(() => new THREE.MeshBasicMaterial({color: '#5a1a18'}), []);
  return (<group position={p} rotation={[0, ry, 0]}>
    <mesh scale={[0.13, 0.012, 0.07]} material={steel} castShadow receiveShadow><sphereGeometry args={[1, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
    <mesh position={[0, 0.0, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.13, 0.07, 1]} material={steel}><ringGeometry args={[0.92, 1, 32]} /></mesh>
    <mesh position={[-0.05, 0.008, 0.01]} rotation={[0, 0.4, Math.PI / 2]} material={steel}><cylinderGeometry args={[0.0085, 0.0085, 0.024, 12]} /></mesh>
    <mesh position={[-0.038, 0.01, 0.012]} material={led}><sphereGeometry args={[0.005, 8, 6]} /></mesh>
    <mesh position={[0.0, 0.008, -0.015]} scale={[0.026, 0.012, 0.022]} material={black}><sphereGeometry args={[1, 16, 12]} /></mesh>
    <mesh position={[0.008, 0.02, -0.02]} rotation={[0.2, 0, -1.2]} material={steel}><cylinderGeometry args={[0.0017, 0.0017, 0.09, 6]} /></mesh>
    <mesh position={[0.06, 0.006, 0.012]} rotation={[Math.PI / 2, 0, 0]} material={copper}><torusGeometry args={[0.028, 0.004, 6, 24]} /></mesh>
    <mesh position={[0.06, 0.011, 0.012]} rotation={[Math.PI / 2, 0, 0.5]} material={copper}><torusGeometry args={[0.02, 0.004, 6, 24]} /></mesh>
  </group>);
};
