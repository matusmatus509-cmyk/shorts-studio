# 01 · Production Workflow (Hybrid 3D + Nano Banana 2.1 + Style-Short Loop)

Every video goes through 7 disciplined phases combining the **Nano Banana 2.1 4-Tier Visual Pipeline** with **`/style-short`'s Two-Piles & Iterative Measurement Loop**.

## Phase 1 — Interactive Kickoff, Originality Gate & Two Piles (`PILES.md`)
1. **Ask First**: If the user hasn't given a topic yet, ask what genre/vibe they want and whether they already have an idea or want **3–5 original pitches**.
2. **Originality & Anti-Saturation Check (Mandatory)**:
   - Use web search to **fact-check** real stories (exact names, numbers, loophole mechanics).
   - Reject overdone viral animated shorts (Japan boredom room, shopping cart, parking meter, burglar moving furniture 1 inch, target-fixation lonely tree, ornamental hermit, ancient earthquake jar, Emu War, Titanic baker).
   - Every pitch MUST specify: **(a) 1-sentence Verbal Hook**, **(b) explosive 0–2.5s Visual Hook in Frame 0**, **(c) escalation + twist**, and **(d) why its painted 2.5D/3D world will look unforgettable**.
3. **Define the Two Piles** (from `style-short`):
   - **Keep Pile**: pacing, 0–2.5s visual hook, 75%+ moving word-locked camera, 1-line signature captions, whole-frame targets from `SKILL.md` (brightness 0.44-0.62, p5 0.11-0.17, p95 0.74-0.82, saturation 0.37-0.54), and the movie camera of `09_CINEMATOGRAPHY.md`.
   - **Yours Pile**: original cast, world, color palette, Nano Banana 2.1 concept art style, music mood, and voice.

## Phase 2 — Script, Voiceover & Word-Locked Shot Plan
1. Write the 45–65 s script (`references/05_CAMERA_AND_STORY.md`) with a **2-beat Visual Hook in 0–2.5 s**.
2. Plan **10–16 continuous camera takes** with word-locked object zooms (`PROPS` + `T(shot, 'word')`) and `SpeedLines` bursts on shock beats. For every key write down: place, height band (ground / chest / high / overhead), lens (fov) and preset (`09_CINEMATOGRAPHY.md` §4). Spread the story over 2-4 different places.
3. Transcribe voiceover (Whisper / `timeline.py`) to lock every camera move and 1-line caption to exact word timestamps.

## Phase 3 — Custom Cast (`cast.ts`)
1. Design every character fresh via `registerCast(...)` (`references/04_CHARACTER_SYSTEM.md`) — distinct silhouettes, outfits, hairstyles, colors, and emotional variants.

## Phase 4 — 3D-Ready Nano Banana 2.1 Asset Pack (User Handoff!)
1. Output a complete **10–16 image Nano Banana 2.1 Prompt Pack** (`references/02_NANO_BANANA_PROMPTS.md`):
   - **Role 1**: 2–3 Master 3D Concept Keyframes (`9:16`) — user generates these first and attaches them as Style Reference in Google Flow!
   - **Role 2**: 4–6 Seamless `1:1` 3D Surface Textures (`tex_wall_*`, `tex_floor_*`, zero cast shadows, flat orthographic).
   - **Role 3**: 4–7 In-World Storytelling Art, UI Screens, Signs & `16:9` Distant Window Panoramas (`view_*`, `art_*`, `decal_*`).
2. **Stop and wait** for the user to generate and drop the images into `public/assets/<video_slug>/`.
3. Inspect the user's generated images with `read_file` BEFORE coding `set.tsx`!

## Phase 5 — Build 100% True 3D World, Staging & Dynamic Camera
1. Copy `src/videos/_universal_template` to `src/videos/<NN_slug>` (3 complete demo zones: canyon railroad, palm street, enclosed office; keep the zone pattern, re-dress the places).
2. Build `set.tsx` with **100% genuine 3D geometry** (NO flat 2.5D cardboard buildings/props!):
   - **Conditional Active-Zone Mounting** + ONE camera-locked `<SkyDome cam={cam} />` (ZERO sky seams!).
   - **`<PaintedBox>` / `<PaintedPlane>` (`paint.ts` from `/style-short`)** for all 3D walls, floors, roofs, columns, sidewalks, roads, and lawns (1024–2048px inked joints, bump maps, grime & metric `boxUVs`!).
   - **`RoomKit.tsx`** (`DoorwayWall` for walk-through rooms, recessed 3D windows with `view_*` panoramas behind them, `FramedArt`, `PracticalLamp`, `LightShaft`).
   - **10–30 part sculpted 3D Hero Objects & Furniture** + **`WorldFXKit.tsx`** (`GrassField`, `SculptedTree`, `FacetedRock`, `RainField`, `ParticleBurst`, `MarqueeBulbs`, `EyeTunnelOverlay`) + **`SpeedLines.tsx`**!
3. Populate `solids.ts` accurately and write `stage.ts`, `takes.ts`, `look.ts` (hoisting ALL React hooks unconditionally!).

## Phase 6 — Zero-Glitch Gates & `/style-short` Multi-Round Polish Loop (`REVISIONS.md`)
1. Run `npm run gates` until **`hard = 0`**.
2. Render `Full`-tier stills of EVERY take (12-16 stills): `node src/engine/tools/stills.mjs <id> <frames> out/stills_<id>_vN full Video`. Inspect each with `read_file` **side-by-side against Role-1 Concept Art** using the defect checklist (`07`) and the composition checklist (`09` §5).
3. Measure: `node src/engine/tools/frame_audit.mjs out/stills_<id>_vN` (targets in `SKILL.md`; flags HOT, WASHED, MONOTONE, FLATLIGHT, GREY, EMPTY_FG, VIGNETTE).
4. **Multi-Round Loop** (from `/style-short`): Name the SINGLE biggest visual gap → fix ONLY that gap → re-render stills → verify the number moved → log in `REVISIONS.md` → repeat until every zone is studio-grade!

## Phase 7 — Final 1080×1920 Full Render
1. Render locally (`REMOTION_LOOK=full`, composition `Video` 1080×1920) directly to the workspace `out/` folder (e.g., `D:\kanal\out\<video>_v1_full.mp4` — never fill up `C:\` with duplicate renders!).
2. Keep every version archived (`v1`, `v2`, `v3`…).
3. Audit the MP4: `node src/engine/tools/frame_audit.mjs out/<id>_vN_full.mp4` must say `AUDIT: PASS` (flag shares no worse than the references, at most 1 median off target, at most 1 static run).
