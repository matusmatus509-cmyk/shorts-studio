# 12 Rick's Clips reverse-engineered (numbers from a frame-by-frame study of 28 viral videos)

Source: the tutorial "I Reverse-Engineered Rick's Clips Frame by Frame (Claude Skill)". The author measured 28 videos
(1,584 character frames, every cut, 19 scripts, the sound) and turned the numbers into rules. Principle: **a style is a set
of numbers, not a vibe.** If the director does not know the numbers, it guesses, and a guess gives a generic stick figure.
Use this file with `09` (camera), `05` (story), `04` (characters) and `08` (sound). Where it differs from them, the table in
section 9 says which one wins.

## 1. Camera and cuts (measured)
| Metric | Rick's Clips | Rule for us |
|---|---:|---|
| Average shot length | **1.6 s** | A new key/shot about every 1.6 s. Video 03 v5: 31 keys in 48.9 s = 1.6 s. Keep it. |
| Camera standing still | almost never | Every key moves (push, drift, whip). `CINE_DEAD` already warns. |
| Transitions: whip pan | **49 %** | About half of all cuts are a fast, blurred whip (`move: 'whip'`, `wordWhipZoom`, `foregroundWipe`). |
| Transitions: short dissolve | **41 %**, about **8 frames** | Use an 8-frame cross-dissolve as the second most common join (about 0.27 s at 30 fps). |
| Transitions: hard cut | **10 %** | Keep hard cuts rare. They are for shock beats only. |
| Slow push-in | **48 % of shots** | Almost every static-ish shot gets a slow push (`push` 1.06-1.12). |
| A character is in the shot | **68 %** | The other 32 % are prop/insert/world shots. Do not make all shots about the hero. |
| Character position | **72 % dead centre** | A single character stands in the middle of the 9:16 frame. Do not push the hero to a third. |
| Camera height | mostly **eye level** | Eye level with a wide lens is the base. Vary height for effect only (`09` §3). |

## 2. Character placement (staging)
- One character per shot, centred, filling most of the frame width (MS/MCU), eyes in the upper-middle of the frame.
- Crowds sit as a row of heads on the lower edge of the frame (see the king shot: the king centred, a crowd of small heads
  cropped at the bottom). That gives a foreground layer and a scale cue.
- Two characters: one centred, the other half cropped at a frame edge. Never two equal figures side by side on a line.
- Keep the head clear of the caption band (captions sit at 70.5 % of the height). The face never lies behind the caption.
- The character is a flat paper cut-out standing inside a real 3D set. The set supplies depth (foreground, floor, a window
  view), the cut-out stays graphic. That matches our engine (2D cutout + true 3D world).

## 3. Face and body (what the numbers say)
- The head is a measured shape: the white face is **0.77 as tall as it is wide** (a slightly wide ball). Outline thickness
  and skull curve were measured over 376 heads. Our existing `shape` values in `cast.ts` (`w`, `h`, `sq`, `jaw`) already give a wide ball. Do not make a tall egg for a main character.
- Face parts come in a fixed order: **eyes, brows, mouth**. The expression is carried by the brows and the mouth, and the eyes
  stay simple (a dot or a ring with a pupil). Heavy-lidded, flat brows and a small flat mouth read as "unimpressed". Wide
  ring eyes with a big open grin read as "panic/joy". Change the expression on the word, not between words.
- Blink on a timer, always. A character that never blinks looks dead.
- **Clothes wrap around an invisible body**: when the character turns, buttons, trims and sashes slide with the turn. Beards wrap
  around the chin. Do not paint clothes flat on the front.
- A hero accessory gets a **light sweep** whenever it is on screen (a glint crossing the crown, a badge, a coin). It draws the eye.
- Motion uses a simple skeleton: hips, chest, head, elbows, hands, knees, feet. The director places the hands and feet where
  they must be (on a steering wheel, a door handle) and the limbs bend to follow (IK). Hands must hold a real object:
  **every prop a character touches is built as its own 3D object** (door, wheel, cup) so the hand has something to close on.
- One test character first: the author tested every system (world, light, skeleton, camera, sound) on one character
  (a police officer) before building the cast. Do the same for a new rig (see `11` §3 for animals).

## 4. World and light (same three rules as ours)
- Everything is built in code as real 3D (street, buildings, car, interior), never AI video.
- One sun lights everything. A character walking from a tree shadow into sun gets the shadow sliding across the clothes. The
  time of day can run through the shot (afternoon to sunset), clouds drift and cast shadows, headlights turn on at night.
  This confirms `06`: real cast shadows, one key light, practical lights at night.

## 5. Script shape (19 scripts, where each beat falls)
| Beat | Position in the script | Note |
|---|---:|---|
| Looks stupid | **0 %** | Someone does something that looks completely stupid. |
| Mocked | **19 %** | People mock them. |
| Story turns | **50 %** | The middle turn (a new threat, a call-back). |
| "You see," | **71 %** | The explanation, very often starting with the two words "You see,". |
| Payoff | **92 %** | The stupid thing was actually genius. |
- Median script: **about 220 words**, **no call to action** at the end. It stops on the punchline.
- Speech speed: about **3.7 words per second** (the voice is sped up a little without changing the pitch). Video 03 v5 runs about
  3.3 words/s (162 words in 48.9 s). To tighten, speed the voice up by a few percent with pitch kept (`atempo`), not by cutting words.
- The same shape as our "Cold hook, escalation, twist" formula in `05`, with exact positions. Map our beats to these percentages
  when writing `SCRIPT.md`.

## 6. Sound (measured)
| Metric | Value | Rule for us |
|---|---:|---|
| Sound effects | **about 1.9 per second** (9 effects in a 10 s sample) | Target 1.5-2.0 effects/s. Video 03 v5 has 43 effects in 48.9 s = **0.9/s**, so it is about half of the target. |
| Whoosh | on **every** whip pan | Already in `08`. Check that every `whip` key has one. |
| Pops, impacts, small reactions | on every visual event | Add a pop/impact/"reaction" on each visible event (`11` §2). |
| Voice level | a few dB **above** the effects | Voice first. Effects never mask a word. |
| Music | **none** | No music bed. It sounds cleaner. Our default is `bed: null`. |
| Source of effects | **real sound libraries**, not AI sound | Use real recorded SFX (free game-audio packs, royalty free). Do not generate SFX with AI: it sounds like everyone else. |
- The sound is placed by the code: read the shot list, find the whip pans, impacts and reactions, and drop the right sound on the
  exact frame. In our engine: `AUDIO.sfx` entries generated from `takes.ts`, not typed by hand.

## 7. Workflow rule that matters most: the approval step
1. Story in. 2. Rewrite to the formula with voice tags for the TTS. 3. Voice generated, then sped up slightly without pitch change.
4. Word timing for every word, then captions in the exact reference style (font, position, pop-in).
5. **Before any render: numbered preview frames go to the user, who approves or says what to change.**
6. Only then the final render and the sound mix.
- "Claude never renders a full video I have not seen first." That is the main defence against slop. Our version: stills
  (`stills.mjs`) with the first frame of every shot, shown to the user before a long render when the user wants to approve.
- Split long renders into about 10 s pieces so a crash does not lose the whole render (see `11` §7).

## 8. Checklist (add to the QC round)
1. Average key length 1.4-1.9 s (count `K(` calls / duration).
2. About half of the cuts are whips, about 40 % are 8-frame dissolves, hard cuts at most 10-15 %.
3. About half of the keys have a slow push (1.06-1.12), no key is dead.
4. 60-70 % of keys show a character, the rest are props, inserts and world.
5. A single character is centred; crowds sit as cropped heads along the bottom edge; nothing sits behind the caption band.
6. Head is a wide ball (face height about 0.77 of its width), brows and mouth change the expression on the spoken word, blinks always on.
7. Clothes and beards wrap around the body; the hero accessory has a light sweep.
8. Every touched prop is its own 3D object.
9. Script beats near 0 / 19 / 50 / 71 / 92 %, about 220 words, ends on the punchline with no call to action.
10. 1.5-2.0 SFX per second from real recorded sounds, a whoosh on every whip, voice above effects, no music.
11. The user saw numbered preview frames before the full render.

## 9. How this fits the other rules
| Topic | Older rule | This study | Use |
|---|---|---|---|
| Camera height | vary height bands, avoid flat eye level (`09`) | most shots at eye level | Eye level with a wide lens (fov 56-72) is fine. Keep the 3 bands per video, but most keys are eye level. `CINE_FLAT` only flags long-lens eye level. |
| Cut rhythm | 6-15 hard cuts per minute (`SKILL.md` table, from the two earlier references) | a shot every 1.6 s (about 37 cuts/min) | For Rick's Clips style use 1.6 s. Cuts are mostly whips and 8-frame dissolves, not hard cuts. |
| Music | optional bed 0.15 (`08`) | none | Default none. |
| SFX | 7 built-in studio WAVs from `gen_sfx.py` | real sound-library recordings | Prefer real recordings when available. Keep the generated pack as a fallback. |
| Hero position | not set | 72 % dead centre | Centre a lone character. |
