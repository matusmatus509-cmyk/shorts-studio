// 03_acoustic_kitty: the cat, a procedural rig (v2). Smooth lofted body + tail (one mesh each, rebuilt per frame), 2-bone IK legs with
// planted feet (lateral-sequence walk, duty 0.62), look-at head, blinks, ear twitches, breathing, pose blending (pose -> pose2 by k).
// Local frame: origin on the floor under the cat, forward = +x, up = +y, the cat's right side = +z. World = p + Ry(th) * local.
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import type {CatP, CatPose} from './world';
import {T_MIC, T_TX} from './world';
import {canvasTex, cl, sm, lerp, type V3} from './fx';

const FUR = '#e3893f', STRIPE = '#9a4518', CREAM = '#f8eedc', PINK = '#f19aa6', IRIS = '#c6dc48';

// ------------------------------------------------------------------ shared geometry
const SPH = new THREE.SphereGeometry(1, 26, 20);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true);
const TAPER = new THREE.CylinderGeometry(0.74, 1, 1, 16, 1, true);   // legs: thick at the joint nearer the body
const TUFT = new THREE.ConeGeometry(1, 1, 6);
const MOUTH = new THREE.TorusGeometry(0.0085, 0.0018, 6, 12, Math.PI);
const EAR = (() => { const g = new THREE.ConeGeometry(1, 1, 4, 1); g.rotateY(Math.PI / 4); return g; })();
const ARC = new THREE.TorusGeometry(0.017, 0.0032, 6, 16, Math.PI);
const UPV = new THREE.Vector3(0, 1, 0);
const frac = (x: number) => x - Math.floor(x);
const pulse = (t: number, P: number, o: number, w = 0.07) => { const u = frac((t + o) / P); return u < w ? Math.sin((Math.PI * u) / w) : 0; };
const V = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

const Ball: React.FC<{p: V3; s: V3 | number; m: THREE.Material; shadow?: boolean}> = ({p, s, m, shadow = true}) => (
  <mesh geometry={SPH} position={p} scale={typeof s === 'number' ? [s, s, s] : s} material={m} castShadow={shadow} receiveShadow dispose={null} />);
const Bone: React.FC<{a: V3; b: V3; r: number; m: THREE.Material; taper?: boolean}> = ({a, b, r, m, taper = false}) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = Math.max(1e-4, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(UPV, d.normalize());
  return <mesh geometry={taper ? TAPER : CYL} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[r, L, r]} material={m} castShadow dispose={null} />;
};

/** 2-bone IK in the leg's x/y plane. s = -1: joint points back (front leg elbow), +1: forward (hind knee) */
function ik2(A: V3, C: V3, l1: number, l2: number, s: number): V3 {
  const dx = C[0] - A[0], dy = C[1] - A[1];
  const d = cl(Math.hypot(dx, dy), Math.abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4);
  const phi = Math.atan2(dy, dx), al = Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), ang = phi + s * al;
  return [A[0] + l1 * Math.cos(ang), A[1] + l1 * Math.sin(ang), A[2] + (C[2] - A[2]) * (l1 / (l1 + l2))];
}

// ------------------------------------------------------------------ loft: a smooth tube with a radius profile and rounded ends
type Loft = {geo: THREE.BufferGeometry; P: THREE.Vector3[]; N: THREE.Vector3[]; R: number[]};
function loft(ctrl: V3[], radAt: (u: number) => number, wid: number, nS: number, nR: number, ends: 'both' | 'tip', pw = 2.6): Loft {
  const curve = new THREE.CatmullRomCurve3(ctrl.map((v) => new THREE.Vector3(...v)), false, 'centripetal');
  const P: THREE.Vector3[] = [], T: THREE.Vector3[] = [], N: THREE.Vector3[] = [], R: number[] = [];
  for (let i = 0; i <= nS; i++) {
    const u = i / nS, e = ends === 'both' ? Math.abs(2 * u - 1) : u;
    P.push(curve.getPointAt(u)); T.push(curve.getTangentAt(u).normalize());
    R.push(Math.max(0.0004, radAt(u) * Math.pow(Math.max(0, 1 - Math.pow(e, pw)), 1 / pw)));
  }
  let n = UPV.clone().sub(T[0].clone().multiplyScalar(UPV.dot(T[0])));
  if (n.lengthSq() < 1e-6) n.set(-1, 0, 0);
  n.normalize();
  for (let i = 0; i <= nS; i++) {
    if (i > 0) { const m = n.clone().sub(T[i].clone().multiplyScalar(n.dot(T[i]))); if (m.lengthSq() > 1e-8) n = m.normalize(); }
    N.push(n.clone());
  }
  const ds = curve.getLength() / nS, pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= nS; i++) {
    const B = new THREE.Vector3().crossVectors(T[i], N[i]).normalize();
    const i0 = Math.max(0, i - 1), i1 = Math.min(nS, i + 1), drds = (R[i1] - R[i0]) / (ds * (i1 - i0));
    for (let j = 0; j <= nR; j++) {
      const a = (j / nR) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const v = P[i].clone().addScaledVector(N[i], ca * R[i]).addScaledVector(B, sa * R[i] * wid);
      const nn = N[i].clone().multiplyScalar(ca * wid).addScaledVector(B, sa).addScaledVector(T[i], -drds * wid).normalize();
      pos.push(v.x, v.y, v.z); nor.push(nn.x, nn.y, nn.z); uv.push(i / nS, j / nR);
    }
  }
  for (let i = 0; i < nS; i++) for (let j = 0; j < nR; j++) { const a = i * (nR + 1) + j, b = a + nR + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  return {geo, P, N, R};
}
const radFn = (rad: number[]) => (u: number) => { const x = cl(u) * (rad.length - 1), i = Math.min(rad.length - 2, Math.floor(x)); return lerp(rad[i], rad[i + 1], sm(x - i)); };

// ------------------------------------------------------------------ pose layouts
type LegL = {hip: V3; foot: V3; hk: V3};
export type Lay = {spine: V3[]; rad: number[]; wid: number; head: V3; pitch: number; yaw: number; roll: number; legs: LegL[]; tail: V3[];
  haunch: number; eyes: number; tuck: number; look: number};
const SLEN = 0.26, DUTY = 0.62;
const cyc = (u: number): [number, number] => {
  const L = SLEN * DUTY;
  if (u < DUTY) return [L / 2 - L * (u / DUTY), 0];
  const w = (u - DUTY) / (1 - DUTY);
  return [-L / 2 + L * sm(w), 0.05 * Math.sin(Math.PI * w)];
};
const HK_STAND: V3 = [-0.03, 0.066, 0], HK_SIT: V3 = [-0.075, 0.02, 0], HK0: V3 = [0, 0, 0];

function layStand(t: number, ph: number, moving: boolean): Lay {
  const bob = moving ? 0.007 * Math.cos(ph * Math.PI * 4) : 0.0025 * Math.sin(t * 2.4);
  const y0 = 0.255 + bob, sw = moving ? 0.006 * Math.sin(ph * Math.PI * 2) : 0;
  const leg = (o: number, hx: number, fx: number, z: number, hy: number, hk: V3): LegL => {
    const [dx, dy] = moving ? cyc(frac(ph + o)) : [0, 0];
    return {hip: [hx, hy, z * 1.06 + sw], foot: [fx + dx, dy, z], hk};
  };
  const ts = (i: number) => 0.04 * (i / 4) * Math.sin(t * (moving ? 3.4 : 2.1) - i * 0.8);
  return {
    spine: [[-0.25, y0 - 0.008, sw], [-0.14, y0 + 0.01, sw], [-0.01, y0 + 0.012, 0], [0.11, y0 + 0.008, -sw], [0.21, y0 + 0.026, -sw]],
    rad: [0.082, 0.1, 0.106, 0.1, 0.084], wid: 0.88,
    head: [0.3, 0.355 + (moving ? 0.004 * Math.cos(ph * Math.PI * 4 + 0.7) : 0), 0], pitch: moving ? 0.1 : 0.02, yaw: 0, roll: 0,
    legs: [leg(0.25, 0.12, 0.135, -0.046, y0 - 0.02, HK0), leg(0.75, 0.12, 0.135, 0.046, y0 - 0.02, HK0),
      leg(0, -0.17, -0.2, -0.052, y0 - 0.01, HK_STAND), leg(0.5, -0.17, -0.2, 0.052, y0 - 0.01, HK_STAND)],
    tail: [[-0.24, y0, 0], [-0.3, y0 + 0.06, ts(1)], [-0.34, y0 + 0.17, ts(2)], [-0.34, y0 + 0.28, ts(3)], [-0.29, y0 + 0.34, ts(4)]],
    haunch: 0, eyes: 1, tuck: 0, look: 1,
  };
}
function laySit(t: number): Lay {
  const br = 1 + 0.018 * Math.sin(t * 3.4), fl = 0.025 * Math.max(0, Math.sin(t * 2.6));
  return {
    spine: [[-0.13, 0.08, 0], [-0.09, 0.15, 0], [-0.035, 0.225, 0], [0.02, 0.29, 0], [0.06, 0.34, 0]],
    rad: [0.115, 0.128, 0.118, 0.102, 0.08].map((r) => r * br), wid: 1.05,
    head: [0.095, 0.44, 0], pitch: -0.05, yaw: 0, roll: 0,
    legs: [{hip: [0.065, 0.2, -0.036], foot: [0.11, 0, -0.034], hk: HK0}, {hip: [0.065, 0.2, 0.036], foot: [0.11, 0, 0.034], hk: HK0},
      {hip: [-0.07, 0.11, -0.062], foot: [0.05, 0, -0.072], hk: HK_SIT}, {hip: [-0.07, 0.11, 0.062], foot: [0.05, 0, 0.072], hk: HK_SIT}],
    tail: [[-0.14, 0.04, 0], [-0.19, 0.025, 0.06], [-0.15, 0.02, 0.14], [-0.04, 0.02, 0.17], [0.07, 0.025 + fl, 0.14]],
    haunch: 1, eyes: 1, tuck: 0, look: 1,
  };
}
/** belly-down "loaf". awake = false: under anaesthesia (eyes closed, chin down) */
function layLie(t: number, awake: boolean): Lay {
  const br = 1 + (awake ? 0.015 : 0.028) * Math.sin(t * (awake ? 3.2 : 2.0));
  return {
    spine: [[-0.24, 0.105, 0], [-0.13, 0.125, 0], [-0.01, 0.13, 0], [0.1, 0.125, 0], [0.19, 0.12, 0]],
    rad: [0.085, 0.11, 0.115, 0.108, 0.09].map((r) => r * br), wid: 1.1,
    head: awake ? [0.25, 0.2, 0] : [0.255, 0.135, 0], pitch: awake ? 0 : 0.22, yaw: 0, roll: awake ? 0 : 0.08,
    legs: [{hip: [0.12, 0.1, -0.05], foot: [0.17, 0.005, -0.045], hk: HK0}, {hip: [0.12, 0.1, 0.05], foot: [0.17, 0.005, 0.045], hk: HK0},
      {hip: [-0.16, 0.1, -0.07], foot: [-0.05, 0.005, -0.09], hk: HK_SIT}, {hip: [-0.16, 0.1, 0.07], foot: [-0.05, 0.005, 0.09], hk: HK_SIT}],
    tail: [[-0.24, 0.06, 0], [-0.29, 0.03, 0.06], [-0.23, 0.03, 0.14], [-0.1, 0.03, 0.17], [0.03, 0.03 + (awake ? 0.02 * Math.max(0, Math.sin(t * 3)) : 0), 0.17]],
    haunch: 0.75, eyes: awake ? 1 : 0, tuck: 0, look: awake ? 1 : 0,
  };
}
/** curled up asleep (home) */
function laySleep(t: number): Lay {
  const br = 1 + 0.03 * Math.sin(t * 1.9), tip = 0.012 * pulse(t, 2.6, 0.4, 0.25);
  return {
    spine: [[-0.12, 0.1, 0.13], [-0.17, 0.11, 0.0], [-0.11, 0.115, -0.11], [0.02, 0.115, -0.14], [0.13, 0.105, -0.09]],
    rad: [0.08, 0.105, 0.11, 0.105, 0.085].map((r) => r * br), wid: 1.05,
    head: [0.17, 0.1, 0.0], pitch: 0.3, yaw: -0.75, roll: 0.35,
    legs: [{hip: [0.1, 0.08, -0.06], foot: [0.2, 0.01, 0.06], hk: HK0}, {hip: [0.1, 0.08, -0.03], foot: [0.14, 0.01, 0.1], hk: HK0},
      {hip: [-0.1, 0.08, 0.1], foot: [-0.02, 0.01, 0.16], hk: HK_SIT}, {hip: [-0.1, 0.08, 0.1], foot: [-0.02, 0.01, 0.16], hk: HK_SIT}],
    tail: [[-0.12, 0.07, 0.15], [-0.02, 0.05, 0.21], [0.11, 0.045, 0.19], [0.2, 0.045, 0.12], [0.25, 0.045 + tip, 0.03]],
    haunch: 0, eyes: 0, tuck: 1, look: 0,
  };
}
function laySniff(t: number): Lay {
  const s = layStand(t, 0, false), sn = 0.006 * Math.sin(t * 15);
  s.spine = [[-0.25, 0.255, 0], [-0.14, 0.262, 0], [-0.01, 0.25, 0], [0.1, 0.228, 0], [0.19, 0.205, 0]];
  s.head = [0.31, 0.16 + sn, 0]; s.pitch = 0.55; s.look = 0.25;
  s.legs[0].hip = [0.11, 0.2, -0.048]; s.legs[1].hip = [0.11, 0.2, 0.048];
  s.legs[0].foot = [0.15, 0, -0.045]; s.legs[1].foot = [0.15, 0, 0.045];
  s.tail = [[-0.24, 0.26, 0], [-0.31, 0.3, 0], [-0.38, 0.36, 0.02 * Math.sin(t * 2)], [-0.43, 0.43, 0.03 * Math.sin(t * 2 - 0.6)], [-0.44, 0.5, 0.04 * Math.sin(t * 2 - 1.2)]];
  return s;
}
function mixLay(a: Lay, b: Lay, k: number): Lay {
  if (k <= 0) return a;
  if (k >= 1) return b;
  return {spine: a.spine.map((p, i) => V(p, b.spine[i], k)), rad: a.rad.map((r, i) => lerp(r, b.rad[i], k)), wid: lerp(a.wid, b.wid, k),
    head: V(a.head, b.head, k), pitch: lerp(a.pitch, b.pitch, k), yaw: lerp(a.yaw, b.yaw, k), roll: lerp(a.roll, b.roll, k),
    legs: a.legs.map((l, i) => ({hip: V(l.hip, b.legs[i].hip, k), foot: V(l.foot, b.legs[i].foot, k), hk: V(l.hk, b.legs[i].hk, k)})),
    tail: a.tail.map((p, i) => V(p, b.tail[i], k)), haunch: lerp(a.haunch, b.haunch, k), eyes: lerp(a.eyes, b.eyes, k), tuck: k < 0.5 ? a.tuck : b.tuck, look: lerp(a.look, b.look, k)};
}
const one = (pose: CatPose, t: number, ph: number): Lay =>
  pose === 'walk' ? layStand(t, ph, true) : pose === 'stand' ? layStand(t, ph, false) : pose === 'sit' ? laySit(t)
    : pose === 'lie' ? layLie(t, false) : pose === 'loaf' ? layLie(t, true) : pose === 'sleep' ? laySleep(t) : laySniff(t);
export function layOf(c: CatP, t: number): Lay {
  const a = one(c.pose, t, c.ph);
  return c.pose2 && (c.k ?? 0) > 0 ? mixLay(a, one(c.pose2, t, c.ph), sm(c.k ?? 0)) : a;
}

/** head rotation [roll, yaw, pitch(+ = nose down)] incl. look-at and idle drift */
export function headRot(c: CatP, L: Lay, t: number, cam?: THREE.Vector3): [number, number, number] {
  let yaw = L.yaw, pitch = L.pitch;
  if (L.look > 0.01) {
    let ly = 0.05 * Math.sin(t * 0.8) + 0.03 * Math.sin(t * 2.1 + 1), lp = 0.03 * Math.sin(t * 1.3);
    const tg = c.look === 'cam' ? cam : c.look ? new THREE.Vector3(...c.look) : undefined;
    if (tg) {
      const dx = tg.x - c.p[0], dz = tg.z - c.p[2], dy = tg.y - c.p[1], cs = Math.cos(c.th), sn = Math.sin(c.th);
      const lx = dx * cs - dz * sn - L.head[0], lz = dx * sn + dz * cs - L.head[2], lyy = dy - L.head[1];
      ly += cl(Math.atan2(-lz, lx), -1.1, 1.1); lp += cl(-Math.atan2(lyy, Math.hypot(lx, lz)), -0.5, 0.6);
    }
    yaw += L.look * ly; pitch += L.look * lp;
  }
  return [L.roll, yaw, pitch];
}

// implant points in the head frame
const MIC_EAR: V3 = [0.012, 0.02, 0];      // in the right ear's frame
const TXP: V3 = [-0.074, 0.036, 0];
const EAR_BASE = (sd: number): V3 => [-0.006, 0.066, sd * 0.05];
const earRot = (sd: number, tw: number, flat: number): [number, number, number] => [sd * (0.32 + 0.6 * flat + 0.3 * tw), 0, 0.12 + 0.55 * flat];

const toWorld = (c: CatP, q: V3): V3 => {
  const cs = Math.cos(c.th), sn = Math.sin(c.th);
  return [c.p[0] + q[0] * cs + q[2] * sn, c.p[1] + q[1], c.p[2] - q[0] * sn + q[2] * cs];
};
const headToBody = (L: Lay, hr: [number, number, number], q: V3): V3 => {
  const v = new THREE.Vector3(...q).multiplyScalar(1.1).applyEuler(new THREE.Euler(hr[0], hr[1], -hr[2], 'YZX'));
  return [L.head[0] + v.x, L.head[1] + v.y, L.head[2] + v.z];
};
/** world positions of the implants (for tweezers + callout tags in the set) */
/** world point on the back top line at u (0 = rump, 1 = neck) */
export function catBackAt(c: CatP, t: number, u: number): V3 {
  const L = layOf(c, t), lf = loft(L.spine, radFn(L.rad), L.wid, 30, 6, 'both'), i = Math.round(cl(u) * 30);
  const top = lf.P[i].clone().addScaledVector(lf.N[i], lf.R[i] + 0.004); lf.geo.dispose();
  return toWorld(c, [top.x, top.y, top.z]);
}
export function catMarks(c: CatP, t: number): {mic: V3; tx: V3; wire: V3; head: V3} {
  const L = layOf(c, t), hr = headRot(c, L, t);
  const er = earRot(1, 0, c.ears ?? 0), micE = new THREE.Vector3(...MIC_EAR).applyEuler(new THREE.Euler(...er));
  const eb = EAR_BASE(1), micH: V3 = [eb[0] + micE.x, eb[1] + micE.y, eb[2] + micE.z];
  const lf = loft(L.spine, radFn(L.rad), L.wid, 30, 6, 'both');
  const wk = c.wireK ?? (c.implants.wire ? 1 : 0), i = Math.round(lerp(0.88, 0.1, wk) * 30), top = lf.P[i].clone().addScaledVector(lf.N[i], lf.R[i] + 0.004);
  lf.geo.dispose();
  return {mic: toWorld(c, headToBody(L, hr, micH)), tx: toWorld(c, headToBody(L, hr, TXP)), wire: toWorld(c, [top.x, top.y, top.z]), head: toWorld(c, L.head)};
}

// ------------------------------------------------------------------ textures + materials
function useCatMats() {
  return useMemo(() => {
    const body = canvasTex(1024, 512, (g) => {
      g.scale(2, 2);   // drawn in 512x256 units at 2x resolution: crisper stripe edges in close-ups
      g.fillStyle = FUR; g.fillRect(0, 0, 512, 256);
      const belly = g.createLinearGradient(0, 70, 0, 186);
      belly.addColorStop(0, 'rgba(248,238,220,0)'); belly.addColorStop(0.28, CREAM); belly.addColorStop(0.72, CREAM); belly.addColorStop(1, 'rgba(248,238,220,0)');
      g.fillStyle = belly; g.fillRect(0, 70, 512, 116);
      const bib = g.createLinearGradient(400, 0, 512, 0); bib.addColorStop(0, 'rgba(248,238,220,0)'); bib.addColorStop(0.5, CREAM); bib.addColorStop(1, CREAM);
      g.fillStyle = bib; g.fillRect(400, 52, 112, 152);
      g.fillStyle = STRIPE;
      for (const x of [62, 118, 172, 226, 280, 334, 388]) for (const top of [true, false]) {
        const y0 = top ? 0 : 256, dir = top ? 1 : -1;
        g.beginPath(); g.moveTo(x - 13, y0); g.quadraticCurveTo(x - 4, y0 + dir * 40, x + 6, y0 + dir * 76); g.lineTo(x + 9, y0 + dir * 70);
        g.quadraticCurveTo(x + 6, y0 + dir * 38, x + 13, y0); g.closePath(); g.fill();
      }
      g.fillRect(0, 0, 512, 7); g.fillRect(0, 249, 512, 7);
    });
    const tail = canvasTex(512, 128, (g) => {
      g.scale(2, 2);
      g.fillStyle = FUR; g.fillRect(0, 0, 256, 64); g.fillStyle = STRIPE;
      for (const x of [28, 70, 110, 148, 184]) g.fillRect(x, 0, 15, 64);
      g.fillRect(218, 0, 38, 64);
    });
    const basic = (c: string) => new THREE.MeshBasicMaterial({color: c});
    const add = (c: string) => new THREE.MeshBasicMaterial({color: c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending});
    return {
      body: lookToon({map: body, color: '#ffffff'}), tail: lookToon({map: tail, color: '#ffffff'}),
      fur: lookToon({color: FUR}), stripe: lookToon({color: STRIPE}), cream: lookToon({color: CREAM}), pink: lookToon({color: PINK}),
      iris: lookToon({color: IRIS}, 1.2), pupil: basic('#130d10'), hl: basic('#ffffff'), lid: basic('#3a1e12'), whisk: basic('#fbf4e8'),
      steel: lookToon({color: '#cfd6de'}, 1.6), black: lookToon({color: '#26232c'}, 0.8), copper: lookToon({color: '#e7943c'}, 1.6),
      led: basic('#ff3b30'), ledOff: basic('#5a1a18'), pingR: add('#ff7a50'), pingY: add('#ffd27a'),
    };
  }, []);
}

// ------------------------------------------------------------------ the cat
export const Cat3D: React.FC<{c: CatP; f: number; cam: THREE.Vector3}> = ({c, f, cam}) => {
  const t = f / 30, M = useCatMats();
  const L = layOf(c, t), hr = headRot(c, L, t, cam);
  const wk = c.wireK ?? (c.implants.wire ? 1 : 0);
  const body = useMemo(() => loft(L.spine, radFn(L.rad), L.wid, 32, 22, 'both'), [f, c.pose, c.pose2, c.k, c.ph]);
  const tail = useMemo(() => loft(L.tail, (u) => lerp(0.029, 0.019, u), 1, 22, 12, 'tip', 2.2), [f, c.pose, c.pose2, c.k, c.ph]);
  const wire = useMemo(() => {
    if (wk <= 0.01) return null;
    const pts: THREE.Vector3[] = [], i0 = 0.88, i1 = lerp(0.88, 0.1, wk), n = 18;
    for (let j = 0; j <= n; j++) {
      const u = lerp(i0, i1, j / n), i = Math.round(u * 32), p = body.P[i].clone().addScaledVector(body.N[i], body.R[i] + 0.003);
      p.z += 0.007 * Math.sin(u * 46); pts.push(p);
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.0042, 6, false);
  }, [body, wk]);
  // stitches + scar line along the back top (u 0.82 -> 0.2) for the "sewn up again" account
  const stK = c.stitch ?? 0;
  const {stitches, scar} = useMemo(() => {
    if (stK <= 0.001 || c.stitch === undefined) return {stitches: null, scar: null};
    const top = (u: number) => { const i = Math.round(u * 32); return {p: body.P[i].clone().addScaledVector(body.N[i], body.R[i] + 0.0015), n: body.N[i]}; };
    const pts: THREE.Vector3[] = []; for (let j = 0; j <= 14; j++) pts.push(top(lerp(0.82, 0.2, j / 14)).p);
    const scarG = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0035, 6, false);
    const n = Math.floor(stK * 9 + 0.001), st: {p: V3; q: THREE.Quaternion}[] = [];
    for (let j = 0; j < n; j++) { const s = top(lerp(0.8, 0.22, j / 8)); st.push({p: [s.p.x, s.p.y + 0.001, s.p.z], q: new THREE.Quaternion().setFromUnitVectors(UPV, s.n)}); }
    return {stitches: st, scar: scarG};
  }, [body, stK, c.stitch]);
  useEffect(() => () => { scar?.dispose(); }, [scar]);
  useEffect(() => () => { body.geo.dispose(); }, [body]);
  useEffect(() => () => { tail.geo.dispose(); }, [tail]);
  useEffect(() => () => { wire?.dispose(); }, [wire]);

  const open = L.eyes > 0.5, blink = open ? (frac(t / 3.4 + 0.37) < 0.045 ? 0.12 : 1) : 0;
  const flat = c.ears ?? 0, twR = pulse(t, 2.9, 0.1), twL = pulse(t, 3.7, 1.3);
  const ledOn = Math.sin(t * 7) > 0;
  const ping = (t0: number) => { const u = (t - t0) / 0.55; return u >= 0 && u < 1 ? u : -1; };
  const pm = ping(T_MIC), pt = ping(T_TX);
  M.pingR.opacity = pm >= 0 ? 0.9 * (1 - pm) : 0; M.pingY.opacity = pt >= 0 ? 0.9 * (1 - pt) : 0;
  const neckTop: V3 = [L.head[0] - 0.045, L.head[1] - 0.035, L.head[2]];
  const chest = L.spine[3], chestF = L.spine[4];

  return (
    <group position={c.p} rotation={[0, c.th, 0]}>
      <mesh geometry={body.geo} material={M.body} castShadow receiveShadow />
      <mesh geometry={tail.geo} material={M.tail} castShadow receiveShadow />
      {/* neck + chest fluff */}
      <Bone a={chest} b={neckTop} r={0.066} m={M.fur} />
      <Ball p={neckTop} s={0.066} m={M.fur} />
      <Ball p={[chestF[0] - 0.005, chestF[1] - 0.035, chestF[2]]} s={[0.076, 0.085, 0.078]} m={M.cream} />

      {/* legs (2-bone IK, white paws) */}
      {L.tuck < 0.5 && L.legs.map((lg, i) => {
        const hind = i >= 2, sd = i % 2 ? 1 : -1, ankle: V3 = [lg.foot[0], lg.foot[1] + 0.02, lg.foot[2]];
        const paw = <Ball p={[lg.foot[0] + 0.012, lg.foot[1] + 0.018, lg.foot[2]]} s={[0.033, 0.02, 0.027]} m={M.cream} />;
        if (!hind) {
          const k = ik2(lg.hip, ankle, 0.125, 0.115, -1);
          // v5: slimmer front legs (they read as two fat sausages in the sitting close-ups), cream inner stripe down the front
          return (<group key={i}><Ball p={lg.hip} s={[0.044, 0.06, 0.036]} m={M.fur} /><Bone a={lg.hip} b={k} r={0.028} m={M.fur} taper /><Ball p={k} s={0.021} m={M.fur} />
            <Bone a={k} b={ankle} r={0.021} m={M.fur} taper /><Ball p={ankle} s={0.017} m={M.fur} />
            <Bone a={[k[0] + 0.012, k[1], k[2]]} b={[ankle[0] + 0.01, ankle[1] + 0.01, ankle[2]]} r={0.012} m={M.cream} />{paw}</group>);
        }
        const hock: V3 = [lg.foot[0] + lg.hk[0], lg.foot[1] + lg.hk[1], lg.foot[2]], k = ik2(lg.hip, hock, 0.11, 0.105, 1);
        const hs = V([0.07, 0.076, 0.045], [0.08, 0.072, 0.047], L.haunch);
        return (<group key={i}><Ball p={[lg.hip[0], lg.hip[1] - 0.005, lg.hip[2] + sd * 0.012]} s={hs} m={M.fur} />
          <Bone a={lg.hip} b={k} r={0.042} m={M.fur} taper /><Ball p={k} s={0.03} m={M.fur} /><Bone a={k} b={hock} r={0.026} m={M.fur} taper />
          <Ball p={hock} s={0.019} m={M.fur} /><Bone a={hock} b={ankle} r={0.019} m={M.fur} taper />{paw}</group>);
      })}
      {L.tuck >= 0.5 && (<>
        <Ball p={[0.2, 0.025, 0.06]} s={[0.036, 0.022, 0.03]} m={M.cream} />
        <Ball p={[0.14, 0.025, 0.1]} s={[0.036, 0.022, 0.03]} m={M.cream} />
        <Ball p={[-0.08, 0.09, 0.12]} s={[0.1, 0.075, 0.055]} m={M.fur} />
      </>)}
      {/* the wire woven along the back */}
      {wire && <mesh geometry={wire} material={M.copper} castShadow />}
      {/* "sewn up again": a pink line along the back with cross stitches laid on by the needle */}
      {stitches && stitches.map((s, i) => (<group key={'sx' + i} position={s.p} quaternion={s.q}>
        <mesh geometry={SPH} scale={[0.004, 0.0012, 0.013]} rotation={[0, 0.7, 0]} material={M.lid} dispose={null} />
        <mesh geometry={SPH} scale={[0.004, 0.0012, 0.013]} rotation={[0, -0.7, 0]} material={M.lid} dispose={null} />
      </group>))}
      {scar && <mesh geometry={scar} material={M.pink} />}
      {/* head (slightly oversized: a cuter, more readable face) */}
      <group position={L.head} rotation={new THREE.Euler(hr[0], hr[1], -hr[2], 'YZX')} scale={1.1}>
        <Ball p={[0, 0, 0]} s={[0.092, 0.085, 0.1]} m={M.fur} />
        {[-1, 1].map((sd) => <Ball key={'ch' + sd} p={[0.035, -0.035, sd * 0.052]} s={[0.055, 0.045, 0.05]} m={M.fur} />)}
        {/* cheek fur tufts */}
        {[-1, 1].map((sd) => [0, 1, 2].map((k) => (
          <mesh key={'tf' + sd + k} geometry={TUFT} position={[0.012 - k * 0.012, -0.028 - k * 0.012, sd * (0.098 - k * 0.004)]}
            rotation={[sd * (Math.PI / 2 + 0.35 + k * 0.25), 0, 0.5]} scale={[0.014, 0.034, 0.014]} material={M.fur} castShadow dispose={null} />)))}
        {[-1, 1].map((sd) => <Ball key={'mz' + sd} p={[0.083, -0.038, sd * 0.021]} s={[0.03, 0.025, 0.027]} m={M.cream} />)}
        <Ball p={[0.068, -0.058, 0]} s={[0.03, 0.018, 0.028]} m={M.cream} />
        <Ball p={[0.104, -0.013, 0]} s={[0.012, 0.009, 0.016]} m={M.pink} />
        {/* the little "w" mouth under the nose */}
        {[-1, 1].map((sd) => <mesh key={'mo' + sd} geometry={MOUTH} position={[0.109, -0.032, sd * 0.0085]} rotation={[0, Math.PI / 2, Math.PI]} material={M.lid} dispose={null} />)}
        {[-0.02, 0, 0.02].map((z, i) => <Ball key={'st' + i} p={[0.046, 0.07, z]} s={[0.03, 0.006, 0.0065]} m={M.stripe} shadow={false} />)}
        {/* eyes: big iris, round-ish pupil, two highlights */}
        {[-1, 1].map((sd) => (
          <group key={'e' + sd} position={[0.07, 0.02, sd * 0.05]} rotation={[0, sd > 0 ? 1.0 : Math.PI - 1.0, 0]}>
            {blink > 0.05 ? (<group scale={[1, blink, 1]}>
              <Ball p={[0, 0, -0.001]} s={[0.025, 0.03, 0.011]} m={M.lid} shadow={false} />
              <Ball p={[0, 0, 0]} s={[0.022, 0.028, 0.0115]} m={M.iris} shadow={false} />
              <Ball p={[0, -0.001, 0.0075]} s={[0.0105, 0.022, 0.0055]} m={M.pupil} shadow={false} />
              <Ball p={[sd * 0.006, 0.011, 0.0118]} s={0.0056} m={M.hl} shadow={false} />
              <Ball p={[-sd * 0.006, -0.01, 0.0112]} s={0.0026} m={M.hl} shadow={false} />
            </group>) : (<mesh geometry={ARC} position={[0, 0.004, 0.007]} rotation={[0, 0, Math.PI]} material={M.lid} dispose={null} />)}
          </group>))}
        {/* whiskers */}
        {[-1, 1].map((sd) => [0.008, -0.004, -0.016].map((dy, i) => {
          const a: V3 = [0.09, -0.04 + dy, sd * 0.033], b: V3 = [0.09 + 0.035 + i * 0.008, -0.04 + dy * 2.2 - 0.004 * i, sd * (0.033 + 0.1)];
          return <Bone key={'w' + sd + i} a={a} b={b} r={0.0013} m={M.whisk} />;
        }))}
        {/* ears (right ear = +z carries the microphone) */}
        {[-1, 1].map((sd) => (
          <group key={'ear' + sd} position={EAR_BASE(sd)} rotation={earRot(sd, sd > 0 ? twR : twL, flat)}>
            <mesh geometry={EAR} position={[0, 0.04, 0]} scale={[0.021, 0.086, 0.045]} material={M.fur} castShadow dispose={null} />
            <mesh geometry={EAR} position={[0.0075, 0.034, 0]} scale={[0.009, 0.062, 0.031]} material={M.pink} dispose={null} />
            {sd > 0 && c.implants.mic && (<group position={MIC_EAR}>
              <mesh geometry={CYL} rotation={[0, 0, Math.PI / 2]} scale={[0.0085, 0.024, 0.0085]} material={M.steel} dispose={null} />
              <Ball p={[0.013, 0.003, 0]} s={0.006} m={ledOn ? M.led : M.ledOff} shadow={false} />
              {pm >= 0 && <mesh geometry={SPH} scale={0.012 + 0.07 * pm} material={M.pingR} dispose={null} />}
            </group>)}
          </group>))}
        {/* transmitter at the base of the skull + its whip antenna */}
        {c.implants.tx && (<group position={TXP} rotation={[0, 0, 0.95]}>
          <mesh geometry={SPH} scale={[0.026, 0.012, 0.022]} material={M.black} castShadow dispose={null} />
          <Ball p={[0.004, 0.011, 0.008]} s={0.0055} m={ledOn ? M.led : M.ledOff} shadow={false} />
          <Bone a={[0, 0.008, -0.004]} b={[0.005, 0.11, -0.01]} r={0.0017} m={M.steel} />
          <Ball p={[0.005, 0.112, -0.01]} s={0.005} m={M.steel} shadow={false} />
          {pt >= 0 && <mesh geometry={SPH} scale={0.014 + 0.08 * pt} material={M.pingY} dispose={null} />}
        </group>)}
      </group>
    </group>
  );
};
