// Debug tool: print the solved camera and subject points at given real times.
//   npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/tools/cam_probe.ts 3.0 45.0
import {camAt, charPts} from '../camera/camera';
import {stage, velocities} from '../core/staging';
const ts = process.argv.slice(2).map(Number);
for (const t of ts) {
  const c = camAt(t), f = t * 30, st = stage(f), vel = velocities(f, st);
  console.log(`t=${t} key=${c.key} cam=(${c.p.x.toFixed(2)},${c.p.y.toFixed(2)},${c.p.z.toFixed(2)}) fov=${c.fov.toFixed(1)} anchor=(${c.anchor.x.toFixed(2)},${c.anchor.y.toFixed(2)},${c.anchor.z.toFixed(2)})`);
  st.people.forEach((p, i) => { const q = charPts(p, f, c.p, vel[i]); console.log(`   ${p.who} p=${p.p.map((v) => v.toFixed(2)).join(',')} head=(${q.head.x.toFixed(2)},${q.head.y.toFixed(2)},${q.head.z.toFixed(2)})`); });
}
