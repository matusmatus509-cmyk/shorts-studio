# 09 Cinematography: how the references are shot (frame by frame) and how we shoot

Read before writing `takes.ts`. The gates (`check_cinema.ts`) enforce the hard parts.

## 1. What the two references do (1 frame per second, every frame looked at)

**Why Perfect Railroads Don't Work (65 s, 1080p).**
- Lens: wide almost everywhere. Rails, sleepers and canyon walls converge hard toward a vanishing point. Nothing looks flat.
- Height: the camera lives near the ground. It sits at ballast height for the coin in the gap, the measuring tape and the bolts. It sits at knee height for the workers. It flies high over the bridge and canyon, and looks straight down the track.
- Inserts: about one shot in four is a macro of a prop at 10-30 cm (rail gap, coin, paper, calendar, thermometer). The prop fills the frame. A wide lens gives it depth.
- Depth layers: almost every frame has a foreground (rail, ballast, a boulder, a head cut by the frame edge), a subject, and a deep background (canyon, mesas, sky).
- Characters: big in the frame (MCU/CU), often cropped by the frame edge, often seen from below. Two characters overlap in depth (one near, one far), never side by side on a line.
- Dutch tilt on shock beats ("a finger", "wrecking"): the horizon tilts 8-15 deg.
- Light: hard sun with real cast shadows on the ground. Deep blue sky against an orange/red world, so warm and cool sit side by side in one frame.
- Variety: no two consecutive shots share the same height + angle + size.

**The Job Nobody Wants in Japan (60 s).**
- Interiors are fully built rooms: you see the ceiling grid, the floor tiles and three walls. Walls are coloured (green tile, blue floor, white ceiling). No beige box.
- Camera angles: high corner looking down into the room, top-down on desks/trays/phones, low angle up at the boss, through a doorway, through a window, behind a desk edge.
- Foreground frames: door frames, a desk edge, a monitor, a head in the near corner.
- Mood by colour light: a warm lamp pool inside a blue room ("miserable" beat). The colour change tells the story.
- Inserts on objects that carry the joke (FIRE button, Inbox (0) phone, calendar NOV 25, empty desk with holes).
- Every 0.5-1 s the picture changes meaningfully: push, whip, new angle or a reveal.

## 2. What our v1-v7 videos did instead (the "theatre stage")
- 29 of 29 keys in `05_bank_repo` sit at eye height (el 2-3 deg) with fov 46-50, and the gates now fail that (`CINE_FLAT`, `CINE_LENS`).
  On 9:16, fov 46 is about 27 deg horizontal, a long lens. It flattens every room into a backdrop.
- The subject stands in the middle. The lower 30-50 % of the frame is empty floor (tiles, parquet, road, lawn).
- `push` 1.02: the camera barely moves, so frames 1 s apart look identical (see the contact sheets: pairs of the same image).
- Rooms are seen from the front like a stage: back wall plus floor, no ceiling, no corner, no foreground.
- A user complaint about the camera going up and down (yo-yo) was "fixed" by banning all height changes. The real fix is to
  pick a different height band per KEY, with one-way vertical moves only. `CINE_YOYO` now catches the yo-yo itself.

## 3. Our rules (enforced or checked)
| Rule | Value | Enforced by |
|---|---|---|
| Lens for people and inserts | vertical fov **56-72** | `CINE_LENS` (median fov >= 50) |
| Long lens (fov < 44) | only for a sign read or a compressed background | review |
| Flat eye-level long-lens keys | at most **45 %** of keys | `CINE_FLAT` |
| Height bands per video | at least 3 of: ground (el <= -10), chest, high (25-55), overhead (> 55) | `CINE_VARIETY` |
| Ground-band key, high key, prop insert | at least one of each | `CINE_VARIETY` |
| Vertical motion | one direction per take, no up-down-up | `CINE_YOYO` |
| Subject distance | under 70 % of the fog distance (else the frame turns into fog) | `CINE_FOG` |
| Consecutive keys | differ in size, or az by 14 deg or more, or el by 8 deg or more | `CINE_REPEAT` (warning) |
| Camera life | push >= 1.06 or a real move/arc on every key | `CINE_DEAD` (warning) |
| Foreground layer | something near the lens in more than half the shots (prop, rail, plant, door frame, a head) | stills review |
| Empty floor | the lower third never shows only bare floor/road | `frame_audit.mjs` EMPTY_FG + review |

## 4. The shot palette (`engine/camera/presets.ts`)
| Preset | Use it for | el / fov |
|---|---|---|
| `lowHeroWide` | introducing a person, bosses, confidence, scale | -14 / 62 |
| `groundInsert` | the absurd detail on the floor/rail/table (the joke object) | +16 / 62, CU |
| `topDown` | desks, maps, phones, trays, a crowd from above | 74 / 54 |
| `dutchPush` | shock, scheming, "something is wrong" | -8 / 58, roll 6 -> 11 |
| `vanishingTrack` | rails, corridors, roads, rows of desks: one-point perspective | 5 / 66 |
| `overShoulder` | dialogue with a soft foreground head | 2 / 54, sx 0.2 |
| `craneReveal` | from a person to the whole place in one rising move (WS, never EWS: `CINE_FOG`) | -2 -> 34 |
| `foregroundWipe` | a pillar/door/plant crosses the lens = hidden cut | 0 / 58 |
| `skywardLowAngle` | towers, giants, trees, "the bank" | -30 / 64 |
| `wordWhipZoom` | snap onto the spoken object | 6 / 52 |
| `dialogueOrbit`, `droneClimbAndDive`, `hookDoublePunch` | multi-key takes | wide lens, mixed bands |

A take combines 2-3 of these. A video uses at least 6 different ones. Keys still land on the spoken word (`T(shot, 'word')`).

## 5. Composition checklist for every key (look at the still, not the numbers)
1. Is the subject at least 1/3 of the frame height (MS or closer), or is there a reason for a wide?
2. Is there a foreground layer? If not, move the camera behind a prop, lower it to the ground, or add set dressing.
3. Does the background have depth (a corridor, a street, a canyon, a window view), or is it a flat wall straight on?
   Turn the camera 30-60 deg so the room shows a corner and the ceiling.
4. Is the lower third alive (props, rails, a desk edge, grass), or empty floor? Lower the camera or tilt it up.
5. Does this key differ from the previous one in height band, size or angle?

## 6. Rick's Clips cut rhythm (see `12` §1)
Measured over 28 videos: average shot 1.6 s, 49 % of transitions are whip pans, 41 % are 8-frame dissolves, 10 % hard cuts,
48 % of shots have a slow push-in, 68 % show a character and 72 % of those stand dead centre, mostly at eye level. Eye level with
a wide lens (fov 56-72) is allowed in bulk. `CINE_FLAT` only counts eye-level keys with a long lens.
