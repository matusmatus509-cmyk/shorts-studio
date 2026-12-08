# 02 · Nano Banana 2.1 (Google Flow) Prompt Guide for 100% True 3D Worlds

In `/shorts-studio`, **100% of the world is real 3D geometry** (never flat 2D cardboard cutouts for buildings or props!). Nano Banana 2.1 elevates our 3D world in **3 high-impact roles** (10–16 images per video):

---

## 1. Master Style Anchor (Lock Across EVERY Prompt in One Video!)
Generate **Role 1 (Concept Style References)** FIRST, then attach them as a **Style Reference inside Google Flow** for Roles 2–3 so every texture, poster, sign, and window panorama shares the exact same brushwork and natural color harmony (`sat ~0.40`):

> `stylized 2D hand-painted cartoon illustration for a modern animated YouTube short, clean crisp dark ink outlines (#241726), soft matte gouache cel-shading, refined natural color palette (never oversaturated neon), studio animation art direction, no photorealism, no 3D glossy plastic, no characters, no watermark`

---

## 2. The 3 Asset Roles (10–16 Images Per Video)

### ROLE 1 · Master 3D Concept Keyframes / Visual Style References (2–3 images, `9:16`)
*Purpose: Defines the exact lighting, color palette, mood, and architectural detail target for our 3D world and `look.ts` grade. We compare our rendered 3D stills side-by-side against these in our `/style-short` polish loop!*
- **`ref_look_main.jpg`** (`9:16`): Primary location in main lighting mood (empty of characters, rich 3D architectural depth & props).
- **`ref_look_climax.jpg`** (`9:16`): Climax/twist location in dramatic dusk/night/storm/lamp lighting.

```
[3D SCENE DESCRIPTION: e.g. A richly detailed Japanese corporate office transitioning through an open doorway into a small institutional mint-green cinderblock storage room with a warm golden sunbeam across the wall, metal desk, wall clock, cardboard boxes, blue carpet]. Empty scene, no people, no characters. Stylized 2D hand-painted cartoon illustration, clean crisp dark ink outlines (#241726), soft matte gouache cel-shading, refined natural color palette (not oversaturated), 9:16 vertical composition, no text, no watermark.
```

**Engine v3: compose the concept frames like the camera will shoot.** Add the angle to every Role 1 prompt, for example:
`low camera 30 cm above the floor, wide-angle 24 mm lens, strong perspective, detailed foreground objects close to the lens,
deep background to the horizon` or `high corner view looking down into the room, ceiling and three walls visible`.
Ask for one warm and one cool colour family in the same frame (for example warm lamp light against a blue-green room).
Do not ask for a straight frontal stage view: our stills are compared with these images, so a flat concept gives a flat video.

---

### ROLE 2 · Seamless 3D Surface Textures (`1:1` Orthographic, 4–6 images)
*Purpose: Mapped directly onto real 3D walls, floors, rugs, furniture, and custom architectural facades (alongside our built-in `paint.ts` `<PaintedBox>` stone/brick/plaster/wood/tiles/cobbles/slabs/grass)!*
- **GOLDEN RULE**: Strictly straight-on orthographic flat view, **even ambient lighting with ZERO cast shadows**, seamless tileable edges, zero perspective tilt!
- **`tex_wall_<room>.jpg`** (`1:1`):
  ```
  Flat straight-on orthographic seamless tileable wall texture of [MATERIAL: e.g., warm walnut vertical wood paneling with subtle inked wood grain / institutional muted seafoam-green painted cinderblock bricks / pale cream vintage vertical-striped wallpaper / blue horizontal suburban clapboard house siding]. Even flat lighting, ZERO cast shadows, zero perspective, edge-to-edge repeating pattern. Stylized 2D cartoon illustration, clean subtle dark ink linework (#241726), matte gouache finish, natural balanced saturation, no text.
  ```
- **`tex_floor_<room>.jpg`** (`1:1`):
  ```
  Flat top-down orthographic seamless tileable floor texture of [MATERIAL: e.g., retro teal-and-cream checkerboard kitchen tiles / warm woven living-room carpet with subtle geometric border / polished oak floorboards with inked seams / modern corporate royal-blue office carpet tiles]. Even flat lighting, ZERO cast shadows, zero perspective, repeating tileable pattern. Stylized 2D cartoon illustration, matte gouache finish, no furniture, no characters.
  ```

---

### ROLE 3 · In-World Storytelling Art, UI Screens, Signage & Window Panoramas (4–7 images)
*Purpose: Mapped onto real 3D picture frames, 3D signboards, 3D phone/monitor screens, 3D doors, and deep planes behind real 3D recessed windows!*
- **Distant Window Panorama (`view_<place>.jpg`, `16:9`)**: Placed 2–5 m *outside* a real 3D recessed window frame with mullions & curtains so panning creates real 3D parallax!
  ```
  Wide 16:9 stylized 2D cartoon illustration of [EXTERIOR VISTA: e.g., Tokyo city skyline at purple-orange twilight with glowing warm office skyscraper windows / quiet American suburban street across the road at golden sunset with pastel houses and leafy trees]. Clean crisp dark ink outlines (#241726), cel-shaded painterly style, slightly softer atmospheric depth, no window frame, no characters, no text.
  ```
- **Framed Painting / Poster / Calligraphy (`art_<name>.jpg`, `3:4` or `1:1`)**:
  ```
  Flat straight-on 2D cartoon illustration for a framed wall poster showing [SUBJECT: e.g., bold Japanese kanji calligraphy "誠" in black ink on warm aged parchment with thin gold border / charming cartoon portrait of an orange tabby cat / vintage travel poster]. Clean dark ink outlines (#241726), bold readable shapes, flat matte gouache colors, zero perspective tilt, no room around it.
  ```
- **In-World Sign / UI Screen / Diagram (`decal_<name>.jpg`, `1:1` or `9:16`)**:
  ```
  Flat straight-on 2D cartoon graphic of [PROP FACE: e.g., a smartphone screen showing "Inbox (0) - No new mail" with a cobwebbed blue mailbox icon / an office electrical breaker panel label sheet with switches marked HOPE, A/C, LUNCH, WI-FI, WORK, FRIENDS / a bold red-and-yellow "FIRE EMPLOYEE" button faceplate]. Crisp bold dark ink outlines (#241726), clean legible typography, straight-on flat view, zero perspective, no shadows.
  ```

---

## 3. Handoff & Inspection Rules
1. Always deliver the prompt pack numbered by Role with exact filenames, aspect ratios, and target folder (`public/assets/<video_slug>/`).
2. Remind the user to generate **Role 1 (Concept Refs)** first and attach them as a Style Reference in Google Flow for Roles 2–3.
3. Always call `preloadAiTextures([...])` at module top-level in `set.tsx`, and inspect every user-generated image with `read_file` before coding `set.tsx`!
