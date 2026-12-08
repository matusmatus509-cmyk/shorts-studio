---
name: shorts-studio
description: Create original, zero-glitch, cinema-grade 100% TRUE 3D-world animated shorts (YouTube Shorts, TikTok, Reels) with expressive 2D characters on ANY topic. Combines Three.js, Remotion, Premium Light (Full), Nano Banana 2.1 (Google Flow) 3D surface textures & concept art, /reverse-video measured targets, and /style-short's hand-painted paint.ts 3D engine & multi-round visual polish loop. Engine v3 adds movie-style camera gates, rich nature/terrain kits and a frame audit.
---

# Shorts Studio (engine v3): true 3D worlds, movie camera, measured look

Build animated shorts on any topic that match or beat the craft of the reference shorts (*Why Perfect Railroads Don't Work*,
*The Job Nobody Wants in Japan*). The characters stay exactly as they are (white ball heads, ink lines, `cast.ts` registry).
The world, the light and the camera are what v3 improves.

**Read first:** `references/10_FRAME_AUDIT.md` (what went wrong in videos 01-06 and why), `references/09_CINEMATOGRAPHY.md`
(how the references are shot) and `references/11_FEEDBACK_LESSONS.md` (what the user asked to fix, round after round, and how
to get it right in v1). Those files explain every rule below.

## Measured targets (whole frame, `engine/tools/frame_audit.mjs`, same tool on the references and on our videos)
| Metric (video median) | Railroads | Japan | **Target** |
|---|---:|---:|---|
| brightness | 0.44 | 0.58 | **0.44-0.62** (never chase 0.70+: that was a sky-only crop and it washed videos out) |
| blacks p5 | 0.15 | 0.12 | **0.11-0.17** |
| whites p95 | 0.76 | 0.79 | **0.74-0.82** (our v3-v7: 0.89-0.90 = milky) |
| saturation | 0.52 | 0.37 | **0.37-0.54** |
| shadow area % | 29.5 | 23.4 | **18-32** |
| edge detail % | 4.0 | 1.8 | **1.8-4.6** |
| hue dominance | 0.69 | 0.69 | **<= 0.76** (one colour family everywhere = MONOTONE) |
| camera | moving ~72 %, drifting ~95 %, whips 16-30 %, 6-15 hard cuts/min | | same |

## Rick's Clips rules (measured over 28 videos, details in `references/12_RICKS_CLIPS_REVERSE_ENGINEERED.md`)
| Topic | Rule |
|---|---|
| Cut length | Average shot 1.6 s. The camera almost never stands still. |
| Transitions | 49 % whip pans, 41 % short 8-frame dissolves, only 10 % hard cuts. |
| Camera move | A slow push-in on 48 % of shots. |
| Characters | A character is in 68 % of shots. In 72 % of those the character stands dead centre. The camera is mostly at eye level. |
| Placement | One character, centred. A crowd is a row of small heads cropped at the bottom edge. The face is never behind the captions. |
| Face and body | Head is a wide ball (face height = 0.77 x its width). Brows and mouth carry the expression, eyes stay simple. Always blink. Clothes and beard wrap around the body. The hero accessory (crown, badge) gets a light sweep. Every prop a hand touches is its own 3D object. |
| Script | Looks stupid 0 %, mocked 19 %, story turns 50 %, "You see," explanation 71 %, payoff 92 %. About 220 words, no call to action. |
| Sound | About 1.9 effects per second, a whoosh on every whip. Voice above effects. No music. Effects from real sound libraries, not AI. |
| Process | Before the final render the user approves numbered preview frames. |

## Non-negotiables
1. **Movie camera, not a theatre stage** (`09_CINEMATOGRAPHY.md`, gates `CINE_*`).
   Use wide lenses (vertical fov 56-72) close to the subject. Use at least 3 height bands (ground, chest, high, overhead), with a
   ground-level key, a high key and a prop insert in every video. At most 45 % of keys may be flat eye-level long-lens framings.
   Vertical travel goes one way per take, never up-down-up. Build takes from the presets in `engine/camera/presets.ts`:
   `lowHeroWide`, `groundInsert`, `topDown`, `dutchPush`, `vanishingTrack`, `overShoulder`, `craneReveal`, `foregroundWipe`,
   `skywardLowAngle`, `wordWhipZoom` and the multi-key takes. Every move lands on its spoken word (`T(shot, 'word')`).
2. **Dense true-3D worlds in 3 layers.** Each place has a macro shape (`TerrainPatch`, `StrataCliff`, rooms), mid props
   (track, sidewalk, furniture, `DetailedBuilding3D`) and micro scatter near the lens (`RockScatter`, `GrassField`, `LeafyBush`,
   books, papers). Something must be close to the lens in most shots. The lower third is never bare floor. No direction
   may show a void: use `MesaRing`, `HorizonWorldRing3D`, cliffs or houses around every exterior.
   Interiors are fully enclosed: 4 walls, a ceiling, a real window opening and a view outside it.
3. **Nature kit, not primitives** (`engine/kits/universal/NatureKit.tsx`): `StrataCliff`, `TerrainPatch`, `RockScatter`,
   `MesaRing`, `PalmTree3D`, `LeafyBush`, `PineTree3D`, plus the v3 `GrassField` (curved clumped blades).
   Banned: cone grass, sphere bushes, flat zig-zag palms, single-colour ground planes, faceted crumpled-paper rocks.
4. **Clean light** (`06_LIGHT_AND_GRAPHICS.md`). Use real blacks, highlight roll-off, warm key against cool fill in one frame,
   and real cast shadows. Interiors get cool window daylight against a warm practical lamp, never an all-orange box.
   Keep vignette light. Night is for climaxes only, with practical lights separating the subject.
5. **Explosive 0-2.5 s hook**: frame 0 opens mid-action on the absurd prop (a `groundInsert` or `hookDoublePunch`), or on a CU of
   the hero staring into the lens followed by a fast pull-back that reveals the absurd prop (`11` §4). Add a 2nd punch by 2.1 s,
   plus `SpeedLines` and frame-locked `impact_hit.wav` / `whoosh_*.wav`. Particles near the lens never cross the hero's face.
6. **Characters unchanged**: register a fresh cast per video in `cast.ts` (`04_CHARACTER_SYSTEM.md`) and render the `Full` tier.
7. **Zero glitches, proven by code**: `gates.ts` must report `hard = 0`. That covers LOGIC, FLOOR, CAMIN, CAMFACE, CROP, OCCL
   and FGBLOCK, plus the cinema gates CINE_FLAT, CINE_LENS, CINE_VARIETY, CINE_YOYO and CINE_FOG.
   Keep frame math deterministic and hoist every hook unconditionally (per-zone child components are fine).
8. **Audit every version**: render 12-16 stills over the whole video with `tools/stills.mjs` and run `tools/frame_audit.mjs`
   on them and later on the MP4. Then look at every still against the composition checklist (`09` §5). Fix the biggest
   gap, re-measure, and log it in `REVISIONS.md`.
9. **A visible event in every shot** (`11` §2). Each shot shows one concrete event locked to its word. Abstract lines become a
   chain of literal pictures (flag -> lit window with talking silhouettes -> plaque). A new angle or event comes at least every
   1.5 s. The first key of a shot frames the subject, never empty set.
10. **Animals as good as people** (`11` §3): a lofted body, IK legs with planted feet, look-at, blinks, a cute readable face,
   2x fur maps and a small AO radius (0.25 m) so no dark smudge sits around them. Start from `03_acoustic_kitty/catrig.tsx`.
11. **Signature captions** (unchanged, `Video.tsx`): Archivo Black, lowercase, 1 line, at most 2 short words, 56 px at 1080,
12. **Rick's Clips numbers** (12): a new key every ~1.6 s, about half the cuts are whips and ~40 % are 8-frame dissolves, a lone character stands centred, 1.5-2.0 sound effects per second from real recordings, voice above effects, no music, script beats near 0/19/50/71/92 %.
   top 70.5 %, 8.5 px black stroke, 55 ms pop-in.

## Reference guides (read before each phase)
| File | What it covers | Read when |
|---|---|---|
| `references/01_WORKFLOW.md` | 7-phase pipeline | always first |
| `references/02_NANO_BANANA_PROMPTS.md` | Nano Banana 2.1 prompt pack (concept refs, textures, signs, window views) | image prompts |
| `references/03_WORLD_BUILDER.md` | 3-layer worlds, NatureKit, zones, enclosed interiors | building `set.tsx` |
| `references/04_CHARACTER_SYSTEM.md` | `registerCast()` characters | `cast.ts` |
| `references/05_CAMERA_AND_STORY.md` | story formula, word-locked moves, captions | script + `takes.ts` |
| `references/06_LIGHT_AND_GRAPHICS.md` | light rigs, grade, interiors, glow | lighting |
| `references/07_ZERO_GLITCH_AND_AGENTS.md` | gates, stills, audit loop, agent team | QC rounds |
| `references/08_SOUND_AND_AUDIO_SYNC.md` | voice-driven camera, SFX, music bed | audio |
| `references/09_CINEMATOGRAPHY.md` | frame-by-frame study of the references, shot palette, camera rules | **before every `takes.ts`** |
| `references/10_FRAME_AUDIT.md` | defects of videos 01-06, causes, fixes, audit commands | **before every polish round** |
| `references/11_FEEDBACK_LESSONS.md` | user feedback rounds, story-per-shot, animal rigs, hook recipe, engine and Windows traps, cleanup, publishing | **before the script and before v1** |
| `references/12_RICKS_CLIPS_REVERSE_ENGINEERED.md` | measured Rick's Clips numbers: 1.6 s shots, 49 % whips, 41 % 8-frame dissolves, centred character, face/body rules, script beats 0/19/50/71/92 %, 1.9 SFX/s, approval step | **before 	akes.ts, script and sound** |

The other skill `animated-shorts-kit` (D:\kiro2\animated-shorts-kit) has 20 ready characters, a grocery store, a 1930s downtown
street, cars and parking meters. The same kits live in `code/src/engine/kits/{grocery,downtown}`. Reuse them when a story goes
there, but shoot and light them with the v3 rules. Do not shoot them flat and frontal.

## How to work with the user
1. **Kickoff and originality gate (always first).** Without a chosen story, ask for the genre/vibe and whether they have an idea
   or want 3-5 original pitches. Fact-check on the web and reject overdone viral shorts. Every pitch gives (a) a 1-sentence
   verbal hook, (b) the 0-2.5 s 2-beat visual hook, (c) the escalation and twist, and (d) the 2-4 places it happens in.
   Plan several distinct places so the video never stays in one set. Write the Two Piles (`PILES.md`).
2. **Script and shot plan.** Write a 45-65 s script. For every beat, choose the place, the height band, the lens and the preset,
   and lock them to words.
3. **Cast** (`cast.ts`): fresh characters via `registerCast(...)`.
4. **Nano Banana 2.1 prompt pack** (10-16 prompts) and wait for the images in `public/assets/<video_slug>/`. Inspect them first.
5. **Build** from `src/videos/_universal_template`. It holds three complete zones (canyon railroad, palm street, enclosed office)
   that show every v3 kit and preset. Mount only the active zone, populate `solids.ts`, and wire `takes.ts` and `look.ts`.
6. **Gates, then stills, audit, polish, render.** Run `gates.ts` until `hard = 0`. Then run `stills.mjs` and `frame_audit.mjs`,
   look at every still, and fix the biggest gap per round. Always include the **first frame of every shot** in the stills
   (a subject can blink out there, `11` §6). Render 1080x1920 `Full` to the workspace `out/` folder
   (for example `D:\kanal\out\`), verify it with `ffprobe`, then audit the MP4.
7. **Clean up only by proposal** (`11` §8): never delete an old MP4 version on your own, because a newer version can be worse and
   the user may want to go back. Propose which versions to delete (with sizes) and delete only after the user's written yes.
   Stills, sheets and temp bundles (`code/out/`, `code/.tmp/`) may be cleared.
8. **Publish** when asked (`11` §9): IndiePost upload, then one post per platform with its own title and caption, scheduled
   with an explicit timezone offset.
