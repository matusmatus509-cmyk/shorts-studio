// CINEMA GATES (engine v3): catch the "theatre stage" camera of v1-v7 before anything is rendered.
// See references/09_CINEMATOGRAPHY.md. Hard gates (fail the render unless waived in solids.ts GATE_WAIVERS with key 'video'):
//   CINE_FLAT     more than 45 % of all keys are flat eye-level long-lens framings (|el| <= 8, fov <= 50, no roll)
//   CINE_LENS     median key fov < 50 (long lens everywhere = flat, no perspective, no depth)
//   CINE_VARIETY  missing a ground-band key (el <= -10), a high/overhead key (el >= 25) or a close insert on a prop,
//                 or fewer than 3 of the 4 height bands used
//   CINE_YOYO     the camera height reverses direction 2+ times by >= 0.45 m inside one take ("hore-dole")
//   CINE_FOG      the subject is further than 70 % of the fog distance (the frame becomes a white/blue fog sheet)
// Soft warnings:
//   CINE_REPEAT   two consecutive keys with the same size, |d az| < 14 and |d el| < 8 (looks like the same shot twice)
//   CINE_DEAD     a key with push <= 1.04 and no move into it (camera barely alive)
//   CINE_STATIC   camera nearly still for >= 1.3 s
import * as THREE from 'three';
import {TOTAL} from '../core/clock';
import {TAKES, camAt, oldF} from '../camera/camera';
import {LOOK_FOG, todAt} from '../look/look';

export type CineIssue = {kind: string; key: string; f: number; msg: string};
const band = (el: number) => (el <= -10 ? 'ground' : el < 20 ? 'chest' : el < 55 ? 'high' : 'overhead');

export function cinema(): CineIssue[] {
  const out: CineIssue[] = [];
  const keys = TAKES.flatMap((t) => t.keys.map((k, j) => ({...k, take: t.name, j})));
  if (!keys.length) return out;
  const fr = (t: number) => Math.round(t * 30);

  // ---- FLAT / LENS ----
  const flat = keys.filter((k) => Math.abs(k.el + (k.crane ?? 0) / 2) <= 8 && k.fov <= 50 && Math.abs(k.roll ?? 0) < 2);
  if (flat.length / keys.length > 0.45)
    out.push({kind: 'CINE_FLAT', key: 'video', f: 0, msg: `${flat.length}/${keys.length} keys are flat eye-level long-lens framings (${flat.slice(0, 6).map((k) => k.take + k.j).join(', ')}...) - use lowHeroWide / topDown / groundInsert / vanishingTrack`});
  const fovs = keys.map((k) => k.fov).sort((a, b) => a - b), medFov = fovs[Math.floor(fovs.length / 2)];
  if (medFov < 50) out.push({kind: 'CINE_LENS', key: 'video', f: 0, msg: `median fov ${medFov} < 50: long lens everywhere flattens the world (use 56-72 for people and inserts)`});

  // ---- VARIETY ----
  const bands = new Set(keys.map((k) => band(k.el)));
  const hasGround = keys.some((k) => k.el <= -10), hasHigh = keys.some((k) => k.el >= 25);
  const hasInsert = keys.some((k) => (k.size === 'ECU' || k.size === 'CU') && k.sub.some((s) => s.startsWith('prop:') || s.startsWith('pos:') || s.startsWith('hand:')));
  const miss = [!hasGround && 'a ground-band key (el <= -10)', !hasHigh && 'a high / overhead key (el >= 25)', !hasInsert && 'a CU/ECU insert on a prop', bands.size < 3 && `3+ height bands (used: ${[...bands].join(', ')})`].filter(Boolean);
  if (miss.length) out.push({kind: 'CINE_VARIETY', key: 'video', f: 0, msg: `missing ${miss.join('; ')}`});

  // ---- REPEAT / DEAD ----
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1], b = keys[i], daz = Math.abs(((b.az - a.az) % 360 + 540) % 360 - 180);
    if (a.size === b.size && daz < 14 && Math.abs(b.el - a.el) < 8) out.push({kind: 'CINE_REPEAT', key: b.take + b.j, f: fr(b.at), msg: `same framing as ${a.take}${a.j} (${b.size}, d az ${daz.toFixed(0)}, d el ${Math.abs(b.el - a.el).toFixed(0)})`});
  }
  for (const k of keys) if ((k.push ?? 1.05) <= 1.04 && !k.move && !(k.arc && Math.abs(k.arc) >= 10)) out.push({kind: 'CINE_DEAD', key: k.take + k.j, f: fr(k.at), msg: `push ${k.push ?? 1.05} and no move/arc: the camera barely lives`});

  // ---- YOYO / STATIC (sampled camera path) ----
  const ys: number[] = [], ps: THREE.Vector3[] = [], fov: number[] = [], shot: string[] = [];
  for (let f = 0; f < TOTAL; f++) { const c = camAt(f / 30); ys.push(c.p.y); ps.push(c.p.clone()); fov.push(c.fov); shot.push(c.shot); }
  let s0 = 0;
  for (let f = 1; f <= TOTAL; f++) {
    if (f < TOTAL && shot[f] === shot[s0]) continue;
    // one take = frames s0..f-1: count direction reversals of height with 0.45 m hysteresis
    let dir = 0, ext = ys[s0], rev = 0, at = s0;
    for (let q = s0 + 1; q < f; q++) {
      const y = ys[q];
      if (dir >= 0 && y > ext) ext = y; if (dir <= 0 && y < ext) ext = y;
      if (dir >= 0 && ext - y >= 0.45) { if (dir > 0) { rev++; at = q; } dir = -1; ext = y; }
      else if (dir <= 0 && y - ext >= 0.45) { if (dir < 0) { rev++; at = q; } dir = 1; ext = y; }
    }
    // fog: a subject further away than ~70 % of the fog distance turns into a white / blue sheet (showcase v1 crane top)
    for (let q = s0; q < f; q += 3) {
      const c = camAt(q / 30), fg = (LOOK_FOG as any)[todAt(oldF(q / 30))] ?? LOOK_FOG.day, dist = c.p.distanceTo(c.anchor);
      if (dist > fg.far * 0.7) { out.push({kind: 'CINE_FOG', key: shot[s0], f: q, msg: `subject ${dist.toFixed(0)} m away, fog ends at ${fg.far} m: the frame turns into fog - use WS not EWS, or a smaller prop box`}); break; }
    }
    if (rev >= 2) out.push({kind: 'CINE_YOYO', key: shot[s0], f: at, msg: `camera height reverses ${rev}x inside the take (up-down-up) - keep vertical travel one-way per take`});
    // static runs
    let run = 0;
    for (let q = s0 + 1; q < f; q++) {
      const still = ps[q].distanceTo(ps[q - 1]) < 0.0025 && Math.abs(fov[q] - fov[q - 1]) < 0.02;
      run = still ? run + 1 : 0;
      if (run === 39) out.push({kind: 'CINE_STATIC', key: shot[s0], f: q, msg: 'camera nearly still for 1.3 s'});
    }
    s0 = f;
  }
  return out;
}
