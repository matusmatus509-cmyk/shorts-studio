#!/usr/bin/env node
// Silence-anchored re-timing of Whisper word times (Node, no Python).
// Whisper's word starts drift 0.1-0.5 s in running speech (measured on the voice energy envelope). Pauses are exact, so:
//  1. find the silences of the voice (energy < -42 dB for >= 30 ms),
//  2. match them, in order, to the punctuation boundaries of the transcript (DP: |silence - Whisper word end| cost, extra silences / boundaries allowed),
//  3. each matched pair pins "last word before the pause ends at the silence start" and "first word after starts at the silence end",
//  4. the words between two anchors keep Whisper's relative timing, stretched linearly to fit between the anchors.
// usage: node align_words.mjs <voice.mp3> <words.json> <out.json>
import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const [voice, wj, out] = process.argv.slice(2);
const raw = join(tmpdir(), 'align_words.f32');
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', voice, '-ac', '1', '-ar', '16000', '-f', 'f32le', raw]);
const buf = readFileSync(raw), a = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4);
const hop = 160, env = [];
for (let i = 0; i + 320 <= a.length; i += hop) { let s = 0; for (let k = 0; k < 320; k++) s += a[i + k] * a[i + k]; env.push(10 * Math.log10(s / 320 + 1e-10)); }
const sil = []; let st = -1;
for (let i = 0; i < env.length; i++) { if (env[i] < -42) { if (st < 0) st = i; } else { if (st >= 0 && i - st >= 3 && st > 5) sil.push([st / 100, i / 100]); st = -1; } }
const W = JSON.parse(readFileSync(wj, 'utf8').replace(/^\uFEFF/, '')).map((x) => ({w: String(x.w).trim(), s: x.s, e: x.e}));
for (let i = 0; i < W.length; i++) { W[i].e = i + 1 < W.length ? Math.max(W[i].s + 0.05, W[i + 1].s) : W[i].e; if (i && W[i].s <= W[i - 1].s) W[i].s = W[i - 1].s + 0.04; }
// boundaries = words that end with punctuation (a pause is expected after them)
const B = []; W.forEach((x, i) => { if (/[.,?!;:]$/.test(x.w) && i < W.length - 1) B.push(i); });
const n = sil.length, m = B.length, SKIP_SIL = 0.35, SKIP_B = 0.6;
const D = Array.from({length: n + 1}, () => new Float64Array(m + 1).fill(1e9)), P = Array.from({length: n + 1}, () => new Int8Array(m + 1));
D[0][0] = 0;
for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
  if (D[i][j] >= 1e9) continue;
  if (i < n && D[i][j] + SKIP_SIL < D[i + 1][j]) { D[i + 1][j] = D[i][j] + SKIP_SIL; P[i + 1][j] = 1; }
  if (j < m && D[i][j] + SKIP_B < D[i][j + 1]) { D[i][j + 1] = D[i][j] + SKIP_B; P[i][j + 1] = 2; }
  if (i < n && j < m) { const c = Math.min(1, Math.abs(sil[i][0] - W[B[j]].e)); if (D[i][j] + c < D[i + 1][j + 1]) { D[i + 1][j + 1] = D[i][j] + c; P[i + 1][j + 1] = 3; } }
}
const pairs = []; { let i = n, j = m; while (i > 0 || j > 0) { const p = P[i][j]; if (p === 3) { pairs.push([i - 1, j - 1]); i--; j--; } else if (p === 1) i--; else if (p === 2) j--; else break; } pairs.reverse(); }
// accept a pair only when the drift is plausible (<= 0.7 s)
const anchors = pairs.filter(([si, bj]) => Math.abs(sil[si][0] - W[B[bj]].e) <= 0.7).map(([si, bj]) => ({wi: B[bj], s0: sil[si][0], s1: sil[si][1]}));
// segments between anchors: [first word, last word] -> [start time, end time]
const segs = []; let firstW = 0, t0 = Math.max(0, sil.length && sil[0][0] < 0.1 ? sil[0][1] : W[0].s - 0.0);
for (const an of anchors) { segs.push({a: firstW, b: an.wi, t0, t1: an.s0}); firstW = an.wi + 1; t0 = an.s1; }
segs.push({a: firstW, b: W.length - 1, t0, t1: W[W.length - 1].e});
const R = W.map((x) => ({...x}));
for (const g of segs) {
  // the last word before a pause: Whisper's end = the next word's start (it includes the pause), so use a speaking-time estimate instead
  const dur = (x) => Math.min(Math.max(0.09 * x.w.replace(/[^A-Za-z0-9]/g, '').length + 0.05, 0.16), 0.6), ws0 = W[g.a].s, we1 = Math.min(W[g.b].e, W[g.b].s + dur(W[g.b])), span = Math.max(1e-3, we1 - ws0), k = (g.t1 - g.t0) / span;
  if (!(g.t1 - g.t0 > 0.05)) continue;
  for (let i = g.a; i <= g.b; i++) { R[i].s = +(g.t0 + (W[i].s - ws0) * k).toFixed(3); R[i].e = +(g.t0 + (W[i].e - ws0) * k).toFixed(3); }
}
for (let i = 0; i < R.length; i++) { if (i && R[i].s <= R[i - 1].s) R[i].s = +(R[i - 1].s + 0.03).toFixed(3); if (R[i].e < R[i].s + 0.03) R[i].e = +(R[i].s + 0.03).toFixed(3); }
writeFileSync(out, JSON.stringify(R.map((x) => ({w: x.w, s: x.s, e: x.e})), null, 1));
const shift = W.map((x, i) => R[i].s - x.s), big = shift.map((d, i) => [d, i]).filter(([d]) => Math.abs(d) > 0.12);
console.log(`silences ${n}, boundaries ${m}, matched ${anchors.length}, segments ${segs.length}; words moved > 0.12 s: ${big.length}/${W.length}; max |shift| ${Math.max(...shift.map(Math.abs)).toFixed(2)} s`);
console.log(big.slice(0, 40).map(([d, i]) => `${W[i].w}@${W[i].s.toFixed(2)}->${R[i].s.toFixed(2)}`).join('  '));
