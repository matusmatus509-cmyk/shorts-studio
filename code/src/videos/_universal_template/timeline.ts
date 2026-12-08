// TEMPLATE timeline (placeholder words, 12.4 s). For a real video this file is GENERATED from the transcribed voice
// (references/08_SOUND_AND_AUDIO_SYNC.md). Shots = staging beats; every take in takes.ts starts on one of them.
export const FPS = 30;
export const WORDS: [string, number, number][] = [
  ['The', 0.1, 0.25], ['gap', 0.25, 0.6], ['in', 0.62, 0.72], ['this', 0.72, 0.9], ['rail', 0.9, 1.3], ['was', 1.35, 1.5], ['no', 1.5, 1.7], ['accident.', 1.7, 2.4],
  ['He', 3.1, 3.25], ['walked', 3.25, 3.6], ['the', 3.6, 3.7], ['whole', 3.7, 4.0], ['canyon', 4.0, 4.5], ['every', 4.6, 4.9], ['single', 4.9, 5.2], ['day.', 5.2, 5.8],
  ['Back', 6.2, 6.45], ['in', 6.45, 6.55], ['town', 6.55, 6.9], ['she', 7.0, 7.15], ['already', 7.15, 7.6], ['knew', 7.6, 8.0], ['why.', 8.0, 8.6],
  ['The', 9.1, 9.2], ['map', 9.2, 9.6], ['on', 9.65, 9.75], ['her', 9.75, 9.9], ['desk', 9.9, 10.3], ['said', 10.4, 10.65], ['everything.', 10.65, 11.5],
];
export const CAPS: [number, number][] = [];
export const SHOT_REAL: Record<string, number> = {hook: 0, canyon: 3.0, street: 6.1, office: 9.0};
export const SHOT_START: Record<string, number> = Object.fromEntries(Object.entries(SHOT_REAL).map(([k, v]) => [k, Math.round(v * 30)]));
export const END_REAL = 12.4;
export const VOICE_END = 12.4;
export const OLD_TOTAL = Math.ceil(END_REAL * 30);
export const WORDS_REAL = WORDS;
export const WARP: [number, number][] = [[0, 0], [END_REAL, END_REAL]];
export const warp = (t: number) => t;
