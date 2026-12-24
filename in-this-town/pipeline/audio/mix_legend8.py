"""Score + sound design for "Town Legends #8: The Mitten Tree".

Usage: venv/bin/python audio/mix_legend8.py render/ep/legend8/build
Writes <build>/mix.wav (48 kHz stereo).
Original music in F major: a gentle 3/4 waltz for the mitten tree (pizzicato oom-pah-pah, the tune on a celesta, music
box or glockenspiel, sleigh bells for the kids); a pop and a glint when a pair appears; a curious D-minor tiptoe for the
mystery and the dark morning; Theo's three-note motif and three falling "bonks" for his lost mitten; a glock ding at five
o'clock; a held, still high note for "nothing, just snow"; a warm bobbing celesta for the little light; a quick
pizzicato hurry for the boots, Dad and the run; a harp for Mrs. Pell; the waltz on an old-film glock for the crosswalk and
her corner; her tender music-box theme for the cottage (faster as she knits); two mismatched plinks for the pair; a
big warm chord for "Theo loved them"; the whole waltz with sleigh bells for the town's tree; and a soft music-box waltz
and a twinkle for the new pair with the yellow star.
Sounds: a snowy park (soft wind, a quiet town, a far bird), snow steps, kids laughing, a crowd murmur, warm breath on a
bare hand, the bedroom clock, winding an alarm clock, binoculars, boots, a snoring dad, the front door, the lantern's
creaky handle, the crossing guard's whistle, kids crossing, a mitten dropping in the snow, a wash tub sloshing, the fire
crackling, knitting needles clicking, teeth chattering, pops, sparkles.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/legend8/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D); past = Mix(D)
N = None

# ---- instruments ----
_pl = {}
def pz(f, d=0.5, bright=0.35):
    k = (round(f, 2), d, bright)
    if k not in _pl: _pl[k] = pluck(f, d, bright)
    return _pl[k]

def celesta(f, d=1.2):
    return ov(music_box(f, d) * 0.8, bell(f * 2, d * 0.5, partials=((1, 1.0, 4), (3.0, 0.2, 8))) * 0.15)

def glock(f, d=1.0):
    return ov(music_box(f, d) * 0.7, bell(f * 2, d * 0.6, partials=((1, 1.0, 3), (2.76, 0.3, 6))) * 0.25)

def flute(f, d, vib=5.0, bright=2600):
    """a breathy wooden flute"""
    t = tvec(d)
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.006 * np.sin(2 * np.pi * vib * t) * np.clip((t - 0.12) / 0.25, 0, 1))) / SR
    x = np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.07 * np.sin(3 * ph)
    x = x + bp(noise(d), max(200, f * 0.9), min(f * 3.2, 9000)) * 0.08
    return lp(x, bright) * env_adsr(len(t), 0.05, 0.12, 0.85, 0.16)

def reed(f, d, bright=1800, vib=5.0):
    t = tvec(d)
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.004 * np.sin(2 * np.pi * vib * t) * np.clip(t / 0.25, 0, 1))) / SR
    x = np.sin(ph) + 0.45 * np.sin(3 * ph) + 0.22 * np.sin(5 * ph) + 0.1 * np.sin(7 * ph) + 0.35 * np.sin(2 * ph)
    return lp(x, bright) * env_adsr(secs(d), 0.04, 0.1, 0.8, 0.12)

def strings(names, d, cutoff=1600, a=0.6, r=0.9, tr=0):
    x = pad([midi(nm(n)) * 2 ** (tr / 12) for n in names], d, cutoff=cutoff, a=a, r=r, detune=0.008, voices=4)
    t = tvec(len(x) / SR)
    return x * (0.85 + 0.15 * np.sin(2 * np.pi * 5.2 * t))[:len(x)]

def brass(f, d, bright=2200):
    x = saw(f, d) * 0.5 + saw(f * 1.004, d) * 0.35 + saw(f * 0.5, d) * 0.25
    return lp(x, bright) * env_adsr(secs(d), 0.04, 0.12, 0.75, 0.15)

def stab(names, d=0.3, bright=2400, tr=0):
    return ov(*[brass(midi(nm(n)) * 2 ** (tr / 12), d, bright) for n in names])

def harp_gliss(t0, notes, gain, step=0.05, pan=0.0, mix=None):
    for k, n_ in enumerate(notes): (mix or music).add(pz(midi(nm(n_)), 1.2, 0.6), t0 + k * step, gain, pan + (k / max(1, len(notes) - 1) - 0.5) * 0.6)

def woodblock(hi=True):
    t = tvec(0.09); f = 1650 if hi else 1150
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 70) + np.sin(2 * np.pi * f * 2.3 * t) * np.exp(-t * 110) * 0.3
    return x + hp(noise(0.09), 2500) * np.exp(-t * 300) * 0.3

def shaker(seed=0):
    r = np.random.default_rng(seed); t = tvec(0.07)
    return hp(r.normal(0, 1, len(t)), 5000) * np.exp(-t * 70) * np.minimum(1, t / 0.008)

def slide_down(d=0.5, f0=1300, f1=450):
    t = tvec(d); f = f0 * (f1 / f0) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_adsr(len(t), 0.02, 0.05, 0.9, 0.1) * (1 + 0.1 * np.sin(2 * np.pi * 7 * t))

# ---- sounds ----
def laugh(d=0.9, seed=0, lo=150, hi=260, rate=(4.5, 6.0)):
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    rt = r.uniform(*rate); f0 = r.uniform(lo, hi)
    pulses = np.clip(np.sin(2 * np.pi * rt * t), 0, 1) ** 2
    x = bp(r.normal(0, 1, n), 300, 1600 if hi < 300 else 3000) * pulses * 0.8
    x += np.sin(2 * np.pi * (f0 + 20 * np.sin(2 * np.pi * rt * t)) * t) * pulses * 0.35
    return fade(x * np.exp(-t / d * 1.2), 0.03, 0.2)

def giggle(d=0.8, seed=0):
    return laugh(d, seed, 360, 520, (6.5, 8.0))

def crowd(d, seed=0, level=1.0, laughs=True, kids=False):
    r = np.random.default_rng(seed); n = secs(d)
    x = bp(r.normal(0, 1, n), 250, 2400 if not kids else 3800); am = lp(r.normal(0, 1, n), 6)
    x *= 0.55 + 0.45 * am / (np.abs(am).max() + 1e-9)
    t = 0.2
    while laughs and t < d - 0.8:
        i = secs(t); lg = (giggle if kids and r.random() < 0.6 else laugh)(r.uniform(0.6, 1.1), int(r.integers(0, 999)))
        x[i:i + len(lg)] += lg[:n - i] * r.uniform(0.6, 1.4); t += r.uniform(0.5, 1.4)
    return fade(x * level / (np.abs(x).max() + 1e-9), 0.3, 0.4)

def cheer(d=2.5, seed=0):
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    env = np.minimum(1, t / 0.12) * np.exp(-t / (d * 0.55))
    x = bp(r.normal(0, 1, n), 350, 3200) * env
    for k in range(6):
        lg = (giggle if k % 2 else laugh)(r.uniform(0.8, 1.5), seed * 10 + k); i = secs(r.uniform(0, 0.5)); x[i:i + len(lg)] += lg[:n - i] * 0.7
    return fade(x / (np.abs(x).max() + 1e-9), 0.01, 0.4)

def ooh(d=1.6, seed=0, gasp=False, kids=False):
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR; x = np.zeros(n)
    lo, hi = (300, 520) if kids else (150, 340)
    for k in range(14):
        f0 = r.uniform(lo, hi); dl = r.uniform(0, 0.12)
        f = f0 * (1 + (0.12 if gasp else 0.06) * np.exp(-np.maximum(0, t - dl) * 3)) * (1 + 0.006 * np.sin(2 * np.pi * r.uniform(4, 6) * t))
        ph = np.cumsum(f) / SR; s = 2 * (ph - np.floor(ph + 0.5))
        x += np.roll(s, secs(dl)) * r.uniform(0.6, 1.0)
    x = bp(x, lo * 1.4, 1100 if kids else (800 if not gasp else 1300))
    env = np.minimum(1, t / (0.06 if gasp else 0.3)) * np.exp(-t / (d * (0.3 if gasp else 0.55)))
    x = x * env + bp(r.normal(0, 1, n), 600, 3500) * env * (0.6 if gasp else 0.15)
    return fade(x / (np.abs(x).max() + 1e-9), 0.01, 0.25)

def crackle(d, seed=0, rate=60):
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    for _ in range(int(d * rate)):
        i = r.integers(0, max(1, n - 300)); c = r.normal(0, 1, 240) * np.exp(-np.arange(240) / 30)
        x[i:i + 240] += bp(c, 1500, 7000) * r.uniform(0.2, 1.0)
    return x

def traffic(d, seed=0):
    r = np.random.default_rng(seed); n = secs(d)
    x = lp(r.normal(0, 1, n), 220) * 0.5
    tt = r.uniform(1, 4)
    while tt < d - 3:
        car = fade(bp(r.normal(0, 1, secs(3.0)), 200, 1400) * np.sin(np.pi * np.linspace(0, 1, secs(3.0))) ** 2, 0.1, 0.1)
        i = secs(tt); x[i:i + len(car)] += car[:n - i] * r.uniform(0.4, 0.9); tt += r.uniform(4, 9)
    return x / (np.abs(x).max() + 1e-9)

def flutter(d, seed=0, rate=13):
    """a kite's sail flapping in the wind"""
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    jit = np.cumsum(lp(r.normal(0, 1, n), 3)) / SR * 40
    mod = (0.5 + 0.5 * np.sin(2 * np.pi * rate * t + jit)) ** 4
    gust = 0.45 + 0.55 * (lambda g: (g - g.min()) / (np.ptp(g) + 1e-9))(lp(r.normal(0, 1, n), 1.2))
    x = bp(r.normal(0, 1, n), 220, 3200) * mod * gust + bp(r.normal(0, 1, n), 120, 600) * gust * 0.25
    return fade(x / (np.abs(x).max() + 1e-9), 0.2, 0.3)

def dong(f=164.8, d=3.2):
    """the town-hall bell"""
    x = bell(f, d, partials=((0.5, 0.6, 0.6), (1, 1.0, 0.8), (1.19, 0.5, 1.1), (1.5, 0.45, 1.3), (2.0, 0.5, 1.6), (2.52, 0.25, 2.2), (3.0, 0.2, 2.8)))
    return ov(x, soft_kick(0.3, 90, 50) * 0.25)

def click(seed=0):
    r = np.random.default_rng(seed); t = tvec(0.04)
    return hp(r.normal(0, 1, len(t)), 2500) * np.exp(-t * 350) + np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 260) * 0.4

def zoom(d=0.35, up=True):
    """the binoculars focusing: a tiny geared whirr"""
    t = tvec(d); f = (900 if up else 1400) * (1.6 if up else 0.65) ** (t / d)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + bp(noise(d), 2000, 7000) * 0.4
    return lp(x, 5000) * env_adsr(len(t), 0.02, 0.05, 0.8, 0.08)

# ---- the cuts (the same formulas as the shot list) ----
tGrow = w('n01', 7); t2 = w('n01', 5) - 0.1; t3 = ls('n02') - 0.1; t4 = w('n02', 13) - 0.1; t5 = w('n02', 16) - 0.1
tWarmG = w('n02', 17); t6 = ls('n03') - 0.1; tShrug = w('n03', 5); t7 = ls('n04') - 0.1
LOST = [w('n04', 8), w('n04', 9), w('n04', 10)]; tBlow = w('n04', 11)
t8 = ls('n05') - 0.1; tSet = w('n05', 5); tFive = w('n05', 9); t9 = w('n05', 10) - 0.1; tBino = w('n05', 20) - 0.25
t10 = ls('n06') - 0.1; t11 = ls('n07') - 0.1; t12 = w('n07', 6) - 0.1; t13 = ls('n08') - 0.1; t14 = w('n08', 5) - 0.1
tDadUp = w('n08', 7); t15 = w('n08', 9) - 0.1; t16 = ls('n09') - 0.1; tPell = w('n09', 5); t17 = w('n09', 6) - 0.1; t18 = w('n09', 10) - 0.1
t19 = ls('p1') - 0.1; t20 = ls('n10') - 0.1; tDrop = ls('n10') + 0.5; tPick = w('n10', 6); t21 = w('n10', 12) - 0.1; t22 = w('n10', 16) - 0.1
t23 = ls('n11') - 0.1; t24 = w('n11', 7) - 0.1; tKnit1 = w('n11', 12); t25 = ls('t1') - 0.1; t26 = ls('p2') - 0.1; tTake = w('p2', 0) + 0.1
t27 = ls('n12') - 0.1; tLoved = w('n12', 5); t28 = ls('n13') - 0.1; t29 = w('n13', 14) - 0.1; tWarm = w('n13', 16) + 0.05
t30 = ls('n14') - 0.1; t31 = w('n14', 7) - 0.1; tStar = w('n14', 11)
END = le('n14') + 0.3

# ---- winter sounds ----
def sleigh(seed=0):
    """one shake of little sleigh bells"""
    r = np.random.default_rng(seed); x = np.zeros(secs(0.4))
    for k in range(5):
        f = r.uniform(3800, 5200); b = bell(f, 0.3, partials=((1, 1.0, 14), (1.5, 0.4, 18), (2.2, 0.2, 24)))
        i = secs(r.uniform(0, 0.05)); x[i:i + len(b)] += b[:len(x) - i] * r.uniform(0.4, 1.0)
    return x + hp(r.normal(0, 1, len(x)), 6000) * np.exp(-tvec(0.4) * 30) * 0.2

def snow_step(seed=0):
    r = np.random.default_rng(seed)
    return ov(bp(r.normal(0, 1, secs(0.11)), 900, 5000) * np.exp(-tvec(0.11) * 30) * 0.8, step_sound(seed, True) * 0.4)

def splash(d=0.5, seed=0):
    r = np.random.default_rng(seed)
    return fade(bp(r.normal(0, 1, secs(d)), 500, 6000) * np.exp(-tvec(d) * 6), 0.005, 0.1)

def slosh(d, seed=0, rate=2.2):
    """hands washing in a tub: a rhythmic swish of water and the odd bubble"""
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    env = (0.5 + 0.5 * np.sin(2 * np.pi * rate * t)) ** 2
    x = bp(r.normal(0, 1, n), 400, 4000) * env * 0.7
    for _ in range(int(d * 7)):
        b = glide(r.uniform(400, 700), r.uniform(900, 1600), 0.05) * np.hanning(secs(0.05)); i = int(r.integers(0, max(1, n - len(b))))
        x[i:i + len(b)] += b * r.uniform(0.2, 0.5)
    return fade(x / (np.abs(x).max() + 1e-9), 0.1, 0.2)

def needles(d, seed=0, rate=6.5):
    """knitting needles clicking"""
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n); tt = 0.02
    while tt < d - 0.05:
        t = tvec(0.03); c = np.sin(2 * np.pi * r.uniform(2600, 3400) * t) * np.exp(-t * 220) + hp(r.normal(0, 1, len(t)), 4000) * np.exp(-t * 300) * 0.4
        i = secs(tt); x[i:i + len(c)] += c[:n - i] * r.uniform(0.6, 1.0); tt += 1 / rate * r.uniform(0.8, 1.2)
    return x

def snore(d, seed=0, period=2.2):
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    ph = (t % period) / period; env = np.where(ph < 0.45, np.sin(np.pi * ph / 0.45), 0) ** 1.5
    buzz = np.sign(np.sin(2 * np.pi * (34 + 6 * ph) * t)) * 0.3 + lp(r.normal(0, 1, n), 700)
    return lp(buzz, 900) * env + bp(r.normal(0, 1, n), 300, 2000) * np.where(ph >= 0.5, np.sin(np.pi * (ph - 0.5) / 0.5), 0) * 0.15

def whistle(d=0.32, f=2900):
    """the crossing guard's whistle: a pea trill"""
    t = tvec(d); fm = f * (1 + 0.035 * np.sign(np.sin(2 * np.pi * 34 * t)))
    x = np.sin(2 * np.pi * np.cumsum(fm) / SR) + bp(noise(d), 2000, 6000) * 0.25
    return x * env_adsr(len(t), 0.01, 0.03, 0.9, 0.05)

def blow(d=0.5, seed=0):
    """warm breath on cold fingers"""
    r = np.random.default_rng(seed)
    return fade(bp(r.normal(0, 1, secs(d)), 300, 2500) * np.sin(np.pi * np.linspace(0, 1, secs(d))) ** 0.7, 0.02, 0.08)

def shiver(d=0.8, seed=0):
    """teeth chattering"""
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n); tt = 0.0
    while tt < d - 0.03:
        c = knock(True, int(r.integers(0, 99)))[:secs(0.03)] * 0.5; i = secs(tt); x[i:i + len(c)] += c[:n - i]; tt += r.uniform(0.045, 0.06)
    return hp(x, 1500)

def ring_alarm(d=0.6):
    """the old twin-bell alarm clock: a quick test ring"""
    t = tvec(d); hit = (np.sin(2 * np.pi * 22 * t) > 0).astype(float)
    x = bell(2300, d, partials=((1, 1.0, 6), (2.4, 0.5, 9))) * (0.5 + 0.5 * hit) + bell(2550, d, partials=((1, 1.0, 6), (2.6, 0.4, 9))) * (1 - hit) * 0.8
    return fade(x, 0.005, 0.15)

def wind_snow(d, seed=0):
    r = np.random.default_rng(seed); n = secs(d)
    g = lp(r.normal(0, 1, n), 0.7); g = 0.5 + 0.5 * (g - g.min()) / (np.ptp(g) + 1e-9)
    return fade(bp(r.normal(0, 1, n), 300, 2400) * g + lp(r.normal(0, 1, n), 200) * 0.4, 0.4, 0.5)

def boing(f0=220, f1=330, d=0.3):
    t = tvec(d); f = f0 + (f1 - f0) * (1 - np.exp(-t * 18)) + 25 * np.sin(2 * np.pi * 16 * t) * np.exp(-t * 6)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)

# ---- the themes (F major, a gentle 3/4 waltz) ----
W_CH = [('F2', ['A3', 'C4', 'F4']), ('D2', ['A3', 'D4', 'F4']), ('A#1', ['A#3', 'D4', 'F4']), ('C2', ['G3', 'C4', 'E4']),
        ('F2', ['A3', 'C4', 'F4']), ('A1', ['A3', 'C#4', 'E4']), ('A#1', ['A#3', 'D4', 'G4']), ('C2', ['A#3', 'C4', 'E4'])]
W_MEL = [[(0, 'C5', 2), (2, 'F5', 1)], [(0, 'A5', 2), (2, 'G5', 1)], [(0, 'F5', 1), (1, 'D5', 1), (2, 'F5', 1)], [(0, 'E5', 3)],
         [(0, 'C5', 2), (2, 'F5', 1)], [(0, 'C6', 2), (2, 'A5', 1)], [(0, 'A#5', 1), (1, 'G5', 1), (2, 'D5', 1)], [(0, 'E5', 2), (2, 'G5', 1)]]

def waltz(t0, t1, gain=0.05, bpm=132, lead='celesta', bells=False, counter=False, start=0, tr=0, mel=True, mix=None):
    """the mitten tree's waltz: pizzicato oom-pah-pah, the tune on a celesta (or music box / glock / flute)"""
    m = mix or music; q = 2 ** (tr / 12); beat = 60 / bpm; t = t0; k = start
    while t < t1 - 0.05:
        root, ch = W_CH[k % 8]; fr = [midi(nm(n)) * q for n in ch]
        for b in range(3):
            tt = t + b * beat
            if tt >= t1 - 0.02: break
            if b == 0: m.add(pz(midi(nm(root)) * q, 0.9, 0.35), tt, gain * 1.2, -0.15)
            else:
                for f in fr: m.add(pz(f, 0.45, 0.5), tt, gain * 0.16, 0.2)
            if bells: m.add(sleigh(k * 3 + b), tt, gain * (0.05 if b == 0 else 0.03), 0.4)
        if counter: m.add(strings(ch, min(3 * beat, t1 - t) + 0.4, 1500, 0.3, 0.5, tr=tr - 12), t, gain * 0.3)
        if mel:
            for (b, n_, ln) in W_MEL[k % 8]:
                tt = t + b * beat
                if tt >= t1 - 0.05: continue
                f = midi(nm(n_)) * q
                if lead == 'celesta': m.add(celesta(f, 1.4), tt, gain * 0.5, 0.15)
                elif lead == 'box': m.add(music_box(f, 1.8), tt, gain * 0.55, 0.15)
                elif lead == 'glock': m.add(glock(f, 1.1), tt, gain * 0.45, 0.2)
                else: m.add(flute(f, min(ln * beat * 0.95, t1 - tt) + 0.1), tt, gain * 0.3, 0.1)
                if lead == 'both': m.add(celesta(f, 1.4), tt, gain * 0.4, 0.2)
        t += 3 * beat; k += 1

def tiptoe(t0, t1, gain=0.05, bpm=96):
    """a curious D-minor tiptoe for the mystery (and the dark morning)"""
    beat = 60 / bpm; k = 0; t = t0
    line = ['D2', 'F2', 'A2', 'F2', 'G2', 'A#2', 'A2', 'C#2']; top = ['D3', 'F3', 'E3', 'A2']
    while t < t1 - 0.05:
        music.add(pz(midi(nm(line[k % 8])), 0.35, 0.4), t, gain * 1.3, -0.1)
        if k % 2 == 1: music.add(woodblock(True), t, gain * 0.1, 0.35)
        if k % 4 == 0: music.add(reed(midi(nm(top[(k // 4) % 4])), beat * 1.6, 1300), t, gain * 0.24, 0.2)
        t += beat; k += 1

def tender(t0, t1, gain=0.05, bpm=76, box=False, mix=None):
    """Mrs. Pell's kindness: a slow music box over warm strings"""
    m = mix or music; beat = 60 / bpm
    mel = ['C5', 'F5', 'A5', 'G5', 'F5', 'C5', 'D5', 'C5', 'A#4', 'C5', N, N, 'A4', 'C5', 'F5', 'E5', 'D5', 'A4', 'A#4', 'A4', 'G4', 'F4', N, N]
    chords = [['F2', 'A2', 'C3'], ['D2', 'F2', 'A2'], ['A#2', 'D3', 'F3'], ['C3', 'E3', 'G3']]
    t = t0; k = 0
    while t < t1 - 0.05:
        if k % 3 == 0: m.add(strings(chords[(k // 3) % 4], min(3 * beat, t1 - t) + 0.6, 1300, 0.5, 0.8), t, gain * 0.5)
        n_ = mel[k % len(mel)]
        if n_: m.add(music_box(midi(nm(n_)), 1.8) if box else celesta(midi(nm(n_)), 1.4), t, gain * 0.55, 0.15)
        t += beat; k += 1

def hurry(t0, t1, gain=0.05, bpm=150):
    """boots on, Dad up, out of the door: a quick bouncy pizzicato run with sleigh bells"""
    beat = 60 / bpm; t = t0; k = 0
    bass = ['F2', 'C3', 'D3', 'C3']; tune = ['C5', 'D5', 'F5', 'G5', 'A5', 'G5', 'F5', 'D5']
    while t < t1 - 0.05:
        music.add(pz(midi(nm(bass[(k // 2) % 4])), 0.35, 0.4), t, gain * 1.2, -0.15)
        music.add(pz(midi(nm(tune[k % 8])), 0.3, 0.6), t, gain * 0.35, 0.2)
        if k % 2 == 0: music.add(sleigh(k), t, gain * 0.05, 0.4)
        t += beat; k += 1

# ================= the score =================
# the legend: the waltz on the celesta, soft snow-light
music.add(strings(['F2', 'C3', 'F3', 'A3'], 2.4, 1400, 1.0, 0.8), 0.0, 0.02)
waltz(0.15, t6 - 0.05, gain=0.048, bpm=126, lead='celesta')
music.add(shimmer(1.2, 2794), tGrow - 0.05, 0.014)
for k, n_ in enumerate(['C6', 'F6', 'A6']): music.add(glock(midi(nm(n_)), 0.9), tGrow + k * 0.07, 0.016, 0.25)
# the kids run in: sleigh bells join; "always in pairs": two little glock notes; "warm and dry": a warm swell
waltz(t3, t6 - 0.05, gain=0.02, bpm=126, lead='glock', bells=True, mel=False, start=4)
for k, n_ in enumerate(['F5', 'F6']): music.add(glock(midi(nm(n_)), 0.8), t4 + 0.08 + k * 0.28, 0.018, -0.2 + 0.4 * k)
music.add(strings(['F3', 'A3', 'C4', 'F4'], 1.6, 1600, 0.4, 0.8), tWarmG - 0.1, 0.02)
# "nobody has ever seen who": the mystery tiptoe; the shrug: a question on the reed
tiptoe(t6, t7 - 0.05, gain=0.045, bpm=96)
music.add(reed(midi(nm('A3')), 0.25, 1400), tShrug, 0.014, 0.1)
music.add(reed(midi(nm('D4')), 0.4, 1400), tShrug + 0.28, 0.014, 0.1)
# Theo, who was eight: his three-note motif; lost x3: three falling "bonks"
music.add(strings(['F2', 'C3', 'A3'], t8 - t7 + 0.3, 1300, 0.4, 0.5), t7, 0.018)
for k, n_ in enumerate(['C5', 'F5', 'A5']): music.add(glock(midi(nm(n_)), 1.0), w('n04', 0) - 0.04 + k * 0.13, 0.02, 0.2)
for k, tt in enumerate(LOST): music.add(boing(330 - k * 40, 220 - k * 30, 0.3), tt, 0.012, 0.0)
music.add(reed(midi(nm('F3')), 0.6, 1100), tBlow + 0.1, 0.01, 0.1)
# that night: the dark morning: a hush with the clock; set for five: a ding on the glock
tiptoe(t8, t9 - 0.05, gain=0.03, bpm=88)
music.add(glock(midi(nm('A6')), 1.2), tFive + 0.02, 0.016, 0.2)
# at the window: held strings, a curious flute; the binoculars: a cheeky reed
music.add(strings(['D3', 'A3', 'D4', 'F4'], t10 - t9 + 0.3, 1100, 0.5, 0.4), t9, 0.02)
for k, n_ in enumerate(['D5', 'F5', 'A5']): music.add(flute(midi(nm(n_)), 0.5), t9 + 0.3 + k * 0.55, 0.012, 0.2)
music.add(reed(midi(nm('A3')), 0.3, 1400), tBino + 0.1, 0.012, 0.1)
# nothing, just snow: one long high note, very still
music.add(sine(midi(nm('A5')), t11 - t10 + 0.3, 0.3, 0.6), t10, 0.006, 0.2)
music.add(strings(['D3', 'F3', 'A3'], t11 - t10 + 0.3, 800, 0.5, 0.4), t10, 0.016)
# a little light came bobbing: a warm celesta bob, up and down, over F major
music.add(strings(['F3', 'A3', 'C4', 'F4'], t12 - t11 + 0.3, 1500, 0.6, 0.4), t11, 0.022)
for k in range(8): music.add(celesta(midi(nm(['C5', 'F5', 'A5', 'F5', 'C6', 'A5', 'F5', 'A5'][k])), 1.2), t11 + 0.1 + k * 0.21, 0.018, -0.2 + 0.05 * k)
# Theo's eyes go wide: a stab
music.add(stab(['D4', 'F4', 'A4', 'D5'], 0.35, 2600), t12 + 0.05, 0.02)
# boots, Dad, and run: the hurry
hurry(t13, t16 - 0.05, gain=0.045)
music.add(reed(midi(nm('C3')), 0.25, 1000), tDadUp + 0.05, 0.016, 0.0)
music.add(reed(midi(nm('F3')), 0.35, 1000), tDadUp + 0.3, 0.016, 0.0)
music.add(riser(t16 - t15, 400, 2200), t15, 0.004)
# under the oak stood Mrs. Pell: a harp, warm strings, the waltz on the music box
harp_gliss(t16 + 0.02, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5', 'A5'], 0.022, 0.04)
music.add(strings(['F2', 'C3', 'F3', 'A3', 'C4'], t17 - t16 + 0.3, 1700, 0.4, 0.5), t16 + 0.05, 0.024)
for k, n_ in enumerate(['A5', 'C6', 'F6']): music.add(glock(midi(nm(n_)), 1.0), tPell + k * 0.12, 0.016, 0.2)
# the school crossing guard: a sunny flashback, the waltz bright on the glock (old film)
waltz(t17, t18 - 0.05, gain=0.05, bpm=140, lead='glock', mix=past)
# the lantern and the basket: the celesta, the waltz returns gently
waltz(t18, t19 - 0.05, gain=0.04, bpm=120, lead='box', start=2)
# "Oh! You caught me.": a boing and a warm chord; a giggle on the celesta
music.add(boing(260, 390, 0.3), w('p1', 0) - 0.02, 0.012, 0.0)
music.add(strings(['F3', 'A3', 'C4', 'F4'], t20 - t19 + 0.2, 1700, 0.2, 0.5), t19 + 0.1, 0.022)
for k, n_ in enumerate(['C6', 'A5', 'F5', 'A5', 'C6']): music.add(celesta(midi(nm(n_)), 1.0), w('p1', 2) + k * 0.09, 0.012, 0.2)
# her corner (old film): the waltz on the glock again
waltz(t20, t21 - 0.05, gain=0.045, bpm=140, lead='glock', mix=past, start=4)
# the cottage: the tender theme; washes, dries; the lonely mitten: a single note; she knits: the music box speeds up a touch
tender(t21, t23 - 0.05, gain=0.05, bpm=80)
music.add(strings(['D3', 'F3', 'A3', 'C4'], t24 - t23 + 0.3, 1100, 0.4, 0.5), t23, 0.022)
music.add(celesta(midi(nm('A5')), 1.6), w('n11', 4) + 0.02, 0.016, 0.2)
music.add(celesta(midi(nm('G5')), 1.6), w('n11', 6) + 0.02, 0.014, 0.2)
tender(t24, t25 - 0.05, gain=0.05, bpm=96, box=True)
music.add(shimmer(1.2, 2794), tKnit1, 0.016)
for k, n_ in enumerate(['F5', 'A5', 'C6', 'F6']): music.add(glock(midi(nm(n_)), 0.9), tKnit1 + k * 0.08, 0.016, 0.25)
# "Is that my mitten?": two curious notes over a held chord
music.add(strings(['F3', 'A3', 'C4', 'E4'], t26 - t25 + 0.3, 1200, 0.4, 0.5), t25, 0.024)
for k, n_ in enumerate(['E5', 'G5']): music.add(celesta(midi(nm(n_)), 1.4), w('t1', 1) + k * 0.4, 0.016, 0.2)
# "Your left one. I knitted it a brother.": the tender theme, warm
tender(t26, t27 - 0.05, gain=0.052, bpm=76)
harp_gliss(w('p2', 4), ['F4', 'A4', 'C5', 'F5'], 0.014, 0.06)
# they didn't match at all: two mismatched plinks; Theo loved them: the big warm chord, a harp, sparkle
music.add(pz(midi(nm('F5')), 0.4, 0.6), w('n12', 2) + 0.02, 0.022, -0.3)
music.add(pz(midi(nm('F#5')), 0.4, 0.6), w('n12', 2) + 0.24, 0.022, 0.3)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.6, 2600), tLoved - 0.02, 0.026)
harp_gliss(tLoved, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5', 'A5'], 0.022, 0.035)
music.add(strings(['F2', 'C3', 'F3', 'A3', 'C4'], t28 - tLoved + 0.4, 1800, 0.3, 0.6), tLoved, 0.03)
# now the whole town: the waltz, big and joyful, sleigh bells, counter-strings
waltz(t28, t30 - 0.05, gain=0.056, bpm=132, lead='both', bells=True, counter=True)
music.add(shimmer(1.2, 2637), tWarm, 0.014)
# and every morning: the waltz again, very soft on the music box, in the blue dawn
music.add(strings(['F2', 'C3', 'F3', 'A3'], END - t30 + 0.2, 1200, 0.8, 0.6), t30, 0.022)
waltz(t30 + 0.1, END - 0.1, gain=0.04, bpm=112, lead='box')
# the yellow star: a twinkle
music.add(shimmer(1.4, 3136), tStar - 0.05, 0.018)
for k, n_ in enumerate(['C6', 'F6', 'A6', 'C7']): music.add(glock(midi(nm(n_)), 1.0), tStar + k * 0.08, 0.016, 0.25)
# end card: the final chord, a harp, a last bell
music.add(strings(['F2', 'C3', 'F3', 'A3', 'C4'], D - END + 0.4, 2000, 0.3, 1.0), END - 0.2, 0.042)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.7, 2600), END + 0.02, 0.04)
harp_gliss(END + 0.05, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5', 'A5'], 0.024, 0.04)
music.add(glock(midi(nm('F6')), 1.6), END + 0.4, 0.018, 0.3)

# ================= sound design =================
# the snowy park by day: a soft wind, a quiet town, a far winter bird
for a, b in [(0.0, t8), (t28, t30)]:
    amb.add(wind_snow(b - a, int(a) + 3), a, 0.01)
    amb.add(fade(traffic(b - a, int(a) + 5), 0.4, 0.4), a, 0.004)
    amb.add(fade(birds(b - a, int(a * 10) + 7), 0.3, 0.3), a, 0.003)
# the night and the dawn outside: snow wind only
for a, b in [(t9, t13), (t15, t17), (t18, t20), (t25, t28), (t30, D)]:
    amb.add(wind_snow(b - a, int(a) + 11), a, 0.012)
# the bedroom (dark, cosy): the clock ticking; Dad's room: snoring
for k in range(int((t9 - t8) / 0.5)): sfx.add(tick() * 0.5, t8 + 0.1 + k * 0.5, 0.006, -0.3)
for k in range(int((t14 - t13) / 0.5)): sfx.add(tick() * 0.4, t13 + 0.1 + k * 0.5, 0.004, -0.3)
# 1-2: a pair pops onto the branch
sfx.add(pop(), tGrow, 0.02, 0.2)
# 3: the kids run in through the gate, crunching in the snow, laughing
for k in range(int((t4 - t3) / 0.2)): sfx.add(snow_step(k + 3), t3 + 0.1 + k * 0.2, 0.01, -0.2 + 0.4 * (k % 2))
amb.add(giggle(0.9, 2), t3 + 0.4, 0.014)
amb.add(laugh(0.8, 3, 300, 420), t3 + 1.4, 0.012)
# 5: she puts them on: a rustle, a contented sigh of warmth
sfx.add(cloth(0.4, 3), t5 + 0.1, 0.012, -0.1)
sfx.add(cloth(0.3, 4), tWarmG - 0.2, 0.01, 0.1)
# 6: the townsfolk murmur; the shrug
amb.add(lp(crowd(t7 - t6 + 0.2, 12, 1.0, laughs=False), 1500), t6, 0.012)
sfx.add(cloth(0.4, 5), tShrug - 0.02, 0.012, 0.1)
# 7: Theo blows on his bare hand
sfx.add(blow(0.55, 1), tBlow + 0.05, 0.016, 0.0)
# 8: winding the alarm, the click at five, a tiny test ring
for k in range(int((tFive - tSet) / 0.07)): sfx.add(click(k) * 0.5, tSet + k * 0.07, 0.008, 0.1)
sfx.add(click(99), tFive, 0.018, 0.1)
sfx.add(ring_alarm(0.35), tFive + 0.12, 0.008, 0.1)
# 9: the binoculars come up: click, focus whirr
sfx.add(cloth(0.3, 7), tBino - 0.2, 0.01, 0.0)
sfx.add(click(1), tBino + 0.25, 0.018, 0.0)
sfx.add(zoom(0.4, True), tBino + 0.35, 0.01, 0.0)
# 10-11: the view: the wind, a soft far snow; the lantern's handle creaking far away
sfx.add(lp(creak(1.2, 4), 2000) * 0.5, t11 + 0.6, 0.006, -0.3)
# 12: the binoculars go down, a gasp of cloth
sfx.add(click(2), t12 + 0.1, 0.016, 0.0)
sfx.add(whoosh(0.4), t12 + 0.05, 0.008, 0.0)
# 13: boots: two stomps, a hop
for k, tt in enumerate([t13 + 0.2, t13 + 0.55, t13 + 0.9]): sfx.add(knock(False, k + 3) * 0.8, tt, 0.02, 0.0)
sfx.add(cloth(0.4, 9), t13 + 0.05, 0.012, 0.1)
# 14: Dad snoring, Theo shaking him, the duvet thrown back
sfx.add(fade(snore(tDadUp - t14 + 0.2, 2, 1.6), 0.05, 0.1), t14, 0.022, -0.1)
for k in range(4): sfx.add(cloth(0.2, 20 + k), t14 + 0.1 + k * 0.18, 0.012, 0.2)
sfx.add(cloth(0.5, 30), tDadUp, 0.016, 0.0)
# 15: the front door, out and across the road, crunch crunch crunch
sfx.add(lp(slam(), 3000) * 0.6, t15 - 0.05, 0.016, 0.2)
for k in range(int((t16 - t15) / 0.14)): sfx.add(snow_step(k + 40), t15 + 0.05 + k * 0.14, 0.012, -0.1 + 0.2 * (k % 2))
# 16: still running up, then stop; the lantern creaks; she hangs the pair
for k in range(6): sfx.add(snow_step(k + 60), t16 + 0.05 + k * 0.2, 0.01 * (1 - k / 7), -0.2)
sfx.add(lp(creak(0.9, 6), 2200) * 0.6, t16 + 0.4, 0.008, 0.2)
sfx.add(cloth(0.3, 12), t16 + 0.9, 0.01, 0.2)
# 17: the crossing (old film): the whistle, kids chattering, a car waiting
past.add(whistle(0.28), t17 + 0.1, 0.02, 0.0)
past.add(whistle(0.4), t17 + 0.48, 0.02, 0.0)
past.add(crowd(t18 - t17 + 0.2, 40, 1.0, kids=True), t17, 0.016)
past.add(lp(traffic(t18 - t17 + 0.2, 8), 900), t17, 0.01)
# 18: the basket's wicker creak; the lantern
sfx.add(hp(creak(0.6, 9), 1500) * 0.5, w('n09', 15) - 0.1, 0.008, 0.3)
sfx.add(lp(creak(0.7, 10), 2200) * 0.6, w('n09', 12) - 0.1, 0.008, -0.2)
# 20: her corner (old film): kids passing, the mitten drops (plop), she picks it up
past.add(crowd(t21 - t20 + 0.2, 41, 1.0, kids=True), t20, 0.014)
past.add(whistle(0.3), t20 + 0.2, 0.012, 0.0)
past.add(plop(4) * 0.6, tDrop + 0.45, 0.016, 0.0)
past.add(cloth(0.4, 14), tPick - 0.05, 0.014, 0.0)
# 21: washing: water sloshing, bubbles; 22-24: the fire crackling, the room clock
sfx.add(slosh(t22 - t21 + 0.3, 3), t21, 0.02, 0.2)
for k in range(4): sfx.add(plop(k + 7) * 0.3, t21 + 0.2 + k * 0.2, 0.008, 0.3)
sfx.add(fade(crackle(t25 - t21 + 0.2, 21, 40), 0.3, 0.4), t21, 0.014, -0.2)
amb.add(fade(lp(noise(t25 - t21 + 0.2), 300), 0.3, 0.4), t21, 0.01)
for k in range(int((t25 - t21) / 1.0)): sfx.add(tick() * 0.4, t21 + 0.4 + k * 1.0, 0.003, 0.3)
# 24: knitting: clicking needles; the new mitten done: a sparkle
sfx.add(fade(needles(t25 - t24, 5), 0.05, 0.1), t24, 0.014, 0.1)
# 25-26: under the oak: Theo points (sleeve), she lifts the pair off the branch, holds it out
sfx.add(cloth(0.3, 31), t25 + 0.05, 0.01, -0.1)
sfx.add(cloth(0.3, 32), tTake, 0.014, 0.2)
sfx.add(cloth(0.4, 33), w('p2', 3) - 0.1, 0.012, 0.0)
# 27: he pulls them on; the hearts: pop pop
sfx.add(cloth(0.4, 34), t27 + 0.05, 0.014, 0.0)
for k in range(3): sfx.add(pop(), tLoved + k * 0.18, 0.012, -0.3 + 0.3 * k)
amb.add(giggle(0.9, 9), tLoved + 0.3, 0.012)
# 28: the whole town: chatter and laughter, kids, steps in the snow, things hung on branches
amb.add(fade(crowd(t30 - t28, 31, 1.0, kids=True), 0.4, 0.6), t28, 0.018)
for k in range(6): sfx.add(cloth(0.3, 40 + k), t28 + 0.4 + k * 0.6, 0.008, -0.4 + 0.16 * k)
for k in range(int((t29 - t28) / 0.45)): sfx.add(snow_step(k + 80), t28 + 0.2 + k * 0.45, 0.006, 0.2 * np.sin(k))
# 29: the cold kid's teeth chattering; then warm: a sparkle and a giggle
sfx.add(shiver(tWarm - t29 - 0.05, 3), t29 + 0.05, 0.01, 0.0)
sfx.add(cloth(0.4, 50), tWarm - 0.1, 0.012, 0.0)
amb.add(giggle(0.8, 12), tWarm + 0.2, 0.012)
# 30: the blue dawn again: her footsteps crunching away, the lantern creak, getting further
for k in range(int((t31 - t30) / 0.5)): sfx.add(snow_step(k + 100), t30 + 0.2 + k * 0.5, 0.008 * (1 - k / 10), -0.4)
sfx.add(lp(creak(0.9, 12), 1800) * 0.5, t30 + 0.6, 0.006, -0.4)


# ================= assemble =================
v24, vsr = sf.read(f'{B}/narration.wav')
if v24.ndim > 1: v24 = v24.mean(1)
v48 = sps.resample_poly(v24, SR // vsr, 1) if vsr != SR else v24
n = secs(D) + SR // 2
vo = np.zeros(n); vo[:min(n, len(v48))] = v48[:n]
ctrl = np.abs(vo[::48])
k = 120
e = np.convolve(ctrl, np.ones(k) / k, mode='same')
e = np.clip(e / (np.percentile(e[e > 1e-4], 50) + 1e-9), 0, 1)
hold = np.array([e[max(0, i - 250):i + 1].max() for i in range(len(e))])
duck = 1 - 0.5 * hold
duck = np.repeat(duck, 48)[:n]
mus = reverb(music.buf[:n], wet=0.22, length=1.6, decay=3.0)[:n]
old = past.buf[:n]
old = sps.sosfilt(sps.butter(2, [250, 4200], 'band', fs=SR, output='sos'), old, axis=0)
old = reverb(old, wet=0.3, length=1.8, decay=2.8)[:n]
fx = reverb(sfx.buf[:n], wet=0.16, length=1.4, decay=3.2)[:n]
bed = mus * 2.5 + old * 2.5 + amb.buf[:n] * 2.0
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.6 + to_st(vo, 0) * 0.92
import protect as _pr
_vo = to_st(vo, 0) * 0.92
out = _vo + _pr.protect(out - _vo, _vo, SR)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
