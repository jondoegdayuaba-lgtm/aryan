"""Score + sound design for "Town Legends #7: The Kite That Flies at Four".

Usage: venv/bin/python audio/mix_legend7.py render/ep/legend7/build
Writes <build>/mix.wav (48 kHz stereo).
Original music in G major: a lilting 6/8 "breeze" (harp arpeggios, a breathy flute, glockenspiel) for the yellow kite;
four big bell dongs at four o'clock; raindrop plinks in E minor for the rain and a harp sunburst for the shine; a held,
magical stillness for "no wind at all"; a curious E-minor tiptoe for the mystery; Nora's three-note motif; the breeze as
a march (kick, shaker, counter-line) for the journey, climbing a step at a time up Hill Street; a hush at the very last
house; a pizzicato for each knock; a jaunty grandpa bounce for "Come in, come in!"; a slide whistle for the cat; the
warm room theme (celesta over strings); a music box for the photo; a soaring rise for the little red kite; a whisper
chain for the town; the bell again in the late light; and the whole breeze, big and joyful, for the sky full of kites.
Sounds: a breezy valley (birds, a soft town, wind), the kite flapping, the clock's minute hand and its bell, rain and a
far-off rumble, the creek babbling, footsteps on pavement, grass and stones, the old water tower creaking, a porch wind
chime, the big fan's whir, the curtains, three knocks, the latch and the hinges, a cat's meow and scamper, the room
clock, the reel's ratchet, the binoculars, kids going "ooh", whispers, a crowd laughing and cheering.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/legend7/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D); past = Mix(D)
N = None

# ---- the cuts (the same formulas as the shot list) ----
t2 = w('n01', 6) - 0.1
t3, tFour = w('n01', 12) - 0.1, w('n01', 13) - 0.04
t4, tShine = ls('n02') - 0.05, w('n02', 2) - 0.06
t5 = w('n02', 3) - 0.1
t6, tShrug = w('n03', 0) - 0.1, w('n03', 4)
t7 = w('n03', 5) - 0.1
t8 = le('n03') + 0.3
t9, tBino, tDown = w('n04', 4) - 0.1, w('n04', 4) - 0.15, w('n04', 7) - 0.05
t10 = ls('n05') + 0.02
t11 = w('n05', 6) - 0.1
tC = w('n05', 9) - 0.1
HOPS = [tC + 0.0, tC + 0.2, tC + 0.4, tC + 0.6]; tBank = tC + 0.82
t13 = w('n05', 12) - 0.1
t14 = ls('n06') + 0.1
t15 = w('n06', 6) - 0.1
t16 = ls('n07') - 0.05
t17 = w('n07', 8) - 0.1
KN = [w('n07', 10) + 0.05, w('n07', 10) + 0.22, w('n07', 10) + 0.39]
t18, tOpen = ls('o1') - 0.05, w('o1', 0) + 0.05
t19, tCat = w('o1', 4) - 0.15, w('o1', 4) - 0.05
t20 = ls('n08') - 0.05
t21 = w('n08', 5) - 0.1
t22 = w('n08', 12) - 0.1
t23 = ls('r1') - 0.1
t24, t24b = ls('o2') - 0.1, w('o2', 6) - 0.1
t25, t25b = w('o2', 10) - 0.1, w('o2', 15) - 0.1
t26, tPoint = ls('n09') - 0.1, w('n09', 2) - 0.1
t27 = w('n09', 7) - 0.1
t28, tUp = w('n09', 12) - 0.1, w('n09', 12) - 0.2
t29 = ls('o3') - 0.1
t30 = ls('n10') - 0.1
t31, tTell = w('n10', 4) - 0.1, w('n10', 4)
t32, tFour2 = ls('n11') - 0.1, w('n11', 2) - 0.04
t33 = w('n11', 4) - 0.1
t34 = ls('n12') - 0.1
t35 = w('n12', 7) - 0.1
tSide = w('n12', 16)
END = le('n12') + 0.25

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

def rain(d, seed=0):
    r = np.random.default_rng(seed); n = secs(d)
    x = bp(r.normal(0, 1, n), 1200, 9000) * 0.45 + lp(r.normal(0, 1, n), 500) * 0.25
    for _ in range(int(d * 90)):
        i = int(r.integers(0, max(1, n - 400))); c = r.normal(0, 1, 300) * np.exp(-np.arange(300) / r.uniform(15, 40))
        x[i:i + 300] += hp(c, 2500) * r.uniform(0.2, 0.9)
    return fade(x / (np.abs(x).max() + 1e-9), 0.15, 0.3)

def thunder(d=2.5, seed=0):
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    env = np.minimum(1, t / 0.25) * np.exp(-t / (d * 0.35)) * (0.7 + 0.3 * np.abs(lp(r.normal(0, 1, n), 4)) * 8)
    return lp(r.normal(0, 1, n), 140) * env

def creek(d, seed=0):
    """a babbling creek: a wash of water and little bubbling glides"""
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    x = bp(r.normal(0, 1, n), 400, 3500) * (0.6 + 0.4 * lp(r.normal(0, 1, n), 5) * 6)
    for _ in range(int(d * 18)):
        dd = r.uniform(0.03, 0.09); g = glide(r.uniform(500, 900), r.uniform(1100, 2200), dd) * np.hanning(secs(dd))
        i = int(r.integers(0, max(1, n - len(g)))); x[i:i + len(g)] += g * r.uniform(0.1, 0.4)
    return fade(x / (np.abs(x).max() + 1e-9), 0.2, 0.3)

def plip(seed=0):
    """a sneaker landing on a wet stepping stone"""
    r = np.random.default_rng(seed); t = tvec(0.25)
    sp = bp(r.normal(0, 1, len(t)), 1500, 6000) * np.exp(-t * 22) * 0.5
    return ov(knock(False, seed) * 0.6, sp, glide(700, 1300, 0.06) * 0.2)

def grass_step(seed=0):
    r = np.random.default_rng(seed); t = tvec(0.12)
    return bp(r.normal(0, 1, len(t)), 900, 5000) * np.exp(-t * 35) * np.minimum(1, t / 0.01)

def chimes(d, seed=0):
    """a porch wind chime"""
    r = np.random.default_rng(seed); x = np.zeros(secs(d + 2.0)); notes = ['G5', 'A5', 'B5', 'D6', 'E6', 'G6']
    tt = 0.0
    while tt < d:
        b = bell(midi(nm(notes[int(r.integers(0, 6))])), 2.0, partials=((1, 1.0, 1.4), (2.76, 0.3, 3), (5.4, 0.1, 5))) * r.uniform(0.3, 1.0)
        i = secs(tt); x[i:i + len(b)] += b[:len(x) - i]; tt += r.uniform(0.12, 0.45)
    return x / (np.abs(x).max() + 1e-9)

def fan_whir(d, seed=0, blade=6.0):
    """the big electric fan: the motor's hum and the blades chopping the air"""
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    chop = 0.55 + 0.45 * np.sin(2 * np.pi * blade * t) ** 2
    x = bp(r.normal(0, 1, n), 200, 2200) * chop + np.sin(2 * np.pi * 120 * t) * 0.18 + np.sin(2 * np.pi * 240 * t) * 0.06
    return fade(x / (np.abs(x).max() + 1e-9), 0.3, 0.3)

def ratchet(d, rate=6.0, seed=0):
    """the reel's ratchet clicking as he winds"""
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n); tt = 0.0; ct = tvec(0.02)
    c = (np.sin(2 * np.pi * 3200 * ct) * np.exp(-ct * 400) + hp(r.normal(0, 1, len(ct)), 4000) * np.exp(-ct * 500) * 0.6)
    while tt < d - 0.03:
        i = secs(tt); x[i:i + len(c)] += c[:n - i] * r.uniform(0.7, 1.0); tt += 1 / rate
    return x

def latch(seed=0):
    r = np.random.default_rng(seed); t = tvec(0.08)
    return ov(knock(True, seed) * 0.4, np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 160) * 0.5 + hp(r.normal(0, 1, len(t)), 3000) * np.exp(-t * 260) * 0.4)

def click(seed=0):
    r = np.random.default_rng(seed); t = tvec(0.04)
    return hp(r.normal(0, 1, len(t)), 2500) * np.exp(-t * 350) + np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 260) * 0.4

def meow(d=0.7, f0=640, seed=0, mood='happy'):
    r = np.random.default_rng(seed); t = tvec(d); n = len(t); u = t / d
    f = f0 * (0.9 + 0.38 * np.exp(-((u - 0.32) / 0.22) ** 2)) * (1 - 0.22 * np.clip((u - 0.6) / 0.4, 0, 1))
    if mood == 'ask': f = f * (1 + 0.25 * np.clip((u - 0.6) / 0.4, 0, 1) ** 1.5)
    f = f * (1 + 0.012 * np.sin(2 * np.pi * 6.5 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    F1 = np.interp(u, [0, 0.3, 0.7, 1], [450, 950, 820, 520]); F2 = np.interp(u, [0, 0.3, 0.7, 1], [2500, 1650, 1250, 950])
    x = np.zeros(n)
    for k in range(1, 15):
        fk = k * f
        A = np.exp(-((fk - F1) / 200) ** 2) + 0.8 * np.exp(-((fk - F2) / 280) ** 2) + 0.3 * np.exp(-((fk - 3000) / 450) ** 2) + 0.04 / k
        x += A * np.sin(k * ph) / k ** 0.4
    x += bp(r.normal(0, 1, n), 1500, 4500) * 0.06
    return fade(x * env_adsr(n, 0.05, 0.15, 0.85, 0.2) / (np.abs(x).max() + 1e-9), 0.01, 0.06)

def paw(seed=0, soft=True):
    r = np.random.default_rng(seed); t = tvec(0.06)
    x = lp(r.normal(0, 1, len(t)), 1400) * np.exp(-t * 90) + np.sin(2 * np.pi * r.uniform(180, 260) * t) * np.exp(-t * 70) * 0.5
    return x * (0.6 if soft else 1.0)

def psst(d=0.32, seed=0):
    """a whisper: 'psst, psst'"""
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    env = (np.sin(np.pi * np.clip(t / (d * 0.45), 0, 1)) ** 1.5) + 0.8 * (np.sin(np.pi * np.clip((t - d * 0.5) / (d * 0.45), 0, 1)) ** 1.5)
    x = bp(r.normal(0, 1, n), 2200, 8500) * env
    return fade(x / (np.abs(x).max() + 1e-9), 0.005, 0.03)

def chalk(seed=0):
    r = np.random.default_rng(seed); t = tvec(0.05)
    return bp(r.normal(0, 1, len(t)), 1500, 6000) * np.exp(-t * 120) + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 150) * 0.3

def zoom(d=0.35, up=True):
    """the binoculars focusing: a tiny geared whirr"""
    t = tvec(d); f = (900 if up else 1400) * (1.6 if up else 0.65) ** (t / d)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + bp(noise(d), 2000, 7000) * 0.4
    return lp(x, 5000) * env_adsr(len(t), 0.02, 0.05, 0.8, 0.08)

# ---- the themes (G major) ----
B_CH = [('G2', ['G3', 'B3', 'D4']), ('E2', ['E3', 'G3', 'B3']), ('C2', ['C3', 'E3', 'G3']), ('D2', ['D3', 'F#3', 'A3']),
        ('G2', ['G3', 'B3', 'D4']), ('B1', ['B2', 'D3', 'F#3']), ('C2', ['C3', 'E3', 'G3']), ('D2', ['D3', 'F#3', 'C4'])]
B_MEL = [[(0, 'B4', 2), (2, 'D5', 1), (3, 'G5', 3)], [(0, 'F#5', 2), (2, 'E5', 1), (3, 'B4', 3)],
         [(0, 'C5', 2), (2, 'E5', 1), (3, 'A5', 2), (5, 'G5', 1)], [(0, 'F#5', 3), (3, 'A4', 3)],
         [(0, 'B4', 2), (2, 'D5', 1), (3, 'G5', 3)], [(0, 'F#5', 2), (2, 'B5', 1), (3, 'A5', 3)],
         [(0, 'G5', 2), (2, 'E5', 1), (3, 'C5', 2), (5, 'E5', 1)], [(0, 'D5', 3), (3, 'G5', 3)]]

def breeze(t0, t1, gain=0.05, bpm=66, lead='flute', drums=False, counter=False, start=0, tr=0, arp=True, mel=True, mix=None):
    """the kite theme: a lilting 6/8 (bpm = dotted quarters): harp arpeggios, pizzicato bass, the tune on top"""
    m = mix or music; q = 2 ** (tr / 12)
    beat = 60 / bpm; e8 = beat / 3; t = t0; k = start
    while t < t1 - 0.05:
        root, ch = B_CH[k % 8]
        fr = [midi(nm(n)) * q for n in ch]; pat = [fr[0], fr[1], fr[2], fr[0] * 2, fr[2], fr[1]]
        for e in range(6):
            tt = t + e * e8
            if tt >= t1 - 0.02: break
            if e == 0: m.add(pz(midi(nm(root)) * q, 0.9, 0.35), tt, gain * 1.2, -0.15)
            if e == 3: m.add(pz(midi(nm(root)) * q * 1.5, 0.6, 0.35), tt, gain * 0.7, -0.15)
            if arp: m.add(pz(pat[e], 0.7, 0.55), tt, gain * 0.28, 0.25 - 0.1 * (e % 3))
            if drums:
                m.add(shaker(k * 6 + e), tt, gain * (0.06 if e % 3 == 0 else 0.035), 0.4)
                if e == 0: m.add(soft_kick(0.3, 100, 48), tt, gain * 0.5)
        if counter: m.add(strings(ch, min(6 * e8, t1 - t) + 0.4, 1500, 0.3, 0.5, tr=tr), t, gain * 0.32)
        if mel:
            for (e, n_, ln) in B_MEL[k % 8]:
                tt = t + e * e8
                if tt >= t1 - 0.05: continue
                f = midi(nm(n_)) * q; dd = min(ln * e8 * 0.95, t1 - tt)
                if lead == 'flute': m.add(flute(f, dd + 0.1), tt, gain * 0.32, 0.15)
                elif lead == 'glock': m.add(glock(f, 1.0), tt, gain * 0.42, 0.2)
                else: m.add(celesta(f, 1.2), tt, gain * 0.5, 0.2)
                if lead == 'both': m.add(flute(f, dd + 0.1), tt, gain * 0.26, 0.1)
        t += 6 * e8; k += 1

def tender(t0, t1, gain=0.05, bpm=76, box=False, mix=None):
    m = mix or music; beat = 60 / bpm
    mel = ['D5', 'G5', 'B5', 'A5', 'G5', 'D5', 'E5', 'D5', 'C5', 'D5', N, N, 'B4', 'D5', 'G5', 'F#5', 'E5', 'B4', 'C5', 'B4', 'A4', 'G4', N, N]
    chords = [['G2', 'B2', 'D3'], ['E2', 'G2', 'B2'], ['C3', 'E3', 'G3'], ['D3', 'F#3', 'A3']]
    t = t0; k = 0
    while t < t1 - 0.05:
        if k % 3 == 0: m.add(strings(chords[(k // 3) % 4], min(3 * beat, t1 - t) + 0.6, 1300, 0.5, 0.8), t, gain * 0.5)
        n_ = mel[k % len(mel)]
        if n_: m.add(music_box(midi(nm(n_)), 1.8) if box else celesta(midi(nm(n_)), 1.4), t, gain * 0.55, 0.15)
        t += beat; k += 1

def tiptoe(t0, t1, gain=0.05, bpm=104):
    """a curious E-minor tiptoe for the mystery"""
    beat = 60 / bpm; k = 0; t = t0
    line = ['E2', 'G2', 'B2', 'G2', 'A2', 'C3', 'B2', 'D#2']; top = ['E3', 'G3', 'F#3', 'B2']
    while t < t1 - 0.05:
        music.add(pz(midi(nm(line[k % 8])), 0.35, 0.4), t, gain * 1.3, -0.1)
        if k % 2 == 1: music.add(woodblock(True), t, gain * 0.12, 0.35)
        if k % 4 == 0: music.add(reed(midi(nm(top[(k // 4) % 4])), beat * 1.6, 1300), t, gain * 0.26, 0.2)
        t += beat; k += 1

def bounce(t0, t1, gain=0.05, bpm=132):
    """grandpa's jaunty welcome: a bassoon-ish reed over oom-pah pizzicato"""
    beat = 60 / bpm; t = t0; k = 0
    bass = ['G2', 'D3', 'C3', 'D3']; tune = ['D4', 'G4', 'B4', 'A4', 'G4', 'E4', 'F#4', 'D4']
    while t < t1 - 0.05:
        music.add(pz(midi(nm(bass[(k // 2) % 4])), 0.4, 0.4), t, gain * 1.2, -0.15)
        if k % 2 == 1: music.add(pz(midi(nm('B3')), 0.25, 0.6), t, gain * 0.4, 0.2)
        music.add(reed(midi(nm(tune[k % 8])) / 2, beat * 0.85, 1400), t, gain * 0.35, 0.1)
        t += beat; k += 1

# ================= the score =================
# the legend: the breeze on the flute, sunny
music.add(strings(['G2', 'D3', 'G3', 'B3'], 2.2, 1400, 1.0, 0.8), 0.0, 0.02)
breeze(0.1, tFour - 0.08, gain=0.05, bpm=64)
# at four o'clock: the bell, four dongs over a held chord
music.add(strings(['G2', 'D3', 'G3'], t4 - tFour + 0.6, 1200, 0.2, 0.5), tFour - 0.05, 0.02)
# rain: raindrop plinks in E minor over a thin minor chord
music.add(strings(['E3', 'G3', 'B3'], tShine - t4 + 0.3, 900, 0.2, 0.3), t4, 0.02)
rr = np.random.default_rng(5)
for k in range(9): music.add(pz(midi(nm(['E5', 'G5', 'B5', 'D6', 'E6'][int(rr.integers(0, 5))])), 0.4, 0.7), t4 + 0.05 + k * 0.06 + rr.uniform(0, 0.04), 0.012, rr.uniform(-0.5, 0.5))
# ...or shine: a harp sunburst and a shimmer, the breeze again on the glock
harp_gliss(tShine - 0.02, ['G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5', 'B5'], 0.022, 0.03)
music.add(shimmer(1.4, 1976), tShine, 0.014)
breeze(tShine + 0.25, t5 - 0.05, gain=0.045, bpm=64, lead='glock', start=4)
# no wind at all: everything holds still, one long high note; the kite flies anyway: a magic glint
music.add(sine(midi(nm('B5')), t6 - t5 + 0.4, 0.3, 0.6), t5, 0.008, 0.2)
music.add(strings(['G3', 'B3', 'D4'], t6 - t5 + 0.3, 800, 0.5, 0.4), t5, 0.016)
music.add(shimmer(1.2, 2349), w('n02', 9) - 0.05, 0.012)
# the mystery: the E-minor tiptoe; the string: a flute climbing along it toward the hill
tiptoe(t6, t8 - 0.05, gain=0.045, bpm=104)
for k, n_ in enumerate(['E5', 'F#5', 'G5', 'A5', 'B5']): music.add(flute(midi(nm(n_)), 0.42), t7 + 0.1 + k * 0.33, 0.016, 0.2)
# Nora, who was nine: her motif on the glock; the binoculars: a cheeky reed; "find out": a stab
music.add(strings(['G2', 'D3', 'B3', 'D4'], t10 - t8 + 0.3, 1500, 0.4, 0.5), t8, 0.02)
for k, n_ in enumerate(['G5', 'B5', 'D6']): music.add(glock(midi(nm(n_)), 1.0), w('n04', 0) - 0.04 + k * 0.14, 0.022, 0.2)
music.add(reed(midi(nm('D4')), 0.3, 1400), tBino + 0.1, 0.012, 0.1)
music.add(reed(midi(nm('G4')), 0.3, 1400), tBino + 0.45, 0.012, 0.1)
music.add(stab(['G3', 'B3', 'D4', 'G4'], 0.35, 2600), w('n04', 6) - 0.02, 0.024)
# the journey: the breeze as a march; across the park; hop hop hop hop over the creek; past the tower
breeze(t10, t14 - 0.05, gain=0.052, bpm=82, lead='flute', drums=True, counter=True)
for k, tt in enumerate(HOPS): music.add(glock(midi(nm(['G5', 'A5', 'B5', 'D6'][k])), 0.8), tt + 0.02, 0.022, 0.25)
music.add(stab(['D4', 'F#4', 'A4'], 0.25, 2400), t13 + 0.05, 0.016)
# all the way up Hill Street: a step higher, and higher
breeze(t14, w('n06', 3) - 0.05, gain=0.052, bpm=86, lead='flute', drums=True, counter=True, tr=2, start=4)
breeze(w('n06', 3) - 0.05, t15 - 0.05, gain=0.055, bpm=90, lead='flute', drums=True, counter=True, tr=4, start=6)
music.add(riser(t15 - t14, 300, 1800), t14, 0.004)
# to the very last house: a cadence, then a hush
music.add(stab(['D4', 'F#4', 'A4', 'C5'], 0.5, 2400), w('n06', 8) - 0.02, 0.022)
music.add(stab(['G3', 'B3', 'D4', 'G4'], 0.9, 2200), w('n06', 10) - 0.02, 0.026)
harp_gliss(w('n06', 10) + 0.1, ['G4', 'B4', 'D5', 'G5'], 0.014, 0.06)
# the open window: held strings and a curious harp; knock, knock, knock: a pluck each
music.add(strings(['E3', 'B3', 'E4', 'G4'], t18 - t16 + 0.2, 1000, 0.4, 0.3), t16, 0.022)
for k in range(int((t17 - t16) / 0.4)): music.add(pz(midi(nm(['B4', 'E5', 'G5', 'E5'][k % 4])), 0.6, 0.5), t16 + 0.15 + k * 0.4, 0.012, 0.2)
for k, tt in enumerate(KN): music.add(pz(midi(nm(['D4', 'F#4', 'A4'][k])), 0.6, 0.55), tt, 0.022, 0.25)
# the door opens: a harp and warm strings; "Come in, come in!": grandpa's bounce
harp_gliss(tOpen + 0.05, ['G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5'], 0.022, 0.04)
music.add(strings(['G2', 'D3', 'G3', 'B3'], t19 - tOpen + 0.3, 1700, 0.5, 0.6), tOpen + 0.05, 0.024)
bounce(tOpen + 0.35, t19 + 0.05, gain=0.045)
# "Mind the cat.": a slide whistle and a scamper; the bounce again
music.add(slide_down(0.5, 1500, 500), tCat + 0.05, 0.012, 0.2)
bounce(tCat + 0.6, t20 - 0.05, gain=0.04)
# inside: the warm room theme; the reel: a ticking pluck; the big fan: a comic little "ta-da"
tender(t20, t23 - 0.05, gain=0.046, bpm=84)
music.add(stab(['G3', 'B3', 'D4'], 0.2, 2400), w('n08', 16) - 0.02, 0.014)
music.add(stab(['C4', 'E4', 'G4'], 0.35, 2400), w('n08', 16) + 0.2, 0.016)
# "Why do you fly it every day?": two curious notes over a held chord
music.add(strings(['E3', 'G3', 'B3', 'D4'], t24 - t23 + 0.3, 1200, 0.4, 0.5), t23, 0.024)
for k, n_ in enumerate(['B5', 'D6']): music.add(celesta(midi(nm(n_)), 1.4), t23 + 0.6 + k * 0.45, 0.016, 0.2)
# the granddaughter: the tender theme; the photo: an old music box with a crackle; "thinking of her": warm again
tender(t24, t25 - 0.05, gain=0.05, bpm=72)
tender(t25, t25b + 0.3, gain=0.05, bpm=72, box=True, mix=past)
past.add(fade(crackle(t25b + 0.3 - t25, 21, 9), 0.2, 0.3), t25, 0.12)
tender(t25b, t26 - 0.05, gain=0.05, bpm=72)
# he points: a harp; far away over the valley: the strings swell
harp_gliss(tPoint + 0.05, ['D4', 'G4', 'B4', 'D5', 'G5'], 0.018, 0.05)
music.add(strings(['G2', 'D3', 'G3', 'B3', 'D4'], t28 - t26 + 0.3, 1500, 1.2, 0.5), t26, 0.026)
music.add(flute(midi(nm('D5')), 1.4), t27 + 0.1, 0.014, 0.2)
# ...a little red kite went up: a soaring rise (glock and flute), shimmer
for k, n_ in enumerate(['G4', 'B4', 'D5', 'G5', 'B5', 'D6']):
    music.add(glock(midi(nm(n_)), 1.2), tUp + 0.15 + k * 0.2, 0.02, 0.25)
    music.add(flute(midi(nm(n_)), 0.36), tUp + 0.15 + k * 0.2, 0.012, 0.1)
music.add(strings(['C3', 'G3', 'C4', 'E4', 'G4'], t29 - tUp + 0.2, 2000, 0.8, 0.4), tUp + 0.1, 0.03)
music.add(shimmer(1.8, 2637), tUp + 1.1, 0.016)
# "She flies one back.": a warm cadence
music.add(strings(['D3', 'A3', 'C4', 'F#4'], 1.1, 1600, 0.2, 0.4), t29, 0.026)
music.add(strings(['G2', 'D3', 'G3', 'B3', 'D4'], t30 - t29 - 0.6, 1600, 0.3, 0.7), t29 + 1.0, 0.03)
for k, n_ in enumerate(['D5', 'G5', 'B5']): music.add(celesta(midi(nm(n_)), 1.4), w('o3', 3) + 0.05 + k * 0.16, 0.018, 0.2)
# Nora told her class: the breeze, bright on the celesta; the whole town: a whisper chain, a pluck per person
breeze(t30, t31 - 0.05, gain=0.045, bpm=72, lead='celesta', start=0)
breeze(t31, t32 - 0.05, gain=0.045, bpm=80, lead='celesta', mel=False, start=2)
for k in range(5): music.add(glock(midi(nm(['G5', 'A5', 'B5', 'C6', 'D6'][k])), 0.9), tTell + k * 0.32 + 0.05, 0.018, 0.25)
# now, at four o'clock: the bell again in the late light
music.add(strings(['G2', 'D3', 'G3', 'B3'], t33 - t32 + 0.4, 1400, 0.4, 0.5), t32, 0.024)
music.add(riser(t33 - t32, 250, 2000), t32 + 0.1, 0.005)
# the sky full of kites: the whole breeze, big and joyful
music.add(stab(['G3', 'B3', 'D4', 'G4'], 0.6, 2800), t33 + 0.02, 0.03)
harp_gliss(t33 + 0.02, ['G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5', 'B5'], 0.024, 0.035)
music.add(shimmer(2.0, 2349), t33 + 0.1, 0.018)
breeze(t33 + 0.3, D - 0.35, gain=0.058, bpm=70, lead='both', drums=True, counter=True)
music.add(strings(['G3', 'D4', 'G4', 'B4'], END - t34, 2200, 1.2, 0.5), t34, 0.02)
# side by side: a glint; the end card: the final chord, a harp, a last bell
music.add(shimmer(1.4, 2637), tSide + 0.05, 0.014)
music.add(strings(['G2', 'D3', 'G3', 'B3', 'D4'], D - END + 0.4, 2000, 0.3, 1.0), END - 0.2, 0.042)
music.add(stab(['G3', 'B3', 'D4', 'G4'], 0.7, 2600), END + 0.02, 0.04)
harp_gliss(END + 0.05, ['G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5', 'B5'], 0.024, 0.04)
music.add(glock(midi(nm('G6')), 1.6), END + 0.4, 0.018, 0.3)

# ================= sound design =================
# the valley outside: birds, a soft town, a light breeze (not in the rain, not in the stillness)
OUT = [(0.0, t4), (tShine, t5), (t6, t16 + 0.4), (t27, t30), (t31, D)]
for a, b in OUT:
    amb.add(fade(birds(b - a, int(a * 10) + 3), 0.3, 0.3), a, 0.007)
    amb.add(fade(traffic(b - a, int(a) + 5), 0.4, 0.4), a, 0.006)
    amb.add(fade(wind(b - a, 650), 0.4, 0.4), a, 0.008)
amb.add(fade(birds(t6 - t5, 77), 0.3, 0.3), t5, 0.004)          # the stillness: one far bird
# the kite: its sail flapping up close (shots 1, 2, 7), far away for the red kite, many for the full sky
sfx.add(flutter(t3 - 0.0 + 0.3, 1), 0.0, 0.016, 0.1)
sfx.add(flutter(t8 - t7 + 0.2, 2), t7, 0.012, 0.0)
sfx.add(whoosh(1.4), t7 + 0.1, 0.012, -0.2)
# four o'clock: the minute hand clunks onto twelve, the bell: dong, dong, dong, dong
sfx.add(knock(True, 4) * 0.6, tFour - 0.02, 0.014, 0.2)
for k, g in enumerate((1.0, 0.85, 0.7, 0.55)): sfx.add(dong(164.8), tFour + 0.05 + k * 0.34, 0.03 * g, 0.0)
# rain: the downpour, an umbrella, a far rumble; then the sun: a sparkle
sfx.add(rain(tShine - t4 + 0.35, 3), t4, 0.03, 0.0)
sfx.add(thunder(2.0, 4), t4 + 0.05, 0.03, 0.0)
sfx.add(fade(hp(rain(tShine - t4 + 0.2, 9), 3000), 0.05, 0.2), t4 + 0.05, 0.016, 0.2)
# no wind: the flag hangs, the vane is still; the kite flies anyway (a soft flap)
sfx.add(flutter(t6 - t5, 5, 9) * 0.6, t5, 0.008, 0.2)
# the puzzled sidewalk: a murmur, and a shrug
amb.add(lp(crowd(t7 - t6 + 0.2, 12, 1.0, laughs=False), 1500), t6, 0.012)
sfx.add(cloth(0.4, 3), tShrug - 0.02, 0.014, 0.1)
# Nora's binoculars: click, focus whirr; down: click
sfx.add(click(1), tBino + 0.22, 0.02, 0.0)
sfx.add(zoom(0.4, True), tBino + 0.35, 0.012, 0.0)
sfx.add(click(2), tDown + 0.1, 0.016, 0.0)
# one Tuesday: sneakers on the pavement; the park: on the grass
for k in range(int((t11 - t10) / 0.39)): sfx.add(step_sound(k + 10, True), t10 + 0.05 + k * 0.39, 0.012, 0.0)
for k in range(int((tC - t11) / 0.35)): sfx.add(grass_step(k + 20), t11 + 0.08 + k * 0.35, 0.008, -0.1)
# the creek: babbling water; hop, hop, hop, hop on the stones; the far bank
sfx.add(fade(creek(t13 - tC + 0.8, 4), 0.3, 0.5), tC - 0.4, 0.02, -0.2)
for k, tt in enumerate(HOPS): sfx.add(plip(k + 3), tt, 0.022, -0.1 + 0.07 * k)
sfx.add(grass_step(40) * 1.5, tBank, 0.014, 0.1)
# the old water tower: a deep metal creak in the breeze
sfx.add(lp(creak(1.4, 7), 1800), t13 + 0.2, 0.012, -0.3)
for k in range(int((t14 - t13) / 0.4)): sfx.add(step_sound(k + 50, True), t13 + 0.1 + k * 0.4, 0.008, 0.1)
# up Hill Street: slower steps, climbing
for k in range(int((t16 - t14) / 0.45)): sfx.add(step_sound(k + 70, True), t14 + 0.1 + k * 0.45, 0.01, 0.0)
# the very last house: a porch wind chime; the fan roaring out of the window, the curtains flapping
sfx.add(fade(chimes(t16 - t15 + 1.0, 3), 0.2, 0.8), t15 + 0.1, 0.008, 0.35)
sfx.add(fade(fan_whir(t17 - t16 + 0.2, 1), 0.3, 0.3), t16, 0.016, 0.0)
for k in range(int((t17 - t16) / 0.35)): sfx.add(cloth(0.3, k + 5) * 0.7, t16 + 0.1 + k * 0.35, 0.008, 0.2 * np.sin(k))
sfx.add(whoosh(0.8), t16 + 0.3, 0.008, 0.3)
# knock, knock, knock
for k, tt in enumerate(KN): sfx.add(knock(True, k + 11), tt, 0.05, 0.05)
# the door: the latch, the old hinges; inside: the fan, the room clock
sfx.add(latch(3), tOpen - 0.08, 0.02, 0.0)
sfx.add(creak(0.9, 6) * 0.7, tOpen + 0.02, 0.014, -0.2)
sfx.add(fade(lp(fan_whir(t30 - t18, 2), 1600), 0.4, 0.5), t18, 0.012, 0.25)
for k in range(int((t30 - t18) / 1.0)): sfx.add(tick() * 0.4, t18 + 0.3 + k * 1.0, 0.003, -0.3)
# "Mind the cat.": a meow and a scamper past her feet, a whoosh
sfx.add(meow(0.5, 720, 2), tCat - 0.25, 0.024, 0.0)
for k in range(9): sfx.add(paw(k + 30), tCat + k * 0.09, 0.016, -0.3 + 0.07 * k)
sfx.add(whoosh(0.35), tCat + 0.3, 0.016, 0.2)
sfx.add(cloth(0.3, 9), tCat + 0.2, 0.012, 0.0)
# the reel: the ratchet as he winds; the fan: louder for its shot
sfx.add(fade(ratchet(t22 - t21 + 0.1, 5.5, 1), 0.05, 0.1), t21, 0.016, 0.1)
sfx.add(fade(fan_whir(t23 - t22, 3), 0.15, 0.3), t22, 0.016, 0.0)
sfx.add(fade(ratchet(t24b - t24, 2.0, 2), 0.1, 0.2), t24, 0.006, 0.1)
# he points: a rustle of his sleeve; out over the valley: a gust
sfx.add(cloth(0.4, 12), tPoint, 0.012, 0.1)
sfx.add(whoosh(1.2), t27 + 0.05, 0.01, 0.0)
# the red kite: her giggle across the garden, the flap as it climbs
sfx.add(giggle(0.8, 3), tUp + 0.5, 0.012, -0.2)
sfx.add(flutter(t29 - t28 + 0.2, 7, 15) * 0.7, t28, 0.012, -0.2)
# the classroom: chalk taps, the kids go "ooh"
for k in range(3): sfx.add(chalk(k), t30 + 0.15 + k * 0.18, 0.016, -0.2)
amb.add(ooh(1.4, 9, kids=True), w('n10', 3) + 0.15, 0.022)
# the whole town: psst, psst... and a little gasp from each
for k in range(5):
    sfx.add(psst(0.3, k), tTell + k * 0.32 - 0.12, 0.012, -0.3 + 0.15 * k)
    if k: amb.add(ooh(0.5, 20 + k, gasp=True), tTell + k * 0.32, 0.008)
# four o'clock again: the bell (softer, the late light)
for k, g in enumerate((0.8, 0.65, 0.5, 0.4)): sfx.add(dong(164.8), tFour2 + 0.05 + k * 0.34, 0.022 * g, 0.0)
# the sky full of kites: flapping everywhere, the town laughing and cheering, kids giggling
for k in range(4): sfx.add(flutter(D - t33, 10 + k, 11 + k * 1.5), t33, 0.008, -0.6 + 0.4 * k)
amb.add(fade(crowd(D - t33, 31, 1.0, kids=True), 0.4, 1.0), t33, 0.02)
amb.add(cheer(3.0, 4), t33 + 0.1, 0.03)
sfx.add(flutter(D - t35, 21, 12), t35, 0.012, 0.0)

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
