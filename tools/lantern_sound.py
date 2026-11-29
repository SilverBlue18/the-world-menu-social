"""Sound for the paper-LIGHTBOX videos (night paper theatre), all synthesised in numpy, nothing downloaded.
Same event list as the picture (story.json). The cartoon cues are mapped to gentler ones (boing → chime, stinger → swell,
sad trombone → falling bells, slide whistle → harp glissando); the foley engine itself is reused from cartoon_sound.py.
Music: a LIGHT plucked melody (Karplus-Strong, guzheng-like) over a soft pad, 96 BPM, pentatonic; real stops before gags,
a sad minor bit for the fish, a chime arpeggio on the end card. Ambience: a quiet night (soft wind + far crickets).
usage: python3 tools/lantern_sound.py <slug> <story.json>   then   python3 tools/twm_mix.py <slug> --music -19 --amb -30"""
import os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, "cartoon_sound.py")).read().split("sfx = np.zeros(N)")[0]   # helpers + fx() only
NS = {"__file__": os.path.join(HERE, "cartoon_sound.py"), "__name__": "cartoon_fx"}; exec(_src, NS)
SR, ST, N, DUR = NS["SR"], NS["ST"], NS["N"], NS["DUR"]; fx, tt, hz, env, bp, lp, hp, noise = (NS[k] for k in ("fx", "tt", "hz", "env", "bp", "lp", "hp", "noise"))
slug = sys.argv[1]; rng = np.random.default_rng(11)

def bell(f, d=1.6, a=1.0):
    t = tt(d); return sum(w * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, w, k in ((1, 1, 2.0), (2.0, .35, 3.5), (3.01, .18, 5), (4.2, .08, 8))) * env(len(t), .002) * a
def pluck(f, d=1.4, a=.5, bright=.6):   # Karplus-Strong
    n = int(d * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p) * a; out = np.zeros(n)
    buf = lp(np.concatenate([buf, buf]), 2000 + 6000 * bright)[:p]
    for i in range(n): out[i] = buf[i % p]; buf[i % p] = .996 * .5 * (buf[i % p] + buf[(i + 1) % p])
    return out * env(n, .001, None, .05)
def soft(kind, p):
    if kind in ("boing", "xylo"): return bell(hz([84, 86, 88, 91, 93][p % 5] - 12), 1.2, .5)
    if kind in ("stinger", "tada"):
        y = np.zeros(int(2.2 * SR)); t = tt(2.2); pad = sum(np.sin(2 * np.pi * hz(m) * t) for m in (60, 64, 67, 72)) / 4 * np.minimum(1, t / .25) * np.exp(-t * 1.2) * .5
        y += pad; [y.__setitem__(slice(int(i * .06 * SR), int(i * .06 * SR) + int(1.6 * SR)), y[int(i * .06 * SR):int(i * .06 * SR) + int(1.6 * SR)] + bell(hz(m), 1.6, .35)) for i, m in enumerate((72, 76, 79, 84))]; return y
    if kind in ("slide_up", "slide_down", "zip"):
        ms = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81]; ms = ms if kind == "slide_up" else ms[::-1]; y = np.zeros(int(1.3 * SR))
        for i, m in enumerate(ms): s = pluck(hz(m), .9, .35); o = int(i * .035 * SR); y[o:o + len(s)] += s
        return y
    if kind == "wahwah":
        y = np.zeros(int(1.6 * SR))
        for i, m in enumerate((76, 74, 72, 69)): s = bell(hz(m), 1.0, .5); o = int(i * .18 * SR); y[o:o + len(s)] += s
        return y
    g = {"burp": .5, "slap": .6, "creak": .6, "chomp": .7}.get(kind, 1.0)
    return fx(kind, p) * g
sfx = np.zeros(N)
for t0, kind, gdb, p in ST["sfx"]:
    x = soft(kind, int(p)) * 10 ** (gdb / 20); i = int(t0 * SR); x = x[: max(0, N - i)]; sfx[i:i + len(x)] += x

# ———— music: plucked pentatonic arpeggios over a pad ————
BPM = ST["bpm"]; beat = 60 / BPM; mus = np.zeros(N + 2 * SR)
def put(x, t0):
    i = int(t0 * SR); x = x[: max(0, len(mus) - i)]; mus[i:i + len(x)] += x
CH = [(48, [60, 64, 67, 72]), (45, [57, 60, 64, 69]), (41, [57, 60, 65, 69]), (43, [55, 59, 62, 67])]     # C | Am | F | G
MEL = [[76, None, 79, None, 81, 79, None, 76], [72, None, 76, None, 74, None, 72, None], [69, None, 72, 74, None, 72, None, 69], [67, None, 71, None, 74, None, None, None]]
sad0, sad1 = ST["music"]["sad"]; endc = ST["music"]["endChord"]; t = 0.0; bar = 0
while t < endc - .05:
    if t + 4 * beat > sad0 and t < sad1:
        if t >= sad0 - .05:
            for j, m in enumerate((69, 67, 64, 62)): put(pluck(hz(m), 1.6, .3, .3), t + j * beat)
            tp = tt(4 * beat); put(sum(np.sin(2 * np.pi * hz(m) * tp) for m in (45, 52, 57)) / 3 * np.minimum(1, tp / .5) * np.minimum(1, (4 * beat - tp) / .5) * .12, t)
        t += 4 * beat; bar += 1; continue
    root, ch = CH[bar % 4]; tp = tt(4 * beat + .3)
    put(sum(np.sin(2 * np.pi * hz(m) * tp + .2 * np.sin(2 * np.pi * .3 * tp)) for m in [root] + ch[:3]) / 4 * np.minimum(1, tp / .6) * np.minimum(1, (4 * beat + .3 - tp) / .6) * .14, t)
    for k in range(8):
        tk = t + k * beat / 2
        if tk >= endc - .05: break
        put(pluck(hz(ch[[0, 1, 2, 3, 2, 1, 2, 3][k]]), 1.2, .22, .5), tk + rng.normal(0, .004))
        m = MEL[bar % 4][k]
        if m and bar % 2 == 0: put(pluck(hz(m), 1.4, .3, .7), tk)
        if m and bar % 2 == 1 and k < 4: put(bell(hz(m), 1.2, .12), tk)
    t += 4 * beat; bar += 1
for i, m in enumerate((60, 64, 67, 72, 76)): put(pluck(hz(m), 2.5, .35, .6), endc + i * .07)
ec = ST["shots"][-1][0] + .9
for i, m in enumerate((72, 76, 79, 84, 88)): put(bell(hz(m), 2.4, .3), ec + i * .12)
tp = tt(3.0); put(sum(np.sin(2 * np.pi * hz(m) * tp) for m in (48, 55, 64)) / 3 * np.minimum(1, tp / .4) * np.exp(-tp * .6) * .2, ec)
mus = mus[:N]
for a, b in ST["music"]["stops"]:
    i0, i1 = int(a * SR), int(b * SR); r = int(.03 * SR); mus[i0 - r:i0] *= np.linspace(1, 0, r); mus[i0:i1] = 0
f = int(1.2 * SR); mus[-f:] *= np.linspace(1, 0, f)
# ———— ambience: a quiet night ————
amb = lp(rng.normal(0, 1, N), 600) * .3 * (1 + .4 * np.sin(2 * np.pi * .07 * np.arange(N) / SR))
for c0 in np.arange(.5, DUR, 1.7):
    for k in range(3):
        tc = c0 + k * .11 + rng.random() * .05; s = np.sin(2 * np.pi * 4300 * tt(.06)) * (np.sin(2 * np.pi * 60 * tt(.06)) > 0) * env(int(.06 * SR), .005, .03) * .08; i = int(tc * SR); s = s[: max(0, N - i)]; amb[i:i + len(s)] += s
out = os.path.join(os.path.dirname(HERE), "public", slug); os.makedirs(out, exist_ok=True)
for name, x in (("sfx", sfx), ("music", mus), ("amb", amb)):
    x = x / (np.abs(x).max() + 1e-9) * .5; sf.write(os.path.join(out, f"{name}.wav"), np.stack([x, x], 1).astype(np.float32), SR, subtype="FLOAT")
print(f"lantern sound: {len(ST['sfx'])} cues, {BPM} BPM, {DUR}s")
