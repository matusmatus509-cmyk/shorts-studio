// Cross-platform stills renderer (Windows / macOS / Linux). ONE bundle, many frames -> much faster than `remotion still` per frame.
// usage (from the code/ folder):
//   node src/engine/tools/stills.mjs <VIDEO> <frames comma list> [outDir] [full|lite] [Video|Preview]
//   node src/engine/tools/stills.mjs 05_bank_repo 12,95,195,296 out/stills_05_v4 full Video
// Temp / bundle files go to <code>/.tmp so the system drive never fills up.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const [video, framesArg, outArg, lookArg = 'full', comp = 'Video'] = process.argv.slice(2);
if (!video || !framesArg) {
  console.log('usage: node src/engine/tools/stills.mjs <VIDEO> <f1,f2,...> [outDir] [full|lite] [Video|Preview]');
  process.exit(1);
}
const tmpDir = path.join(root, '.tmp');
fs.mkdirSync(tmpDir, {recursive: true});
process.env.TEMP = process.env.TMP = process.env.TMPDIR = tmpDir;
process.env.VIDEO = video;
process.env.REMOTION_LOOK = lookArg;

const webpack = (await import('webpack')).default;
const {bundle} = await import('@remotion/bundler');
const {renderStill, selectComposition} = await import('@remotion/renderer');

const frames = framesArg.split(',').map(Number).filter((n) => Number.isFinite(n));
const outDir = path.resolve(root, outArg || `out/stills_${video}`);
fs.mkdirSync(outDir, {recursive: true});

const full = lookArg === 'full';
const webpackOverride = (c) => ({
  ...c,
  plugins: full
    ? [...(c.plugins ?? []), new webpack.NormalModuleReplacementPlugin(/(^|[\\/])chars[\\/](rig|charparts|faceLight)$/, (r) => {
        r.request = r.request.replace(/chars([\\/])(rig|charparts|faceLight)$/, 'chars_full$1$2');
      })]
    : c.plugins,
  resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve(root, 'src/videos', video)}},
});

console.log(`bundling ${video} (${lookArg}) ...`);
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: process.env.PUBLIC_DIR || path.join(root, 'public'), outDir: path.join(tmpDir, `bundle_${video}`), webpackOverride});
// mac: Metal through ANGLE; windows: ANGLE (D3D); linux without GPU: swangle
const gl = process.platform === 'linux' ? 'swangle' : 'angle';
const chromiumOptions = {gl};
const inputProps = process.env.EXP ? {exp: process.env.EXP} : {};   // A/B look switches, e.g. EXP=nobloom+noink (look.ts X())
const composition = await selectComposition({serveUrl, id: comp, chromiumOptions, inputProps});
const t0 = Date.now();
for (const f of frames) {
  const out = path.join(outDir, `f${String(f).padStart(4, '0')}.png`);
  // Windows GPUs sometimes lose the WebGL context between headless browsers ("Shader Error ... VALIDATE_STATUS false"):
  // the still then comes out blank white. Detect it from the browser log and re-render the frame in a fresh browser.
  for (let attempt = 1; attempt <= 3; attempt++) {
    let bad = false;
    await renderStill({serveUrl, composition, frame: f, output: out, overwrite: true, chromiumOptions, inputProps, timeoutInMilliseconds: 240000,
      onBrowserLog: (l) => {
        if (/VALIDATE_STATUS|CONTEXT_LOST|context lost/i.test(l.text)) bad = true;
        if (process.env.LOGS && /error|shader|warn/i.test(l.text)) console.log(`\n[browser f${f}] ${l.text.slice(0, 1500)}`);   // LOGS=1: why a still came out white
      }});
    if (!bad) break;
    process.stdout.write(`(f${f}: GPU context lost, retry ${attempt}) `);
  }
  process.stdout.write(`f${f} `);
}
console.log(`\n${frames.length} stills in ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${outDir}`);
