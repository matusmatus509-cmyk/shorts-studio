---
name: shorts-studio
description: Create original, zero-glitch, cinema-grade 100% TRUE 3D-world animated shorts (YouTube Shorts, TikTok, Reels) with expressive 2D characters on ANY topic. Combines Three.js, Remotion, Premium Light (Full), Nano Banana 2.1 (Google Flow) 3D surface textures & concept art, /reverse-video measured targets, and /style-short's hand-painted paint.ts 3D engine & multi-round visual polish loop.
---

# Shorts Studio — 100% True 3D World + `/style-short` + `/reverse-video` + Nano Banana 2.1

Build viral-grade, richly detailed, **100% TRUE 3D**, **zero-glitch** animated shorts about **any topic** — matching the exact measured craft of top reference shorts (*The Job Nobody Wants in Japan*, *The Burglar Who Only Moved Furniture*, *The Instinct That Makes You Crash*) by combining:
- **100% Genuine 3D Architecture & Props** (NO flat 2.5D cardboard cutouts — every room, building, doorway, desk, vehicle, and hero object is real 3D geometry so the camera can fly 360°, pass through doors, crane down skyscrapers, and cast real shadows!),
- **`/style-short` Integration** (`paint.ts` hand-painted inked/bumped 3D surfaces with metric `boxUVs`, `SpeedLines.tsx`, Two-Piles `PILES.md`, `STYLE.md`, and the multi-round `REVISIONS.md` measure → side-by-side → fix-biggest-gap loop!),
- **`/reverse-video` Measured Targets** (every video is measured objectively against real viral metrics — never guessed by eye!),
- **Nano Banana 2.1 (Google Flow)** for Concept Style References, seamless 3D surface textures, framed art, signage, UI screens, and distant window panoramas.

## Measured Quality Targets (2-Video `/reverse-video` Teardown: *Japan* + *Railroads 1080p*)
| Metric | *Japan* | *Railroads* | **STEADY Target Range** | Rule in `/shorts-studio` |
|---|---:|---:|---|---|
| **Camera Drifting (`>2%/s`)** | `94.8%` | `93.9%` | **`94–97%`** | Camera NEVER sits still! |
| **Camera Moving (`>10%/s`)** | `71.5%` | `71.7%` | **`~72%`** | Constant purposeful 3D travel, arcs & word-locked zooms |
| **Fast Whips / Flights (`>60%/s`)** | `16.2%` | `29.1%` | **`16–30%`** | High-speed 3D drone flights, whip-reveals, foreground-wipe hidden cuts |
| **Hard Cuts / min** | `14.9` | `6.4` | **`6–15 / min`** | Travel in 3D space instead of choppy 1 s cuts! |
| **Brightness (`median`)** | `0.698` | `0.742` | **`0.70–0.74`** | Bright, clean, airy lighting — NEVER dark/muddy `0.59`! |
| **Blacks (`p5`) / Whites (`p95`)** | `0.133` / `0.824` | `0.180` / `0.794` | **`0.13–0.18`** / **`0.79–0.83`** | Lifted cool blue/plum shadows, crisp highlight roll-off |
| **Saturation (`median`)** | `0.399` | `0.513` | **`0.40–0.51`** | Crisp interiors `~0.40`, rich golden/desert exteriors up to `~0.51` |
| **Shadow Area (`gray < 85`)** | `11.8%` | `20.6%` | **`12–22%`** | Real whole-frame 3D cast shadows + deep atmospheric depth fog |
| **Edge Detail (`Canny %`)** | `3.28%` | `4.60%` | **`3.3–4.6%`** | Dense multi-part 3D architecture + inked `paint.ts` joints |

## Non-Negotiable Quality Standards (Out-of-the-Box on Version 1!)
1. **100% TRUE 3D DENSE WORLDS — NEVER EMPTY VOIDS (`PropBank.tsx` + `PaintedBox` + `WorldFXKit`)**:
   - **Out-of-the-Box Richness**: Every video starts from `_universal_template` using **`PropBank.tsx`** (`DetailedBuilding3D` with **painted warm room interiors behind glass** like `mill/world.ts`, `HorizonWorldRing3D` surrounding 360° neighborhood/city ring so NO camera angle ever sees an empty green/blue void, `RecessedWindow3D`, `OfficeDesk3D`, `PlushSofa3D`, `WallClock3D`, `HeroVehicle3D`), **`PaintedBox` / `PaintedPlane` (`paint.ts`)** (1024–2048px inked masonry/wood/tiles/cobbles/slabs/grass with bump maps, grime & metric `boxUVs`), ONE camera-locked `<SkyDome cam={cam} />`, and `GrassField`/`RainField`/`ParticleBurst`!
   - **BANNED**: flat 2D cardboard buildings/props, flat yellow/orange window squares, empty bare horizons, smooth `sphereGeometry` rocks/caves/gold/stink, bare `coneGeometry` trees/hedges, flat untextured solid-color walls/floors, oversaturated plastic colours (`sat > 0.51`), or blurry foregrounds!
2. **Explosive 0–2.5s Visual + Audio Hook (`hookDoublePunch` + `SpeedLines` + `impact_hit.wav`)**: Frame `0` opens mid-action on an absurd 3D hero prop or physical shock + immediate camera motion, a 2nd visual punch by `2.1 s`, comic `SpeedLines` burst, and frame-locked `impact_hit.wav` + `whoosh_deep.wav`!
3. **Audio-Driven Word-Locked 3D Camera & Built-In SFX (`CameraPresets.ts` + `08_SOUND_AND_AUDIO_SYNC.md`)**:
   - Transcribe voiceover FIRST so every camera move (`hookDoublePunch`, `droneClimbAndDive`, `wordWhipZoom`, `dialogueOrbit`, `skywardLowAngle` in `camera/presets.ts`) lands on the **exact spoken syllable** (`T(shot, 'word')`).
   - Pair EVERY whip, zoom, hook impact, prop pop, and twist reveal with frame-accurate sound effects in `AUDIO.sfx` (`public/sfx/*.wav` generated locally for free via `gen_sfx.py`) + steady instrumental bed (`bedVolume: 0.15`)!
4. **Museum-Grade Lighting (`Full` Tier)**: Always render with `REMOTION_LOOK=full` (sun-following 3D ball face shading, bottom-right brush line weight, wedge eyebrows, AO excluded from white faces), 6 `Tod` rigs (`day`, `golden`, `dusk`, `night`, `indoor`, `workshop`), zero milky bloom.
5. **Unlimited Custom Cast (`04_CHARACTER_SYSTEM.md`)**: Register a fresh cast in `cast.ts` via `registerCast(...)` every video — never recycle old presets.
6. **Zero-Glitch Gates & `/style-short` Multi-Round Polish Loop (`07_ZERO_GLITCH_AND_AGENTS.md`)**:
   - Pure deterministic frame math (`f` + seeded hash), ALL React hooks hoisted unconditionally (never inside conditional JSX!).
   - Pass `npm run gates` (`hard = 0`), then run **`/style-short`'s iterative loop** (`REVISIONS.md`): render stills of EVERY zone → measure with `/reverse-video` OpenCV metrics + `detail.py` → inspect side-by-side against Tier-1 Concept Art → fix the single biggest visual gap each round until every zone is 9/10!
7. **Exact Signature Captions (`Video.tsx` + `timeline.py`)**: `"Archivo Black"` (fallback `"Segoe UI Black"`), lowercase without quotes/commas/trailing periods, `56px @ 1080` (auto-shrink `Math.min(1, 16 / txt.length)`), strictly 1 line (`nowrap`), max 1 word or 2 short words (`<= 11` chars, no punctuation between, pause `<= 0.16 s`), `#FFFFFF` + `8.5px` `#000` stroke + layered 3D drop-shadow, `top: 70.5%`, `44px` side padding, `55 ms` cubic ease-out pop-in (`0.94 → 1.0`), exit `+0.32 s` after word end.

## Reference Guides (Read Before Each Phase)
| File | What It Covers | Read When |
|---|---|---|
| `references/01_WORKFLOW.md` | 7-phase pipeline integrating `/reverse-video` + `/style-short` (`PILES.md`, `STYLE.md`, `REVISIONS.md`) | Always first |
| `references/02_NANO_BANANA_PROMPTS.md` | **3D-Ready Nano Banana 2.1 Prompt Pack** (Concept Style Refs, seamless 3D textures, in-world signs/UI/art, window panoramas) | Generating image prompts |
| `references/03_WORLD_BUILDER.md` | 100% True 3D World architecture (`PaintedBox` + `RoomKit` + `WorldFXKit` + 10–30 part 3D hero models + Zone Isolation) | Designing & coding `set.tsx` |
| `references/04_CHARACTER_SYSTEM.md` | Unlimited modular `registerCast()` character builder, silhouettes & emotional states | Designing `cast.ts` |
| `references/05_CAMERA_AND_STORY.md` | 0–2.5s 2-beat Visual Hook, 6-beat escalation, word-locked `PROPS` zooms, vertical 3D camera moves & caption spec | Scripting & coding `takes.ts` |
| `references/06_LIGHT_AND_GRAPHICS.md` | Premium Light (`Full`), `dusk`/`night` rigs, emissive bloom, `WorldFXKit` & `SpeedLines` | Lighting & detailing |
| `references/07_ZERO_GLITCH_AND_AGENTS.md` | `gates.ts` (`hard=0`), 10-Point Visual Defect Audit, `/reverse-video` metrics, `/style-short` polish loop & Multi-Agent team | QC & iterative polish rounds |
| `references/08_SOUND_AND_AUDIO_SYNC.md` | **Audio-Driven Camera + Frame-Exact `AUDIO.sfx` (`gen_sfx.py`) + Music Bed & `SpeedLines` sync** | Wiring voice, SFX & `takes.ts` |

## How to Work With the User
1. **Interactive Kickoff & Originality Gate (ALWAYS FIRST)**:
   - When invoked without a chosen story, **immediately ask**:
     1. What genre/vibe they want (weird true history, clever loophole/scam, psychology instinct, bizarre law/job, dark comedy, what-if).
     2. Whether they **already have an idea** OR want **3–5 fresh, original pitches**.
   - **Mandatory Web Fact-Check & Anti-Duplicate Search**: Reject overdone viral animated shorts. For EVERY pitch, present: **(a) 1-sentence Verbal Hook**, **(b) exact 0–2.5s 2-beat Visual Hook**, and **(c) escalation + twist**.
   - Define the **Two Piles (`PILES.md`)** from `/style-short` (Keep: measured pace, camera motion, hook timing, captions, brightness/sat targets; Yours: original cast, 3D world, palette, music, voice).
2. **Script & Word-Locked 3D Shot Plan**: Write a 45–65 s script (`05_CAMERA_AND_STORY.md`) with continuous 3D camera choreography, vertical climbs/dives, doorway pass-throughs, and `SpeedLines` shock beats.
3. **Custom Cast (`cast.ts`)**: Design a 100% original cast via `registerCast(...)`.
4. **3D-Ready Nano Banana 2.1 Prompt Pack (Interactive Handoff)**: Output 10–16 prompts (`02_NANO_BANANA_PROMPTS.md`) — Concept Style Refs first, then seamless 3D surface textures, in-world signs/UI/posters/paintings, and distant window panoramas — and wait for the user's images in `public/assets/<video_slug>/`. Inspect every image before building!
5. **Build 100% True 3D World (`PaintedBox` + `RoomKit` + `WorldFXKit` + Detailed 3D Hero Models)**: Mount only the active zone, hoist all hooks unconditionally, populate `solids.ts`, wire `takes.ts` and `look.ts`.
6. **Zero-Glitch Gates + `/style-short` Multi-Round Polish Loop + Render**: Pass `npm run gates` (`hard = 0`), render stills of every zone, measure brightness/saturation/blacks/edge-detail against `/reverse-video` targets, inspect side-by-side against Concept Art, fix the biggest visual gap each round, and render 1080×1920 `Full` MP4 directly to the workspace `out/` folder (e.g. `D:\kanal\out\`).
