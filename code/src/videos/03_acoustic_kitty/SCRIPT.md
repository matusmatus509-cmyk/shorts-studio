# 03_acoustic_kitty: script (English, ~48 s, FAST) and shot plan

Rules met (05_CAMERA_AND_STORY.md): one-sentence hook, no year, no "once upon a time". Result first, reason second.
Escalation: cat becomes a spy, surgery gets worse, training fails, first mission, two versions of the end, then a bigger twist.
No invented jokes: every line is a sourced fact (see PILES.md). The disputed ending is told as two accounts.
Voice 3.4-3.7 words per second, 163 words, very few pauses (longest 0.4 s). No goodbye. Ends 0.1-0.5 s after the last word.

Times are TARGETS. After the voice is recorded, Whisper gives real word times and `timeline.ts` / `takes.ts` are re-locked.
Captions: 1 word, or 2 short words (<= 11 chars), lowercase, signature style.

## Script

| # | Beat | Time | Voiceover (EN) |
|---|---|---|---|
| 1 | Hook | 0-4.2 | The CIA once spent twenty million dollars turning a cat into a spy. |
| 2 | Why (result first, then reason) | 4.2-11 | It was the Cold War, and they needed ears inside Soviet places. A person gets searched. A cat just walks right past. |
| 3 | The fix | 11-24 | So surgeons opened the cat. A microphone in the ear. A transmitter at the base of the skull. A wire woven into the fur. Then a second surgery, so it wouldn't be hungry. They called it Acoustic Kitty. |
| 4 | Gets worse | 24-31 | But a cat does what a cat wants. After years of training, the CIA believed it could make one walk only short distances. |
| 5 | First mission | 31-39 | First mission: two men on a park bench outside the Soviet embassy. The cat is released nearby. It wanders into the street. A taxi. |
| 6 | Twist: two versions | 39-45 | That is one officer's story. Another official said the cat was sewn up again, and lived a long, happy life. |
| 7 | Payoff | 45-52 | Either way, the final memo said: not practical. The world found out in 2001. And in 2006, the Pentagon asked for cyborg insects. |

Word check: 163 words (about 46 s at 3.5 words per second).

On-screen proof words (in-world, not captions): "TOP SECRET", "$20,000,000", "ACOUSTIC KITTY", "NOT PRACTICAL", "1967", "DECLASSIFIED 2001".
Put the word "reported" on the cash label ("REPORTED $20,000,000") because the figure is an ex-officer's estimate.

## Visual storytelling (every key line is shown, not only said)
| Line | What the viewer sees |
|---|---|
| twenty million dollars | a stack of cash with a band "REPORTED $20,000,000" slammed on a desk |
| a person gets searched / a cat walks past | guard frisks a man at the gate, cat paws pass between his shoes |
| microphone / transmitter / wire | three macro inserts: ear, skull, a wire laid through fur |
| wouldn't be hungry | an empty bowl and a fish bone, then the bowl untouched |
| a cat does what a cat wants | the cat walks away sideways from a line of trainers with treats |
| taxi | a yellow taxi grille fills the lens (no injury shown: the cat steps out of frame, whip to the taxi, hard cut) |
| lived a long happy life | the cat asleep in a warm sunbeam on a sofa |
| not practical | red stamp NOT PRACTICAL hits the memo |
| cyborg insects | a beetle with a tiny antenna and backpack walks toward the lens |

## Places (4)
- **A. LAB** (enclosed): mint-green tile walls, ceiling with panel grid and a big surgical lamp, steel table, instrument tray, a real window to a night parking lot, cages, scale, wall chart of a cat.
- **B. EMBASSY PARK** (exterior, dusk): bench, bare trees, path, iron fence and stone embassy front, street with a parked yellow taxi, `MesaRing`/`HorizonWorldRing3D` so no direction is void.
- **C. ARCHIVE** (enclosed): olive walls, file cabinets, a long desk with a green lamp, a window with city dusk behind it, a map pinned on a corkboard.
- **D. HOME** (tiny cutaway): sofa, sunbeam through a window, warm wood floor. Used in one take only.

## Shot plan (presets from `engine/camera/presets.ts`)

Frame 0: cash stack mid-slam, label "REPORTED $20,000,000" readable. Hook has two punches before 2.5 s:
punch 1 at ~1.3 s (stack lands on the desk, `impact_hit` + SpeedLines), punch 2 at ~2.2 s (whip to the cat on the table, wire on its ear).

| # | Take | Place | Band | fov | Preset | Locked to word | Prop / foreground |
|---|---|---|---|---|---|---|---|
| 1 | hook | C | ground | 62 | `hookDoublePunch`: `groundInsert` on the cash stack, then punch | `twenty` / `million` | desk edge, stamp, SpeedLines |
| 2 | hook2 | A | chest | 60 | `wordWhipZoom` onto the cat on the steel table | `cat` / `spy` | surgical lamp rim in the lens corner |
| 3 | war | C | high | 66 | `craneReveal` from a red phone to the map wall | `Cold` | file stack, lamp |
| 4 | search | B | chest | 58 | `overShoulder` guard frisks the man at the gate | `searched` | fence bars soft in the foreground |
| 5 | walks | B | ground | 64 | `groundInsert` cat paws pass between shoes | `walks` | shoes, snow-free cobbles, leaves |
| 6 | surgeons | A | overhead | 56 | `topDown` on the table, three masked heads around it | `surgeons` | lamp ring, tray edge |
| 7 | ear | A | ground | 62 | `groundInsert` macro on the ear and a tiny mic | `microphone` | tweezers |
| 8 | skull | A | chest | 56 | `wordWhipZoom` onto the transmitter, then the wire in the fur | `transmitter` / `wire` | gloved hand |
| 9 | hungry | A | ground | 62 | `groundInsert` empty bowl and fish bone | `hungry` | cage bars |
| 10 | name | C | low | 62 | `lowHeroWide` agent slaps a folder "ACOUSTIC KITTY" on the desk | `Acoustic` | folder, lamp |
| 11 | wants | A | chest | 64 | `vanishingTrack` down a hall of trainers, the cat walks off sideways | `wants` | trainer arm, treats |
| 12 | bench | B | overhead then high | 54 | `droneClimbAndDive` onto the bench with two men | `bench` | bare branches in the lens |
| 13 | street | B | low | 58 | `dutchPush` on the cat at the curb, roll 6 to 11, taxi grille fills the lens, hard cut | `taxi` | curb, leaves |
| 14 | lived | D | chest | 60 | `overShoulder` slow push on the cat asleep in the sunbeam | `happy` | sofa arm |
| 15 | memo | C | ground then high | 62 | `groundInsert` on the memo, stamp hits NOT PRACTICAL, then `craneReveal` over the archive | `practical` | stamp, lamp |
| 16 | bug | C | ground | 56 | `groundInsert` beetle with antenna walks to the lens | `insects` | paper edge, shadow |

Rules this plan meets: 9 distinct presets, 4 places, ground + high + insert keys, only 3 of 16 keys are flat eye-level,
one-way vertical travel per take, hook at frame 0 with 2 punches before 2.5 s.
Hard gate watch: take 13 never shows the impact. The taxi grille and a hard cut carry it.

## Audio (public/sfx)
- 0.05 `ui_pop`, 1.3 `impact_hit` + SpeedLines, 2.2 `whoosh_deep`.
- `whoosh_fast` on takes 2, 8, 12. `reveal_ding` on the stamp (takes 10, 15).
- `clock_tick` on take 11. `riser` 1.5 s before take 13, then `impact_hit` on the cut.
- Music: dry spy-thriller bass with pizzicato, `bedVolume` 0.15, runs without gaps, turns warm on take 14.

## Build notes (for the code phase)
- Cat rig: new `CatRig3D` (body, head, two ears, tail with sway, four legs with a walk cycle, ink outline). Poses: sit, walk, sleep, ear twitch.
- Taxi: 3D body of 10+ parts (yellow, roof sign, wheels, headlights).
- Beetle: 6 legs, wing case, antenna with a tiny glowing bead.
- No new gate risks: only take 13 touches the street, and it ends on the taxi grille, so `CAMIN` must be checked there.
