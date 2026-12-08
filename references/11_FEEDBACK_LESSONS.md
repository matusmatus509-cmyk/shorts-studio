# 11 · Lessons from the feedback rounds (video 03 "Acoustic Kitty", 5 versions)

Every item below cost one full feedback round with the user. Check all of them **before v1**, so the first render already passes them.

---

## 1. What the user asked for again and again

| Round | What the user asked | Root cause | Rule now |
|---|---|---|---|
| 2 | "the cat must be sharper, move naturally, and the surgery must look nicer" | primitive animal, sliding feet | animals get a real rig (§3) |
| 2, 3 | "more story, it must be clear what is happening" | shots showed a place, not an event | every shot shows one concrete event (§2) |
| 3 | "at the start the camera moves to nowhere, there is no hook" | frame 0 was a slow establishing move | hook recipe (§4) |
| 3 | "nicer money", "a nicer, sharper insect" | flat boxes, low-res maps | hero props are modelled, not boxed (§5) |
| 4 | "the 'they needed ears' shot: the camera comes from the side and nothing is visible" | abstract line, no picture | abstract lines get a literal picture chain (§2) |
| 4 | "'lived a long happy life': nothing happens for a long time, add another camera" | one 1.5 s key with a slow push | a new angle or event at least every 1.5 s (§2) |
| 5 | "for a split second the cat is not there, then it appears" | frame rounding at the shot start (§6) | snap the first frame, check it in stills |
| 5 | "make the cat prettier and sharper" | AO radius bigger than the animal (§3) | per-video AO radius for small subjects |

## 2. Story in every shot

- **One event per shot, visible at thumbnail size.** A place alone is not an event. Something happens: a brick slams, a page flips,
  a door opens, a stitch is laid, a stamp hits.
- **Abstract line -> literal picture chain.** Turn each abstract noun into 2-3 concrete images locked to its words.
  Example: "Cold War, they needed **ears** inside **Soviet** places" = red flag waving on "Cold War", then a lit window with two
  talking silhouettes and sound rings on "ears", then a dolly onto the plaque "EMBASSY OF THE U.S.S.R." on "Soviet".
- **Time passing = a calendar flipping fast** (years: wall calendar 1961..1966; a long life: month pages JAN..DEC). Frame it in
  its own key: a calendar that is only in the background is not seen.
- **Two accounts of one ending: show both.** "One officer said: a taxi." / "Another said: sewn up, long happy life." Each account
  gets its own shot, so the viewer sees both versions.
- **Max 1.5 s per key.** On a 2+ s line, add a cut or a whip to a second angle (wide -> insert -> face). A slow push alone reads
  as "nothing happens".
- **The camera opens on the subject, never on empty set.** The first key of each shot frames the event, not the side of a building.

## 3. Animals (cat, dog, beetle ...) must look as good as the people

- **Rig, not blobs.** Lofted body (one smooth tube with a radius profile), 2-bone IK legs with planted feet (feet do not slide),
  look-at head (`look: 'cam'` for the hook stare), blinks, ear twitches, breathing, pose blending (`pose -> pose2 by k`).
  Reference implementation: `src/videos/03_acoustic_kitty/catrig.tsx` (+ `beetle.tsx` for an insect).
- **Cute readable face:** head x1.1, big iris + round pupil + 2 white highlights, small "w" mouth, cream muzzle, cheek tufts.
- **Slim legs.** Front legs r ~0.028 (cat scale) with a cream front stripe. Fat leg spheres read as "two sausages" in close-ups.
- **No thin white cones on white fur.** The ink pass outlines them and they read as scribbles.
- **Maps at 2x** (body 1024x512, tail 512x128, drawn with `g.scale(2, 2)`): stripes stay crisp in a CU.
- **AO radius vs subject size.** The engine AO radius is 0.9 m. On a 0.4 m animal it paints a dark plum smudge around and between
  the legs, which the user calls "not sharp". Use 0.25 m for small-subject films. Set it inside `setInterior()` in the video's
  `look.ts`: engine `look.ts` imports the video `look.ts`, so writing `LOOK_PREM` at module load throws
  `Cannot access 'LOOK_PREM' before initialization`. Measured result: edge 1.88 -> 1.98, shadow area -1.3 pt.

## 4. Hook recipe that worked (0-2.9 s)

1. **Frame 0: CU of the hero's face staring into the lens** (cat with blinking ear-mic LED). Push 1.08. No establishing shot.
2. **2nd word: fast pull-back (dolly, 0.3 s)** reveals the absurd prop (the cat sits on a mountain of $100 bundles).
3. **The number word: whip onto the hero prop** (a brick slams down with the tag "REPORTED $20,000,000"), plus speed lines and an impact SFX.
4. **Next word: low hero angle** up at the subject.

Foreground particles near the lens (drifting bills):
- keep a clear lane of about +-0.25 m around the face line;
- burst particles fly sideways and low, never toward the lens;
- remove lens-drift particles before the first close-up (behind a whip), because the close-up camera sits inside the drift zone.

## 5. Hero props

Model hero props from real parts, not one box: a bundle = paper block + engraved face map + strap with "$10,000". A beetle =
segmented shell + 6 jointed legs + electrodes + LED. Gloss 0.4-1.6 in `lookToon` for metal and paper sheen. Text on props must be
readable at 1080 px: at least 40 px glyphs on the canvas map. Plaques face the camera (check the plane is not rotated by pi).

## 6. Engine traps found in video 03

| Trap | Symptom | Fix |
|---|---|---|
| `SHOT_START[shot]/FPS` can be a few ms **before** `SHOT_REAL[shot]` (frame rounding, e.g. 614/30 = 20.467 < 20.48) | subject functions that branch on `t >= R.shot` return `null` for 1 frame, and the animal blinks out at the cut | at the top of `catAt()` (and any subject function), snap `t` onto `R[shot]` when `SHOT_START[shot]/FPS <= t < R[shot]`. The MISS gate does not see it when the key targets a `prop:` box |
| a prop-box target (`prop:cat_w0`) instead of the subject | gates pass while the subject is missing | spot-check the **first frame of every shot** in stills |
| sidewalk height for people | the gates checker assumes y = 0 | keep people at y = 0, raise only props |
| `homecal`-type insert in the first key fails `OCCL`/`CROP` | gate FAIL | give the insert its own key on its word |

## 7. Windows tooling traps

- Never `Set-Content -Encoding UTF8` on source files: it writes a BOM and broke non-ASCII text. Use the file edit tools.
- A long PowerShell here-string that writes a script can hit a policy false positive. Use the file edit tools instead.
- `render_segments.mjs` may exit with code 1 after writing a valid file. Verify with `ffprobe` (1080x1920, duration, audio stream).
- `stills.mjs` names files `f0001.png` (4 digits, zero padded).
- `ffmpeg xstack` fails on a grid with holes. Give it a full grid (3x3, 5x2) and the same tile size (`scale=288:512`).
- Read a contact sheet **after** the command that wrote it has finished. A read in the same parallel batch runs before the file exists.
- With about 4 GB free RAM, render with concurrency 1 and never run stills and a render at the same time.

## 8. Disk hygiene (about 1.4 GB per video, plus 100-160 MB per MP4 version)

**Never delete old versions on your own.** A new version can be worse than the one before, and the user must be able to go back.
- Keep every `NN_slug_vN_full.mp4` in `D:\kanal\out\` until the user writes that they may be deleted.
- When disk space is tight or a video is delivered, you may only **propose** a cleanup: list the files and sizes, say which
  version you would keep, and wait for the user's written yes. Delete exactly what the user confirmed.
- Only regenerable work files may be removed without asking, and only when they are not the user's: stills, contact sheets and
  render logs in `code/out/` and the bundles in `code/.tmp/`. Never delete an MP4 without the user's yes.

## 9. Publishing (IndiePost MCP)

1. `list_accounts` -> workspace id + connected platforms.
2. `init_media_upload` (filename, `video/mp4`, size in bytes) -> `curl.exe -X PUT -H "Content-Type: video/mp4" --upload-file <mp4> <url>`
   (the signed URL expires after 600 s) -> `confirm_media_upload`.
3. One `create_post` **per platform**, each with its own text and an `idempotencyKey`:
   - YouTube: `youtube.title` (<= 70 chars, the hook as a statement), `format: 'short'`, `privacyStatus: 'public'`, `madeForKids: false`, a short story description + `#shorts`;
   - Instagram: `instagram.format: 'reel'`, a hook line, 3-4 short story lines, a follow call, 6-8 hashtags;
   - TikTok: `tiktok.privacyLevel: 'PUBLIC_TO_EVERYONE'`, comments, duet and stitch on, a 1-line title + caption with `#fyp`.
4. `scheduledAt` with an explicit offset (`2026-12-08T10:00:00+01:00` for 10:00 CET). Write the texts in the language of the voiceover.
   Ask whether to set the AI-generated label (`aiGenerated`).
