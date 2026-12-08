# 02_zlato_do_ponozky: script (English, ~50 s, FAST) and shot plan

Written to the skill rules (05_CAMERA_AND_STORY.md, animated-shorts-kit 02_STORY_FORMULA.md):
- Hook = ONE sentence, strange action by "He", no intro, no year, no "once upon a time".
- Arc: strange act, it gets worse (the father cannot stop wondering), the catch (twist), the secret fails, callback ending.
- Small exact numbers and threes: 3 daughters, 3 bags, 3 weddings, night 3.
- Result first, reason second. 3rd person (historical tale). Short quoted lines. Last line = punchline that calls back the hook.
- 162-180 words, voice at 3.4-3.7 words per second, very few pauses (longest 0.4 s). No goodbye. Ends 0.1-0.5 s after the last word.

Times are TARGETS. After the voice is recorded, Whisper gives real word times and `timeline.ts` / `takes.ts` are re-locked.
Captions: 1 word, or 2 short words (<= 11 chars), lowercase, signature style.

## Script

| # | Beat | Time | Voiceover (EN) |
|---|---|---|---|
| 1 | Hook | 0-4.5 | He secretly threw gold through a poor man's window, and now kids put boots out for him. |
| 2 | Scale reveal (result first, then reason) | 4.5-13 | The man had three daughters, an empty chest, and zero money for weddings. Back then, no wedding money meant no future. A wealthy man named Nicholas heard about it. |
| 3 | The fix | 13-25 | His plan? Help, but stay a secret. That night, he crept up and tossed a bag of gold through the window. It landed in a stocking drying by the fire. First daughter, married. Next night, another bag. Second daughter, married. |
| 4 | Gets worse / authority | 25-33 | Now the father can't sleep. Who IS this? So on night three, he stays awake. Waiting. |
| 5 | Twist | 33-42 | A third bag flies in! The father leaps up, sprints outside, and grabs him by the cloak. "Nicholas! It's you!" And Nicholas begs: "Tell no one." |
| 6 | Payoff + callback | 42-52 | Three bags. Three weddings. One secret that didn't last. People talked, and that stocking by the fire became boots on every windowsill. Every December 5th, kids line them up. He wanted nobody to know. Now everybody knows his name. |

Facts used (legend, not proven history): three daughters with no dowry; a bag of gold thrown through a window, landing in
a stocking drying by the fire; a second bag; the father keeps watch and catches the donor with the third bag; Nicholas asks
him to keep it secret; the stocking / shoe custom comes from it; in Slovakia and Czechia children clean boots on Dec 5 and
put them on the windowsill; stockings and shoes for St. Nicholas / Santa are customs in many countries.
Quoted lines are close to the St. Nicholas Center retelling ("Ah, Nicholas, it is you!"; Nicholas begs him to keep his identity secret).
Put the word "legend" in one in-world caption or sign (for example a title card on the room: "THE LEGEND").
Sources: St. Nicholas Center "Three Impoverished Maidens"; expats.cz "Mikuláš in Prague".

## Places (3)
- **A. ROOM** (enclosed): 4 stone walls, wood-beam ceiling, real window with the night village behind it, fireplace,
  one hanging stocking, empty chest, three small beds, table with a candle.
- **B. LANE** (exterior, night): snowy lane, 6-8 small 3D houses, lanterns, rooftops, hills + `MesaRing`/`HorizonWorldRing3D`
  so no direction is void, the lit open window of house A.
- **C. WINDOWS TODAY** (exterior, dusk): modern town street, a facade of windows, a boot on every sill, a kid cleaning a boot.

## Shot plan (presets from `engine/camera/presets.ts`)

Frame 0: sack already in the air at the window, tag "GOLD" readable. Hook has two punches before 2.5 s:
punch 1 at ~1.0 s (sack hits the stocking, coins burst, `impact_hit` + SpeedLines), punch 2 at ~2.1 s (whip out to the boots row).

| # | Take | Place | Band | fov | Preset | Locked to word | Prop / foreground |
|---|---|---|---|---|---|---|---|
| 1 | hook | A | ground | 62 | `hookDoublePunch`: `groundInsert` on the stocking, then punch as the sack lands | `gold` | stocking + sack tag "GOLD", coins, SpeedLines + impact_hit at 1.0 s |
| 2 | hook2 | C | low | 64 | `wordWhipZoom` onto the row of boots on the windowsills | `boots` | snow clump in the lens corner |
| 3 | chest | A | ground then high | 62 | `craneReveal` from the empty chest (cobweb) up to the whole room | `chest` | chest lid, beams |
| 4 | beds | A | overhead | 54 | `topDown` on three beds, father counting heads | `daughters` | blanket edge in foreground |
| 5 | nicholas | B | low | 62 | `lowHeroWide` on Nicholas with the sack, tiptoe | `Nicholas` | lantern foreground, snow |
| 6 | throw | B | chest | 58 | `foregroundWipe` (lantern pole crosses lens) into a side track of the sack flying | `tossed` | gold glint trail |
| 7 | sock | A | ground | 62 | `groundInsert` as the sack drops in the stocking, fire glow | `stocking` | fire embers |
| 8 | wedding | A | high | 60 | `craneReveal` father crying with joy, first daughter leaves | `married` | doorway frame |
| 9 | second | B | high | 66 | `vanishingTrack` along the lane toward the lit window, second sack | `another` | lantern row |
| 10 | watch | A | low | 58 | `dutchPush` on the father with a candle, eyelids heavy, roll 6 to 11 | `awake` | candle flame near the lens |
| 11 | catch | B | low | 60 | `overShoulder` father grabs the cloak, then `wordWhipZoom` onto the hand on the cloak | `cloak` | cloak hem, snow |
| 12 | secret | B | chest | 54 | close two-shot, Nicholas blushes, finger on lips | `Tell` | father shoulder soft foreground |
| 13 | spread | B | high | 64 | `skywardLowAngle` up a chimney as smoke carries the story, then `craneReveal` over rooftops | `talked` | chimney, smoke |
| 14 | today | C | overhead then ground | 62 | `droneClimbAndDive` down onto a window row, dive to one boot | `windowsill` | boots on every sill |
| 15 | end | C | ground | 56 | `groundInsert` on a boot, a gold coin drops in, boot glows (callback to the hook) | `name` | boot, snow |

Rules this plan meets: 9 distinct presets, 3 places, ground + high + insert keys, only 2 of 15 keys are flat eye-level,
one-way vertical travel per take, hook at frame 0 with 2 punches before 2.5 s.

## Audio (public/sfx)
- 0.05 `ui_pop`, 0.95 `impact_hit` + SpeedLines, 2.1 `whoosh_deep`.
- `whoosh_fast` on takes 2, 6, 11. `reveal_ding` on every gold landing (takes 1, 7, 9, 15).
- `clock_tick` on take 10. `riser` 1.5 s before take 11. `impact_hit` on the cloak grab.
- Music: upbeat light celesta / pizzicato bed (not slow), `bedVolume` 0.15, runs without gaps.

## Real timing (from the recorded voice, 48.6 s, 167 words; `words.json`, `shots.json`, `timeline.ts`)

The voice says "daughters" before "chest", so takes 3 and 4 are swapped: `beds` first, then `chest`.
The hook double punch sits on the real words: punch 1 on `gold` (1.12 s), punch 2 on `window` (2.44 s).

| Take | Starts (s) | Locks to word (s) |
|---|---|---|
| hook | 0.00 | `gold` 1.12, `window` 2.44 |
| hook2 | 2.90 | `boots` 3.86 |
| beds | 4.86 | `daughters` 5.84 |
| chest | 6.20 | `chest` 6.78 |
| nicholas | 11.00 | `Nicholas` 11.96 |
| throw | 14.82 | `tossed` 16.22 |
| sock | 17.84 | `stocking` 18.64 |
| wedding | 20.08 | `Married` 20.82 |
| second | 21.34 | `another` 22.04 |
| watch | 24.08 | `awake` 27.76 |
| catch | 28.70 | `cloak` 32.68 |
| secret | 33.28 | `tell` 35.48 |
| spread | 36.48 | `talked` 40.12 |
| today | 40.54 | `windowsill` 43.14 |
| end | 44.08 | `name` 48.34 |

Word fixes applied to the transcript: "that's stalking" is "that stocking"; "window sill" is one word.
