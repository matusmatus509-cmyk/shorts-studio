# 03_acoustic_kitty revisions

## v1 (D:\kanal\out\03_acoustic_kitty_v1_full.mp4)
- 1080x1920, 48.9 s, h264 + aac. Gates: hard=0, waived=0, warnings=19.
- Stills rounds 1-4: rooms enlarged, lab/archive/home light per room (setInterior), lamp point light cut 7 -> 2.2.
- Round 4: lab floor warm tint, lab walls greener, home sofa teal, cat fur warm brown (was blue-grey and blew out).
- MP4 audit: bright/p5/dom ok. Off target: p95 0.86 (target <= 0.82), sat 0.29 (target >= 0.37), shadow 15 %, edge 1.56.
  Flags: EMPTY_FG 33 % (bare floor / table below the captions), VIGNETTE 17 % (dusk park), HOT 19 % (lab).

## Open gaps (next round)
- Fill the lower third: props on the lab floor, desk front, home rug.
- Lab is still pale: more saturated tiles, less window light.
- Dusk park shots are dark (brightness 0.15-0.2): raise the fill.
- Generated memo image has tiny unreadable text (heading and stamp read fine).
- Voice says "$20 million" and "open the cat" (script differs slightly, visuals match).
- Cash band reads "REPORTED $20,000,000" because the figure is an estimate; the ending is told as two accounts (Marchetti vs Wallace).

## v2 (D:\kanal\out\03_acoustic_kitty_v2_full.mp4)
User: the cat must be sharper, move naturally, the surgery must look nicer, everything clearer, with a story.
- New cat rig `catrig.tsx`: smooth lofted body + tail with a ginger tabby texture, white chest and paws, big eyes with a pupil
  slit and a highlight, closed "u" eyes when asleep, ears, whiskers. Legs use 2-bone IK with planted feet (cat walk gait).
  Head looks at things, blinks, ears twitch, breathing, poses blend (sit, stand, walk, sniff, loaf, asleep, curled).
- Surgery: cat asleep belly-down on a green drape with a chin roll, heart monitor with a moving ECG trace.
  Tweezers bring each implant in on its word; a tag pinned at the top of the frame names it (MICROPHONE, TRANSMITTER, WIRE)
  with a line to the part. The wire is laid along the back as the voice says it.
- Story beats: hook cat startles at the cash slam and looks into the lens on "spy"; gate: cat trots between the guard and
  the frisked man and through the gate; hungry: walks to the bowl, sniffs, sits; wants: turns its back on the trainers;
  distance: walks along a floor tape measure and sits; release: agent's wooden carrier door swings open on "released",
  cat steps out, crosses the path and the curb into the street, side view shows the taxi coming; home: curled asleep.
- MP4 audit: bright 0.56, p5 0.14, sat 0.44, dom 0.58 ok. p95 0.84 (target <= 0.82), shadow 17.9 %, edge 1.73 just off.
  EMPTY_FG 31 % (bare floor below captions in park shots).

## v3 (D:\kanal\out\03_acoustic_kitty_v3_full.mp4)
User: more story (not just the cat walking), the start has a dead camera and no hook, the money must look better, the insect
must be prettier and sharper.
- Hook (`money.tsx`): the spy cat sits on a 7-layer pyramid of 3D $100 bundles (engraved bill face, paper edges, mustard
  $10,000 straps). Bundles rain in from frame 0 with thuds, a 5-bundle brick slams down on "$20" with a manila tag
  "REPORTED $20,000,000", loose bills burst up and flutter past the cat's face on "million". Camera: low arc on the pile ->
  whip onto the brick + tag -> rise to the cat's face.
- Training: a trainer points at a fish treat, the cat turns its back on "wants" and lies down; whip to a wall calendar
  flipping 1961..1966 on "years of training"; whip back to the two trainers giving up. Distance: the trainer cheers at a
  "10 FT" flag at the end of the tape, the cat walks 3 ft and sits.
- Cyborg beetle (`beetle.tsx`): glossy teal wing cases, black head, glossy eyes with highlights, mandibles, beaded antennae,
  six 3-part legs on a tripod gait, circuit board with chips, battery, blinking LED and gold wires.
- MP4 audit: EMPTY_FG down from 31 % to 21 %; p95, shadow and edge still a little off.

## v4 (round 4 feedback: prettier cat + first shot, action in "needed ears", fix "long happy life")

- Cat rig: tapered legs, cheek tufts, "w" mouth, head x1.1, bigger eyes with two highlights, thicker tail; stitches + scar for the sewn-up beat.
- Hook: first key frames the cat on the money pile; loose bills drift past the lens from frame 0.
- `war` (4.2-7.44) moved from the archive to the embassy at dusk: Soviet flag on "cold war" -> lit window with talking silhouettes + sound rings on "ears inside" -> dolly onto the brass plaque "EMBASSY OF THE U.S.S.R." on "places".
- New shot `sewn` (34.96): Wallace account. Surgeons at the table, implants in a tray, a needle lays the stitches (T_SEW0 35.6 .. T_SEW1 37.1).
- `lived` (37.26): three cameras now. Cat asleep on the sofa -> cut to the month calendar flipping JAN..DEC on "long" -> cut to the sleeping face on "happy".
- Gates: PASS hard=0. Audit: EMPTY_FG 21 %, VIGNETTE 13 %, p95/shad slightly off (same level as v3).
- Output: D:\kanal\out\03_acoustic_kitty_v4_full.mp4 (1080x1920, 48.9 s).

## v5 (round 5 feedback: prettier + sharper first scene that grabs the viewer, cat missing for a split second at "a cat does what a cat wants", prettier sharper cat)

- Hook: frame 0 is now a close-up of the spy cat staring into the lens (ear mic LED blinking). On "spent" a fast pull-back reveals the cash mountain, then the whip onto the brick + tag on "$20", then a low hero angle up at the cat on "million".
- Hook bills: the drifting bills keep a clear lane in the middle and are gone at the slam. The slam burst flies out sideways and low. No bill covers the cat's face any more.
- Missing cat: three shots (walks 8.48, wants 20.48, release 30.04) start on a frame a few ms before their real start, where catAt() returned null. catAt() now snaps that first frame onto the shot start.
- Cat: AO radius for this film 0.9 m -> 0.25 m (set in look.ts setInterior). This removes the dark plum smudge around the cat. Fur and tail textures are at 2x resolution, the front legs are slimmer with a cream front stripe, the haunches are smaller and the chest bib is bigger.
- Gates: PASS hard=0. Audit: edge 1.88 -> 1.98 (sharper), shad 16.6 (slightly under target), EMPTY_FG 21 %.
- Output: D:\kanal\out\03_acoustic_kitty_v5_full.mp4 (1080x1920, 48.9 s).
