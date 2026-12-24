"""Score + sound design for "Town Legends #5: The Lost and Found".

Usage: venv/bin/python audio/mix_legend5.py render/ep/legend5/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, a winter storybook in G major: a gentle station waltz (pizzicato bass, celesta, a woodblock tick-tock)
for the legend of the chest; glockenspiel for the frozen pond; a cheeky detective tiptoe in E minor for Mia; a hush and
the station clock at midnight; a hushed E-minor mystery for the bobbing flashlight; a warm harp for Mr. Pip; the tender
theme (celesta over strings) for his story; an old music box with a crackle for sixty years ago, then a lonely minor
music box; a held breath in the dark; a big warm chord as every flashlight clicks on; the festive waltz; a busy search;
a hush and a shimmer for the glint; the tender theme in full for the watch; the cheer; and a cheeky ending.
Sounds: winter wind, a few winter birds by day, the chest's lid creaking, keys jingling into the snow, skates on ice, a
puff of steam, footsteps on boards and in snow, breath in the cold, the station clock and its midnight bong, a steam
train's whistle and hiss, a pocket watch ticking, then bouncing and dropping through the boards, flashlights clicking on,
the crowd's hush, "ooh" and cheer, a board heaved up, a little chain, paper, a laugh.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/legend5/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D); past = Mix(D)

# ---- the cuts (the same formulas as the shot list) ----
tChest, tLid1 = w('n01', 4) - 0.1, w('n01', 12)
tStreet, tDrop = ls('n02') - 0.1, w('n02', 3)
tMorn, tKeys = w('n02', 11) - 0.1, w('n02', 17)
tPond, tFly = ls('n03') - 0.1, w('n03', 6) - 0.05
tBox2, tLid2 = w('n03', 11) - 0.1, w('n03', 13)
tWarm = w('n03', 18) - 0.15
tMia = ls('n04') - 0.1
tNight, tHid = ls('n05') - 0.1, w('n05', 5)
tWait = w('n05', 10) - 0.1
tMid, tTwelve = ls('n06') - 0.1, w('n06', 1)
tBob = w('n06', 4) - 0.12
tPip = ls('n07') - 0.1
tSack = w('n07', 8) - 0.1
ITEMS = [w('n07', 13) - 0.3, w('n07', 15) - 0.25, w('n07', 17) - 0.25]
tJump = ls('m1') - 0.1
tAmaze = w('m1', 2) - 0.1
tP1 = ls('p1') - 0.1
tWalk = w('p1', 3) - 0.1
tBench, tTed = w('p1', 8) - 0.12, w('p1', 10) - 0.15
tAge = ls('p2') - 0.1
tPast, tGive, tDropW = w('p2', 5) - 0.1, w('p2', 7), w('p2', 11) - 0.1
tNever = w('p2', 13) - 0.1
tNow = w('p2', 16) - 0.1
tMiaS = w('p2', 21) - 0.1
tHome = ls('n08') - 0.1
tNext = ls('n09') - 0.1
tWho, tLift = w('n09', 11) - 0.1, w('n09', 12)
tWith, tLit = w('n09', 19) - 0.15, w('n09', 20) - 0.05
tTurn = ls('m2') - 0.1
tSearch, tCorner, tCrack = ls('n10') - 0.1, w('n10', 4) - 0.1, w('n10', 6) - 0.1
tLastB, tHeave = w('n10', 8) - 0.1, w('n10', 11)
tGl, tGlint = w('n10', 14) - 0.1, w('n10', 15)
tWatch = ls('n11') - 0.1
tGiveN, tGiveW = w('n11', 8) - 0.1, w('n11', 10)
tFound = w('n11', 12) - 0.12
tTog = ls('n12') - 0.1
tDay, tSlip = w('n12', 9) - 0.1, w('n12', 19) - 0.2
tBro, tFind = w('n12', 21) - 0.1, w('n12', 22)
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

def toll(f=110, d=4.5):
    """the tower bell: a deep bronze strike"""
    return ov(bell(f, d, partials=((0.5, 0.5, 0.6), (1, 1.0, 0.9), (1.19, 0.5, 1.3), (1.5, 0.35, 1.6), (2.0, 0.4, 1.9), (2.52, 0.2, 2.6), (3.2, 0.12, 3.4))),
              soft_kick(0.6, f * 1.2, f * 0.5) * 0.5, knock(True, 3) * 0.25)


N = None
G_CH = [('G2', ['G3', 'B3', 'D4']), ('A2', ['A3', 'C4', 'E4']), ('E2', ['E3', 'G3', 'B3']), ('D2', ['D3', 'F#3', 'A3']),
        ('D2', ['D3', 'F#3', 'A3']), ('C2', ['C3', 'E3', 'G3']), ('D2', ['F#3', 'A3', 'C4']), ('G2', ['G3', 'B3', 'D4'])]
G_MEL = [['D5', 'B4', 'G4'], ['A4', 'B4', 'C5'], ['B4', 'G4', 'E4'], ['D4', N, N],
         ['D5', 'E5', 'F#5'], ['G5', 'E5', 'C5'], ['D5', 'A4', 'C5'], ['B4', N, N]]

def waltz(t0, t1, gain=0.05, bpm=132, lead='celesta', tock=True, mel=None, chords=None, counter=False, mix=None, bass=True):
    m = mix or music
    mel = mel or G_MEL; chords = chords or G_CH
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


def crackle(d, seed=0, rate=60):
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    for _ in range(int(d * rate)):
        i = r.integers(0, max(1, n - 300)); c = r.normal(0, 1, 240) * np.exp(-np.arange(240) / 30)
        x[i:i + 240] += bp(c, 1500, 7000) * r.uniform(0.2, 1.0)
    return x

# ---- new sounds ----
def snow_step(seed=0, soft=False):
    """a boot in fresh snow: a soft crunch of tiny squeaks over a low thud"""
    r = np.random.default_rng(seed); d = 0.18; n = secs(d); x = np.zeros(n)
    for _ in range(46 if not soft else 30):
        i = int(r.integers(0, n - 160)); c = r.normal(0, 1, 140) * np.exp(-np.arange(140) / 14)
        x[i:i + 140] += c * r.uniform(0.2, 1.0) * np.exp(-i / n * 2.2)
    x = bp(x, 700, 5200)
    t = tvec(d); thud = lp(r.normal(0, 1, n), 260) * np.exp(-t * 35) * 0.6
    y = x / (np.abs(x).max() + 1e-9) + thud / (np.abs(thud).max() + 1e-9) * 0.5
    return fade(y * (0.7 if soft else 1.0), 0.004, 0.05)

def board_step(seed=0, soft=False):
    """a step on the wooden platform: a hollow knock with a little creak"""
    r = np.random.default_rng(seed)
    x = ov(step_sound(seed, True) * 0.6, muffled_knock(seed) * (0.35 if soft else 0.55))
    if seed % 3 == 0: x = ov(x, creak(0.25, seed) * 0.15)
    return x

def fl_click(seed=0):
    """a flashlight's switch: a crisp plastic click"""
    r = np.random.default_rng(seed); t = tvec(0.07)
    a = bp(r.normal(0, 1, len(t)), 2200, 9000) * np.exp(-t * 280)
    b = np.sin(2 * np.pi * r.uniform(2600, 3600) * t) * np.exp(-t * 320) * 0.5
    c = np.sin(2 * np.pi * 420 * t) * np.exp(-t * 90) * 0.25
    return a + b + c

def whistle(d=1.8, f0=440):
    """a steam train's chime whistle: three pipes, a breathy rise and a long hoot"""
    t = tvec(d); n = len(t)
    bend = 0.93 + 0.07 * np.minimum(1, t / 0.18)
    x = np.zeros(n)
    for k, rr in enumerate((1.0, 1.26, 1.5)):
        f = f0 * rr * bend * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t + k))
        ph = 2 * np.pi * np.cumsum(f) / SR
        x += np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph)
    x += bp(np.random.default_rng(3).normal(0, 1, n), 900, 5000) * 0.9
    return fade(x * env_adsr(n, 0.1, 0.2, 0.85, 0.45) / 3.5, 0.02, 0.3)

def steam(d=1.0, seed=0):
    """a hiss of steam"""
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    x = bp(r.normal(0, 1, n), 1800, 9000) * (np.minimum(1, t / 0.08) * np.exp(-t / (d * 0.6)))
    return x / (np.abs(x).max() + 1e-9)

def watch_tick(hi=True):
    """a pocket watch: a tiny bright tick"""
    t = tvec(0.03); f = 5200 if hi else 4400
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 400) + bp(noise(0.03), 4000, 10000) * np.exp(-t * 600) * 0.4

def clink(f=2600, seed=0, d=0.5):
    """a little silver watch landing on wood"""
    return ov(knock(True, seed) * 0.35, bell(f, d, partials=((1, 1.0, 6), (2.4, 0.5, 9), (3.9, 0.25, 14))) * 0.6)

def skate(d=0.7, seed=0):
    """a blade on ice: a gliding scrape"""
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    x = bp(r.normal(0, 1, n), 2500, 7500) * np.sin(np.pi * t / d) ** 1.5
    x += bp(r.normal(0, 1, n), 600, 1500) * np.sin(np.pi * t / d) ** 2 * 0.3
    return x / (np.abs(x).max() + 1e-9)

def breath(d=0.9, seed=0):
    """a little puff of breath in the cold"""
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    x = bp(r.normal(0, 1, n), 350, 2200) * np.sin(np.pi * np.minimum(1, t / d)) ** 2
    return x / (np.abs(x).max() + 1e-9)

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

# ---- the themes (G major) ----
def tender(t0, t1, gain=0.05, bpm=76, box=False, mix=None, minor=False):
    """the tender theme: celesta (or a music box) over strings"""
    m = mix or music
    beat = 60 / bpm
    if minor:
        mel = ['B4', 'E5', 'G5', 'F#5', 'E5', 'B4', 'C5', 'B4', 'A4', 'B4', N, N]
        chords = [['E3', 'G3', 'B3'], ['C3', 'E3', 'G3'], ['A2', 'C3', 'E3'], ['B2', 'D#3', 'F#3']]
    else:
        mel = ['B4', 'D5', 'G5', 'F#5', 'E5', 'B4', 'C5', 'B4', 'A4', 'B4', N, N, 'D5', 'G5', 'B5', 'A5', 'G5', 'D5', 'E5', 'D5', 'C5', 'D5', N, N]
        chords = [['G2', 'B2', 'D3'], ['E2', 'G2', 'B2'], ['C3', 'E3', 'G3'], ['D3', 'F#3', 'A3']]
    t = t0; k = 0
    while t < t1 - 0.05:
        if k % 3 == 0: m.add(strings(chords[(k // 3) % 4], min(3 * beat, t1 - t) + 0.6, 1300, 0.5, 0.8), t, gain * 0.5)
        n_ = mel[k % len(mel)]
        if n_: m.add(music_box(midi(nm(n_)), 1.8) if box else celesta(midi(nm(n_)), 1.4), t, gain * 0.55, 0.15)
        t += beat; k += 1

def mystery(t0, t1, gain=0.05, bpm=80):
    """E minor: a hushed celesta figure over low strings"""
    beat = 60 / bpm; t = t0; k = 0
    fig = ['E5', 'G5', 'B5', 'G5', 'C5', 'E5', 'A5', 'E5', 'B4', 'D#5', 'F#5', 'D#5']
    ch = [['E2', 'G2', 'B2'], ['C2', 'E2', 'G2'], ['B1', 'D#2', 'F#2']]
    while t < t1 - 0.05:
        if k % 4 == 0: music.add(strings(ch[(k // 4) % 3], min(4 * beat, t1 - t) + 0.5, 900, 0.5, 0.6), t, gain * 0.5)
        music.add(celesta(midi(nm(fig[k % len(fig)])), 1.2), t, gain * 0.32, 0.2 * (-1) ** k)
        t += beat; k += 1

def tiptoe(t0, t1, gain=0.05, bpm=112, major=False):
    """a cheeky staccato walk (E minor for the detective, G major for the joke)"""
    beat = 60 / bpm; k = 0; t = t0
    line = ['G2', 'B2', 'D3', 'B2', 'C3', 'E3', 'D3', 'F#2'] if major else ['E2', 'G2', 'B2', 'G2', 'A2', 'C3', 'B2', 'D#2']
    top = ['B3', 'D4', 'C4', 'A3'] if major else ['E3', 'G3', 'F#3', 'B2']
    while t < t1 - 0.05:
        music.add(pz(midi(nm(line[k % 8])), 0.35, 0.4), t, gain * 1.3, -0.1)
        if k % 2 == 1: music.add(woodblock(True), t, gain * 0.12, 0.35)
        if k % 4 == 0: music.add(reed(midi(nm(top[(k // 4) % 4])), beat * 1.6, 1300), t, gain * 0.28, 0.2)
        t += beat; k += 1

# ================= the score =================
# the legend: the station waltz; the lid opens: a harp up
music.add(strings(['G2', 'D3', 'G3'], tChest + 0.6, 1400, 1.0, 0.8), 0.0, 0.02)
waltz(0.15, tPond - 0.05, gain=0.05, bpm=120, mel=G_MEL, chords=G_CH)
harp_gliss(tLid1 - 0.05, ['G3', 'B3', 'D4', 'G4', 'B4', 'D5'], 0.02, 0.05)
music.add(shimmer(1.4, 1568), tLid1 + 0.1, 0.012)
# "the other side of town": a ting as the keys hit the snow; "last night": a curious little reed
music.add(glock(midi(nm('B6')), 1.2), tDrop + 0.35, 0.018, 0.3)
# the frozen pond: the waltz on the glockenspiel, gliding; the mitten flies: a little whoosh up
waltz(tPond + 0.05, tWarm - 0.05, gain=0.05, bpm=120, lead='glock', counter=True, mel=G_MEL, chords=G_CH)
harp_gliss(tFly, ['D5', 'G5', 'B5', 'D6'], 0.016, 0.05)
# "Folded. And still warm.": the music thins to a held chord and a twinkle
music.add(strings(['G3', 'B3', 'D4', 'F#4'], tMia - tWarm + 0.5, 1500, 0.5, 0.6), tWarm, 0.026)
for k, n_ in enumerate(['D6', 'B5', 'G5', 'F#5']): music.add(celesta(midi(nm(n_)), 1.4), tWarm + 0.2 + k * 0.36, 0.018, 0.2)
# Mia decides to find out: the detective tiptoe; one snowy night: softer, sneaking
tiptoe(tMia, tNight - 0.05, gain=0.05)
tiptoe(tNight, tWait - 0.05, gain=0.032, bpm=96)
# "and waited": a held breath
music.add(strings(['E3', 'B3', 'E4'], tMid - tWait + 0.4, 900, 0.8, 0.4), tWait, 0.022)
# midnight: the clock; the flashlight comes bobbing: the hushed mystery over a low drone
music.add(drone(midi(nm('E1')), tPip - tTwelve + 0.4, 0.6, 0.6), tTwelve, 0.03)
mystery(tBob, tPip - 0.05, gain=0.05)
# it's old Mr. Pip: a warm harp and a kind chord; the sack: a pluck per lost thing
harp_gliss(tPip, ['G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5'], 0.022, 0.06)
music.add(strings(['G2', 'D3', 'G3', 'B3'], tJump - tPip + 0.3, 1500, 0.6, 0.4), tPip + 0.05, 0.03)
for k, n_ in enumerate(['B4', 'D5', 'G5', 'F#5', 'D5', 'E5', 'D5']): music.add(celesta(midi(nm(n_)), 1.3), tPip + 0.4 + k * 0.5, 0.02, 0.15)
for k, tt in enumerate(ITEMS): music.add(pz(midi(nm(['D5', 'G5', 'B5'][k])), 0.4, 0.6), tt + 0.35, 0.025, 0.25)
# "Mr. Pip?!": a surprised stab; "You find all of them?": a sparkle of wonder
music.add(stab(['G3', 'B3', 'E4'], 0.25, 2400), tJump + 0.08, 0.024)
music.add(shimmer(1.2, 1760), tAmaze + 0.2, 0.012)
music.add(strings(['C3', 'G3', 'C4', 'E4'], tP1 - tAmaze + 0.3, 1400, 0.4, 0.5), tAmaze, 0.022)
# "Every single night. I walk the whole town end to end.": the tender theme
tender(tP1, tAge - 0.05, gain=0.05, bpm=80)
# "When I was your age": slower, the strings low
tender(tAge, tPast - 0.05, gain=0.045, bpm=70)
# sixty years ago: the waltz as an old music box, slow, with a crackle; the watch drops: the music falls away
waltz(tPast, tDropW + 0.3, gain=0.045, bpm=96, lead='box', tock=False, mel=G_MEL, chords=G_CH, mix=past)
past.add(fade(crackle(tNow - tPast, 21, 9), 0.2, 0.3), tPast, 0.12)
for k, n_ in enumerate(['D5', 'B4', 'G4', 'E4', 'C4']): past.add(music_box(midi(nm(n_)), 1.6), tDropW + 0.35 + k * 0.14, 0.03, 0.2)
# "Never found it.": a lonely music box, minor
tender(tNever, tNow - 0.05, gain=0.05, bpm=66, box=True, mix=past, minor=True)
# back to now, "so nobody should ever lose anything again": the tender theme, warmer; Mia's eyes: a harp
tender(tNow, tHome - 0.05, gain=0.05, bpm=72)
harp_gliss(tMiaS + 0.2, ['B4', 'D5', 'G5', 'B5', 'D6'], 0.016, 0.07)
# Mia thinks about it all the way home: a slow celesta over the minor strings, turning to major
music.add(strings(['E3', 'G3', 'B3'], 1.2, 1100, 0.5, 0.6), tHome, 0.024)
music.add(strings(['C3', 'E3', 'G3', 'D4'], tNext - tHome - 0.9, 1300, 0.5, 0.6), tHome + 1.1, 0.024)
for k, n_ in enumerate(['E5', 'G5', 'B5', 'A5', 'G5', 'D5']): music.add(celesta(midi(nm(n_)), 1.5), tHome + 0.2 + k * 0.38, 0.018, 0.15)
# the next night, the dark platform: a hush and a low pedal; the beam comes up: a held breath, rising
music.add(drone(midi(nm('G1')), tWho - tNext + 0.5, 0.8, 0.5), tNext, 0.026)
for k, n_ in enumerate(['B4', N, 'D5', N, 'C5', N, 'B4']):
    if n_: music.add(celesta(midi(nm(n_)), 1.6), tNext + 0.3 + k * 0.5, 0.014, 0.2)
music.add(strings(['D3', 'A3', 'D4', 'F#4'], tLit - tWho + 0.1, 1200, 0.8, 0.1), tWho, 0.026)
music.add(riser(tLit - tWho + 0.1, 260, 2400), tWho, 0.008)
# "With flashlights.": click-click-click and a big warm chord; the festive waltz
music.add(stab(['G3', 'B3', 'D4', 'G4'], 0.6, 2800), tLit + 0.05, 0.034)
harp_gliss(tLit + 0.05, ['G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5', 'B5'], 0.024, 0.04)
music.add(shimmer(2.0, 1976), tLit + 0.1, 0.018)
music.add(strings(['G2', 'D3', 'G3', 'B3', 'D4'], tSearch - tLit, 2000, 0.3, 0.6), tLit, 0.03)
waltz(tLit + 0.45, tSearch - 0.05, gain=0.05, bpm=120, lead='glock', counter=True, mel=G_MEL, chords=G_CH)
# the search: a busy pizzicato drive, every bench, every corner, every crack
beat = 60 / 144; t = tSearch; k = 0
while t < tLastB - 0.05:
    music.add(pz(midi(nm(['G2', 'G3', 'D3', 'G3', 'E2', 'E3', 'D2', 'D3'][k % 8])), 0.26, 0.45), t, 0.06, -0.1)
    music.add(pz(midi(nm(['B4', 'D5', 'G5', 'D5', 'C5', 'E5', 'A4', 'F#5'][k % 8])), 0.22, 0.6), t + beat / 2, 0.026, 0.25)
    music.add(woodblock(k % 2 == 0), t, 0.012, 0.35 * (-1) ** k)
    t += beat; k += 1
for tt in (w('n10', 3), w('n10', 5), w('n10', 7)): music.add(glock(midi(nm('D6')), 0.8), tt, 0.016, 0.3)
# "under the very last board": the drive stops; strings hold; "something glinted": a shimmer and a celesta star
music.add(strings(['E3', 'B3', 'E4', 'G4'], tWatch - tLastB + 0.3, 1100, 0.3, 0.4), tLastB, 0.026)
music.add(shimmer(2.2, 2093), tGlint, 0.026)
for k, n_ in enumerate(['B5', 'D6', 'G6']): music.add(celesta(midi(nm(n_)), 1.6), tGlint + 0.05 + k * 0.16, 0.022, 0.25)
# "A little silver watch. Lost for sixty years.": the tender theme, big; she gives it to him: a harp
tender(tWatch, tFound - 0.05, gain=0.055, bpm=78)
music.add(strings(['G3', 'B3', 'D4', 'G4'], tFound - tWatch, 1800, 0.8, 0.4), tWatch, 0.02)
harp_gliss(tGiveW - 0.1, ['D4', 'G4', 'B4', 'D5', 'G5'], 0.02, 0.06)
# "found his thing.": the waltz in full, the cheer
music.add(stab(['G3', 'B3', 'D4', 'G4'], 0.6, 2800), tFound + 0.05, 0.034)
music.add(strings(['G2', 'D3', 'G3', 'B3', 'D4'], tTog - tFound + 0.3, 2000, 0.4, 0.8), tFound, 0.03)
waltz(tFound + 0.1, tTog - 0.05, gain=0.055, bpm=126, lead='glock', counter=True, mel=G_MEL, chords=G_CH)
# now they walk the town together: the tender theme on the glockenspiel and celesta
tender(tTog, tDay - 0.05, gain=0.048, bpm=84)
# the chest by day, things nobody lost: the cheeky tiptoe in G; the homework: a stab, a spring; the end
tiptoe(tDay, tBro - 0.05, gain=0.05, bpm=120, major=True)
music.add(stab(['D4', 'G4', 'B4'], 0.2, 2400), tFind + 0.05, 0.026)
music.add(boing(0.45), tFind + 0.15, 0.022, 0.2)
waltz(tFind + 0.4, D - 0.4, gain=0.05, bpm=126, lead='glock', counter=True, mel=G_MEL, chords=G_CH)
music.add(strings(['G2', 'D3', 'G3', 'B3'], D - END + 0.4, 2000, 0.4, 1.0), END - 0.3, 0.03)
music.add(stab(['G3', 'B3', 'D4', 'G4'], 0.6, 2600), END + 0.05, 0.034)
harp_gliss(END + 0.05, ['G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5', 'B5'], 0.024, 0.04)
music.add(shimmer(2.2, 2349), END + 0.1, 0.02)

# ================= sound design =================
# winter air everywhere; winter birds by day
amb.add(fade(wind(tPast, 520), 0.3, 0.4), 0, 0.01)
amb.add(fade(wind(D - tNow, 520), 0.3, 0.4), tNow, 0.011)
for a, b in ((0.0, tStreet), (tMorn, tNight), (tDay, D)): amb.add(fade(birds(b - a, int(a) + 3), 0.3, 0.3), a, 0.006)
amb.add(fade(wind(tPip - tNight, 380), 0.4, 0.4), tNight, 0.008)      # a colder, lower wind at night
# the chest: the lid creaks open on a heap of lost things
sfx.add(creak(0.7, 4) * 0.6, tLid1 - 0.25, 0.016, -0.1)
sfx.add(knock(False, 3) * 0.4, tLid1 + 0.45, 0.008, -0.1)
# the other side of town: footsteps in snow, the keys drop into the snow, he walks on
for k in range(6): sfx.add(snow_step(k + 10), tStreet + 0.2 + k * 0.5, 0.012, 0.15 * (-1) ** k)
sfx.add(lp(chain_rattle(0.4, 2), 4000), tDrop + 0.3, 0.02, 0.1)
sfx.add(plop(3) * 0.3, tDrop + 0.42, 0.006, 0.1)
# the next morning: he opens the chest (creak), lifts his keys (jingle)
sfx.add(creak(0.6, 7) * 0.6, tMorn + 0.3, 0.014, -0.1)
sfx.add(chain_rattle(0.5, 5), tKeys - 0.1, 0.02, 0.0)
# the frozen pond: skates scraping, the mitten flies (whoosh) and lands with a soft pat
for k in range(int((tBox2 - tPond) / 0.75)): sfx.add(skate(0.7, k), tPond + 0.1 + k * 0.75, 0.014, 0.4 * np.sin(k * 1.3))
sfx.add(whoosh(0.5), tFly - 0.05, 0.016, 0.2)
sfx.add(cloth(0.3, 9) * 0.6, tFly + 0.55, 0.012, 0.25)
# by morning: Mia opens the chest; the folded mitten steams
sfx.add(creak(0.6, 11) * 0.6, tLid2 - 0.3, 0.015, -0.1)
sfx.add(lp(steam(1.6, 2), 3500), tWarm + 0.1, 0.006, 0.0)
# one snowy night: Mia tiptoes along the boards to the booth; she waits, breath puffing
for k in range(int((tHid + 0.4 - tNight) / 0.36)): sfx.add(board_step(k + 30, True), tNight + 0.15 + k * 0.36, 0.008, -0.2 + 0.06 * k)
for k in range(3): sfx.add(breath(0.8, k), tWait + 0.2 + k * 1.0, 0.006, 0.1)
# midnight: the station clock ticking, the minute hand clunks onto twelve, a deep bong
for k in range(int((tPip - tMid) / 0.5)): sfx.add(tick() * 0.6, tMid + 0.1 + k * 0.5, 0.006, 0.2)
sfx.add(knock(True, 8) * 0.5, tTwelve - 0.05, 0.012, 0.2)
sfx.add(toll(98, 4.5), tTwelve + 0.05, 0.05, 0.2)
# the flashlight bobbing down the platform: slow footsteps getting closer
nb = int((tSack - tBob) / 0.62)
for k in range(nb): sfx.add(board_step(k + 50), tBob + 0.2 + k * 0.62, 0.004 + 0.008 * k / max(1, nb - 1), 0.25 - 0.4 * k / max(1, nb - 1))
# the sack: a mitten (soft pat), keys (jingle), a teddy (cloth)
sfx.add(cloth(0.5, 2), tSack + 0.1, 0.012, 0.0)
sfx.add(cloth(0.25, 4) * 0.7, ITEMS[0] + 0.35, 0.014, 0.1)
sfx.add(chain_rattle(0.4, 7), ITEMS[1] + 0.3, 0.018, 0.1)
sfx.add(cloth(0.35, 6) * 0.8, ITEMS[2] + 0.35, 0.014, 0.1)
# "Mr. Pip?!": quick little steps, his flashlight swings round
for k in range(3): sfx.add(board_step(k + 70), tJump + 0.05 + k * 0.16, 0.012, -0.2)
sfx.add(whoosh(0.4) * 0.7, tJump + 0.2, 0.01, 0.2)
# the night street: his boots in the snow; he picks up the teddy from the bench
for k in range(int((tAge - tWalk) / 0.55)): sfx.add(snow_step(k + 90), tWalk + 0.15 + k * 0.55, 0.012, 0.15 * (-1) ** k)
sfx.add(cloth(0.5, 12), tTed - 0.2, 0.014, -0.1)
# sixty years ago: the steam train hisses at the platform, its whistle; the watch ticks in his hand
past.add(whistle(1.8, 440), tPast + 0.1, 0.022, 0.35)
for k in range(3): past.add(lp(steam(1.2, k + 4), 5000), tPast + 0.9 + k * 1.1, 0.01, 0.35)
past.add(lp(crowd(tNow - tPast, 12, 1.0, laughs=False), 900), tPast, 0.012)
for k in range(int((tDropW + 0.5 - tGive) / 0.2)): past.add(watch_tick(k % 2 == 0), tGive + k * 0.2, 0.01, 0.0)
# the watch slips: it hits the boards, bounces, and drops through the crack into the dark
past.add(clink(2700, 1), tDropW + 0.35, 0.04, 0.05)
past.add(clink(3100, 2, 0.4), tDropW + 0.63, 0.026, 0.1)
past.add(lp(clink(1800, 3, 0.7), 1500), tDropW + 0.95, 0.03, 0.12)
past.add(whoosh(0.3) * 0.5, tDropW + 0.62, 0.006, 0.1)
# "Never found it.": the train pulls away, far off
past.add(lp(whistle(1.4, 392), 1800), tNever + 0.4, 0.012, 0.4)
# Mia walks home: small boots in the snow
for k in range(int((tNext - tHome) / 0.42)): sfx.add(snow_step(k + 120, True), tHome + 0.15 + k * 0.42, 0.01, 0.1 * (-1) ** k)
# the next night: Pip's footsteps on the dark platform; the whole town holding its breath
for k in range(int((tWho - tNext) / 0.6)): sfx.add(board_step(k + 140), tNext + 0.2 + k * 0.6, 0.012, -0.1)
amb.add(lp(crowd(tLit - tWho + 0.3, 31, 1.0, laughs=False), 400), tWho, 0.012)
sfx.add(fl_click(1), tWho + 0.1, 0.014, 0.0)
sfx.add(ooh(1.2, 2, gasp=True), tLift + 0.1, 0.01, 0.0)
# "With flashlights.": click-click-click-click across the platform, an "ooh", then giggles
r_ = np.random.default_rng(5)
for k in range(14): sfx.add(fl_click(k + 10), tLit + k * 0.045 + r_.uniform(0, 0.03), 0.02 * r_.uniform(0.6, 1.0), r_.uniform(-0.8, 0.8))
amb.add(ooh(2.0, 6), tLit + 0.6, 0.024)
amb.add(crowd(tSearch - tLit - 0.8, 32, 1.0), tLit + 1.2, 0.02)
# the search: footsteps, rustling, knocks on the boards
amb.add(crowd(tLastB - tSearch + 0.3, 33, 1.0, laughs=False), tSearch, 0.016)
for k in range(int((tLastB - tSearch) / 0.3)): sfx.add(board_step(k + 160, True), tSearch + 0.1 + k * 0.3, 0.007, 0.5 * np.sin(k * 1.7))
for k in range(3): sfx.add(rustle(0.5, k + 3), tSearch + 0.3 + k * 0.9, 0.01, 0.3 * (k - 1))
for k in range(4): sfx.add(knock(False, k + 9) * 0.5, tCrack + 0.1 + k * 0.22, 0.008, 0.3 * (-1) ** k)
# the very last board: heaved up with a long creak and a thunk
sfx.add(creak(1.1, 21), tHeave - 0.45, 0.026, 0.1)
sfx.add(knock(True, 22) * 0.6, tHeave + 0.55, 0.014, 0.1)
# "something glinted": the crowd gasps
amb.add(ooh(1.4, 8, gasp=True), tGlint + 0.15, 0.02)
# the watch: lifted by its little chain; into his hands; the whole platform cheers
sfx.add(chain_rattle(0.5, 9) * 0.7, tWatch + 0.25, 0.014, 0.1)
sfx.add(clink(3300, 5, 0.3), tGiveW + 0.1, 0.01, 0.0)
amb.add(cheer(3.2, 4), tFound + 0.05, 0.06)
amb.add(cheer(2.8, 7), tFound + 2.0, 0.035)
amb.add(crowd(tTog - tFound, 34, 1.0), tFound + 1.0, 0.03)
# now: the two of them walking the town (boots in snow, big and small), and his watch ticking again
for k in range(int((tDay - tTog) / 0.5)):
    sfx.add(snow_step(k + 200), tTog + 0.1 + k * 0.5, 0.011, -0.15)
    sfx.add(snow_step(k + 260, True), tTog + 0.33 + k * 0.5, 0.009, 0.15)
for k in range(int((tDay - tTog) / 0.2)): sfx.add(watch_tick(k % 2 == 0), tTog + 0.2 + k * 0.2, 0.004, 0.1)
# the chest by day: Mia slips the homework in (creak, paper)
sfx.add(creak(0.6, 31) * 0.6, tSlip - 0.9, 0.014, -0.1)
sfx.add(paper(0.5, 4), tSlip, 0.016, -0.1)
# her brother finds it: paper; she cracks up
sfx.add(paper(0.4, 5), tFind, 0.02, 0.1)
sfx.add(laugh(1.1, 3), tFind + 0.5, 0.016, 0.3)
sfx.add(laugh(0.9, 8), tFind + 1.6, 0.012, 0.3)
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
