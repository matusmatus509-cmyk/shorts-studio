# 06 · Museum-Grade Lighting & High-Detail 3D Graphics

This guide combines the measured lighting laws from `animated-shorts-kit` (`Lite` / `Full` tiers) with the richer 3D graphics, emissive light sources, weather, and constant motion of top reference shorts like *The Instinct That Makes You Crash*.

---

## 1. Golden Lighting Laws (Never Flat, Never Milky, Never Purple Faces)

1. **Always Use `lookToon(...)` on 3D World Geometry**:
   - Never use raw unpatched `meshBasicMaterial` or flat `meshLambertMaterial` on walls, roads, trees, or furniture.
   - `lookToon({ color, map }, gloss)` connects every surface to our 5-step soft toon ramp (`LOOK_RAMP`), world-space cookie sun patches, macro painted unevenness, and vertical ground-contact darkening (`LOOK_PREM`).
2. **Whole-Frame Cast Shadows (Target 18–32 % shadow area, measured by `frame_audit.mjs`)**:
   - Flat 100%-sunlit frames look cheap. Let trees, buildings, doorframes, window mullions, and off-screen structures cast real shadows across the foreground/floor (`castShadow` + `receiveShadow`, `LOOK_PREM.shadow.extent = 26`, `mapSize = 4096`).
   - **Warm Key + Cool Fill**: Warm sun/lamp key + cool plum/lavender-blue sky fill so cast shadows read rich cool violet-blue, never muddy grey or crushed black!
3. **Zero Milky Bloom Haze (Only Real Lights Glow!)**:
   - `LOOK_BLOOM` has a high threshold (`0.92`, intensity `0.33`). Ordinary walls, sidewalks, grass, and white shirts **MUST NOT glow**; brick stays red, wood stays orange, sign text stays razor-sharp.
   - To make real lights glow (marquee bulbs, car headlights, brake lights, sparks, neon signs, angry red eyes), give ONLY those meshes `emissive` + `emissiveIntensity={2.5..4.0}`!
4. **Paper-White Ball Faces (`Full` Tier Recommended)**:
   - Render final videos in **`Full` tier** (`REMOTION_LOOK=full`):
     - Every face is a 3D-shaded ball whose soft warm-grey rim & chin falloff follows the real sun/lamp direction every frame (`chars_full/faceLight.ts`), including analytic hat-brim shadows and left-facing mirrored characters.
     - **Protect faces from AO**: Screen-space `AOPass` skips paper-white faces so characters standing in crowds or near walls NEVER get ugly dark-purple half-faces.
   - **Interactive Colored Light on Faces**: When a character stares closely at a glowing object at dusk/night (e.g., a neon orange marquee sign, a phone screen, a fire, a police siren), place a localized warm/colored `pointLight` between the object and the character AND reflect the icon/glow in their eyes!
5. **Story-Driven Time-of-Day Arc (`TOD` in `look.ts`)**:
   - Use our 6 built-in `Tod` presets (`'day' | 'golden' | 'dusk' | 'night' | 'indoor' | 'workshop'`) to evolve the mood across the 60 seconds:
     - *Setup*: crisp `'day'` or `'indoor'`
     - *Escalation*: `'dusk'` or `'golden'` (long dramatic shadows, glowing marquee bulbs / warm windows)
     - *Climax / Explainer Twist*: `'night'` (deep stormy blue, headlights, glossy wet asphalt `roughness={0.18}`, rain streaks, glowing signs!).

---

## 2. Complex, Detailed 3D Graphics (No Empty Boxes!)

Every environment must feel rich, tactile, and handcrafted — **something moves in >90% of frames**:

1. **Foreground Depth & Living Nature (`WorldFXKit.tsx`)**:
   - Outdoor scenes MUST NOT be a bare green/grey plane. Add `SkyDome` (gradient sky + drifting 3D cel-shaded clouds), `GrassField` (hundreds of instanced 3D grass blades swaying in the breeze), fence posts, gravel shoulders, painted road lines, and `SculptedTree` multi-cluster foliage casting dappled shadows.
2. **Hero Object = 5× More Detail Than Anything Else**:
   - Whatever the story is about (the giant tree + marquee arrow, the `"FIRE EMPLOYEE"` button + breaker box, the couch + tape measure, a bank vault, a submarine hatch), build it out of **10–30 crisp sub-parts**: bevels, bolts, straps, ladders, glowing bulbs (`MarqueeBulbs`), mechanical moving parts (flip-counters, gauges, switches, swinging doors), and Nano Banana 2.1 custom decals/signs.
3. **Kinetic Action, Damage & Comedy FX**:
   - Show physical consequences! Cars tilt/crumple/bounce on impact, spare tires roll past, asphalt cracks under a furious stomp, lawn chairs collapse, stacks of cash rain down (`ParticleBurst` with `'dust' | 'sparks' | 'chips' | 'cash'`), storm clouds roll in (`RainField`), smoke plumes rise on the horizon.
4. **Engine v3 look changes (`10_FRAME_AUDIT.md`)**:
   - **Grade** (`look.ts LOOK_GRADE`): real blacks (0.1 -> 0.085), highlight roll-off (0.9 -> 0.91, 1 -> 0.975), +20 % mid
     saturation, vignette 0.2-0.26. The v2 curve lifted shadows and pushed highlights: p5 0.22 / p95 0.90 = milky veil.
   - **Creams never reach paper white** (`lookColor`): walls and paper stay below the highlight zone, so faces stay the brightest
     thing in frame.
   - **Interiors** (`LOOK_PREM.interior`): sun 0.42, sky 0.40, lamp 38, cool window light 40. The cool window light against
     the warm lamp is what makes a room read (Japan's "miserable" beat). Never light a room only orange.
   - **AO** (`premium.ts`): radius capped at 40 px plus a thickness test. A character in front of a wall no longer leaves a
     dark ring on it. Contact shadows in corners and under feet stay.
   - **Practical glow cards** fade out when the camera comes within ~2.5 m (no white veil on close and overhead shots).
   - **Night**: use it for the climax only. Give the subject a warm practical light and keep the blacks blue, not purple mush.
5. **Measure → Compare → Fix (Objective Look QC)**:
   - Render stills with `node src/engine/tools/stills.mjs <id> <frames> <outDir> full Video` and measure them with
     `node src/engine/tools/frame_audit.mjs <outDir>` (targets in `SKILL.md`). Then check sign readability and outline
     crispness by eye against the reference videos before rendering the full short.
