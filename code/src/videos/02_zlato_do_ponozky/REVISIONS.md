# 02_zlato_do_ponozky revisions

## v1 (2026-12-05)
- World built: ROOM (x 0), LANE (x 60), TODAY (x -60); 17 takes, 16 staging beats locked to the real voice (48.6 s).
- Gates: `hard = 0` (63 warnings: EDGE / SIZE / OFFC only).
- Engine fixes found on the way:
  - `camera/camera.ts`: HAT_TOP / HAT_W had no `beanie` / `police` -> NaN head -> NaN camera. Added both + a fallback.
  - `tools/timeline.mjs`: Node port of timeline.py (no Python on this machine), strips a UTF-8 BOM.
  - `tools/stills.mjs`: `LOGS=1` prints browser shader errors (why a still comes out white).
  - `tools/cam_probe.ts`: prints the solved camera and heads at given seconds.
- Stills v1 audit (14 good stills): bright 0.35 (target 0.44-0.62), p5 0.09, p95 0.86, edge 1.3 %. Night lane shots are dark/MONOTONE.
- Fixed after stills v1:
  - TODAY zone rendered white: the paint.ts `plaster` MeshStandard material fails ANGLE shader validation there.
    Facade walls are toon colour now, opposite houses use `brick`. Verified: f1330 renders (2.6 MB still).
  - Hook frame 0: smaller prop box on the bag, bigger bag (0.46 m), cool interior light moved off the window wall (it washed f8).
  - Chest: high key into the empty chest (was a low insert blocked by the lid).
  - Wedding: a stool hid the father; moved to the corner.
  - Stocking: thinner stripes, larger framing box (mantel + fire in frame).

## Next (biggest gap first)
1. Brightness of the night lane (0.17-0.31): raise lantern / window light, lift the night grade a little, more warm practicals.
2. Re-render all stills (v2), audit, then the full 1080x1920 render to `out/`.

## v1 / v2 full renders (2026-12-05)
- A one-pass `remotion render` lost the WebGL context after ~3 s on this Windows/ANGLE machine: 94 % white frames.
  Cause: the TODAY zone held ~100 big canvas textures (HorizonWorldRing3D = 14 DetailedBuilding3D, each with its own paint seeds).
  Fixes: cheap `DistantBlocks` instead of the ring, one shared seed for the 5 opposite houses, shared seeds for cottage stone.
- New engine tool `tools/render_segments.mjs`: one bundle, one fresh browser per staging shot, ffmpeg concat + one mixed audio pass.
  16 segments in ~230 s, 0 context losses.
- Lighting rounds: moonlit snow fill in the lane, cool blue-hour fill in TODAY, soft room fill.
- `D:\kanal\out\02_zlato_do_ponozky_v2_full.mp4`: 1080x1920, 48.7 s, h264 + aac.
  Audit: p95 0.81, sat 0.49, edge 2.0 %, hue dominance 0.63 OK; brightness 0.39 (target 0.44), p5 0.08, shadow 37 % OFF.
  MONOTONE 10 %, VIGNETTE 15 %. No white frames, no static runs.

## Next (biggest gap first)
1. Brightness: the night grade (LOOK_GRADE.night, vignette 0.42) holds the image down; extra lights moved it only 0.37 -> 0.39.
   Next step: a per-video grade override (lift mids, vignette 0.3) instead of more lights.
2. Music bed (none yet): `public/music/` + `AUDIO.bed`.

## v3 (2026-12-05, user notes: sharper boot, show "zero money" and the weddings, camera + mouth on the speaker)
- Boot v2: lathe-turned shaft with a real open top, cuff band, pull loop, rounded toe cap, ribbed tread sole, heel, candy canes;
  boot inserts use low lens blur (`dof` 8-10) so they read crisp.
- "zero money": an open purse on the table; on "zero" a dust puff, three moths and one lonely button come out (insert at `zero`).
- Weddings: `bride1` / `bride2` (the same daughters in white) with a shaped veil, flower crown and bouquet on the rig's head / hand
  points, `groom1` / `groom2`, falling petals, a ding on each "Married". New beat `wedding2` (22.8 s) for the second wedding.
- Dialogue: the father's mouth moves only on "Nicholas, it's you!" (camera on him), the camera moves to Nicholas on "And Nicholas
  begs", then closer on his "tell no one" (mouth moves).
- `render_segments.mjs`: `RESUME=1` keeps finished parts after an out-of-RAM stop.
- `D:\kanal\out\02_zlato_do_ponozky_v3_full.mp4`: 48.7 s, gates hard = 0, 0 white frames. Audit: bright 0.39, p5 0.08, shadow 37 % still OFF.

## v4 (2026-12-05, user notes: hook = close on Nicholas throwing; give him a beard and a Mikulas hat)
- New hook: frame 0 = Mikulas in the lane at the open window, GOLD bag in his hand (low MS push) -> throws on "threw" ->
  whip with the bag onto the window ("gold") -> new beat `hookin` (1.46 s): inside, the bag drops into the stocking, coins burst
  (punch 2 at 2.0 s, impact + ding + speed lines + kick) -> pull back to the open window ("window").
- Mikulas look: bishop's mitre (red, gold bands and cross), white curly beard, golden crozier, all painted 2D cards in the rig's
  style (ink outline, unlit, tinted with the rig light) pinned to the rig's head / mouth / hand points and rolled with the head.
  The cloche hat is gone. He also holds the bag before every throw (hook, throw, second, catch).
- Snow lumps kept off the throw spot (they hid the bag in frame 0).
- `D:\kanal\out\02_zlato_do_ponozky_v4_full.mp4`: 18 segments, 0 context losses, gates hard = 0. Audit: bright 0.39 still OFF.

## v5 (2026-12-05, user notes: Nicholas glitches; the staff shows through his face; "back then..." does not match the picture)
- Glitch: the rig re-picked front / side / back from the walking speed every frame, so his head (and my mitre / beard cards) flipped at the start
  and the end of each walk, and walk -> think / idle -> walk -> shrug switched with no blend. Now: a fixed `view: 'front'` and ONE `seq()` action
  list with cross-fades for Nicholas (beats `nicholas`, `catch`) and for the father in `catch`. Checked on 12 consecutive frames: stable.
- Staff through the face / robe: the character cards do not write depth, so a 3D staff drawn BEHIND them shone through the robe and face.
  Now the crozier is drawn IN FRONT of the character card (z +0.05) and BEHIND the beard / mitre cards (z +0.1), leans away from the head so
  its top and hook stay outside the head / mitre silhouette, and the hook curls away from the head.
- "Back then, no wedding money meant no future" showed only the standing father. New beat `then` (8.14-11.0): a thought bubble over the father,
  one picture per phrase, popping on the exact word: ring ("weddings" 8.2), hourglass ("Back then" 8.66), big red X over ring + coin
  ("no wedding money" 9.34-9.76), "=" ("meant" 10.06), X + padlock ("no future" 10.32-10.64); ui_pop / impact / clock_tick on each.
  Camera: father + bubble (MS), creeps in on "no", dutch push on "future". The old low-hero on the father at "weddings" is gone.
- `D:\kanal\out\02_zlato_do_ponozky_v5_full.mp4`: 48.7 s, 19 segments, gates hard = 0, no white frames. Brightness still 0.39 (target 0.44).

## v6 (2026-12-05, user notes: bubbles cropped + not in sync with the speech; Nicholas moves his head strangely)
- Bubbles cropped: the camera arcs / dollies in that beat, so a bubble fixed to the head left the frame. `ThoughtBubble` now projects itself with the
  REAL camera of the frame (`camAt` + `applyCam`), shrinks to <= 86 % of the frame width and slides back into the safe box
  (x +-0.86, y -0.1..0.80 NDC). The bubble is 1.35 x 0.6 m (was 1.9 x 0.83). Checked on 20 stills across the whole beat.
- Bubble out of sync: Whisper's word starts are off by 0.1-0.17 s in running speech. Measured the onsets from the energy envelope
  (`D:\kiro2\_tmp_asr\env.cjs`): "Back" 8.66 -> 8.555, "then" 8.88 -> 8.77, "no" 9.34 -> 9.17, "wedding" 9.56 -> 9.40, 2nd "no" 10.32 -> 10.48
  (correct already: "weddings" 8.19, "money" 9.74, "meant" 10.06, "future" 10.63). Corrected in `words.json` (captions + camera locks follow),
  bubble pictures start 1 frame before the onset (pop 0.11 s), sounds moved to the same onsets. Other words keep Whisper's times (not measured).
- Head jerks (new tool `tools/head_probe.ts`): found two causes, worst step 12-15 deg per frame:
  1. The rig rolls + turns the head from the gaze target RELATIVE TO THE CAMERA, so a moving camera that crossed the line to the target flipped
     the head. Nicholas now always has gaze `cam` + a fixed 3/4 turn; the father has gaze `cam` in the dialogue.
  2. Engine bug: the cross-fade source pose was computed with a settled `lf` (999) instead of its real elapsed time, so acts with a transient
     head tilt (shrug) jumped at the start of every fade. `seq()` now passes `from.lf` (both rigs). Worst step now 3.3 deg (Nicholas), 2.2 deg (father).
- `D:\kanal\out\02_zlato_do_ponozky_v6_full.mp4`: 48.7 s, 19 segments, gates hard = 0, no white frames. Brightness 0.39 (target 0.44) still open.

## v7 (2026-12-05, user notes: bubbles still cropped -> remove them, close-up on the empty chest instead; "Who is this" must match the arms-spread shrug)
- Thought bubble removed (code, props, sounds). Beat `then` (8.14-11.0) is now the EMPTY CHEST in close-up: MCU from the side on "Back then",
  a dolly straight down into the empty inside on "no wedding money" (dust stirs on "no" 9.17, a moth flutters out on "money" 9.74),
  a whip to the side as the LID SLAMS SHUT on "future" (10.63): 5-frame close + a tiny bounce, dust puff, impact_hit, speed lines, riser before it.
- New `DustPuff` in `fx.tsx` (soft small fading puffs). The kit's `ParticleBurst 'dust'` draws big hard white lumps that read as rocks in an insert;
  chest and purse use `DustPuff` now.
- "Who IS this?": the shrug (arms spread) now starts in the pause before "Who" (voice resumes 25.34; start 25.26), is fully open on "IS"
  (25.56-25.80), holds until "this" ends (26.12) and cross-fades into the crossed arms. Voice onsets measured on the energy envelope (Whisper: Who 25.44,
  is 25.68). A wider dutch MS key at 25.2 shows the arms. Father's gaze = `cam` (no camera-dependent head roll).
- `D:\kanal\out\02_zlato_do_ponozky_v7_full.mp4`: 48.7 s, 19 segments, 0 context losses, gates hard = 0. Brightness 0.39 (target 0.44) still open.

## v8 (2026-12-05, user note: not the chest close-up, no bubble either; make "Back then, no wedding money meant no future" fit the sound)
- The chest close-up and its slam / dust / moth are gone (the chest is a plain prop again; its lid is shut from 8.14 so it cannot block the scene).
  The thought bubble stays removed.
- Beat `then` (8.14-11.0) is now ACTED on the measured voice onsets (stage.ts `case 'then'`, set.tsx `GroomBouquet`): a suitor (groom1) with a bouquet
  stands next to the father and the three daughters (all smiling = hope). "no" 9.17: he DROPS the bouquet (gravity + tumble), shrugs, the father opens
  his EMPTY hands, the daughters' faces fall. "meant" 10.06: the suitor turns (side view) and walks away to the left. "no future" 10.48-10.63: all three
  daughters slump and look down; the camera moves onto them. Sounds on the same onsets (pop on the drop, whoosh when he turns away, impact on "future").
- Cameras: group FS from the front (az 0, fov 72) -> MS on suitor + father at 9.0 -> MS on the daughters at 10.4. All three are inside the room (gates hard = 0).
- `D:\kanal\out\02_zlato_do_ponozky_v8_full.mp4`: 48.7 s, 19 segments, 0 context losses. Brightness 0.40 (target 0.44) still open.

## v9 (release candidate) - D:\kanal\out\02_zlato_do_ponozky_v9_full.mp4
- Word times re-aligned to the voice envelope (align_words.mjs + hand overrides); all shot starts are speech onsets; sfx / flights / coin / bursts / bag-in-hand re-timed to the new words.
- Dialogue ("Nicholas, it's you!" / "tell no one"): lip-sync from the voice (tools/lipsync.mjs -> lipsync.ts, PersonP.vis), father on the screen left, Nicholas on the right, both look at each other (fixed look/turn, one side of the line, az 205-270); two-shot -> Nicholas pleading -> closer on "tell no one" (finger up).
- Cuts: whip-pan smash cut (3 frames of blur) + soft whoosh on every cut that changes the place (10 cuts); the other cuts sit on speech onsets.
- Ending: boot insert on "Now", gold coin on "everybody", then a slow rise over the whole street (boots light up in a wave, Nicholas waves from the street), 1.5 s tail (TAIL=1.5 in timeline.mjs) with fade to black (AUDIO.fade). Video = 50.18 s.
- Gates hard=0, head_probe 0 jerks (nicholas, father). Audit: brightness median still under target (night grade).

## v10 (release) - D:\kanal\out\02_zlato_do_ponozky_v10_full.mp4
- Ending: no cut between the drone dive and the boots. 'today' is now one beat + one take (the 'end' beat/take is gone): the camera dives from high over the town and stays on the boots (kids stand beside the sill) until the whip to Nicholas. Scene-change check 41.5-45.6 s: no cut.
- Nicholas ~13 s: head nod came from the walk bob + the think/wink head dip. New PersonP.calm (0.75 for Nicholas, both rigs) damps head tilt/dip/bob; head roll at 12-14.5 s went from -6.7 deg to max 1.6 deg.
- tools/head_trace.ts prints head roll / offset over a frame range. Gates hard=0. 50.18 s.

## v10 (release) - D:\kanal\out\02_zlato_do_ponozky_v10_full.mp4
- Ending: 'today' and 'end' are ONE beat / ONE take (no cut): the drone dives from high over the town and lands on the boots, then holds there; kids moved beside the sill (out of the foreground); Nicholas appears only when the camera whips to him on "He wanted nobody to know".
- Nicholas head at ~13 s: new PersonP.calm (0.75, in NICK) damps the walk bob / think dip / wink nod of the head to 25 %; head roll in 12.3-14.5 s went from up to -6.7 deg to under 1.6 deg (tools/head_trace.ts).
- Gates hard=0, no scene cut 41.5-45.6 s, 50.18 s long. Brightness still under the target (open).
