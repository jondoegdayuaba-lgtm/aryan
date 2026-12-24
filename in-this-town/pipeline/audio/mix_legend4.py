"""Score + sound design for "Town Legends #4: The Clock That's Always Early".

Usage: venv/bin/python audio/mix_legend4.py render/ep/legend4/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, a winter storybook: a D-major clockwork waltz (pizzicato bass, celesta, a woodblock tick-tock on the
off-beats) for the legend of the clock, with a big clunk and a ting each time the hand jumps a minute on; a busy little
pizzicato for the clock fixers; a hushed B-minor mystery (celesta, low strings, a harp) for the locked tower; a cheeky
tiptoe for Leo; the waltz again, festive, for New Year's Eve; a climbing pizzicato up the stairs; a held hush in the
clock room until the click; a harp and a warm chord for Mrs. Hale; the tender theme (celesta over strings) for her
Arthur, an old music box with a crackle for long ago; a lonely music box for "all by herself"; a driving countdown for
the run down the stairs; the bells; the waltz in full for the fireworks; and a warm ending.
Sounds: winter wind, the tower clock ticking, the hand's clunk, hammers and a wrench, a chain and a padlock, a winding
ratchet, the crowd in the square, party horns, a creaking door, footsteps on stone stairs, the gears and the pendulum,
the cane, a burst door, the bells, fireworks (whistles, booms, crackle), cheering.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/legend4/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D); past = Mix(D)

# ---- the cuts (the same formulas as the shot list) ----
tFace, tTick1 = w('n01', 4) - 0.1, w('n01', 10)
tFix = ls('n02') - 0.1
tMorn, tTick2 = w('n02', 10) - 0.1, w('n02', 16)
tDusk = ls('n03') - 0.1
tKids, tTick3 = w('n03', 7) - 0.1, w('n03', 13)
tLeo, tRoll = ls('n04') - 0.1, w('n04', 8)
tNYE = ls('n05') - 0.1
tBack, tIn = w('n05', 13) - 0.1, w('n05', 14)
tSt0, tSt1 = w('n05', 18) - 0.1, ls('n06') - 0.1
tClick = w('n06', 12)
tReveal, tPush0, tPush1 = ls('n07') - 0.1, w('n07', 8), w('n07', 11)
tL1 = ls('l1') - 0.1
tTurn = ls('n08') - 0.1
tPhoto = ls('h1') - 0.1
tSepia, tAp0, tAp1 = w('h1', 6) - 0.1, w('h1', 10), w('h1', 13)
tPast = w('h1', 14) - 0.1
tNow = ls('h2') - 0.1
tFam = w('h2', 5) - 0.1
tWin, tDown, tAlone = ls('n09') - 0.1, w('n09', 3) - 0.1, w('n09', 10) - 0.1
tCome, tUp = ls('l2') - 0.1, w('l2', 2)
tDn0, tDn1, tBurst = ls('n10') - 0.1, w('n10', 7) - 0.1, w('n10', 8)
tBell = w('n10', 15)
tHug = ls('n11') - 0.1
tWind, tW0, tW1 = ls('n12') - 0.1, w('n12', 2), w('n12', 6)
tLast, tTick4 = w('n12', 10) - 0.1, w('n12', 17)
END = le('n12') + 0.3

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
def clunk(seed=0):
    """the big minute hand of a tower clock jumping on: a heavy iron clunk with a ring"""
    t = tvec(1.2)
    body = ov(soft_kick(0.5, 120, 48), knock(True, seed) * 0.8)
    ring = bell(330, 1.2, partials=((1, 1.0, 3.0), (2.4, 0.4, 5), (3.9, 0.2, 7))) * 0.25
    return ov(body, ring, hp(noise(0.05), 1800) * np.exp(-tvec(0.05) * 120) * 0.5)

def tower_tick(hi=True):
    """the tower clock's escapement: a woody, slightly metallic tick and tock"""
    t = tvec(0.12); f = 900 if hi else 640
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 60) * 0.6 + bp(noise(0.12), 1500, 6000) * np.exp(-t * 160)
    return x / (np.abs(x).max() + 1e-9)

def ratchet(d, rate=14, seed=0):
    """winding: a fast run of pawl clicks"""
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n); t = 0.0
    while t < d - 0.03:
        c = bp(r.normal(0, 1, secs(0.02)), 1800, 7000) * np.exp(-tvec(0.02) * 260) + np.sin(2 * np.pi * 2600 * tvec(0.02)) * np.exp(-tvec(0.02) * 200) * 0.4
        i = secs(t); x[i:i + len(c)] += c[:n - i] * r.uniform(0.6, 1.0); t += 1 / rate * r.uniform(0.85, 1.15)
    return x / (np.abs(x).max() + 1e-9)

def chain_rattle(d=0.7, seed=0):
    r = np.random.default_rng(seed); n = secs(d + 0.3); x = np.zeros(n)
    for k in range(16):
        f = r.uniform(2400, 5200); b = bell(f, 0.18, partials=((1, 1.0, 18), (1.7, 0.5, 24))) * r.uniform(0.3, 1.0)
        i = secs(r.uniform(0, d) ** 1.3 / d ** 0.3); x[i:i + len(b)] += b[:n - i]
    return x / (np.abs(x).max() + 1e-9)

def padlock(seed=0):
    return ov(knock(True, seed) * 0.5, bell(2100, 0.4, partials=((1, 1.0, 8), (2.6, 0.5, 12))) * 0.6)

def hammer(seed=0):
    return ov(knock(True, seed) * 0.7, bell(1900 + 150 * (seed % 3), 0.3, partials=((1, 1.0, 9), (2.7, 0.4, 14))) * 0.5)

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

def horn(d=0.8, f=520, seed=0):
    r = np.random.default_rng(seed); t = tvec(d)
    fr = f * (1 + 0.05 * np.minimum(1, t / 0.15)) * (1 + 0.01 * np.sin(2 * np.pi * 6 * t)); ph = np.cumsum(fr) / SR
    x = 2 * (ph - np.floor(ph + 0.5)); x = bp(x * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 31 * t))), 450, 3200)
    x += bp(r.normal(0, 1, len(t)), 2000, 7000) * 0.12
    return fade(x / (np.abs(x).max() + 1e-9), 0.03, 0.12)

def crackle(d, seed=0, rate=60):
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    for _ in range(int(d * rate)):
        i = r.integers(0, max(1, n - 300)); c = r.normal(0, 1, 240) * np.exp(-np.arange(240) / 30)
        x[i:i + 240] += bp(c, 1500, 7000) * r.uniform(0.2, 1.0)
    return x

def boom(seed=0, far=False):
    r = np.random.default_rng(seed)
    b = ov(soft_kick(1.2, 70, 24), lp(r.normal(0, 1, secs(0.7)), 260) * np.exp(-np.arange(secs(0.7)) / secs(0.18)) * 0.8)
    cr = crackle(1.5, seed); out = np.zeros(secs(2.2)); out[:len(b)] += b
    i = secs(0.25); out[i:i + len(cr)] += cr * np.exp(-np.arange(len(cr)) / secs(0.6)) * 0.55
    out = lp(out, 650) if far else out
    return out / (np.abs(out).max() + 1e-9)

def fw_whistle(d=0.8, seed=0):
    r = np.random.default_rng(seed)
    g = glide(r.uniform(700, 900), r.uniform(2200, 2800), d) * 0.5 + hp(r.normal(0, 1, secs(d)), 3000) * 0.2
    return fade(g * np.linspace(0.3, 1, secs(d)), 0.05, 0.05)

def toll(f=110, d=4.5):
    """the tower bell: a deep bronze strike"""
    return ov(bell(f, d, partials=((0.5, 0.5, 0.6), (1, 1.0, 0.9), (1.19, 0.5, 1.3), (1.5, 0.35, 1.6), (2.0, 0.4, 1.9), (2.52, 0.2, 2.6), (3.2, 0.12, 3.4))),
              soft_kick(0.6, f * 1.2, f * 0.5) * 0.5, knock(True, 3) * 0.25)

def gears(d, seed=0):
    """inside the clock: a low iron hum, a slow grind and the escapement's little clicks"""
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    hm = bp(r.normal(0, 1, n), 70, 320) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.45 * t))
    gr = bp(r.normal(0, 1, n), 600, 2400) * (0.5 + 0.5 * np.sin(2 * np.pi * 3.0 * t)) ** 4 * 0.25
    return fade((hm / (np.abs(hm).max() + 1e-9) + gr / (np.abs(gr).max() + 1e-9) * 0.3), 0.3, 0.3)

def stone_step(seed=0, soft=False):
    r = np.random.default_rng(seed)
    x = step_sound(seed, soft); g = bp(r.normal(0, 1, secs(0.06)), 2000, 6000) * np.exp(-tvec(0.06) * 90) * 0.3
    x[:len(g)] += g
    return x

N = None
# ---- the clockwork waltz, D major (3/4): D - Bm - G - A ----
W_CH = [('D2', ['A3', 'D4', 'F#4']), ('B1', ['F#3', 'B3', 'D4']), ('G2', ['G3', 'B3', 'D4']), ('A2', ['A3', 'C#4', 'E4'])]
W_MEL = [['A4', 'D5', 'F#5'], ['F#5', 'E5', 'D5'], ['B4', 'D5', 'G5'], ['F#5', 'E5', N],
         ['A4', 'D5', 'F#5'], ['A5', 'G5', 'F#5'], ['G5', 'F#5', 'E5'], ['D5', N, N]]

def waltz(t0, t1, gain=0.05, bpm=132, lead='celesta', tock=True, mel=W_MEL, chords=W_CH, counter=False, mix=None, bass=True):
    m = mix or music
    beat = 60 / bpm; bar = 3 * beat; k = 0; t = t0
    while t < t1 - 0.05:
        root, ch = chords[k % len(chords)]
        for b in range(3):
            tt = t + b * beat
            if tt >= t1 - 0.02: break
            if b == 0:
                if bass: m.add(pz(midi(nm(root)), 0.7, 0.35), tt, gain * 1.4, -0.15)
            else:
                for j, n_ in enumerate(ch): m.add(pz(midi(nm(n_)), 0.35, 0.5), tt + j * 0.008, gain * 0.3, 0.1)
                if tock: m.add(woodblock(b == 1), tt, gain * 0.16, 0.35 if b == 1 else -0.35)
            n_ = mel[k % len(mel)][b]
            if n_:
                f = midi(nm(n_))
                if lead == 'celesta': m.add(celesta(f, 1.0), tt, gain * 0.5, 0.2)
                elif lead == 'box': m.add(music_box(f, 1.6), tt, gain * 0.55, 0.15)
                else: m.add(glock(f, 1.0), tt, gain * 0.42, 0.2)
                if counter and b == 0: m.add(reed(f / 2, bar * 0.9, 1500), tt, gain * 0.22, -0.3)
        t += bar; k += 1

def tender(t0, t1, gain=0.05, bpm=76, box=False, mix=None):
    """the tender theme: celesta (or a music box) over strings, D major"""
    m = mix or music
    beat = 60 / bpm
    mel = ['F#5', 'A5', 'D6', 'C#6', 'B5', 'F#5', 'G5', 'F#5', 'E5', 'F#5', N, N]
    chords = [['D3', 'F#3', 'A3'], ['B2', 'D3', 'F#3'], ['G2', 'B2', 'D3'], ['A2', 'C#3', 'E3']]
    t = t0; k = 0
    while t < t1 - 0.05:
        if k % 3 == 0: m.add(strings(chords[(k // 3) % 4], min(3 * beat, t1 - t) + 0.6, 1300, 0.5, 0.8), t, gain * 0.5)
        n_ = mel[k % len(mel)]
        if n_: m.add(music_box(midi(nm(n_)), 1.8) if box else celesta(midi(nm(n_)), 1.4), t, gain * 0.55, 0.15)
        t += beat; k += 1

def mystery(t0, t1, gain=0.05, bpm=84):
    """B minor: a hushed celesta figure over low strings and a soft harp"""
    beat = 60 / bpm; t = t0; k = 0
    fig = ['B4', 'D5', 'F#5', 'D5', 'G4', 'B4', 'E5', 'B4', 'A#4', 'C#5', 'F#5', 'C#5']
    ch = [['B2', 'D3', 'F#3'], ['G2', 'B2', 'E3'], ['F#2', 'A#2', 'C#3']]
    while t < t1 - 0.05:
        if k % 4 == 0: music.add(strings(ch[(k // 4) % 3], min(4 * beat, t1 - t) + 0.5, 900, 0.5, 0.6), t, gain * 0.5)
        music.add(celesta(midi(nm(fig[k % len(fig)])), 1.2), t, gain * 0.35, 0.2 * (-1) ** k)
        t += beat; k += 1

def tiptoe(t0, t1, gain=0.05, bpm=112):
    """Leo, ten, does not believe it: a cheeky staccato walk"""
    beat = 60 / bpm; k = 0; t = t0
    line = ['D2', 'F#2', 'A2', 'F#2', 'G2', 'B2', 'A2', 'C#2']
    while t < t1 - 0.05:
        music.add(pz(midi(nm(line[k % 8])), 0.35, 0.4), t, gain * 1.3, -0.1)
        if k % 2 == 1: music.add(woodblock(True), t, gain * 0.12, 0.35)
        if k % 4 == 0: music.add(reed(midi(nm(['D3', 'F#3', 'E3', 'A2'][(k // 4) % 4])), beat * 1.6, 1300), t, gain * 0.3, 0.2)
        t += beat; k += 1

# ================= the score =================
# the legend: the clockwork waltz
waltz(0.15, tDusk - 0.05, gain=0.05)
music.add(strings(['D3', 'A3', 'D4'], tFace + 0.5, 1400, 1.2, 0.8), 0.0, 0.02)
# the clock fixers: a busy pizzicato on top
beat = 60 / 132
for k in range(int((tMorn - tFix) / (beat / 2))):
    music.add(pz(midi(nm(['D4', 'F#4', 'A4', 'F#4', 'B4', 'A4', 'G4', 'E4'][k % 8])), 0.25, 0.55), tFix + 0.2 + k * beat / 2, 0.018, 0.3)
# every time the hand jumps on: a clunk and a ting (and a spring for "fast again")
for tt, lvl in ((tTick1, 1.0), (tTick2, 1.0), (tTick3, 0.8)):
    music.add(glock(midi(nm('A6')), 1.4), tt + 0.06, 0.028 * lvl, 0.3)
    music.add(glock(midi(nm('D6')), 1.4), tt + 0.14, 0.02 * lvl, -0.2)
music.add(boing(0.45), tTick2 + 0.12, 0.02, 0.2)
# the locked tower at dusk: the mystery; "winding itself": a harp up and down
mystery(tDusk + 0.05, tLeo - 0.05, gain=0.05)
harp_gliss(w('n03', 12), ['B3', 'D4', 'F#4', 'B4', 'D5', 'F#5', 'B5'], 0.022, 0.05)
music.add(shimmer(1.6, 1976), tTick3, 0.016)
# Leo doesn't believe it: the tiptoe; a raised-eyebrow reed on "clocks"
tiptoe(tLeo, tNYE - 0.05, gain=0.05)
music.add(reed(midi(nm('A3')), 0.25, 1400), tRoll, 0.03, 0.1)
music.add(reed(midi(nm('D3')), 0.35, 1200), tRoll + 0.26, 0.03, 0.1)
# New Year's Eve: the waltz, festive (glockenspiel and a counter-melody); round the back it drops to the bass and the tock
waltz(tNYE + 0.05, tBack - 0.05, gain=0.05, lead='glock', counter=True)
waltz(tBack, tSt0 - 0.05, gain=0.04, lead='celesta', mel=[[N, N, N]] * 8)
# up the stairs: a climbing pizzicato (with the step counter)
scale = ['D3', 'E3', 'F#3', 'G3', 'A3', 'B3', 'C#4', 'D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5']
for k in range(int((tSt1 - tSt0) * 6.5) + 1):
    t = tSt0 + 0.05 + k / 6.5
    if t < tSt1: music.add(pz(midi(nm(scale[min(k, len(scale) - 1)])), 0.3, 0.5), t, 0.03, 0.15 * (-1) ** k)
music.add(riser(tSt1 - tSt0 + 0.2, 300, 2200), tSt0, 0.006)
# the clock room: a held hush, the gears; "something went click": the music stops dead
music.add(strings(['B2', 'F#3', 'B3', 'D4'], tClick - tSt1 + 0.2, 900, 0.8, 0.3), tSt1, 0.025)
music.add(celesta(midi(nm('F#6')), 2.0), w('n06', 7), 0.015, 0.3)
music.add(drone(midi(nm('B1')), tReveal - tClick + 0.6, 0.3, 0.5), tClick + 0.25, 0.03)
# the reveal: a harp, then a warm surprise as she's named
harp_gliss(w('n07', 2) - 0.05, ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5'], 0.026, 0.06)
music.add(strings(['D3', 'A3', 'D4', 'F#4'], tL1 - w('n07', 2) + 0.4, 1500, 0.6, 0.5), w('n07', 2), 0.028)
for k, n_ in enumerate(['A5', 'F#5', 'D5', 'A5', 'B5', 'A5']): music.add(celesta(midi(nm(n_)), 1.2), w('n07', 4) + k * 0.42, 0.022, 0.2)
# "Mrs. Hale?!": a little surprised stab, then a held breath
music.add(stab(['D4', 'F#4', 'B4'], 0.25, 2400), ls('l1') + 0.02, 0.022)
music.add(strings(['F#3', 'B3', 'D4'], tTurn - tL1 + 0.3, 1200, 0.3, 0.5), tL1 + 0.3, 0.018)
# she didn't look surprised: a warm chord, then the tender theme for her Arthur
music.add(strings(['G3', 'B3', 'D4', 'F#4'], tPhoto - tTurn + 0.6, 1600, 0.5, 0.8), tTurn + 0.2, 0.028)
music.add(celesta(midi(nm('D6')), 1.6), w('n08', 5), 0.022)
tender(tPhoto, tSepia - 0.05, gain=0.05)
# long ago: the waltz as an old music box, slow, with a crackle; the square at midnight, far-off fireworks
waltz(tSepia, tNow - 0.05, gain=0.045, bpm=104, lead='box', tock=False, mix=past)
past.add(fade(crackle(tNow - tSepia, 21, 9), 0.2, 0.3), tSepia, 0.12)
# back to now: the tender theme, fuller; the families: strings swell
tender(tNow, tWin - 0.05, gain=0.05)
music.add(strings(['G3', 'B3', 'D4', 'G4'], tWin - tFam + 0.5, 1800, 0.8, 0.8), tFam, 0.022)
# Leo looks down: thin; "all by herself": a lonely music box, minor
music.add(strings(['B2', 'F#3', 'B3'], tAlone - tWin + 0.5, 1100, 0.6, 0.6), tWin, 0.022)
for k, n_ in enumerate(['F#5', 'D5', 'B4', N, 'G4', 'A#4', 'C#5', N, 'B4']):
    if n_: music.add(music_box(midi(nm(n_)), 2.0), tAlone + 0.15 + k * 0.42, 0.03, 0.15)
music.add(strings(['G2', 'B2', 'E3'], tCome - tAlone + 0.3, 1000, 0.6, 0.4), tAlone, 0.022)
# "Come on! We've still got one minute!": the countdown drive, all the way down the stairs and out into the square
beat = 60 / 150; t = tUp - 0.1; k = 0
drive_end = tBell - 0.05
while t < drive_end:
    a = 0.65 + 0.35 * (t - tUp) / (drive_end - tUp)
    music.add(pz(midi(nm(['D2', 'D3', 'A2', 'D3', 'B1', 'B2', 'A1', 'A2'][k % 8])), 0.28, 0.45), t, 0.07 * a, -0.1)
    music.add(pz(midi(nm(['F#4', 'A4', 'D5', 'A4', 'D4', 'F#4', 'C#5', 'E4'][k % 8])), 0.22, 0.6), t + beat / 2, 0.03 * a, 0.25)
    music.add(woodblock(k % 2 == 0), t, 0.012 * a, 0.35 * (-1) ** k)
    if k % 2 == 0: music.add(soft_kick(0.3, 90, 45), t, 0.035 * a)
    t += beat; k += 1
music.add(strings(['D3', 'A3', 'D4', 'F#4'], drive_end - tUp, 1800, 1.0, 0.2), tUp, 0.025)
music.add(riser(1.4, 300, 2600), tBell - 1.3, 0.012)
# the bells, the fireworks: the waltz in full; a hush of strings under her not watching alone
waltz(tBell + 0.05, tWind - 0.05, gain=0.055, lead='glock', counter=True)
music.add(strings(['D3', 'F#3', 'A3', 'D4'], tWind - tBell, 2000, 0.6, 1.0), tBell, 0.03)
music.add(stab(['D4', 'F#4', 'A4', 'D5'], 0.5, 2600), tBell + 0.02, 0.03)
harp_gliss(w('n11', 9), ['D5', 'F#5', 'A5', 'D6', 'F#6'], 0.018, 0.06)
# now he helps her wind it: the tender theme with the glockenspiel; the last jump: a ting and a laugh; the end
tender(tWind, tLast - 0.05, gain=0.045)
waltz(tLast, D - 0.4, gain=0.05, lead='glock', counter=True)
music.add(glock(midi(nm('A6')), 1.6), tTick4 + 0.06, 0.03, 0.3)
music.add(glock(midi(nm('D7')), 1.6), tTick4 + 0.16, 0.022, -0.2)
music.add(boing(0.45), tTick4 + 0.12, 0.02, 0.2)
music.add(strings(['D3', 'A3', 'D4', 'F#4'], D - END + 0.4, 2000, 0.4, 1.0), END - 0.3, 0.03)
music.add(stab(['D4', 'F#4', 'A4', 'D5'], 0.6, 2600), END + 0.05, 0.035)
harp_gliss(END + 0.05, ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6', 'F#6'], 0.025, 0.04)
music.add(shimmer(2.2, 2349), END + 0.1, 0.02)

# ================= sound design =================
# winter air in the square (day, dusk, night); a hush on the stairs; the tower's ticking over the opening
outside = [(0, tSt0), (tDown, tAlone), (tPast, tNow), (tFam, tWin), (tBurst - 0.2, tWind), (tLast, D)]
for k, (a, b) in enumerate(outside): amb.add(fade(wind(b - a, 520), 0.3, 0.4), a, 0.01, 0)
for k in range(int((tFix - 0.2) / 0.5)): sfx.add(tower_tick(k % 2 == 0), 0.2 + k * 0.5, 0.018 if tFace < 0.2 + k * 0.5 < tFix else 0.01, 0.2)
for tt in (tTick1, tTick2, tTick3): sfx.add(clunk(int(tt)), tt + 0.02, 0.06, 0.1)
# the fixers: hammers, a wrench, a ladder creak; the next morning: birds
for k in range(6): sfx.add(hammer(k), tFix + 0.4 + k * 0.38 + (0.15 if k > 2 else 0), 0.016, 0.3)
sfx.add(ratchet(0.6, 18, 2), tFix + 1.6, 0.01, -0.3)
sfx.add(creak(0.6, 8) * 0.5, tFix + 0.2, 0.008, 0.3)
amb.add(fade(birds(tDusk - tMorn, 3), 0.3, 0.3), tMorn, 0.008)
# the locked back door: the chain and the padlock; "winding itself": a ratchet in the dark
sfx.add(chain_rattle(0.8, 1), tDusk + 0.25, 0.018, -0.1)
sfx.add(padlock(1), w('n03', 4), 0.02, -0.1)
sfx.add(ratchet(1.2, 12, 4), tTick3 - 0.6, 0.012, 0.2)
# New Year's Eve: the square full of people, party horns
amb.add(crowd(tBack - tNYE + 0.8, 5, 1.0), tNYE, 0.03)
amb.add(lp(crowd(tSt0 - tBack + 0.4, 6, 1.0), 600), tBack, 0.018)
sfx.add(horn(0.6, 560, 1), tNYE + 0.7, 0.012, 0.3)
sfx.add(horn(0.5, 640, 2), tNYE + 1.6, 0.009, -0.3)
# round the back: the padlock hangs open, footsteps in the snow, the door creaks
sfx.add(padlock(4) * 0.7, tBack + 0.15, 0.012, -0.1)
for k in range(4): sfx.add(lp(step_sound(k + 20, True), 1800), tBack + 0.1 + k * 0.32, 0.01, (-1) ** k * 0.1)
sfx.add(creak(0.9, 3), tIn + 0.1, 0.016, 0.1)
# up the stairs: quick footsteps on stone (6.5 a second), echoing
for k in range(int((tSt1 - tSt0) * 6.5)): sfx.add(stone_step(k + 40, True), tSt0 + 0.05 + k / 6.5, 0.016, (-1) ** k * 0.15)
# the clock room: the gears, the big slow tick of the escapement, the pendulum
inside = [(tSt1, tPast), (tNow, tFam), (tWin, tDown), (tAlone, tDn0), (tWind, tLast)]
for a, b in inside:
    amb.add(gears(b - a, int(a)), a, 0.008)
    for k in range(int((b - a) / 0.5)): sfx.add(tower_tick(k % 2 == 0), a + 0.2 + k * 0.5, 0.012, 0.25)
    for k in range(int((b - a) / 1.11)): sfx.add(whoosh(0.5) * 0.4, a + 0.4 + k * 1.11, 0.004, 0.3 * (-1) ** k)
sfx.add(clunk(7), tClick + 0.02, 0.05, 0.2)                                     # click
sfx.add(ratchet(tPush1 - tPush0 + 0.2, 10, 6), tPush0, 0.014, 0.25)              # the cane pushes the hand
sfx.add(clunk(8) * 0.7, tPush1 + 0.15, 0.03, 0.25)
sfx.add(knock(True, 5) * 0.6, tL1 + 0.05, 0.008, -0.2)                            # he steps back
sfx.add(lp(step_sound(61, True), 1500), tTurn + 0.3, 0.012, 0.2)                 # she turns
sfx.add(knock(False, 6) * 0.5, tTurn + 0.55, 0.008, 0.2)                          # the cane on the boards
# long ago: Arthur pushes the hand; the square, far-off fireworks
past.add(ratchet(tAp1 - tAp0 + 0.2, 10, 9), tAp0, 0.012, 0.25)
past.add(clunk(9) * 0.6, tAp1 + 0.15, 0.025, 0.25)
for k in range(4): past.add(boom(60 + k, far=True), tPast + 0.3 + k * 0.9, 0.05, 0.3 * ((k % 3) - 1))
past.add(lp(crowd(tNow - tPast, 12, 1.0), 900), tPast, 0.02)
# families in the square: a warm murmur; down from the tower: the crowd far below
amb.add(crowd(tWin - tFam + 0.3, 14, 1.0), tFam, 0.022)
amb.add(lp(crowd(tAlone - tDown + 0.3, 15, 1.0), 700), tDown, 0.03)
# "Come on!": she gets up, the cane; down the stairs: two of them running, round and round
sfx.add(cloth(0.5, 3), tUp, 0.02, 0.1)
sfx.add(knock(False, 7) * 0.6, tUp + 0.4, 0.01, 0.1)
for k in range(int((tDn1 - tDn0) * 5.5)):
    sfx.add(stone_step(k + 80), tDn0 + 0.05 + k / 5.5, 0.018, 0.15)
    sfx.add(stone_step(k + 120, True), tDn0 + 0.15 + k / 5.5, 0.012, -0.15)
for k in range(int((tDn1 - tDn0) / 0.9)): sfx.add(whoosh(0.6) * 0.5, tDn0 + k * 0.9, 0.006, 0.3 * (-1) ** k)
amb.add(lp(crowd(tBurst - tDn0 + 0.2, 16, 1.0), 500), tDn0, 0.02)
# the front door bursts open: the square, the crowd counting down
sfx.add(ov(slam() * 0.7, whoosh(0.4)), tBurst - 0.05, 0.05, 0.0)
amb.add(crowd(tBell - tBurst + 0.4, 17, 1.0), tBurst, 0.04)
# the bells: six tolls; the fireworks; the cheer
for k in range(6): sfx.add(toll(98, 4.5), tBell + k * 1.6, 0.075 * (1 - k * 0.12), -0.15 + 0.06 * k)
amb.add(cheer(3.2, 4), tBell - 0.05, 0.06)
amb.add(cheer(2.8, 7), tBell + 2.4, 0.035)
amb.add(crowd(tWind - tBell - 2.0, 18, 1.0), tBell + 2.0, 0.035)
for k, hz in enumerate([560, 620, 700]): sfx.add(horn(0.6, hz, 10 + k), tBell + 0.4 + k * 0.5, 0.012, 0.3 * (k - 1))
fw = [tBell + 0.25 + b * 0.42 + (b % 3) * 0.13 for b in range(12)] + [tHug - 1.6 + b * 0.42 + (b % 3) * 0.13 for b in range(12)]
fw = sorted(set(round(x, 2) for x in fw if tBell < x < tWind - 0.3))
last = -9
for k, tt in enumerate(fw):
    if tt - last < 0.45: continue
    last = tt
    if k % 2 == 0: sfx.add(fw_whistle(0.6, 30 + k), tt - 0.6, 0.012, 0.3 * ((k % 3) - 1))
    sfx.add(boom(40 + k), tt, 0.045, 0.35 * ((k % 3) - 1))
# now: winding together (a ratchet, the clunk of the hand); the last tick; distant fireworks to the end
sfx.add(ratchet(tW1 - tW0 + 0.3, 11, 12), tW0, 0.014, 0.2)
sfx.add(clunk(12) * 0.7, tW1 + 0.15, 0.03, 0.2)
amb.add(lp(crowd(D - tLast, 19, 1.0), 800), tLast, 0.012)
for k in range(5): sfx.add(boom(80 + k, far=True), tLast - 1.0 + k * 0.9, 0.03, 0.3 * ((k % 3) - 1))
for k in range(int((tTick4 - tLast) / 0.5)): sfx.add(tower_tick(k % 2 == 0), tLast + 0.2 + k * 0.5, 0.012, 0.2)
sfx.add(clunk(13), tTick4 + 0.02, 0.06, 0.1)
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
