"""Score + sound design for "Town Legends #6: The Cat Who Rides the Bus".

Usage: venv/bin/python audio/mix_legend6.py render/ep/legend6/build
Writes <build>/mix.wav (48 kHz stereo).
Original music in F major: a bouncy little "bus ride" shuffle (pizzicato bass, ukulele strums, glockenspiel, a shaker)
for the cat who rides the 9; a warmer, slower ride at five o'clock; a curious tiptoe in D minor for "whose cat?" and for
Leo the detective; the ride again, faster, for his Saturday; a sneaky follow for the bakery, the fence and the garden; a
held breath for the three taps; a harp and the tender theme (celesta over strings) when the window opens; an old music
box with a crackle for the photo; a build and a drumroll for the town; a big festive version for Marmalade's Stop; the
tender theme, golden, for the extra minute; and the ride one last time for the end.
Sounds: a sunny street (birds, distant traffic), the bus (diesel idle and drive, air brakes, the pneumatic doors, the
stop bell, a friendly toot), paws on the steps and seats, the meows, the mrrp and the purr, a coin into the fare box,
a pencil, the bakery's shop bell, the fence, a garden, three taps on the glass, the window's latch and hinges, a room
clock, a newspaper, the crowd, a drumroll, the cloth whipped off, party poppers and confetti, a cheer, a little clip,
the street clock's minute hand, and a watch.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/legend6/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D); past = Mix(D)
N = None

# ---- the cuts (the same formulas as the shot list) ----
t2, tDoor1 = w('n01', 8) - 0.12, w('n01', 10) + 0.4
t3 = w('n01', 11) - 0.05
t4, t5 = ls('n02') - 0.06, w('n02', 7) - 0.05
t6 = w('n02', 10) - 0.08
t7, t8, t9 = ls('n03') - 0.06, w('n03', 8) - 0.12, w('n03', 10) - 0.1
t10, t11 = ls('n04') - 0.1, w('n04', 6) - 0.1
t12, t13 = ls('d1') - 0.08, w('d1', 2) - 0.08
tMrrp = t13 + 0.85
t14, t15 = ls('n05') - 0.05, w('n05', 4) - 0.06
t16 = ls('n06') - 0.05
t17, tCoin = w('n06', 4) - 0.08, w('n06', 6) - 0.08
t18, t19, t20 = w('n06', 7) - 0.08, w('n06', 13) - 0.08, w('n06', 21) - 0.15
t21, tHop = ls('n07') - 0.05, w('n07', 5) - 0.05
t22, t23, t24 = w('n07', 7) - 0.08, w('n07', 11) - 0.08, w('n07', 15) - 0.05
t25 = ls('n08') - 0.06
t26, TAPS = w('n08', 6) - 0.1, [w('n08', 7) + 0.05, w('n08', 9) + 0.0, w('n08', 9) + 0.5]
t27, tOpen = ls('n09') - 0.06, w('n09', 2) - 0.25
t28 = w('n09', 3) - 0.06
t29, t30, t31 = ls('j1') - 0.08, ls('l1') - 0.12, ls('j2') - 0.08
t32, t33, t34 = w('j2', 2) - 0.1, w('j2', 14) - 0.1, w('j2', 21) - 0.1
t35, t36 = ls('n10') - 0.08, w('n10', 4) - 0.06
t37, tPull = ls('n11') - 0.08, w('n11', 9) - 0.05
t39, tClip = ls('n12') - 0.06, w('n12', 6) - 0.45
t40 = w('n12', 6) - 0.05
t41, t42 = ls('n13') - 0.06, w('n13', 5) - 0.36
tMin = w('n13', 8) - 0.1
t42b = w('n13', 8) + 0.45
t43 = w('n13', 15) - 0.1
tDown = t43 + 1.35
t44 = w('n13', 20) - 0.05
END = le('n13') + 0.25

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

def reed(f, d, bright=1800, vib=5.0):
    t = tvec(d)
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.004 * np.sin(2 * np.pi * vib * t) * np.clip(t / 0.25, 0, 1))) / SR
    x = np.sin(ph) + 0.45 * np.sin(3 * ph) + 0.22 * np.sin(5 * ph) + 0.1 * np.sin(7 * ph) + 0.35 * np.sin(2 * ph)
    return lp(x, bright) * env_adsr(secs(d), 0.04, 0.1, 0.8, 0.12)

def strings(names, d, cutoff=1600, a=0.6, r=0.9):
    x = pad([midi(nm(n)) for n in names], d, cutoff=cutoff, a=a, r=r, detune=0.008, voices=4)
    t = tvec(len(x) / SR)
    return x * (0.85 + 0.15 * np.sin(2 * np.pi * 5.2 * t))[:len(x)]

def brass(f, d, bright=2200):
    x = saw(f, d) * 0.5 + saw(f * 1.004, d) * 0.35 + saw(f * 0.5, d) * 0.25
    return lp(x, bright) * env_adsr(secs(d), 0.04, 0.12, 0.75, 0.15)

def stab(names, d=0.3, bright=2400):
    return ov(*[brass(midi(nm(n)), d, bright) for n in names])

def harp_gliss(t0, notes, gain, step=0.05, pan=0.0, mix=None):
    for k, n_ in enumerate(notes): (mix or music).add(pz(midi(nm(n_)), 1.2, 0.6), t0 + k * step, gain, pan + (k / max(1, len(notes) - 1) - 0.5) * 0.6)

def woodblock(hi=True, seed=0):
    t = tvec(0.09); f = 1650 if hi else 1150
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 70) + np.sin(2 * np.pi * f * 2.3 * t) * np.exp(-t * 110) * 0.3
    return x + hp(noise(0.09), 2500) * np.exp(-t * 300) * 0.3


# ---- sounds ----
def chain_rattle(d=0.7, seed=0):
    r = np.random.default_rng(seed); n = secs(d + 0.3); x = np.zeros(n)
    for k in range(16):
        f = r.uniform(2400, 5200); b = bell(f, 0.18, partials=((1, 1.0, 18), (1.7, 0.5, 24))) * r.uniform(0.3, 1.0)
        i = secs(r.uniform(0, d) ** 1.3 / d ** 0.3); x[i:i + len(b)] += b[:n - i]
    return x / (np.abs(x).max() + 1e-9)

def boing(d=0.5):
    """comic: a little spring for 'fast again'"""
    t = tvec(d); f = 260 * (1 + 0.6 * t / d) * (1 + 0.18 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 5))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5)

def laugh(d=0.9, seed=0):
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    rate = r.uniform(4.5, 6.0); f0 = r.uniform(150, 260)
    pulses = np.clip(np.sin(2 * np.pi * rate * t), 0, 1) ** 2
    x = bp(r.normal(0, 1, n), 300, 1600) * pulses * 0.8
    x += np.sin(2 * np.pi * (f0 + 20 * np.sin(2 * np.pi * rate * t)) * t) * pulses * 0.35
    return fade(x * np.exp(-t / d * 1.2), 0.03, 0.2)

def crowd(d, seed=0, level=1.0, laughs=True):
    """a square full of people talking (and laughing)"""
    r = np.random.default_rng(seed); n = secs(d)
    x = bp(r.normal(0, 1, n), 250, 2400); am = lp(r.normal(0, 1, n), 6)
    x *= 0.55 + 0.45 * am / (np.abs(am).max() + 1e-9)
    t = 0.2
    while laughs and t < d - 0.8:
        i = secs(t); lg = laugh(r.uniform(0.6, 1.1), int(r.integers(0, 999)))
        x[i:i + len(lg)] += lg[:n - i] * r.uniform(0.6, 1.4); t += r.uniform(0.7, 1.8)
    return fade(x * level / (np.abs(x).max() + 1e-9), 0.3, 0.4)

def cheer(d=2.5, seed=0):
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    env = np.minimum(1, t / 0.12) * np.exp(-t / (d * 0.55))
    x = bp(r.normal(0, 1, n), 350, 3200) * env
    for k in range(6):
        lg = laugh(r.uniform(0.8, 1.5), seed * 10 + k); i = secs(r.uniform(0, 0.5)); x[i:i + len(lg)] += lg[:n - i] * 0.7
    for k in range(2):
        g = glide(r.uniform(1400, 1800), r.uniform(2300, 2900), 0.5) * 0.25; i = secs(r.uniform(0.1, 0.8)); x[i:i + len(g)] += fade(g, 0.05, 0.1)[:n - i]
    return fade(x / (np.abs(x).max() + 1e-9), 0.01, 0.4)

def crackle(d, seed=0, rate=60):
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    for _ in range(int(d * rate)):
        i = r.integers(0, max(1, n - 300)); c = r.normal(0, 1, 240) * np.exp(-np.arange(240) / 30)
        x[i:i + 240] += bp(c, 1500, 7000) * r.uniform(0.2, 1.0)
    return x

def clink(f=2600, seed=0, d=0.5):
    """a little silver watch landing on wood"""
    return ov(knock(True, seed) * 0.35, bell(f, d, partials=((1, 1.0, 6), (2.4, 0.5, 9), (3.9, 0.25, 14))) * 0.6)

def ooh(d=1.6, seed=0, gasp=False):
    """a crowd going 'oooh' (or a quick gasp)"""
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR; x = np.zeros(n)
    for k in range(14):
        f0 = r.uniform(150, 340); dl = r.uniform(0, 0.12)
        f = f0 * (1 + (0.12 if gasp else 0.06) * np.exp(-np.maximum(0, t - dl) * 3)) * (1 + 0.006 * np.sin(2 * np.pi * r.uniform(4, 6) * t))
        ph = np.cumsum(f) / SR; s = 2 * (ph - np.floor(ph + 0.5))
        x += np.roll(s, secs(dl)) * r.uniform(0.6, 1.0)
    x = bp(x, 220, 800 if not gasp else 1300)
    env = np.minimum(1, t / (0.06 if gasp else 0.3)) * np.exp(-t / (d * (0.3 if gasp else 0.55)))
    x = x * env + bp(r.normal(0, 1, n), 600, 3500) * env * (0.6 if gasp else 0.15)
    return fade(x / (np.abs(x).max() + 1e-9), 0.01, 0.25)

def paper(d=0.5, seed=0):
    return rustle(d, seed) * 0.8


def watch_tick(hi=True):
    """a wristwatch: a tiny bright tick"""
    t = tvec(0.03); f = 5200 if hi else 4400
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 400) + bp(noise(0.03), 4000, 10000) * np.exp(-t * 600) * 0.4

def shaker(seed=0):
    r = np.random.default_rng(seed); t = tvec(0.07)
    return hp(r.normal(0, 1, len(t)), 5000) * np.exp(-t * 70) * np.minimum(1, t / 0.008)

def strum(names, gain, t, mix=None, pan=0.1, down=True):
    m = mix or music
    ns = names if down else names[::-1]
    for j, n_ in enumerate(ns): m.add(pz(midi(nm(n_)), 0.45, 0.55), t + j * 0.012, gain, pan)

# ---- the cat ----
def meow(d=0.7, f0=640, seed=0, mood='happy'):
    """a cat's 'mee-ow': a harmonic voice through gliding vowel formants (ee -> ah -> oo)"""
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

def mrrp(d=0.34, f0=430, seed=0):
    """the little trill a cat makes when she says hello"""
    t = tvec(d); u = t / d
    f = f0 * (1 + 0.4 * u) * (1 + 0.01 * np.sin(2 * np.pi * 7 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.zeros(len(t))
    for k in range(1, 11):
        fk = k * f; A = np.exp(-((fk - 600) / 220) ** 2) + 0.7 * np.exp(-((fk - 1700) / 300) ** 2) + 0.05 / k
        x += A * np.sin(k * ph) / k ** 0.4
    trill = 0.55 + 0.45 * np.sin(2 * np.pi * 30 * t) ** 2
    return fade(x * trill * env_adsr(len(t), 0.03, 0.1, 0.8, 0.12) / (np.abs(x).max() + 1e-9), 0.01, 0.05)

def purr(d=2.0, seed=0):
    """a contented purr: a low rumble pulsing at ~26 Hz, louder on the out-breath"""
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    rate = 26 + 1.5 * np.sin(2 * np.pi * 0.3 * t)
    puls = (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(rate) / SR)) ** 3
    br = 0.55 + 0.45 * np.sin(2 * np.pi * t / 1.7) ** 2
    x = lp(r.normal(0, 1, n), 380) * puls * br + np.sin(2 * np.pi * 52 * t) * puls * br * 0.15
    return fade(x / (np.abs(x).max() + 1e-9), 0.2, 0.3)

def paw(seed=0, soft=True):
    """a light paw on a hard floor or step"""
    r = np.random.default_rng(seed); t = tvec(0.06)
    x = lp(r.normal(0, 1, len(t)), 1400) * np.exp(-t * 90) + np.sin(2 * np.pi * r.uniform(180, 260) * t) * np.exp(-t * 70) * 0.5
    return x * (0.6 if soft else 1.0)

def grass_step(seed=0):
    r = np.random.default_rng(seed); t = tvec(0.12)
    return bp(r.normal(0, 1, len(t)), 900, 5000) * np.exp(-t * 35) * np.minimum(1, t / 0.01)

def thump(seed=0, f=95):
    """landing on a cushion"""
    t = tvec(0.22)
    return ov(soft_kick(0.22, f * 1.3, f * 0.7), lp(noise(0.22), 900) * np.exp(-t * 30) * 0.5)

# ---- the bus ----
def engine(d, rpm, seed=0):
    """a diesel bus: firing pulses at rpm(t) Hz (idle ~26, cruising ~45), body rattle and road noise"""
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    f = rpm(t) * (1 + 0.01 * lp(r.normal(0, 1, n), 3) * 40)
    ph = 2 * np.pi * np.cumsum(f) / SR
    puls = (0.5 + 0.5 * np.sin(ph)) ** 5
    x = lp(r.normal(0, 1, n) * puls, 500) * 2.0 + 0.6 * np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph + 0.4) + 0.12 * np.sin(4.5 * ph)
    speed = np.clip((rpm(t) - 26) / 22, 0, 1)
    x += bp(r.normal(0, 1, n), 150, 900) * speed * 0.9      # tyres on the road
    rat = (np.abs(lp(r.normal(0, 1, n), 40)) > 0.02) * bp(r.normal(0, 1, n), 1800, 4500) * 0.05
    x += rat * puls
    return lp(x / (np.abs(x).max() + 1e-9), 1800)

def air_hiss(d=0.8, seed=0):
    """air brakes or the door: 'pssshhh'"""
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    x = bp(r.normal(0, 1, n), 1800, 9500) * np.minimum(1, t / 0.015) * np.exp(-t / (d * 0.45))
    return x / (np.abs(x).max() + 1e-9)

def doors(seed=0, opening=True):
    """the 9's folding doors: a hiss, a slide, a rubbery thunk"""
    x = np.zeros(secs(1.0))
    h = air_hiss(0.55, seed) * 0.8; x[:len(h)] += h
    s = lp(rustle(0.35, seed + 3), 2500) * 0.4; i = secs(0.12); x[i:i + len(s)] += s[:len(x) - i]
    k = muffled_knock(seed) * 0.8; i = secs(0.5); x[i:i + len(k)] += k[:len(x) - i]
    return x

def squeal(d=0.9, f0=2300):
    """brakes: a short squeal"""
    t = tvec(d); f = f0 * (1 - 0.06 * t / d) * (1 + 0.004 * np.sin(2 * np.pi * 9 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return x * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5 * 0.5

def ding(f=1480):
    """the stop bell: ding"""
    return bell(f, 1.1, partials=((1, 1.0, 2.5), (2.0, 0.3, 4), (2.98, 0.2, 6)))

def toot(d=0.32, f=330):
    """a friendly bus horn"""
    t = tvec(d)
    x = saw(f, d) * 0.5 + saw(f * 1.26, d) * 0.4 + saw(f * 2.0, d) * 0.15
    return lp(x, 1600) * env_adsr(len(t), 0.02, 0.05, 0.85, 0.06)

def coin_box(seed=0):
    """a coin into the fare box: a clink, then it rattles down"""
    x = np.zeros(secs(1.0))
    for k, (dt, f, g) in enumerate(((0.0, 3100, 1.0), (0.11, 2700, 0.5), (0.19, 2900, 0.35), (0.25, 2500, 0.25))):
        c = clink(f, seed + k, 0.35) * g; i = secs(dt); x[i:i + len(c)] += c[:len(x) - i]
    return x

def pencil(d=1.0, seed=0):
    """a pencil scribbling on a notepad"""
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    strokes = (0.5 + 0.5 * np.sin(2 * np.pi * 5.5 * t + r.uniform(0, 6))) ** 2
    x = bp(r.normal(0, 1, n), 2500, 8000) * strokes
    return fade(x / (np.abs(x).max() + 1e-9), 0.03, 0.08)

def shop_bell(seed=0):
    """the bakery door's little bell"""
    r = np.random.default_rng(seed); x = np.zeros(secs(1.6))
    for k in range(6):
        b = bell(r.uniform(3200, 4200), 0.9, partials=((1, 1.0, 5), (2.7, 0.4, 8))) * r.uniform(0.4, 1.0)
        i = secs(k * 0.07 + r.uniform(0, 0.03)); x[i:i + len(b)] += b[:len(x) - i]
    return x / (np.abs(x).max() + 1e-9)

def latch(seed=0):
    r = np.random.default_rng(seed); t = tvec(0.08)
    return ov(knock(True, seed) * 0.4, np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 160) * 0.5 + hp(r.normal(0, 1, len(t)), 3000) * np.exp(-t * 260) * 0.4)

def clip_snap(seed=0):
    r = np.random.default_rng(seed); t = tvec(0.06)
    return hp(r.normal(0, 1, len(t)), 2500) * np.exp(-t * 300) + np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 200) * 0.4

def drumroll(d=2.0, seed=0):
    """a snare roll, swelling"""
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n); t = 0.0
    while t < d:
        hit = bp(r.normal(0, 1, secs(0.05)), 1200, 7000) * np.exp(-np.arange(secs(0.05)) / SR * 70)
        hit += np.sin(2 * np.pi * 190 * np.arange(len(hit)) / SR) * np.exp(-np.arange(len(hit)) / SR * 60) * 0.3
        i = secs(t); g = 0.35 + 0.65 * (t / d) ** 1.4; x[i:i + len(hit)] += hit[:n - i] * g * r.uniform(0.8, 1.0)
        t += 1 / 24
    return x / (np.abs(x).max() + 1e-9)

def popper(seed=0):
    """a party popper: a crack and a shower of paper"""
    r = np.random.default_rng(seed); x = np.zeros(secs(1.4)); t = tvec(0.05)
    crack = hp(r.normal(0, 1, len(t)), 900) * np.exp(-t * 120) + np.sin(2 * np.pi * 160 * t) * np.exp(-t * 60) * 0.6
    x[:len(crack)] += crack
    sh = fade(bp(r.normal(0, 1, secs(1.2)), 3000, 9000) * np.exp(-np.arange(secs(1.2)) / SR * 2.5), 0.02, 0.3) * 0.25
    x[secs(0.05):secs(0.05) + len(sh)] += sh
    return x

def traffic(d, seed=0):
    """a distant town: a soft low hum and a car going by now and then"""
    r = np.random.default_rng(seed); n = secs(d)
    x = lp(r.normal(0, 1, n), 220) * 0.5
    tt = r.uniform(1, 4)
    while tt < d - 3:
        car = fade(bp(r.normal(0, 1, secs(3.0)), 200, 1400) * np.sin(np.pi * np.linspace(0, 1, secs(3.0))) ** 2, 0.1, 0.1)
        i = secs(tt); x[i:i + len(car)] += car[:n - i] * r.uniform(0.4, 0.9); tt += r.uniform(4, 9)
    return x / (np.abs(x).max() + 1e-9)

def slide_down(d=0.5, f0=1300, f1=450):
    """a cheeky little slide whistle, for the squeeze"""
    t = tvec(d); f = f0 * (f1 / f0) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_adsr(len(t), 0.02, 0.05, 0.9, 0.1) * (1 + 0.1 * np.sin(2 * np.pi * 7 * t))

# ---- the themes (F major) ----
BUS_CH = [('F2', 'C3', ['F3', 'A3', 'C4', 'F4']), ('D2', 'A2', ['D3', 'F3', 'A3', 'D4']), ('A#1', 'F2', ['A#2', 'D3', 'F3', 'A#3']), ('C2', 'G2', ['C3', 'E3', 'G3', 'C4']),
          ('F2', 'C3', ['F3', 'A3', 'C4', 'F4']), ('A1', 'E2', ['A2', 'C3', 'E3', 'A3']), ('A#1', 'F2', ['A#2', 'D3', 'G3', 'A#3']), ('C2', 'G2', ['C3', 'E3', 'G3', 'A#3'])]
BUS_MEL = [['C5', 'A4', 'F4', 'A4'], ['D5', 'C5', 'A4', N], ['A#4', 'D5', 'F5', 'D5'], ['C5', N, 'G4', N],
           ['C5', 'A4', 'F4', 'A4'], ['E5', 'D5', 'C5', 'A4'], ['A#4', 'D5', 'G5', 'E5'], ['F5', N, 'C5', N]]

def ride(t0, t1, gain=0.05, bpm=112, lead='glock', shake=True, strums=True, counter=False, mix=None, start=0, swing=0.08):
    """the bus ride: oom-pah pizzicato, ukulele off-beats, glockenspiel tune, a shaker on the eighths"""
    m = mix or music
    beat = 60 / bpm; t = t0; k = start
    while t < t1 - 0.05:
        root, fifth, ch = BUS_CH[k % 8]
        for b in range(4):
            tt = t + b * beat
            if tt >= t1 - 0.02: break
            if b in (0, 2): m.add(pz(midi(nm(root if b == 0 else fifth)), 0.6, 0.35), tt, gain * 1.3, -0.15)
            elif strums: strum(ch, gain * 0.22, tt, m, 0.12)
            if shake:
                m.add(shaker(k * 4 + b), tt, gain * 0.05, 0.4)
                m.add(shaker(k * 4 + b + 100), tt + beat * (0.5 + swing), gain * 0.035, 0.4)
            n_ = BUS_MEL[k % 8][b]
            if n_:
                f = midi(nm(n_))
                if lead == 'glock': m.add(glock(f, 1.0), tt, gain * 0.42, 0.2)
                elif lead == 'celesta': m.add(celesta(f, 1.1), tt, gain * 0.5, 0.2)
                else: m.add(reed(f, beat * 0.9, 1700), tt, gain * 0.3, 0.2)
                if counter and b == 0: m.add(reed(f / 2, beat * 3.6, 1400), tt, gain * 0.18, -0.3)
        t += 4 * beat; k += 1

def tender(t0, t1, gain=0.05, bpm=76, box=False, mix=None, minor=False):
    """the tender theme: celesta (or a music box) over strings"""
    m = mix or music
    beat = 60 / bpm
    if minor:
        mel = ['A4', 'D5', 'F5', 'E5', 'D5', 'A4', 'A#4', 'A4', 'G4', 'A4', N, N]
        chords = [['D3', 'F3', 'A3'], ['A#2', 'D3', 'F3'], ['G2', 'A#2', 'D3'], ['A2', 'C#3', 'E3']]
    else:
        mel = ['A4', 'C5', 'F5', 'E5', 'D5', 'A4', 'A#4', 'A4', 'G4', 'A4', N, N, 'C5', 'F5', 'A5', 'G5', 'F5', 'C5', 'D5', 'C5', 'A#4', 'C5', N, N]
        chords = [['F2', 'A2', 'C3'], ['D2', 'F2', 'A2'], ['A#2', 'D3', 'F3'], ['C3', 'E3', 'G3']]
    t = t0; k = 0
    while t < t1 - 0.05:
        if k % 3 == 0: m.add(strings(chords[(k // 3) % 4], min(3 * beat, t1 - t) + 0.6, 1300, 0.5, 0.8), t, gain * 0.5)
        n_ = mel[k % len(mel)]
        if n_: m.add(music_box(midi(nm(n_)), 1.8) if box else celesta(midi(nm(n_)), 1.4), t, gain * 0.55, 0.15)
        t += beat; k += 1

def tiptoe(t0, t1, gain=0.05, bpm=112, major=False):
    """a cheeky staccato walk (D minor for 'whose cat?' and the detective, F major for the follow)"""
    beat = 60 / bpm; k = 0; t = t0
    line = ['F2', 'A2', 'C3', 'A2', 'A#2', 'D3', 'C3', 'E2'] if major else ['D2', 'F2', 'A2', 'F2', 'G2', 'A#2', 'A2', 'C#2']
    top = ['A3', 'C4', 'A#3', 'G3'] if major else ['D3', 'F3', 'E3', 'A2']
    while t < t1 - 0.05:
        music.add(pz(midi(nm(line[k % 8])), 0.35, 0.4), t, gain * 1.3, -0.1)
        if k % 2 == 1: music.add(woodblock(True), t, gain * 0.12, 0.35)
        if k % 4 == 0: music.add(reed(midi(nm(top[(k // 4) % 4])), beat * 1.6, 1300), t, gain * 0.28, 0.2)
        t += beat; k += 1

# ================= the score =================
# the legend: the bus-ride shuffle, sunny; the 9 arrives: a toot; eight o'clock: the clock's two notes
music.add(strings(['F2', 'C3', 'F3'], t2 + 0.4, 1400, 1.0, 0.8), 0.0, 0.02)
ride(0.12, t7 - 0.05, gain=0.05, bpm=112)
music.add(glock(midi(nm('A5')), 1.4), w('n02', 8) - 0.02, 0.02, 0.3)
music.add(glock(midi(nm('F5')), 1.6), w('n02', 8) + 0.3, 0.02, 0.3)
# all the way to the very last stop: the ride, brighter, with a counter-line; the end of the line: a little cadence
ride(t7, t9 - 0.05, gain=0.052, bpm=118, counter=True, start=4)
music.add(stab(['C4', 'F4', 'A4'], 0.3, 2400), t8 + 0.55, 0.02)
# five o'clock: slower and warmer, on the celesta, the strings under it
ride(t9, t10 - 0.05, gain=0.045, bpm=96, lead='celesta', shake=False)
music.add(strings(['F2', 'C3', 'A3'], t10 - t9 + 0.4, 1400, 0.5, 0.6), t9, 0.018)
# "Nobody knew whose cat she was.": the curious tiptoe in D minor; "Marmalade": a warm chord and a harp
tiptoe(t10, t11 - 0.05, gain=0.045, bpm=104)
music.add(strings(['F3', 'A3', 'C4', 'E4'], t12 - t11 + 0.3, 1600, 0.4, 0.5), t11 + 0.05, 0.026)
harp_gliss(w('n04', 11) - 0.05, ['F4', 'A4', 'C5', 'F5', 'A5'], 0.016, 0.05)
# "Morning, Marmalade. The usual?": the ride, light and quiet; her mrrp: a pluck up
ride(t12, t14 - 0.05, gain=0.035, bpm=112, lead='celesta', shake=False, strums=True)
music.add(pz(midi(nm('C6')), 0.5, 0.6), tMrrp + 0.05, 0.018, 0.3)
# Leo, who was eight, decides to find out: the detective tiptoe; the notepad: a cheeky reed
tiptoe(t14, t16 - 0.05, gain=0.05, bpm=116)
# one Saturday: the ride, faster; the chase over the town: full, with a counter-line; the end of the line: a stab
ride(t16, t19 - 0.05, gain=0.05, bpm=124, start=0)
music.add(glock(midi(nm('C6')), 1.0), tCoin + 0.2, 0.02, 0.35)
ride(t19, t20 + 0.1, gain=0.056, bpm=140, counter=True, start=4)
music.add(stab(['C4', 'F4', 'A4', 'C5'], 0.35, 2600), t20 + 0.35, 0.024)
# she hops off; the follow: a sneaky F-major tiptoe (bakery, fence, garden); the squeeze: a slide whistle
tiptoe(t21, t25 - 0.05, gain=0.05, bpm=128, major=True)
music.add(slide_down(0.55), t23 + 0.25, 0.012, 0.2)
# the sill: the music holds its breath; tap, tap, tap: a pluck each; the window opens: harp and warm strings
music.add(strings(['D3', 'A3', 'D4', 'F4'], t27 - t25 + 0.2, 1000, 0.4, 0.3), t25, 0.024)
music.add(riser(TAPS[0] - t25, 300, 1500), t25 + 0.2, 0.005)
for k, tt in enumerate(TAPS): music.add(pz(midi(nm(['A4', 'C5', 'E5'][k])), 0.6, 0.55), tt, 0.022, 0.25)
harp_gliss(tOpen + 0.15, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5', 'A5'], 0.024, 0.05)
music.add(strings(['F2', 'C3', 'F3', 'A3', 'C4'], t29 - tOpen, 1700, 0.6, 0.6), tOpen + 0.15, 0.03)
# she smiles like it's her birthday: a shimmer; "There's my girl": the tender theme
music.add(shimmer(1.6, 1760), w('n09', 7), 0.014)
tender(t29, t30 - 0.05, gain=0.05, bpm=80)
# "Is she... your cat?": two curious notes over a held chord
music.add(strings(['D3', 'F3', 'A3', 'C4'], t31 - t30 + 0.3, 1200, 0.4, 0.5), t30, 0.024)
for k, n_ in enumerate(['A5', 'C6']): music.add(celesta(midi(nm(n_)), 1.4), t30 + 0.7 + k * 0.45, 0.016, 0.2)
# "She was.": the theme in minor; the photo: an old music box with a crackle; "So now she comes to see me": warm again
tender(t31, t32 - 0.05, gain=0.045, bpm=70, minor=True)
tender(t32, t33 - 0.05, gain=0.05, bpm=70, box=True, mix=past, minor=True)
past.add(fade(crackle(t33 - t32, 21, 9), 0.2, 0.3), t32, 0.12)
tender(t33, t35 - 0.05, gain=0.05, bpm=76)
harp_gliss(w('j2', 23) - 0.1, ['C5', 'F5', 'A5', 'C6'], 0.016, 0.06)
# Leo told the driver; the driver told the whole town: a building ride; the newspaper: a stab
ride(t35, t37 - 0.05, gain=0.045, bpm=120, strums=True, start=0)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.3, 2600), t36 + 0.1, 0.022)
# the next Monday: a drumroll under held strings, rising; the cloth flies: the big festive ride
music.add(strings(['C3', 'G3', 'C4', 'E4'], tPull - t37 + 0.2, 1400, 0.6, 0.2), t37, 0.026)
music.add(riser(tPull - t37, 220, 2600), t37, 0.008)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.7, 3000), tPull + 0.05, 0.04)
harp_gliss(tPull + 0.05, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5', 'A5'], 0.026, 0.035)
music.add(shimmer(2.2, 2093), tPull + 0.1, 0.02)
ride(tPull + 0.45, t41 - 0.05, gain=0.058, bpm=126, counter=True, start=0)
# the clip: a glint; her smug face: a little ta-da
music.add(shimmer(1.2, 2349), tClip + 0.05, 0.014)
music.add(stab(['A3', 'C4', 'F4'], 0.2, 2400), t40 + 0.2, 0.018)
music.add(stab(['C4', 'F4', 'A4'], 0.4, 2400), t40 + 0.45, 0.022)
# now the 9 always waits one extra minute: the tender theme, golden; the minute: a celesta tick
tender(t41, t43 - 0.05, gain=0.05, bpm=74)
music.add(celesta(midi(nm('F6')), 1.2), tMin + 0.05, 0.016, 0.3)
# "just in case somebody is still saying goodbye": the theme thins to strings and a music box; she hops down: a harp
music.add(strings(['A#2', 'F3', 'A#3', 'D4'], tDown - t43 + 0.3, 1400, 0.5, 0.5), t43, 0.026)
for k, n_ in enumerate(['D5', 'C5', 'A#4', 'A4']): music.add(music_box(midi(nm(n_)), 1.8), t43 + 0.15 + k * 0.4, 0.024, 0.15)
harp_gliss(tDown, ['C4', 'F4', 'A4', 'C5', 'F5'], 0.018, 0.05)
# the race to the bus and the end card: the ride one last time, a toot, the final chord
ride(t44, D - 0.4, gain=0.05, bpm=120, start=4)
music.add(strings(['F2', 'C3', 'F3', 'A3'], D - END + 0.4, 2000, 0.4, 1.0), END - 0.3, 0.03)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.6, 2600), END + 0.05, 0.034)
harp_gliss(END + 0.05, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5', 'A5'], 0.024, 0.04)
music.add(shimmer(2.2, 2349), END + 0.1, 0.02)

# ================= sound design =================
idle = lambda t: 26 + 0 * t
# a sunny street everywhere outside: birds and a soft far-off town
for a, b in ((0.0, t10), (t14, t17), (t20, t25 + 0.2), (t35, t37), (t41, D)):
    amb.add(fade(birds(b - a, int(a) + 3), 0.3, 0.3), a, 0.006)
    amb.add(fade(traffic(b - a, int(a) + 5), 0.4, 0.4), a, 0.008)
amb.add(fade(birds(t29 - t24, 41), 0.3, 0.3), t24, 0.009)                 # the care-home garden
amb.add(fade(traffic(t37 - t36 + 0.2, 7), 0.2, 0.2), t36, 0.008)
# shot 1-2: the 9 comes down Maple Street, slows, air brakes, the doors open
arr = lambda t: np.interp(t, [0, 2.0, 3.2, 9], [40, 34, 26, 26])
sfx.add(fade(engine(t6 - 0.0 + 1.6, arr, 1), 1.5, 0.3), 0.0, 0.03, -0.2)
sfx.add(squeal(0.8, 2400), t2 + 1.2, 0.004, -0.2)
sfx.add(air_hiss(0.9, 1), t2 + 1.7, 0.012, -0.2)
sfx.add(doors(2), tDoor1 - 0.1, 0.016, -0.1)
sfx.add(toot(0.3), t2 + 0.35, 0.008, -0.3)
# she hops down from the bench and up the steps: paws, one hop, two hops
sfx.add(thump(1, 140) * 0.4, t3 + 0.3, 0.012, 0.1)
for k, dt in enumerate((0.55, 0.75, 1.0, 1.25)): sfx.add(paw(k + 3), t3 + dt, 0.016, 0.05)
# eight o'clock sharp: the street clock's minute hand clunks onto twelve
for k in range(int((t6 - t4) / 0.5)): sfx.add(tick() * 0.5, t4 + 0.2 + k * 0.5, 0.004, 0.25)
sfx.add(knock(True, 8) * 0.5, t5 + 0.45, 0.012, 0.2)
# front seat, window side: a hop onto the seat (soft), the doors close, the 9 pulls away
sfx.add(thump(4, 120) * 0.5, t6 + 0.62, 0.012, 0.1)
sfx.add(doors(5, False), t6 + 1.3, 0.012, -0.1)
dep = lambda t: np.interp(t, [0, 0.6, 2.5, 6], [26, 30, 42, 44])
sfx.add(fade(engine(t9 - t6 - 1.4, dep, 3), 0.3, 0.3), t6 + 1.6, 0.03, -0.1)
sfx.add(whoosh(1.0), t7 + 0.5, 0.012, 0.3)
sfx.add(squeal(0.9, 2300), t8 + 0.1, 0.005, 0.0)
sfx.add(air_hiss(1.0, 7), t8 + 0.6, 0.012, 0.0)
# five o'clock: the 9 heading home in the golden light
sfx.add(fade(engine(t10 - t9 + 0.3, lambda t: 40 + 0 * t, 9), 0.3, 0.3), t9, 0.024, 0.0)
# inside the bus: the engine through the floor, the passengers murmuring; the driver; the mrrp
sfx.add(fade(lp(engine(t14 - t10 + 0.2, lambda t: 40 + 2 * np.sin(t * 0.7), 11), 600), 0.3, 0.3), t10, 0.03, 0.0)
amb.add(lp(crowd(t11 - t10 + 0.3, 12, 1.0, laughs=False), 1200), t10, 0.008)
sfx.add(mrrp(0.34, 440, 1), tMrrp, 0.03, 0.15)
# Leo across the road: the 9 pulls away; the notepad: pencil scribbles
sfx.add(fade(engine(4.5, lambda t: np.interp(t, [0, 3], [30, 44]), 13), 0.2, 1.5), t14, 0.02, 0.4)
sfx.add(doors(6, False), t14 - 0.2, 0.008, 0.4)
sfx.add(rustle(0.4, 3), t15 + 0.1, 0.01, 0.0)
sfx.add(pencil(1.1, 4), t15 + 0.6, 0.012, 0.1)
# one Saturday: the cat hops in, Leo's sneakers up the steps; the coin into the fare box; he plops down
sfx.add(fade(engine(t19 - t16, idle, 15), 0.2, 0.2), t16, 0.024, -0.1)
for k, dt in enumerate((0.45, 0.62, 0.8)): sfx.add(paw(k + 20), t16 + dt, 0.014, 0.0)
for k in range(4): sfx.add(step_sound(k + 30, True), t16 + 0.4 + k * 0.24, 0.014, 0.1)
sfx.add(coin_box(3), tCoin + 0.16, 0.03, 0.1)
sfx.add(thump(7, 110), t18 + 0.3, 0.02, 0.05)
sfx.add(doors(8, False), t18 + 1.0, 0.01, -0.1)
# and rode all the way: the bus in full flight over the town; a stop bell; the brakes at the end of the line
sfx.add(fade(engine(t20 - t19 + 0.3, lambda t: 46 + 3 * np.sin(t * 2), 17), 0.2, 0.2), t19, 0.034, 0.0)
sfx.add(whoosh(0.8), t19 + 0.2, 0.012, -0.3)
sfx.add(ding(1480), t19 + 0.7, 0.012, 0.3)
sfx.add(squeal(0.8, 2200), t20 + 0.05, 0.006, 0.0)
sfx.add(air_hiss(1.0, 9), t20 + 0.5, 0.014, 0.0)
# at the last stop: the doors hiss open, she hops off (paw), Leo peeks out
sfx.add(fade(engine(t22 - t21 + 0.5, idle, 19), 0.2, 0.6), t21, 0.02, -0.2)
sfx.add(doors(10), t21 + 0.05, 0.014, -0.1)
sfx.add(paw(31, False), tHop + 0.3, 0.02, 0.0)
sfx.add(paw(32), tHop + 0.45, 0.014, 0.0)
# trotting past the bakery: quick paws, the shop bell as the baker waves
for k in range(int((t23 - t22) / 0.12)): sfx.add(paw(k + 40), t22 + 0.05 + k * 0.12, 0.009, 0.1 * np.sin(k))
sfx.add(shop_bell(2), t22 + 0.2, 0.014, 0.35)
# squeezed under a fence: a scrape of fur on wood and the pickets rattling
sfx.add(rustle(0.7, 8), t23 + 0.2, 0.014, 0.0)
sfx.add(lp(knock(False, 11), 2500) * 0.4, t23 + 0.6, 0.008, 0.1)
# the garden: paws on grass, Leo's careful steps
for k in range(int((t25 - t24) / 0.2)): sfx.add(grass_step(k + 50), t24 + 0.1 + k * 0.2, 0.006, -0.2)
for k in range(int((t25 - t24) / 0.45)): sfx.add(grass_step(k + 80) * 1.4, t24 + 0.3 + k * 0.45, 0.006, 0.3)
# one leap onto the sill; tap... tap... tap
sfx.add(whoosh(0.4) * 0.7, t25 + 0.2, 0.008, 0.0)
sfx.add(paw(60, False), t25 + 0.55, 0.02, 0.0)
for k, tt in enumerate(TAPS): sfx.add(glass_knock(k), tt, 0.03, 0.05)
# the window opens: the latch, the old hinges
sfx.add(latch(3), tOpen - 0.05, 0.02, 0.0)
sfx.add(creak(0.8, 6) * 0.7, tOpen + 0.05, 0.012, -0.2)
sfx.add(creak(0.7, 9) * 0.7, tOpen + 0.12, 0.01, 0.2)
# inside Mrs. June's room: a quiet room and the wall clock
for k in range(int((t35 - t27) / 1.0)): sfx.add(tick() * 0.4, t27 + 0.3 + k * 1.0, 0.003, -0.3)
# "There's my girl!": she scoops her up (cloth), a happy meow, a big purr
sfx.add(cloth(0.5, 3), t29 + 0.05, 0.014, 0.0)
sfx.add(meow(0.6, 700, 2), t29 + 0.55, 0.026, 0.1)
sfx.add(purr(t30 - t29 - 0.6, 4), t29 + 0.8, 0.03, 0.0)
# Leo pops up at the sill: a rustle of the bush
sfx.add(rustle(0.4, 12), t30 + 0.1, 0.012, -0.2)
# the photo: (the music box and the crackle); now she comes to see me: purring on her lap
sfx.add(purr(t35 - t33, 6), t33, 0.026, 0.1)
sfx.add(meow(0.5, 760, 5, 'ask'), w('j2', 23) + 0.3, 0.016, 0.1)
# Leo told the driver: the 9 idling at the stop in the evening
sfx.add(fade(engine(t36 - t35 + 0.4, idle, 21), 0.2, 0.3), t35, 0.022, 0.1)
# the whole town: the newspaper
sfx.add(paper(0.6, 4), t36 + 0.05, 0.02, 0.0)
sfx.add(paper(0.4, 6), t36 + 0.9, 0.012, 0.0)
# the next Monday: the crowd at the last stop, a drumroll; the cloth whipped off; poppers, confetti, the cheer
amb.add(fade(crowd(tPull - t37 + 0.2, 31, 1.0), 0.3, 0.1), t37, 0.016)
sfx.add(drumroll(tPull - t37 - 0.2, 3), t37 + 0.2, 0.014, 0.0)
sfx.add(whoosh(0.6), tPull - 0.05, 0.026, 0.0)
sfx.add(cloth(0.4, 7), tPull, 0.02, 0.0)
for k, (dt, pn) in enumerate(((0.05, -0.5), (0.18, 0.5), (0.3, -0.2), (0.42, 0.3))): sfx.add(popper(k + 1), tPull + dt, 0.02, pn)
amb.add(cheer(3.4, 4), tPull + 0.05, 0.07)
amb.add(cheer(3.0, 7), tPull + 2.0, 0.04)
amb.add(crowd(t41 - tPull - 1.0, 34, 1.0), tPull + 1.2, 0.026)
# her very own bus pass: the clip; a proud mrrp
sfx.add(clip_snap(2), tClip + 0.02, 0.02, 0.0)
sfx.add(mrrp(0.36, 470, 6), t40 + 0.35, 0.026, 0.1)
amb.add(ooh(1.4, 9), tClip + 0.15, 0.016)
# the golden 5 o'clock: the 9 waiting at Marmalade's Stop, doors open, idling
sfx.add(fade(engine(t43 - t41 + 0.2, idle, 23), 0.3, 0.3), t41, 0.02, -0.1)
for k in range(int((tMin + 0.5 - t42) / 0.5)): sfx.add(tick() * 0.5, t42 + 0.1 + k * 0.5, 0.005, 0.2)
sfx.add(knock(True, 12) * 0.5, tMin + 0.05, 0.012, 0.2)
for k in range(int((t43 - t42b) / 0.25)): sfx.add(watch_tick(k % 2 == 0), t42b + 0.4 + k * 0.25, 0.006, 0.1)
# goodbye: a last purr, she hops down onto the sill
sfx.add(purr(tDown - t43, 8), t43, 0.022, 0.0)
sfx.add(whoosh(0.35) * 0.6, tDown, 0.008, 0.0)
sfx.add(paw(70, False), tDown + 0.4, 0.016, 0.0)
# the race across the garden to the bus: quick paws on the grass, the idling 9, a last toot, the doors
for k in range(int((END - t44) / 0.11)): sfx.add(grass_step(k + 90), t44 + 0.05 + k * 0.11, 0.006, 0.2)
sfx.add(fade(engine(D - t44, idle, 25), 0.4, 0.6), t44, 0.012, 0.3)
sfx.add(toot(0.25, 330), END - 0.7, 0.008, 0.3)
sfx.add(toot(0.25, 330), END - 0.4, 0.008, 0.3)
sfx.add(whoosh(0.5), END - 0.2, 0.015)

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
old = sps.sosfilt(sps.butter(2, [250, 4200], 'band', fs=SR, output='sos'), old, axis=0)     # long ago: a little thin, like an old record
old = reverb(old, wet=0.3, length=1.8, decay=2.8)[:n]
fx = reverb(sfx.buf[:n], wet=0.16, length=1.4, decay=3.2)[:n]
bed = mus * 2.5 + old * 2.5 + amb.buf[:n] * 2.0
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.6 + to_st(vo, 0) * 0.92
import protect as _pr   # keep every word on top of the bed
_vo = to_st(vo, 0) * 0.92
out = _vo + _pr.protect(out - _vo, _vo, SR)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
