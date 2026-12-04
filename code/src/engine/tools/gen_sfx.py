#!/usr/bin/env python3
"""gen_sfx.py — Instant, 100% free local studio Sound Effects generator for shorts-studio!
Synthesizes crisp, punchy WAV sound effects in `public/sfx/` so EVERY video has frame-accurate audio-visual sync
(camera whip whooshes, hook impacts, UI pops, reveal dings, clock ticks, tension risers, switches) with zero API keys!
Usage:  python gen_sfx.py [out_dir=public/sfx]
"""
import math, os, sys, wave
import numpy as np
from scipy.signal import butter, lfilter

SR = 44100

def save_wav(path: str, x: np.ndarray, peak: float = 0.88):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    m = np.max(np.abs(x)) or 1.0
    y = np.clip(x / m * peak, -1.0, 1.0)
    pcm = (y * 32767.0).astype(np.int16)
    with wave.open(path, 'wb') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

def bandpass(x: np.ndarray, lo: float, hi: float) -> np.ndarray:
    b, a = butter(2, [lo / (SR / 2), min(0.98, hi / (SR / 2))], btype='band')
    return lfilter(b, a, x)

def make_whoosh(dur: float, f_lo: float, f_hi: float, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    n = int(SR * dur)
    t = np.linspace(0, 1, n)
    env = np.sin(np.pi * (t ** 0.78)) ** 1.8
    noise = rng.standard_normal(n)
    # Time-varying swept bandpass via 6 overlapping bands
    out = np.zeros(n)
    bands = np.geomspace(f_lo, f_hi, 6)
    for k, fc in enumerate(bands):
        center = 0.15 + 0.7 * (k / (len(bands) - 1))
        w = np.exp(-((t - center) / 0.22) ** 2)
        out += bandpass(noise, fc * 0.65, fc * 1.45) * w
    return out * env

def make_impact() -> np.ndarray:
    dur = 0.55
    n = int(SR * dur)
    t = np.linspace(0, dur, n)
    # Sub-bass pitch drop 135 Hz -> 38 Hz + crisp transient snap
    freq = 38 + 97 * np.exp(-t * 26)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sub = np.sin(phase) * np.exp(-t * 8.5)
    rng = np.random.default_rng(7)
    crack = bandpass(rng.standard_normal(n), 350, 3800) * np.exp(-t * 34) * 0.55
    return sub + crack

def make_pop() -> np.ndarray:
    dur = 0.14
    n = int(SR * dur)
    t = np.linspace(0, dur, n)
    freq = 240 + 480 * (t / dur)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-t * 28) * np.sin(np.pi * np.minimum(1, t / 0.02))

def make_ding() -> np.ndarray:
    dur = 0.85
    n = int(SR * dur)
    t = np.linspace(0, dur, n)
    # Warm bell harmonics
    y = (
        1.0 * np.sin(2 * np.pi * 1046.5 * t) * np.exp(-t * 4.5)
        + 0.45 * np.sin(2 * np.pi * 2093.0 * t) * np.exp(-t * 7.5)
        + 0.22 * np.sin(2 * np.pi * 3139.5 * t) * np.exp(-t * 12.0)
    )
    return y * (1 - np.exp(-t * 250))

def make_tick() -> np.ndarray:
    dur = 0.07
    n = int(SR * dur)
    t = np.linspace(0, dur, n)
    rng = np.random.default_rng(19)
    click = bandpass(rng.standard_normal(n), 1200, 5200) * np.exp(-t * 95)
    wood = np.sin(2 * np.pi * 880 * t) * np.exp(-t * 70) * 0.5
    return click + wood

def make_riser() -> np.ndarray:
    dur = 1.6
    n = int(SR * dur)
    t = np.linspace(0, 1, n)
    rng = np.random.default_rng(33)
    noise = bandpass(rng.standard_normal(n), 250, 6500)
    freq = 180 * (4.5 ** (t ** 1.7))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    tone = (np.sin(phase) + 0.4 * np.sin(phase * 1.5)) * 0.45
    env = (t ** 2.2) * np.sin(np.pi * np.minimum(1, (1 - t) * 14 + 0.08))
    return (noise * 0.45 + tone) * env

def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join('public', 'sfx')
    packs = {
        'whoosh_fast.wav': make_whoosh(0.28, 280, 3200, 11),
        'whoosh_deep.wav': make_whoosh(0.46, 120, 1600, 22),
        'impact_hit.wav':  make_impact(),
        'ui_pop.wav':      make_pop(),
        'reveal_ding.wav': make_ding(),
        'clock_tick.wav':  make_tick(),
        'riser.wav':       make_riser(),
    }
    for name, audio in packs.items():
        save_wav(os.path.join(out, name), audio)
    print(f'Generated {len(packs)} studio SFX files in {out}:', ', '.join(packs.keys()))

if __name__ == '__main__':
    main()
