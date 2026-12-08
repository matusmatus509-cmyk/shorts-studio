# 07 · Zero-Glitch Hard Gates & Multi-Agent Production Team

**ABSOLUTE RULE: Zero visual glitches.** No character walking through walls/furniture/cars, no floating or sunken feet, no heads sliced off by the frame edge, no faces hidden behind captions or foreground props, no camera clipping inside walls or under the floor, and no broken textures.

---

## 1. Mandatory Code Gates (Run Before Every Render!)

Never trust "eyeballing a single frame." Every video MUST populate `solids.ts` and pass `npm run gates` (`check_logic.ts` + `check_framing.ts`) across **all frames (`0 .. TOTAL`)**:

### A. Populate `solids.ts` Accurately!
Whenever you place walls, desks, couches, trees, counters, or buildings in `set.tsx`, register their 3D bounding boxes `[x0, x1, y0, y1, z0, z1, 'name']` in `solids.ts`:
- **`LOGIC_SOLIDS`**: Prevents characters from standing inside or walking through walls, furniture, trees, or vehicles (`PS`, `PP`, `PCAR`, `CC`). *(Exception: leave doorway openings clear so characters & cameras can walk through open doors!)*
- **`SOLIDS`**: Prevents the camera from ever clipping inside walls/pillars (`CAMIN`) or framing a character whose face is occluded behind a wall/prop (`OCCL`).

### B. Hard Gate Checklist (`0 Errors Required`)
| Code | Glitch Caught | How to Fix |
|---|---|---|
| `CAMIN` | Camera underground (`y < 0.05`) or inside a wall/car/prop | Adjust `az`/`el` or `sx`/`sy` in `takes.ts`, or open cutaway wall |
| `PP` / `PCAR` / `PS` | Person overlapping another person, car, wall, or prop | Adjust coordinates/paths in `stage.ts` (set `inCar: true` if seated inside vehicle, `sit: true` if seated on chair/couch) |
| `CROP` / `HEADROOM` | Subject's head/face cut off by screen edge (unless intentional `ecu: true`) | Widen `size` (`CU` → `MCU`) or adjust `sy` / `fov` |
| `CAPT` | Subject's eyes/mouth covered by the caption band in `CU`/`MCU` | Shift `sy` slightly upward (e.g. `sy: 0.12`) so face sits cleanly above captions |
| `OCCL` / `FGBLOCK` | Subject's face blocked by a wall, vehicle, or foreground person | Arc camera `az` by `15–30°` or move the foreground blocker in `stage.ts` |
| `MISS` | Camera targets a character or prop missing on that frame | Keep cast/prop persistent across the entire continuous take! |
| `CINE_FLAT` | > 45 % of keys are flat eye-level long-lens framings (theatre stage) | Rebuild keys from the presets (`09_CINEMATOGRAPHY.md` §4) |
| `CINE_LENS` | median fov < 50 (long lens everywhere) | fov 56-72 for people and inserts |
| `CINE_VARIETY` | no ground key, no high key, no prop insert, or < 3 height bands | add `lowHeroWide` / `topDown` / `groundInsert` keys |
| `CINE_YOYO` | camera height goes up-down-up inside one take | one-way vertical move per take; change height on the next key or cut |
| `CINE_FOG` | subject further than 70 % of the fog distance (frame = fog sheet) | `WS` instead of `EWS`, smaller prop box, closer camera |
| `CINE_REPEAT` / `CINE_DEAD` / `CINE_STATIC` (warnings) | same framing twice, push <= 1.04 without a move, camera still 1.3 s | change size/angle, add push/arc |

The low-angle keys solve below the floor sometimes; the camera is clamped 16 cm above y = 0. Furniture between a low camera and a
face triggers `OCCL`. Raise `el` to +8..+12 (look over the bench/counter) or swing `az` by 20-30 deg.

### C. Deterministic Frame Math & React Rules of Hooks (Zero Remotion Flicker or Crashes!)
- **NEVER** use `Math.random()`, `Date.now()`, or stateful `useFrame` accumulation inside Remotion components!
- **NEVER** call React hooks (`useToonMat`, `useMemo`, `useAiTexture`) inside conditional JSX (`{zone === 'a' && ...}`) — always hoist ALL material/texture hooks unconditionally at the top of `SetBefore` (or inside a dedicated child component per zone), otherwise React throws error #300 when zones switch!
- **ALWAYS** compute every position, sway, blink, particle, bulb chase, and rain drop as a **pure deterministic function of `f` (frame)** + seeded hash (`hash(seed)`).
- **Disk Hygiene**: Render full MP4s directly to the workspace `out/` folder (e.g. `D:\kanal\out\`) — never duplicate large MP4s onto `C:\`!

---

## 2. Mandatory Pre-Render 10-Point Visual Defect Audit & Style-Short Polish Loop

Never stop at rough `v1`! Before rendering the full MP4, render **12–16 stills spread over every take**
(`node src/engine/tools/stills.mjs <id> <frames> out/stills_<id>_vN full Video`; it re-renders a frame automatically if the
GPU loses the WebGL context). Inspect EVERY image with `read_file` **side-by-side against your Tier-1 Concept Art** and run
`node src/engine/tools/frame_audit.mjs out/stills_<id>_vN` (Node + ffmpeg only, no Python). Targets are in `SKILL.md`; flags
are HOT, WASHED, MONOTONE, FLATLIGHT, GREY, EMPTY_FG and VIGNETTE. After the full render, run the same tool on the MP4: it must say
`AUDIT: PASS`. Fix the single biggest visual gap each round until ALL checks pass, the composition checklist in
`09_CINEMATOGRAPHY.md` §5 included:

1. **Zero Sky Seams**: No vertical lines, overlapping sky cylinders, or background zone walls slicing through the sky.
2. **Zero Transition Clipping**: No frames where the camera flies through a wall, hedge, tree, or bush between zones.
3. **Zero "Balloon / Toy-Block" Primitives**: No smooth marshmallow spheres for caves/rocks/gold/stink, no bare green cones for trees/hedges.
4. **Harmonized Natural Palette**: No radioactive neon-green grass (`#00e000`) or clashing oversaturated blocks — warm-key / cool-shadow harmony.
5. **Razor-Sharp Foregrounds & Textures**: No blurry mushy foregrounds (`nearScale <= 0.35`, `cInfScale <= 0.24`), no stretched low-repeat textures (`1 tile ≈ 2 m`).
6. **Zero Floating / Z-Fighting Props**: Every sign bracket, pole, table leg, and character foot sits cleanly grounded with zero stray bars sticking through signs.
7. **Clean Faces**: No solid spheres/particles blocking a character's eyes/mouth; paper-white faces stay crisp and free of purple AO blotches.
8. **Exact Signature Captions**: Strictly 1 line (`whiteSpace: 'nowrap'`), lowercase, zero quotes/commas/trailing periods, max 1 word or 2 short words (`<= 11` chars).
9. **Explosive 0–2.5s Visual Hook**: Frame `0` opens mid-action on an absurd visual shock/hero prop + immediate camera motion.
10. **Real Cast Shadows & Clean Bloom**: 18–32 % shadow area, p95 <= 0.82, zero milky bloom veil (only real emissive lights glow).
11. **No AO rings**: no dark smudge around heads, signs or doors on the wall behind them.
12. **Living foreground**: the lower third is never bare floor/road; something sits near the lens in most shots.
13. **Not a stage**: rooms show a corner, the ceiling or a window view; exteriors show depth (track, street, canyon) to a horizon.
14. **First frame of every shot**: the subject is there on the cut frame. A pose function that branches on `t >= SHOT_REAL[shot]`
    can return null for one frame because of rounding (`11_FEEDBACK_LESSONS.md` §6).
15. **An event in every shot**: each still shows something happening, not just a place, and no key holds longer than 1.5 s.
16. **Animal close-ups**: no dark smudge around or between the legs (AO radius), no scribble lines on white fur, crisp stripes.

---

## 3. Multi-Agent Studio Workflow (For Complex Videos)

For ambitious videos, split work cleanly across specialized subagents (each owning separate files so they never overwrite each other):
1. **Director Agent (`takes.ts` + Shot List)**: Plans every camera move word-by-word — push-ins on exact nouns/verbs, vertical crane climbs/dives, POV shots, doorway fly-throughs, and zero static holds.
2. **World & FX Agent (`set.tsx` + Hero Props)**: Builds rich multi-part 3D architecture, hero objects, `WorldFXKit` nature/weather/particles, and maps Nano Banana 2.1 textures.
3. **Cast & Acting Agent (`cast.ts` + `stage.ts` + `solids.ts`)**: Designs original silhouettes, expressive reactions, props-in-hand, vehicles, and collision-free paths + exact `solids.ts` boxes.
4. **Judge / QC Agent (Read-Only)**: Runs `npm run gates`, inspects the 0.5 s contact sheets against the reference rules, scores **0–2.5s Visual Hook / Characters / World / Light / Camera / Motion / Zero-Glitch (1–10)** (automatically failing any opening where the first 2.5 seconds look static or ordinary!), and lists concrete frame-level fixes before final render!
