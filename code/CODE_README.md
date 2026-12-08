# Reference code (engine v3): Three.js + @react-three/fiber + Remotion, TypeScript
Tested on Windows: gates, stills and the frame audit run on the `_universal_template` showcase.

## Run it
1. Install Node.js (LTS) and ffmpeg (on PATH).
2. Mac: double-click `render.command` (installs once, runs the gates, asks for Lite / Full / Both, renders to `out/`).
   Any OS (PowerShell shown; the video is chosen with the `VIDEO` env var):
   ```
   npm install
   npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/check/gates.ts              # must print hard=0
   node src/engine/tools/stills.mjs <id> 10,90,200,350 out/stills_<id> full Video          # stills, one bundle
   node src/engine/tools/frame_audit.mjs out/stills_<id>                                   # measure + flags
   $env:VIDEO='<id>'; $env:REMOTION_LOOK='full'; npx remotion render src/index.ts Video out/<id>_v1_full.mp4 --codec h264 --concurrency=2
   node src/engine/tools/frame_audit.mjs out/<id>_v1_full.mp4                              # must print AUDIT: PASS
   ```
3. Edit live: `npm run studio`.

## Make your own video
Copy `src/videos/_universal_template` to `src/videos/<NN_slug>`. It is a working 12 s showcase with three complete zones
(canyon railroad, palm street, enclosed office) that uses every v3 kit and camera preset. Then edit:
timeline.ts (words + shots, generated from your voice), stage.ts (who stands where), takes.ts (camera, from presets),
set.tsx (zones), solids.ts (walls / furniture for the gates), look.ts (time of day + interior lights), cast.ts (characters).

| path | what |
|---|---|
| src/engine/camera/presets.ts | v3 shot palette: lowHeroWide, groundInsert, topDown, dutchPush, vanishingTrack, overShoulder, craneReveal, foregroundWipe, ... |
| src/engine/camera/camera.ts | framing solver + continuous takes (v3: continuous roll, floor clamp) |
| src/engine/check/check_cinema.ts | v3 cinema gates CINE_FLAT / LENS / VARIETY / YOYO / FOG (+ REPEAT / DEAD / STATIC warnings) |
| src/engine/check/* | logic checker, framing checker, gates.ts runs them all |
| src/engine/kits/universal/NatureKit.tsx | v3: StrataCliff, TerrainPatch, RockScatter, MesaRing, PalmTree3D, LeafyBush, PineTree3D |
| src/engine/kits/universal/WorldFXKit.tsx | SkyDome, GrassField (v3 clumped blades), SculptedTree, rain, particles, marquee bulbs |
| src/engine/kits/universal/PropBank.tsx, RoomKit.tsx, PaintedGeo.tsx | buildings, desks, sofas, clocks, doors, windows, lamps, painted boxes |
| src/engine/kits/grocery, downtown | grocery store, 1930s street, cars, parking meters (from animated-shorts-kit) |
| src/engine/look/look.ts, premium.ts, ink.ts, paint.ts | light rigs, grade (v3 curves), AO (v3 halo fix), outlines, painted surfaces (v3 wood) |
| src/engine/chars, chars_full | the characters (unchanged): Lite and Full tiers |
| src/engine/render/Video.tsx | lights, post chain (AO > bloom > ink > lens > tone > colour > grade > grain), captions |
| src/engine/tools/stills.mjs | v3: cross-platform stills, one bundle for many frames, GPU-context-loss retry, `EXP=` look switches, `PUBLIC_DIR=` |
| src/engine/tools/frame_audit.mjs | v3: measures stills or an MP4 against the reference targets and flags HOT / WASHED / MONOTONE / FLATLIGHT / GREY / EMPTY_FG / VIGNETTE / STATIC |
| src/engine/tools/*.py | older Python helpers (timeline, sheets); the Node tools above need no Python |
