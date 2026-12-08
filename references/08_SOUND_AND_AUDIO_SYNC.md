# 08 · Sound Design & Audio-Driven Camera Sync

A great animated short is **50% sound & audio-locked camera motion**. Never build silent camera moves — every whip, zoom, hook impact, and reveal MUST lock to the voiceover words and sound effects!

---

## 1. Audio-First Production Law
1. **Voiceover First → Exact Word Timestamps (`words.json` / `timeline.ts`)**:
   - Always transcribe the voiceover with Whisper (`timeline.py` / `transcribe.mjs`) BEFORE finalizing `takes.ts` so every camera move (`T(shot, 'word')`), 1-line caption, and SFX hit lands on the exact spoken millisecond!
2. **Instant Built-In Studio SFX Pack (`public/sfx/` via `gen_sfx.py`)**:
   - Every workspace includes `src/engine/tools/gen_sfx.py`, generating 7 crisp studio WAV effects locally for free:
     - `sfx/whoosh_fast.wav` — land on every `move: 'whip'` and `wordWhipZoom(...)` (`at: wordTime - 0.06`, `vol: 0.42`)
     - `sfx/whoosh_deep.wav` — land on sweeping `pullpush` reveals & `droneClimbAndDive` dives (`vol: 0.45`)
     - `sfx/impact_hit.wav` — land on Frame-0 / 1.0 s Hook shock hits, crashes, slams, and `KICKS` (`vol: 0.55`)
     - `sfx/ui_pop.wav` — land when in-world signs, sticky notes, or counters pop/flip (`vol: 0.40`)
     - `sfx/reveal_ding.wav` — land on money/idea/payoff reveals (`vol: 0.42`)
     - `sfx/clock_tick.wav` — land on time-passing / waiting beats (`vol: 0.30`)
     - `sfx/riser.wav` — start `1.5 s` before the big climax twist (`vol: 0.38`)
   - Additional custom SFX or steady instrumental music beds (`AUDIO.bed`, `bedVolume: 0.14–0.18` = ~15 dB under voice, never ducking/pumping) can be dropped into `public/` anytime.

---

## 2. Wiring `AUDIO` + `SpeedLines` in `set.tsx`

`Video.tsx` natively plays frame-accurate `AUDIO.sfx` (`<Sequence>`) and renders comic `AUDIO.bursts` (`<SpeedLines>`):

```ts
export const AUDIO = {
  voice: 'vo/my_story.mp3',
  bed: 'music/bed.mp3',      // optional steady instrumental bed (~0.15 vol)
  bedVolume: 0.15,
  sfx: [
    { at: 0.05, src: 'sfx/ui_pop.wav', vol: 0.45 },       // Frame-0 hero prop pop
    { at: 0.95, src: 'sfx/impact_hit.wav', vol: 0.58 },   // 1.0s Hook physical shock!
    { at: 2.10, src: 'sfx/whoosh_deep.wav', vol: 0.48 },  // 2.1s Wide scene reveal
    { at: 8.40, src: 'sfx/whoosh_fast.wav', vol: 0.42 },  // Word-locked whip zoom onto sign
    { at: 44.0, src: 'sfx/riser.wav', vol: 0.38 },        // Climax tension riser
    { at: 45.6, src: 'sfx/reveal_ding.wav', vol: 0.48 },  // Twist payoff!
  ],
  bursts: [
    { a: 0.95, b: 1.38, cx: 0.5, cy: 0.46 },              // Comic shock speed-lines on the hook punch!
  ],
};
```

---

## 3. Audio-Camera Lock Checklist (Every Video Must Have)
- **Hook Double-Punch (`0.0–2.5 s`)**: Paired with `impact_hit.wav` + `whoosh_deep.wav` + optional `SpeedLines` burst + camera `Kick` (`KICKS`).
- **Every `move: 'whip'` / `wordWhipZoom`**: Paired with `whoosh_fast.wav` starting `0.05 s` before the key!
- **Every `KICKS` camera shake**: Paired with `impact_hit.wav` at the exact `t` of the kick!
- **Target Master Loudness**: Voice clear & upfront, music bed steady at `-15 to -20 dB` under voice, SFX tucked cleanly at `0.35–0.58` volume so they never mask a spoken word (`-14 LUFS` target).


---

## 4. Rick's Clips sound numbers (see `12` §6)
- About 1.9 sound effects per second. Video 03 v5 had 0.9/s (43 in 48.9 s), so add pops, impacts and small reactions on every visible event.
- A whoosh on every whip pan, placed by code from the shot list (not typed by hand).
- Voice a few dB above the effects. No music bed by default (`bed: null`).
- Prefer real recorded sound-library effects (free game-audio packs) over AI-generated sound. The generated pack stays as a fallback.
