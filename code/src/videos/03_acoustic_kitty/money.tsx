// 03_acoustic_kitty hook money (v3): a pyramid of real 3D $100 bundles (engraved bill face, paper edges, mustard $10,000 strap),
// bundles raining onto the table from frame 0, a brick slamming down on "$20", loose bills bursting up and fluttering down,
// and a swinging manila tag "REPORTED $20,000,000". Everything is a pure function of time.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {canvasTex, hash, cl, sm, type V3} from './fx';

export const BW = 0.2, BH = 0.03, BD = 0.086;   // bundle size (x long, y thick, z deep)
const G = 9.8;

function useMoneyMats() {
  return useMemo(() => {
    const face = canvasTex(512, 220, (g) => {
      g.fillStyle = '#dfe9cf'; g.fillRect(0, 0, 512, 220);
      g.strokeStyle = 'rgba(70,120,80,0.35)'; g.lineWidth = 1.5;
      for (let k = 0; k < 18; k++) { g.beginPath(); for (let x = 0; x <= 512; x += 6) g.lineTo(x, 110 + Math.sin(x / 22 + k * 0.7) * (20 + k * 4)); g.stroke(); }
      g.strokeStyle = '#2f5e40'; g.lineWidth = 10; g.strokeRect(10, 10, 492, 200); g.lineWidth = 3; g.strokeRect(24, 24, 464, 172);
      g.fillStyle = '#cfdcc2'; g.beginPath(); g.ellipse(256, 112, 62, 74, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 5; g.stroke();
      g.fillStyle = '#4f7a58'; g.beginPath(); g.arc(256, 92, 24, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(256, 160, 44, 30, 0, Math.PI, 0); g.fill();
      g.fillStyle = '#2f5e40'; g.font = 'bold 46px "Archivo Black", Arial Black, sans-serif'; g.textBaseline = 'middle';
      g.textAlign = 'left'; g.fillText('100', 36, 58); g.fillText('100', 36, 170); g.textAlign = 'right'; g.fillText('100', 476, 58); g.fillText('100', 476, 170);
      g.font = 'bold 15px Arial, sans-serif'; g.textAlign = 'center'; g.fillText('THE UNITED STATES OF AMERICA', 256, 30);
      g.fillStyle = '#3f8a55'; g.beginPath(); g.arc(392, 112, 26, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#20402c'; g.beginPath(); g.arc(120, 112, 22, 0, Math.PI * 2); g.fill();
    });
    const edge = canvasTex(256, 32, (g) => {
      g.fillStyle = '#e9eedb'; g.fillRect(0, 0, 256, 32);
      for (let y = 1; y < 32; y += 3) { g.fillStyle = y % 2 ? '#b9c7a8' : '#cfd9bf'; g.fillRect(0, y, 256, 1); }
    });
    const band = canvasTex(64, 220, (g) => {
      g.fillStyle = '#d8a43a'; g.fillRect(0, 0, 64, 220); g.fillStyle = '#9b6a18'; g.fillRect(0, 0, 64, 8); g.fillRect(0, 212, 64, 8);
      g.save(); g.translate(32, 110); g.rotate(-Math.PI / 2); g.fillStyle = '#3a2508'; g.font = 'bold 30px "Archivo Black", Arial Black, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$10,000', 0, 2); g.restore();
    });
    const tag = canvasTex(512, 256, (g) => {
      g.fillStyle = '#e7c98e'; g.beginPath(); g.moveTo(70, 10); g.lineTo(500, 10); g.lineTo(500, 246); g.lineTo(70, 246); g.lineTo(10, 128); g.closePath(); g.fill();
      g.strokeStyle = '#7a5428'; g.lineWidth = 8; g.stroke();
      g.fillStyle = '#7a5428'; g.beginPath(); g.arc(64, 128, 16, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#b3261e'; g.font = 'bold 40px "Archivo Black", Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('REPORTED', 290, 70);
      g.fillStyle = '#1d1424'; g.font = 'bold 64px "Archivo Black", Arial Black, sans-serif'; g.fillText('$20,000,000', 290, 160);
      g.fillStyle = '#b3261e'; g.fillRect(110, 104, 360, 6);
    });
    const toon = (map: THREE.Texture) => lookToon({map, color: '#ffffff'}, 0.4);
    const faceM = toon(face), edgeM = toon(edge), bandM = toon(band);
    return {
      bundle: [edgeM, edgeM, faceM, faceM, edgeM, edgeM] as THREE.Material[],
      band: [bandM, bandM, bandM, bandM, bandM, bandM] as THREE.Material[],
      bill: lookToon({map: face, color: '#ffffff', side: THREE.DoubleSide}),
      tag: new THREE.MeshBasicMaterial({map: tag, transparent: true, side: THREE.DoubleSide, toneMapped: false}),
      string: lookToon({color: '#e8e0cc'}),
    };
  }, []);
}
const BOX = new THREE.BoxGeometry(BW, BH, BD), BANDG = new THREE.BoxGeometry(0.034, BH + 0.0016, BD + 0.0016), BILL = new THREE.PlaneGeometry(0.156, 0.066);

type Bd = {p: V3; ry: number; tl: number; rz: number; rx: number};
/** pile layout: a pre-built pyramid (the cat sits on its top) + loose bundles raining around it + the hero brick on "$20" */
export function pileLayout(c: V3, tSlam: number): {bundles: Bd[]; top: number; hero: V3} {
  const out: Bd[] = [], layers: [number, number][] = [[5, 6], [5, 5], [4, 5], [4, 4], [3, 4], [3, 3], [2, 3]];
  layers.forEach(([nx, nz], L) => {
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const k = L * 100 + i * 10 + j;
      out.push({p: [c[0] + (i - (nx - 1) / 2) * (BW + 0.006) + (hash(k) - 0.5) * 0.02, c[1] + L * BH + BH / 2, c[2] + (j - (nz - 1) / 2) * (BD + 0.004) + (hash(k + 7) - 0.5) * 0.012],
        ry: (hash(k + 3) - 0.5) * 0.1, tl: -9, rz: 0, rx: 0});
    }
  });
  // loose bundles rain down around the base from frame 0 (front + sides, some leaning on the pile)
  const ring: [number, number, number, number][] = [[-0.66, 0.12, 0.12, 0.0], [0.67, -0.05, 0.24, 0.1], [-0.64, -0.18, 0.36, -0.05], [0.66, 0.18, 0.48, 0.15],
    [-0.36, 0.34, 0.58, 0.0], [0.38, 0.34, 0.68, 0.05], [-0.7, 0.0, 0.8, 0.22], [0.71, 0.05, 0.9, -0.2], [-0.62, 0.32, 0.98, 0], [0.62, -0.3, 1.06, 0]];
  ring.forEach(([dx, dz, tl, lean], i) => out.push({p: [c[0] + dx, c[1] + BH / 2 + Math.abs(lean) * 0.05, c[2] + dz], ry: (hash(i + 40) - 0.5) * 0.9, tl, rz: lean, rx: 0}));
  // the hero brick: 5 bundles slammed down in front on "$20"
  const hero: V3 = [c[0] + 0.0, c[1], c[2] + 0.36];
  for (let i = 0; i < 5; i++) out.push({p: [hero[0], hero[1] + i * BH + BH / 2, hero[2]], ry: (hash(i + 60) - 0.5) * 0.06, tl: tSlam, rz: 0, rx: 0});
  return {bundles: out, top: c[1] + layers.length * BH, hero};
}

const Bundle: React.FC<{b: Bd; t: number; M: ReturnType<typeof useMoneyMats>}> = ({b, t, M}) => {
  let y = b.p[1], rx = b.rx, rz = b.rz, vis = true;
  if (b.tl > -1) {
    const dt = b.tl - t;
    if (dt > 0) { const h = 0.5 * G * dt * dt; if (h > 1.4) vis = false; y += h; rx += dt * 9 * (hash(b.tl * 31) - 0.5); rz += dt * 7 * (hash(b.tl * 17) - 0.5); }
    else { const a = -dt; if (a < 0.3) y += 0.014 * Math.abs(Math.sin((Math.PI * a) / 0.11)) * Math.exp(-a * 14); }
  }
  if (!vis) return null;
  return (<group position={[b.p[0], y, b.p[2]]} rotation={[rx, b.ry, rz]}>
    <mesh geometry={BOX} material={M.bundle} castShadow receiveShadow dispose={null} />
    <mesh geometry={BANDG} material={M.band} castShadow dispose={null} />
  </group>);
};

export const MoneyPile: React.FC<{c: V3; t: number; tSlam: number; tEnd: number}> = ({c, t, tSlam, tEnd}) => {
  const M = useMoneyMats();
  const L = useMemo(() => pileLayout(c, tSlam), [c[0], c[1], c[2], tSlam]);
  // loose bills burst from the slam and flutter down
  const bills = useMemo(() => Array.from({length: 18}, (_, i) => {
    const a = hash(i * 3.1) * Math.PI * 2, sp = 0.5 + hash(i * 5.7) * 0.7;
    // v5: the burst goes out to the sides, never toward the lens (it hid the cat's face on "million")
    return {vx: (i % 2 ? 1 : -1) * (0.35 + hash(i * 1.9) * 0.5) * sp, vz: Math.sin(a) * 0.08 - 0.04, vy: 0.6 + hash(i * 9.3) * 0.35, sx: hash(i * 2.3) * 6 + 3, sz: hash(i * 4.9) * 5 + 2, ph: hash(i * 7.7) * 6};
  }), []);
  const drift = useMemo(() => Array.from({length: 12}, (_, i) => ({
    // v5: keep a clear lane in the middle so no bill ever slides over the cat's face
    x: c[0] + (i % 2 ? 1 : -1) * (0.26 + hash(i * 6.1 + 2) * 0.45), z: c[2] + 0.42 + hash(i * 3.3 + 1) * 0.5, y0: c[1] + 0.5 + hash(i * 8.7) * 1.1,
    v: 0.22 + hash(i * 2.9) * 0.18, sx: 1.6 + hash(i * 4.1) * 2, sz: 0.6 + hash(i * 5.3) * 1.4, ph: hash(i * 9.9) * 6,
  })), [c[0], c[1], c[2]]);
  const ts = t - tSlam;
  // the tag hangs from the front of the hero brick and swings after the slam
  const sw = ts < 0 ? 0 : 0.75 * Math.exp(-ts * 2.6) * Math.sin(ts * 11);
  const heroTop = L.hero[1] + 5 * BH;
  return (<group>
    {L.bundles.map((b, i) => <Bundle key={i} b={b} t={t} M={M} />)}
    {/* loose bills drift down in front of the lens from frame 0 (depth + motion in the very first frame) */}
    {t < tSlam - 0.02 && drift.map((b, i) => {   /* gone behind the whip on "$20": later close-ups sit inside the drift zone */
      const y = b.y0 - b.v * t - 0.04 * Math.sin(t * 2.2 + b.ph);
      if (y < c[1] - 0.9) return null;
      return <mesh key={'d' + i} geometry={BILL} material={M.bill} position={[b.x + 0.06 * Math.sin(t * 1.7 + b.ph), y, b.z]}
        rotation={[-Math.PI / 2 + 0.9 * Math.sin(t * b.sx + b.ph), 0.4 * Math.sin(t * 1.3 + b.ph), t * b.sz + b.ph]} castShadow dispose={null} />;
    })}
    {ts >= 0 && t < tEnd && bills.map((b, i) => {
      const k = 2.2, e = (1 - Math.exp(-k * ts)) / k, y = L.hero[1] + 0.12 + b.vy * e - 0.55 * ts * ts * 0.9;
      const floor = c[1] + 0.003 + (Math.abs(b.vx * e) < 0.42 && Math.abs(b.vz * e) < 0.24 ? L.top - c[1] : 0);
      const landed = y <= floor && ts > 0.3, yy = landed ? floor : y;
      const x = L.hero[0] + b.vx * e + 0.03 * Math.sin(ts * 5 + b.ph), z = L.hero[2] - 0.1 + b.vz * e;
      const rx = landed ? -Math.PI / 2 : -Math.PI / 2 + Math.sin(ts * b.sx + b.ph) * 0.9, rz = landed ? b.ph : ts * b.sz + b.ph;
      return <mesh key={'b' + i} geometry={BILL} material={M.bill} position={[x, yy, z]} rotation={[rx, 0, rz]} castShadow dispose={null} />;
    })}
    {ts >= 0 && (() => {
      const pop = ts < 0.25 ? Math.max(0.001, 1 + 2.9 * Math.pow(ts / 0.25 - 1, 3) + 1.9 * Math.pow(ts / 0.25 - 1, 2)) : 1;
      return (<group position={[L.hero[0], heroTop, L.hero[2] + 0.02]} rotation={[-0.38 + sw * 0.12, 0, sw * 0.18]} scale={pop}>
        <mesh position={[0, 0.062, 0]} material={M.tag}><planeGeometry args={[0.25, 0.125]} /></mesh>
      </group>);
    })()}
  </group>);
};
export const pileTopAt = (c: V3) => c[1] + 7 * BH;
export {cl, sm};
