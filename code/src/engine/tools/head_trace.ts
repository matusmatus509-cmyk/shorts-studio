// Debug tool: print a character's head roll / sideways offset / height against the body over a frame range (find a nodding head).
//   npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/tools/head_trace.ts nicholas 330 445 [step]
import * as THREE from 'three';
import {camAt, charPts} from '../camera/camera';
import {stage, velocities} from '../core/staging';
const who = process.argv[2] ?? 'nicholas', a = +(process.argv[3] ?? 0), b = +(process.argv[4] ?? 60), step = +(process.argv[5] ?? 2);
for (let f = a; f <= b; f += step) {
  const st = stage(f), i = st.people.findIndex((p) => p.who === who);
  if (i < 0) continue;
  const vel = velocities(f, st), cam = camAt(f / 30).p, q = charPts(st.people[i], f, cam, vel[i]);
  const yaw = Math.atan2(cam.x - st.people[i].p[0], cam.z - st.people[i].p[2]), right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const axis = q.top.clone().sub(q.chin).normalize(), roll = (Math.atan2(axis.dot(right), axis.y) * 180) / Math.PI;
  const rel = q.head.clone().sub(q.hips);
  console.log(`f${f} t${(f / 30).toFixed(2)} roll ${roll.toFixed(1)}  dx ${rel.dot(right).toFixed(3)}  dy ${rel.y.toFixed(3)}  headY ${q.head.y.toFixed(3)}`);
}
