"""LIGHT original music bed for a TWM Short (router rule since 2026-11-28: "just something light").
Pure numpy synthesis, nothing downloaded: a soft marimba (modal synthesis: bar partials 1 : 3.93 : 9.54) playing a gentle
arpeggio over a warm sine pad, 92 BPM, major pentatonic. Follows the SAME event list as the picture (beats JSON):
- scenes set the energy (map/travel moments get a slightly busier pattern),
- a real SILENCE before the turn (`silenceBefore` = the split scene by default), then it comes back softer,
- a final held chord under the end card.
usage: python3 tools/light_music.py <slug> <beats.json>  ->  public/<slug>/music.wav   (mix with tools/twm_mix.py --music -20)"""
import json, os, sys
import numpy as np, soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
slug, bp = sys.argv[1], sys.argv[2]
B = json.load(open(os.path.join(ROOT, bp)))
SR, BPM = 48000, 92.0
DUR = B["duration"]; N = int(DUR * SR); out = np.zeros((N, 2))
beat = 60 / BPM
rng = np.random.default_rng(3)

def marimba(f, dur=1.6, vel=1.0):
    t = np.arange(int(dur * SR)) / SR
    y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-d * t) for r, a, d in ((1, 1.0, 2.6), (3.93, 0.32, 8.0), (9.54, 0.07, 18.0)))
    click = rng.normal(0, 1, len(t)) * np.exp(-t * 400) * 0.05                       # soft mallet
    y = (y + click) * np.minimum(1, t / 0.003)
    return y * vel
def pad(freqs, dur, vel=0.12):
    t = np.arange(int(dur * SR)) / SR
    env = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.2)
    y = sum(np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.2 * t)) + 0.25 * np.sin(2 * np.pi * 2 * f * t) for f in freqs)
    return y * env * vel / len(freqs)
def put(y, t0, pan=0.0):
    i = int(t0 * SR); y = y[: max(0, N - i)]
    if i < 0 or len(y) == 0: return
    out[i:i + len(y), 0] += y * (1 - pan) ** 0.5; out[i:i + len(y), 1] += y * (1 + pan) ** 0.5

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
# I – vi – IV – V in C, voiced warm and low
CHORDS = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]]
PENTA = [0, 2, 4, 7, 9]
scenes = B["scenes"]; ends = [s["t"] for s in scenes[1:]] + [DUR]
split_t = next((s["t"] for s in scenes if s.get("split")), None)
sil0, sil1 = (split_t - 0.9, split_t) if split_t else (None, None)                      # the silence before the turn
end_t = B.get("endCard", DUR - 4)
bar = 4 * beat; t = 0.0; k = 0
while t < end_t - 0.2:
    ch = CHORDS[k % 4]
    if not (sil0 and sil0 - 0.2 < t < sil1): put(pad([hz(m) for m in ch], bar + 0.4), t)
    sc = next((s for s, e in zip(scenes, ends) if s["t"] <= t < e), scenes[-1])
    busy = str(sc.get("art", "")).startswith("map")                                  # travel = a little busier
    steps = 8 if busy else 4
    for j in range(steps):
        tt = t + j * (bar / steps)
        if tt >= end_t - 0.2 or (sil0 and sil0 <= tt < sil1): continue
        soft = 0.55 if (sil1 and tt >= sil1 and tt < sil1 + 4) else 1.0              # comes back softer after the silence
        root = ch[1] + 12
        m = root + PENTA[(j * 2 + k) % 5] + (12 if j % 4 == 3 else 0)
        put(marimba(hz(m), 1.4, (0.55 if j % 2 else 0.8) * soft), tt + rng.normal(0, 0.006), pan=0.25 * np.sin(j))
    t += bar; k += 1
# final chord under the end card, a little brighter
for i, m in enumerate([60, 64, 67, 72]): put(marimba(hz(m), 3.5, 0.6), end_t + 0.05 + i * 0.09, pan=(i - 1.5) * 0.15)
put(pad([hz(m) for m in [48, 55, 60, 64]], DUR - end_t), end_t)
f = int(1.0 * SR); out[-f:] *= np.linspace(1, 0, f)[:, None]
out /= max(1e-9, np.abs(out).max()) / 0.5
os.makedirs(os.path.join(ROOT, "public", slug), exist_ok=True)
sf.write(os.path.join(ROOT, "public", slug, "music.wav"), out.astype(np.float32), SR, subtype="FLOAT")
print(f"music.wav {DUR:.1f}s, {BPM} BPM, silence {sil0 and round(sil0,2)}–{sil1 and round(sil1,2)}s")
