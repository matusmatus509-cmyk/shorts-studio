// Debug tool: find frames where a character's head jerks (roll or sideways offset against the body changes too fast between two frames
// of the SAME staging beat).   npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/tools/head_probe.ts nicholas [maxRollDeg] [maxShift]
import * as THREE from 'three';
import {camAt, charPts} from '../camera/camera';
import {stage, velocities} from '../core/staging';
import {shotAt, TOTAL} from '../core/clock';
const who = process.argv[2] ?? 'nicholas', maxRoll = +(process.argv[3] ?? 2.5), maxShift = +(process.argv[4] ?? 0.02);
let prev: {roll: number; hx: number; shot: string; f: number} | null = null, n = 0, worst = {roll: 0, hx: 0};
for (let f = 0; f < TOTAL; f++) {
  const st = stage(f), i = st.people.findIndex((p) => p.who === who);
  if (i < 0) { prev = null; continue; }
  const vel = velocities(f, st), cam = camAt(f / 30).p, q = charPts(st.people[i], f, cam, vel[i]);
  const yaw = Math.atan2(cam.x - st.people[i].p[0], cam.z - st.people[i].p[2]), right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const axis = q.top.clone().sub(q.chin).normalize(), roll = (Math.atan2(axis.dot(right), axis.y) * 180) / Math.PI, hx = q.head.clone().sub(q.hips).dot(right);
  const shot = shotAt(f).name;
  if (prev && prev.shot === shot) {
    const dr = Math.abs(roll - prev.roll), dh = Math.abs(hx - prev.hx); worst = {roll: Math.max(worst.roll, dr), hx: Math.max(worst.hx, dh)};
    if (dr > maxRoll || dh > maxShift) { n++; if (n <= 25) console.log(`f${f} ${shot}: d roll ${dr.toFixed(1)} deg, d head shift ${dh.toFixed(3)} m`); }
  }
  prev = {roll, hx, shot, f};
}
console.log(`${who}: ${n} jerks over the limit (roll ${maxRoll} deg / shift ${maxShift} m); worst step roll ${worst.roll.toFixed(1)} deg, shift ${worst.hx.toFixed(3)} m`);
