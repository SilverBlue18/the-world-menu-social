"""Sound for the 1930s cartoon videos (rubber-hose style), all synthesised in numpy, nothing downloaded.
Reads the SAME event list as the picture (story.json): sfx cues, shot times, music stops.
Writes public/<slug>/sfx.wav (cartoon foley), music.wav (a LIGHT ragtime piano, 120 BPM, stops before gags,
a sad bit for the fish, "shave and a haircut" on the end card) and amb.wav (soft projector + film crackle).
Music and foley get an "optical soundtrack" ageing (band-limit + soft saturation); the voice stays clean.
usage: python3 tools/cartoon_sound.py <slug> <story.json>   then   python3 tools/twm_mix.py <slug> --music -20 --amb -26"""
import json, os, sys
import numpy as np, soundfile as sf
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
slug, sp = sys.argv[1], sys.argv[2]
ST = json.load(open(os.path.join(ROOT, sp)))
SR = 48000; DUR = ST["dur"]; N = int(DUR * SR)
rng = np.random.default_rng(7)
tt = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def env(n, a=.005, d=None, rel=.02):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4))
    if d: e *= np.exp(-t / d)
    r = int(rel * SR); e[-r:] *= np.linspace(1, 0, r) if r and r < n else 1
    return e
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x)
def sweep(f0, f1, d, expo=True):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) if expo else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def saw(f, d, nh=12):
    t = tt(d); f = np.broadcast_to(f, t.shape) if np.ndim(f) else np.full(t.shape, f); ph = 2 * np.pi * np.cumsum(f) / SR
    return sum(np.sin(k * ph) / k * (k * f.mean() < 9000) for k in range(1, nh + 1))
def noise(d): return rng.normal(0, 1, int(d * SR))
def brass(m, d, wah=0.0, vib=0.0):
    t = tt(d); f = hz(m) * (1 + vib * .012 * np.sin(2 * np.pi * 5.5 * t))
    x = saw(f, d, 14); cut = 900 + 2200 * (wah * (0.5 - 0.5 * np.cos(2 * np.pi * t / max(d, .05))) if wah else 1)
    y = np.zeros_like(x); blk = 480
    for i in range(0, len(x), blk):
        c = float(np.mean(np.atleast_1d(cut)[i:i + blk])) if np.ndim(cut) else cut
        y[i:i + blk] = lp(x[max(0, i - 2000):i + blk], min(c, 9000))[-len(x[i:i + blk]):]
    return y * env(len(y), .02, None, .06)

# ———————— foley ————————
def fx(kind, p=0):
    if kind == 'stinger':
        x = sum(brass(m, .55) for m in (60, 64, 67, 72)) * .35
        cr = hp(noise(1.0), 3500) * env(int(SR), .002, .35) * .5; k = sweep(120, 45, .18) * env(int(.18 * SR), .002, .07)
        y = np.zeros(int(SR)); y[:len(x)] += x; y += cr; y[:len(k)] += k; return y
    if kind == 'sparkle':
        y = np.zeros(int(.6 * SR))
        for i, f in enumerate([2093, 2637, 3136, 3520, 4186, 5274]):
            s = np.sin(2 * np.pi * f * tt(.16) * (1 + .004 * np.sin(2 * np.pi * 30 * tt(.16)))) * env(int(.16 * SR), .002, .05); o = int(i * .045 * SR); y[o:o + len(s)] += s * .4
        return y
    if kind == 'hiccup': return (bp(noise(.12), 800, 2600) * .6 + sweep(300, 640, .12)) * env(int(.12 * SR), .004, .05)
    if kind == 'pop': return (sweep(700, 140, .06) + hp(noise(.06), 1500) * .4) * env(int(.06 * SR), .001, .018)
    if kind in ('slide_up', 'slide_down', 'zip'):
        d = .3 if kind == 'zip' else .5; f0, f1 = (480, 1900) if kind == 'slide_up' else (1700, 300)
        t = tt(d); f = f0 * (f1 / f0) ** (t / d) * (1 + .01 * np.sin(2 * np.pi * 7 * t)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .08 * bp(noise(d), 800, 4000)
        return x * env(len(x), .02, None, .08) * .7
    if kind == 'boing':
        d = .7; t = tt(d); f0 = [170, 210, 250][p % 3]; f = f0 * (1 + .55 * np.exp(-t * 5) * np.sin(2 * np.pi * 17 * t)) * (1 + .4 * t)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(int(d * SR), .002, .25)
    if kind == 'whoosh':
        d = .5; x = noise(d); y = np.zeros_like(x); blk = 600
        for i in range(0, len(x), blk): c = 300 + 2200 * np.sin(np.pi * i / len(x)); y[i:i + blk] = bp(x[max(0, i - 3000):i + blk], c * .6, c * 1.5)[-len(x[i:i + blk]):]
        return y * np.sin(np.pi * np.arange(len(y)) / len(y)) * .6
    if kind == 'ding':
        f = [1318, 1568][p % 2]; t = tt(1.4); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * dd) for r, a, dd in ((1, 1, 2.2), (2.76, .4, 4), (5.4, .2, 7), (8.93, .08, 11))) * env(len(t), .001) * .5
    if kind == 'woodblock':
        f = [880, 1180][p % 2]; t = tt(.09); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 55) + bp(noise(.09), 1500, 5000) * np.exp(-t * 200) * .4)
    if kind == 'bubbles':
        y = np.zeros(int(1.0 * SR))
        for i in range(9):
            b = sweep(380 + rng.random() * 300, 1100 + rng.random() * 500, .045) * env(int(.045 * SR), .002, .015); o = int((i * .1 + rng.random() * .04) * SR); y[o:o + len(b)] += b * .5
        return y
    if kind == 'plop':
        f0 = [260, 300, 340][p % 3]
        return np.concatenate([sweep(f0, f0 * 3.2, .07) * env(int(.07 * SR), .002, .03), np.zeros(int(.09 * SR))]) + np.concatenate([sweep(110, 60, .1) * env(int(.1 * SR), .002, .03), np.zeros(int(.06 * SR))]) * .6
    if kind == 'burp':
        d = .5; t = tt(d); f = 105 * (1 - .25 * t / d) * (1 + .3 * (rng.random(len(t)) - .5) * 0); x = saw(f, d, 20) * (1 + .6 * np.sin(2 * np.pi * 14 * t))
        return bp(x, 250, 900) * env(len(x), .02, None, .1) * 1.4
    if kind == 'tada':
        a = sum(brass(m, .14) for m in (55, 59, 62, 65)) * .3; b = sum(brass(m, .9, vib=1) for m in (60, 64, 67, 72)) * .32
        y = np.zeros(int(1.2 * SR)); y[:len(a)] += a; o = int(.2 * SR); y[o:o + len(b)] += b; return y
    if kind == 'slurp':
        d = .42; x = noise(d); t = tt(d); y = np.zeros_like(x); blk = 600
        for i in range(0, len(x), blk): c = 1600 - 1000 * i / len(x); y[i:i + blk] = bp(x[max(0, i - 3000):i + blk], c * .7, c * 1.3)[-len(x[i:i + blk]):]
        return y * (.5 + .5 * np.sin(2 * np.pi * 24 * t)) * env(len(y), .02, None, .08) * .8
    if kind == 'creak':
        d = .38; t = tt(d); f = 46 + 18 * np.sin(2 * np.pi * 3 * t); x = saw(f, d, 40); return bp(x, 700, 2200) * env(len(x), .02, None, .08) * 1.6
    if kind == 'flutter':
        d = 1.3; t = tt(d); return bp(noise(d), 1800, 5200) * (np.sin(2 * np.pi * 19 * t) > .2) * env(int(d * SR), .05, None, .3) * .35
    if kind == 'wahwah':
        y = np.zeros(int(1.1 * SR)); o = 0
        for m, d in ((58, .15), (57, .15), (56, .15), (55, .5)):
            x = brass(m - 12, d, wah=1, vib=1 if d > .3 else 0) * .7; y[o:o + len(x)] += x; o += int((d + .03) * SR)
        return y
    if kind == 'slap': return (lp(noise(.08), 3000) + sweep(160, 70, .08) * .8) * env(int(.08 * SR), .001, .02)
    if kind == 'xylo':
        f = hz([84, 86, 88, 91, 93][p % 5]); t = tt(.45); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * dd) for r, a, dd in ((1, 1, 9), (3.93, .3, 22), (9.2, .1, 40))) * env(len(t), .001) * .6
    if kind == 'rain':
        y = np.zeros(int(1.1 * SR))
        for i in range(46):
            c = bp(noise(.03), 1800 + rng.random() * 1500, 4200 + rng.random() * 1500) * env(int(.03 * SR), .001, .008); o = int((.15 + rng.random() * .85) * SR); y[o:o + len(c)] += c * (.4 + rng.random() * .4)
        return y
    if kind == 'chomp':
        y = np.zeros(int(.3 * SR))
        for o in (0, .11): c = bp(noise(.07), 900, 4000) * env(int(.07 * SR), .002, .02) + sweep(140, 70, .07) * env(int(.07 * SR), .002, .03) * .6; i = int(o * SR); y[i:i + len(c)] += c
        return y
    if kind == 'kiss': return np.concatenate([bp(noise(.05), 1500, 3500) * env(int(.05 * SR), .002, .02) * .5, sweep(1300, 600, .08) * env(int(.08 * SR), .002, .03)])
    if kind == 'harp':
        y = np.zeros(int(1.2 * SR))
        for i, m in enumerate([60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86]):
            f = hz(m); t = tt(.7); s = sum(a * np.sin(2 * np.pi * f * k * t) for k, a in ((1, 1), (2, .35), (3, .12))) * np.exp(-t * 4.5) * env(len(t), .002); o = int(i * .04 * SR); y[o:o + len(s)] += s * .25
        return y
    raise ValueError(kind)

sfx = np.zeros(N)
for t0, kind, gdb, p in ST["sfx"]:
    x = fx(kind, int(p)) * 10 ** (gdb / 20); i = int(t0 * SR); x = x[: max(0, N - i)]; sfx[i:i + len(x)] += x

# ———————— light ragtime piano (120 BPM, swing) ————————
def piano(m, d, vel=.6):
    f = hz(m); t = tt(d + .25); B = .0004; y = np.zeros_like(t)
    for n in range(1, 9):
        fn = n * f * np.sqrt(1 + B * n * n)
        if fn > 12000: break
        dec = (1.1 + .55 * n) * (f / 262) ** .5
        y += (1 / n ** 1.25) * (np.sin(2 * np.pi * fn * t) + .6 * np.sin(2 * np.pi * fn * 1.0007 * t)) * (np.exp(-t * dec) * .7 + .3 * np.exp(-t * dec * .25))
    y += hp(noise(len(t) / SR), 2000) * np.exp(-t * 300) * .05
    e = np.ones_like(t); r = int(.25 * SR); e[-r:] = np.exp(-np.linspace(0, 6, r)); e[:int(.002 * SR)] = np.linspace(0, 1, int(.002 * SR))
    return y * e * vel * (1.0 - .35 * (m > 72))
mus = np.zeros(N + SR * 2)
def put(x, t0):
    i = int(t0 * SR); x = x[: max(0, len(mus) - i)]; mus[i:i + len(x)] += x
beat = 60 / ST["bpm"]; sw = lambda k: k * beat / 2 + (beat * .1 if k % 2 else 0)        # swung eighths
PROG = [(48, [60, 64, 67]), (45, [61, 64, 67, 69]), (50, [60, 62, 66, 69]), (43, [59, 62, 65, 67])]   # C | A7 | D7 | G7
MEL = [[76, None, 79, 76, None, 74, 72, None], [73, None, 76, None, 79, 76, None, None], [74, None, 78, 81, None, 78, 74, None], [79, None, 77, 74, None, 71, 74, None]]
sad0, sad1 = ST["music"]["sad"]; endc = ST["music"]["endChord"]
t = 0.0; bar = 0
while t < endc - .05:
    if sad0 - 4 * beat < t < sad1 and t + 4 * beat > sad0:
        if t >= sad0 - .01:
            for j, m in enumerate([69, 67, 65, 64]): put(piano(m, beat * .95, .32) + piano(m - 24, beat * .95, .18), t + j * beat)
        t += 4 * beat; bar += 1; continue
    root, ch = PROG[bar % 4]
    for b in range(4):
        tb = t + b * beat
        if tb >= endc - .05: break
        if b % 2 == 0: put(piano(root - (0 if b == 0 else -7 if bar % 2 else 0), beat * .9, .42), tb)
        else:
            for m in ch: put(piano(m, beat * .45, .16), tb)
    for k, m in enumerate(MEL[bar % 4]):
        if m and t + sw(k) < endc - .05 and (bar % 8) not in (3, 7) or (m and k < 4 and t + sw(k) < endc - .05):
            put(piano(m, beat * .45, .2), t + sw(k))
    t += 4 * beat; bar += 1
# final chord, then "shave and a haircut — two bits" on the end card
for i, m in enumerate([48, 60, 64, 67, 72]): put(piano(m, 1.6, .35), endc + i * .02)
ec = ST["shots"][-1][0] + .9
for (m, d) in [(72, 0), (67, .25), (67, .375), (69, .5), (67, .75), (None, 1.0), (71, 1.25), (72, 1.5)]:
    if m: put(piano(m, .3, .36) + piano(m - 12, .3, .2), ec + d)
for m in (48, 55, 64): put(piano(m, .8, .2), ec + 1.5)
mus = mus[:N]
for a, b in ST["music"]["stops"]:                       # band stops: true silence, tails included
    i0, i1 = int(a * SR), int(b * SR); r = int(.02 * SR); mus[i0 - r:i0] *= np.linspace(1, 0, r); mus[i0:i1] = 0
f = int(1.2 * SR); mus[-f:] *= np.linspace(1, 0, f)

# ———————— optical soundtrack ageing (music + foley only) ————————
def age(x, drive=1.4):
    y = bp(x, 110, 6200, 2); y = np.tanh(drive * y / (np.abs(y).max() + 1e-9)) / np.tanh(drive); return y
sfx, mus = age(sfx, 1.2), age(mus, 1.5)
# ———————— ambience: projector gate clatter + film crackle + hiss ————————
amb = lp(rng.normal(0, 1, N), 5000) * .02
clk = np.zeros(N); clk[::SR // 24] = 1; amb += bp(np.convolve(clk, np.exp(-np.arange(200) / 30), 'same'), 300, 2500) * .25
cr = (rng.random(N) > .9994) * rng.normal(0, 1, N); amb += hp(cr, 1200) * .6
out = os.path.join(ROOT, "public", slug); os.makedirs(out, exist_ok=True)
for name, x in (("sfx", sfx), ("music", mus), ("amb", amb)):
    x = x / (np.abs(x).max() + 1e-9) * .5; sf.write(os.path.join(out, f"{name}.wav"), np.stack([x, x], 1).astype(np.float32), SR, subtype="FLOAT")
print(f"sfx {len(ST['sfx'])} cues, music {ST['bpm']} BPM, stops {ST['music']['stops']}, {DUR}s")
