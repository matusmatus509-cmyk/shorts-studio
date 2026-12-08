// FRAME AUDIT: measures stills or a whole video against the reference targets AND flags the visual defects found in the
// v1-v7 frame-by-frame audit (references/10_FRAME_AUDIT.md). Needs only Node + ffmpeg on PATH (no Python, no OpenCV).
//
//   node src/engine/tools/frame_audit.mjs out/stills_05_v4            (folder of PNG/JPG stills)
//   node src/engine/tools/frame_audit.mjs out/05_bank_repo_v4_full.mp4 (whole video, 2 frames / s)
//   node src/engine/tools/frame_audit.mjs <video.mp4> 4               (4 frames / s)
// Audit 1080x1920 renders (composition Video). Preview (540x960) renders are upscaled: edge % reads ~40 % low and p95 a bit high.
//
// Per frame (at 1080x1920, caption band excluded): brightness, blacks p5, whites p95, saturation, shadow area, edge detail,
// dominant hue share, and the flags
//   HOT        p95 > 0.90: milky / blown highlights (cream walls, white paper, bloom)
//   WASHED     p5 > 0.26: no real blacks, grey veil over the frame
//   MONOTONE   one hue family covers the frame with no complementary colour (the all-orange / all-sepia interiors)
//   FLATLIGHT  almost no shadow area (no cast shadows, no depth)
//   GREY       greyed-out colour
//   EMPTY_FG   nothing at all below the captions (bare floor / road filling the foreground)
//   VIGNETTE   corners much darker than the centre (tunnel look)
// Video only:
//   STATIC     the image hardly changes for >= 1.5 s (dead camera, frozen hold)
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';

const W = 1080, H = 1920, FB = W * H * 3;
const src = process.argv[2];
const fps = +(process.argv[3] || 2);
if (!src) { console.log('usage: node frame_audit.mjs <stillsDir | video.mp4> [fps]'); process.exit(1); }

// Video-level medians measured WITH THIS TOOL on the two references (Railroads 1080p, Japan), 1 frame / s, whole frame minus the
// caption band. (The old 0.70-0.74 brightness target came from a top-62 % crop that is mostly sky: chasing it washed our videos out.)
//            Railroads  Japan   our v3-v7 (05 / 01)
// bright      0.44      0.58     0.57 / 0.58
// p5          0.15      0.12     0.22 / 0.12   <- 05 lifted, milky blacks
// p95         0.76      0.79     0.89 / 0.90   <- hot, milky highlights
// sat         0.52      0.37     0.37 / 0.32   <- too grey
// shadow %    29.5      23.4     10.6 / 25.0   <- 05 has no shadows
// edge %      4.0       1.8      3.4  / 4.4
// hue dom     0.69      0.69     0.87 / 0.83   <- one colour family everywhere (all-orange / all-cream)
const TARGET = {bright: [0.44, 0.62], p5: [0.11, 0.17], p95: [0.74, 0.82], sat: [0.37, 0.54], shad: [18, 32], edge: [1.8, 4.6], dom: [0.5, 0.76]};

function frames(input, onFrame) {
  return new Promise((res, rej) => {
    const args = ['-v', 'error', '-i', input, ...(input.match(/\.(mp4|mov|webm|mkv)$/i) ? ['-vf', `fps=${fps},scale=${W}:${H}`] : ['-vf', `scale=${W}:${H}`]), '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'];
    const p = spawn('ffmpeg', args);
    let buf = Buffer.alloc(0), n = 0;
    p.stdout.on('data', (d) => { buf = Buffer.concat([buf, d]); while (buf.length >= FB) { onFrame(buf.subarray(0, FB), n++); buf = buf.subarray(FB); } });
    p.on('error', rej); p.on('close', () => res(n));
  });
}

const pct = (a, q) => a[Math.min(a.length - 1, Math.max(0, Math.floor((a.length - 1) * q)))];
function measure(rgb) {
  // captions sit at 64-77 % height: measure the picture above and below them separately
  const gray = new Uint8Array(W * H), L = [], S = [], hue = new Float64Array(12);
  let shad = 0, nSat = 0, cornerL = 0, cornerN = 0, centreL = 0, centreN = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, o = i * 3, R = rgb[o], G = rgb[o + 1], B = rgb[o + 2];
    const g = (0.299 * R + 0.587 * G + 0.114 * B) | 0; gray[i] = g;
    const inCap = y > H * 0.64 && y < H * 0.77;
    if (inCap) continue;
    const r = R / 255, gg = G / 255, b = B / 255, lum = 0.2126 * r + 0.7152 * gg + 0.0722 * b;
    if (g < 85) shad++;
    const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), s = mx > 1e-5 ? (mx - mn) / mx : 0;
    if ((i & 7) === 0) { L.push(lum); S.push(s); }
    if (s > 0.22 && mx > 0.15) { let h; const d = mx - mn;
      if (mx === r) h = ((gg - b) / d) % 6; else if (mx === gg) h = (b - r) / d + 2; else h = (r - gg) / d + 4;
      hue[Math.floor(((h * 60 + 360) % 360) / 30)]++; nSat++; }
    const dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2), rr = dx * dx + dy * dy;
    if (rr > 1.6) { cornerL += lum; cornerN++; } else if (rr < 0.12) { centreL += lum; centreN++; }
  }
  L.sort((a, b) => a - b); S.sort((a, b) => a - b);
  // Sobel + non-max suppression (same threshold as the reference measurement)
  const mag = new Float32Array(W * H), dir = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x;
    const gx = -gray[k - W - 1] + gray[k - W + 1] - 2 * gray[k - 1] + 2 * gray[k + 1] - gray[k + W - 1] + gray[k + W + 1];
    const gy = -gray[k - W - 1] - 2 * gray[k - W] - gray[k - W + 1] + gray[k + W - 1] + 2 * gray[k + W] + gray[k + W + 1];
    mag[k] = Math.hypot(gx, gy);
    const a = ((Math.atan2(gy, gx) * 180) / Math.PI + 180) % 180;
    dir[k] = a < 22.5 || a >= 157.5 ? 0 : a < 67.5 ? 1 : a < 112.5 ? 2 : 3;
  }
  let edges = 0, edgesBot = 0, nTop = 0, nBot = 0;
  for (let y = 1; y < H - 1; y++) {
    const inCap = y > H * 0.64 && y < H * 0.77, bot = y >= H * 0.77;
    if (inCap) continue;
    if (bot) nBot += W - 2; else nTop += W - 2;
    for (let x = 1; x < W - 1; x++) {
      const k = y * W + x, m = mag[k];
      if (m < 115) continue;
      const d = dir[k];
      const m1 = d === 0 ? mag[k - 1] : d === 1 ? mag[k - W - 1] : d === 2 ? mag[k - W] : mag[k - W + 1];
      const m2 = d === 0 ? mag[k + 1] : d === 1 ? mag[k + W + 1] : d === 2 ? mag[k + W] : mag[k + W - 1];
      if (m >= m1 && m >= m2) { edges++; if (bot) edgesBot++; }
    }
  }
  const nPix = nTop + nBot;
  const hs = Array.from(hue).map((v) => v / Math.max(1, nSat));
  let dom = 0, domI = 0; for (let i = 0; i < 12; i++) { const v = hs[i] + hs[(i + 1) % 12]; if (v > dom) { dom = v; domI = i; } }
  const opp = hs[(domI + 6) % 12] + hs[(domI + 7) % 12] + hs[(domI + 5) % 12];
  return {
    bright: pct(L, 0.5), p5: pct(L, 0.05), p95: pct(L, 0.95), sat: pct(S, 0.5), shad: (100 * shad) / nPix,
    edge: (100 * edges) / nPix,
    edgeBot: (100 * edgesBot) / Math.max(1, nBot),
    dom, opp, satShare: nSat / nPix, vig: centreN && cornerN ? (cornerL / cornerN) / Math.max(1e-3, centreL / centreN) : 1,
  };
}

// per-frame flags, thresholds set so the two references flag <= ~10 % of their frames
const FLAGS = ['HOT', 'WASHED', 'MONOTONE', 'FLATLIGHT', 'GREY', 'EMPTY_FG', 'VIGNETTE'];
const flagsOf = (m) => {
  const f = [];
  if (m.p95 > 0.9) f.push('HOT');                                    // milky / blown highlights (cream walls, paper, bloom)
  if (m.p5 > 0.26) f.push('WASHED');                                 // no real blacks: low contrast veil
  if (m.satShare > 0.35 && m.dom > 0.9 && m.opp < 0.02) f.push('MONOTONE');   // one hue family, no complementary accent
  if (m.shad < 6) f.push('FLATLIGHT');                               // no cast shadows / depth
  if (m.sat < 0.2 && m.satShare < 0.45) f.push('GREY');              // greyed-out colour
  if (m.edgeBot < 0.25 && m.edge < 2.5) f.push('EMPTY_FG');          // nothing at all in the foreground
  if (m.vig < 0.42) f.push('VIGNETTE');                              // tunnel-dark corners
  return f;
};

const rows = [];
let prev = null, still = 0, staticRuns = [];
const isVideo = /\.(mp4|mov|webm|mkv)$/i.test(src);
const inputs = isVideo ? [src] : fs.readdirSync(src).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort().map((f) => path.join(src, f));
for (const inp of inputs) {
  await frames(inp, (rgb, n) => {
    const m = measure(rgb), name = isVideo ? `${(n / fps).toFixed(1)}s` : path.parse(inp).name;
    const fl = flagsOf(m);
    if (isVideo) {
      // STATIC: mean abs diff on a coarse grid vs the previous sample
      const g = new Uint8Array(135 * 240); for (let y = 0; y < 240; y++) for (let x = 0; x < 135; x++) { const o = ((y * 8) * W + x * 8) * 3; g[y * 135 + x] = (rgb[o] + rgb[o + 1] + rgb[o + 2]) / 3; }
      if (prev) { let d = 0, nn = 0; for (let i = 0; i < g.length; i++) { const row = Math.floor(i / 135); if (row > 150 && row < 186) continue; d += Math.abs(g[i] - prev[i]); nn++; } d /= nn;   // caption rows skipped
        if (d < 2.0) still++; else { if (still + 1 >= Math.ceil(1.5 * fps)) staticRuns.push([n - still - 1, n - 1]); still = 0; } }
      prev = g;
    }
    rows.push({name, ...m, fl});
    if (process.env.AUDIT_JSON) console.log('J' + JSON.stringify({name, ...m})); else console.log(`${name.padEnd(8)} bright ${m.bright.toFixed(3)} p5 ${m.p5.toFixed(3)} p95 ${m.p95.toFixed(3)} sat ${m.sat.toFixed(3)} shadow ${m.shad.toFixed(1).padStart(4)}% edge ${m.edge.toFixed(2)}% fgEdge ${m.edgeBot.toFixed(2)}% vig ${m.vig.toFixed(2)} ${fl.join(' ')}`);
  });
}
if (still + 1 >= Math.ceil(1.5 * fps)) staticRuns.push([rows.length - still - 1, rows.length - 1]);
const med = (k) => pct(rows.map((r) => r[k]).sort((a, b) => a - b), 0.5);
const inT = (k, v) => (v >= TARGET[k][0] && v <= TARGET[k][1] ? 'ok ' : 'OFF');
console.log('-'.repeat(100));
for (const k of Object.keys(TARGET)) console.log(`${inT(k, med(k))} ${k.padEnd(6)} median ${med(k).toFixed(3).padStart(7)}   target ${TARGET[k][0]}-${TARGET[k][1]}`);
const count = (f) => rows.filter((r) => r.fl.includes(f)).length;
console.log('-'.repeat(100));
for (const f of FLAGS) console.log(`${f.padEnd(10)} ${String(count(f)).padStart(4)} / ${rows.length} frames (${((100 * count(f)) / Math.max(1, rows.length)).toFixed(0)} %)`);
if (isVideo) console.log(`STATIC     ${staticRuns.length} runs >= 1.5 s: ${staticRuns.map(([a, b]) => `${(a / fps).toFixed(1)}-${(b / fps).toFixed(1)}s`).join(', ') || 'none'}`);
// a single frame can trip a flag in the references too (a sky shot is HOT); the verdict compares SHARES with the references:
// allowed = highest reference share + a small margin (Railroads / Japan shares in the comment)
const ALLOW = {HOT: 0.3 /* 23 / 23 % */, WASHED: 0.18 /* 6 / 15 */, MONOTONE: 0.1 /* 5 / 3 */, FLATLIGHT: 0.12 /* 5 / 8 */, GREY: 0.2 /* 2 / 18 */, EMPTY_FG: 0.15 /* 12 / 10 */, VIGNETTE: 0.12 /* 5 / 7 */};
const over = FLAGS.filter((f) => count(f) / Math.max(1, rows.length) > ALLOW[f]);
const off = Object.keys(TARGET).filter((k) => inT(k, med(k)) === 'OFF');
const pass = over.length === 0 && staticRuns.length <= 1 && off.length <= 1;
console.log(`\nAUDIT: ${pass ? 'PASS' : 'FIX'}   flags over the reference share: ${over.join(', ') || 'none'}   medians off target: ${off.join(', ') || 'none'} (1 allowed)   static runs: ${staticRuns.length} (1 allowed)`);
if (!isVideo) console.log('(stills: shares are only meaningful for >= 12 stills spread over the whole video)');
