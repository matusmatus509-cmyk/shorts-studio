# 03 · 100% True 3D World Builder (Every Object Real 3D, Zero Cardboard Cutouts!)

**ABSOLUTE RULE:** 100% of the environment — rooms, buildings, facades, doorways, furniture, vehicles, trees, and hero objects — MUST be **real, multi-part, beautifully detailed 3D geometry** so the camera can orbit 360°, glide through open doorways, look straight down from the ceiling, crane down skyscrapers, and cast real 3D shadows!

---

## 1. The 3-Layer True-3D Architecture

### Layer 1: Hand-Painted 3D Architectural Shells (`PaintedBox` + `RoomKit.tsx`)
- **NEVER** build a building wall, column, roof, chimney, floor, sidewalk, road, or lawn out of a flat untextured solid-color `boxGeometry`!
- Use **`<PaintedBox surface="stone|brick|plaster|wood|cobbles|tiles|grass|slabs|burlap" />`** (ported from `/style-short`'s `paint.ts`) for ALL 3D architectural surfaces:
  - 1024–2048px hand-painted inked joints, bump maps, weathering stains, and ground grime (`grime: 0.25–0.45`).
  - Automatic world-space metric **`boxUVs` / `planeUVs`** so stones, bricks, roof tiles, wood planks, and cobbles **NEVER stretch** regardless of mesh size!
  - `anisotropy = 16` so roads and floors stay razor-sharp even at grazing low-angle camera shots!
- **`DoorwayWall`**: Real 3D cutout doorway + frame + animated swinging `Door` for unbroken room-to-room camera travel!
- **Recessed 3D Windows**: Real 3D wall opening + deep sill + white/wood mullions + curtains + distant `16:9` Nano Banana 2.1 vista (`view_*.jpg`) 2–5 m outside the glass for genuine 3D parallax!

### Layer 2: Rich Multi-Part 3D Hero Objects & Furniture (10–30 Sub-Parts Each!)
Whatever the story is about (an office desk + glowing `"FIRE EMPLOYEE"` button + breaker panel, a living room couch + lamp + cat, a giant oak tree + chasing marquee arrow sign + sheriff SUV) MUST be sculpted in **true 3D out of 10–30 crisp sub-parts**:
- Bevels, trim moldings, drawers, handles, bolts, straps, chairs with legs/backs/cushions, recessed monitor bezels, glowing emissive bulbs (`MarqueeBulbs`), mechanical flip counters, swinging doors, and steering wheels.
- **Scale Rule**: Characters are ~1.15–1.35 m tall. Keep desks at `0.65–0.75 m`, couch seats at `0.40 m`, doorknobs at `0.78 m`, wall clocks/frames at `1.4–2.1 m`.

### Layer 3: Living 3D Nature, Weather & Micro-Storytelling (`WorldFXKit.tsx`)
- **Outdoor Living Depth**: ONE camera-locked 360° `<SkyDome cam={cam} tod={tod} f={f} />` (drifting 3D clouds) + `<GrassField>` (hundreds of swaying 3D grass blades in natural meadow green `#56853c`, NEVER neon!) + 3-tone 14-cluster `<SculptedTree>` + `<RainField>` / `<ParticleBurst>` (dust, sparks, wood chips, raining cash).
- **Environmental Storytelling Decals**: Yellow masking tape outlines on an empty desk, scuff trails on a rug, accumulating sticky notes (`"DON'T MOVE!"`, `"OUT OF ORDER"`), tearing calendar pages, funny breaker labels (`HOPE`, `WORK`, `FRIENDS`), angled `<LightShaft>` sunbeams, and glowing `<PracticalLamp>` pools!

---

## 2. Multi-Zone Isolation (ZERO Sky Seams & ZERO Camera Fly-Through Glitches!)
1. **Connected rooms (e.g., Office → Hallway → Storage Room)**: Place them physically adjacent in 3D space with a real `DoorwayWall` between them so the camera walks right through the open door.
2. **Separate locations / Zones**:
   - Derive `activeZone` from `shotAt(f).name` and render **ONLY the active zone** (`{zone === 'office' && <ZoneOffice />}`).
   - Mount **ONE single camera-locked `<SkyDome cam={cam} tod={tod} f={f} />`** for outdoor zones — NEVER mount multiple sky cylinders!
   - Always start a **new `Take` (clean hard cut)** when switching zones — NEVER whip-pan across empty space between zones!
   - **React Rules of Hooks**: Hoist ALL `useMemo` / `useToonMat` / `useAiTexture` hooks unconditionally at the top of `SetBefore` (or inside dedicated per-zone child components) so switching zones NEVER triggers React error #300!

---

## 3. Banned Amateur 3D Shortcuts
- **NO flat 2D cardboard cutouts** pretending to be 3D buildings, furniture, or hero objects.
- **NO smooth `sphereGeometry`** for rocks, caves, gold piles, or stink clouds (use `FacetedRock` / individual 3D coin stacks / soft translucent puff sprites beside shoulders).
- **NO bare `coneGeometry`** for trees or hedges (use 3-tone 14-cluster `SculptedTree` & sculpted limestone urn planters).
- **NO radioactive neon green grass** (`#00ff00`) or oversaturated plastic colors (keep measured saturation **`0.38–0.46`**!).
- **NO blurry foregrounds** (`LOOK_DOF.cInfScale = 0.24`, `nearScale = 0.35`).
