# 05 · Story Formula & Hyper-Dynamic 3D Camera Grammar

Measured from top viral shorts (*The Instinct That Makes You Crash*, *The Job Nobody Wants in Japan*, *The Burglar Who Only Moved Furniture*): a great short pairs a **relentless 45–65 s escalating story** with **non-stop, word-locked 3D camera choreography** and **90%+ frame activity**.

---

## 1. The 45–65 Second Escalation & Twist Formula

| Beat | Timing | Narrative Job | Visual & Kinetic Execution |
|---|---|---|---|
| **1. Cold Visual + Verbal Hook** | 0–3.5 s | Stop the scroll in **0.5 s** visually + hook curiosity verbally (**NO** year, **NO** "Once upon a time"). | **Mandatory Visual Thumb-Stopper** (see §1B below): Frame `0` opens mid-action on an absurd hero prop or physical gag + fast camera push/whip + impact within 2.5 s! |
| **2. Scale Reveal** | 4–11 s | Show WHY the situation is bizarre + first proof. | **Sky-high vertical drone climb** (`el: 60°`, `EWS`) showing miles of empty space, then **dive onto a hero prop** (e.g. `"DAYS SINCE LAST CRASH: 7 → 0"`). |
| **3. The "Fix" Backfires** | 11–21 s | People try an obvious solution — and make it 2× worse! | Build a giant hero prop (flashing neon marquee arrow!), shift light to **dusk**, add comedic opportunist (tow-truck guy in a lawn chair raining cash!). |
| **4. Authority Steps In** | 21–35 s | An expert/boss/sheriff tries to beat it — and fails hilariously. | Tracking shot alongside vehicle (`15 mph` radar gag!), tight windshield CU, furious over-the-top reaction (storm clouds, glowing red eyes, skyward tree-chop POV!). |
| **5. False Victory → Twist** | 35–43 s | Problem seems gone — then happens AGAIN anyway! | Bright sunny return → slams straight into the tiny **stump**! |
| **6. Visual Explainer Payoff** | 43–60 s | "So how does this keep happening? You see…" — reveal the hidden psychology/law/scam. | Dramatic mood shift (`EyeTunnelOverlay` blink into stormy `'night'` first-person driver POV: rain, wipers, glowing sign reflected in pupils, hands turning the wheel!). |

### 1B. The 0–2.5s Visual Hook Law ("Thumb-Stopper" — Mandatory!)
Viewers decide whether to scroll in **0.5–1.2 seconds**, BEFORE processing the voiceover. Even if the video is muted, the first 2.5 seconds MUST visually hook them:
1. **Frame `0` = Instant Visual Curiosity**: Never start on an empty street, a calm office, or two people standing and talking. Frame `0` must show an **absurd hero prop, high-contrast danger, or bizarre action already in progress** (e.g., an ECU of a giant glowing red `"FIRE EMPLOYEE"` button with a hand poised above it; a masked burglar climbing in a window at night; a sapling exploding into a giant tree).
2. **2-Beat Visual Payoff Inside 2.5 Seconds**:
   - **0.0–1.0 s**: Setup visual curiosity + immediate camera motion (push-in / crane-up).
   - **1.0–2.5 s**: Immediate physical punch / escalation (guy launched out of chair; ruler slid under couch leg measuring `1 INCH`; SUV slamming straight into the tree in a cloud of dust!).
3. **Readable Silhouette + Bold In-World Label**: Whenever possible, put a 1–3 word bold physical label on the Frame-0 hero prop (`FIRE EMPLOYEE`, `DO NOT TOUCH`, `$0.01`, `ILLEGAL`) — in-world text in Frame `0` spikes retention!

---

## 2. Word-Locked Camera Choreography (`takes.ts`)

### A. Zoom Directly Onto Spoken Objects (`PROPS` + `T(shot, 'word')`)
Whenever the narrator names a key object, sign, number, or body part, **the camera MUST physically push/whip onto it ON that exact word**:
1. Register every hero prop in `PROPS` in `takes.ts`:
   ```ts
   export const PROPS: Props = {
     crashsign: [[-2.1, 1.35, 0.4], [0.45, 0.65, 0.1]],
     marquee:   [[-1.6, 2.4, 0.0],  [1.1, 1.4, 0.3]],
     radar:     [[2.4, 1.6, 8.0],   [0.4, 0.55, 0.1]],
     stump:     [[-1.2, 0.3, 0.0],  [0.5, 0.35, 0.5]],
   };
   ```
2. Drive keys with `T(shotName, 'spokenWord')` so the move lands **on the exact syllable**:
   - *"hits it **every** week"* → `K(T('week', 'every'), 'crashsign:0', 'CU', 8, 4, 36, { move: 'whip', dur: 0.45, push: 1.12 })` as the counter flips `7 → 0`!
   - *"hands slowly turn the **wheel**"* → tight CU push onto steering wheel hands turning toward the glowing sign!

### A2. Engine v3 camera law (read `09_CINEMATOGRAPHY.md` first)
- Build keys from `engine/camera/presets.ts` (`lowHeroWide`, `groundInsert`, `topDown`, `dutchPush`, `vanishingTrack`,
  `overShoulder`, `craneReveal`, `foregroundWipe`, `skywardLowAngle`, `wordWhipZoom`). Wide lens (fov 56-72) by default.
- Change the height band from key to key, not inside a move: one-way vertical travel per take (`CINE_YOYO` fails up-down-up).
- The gates fail a theatre-stage video: `CINE_FLAT` (> 45 % flat eye-level long-lens keys), `CINE_LENS` (median fov < 50),
  `CINE_VARIETY` (no ground key / high key / prop insert / fewer than 3 height bands), `CINE_FOG` (subject lost in fog).

### B. Full 3D Verticality — Go UP and DOWN! (`el` & `crane`)
Never lock the camera at eye level (`el: 5°`) for the whole video! Use all vertical levels:
1. **Sky-High Drone Climb & Dive (`el: 50° .. 72°`, `size: 'EWS'`)**: Rocket 20–35 m into the air to show a straight highway, skyscraper facade, or neighborhood, then dive smoothly back down (`move: 'dolly'` or `'pullpush'`) to `MS`!
2. **Skyward / Under-Canopy Shot (`el: -35° .. -60°`)**: Drop near the ground looking **straight UP** into towering branches, falling timber, a boss looming over a desk, or a ring of storm clouds with god-rays!
3. **Floor-Level Micro Shot (`y ≈ 0.08..0.20 m`, `el: -5° .. 8°`)**: Couch legs scraping tape marks, rolling spare tire, cracking asphalt under boots, light under a bedroom door.
4. **Top-Down Overhead (`el: 80° .. 88°`)**: Looking straight down at a bed, two coworkers kicking their feet up, or a car roof spinning out.
5. **First-Person POV & Vehicle Interior**: Place camera inside the cab looking past a turning 3D steering wheel + moving wipers out through the windshield, then reverse-angle CU through the glass onto the driver's eyes!

### C. Pacing, Epic Flights & Visualized Physics (Measured from *Railroads 1080p* + *Japan*)
- **Camera drifting `94–97%` of frames**, active moving `~72%`, fast flights/whips `16–30%` — NEVER a dead static shot!
- **Foreground-Wipe Hidden Cuts**: Let a fast-moving 3D foreground object (a passing train, car, door, or swinging banner) sweep right across the lens to transition seamlessly into a huge new location!
- **High-Speed 3D Drone Flights**: Fly at speed down a track/road/corridor straight into a grand 3D building interior (e.g., arched glass-and-brick train station) landing directly on the hero character!
- **Make Invisible Physics / Concepts VISUALLY OBVIOUS in 3D**:
  - Use **emissive heat/stress color gradients** on 3D objects (e.g., steel rails glowing purple → pink → orange → white-hot yellow as summer heat rises!).
  - Use **tactile scale comparisons** right on screen (a 3D coin fitting in a gap in May → a thin sheet of paper in July, measured by a 3D caliper beside a rising thermometer & tearing calendar!).
  - Use **over-the-top cartoon reactions** (angry boss's face literally turning purple with white steam puffs shooting out of his ears!) and **catastrophic 3D physics** (rails buckling sideways into an S-curve + volumetric explosion!).
- **90%+ World Motion**: Even if a character pauses for 0.5 s, keep 3D grass swaying (`GrassField`), clouds drifting (`SkyDome`), marquee bulbs chasing (`MarqueeBulbs`), rain falling (`RainField`), smoke/dust rising (`ParticleBurst`), or background extras/vehicles moving!

---

## 3. Exact Caption Specification (Implemented in `Video.tsx` & `timeline.py`)
Every video uses this exact signature caption style:
- **Font & Case**: `"Archivo Black", "Segoe UI Black", sans-serif`, strictly **lowercase**, stripping quotes, commas, and trailing periods.
- **Size & Auto-Shrink**: `56px` at `1080px` width (`k = width / 1080`). If `txt.length > 16`, automatically shrink: `56 * k * Math.min(1, 16 / txt.length)`.
- **Strictly 1 Line (`whiteSpace: 'nowrap'`)**: Never wraps to 2 lines. Show **1 word**, OR **max 2 short words together** ONLY if combined length `<= 11` chars, no punctuation between them, and pause `<= 0.16 s`.
- **Color, Stroke & Floating Shadow**:
  - Color `#FFFFFF`, `letterSpacing: 0.3 * k`, `lineHeight: 1.05`
  - Stroke: `WebkitTextStroke: ${8.5 * k}px #000000` with `paintOrder: 'stroke fill'`
  - Layered 3D/floating shadow: `textShadow: 0 ${3 * k}px 0 rgba(0,0,0,0.58)` + `filter: drop-shadow(0 ${6 * k}px ${12 * k}px rgba(0,0,0,0.68))`
- **Position**: Centered horizontally at `top: height * 0.705` (`translateY(-50%)`), side padding `44 * k` px.
- **Animation & Timing**: Snappy `55 ms` pop-in (`scale` `0.94 → 1.0` via cubic ease-out `1 - (1 - u)^3`). Lands on exact word start and disappears `0.32 s` after word end (or immediately when the next caption starts).


## Script beat positions from 19 Rick's Clips scripts (see `12` §5)
Looks stupid 0 %, mocked 19 %, story turns 50 %, "You see," explanation 71 %, payoff 92 % ("the stupid thing was genius"). About 220 words, about 3.7 words/s, no call to action: it stops on the punchline. Map each beat of `SCRIPT.md` to these percentages.
