# 10 Frame audit: what was wrong in videos 01-06 and what the engine does now

Method: 1 frame per second of `01_ghost_employee_v7`, `04_fake_paris_v6`, `05_bank_repo_v3` (plus 06) next to both references,
then full-size frames of every defect, then the same measurements on all five videos with `engine/tools/frame_audit.mjs`.

## 1. Measured gaps (video medians, `frame_audit.mjs`, 1 fps, caption band excluded)
| | Railroads | Japan | 05 bank | 01 ghost | 04 paris (night) |
|---|---:|---:|---:|---:|---:|
| brightness | 0.44 | 0.58 | 0.57 | 0.58 | 0.22 |
| blacks p5 | 0.15 | 0.12 | **0.22** | 0.12 | 0.09 |
| whites p95 | 0.76 | 0.79 | **0.89** | **0.90** | 0.73 |
| saturation | 0.52 | 0.37 | 0.37 | **0.32** | 0.64 |
| shadow area % | 29.5 | 23.4 | **10.6** | 25.0 | 74 |
| hue dominance | 0.69 | 0.69 | **0.87** | **0.83** | 0.68 |
| frames with hot highlights (p95 > 0.9) | 23 % | 23 % | **49 %** | **52 %** | 2 % |
| frames one hue family only | 5 % | 3 % | **35 %** | 10 % | 0 % |

**Root cause of the milky look:** the old SKILL targets (brightness 0.70-0.74) were measured on the TOP 62 % of the frame, which
is mostly sky. Chasing them on whole frames lifted the grade (`ky` 0.1 -> 0.13, 0.9 -> 0.94), so blacks went grey and every
cream wall and paper hit 0.9+. The new targets in `SKILL.md` come from the same tool that measures our videos.

## 2. Defects seen frame by frame, cause, and fix
| # | Defect (where) | Cause | Fix in engine v3 |
|---|---|---|---|
| 1 | Dark smudgy ring round heads, signs and doors on the wall behind them (05 judge CU, 06 "24 GLASS WINDOWS" sign) | screen-space AO with a 90 px radius counted a character card 0.5 m in front of the wall as an occluder | `premium.ts` AO: 40 px cap + thickness test (an occluder more than 0.12-0.32 m in front of the surface does not darken it) |
| 2 | Camera at eye height in every shot, subject centred, long lens (all videos; 05: 29/29 keys at el 2-3, fov 46-50) | takes written as a stage play; a yo-yo complaint was answered by banning all height changes | `check_cinema.ts` hard gates `CINE_FLAT`, `CINE_LENS`, `CINE_VARIETY`, `CINE_YOYO`; new presets in `presets.ts`; `09_CINEMATOGRAPHY.md` |
| 3 | Lower 30-50 % of the frame is empty floor / road / lawn (01 corridor tiles, 05 street, 06) | eye-level camera at FS distance, nothing placed near the lens | low cameras, foreground layers, `RockScatter` / `GrassField` / props near the lens; `EMPTY_FG` audit flag |
| 4 | Frames 1 s apart are identical (05: pairs of the same image across the whole contact sheet) | `push: 1.02`, `ease: 'lin'`, no arc | `CINE_DEAD` and `CINE_STATIC` warnings, presets default to push 1.1-1.2 with arcs; audit `STATIC` runs |
| 5 | Grass reads as green spikes / needles (05 bungalow lawn, 04 dirt) | `GrassField` used 4-sided cones | curved tapered blades in clumps, dark roots, 4 tones per field |
| 6 | Bushes are smooth green blobs, palms are flat zig-zags (05) | spheres / flat planes | `NatureKit.tsx`: `LeafyBush` (hundreds of leaves), `PalmTree3D` (ringed curved trunk, fronds with leaflets), `PineTree3D` |
| 7 | White squiggly scribbles on every wooden desk and floor (05 court bench, 01 desks) | `paintWood` drew 26 wavy strokes in pure white | grain in light/dark shades of the plank's own colour, cathedral arches, ringed knots, butt joints |
| 8 | All-orange interiors with heavy dark corners (05 courtroom / law office, 04 workshop) | interior rig: sun 0.28, sky 0.24, warm lamp 70, cool fill 24; workshop vignette 0.40 | interior rig sun 0.42 / sky 0.40 / lamp 38 / cool window light 40; workshop vignette 0.26 |
| 9 | Milky, washed highlights; cream walls and paper at 0.9+ (01, 05) | lifted grade + creams pushed to white by `lookColor` | new grade curves (real blacks, highlight roll-off, +sat in mids); creams capped below paper white |
| 10 | Rooms are three-sided stage boxes seen from the front (01 corridor, 05 courtroom) | sets built only where the camera looked | template office is fully enclosed: 4 walls, ceiling with panel grid, a real window opening, skirting; angles show corners and ceiling |
| 11 | Night video (04) is a murky purple mass, everything lit the same | one dim blue rig, no practical light separation | keep night for climaxes only; light each subject with a warm practical (`PracticalLamp`) against the blue; audit `VIGNETTE` / brightness flags |
| 12 | Blank white stills on Windows (only seen while testing) | the GPU lost the WebGL context between headless browsers | `tools/stills.mjs` detects it from the browser log and re-renders the frame |

## 3. The before/after proof
The `05_bank_repo` world was re-shot with the v3 camera and look in a test copy: same set, same cast, same words.
Gates: v2 takes FAIL (`CINE_FLAT` 29/29, `CINE_LENS` fov 46, `CINE_VARIETY` one height band); v3 takes PASS hard = 0.
On the stills, the bank opens on a low wide looking up at the facade. Faces fill the frame without the AO ring. The judge
is seen over the bench with a dutch tilt. The corridors show perspective instead of a backdrop.
Images: `img/v3_05_bank_before_top_after_bottom.jpg` (same frames, v2 top / v3 bottom), `img/v3_template_showcase_2fps.jpg`
(the template showcase), `img/ref_railroads_1fps.jpg` and `img/ref_japan_1fps.jpg` (the references, 1 frame per second).

Showcase MP4 audit (Preview 540 render, 2 fps): brightness 0.49, shadow 24 %, hue dominance 0.73 (all in target), no static
runs. p95 0.87 (white heads in big close-ups, the paper map; the map is now parchment) and sat 0.55 (canyon) are still slightly
high. Use them as the first things to check in a new video.

## 4. How to audit a new video (do it every version)
```
npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/check/gates.ts       # hard = 0, including CINE_*
node src/engine/tools/stills.mjs <id> <12-16 frames over the whole video> out/stills_<id>_vN full Video
node src/engine/tools/frame_audit.mjs out/stills_<id>_vN                         # flags per still
node src/engine/tools/frame_audit.mjs out/<id>_vN_full.mp4                       # after the render: shares vs references
```
Then look at every still with the composition checklist in `09_CINEMATOGRAPHY.md` §5. The numbers find problems. Only your
eyes confirm a fix.
