// Segmented final render (Windows ANGLE safe): ONE bundle, every frame range in its OWN fresh browser, then ffmpeg concat + the mixed
// audio track. Why: on Windows/ANGLE a long render that switches between heavy zones can lose the WebGL context (shader link fails,
// every later frame is white). A fresh browser per zone block keeps each GPU context small.
// usage (from the code/ folder):
//   node src/engine/tools/render_segments.mjs <VIDEO> <a-b,c-d,...|auto> <out.mp4> [full|lite] [concurrency]
//   "auto" = one segment per staging shot (SHOT_START of src/videos/<VIDEO>/timeline.ts)
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const root = process.cwd();
const [video, segArg, outArg, lookArg = 'full', concArg = '2'] = process.argv.slice(2);
if (!video || !segArg || !outArg) { console.log('usage: node src/engine/tools/render_segments.mjs <VIDEO> <a-b,...|auto> <out.mp4> [full|lite] [concurrency]'); process.exit(1); }
const tmpDir = path.join(root, '.tmp');
fs.mkdirSync(tmpDir, {recursive: true});
process.env.TEMP = process.env.TMP = process.env.TMPDIR = tmpDir;
process.env.VIDEO = video;
process.env.REMOTION_LOOK = lookArg;

const webpack = (await import('webpack')).default;
const {bundle} = await import('@remotion/bundler');
const {renderMedia, selectComposition} = await import('@remotion/renderer');
const full = lookArg === 'full';
const webpackOverride = (c) => ({
  ...c,
  plugins: full ? [...(c.plugins ?? []), new webpack.NormalModuleReplacementPlugin(/(^|[\\/])chars[\\/](rig|charparts|faceLight)$/, (r) => { r.request = r.request.replace(/chars([\\/])(rig|charparts|faceLight)$/, 'chars_full$1$2'); })] : c.plugins,
  resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve(root, 'src/videos', video)}},
});
console.log(`bundling ${video} (${lookArg}) ...`);
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: process.env.PUBLIC_DIR || path.join(root, 'public'), outDir: path.join(tmpDir, `bundle_${video}`), webpackOverride});
const chromiumOptions = {gl: process.platform === 'linux' ? 'swangle' : 'angle'};
const composition = await selectComposition({serveUrl, id: 'Video', chromiumOptions});
const last = composition.durationInFrames - 1;

let segs;
if (segArg === 'auto') {
  const src = fs.readFileSync(path.join(root, 'src/videos', video, 'timeline.ts'), 'utf8');
  const starts = Object.values(JSON.parse(src.match(/SHOT_START[^=]*=\s*(\{[^;]*\})/)[1])).map(Number).sort((a, b) => a - b);
  segs = starts.map((a, i) => [a, i + 1 < starts.length ? starts[i + 1] - 1 : last]);
} else segs = segArg.split(',').map((s) => s.split('-').map(Number)).map(([a, b]) => [a, Math.min(b, last)]);

const partDir = path.join(tmpDir, `parts_${video}`);
// RESUME=1 keeps the parts of an interrupted run (e.g. Chrome ran out of RAM) and renders only the missing ones
if (!process.env.RESUME) fs.rmSync(partDir, {recursive: true, force: true});
fs.mkdirSync(partDir, {recursive: true});
const t0 = Date.now(), parts = [];
for (const [i, [a, b]] of segs.entries()) {
  const out = path.join(partDir, `p${String(i).padStart(2, '0')}.mp4`), done = path.join(partDir, `p${String(i).padStart(2, '0')}.done`);
  if (process.env.RESUME && fs.existsSync(done)) { parts.push(out); console.log(`segment ${i + 1}/${segs.length} frames ${a}-${b} kept`); continue; }
  for (let attempt = 1; attempt <= 3; attempt++) {
    let bad = false;
    await renderMedia({serveUrl, composition, codec: 'h264', outputLocation: out, frameRange: [a, b], muted: true, concurrency: +concArg, chromiumOptions, crf: 16,
      timeoutInMilliseconds: 240000, onBrowserLog: (l) => { if (/VALIDATE_STATUS|CONTEXT_LOST|context lost/i.test(l.text)) bad = true; }});
    if (!bad) break;
    console.log(`  segment ${a}-${b}: GPU context lost, retry ${attempt}`);
  }
  parts.push(out); fs.writeFileSync(done, `${a}-${b}`);
  console.log(`segment ${i + 1}/${segs.length} frames ${a}-${b} done (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
// audio: the whole mixed track (voice + sfx + bed) in one pass, so there are no gaps at the joins
const audio = path.join(partDir, 'audio.aac');
await renderMedia({serveUrl, composition, codec: 'aac', outputLocation: audio, chromiumOptions});
const list = path.join(partDir, 'list.txt');
fs.writeFileSync(list, parts.map((p) => `file '${p.replace(/\\/g, '/')}'`).join('\n'));
const outFile = path.resolve(root, outArg);
execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'copy', '-movflags', '+faststart', outFile]);
console.log(`\n${segs.length} segments in ${((Date.now() - t0) / 1000).toFixed(0)} s -> ${outFile}`);
