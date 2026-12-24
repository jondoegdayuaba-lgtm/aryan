"""Score + sound design for "Explained #5: Why do onions make you cry?".

Usage: venv/bin/python audio/mix_explain5.py render/ep/explain5/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own: a melodramatic soap-opera string swell for the whole family in tears; the tape stop
at "Nobody's sad" and a villain brass "dun-dun-DUN" for the onion fighting back; the curious A-minor explainer groove
for the onion cells; a stab for the slice; a low science pulse for the eye, with zaps down the nerves; the villain
again for "secret weapon"; a hopping pizzicato for the rabbit; a bright major groove for the two tips; a goofy tuba
march for little brother in his goggles; and the series sting.
Sounds: the knife chopping on the board, sniffles, the pot simmering, the onion face popping on, jelly wobbles, cells
bursting, the chemicals mixing, the gas hissing up, a wet blink, tears flooding and dripping, birds in the meadow, the
rabbit's hops, its bite and its whimper, the fridge door's suction and hum, the cold air, a frosty sparkle, a
slow-motion drop for "cold slows it down", the sharp knife's shing, Max's footsteps and snorkel, the goggle snap.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain5/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))
def smooth(a, b, x):
    k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k)

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- key moments (the same formulas as the shot list) ----
tMom, tLily = ls('n02') - 0.1, w('n02', 3) - 0.1
tDad = ls('d1') - 0.1
tOnion, tFace, tFight = ls('n03') - 0.1, w('n03', 3), w('n03', 5)
tZoom, tCells, tWob = ls('n04') - 0.1, w('n04', 4) - 0.1, w('n04', 10)
tApart, tKids = ls('n05') - 0.1, w('n05', 7)
tSlice, tKnife, tMix = ls('n06') - 0.1, w('n06', 3), w('n06', 9)
tGas, tFloat = ls('n07') - 0.1, w('n07', 7) - 0.1
tL1 = ls('l1') - 0.1
tEye, tSting = ls('n08') - 0.1, w('n08', 6)
tTears, tFlood, tWash = ls('n09') - 0.1, w('n09', 10) - 0.1, w('n09', 14)
tWeapon, tWild = ls('n10') - 0.1, w('n10', 5) - 0.1
tB, tAway = w('n10', 9), w('n10', 13) + 0.05
tFridge, tOpen, tIn, tCold, tSlow = ls('n11') - 0.1, w('n11', 4) - 0.3, w('n11', 10), w('n11', 11) - 0.1, w('n11', 12)
tSharp, tSharpW, tCut0, tCut1 = ls('n12') - 0.1, w('n12', 3), w('n12', 5), w('n12', 11)
tMax, tWalk = ls('n13') - 0.1, w('n13', 3)
tM1, tNope = ls('m1') - 0.1, w('m1', 3)
tHelp, tGog = ls('n14') - 0.1, w('n14', 9)
END = le('n14') + 0.25
# the shots in the kitchen where Dad is chopping (the knife hits the board every pi/7.5 s)
CHOP = [(0.0, tDad), (tFloat, tL1), (tMax, tM1), (tHelp, D)]
KITCHEN = [(0.0, tZoom + 0.6), (tFloat, tEye), (tWeapon, tWild), (tFridge, tSharp), (tMax, D)]

# ---- instruments (the series' own) ----
def marimba(f, d=0.5):
    t = tvec(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30) + 0.1 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t * 60)
    return fade(x * (1 - np.exp(-t * 900)), 0.001, 0.05)

def glock(f, d=1.3):
    return ov(music_box(f, d) * 0.7, bell(f * 2, d * 0.6, partials=((1, 1.0, 3), (2.76, 0.3, 6))) * 0.25)

def shaker():
    return hp(noise(0.05), 6000) * fade(np.ones(secs(0.05)), 0.003, 0.04)

def brass(f, d, bright=2200):
    x = saw(f, d) * 0.5 + saw(f * 1.004, d) * 0.35 + saw(f * 0.5, d) * 0.25
    return lp(x, bright) * env_adsr(secs(d), 0.03, 0.12, 0.75, 0.12)

def stab(names, d=0.22, bright=2600):
    return ov(*[brass(midi(nm(n)), d, bright) for n in names])

_pl = {}
def pz(f, d=0.7, b=0.35):
    k = (round(f, 2), d, b)
    if k not in _pl: _pl[k] = pluck(f, d, b)
    return _pl[k]

def strings(names, d, a=0.5, r=0.8, vib=5.5, bright=2600):
    """a sustained section with vibrato: the soap-opera swell"""
    t = tvec(d); out = np.zeros(len(t))
    for n_ in names:
        f = midi(nm(n_))
        for dt in (-0.004, 0.0, 0.005):
            ph = 2 * np.pi * np.cumsum(f * (1 + dt) * (1 + 0.006 * np.sin(2 * np.pi * vib * t + dt * 900))) / SR
            out += (2 * ((ph / (2 * np.pi)) % 1) - 1) * 0.3
    out = lp(out, bright) * env_adsr(len(t), a, 0.2, 0.85, r)
    return out / (len(names) * 1.2)

CH_MIN = [('A2', ['A3', 'C4', 'E4', 'A4']), ('F2', ['F3', 'A3', 'C4', 'F4']), ('C3', ['C4', 'E4', 'G4', 'C5']), ('G2', ['G3', 'B3', 'D4', 'G4'])]
CH_MAJ = [('C3', ['C4', 'E4', 'G4', 'C5']), ('G2', ['G3', 'B3', 'D4', 'G4']), ('A2', ['A3', 'C4', 'E4', 'A4']), ('F2', ['F3', 'A3', 'C4', 'F4'])]

def groove(t0, t1, gain=0.06, chords=CH_MIN, lead='marimba', drums=True, bass=True, arp=True, bpm=100):
    beat = 60 / bpm; bar = 4 * beat; k = 0; t = t0
    while t < t1 - 0.05:
        root, notes = chords[k % len(chords)]
        for b in range(8):
            tt = t + b * beat / 2
            if tt >= t1: break
            if bass and b in (0, 4): music.add(pz(midi(nm(root)), 0.7, 0.35), tt, gain * 1.4, -0.1)
            if bass and b == 6: music.add(pz(midi(nm(root)) * 1.5, 0.4, 0.35), tt, gain * 0.9, -0.1)
            if arp:
                f = midi(nm(notes[[0, 1, 2, 3, 2, 1, 2, 3][b]]))
                if lead == 'marimba': music.add(marimba(f * 2, 0.4), tt, gain * 0.55, 0.25 if b % 2 else -0.25)
                else: music.add(glock(f * 2, 0.9), tt, gain * 0.28, 0.25 if b % 2 else -0.25)
            if drums:
                if b in (0, 4): music.add(soft_kick(0.3, 100, 45), tt, gain * 1.2)
                if b in (2, 6): music.add(hp(noise(0.08), 2500) * np.exp(-tvec(0.08) * 40), tt, gain * 0.35)
                music.add(shaker(), tt, gain * 0.25, 0.3)
        t += bar; k += 1

def pulse(t0, t1, gain=0.05, bpm=100):
    beat = 60 / bpm
    music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('B3')), midi(nm('C4'))], t1 - t0 + 0.6, cutoff=900, a=0.6, r=0.8), t0, gain * 1.5)
    t = t0; k = 0
    mel = ['E5', 'C5', 'B4', 'A4', 'E5', 'D5', 'C5', 'B4']
    while t < t1 - 0.05:
        music.add(tick(), t, gain * 0.5, 0.35 if k % 2 else -0.35)
        if k % 4 == 0: music.add(soft_kick(0.4, 70, 38), t, gain * 1.2)
        if k % 2 == 0: music.add(marimba(midi(nm(mel[(k // 2) % len(mel)])), 0.5), t + beat * 0.5, gain * 0.45, 0.2)
        t += beat; k += 1

def tuba(n, d=0.5):
    f = midi(nm(n))
    x = saw(f, d) * 0.5 + np.sin(2 * np.pi * f * tvec(d)) * 0.6
    return lp(x, 700) * env_adsr(secs(d), 0.04, 0.1, 0.8, 0.15)

def march(t0, t1, gain=0.05, bpm=116):
    """the goofy goggles march: tuba oom-pah, a snare, a whistle-ish lead"""
    beat = 60 / bpm; k = 0; t = t0
    low = ['C2', 'G2', 'C2', 'G2', 'F2', 'C3', 'G2', 'D3']
    mel = ['E5', 'G5', 'E5', 'C5', 'D5', 'F5', 'E5', 'D5']
    while t < t1 - 0.05:
        music.add(tuba(low[k % len(low)], beat * 0.55), t, gain * 1.3, -0.1)
        music.add(hp(noise(0.09), 1800) * np.exp(-tvec(0.09) * 35), t + beat * 0.5, gain * 0.45, 0.2)
        if k % 2 == 0: music.add(glock(midi(nm(mel[(k // 2) % len(mel)])), 0.6), t, gain * 0.3, 0.25)
        t += beat; k += 1

# ---- sounds ----
def chop(seed=0):
    """the knife through the onion onto the board"""
    r = np.random.default_rng(seed)
    crunch = bp(r.normal(0, 1, secs(0.05)), 1500, 6000) * np.exp(-tvec(0.05) * 70)
    thunk = ov(soft_kick(0.12, 320, 150) * 0.8, bp(r.normal(0, 1, secs(0.04)), 500, 1800) * np.exp(-tvec(0.04) * 90) * 0.6)
    return ov(crunch * 0.5, thunk)

def sniff(seed=0, d=0.28):
    r = np.random.default_rng(seed); t = tvec(d)
    x = bp(r.normal(0, 1, secs(d)), 900, 3200) * np.sin(np.pi * t / d) ** 2 * (0.7 + 0.3 * np.sin(2 * np.pi * 22 * t))
    return x / (np.abs(x).max() + 1e-9)

def simmer(d, seed=0):
    r = np.random.default_rng(seed); x = np.zeros(secs(d)); t = 0.0
    while t < d - 0.1:
        f0 = r.uniform(300, 700); dd = r.uniform(0.03, 0.07)
        b_ = glide(f0, f0 * 1.6, dd) * np.sin(np.pi * tvec(dd) / dd)
        s = secs(t); x[s:s + len(b_)] += b_[:len(x) - s] * r.uniform(0.2, 1.0)
        t += r.exponential(0.09)
    return fade(x / (np.abs(x).max() + 1e-9) * 0.6 + lp(noise(d), 400) * 0.2, 0.2, 0.2)

def bloop(f0=200, f1=520, d=0.3):
    return glide(f0, f1, d) * np.exp(-tvec(d) * 6)

def squish(d=0.35, seed=0):
    r = np.random.default_rng(seed)
    return ov(lp(r.normal(0, 1, secs(d)), 900) * np.sin(np.pi * tvec(d) / d) * 0.7, glide(260, 140, d) * 0.4 * np.exp(-tvec(d) * 5))

def wobble(d=1.2):
    t = tvec(d); f = 140 + 40 * np.sin(2 * np.pi * 5 * t)
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + lp(noise(d), 500) * 0.3 * (0.5 + 0.5 * np.sin(2 * np.pi * 5 * t)), 0.1, 0.3)

def tape_stop(d=0.5):
    t = tvec(d); f = 300 * (1 - t / d) ** 2 + 30
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = lp(np.sign(np.sin(ph)) * 0.4 + np.sin(ph) * 0.6, 1200) * (1 - t / d)
    return fade(x, 0.005, 0.05)

def hiss(d):
    return fade(bp(noise(d), 1800, 9000) * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * tvec(d))), 0.2, 0.3)

def zap(d=1.0, seed=0):
    r = np.random.default_rng(seed); t = tvec(d)
    buzz = np.sign(np.sin(2 * np.pi * 60 * t + 3 * np.sin(2 * np.pi * 7 * t))) * 0.3 + bp(r.normal(0, 1, secs(d)), 2000, 8000) * (r.random(secs(d)) < 0.08) * 1.0
    return fade(lp(buzz, 5000), 0.02, 0.2)

def blink():
    return ov(squish(0.22, 7) * 0.8, lp(noise(0.12), 1200) * np.exp(-tvec(0.12) * 25) * 0.4)

def flood(d=2.0):
    t = tvec(d)
    nz = noise(d); k = t / d
    x = (lp(nz, 600) * (1 - k) + lp(nz, 2400) * k) * k ** 0.6
    return fade(x / (np.abs(x).max() + 1e-9), 0.2, 0.4)

def boing(f0=180, d=0.45):
    t = tvec(d); f = f0 * (1 + 0.6 * np.sin(2 * np.pi * 11 * t) * np.exp(-t * 6))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5)

def hop():
    return ov(soft_kick(0.14, 180, 90) * 0.7, lp(noise(0.06), 1400) * np.exp(-tvec(0.06) * 50) * 0.4)

def chomp(seed=0):
    r = np.random.default_rng(seed)
    crunch = bp(r.normal(0, 1, secs(0.09)), 700, 4200) * np.exp(-tvec(0.09) * 40)
    return ov(crunch * 0.8, soft_kick(0.12, 140, 70) * 0.5)

def puff(d=0.5):
    return fade(bp(noise(d), 400, 3000) * np.exp(-tvec(d) * 5), 0.005, 0.15)

def whimper(d=0.7):
    t = tvec(d); f = 1100 * (0.6 ** (t / d)) * (1 + 0.04 * np.sin(2 * np.pi * 9 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.25 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return x * np.sin(np.pi * t / d) ** 0.8 * 0.7

def suction():
    return ov(lp(noise(0.25), 900) * np.exp(-tvec(0.25) * 14), glide(180, 90, 0.2) * np.exp(-tvec(0.2) * 12) * 0.5)

def clunk():
    return ov(knock(True, 5) * 0.6, soft_kick(0.15, 220, 110) * 0.5)

def slowdown(d=0.9):
    t = tvec(d); f = 520 * (0.35 ** (t / d))
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + np.sin(4 * np.pi * np.cumsum(f) / SR) * 0.2, 0.01, 0.2)

def shing(d=1.0):
    ring = bell(3520, d, partials=((1, 1.0, 3.5), (1.5, 0.5, 5), (2.4, 0.3, 7)))
    return ov(ring * 0.7, sweep_noise(0.3, 3000, 9000, 3.0) * 0.4)

def snap():
    return ov(boing(320, 0.3) * 0.6, hp(noise(0.02), 2000) * np.exp(-tvec(0.02) * 200))

# ================= the score =================
# the family in tears: a melodramatic swell under the chopping
music.add(strings(['A3', 'C4', 'E4'], tDad + 0.3, a=0.6, r=0.6), 0.0, 0.03)
for k, n_ in enumerate(['E5', 'D5', 'C5', 'B4', 'C5', 'A4']):
    music.add(strings([n_], 1.1, a=0.15, r=0.4, vib=6.0, bright=3400), 0.25 + k * 1.05, 0.018, 0.15)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 1.2, 2200), tDad + 0.05, 0.035)
# "Nobody's sad.": tape stop; then the villain "dun dun DUN" for the onion
sfx.add(tape_stop(0.45), tOnion + 0.02, 0.04)
music.add(stab(['D3', 'F3', 'A3'], 0.28, 1800), tFace - 0.05, 0.04)
music.add(stab(['C#3', 'E3', 'G3'], 0.28, 1800), tFace + 0.32, 0.04)
music.add(stab(['D3', 'F3', 'A3', 'D4'], 0.9, 2000), tFight - 0.02, 0.05)
music.add(soft_kick(0.9, 60, 30), tFight - 0.02, 0.06)
# the onion cells: the explainer groove
groove(tZoom + 0.2, tSlice - 0.05, gain=0.05)
music.add(riser(tCells - tZoom + 0.1, 250, 3200), tZoom, 0.02)
# the slice: a hush, then a stab as the blade drops
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('C4'))], tGas - tSlice + 0.4, cutoff=900, a=0.3, r=0.4), tSlice, 0.035)
music.add(stab(['A3', 'C4', 'E4', 'A4'], 0.5, 2800), tKnife + 0.05, 0.04)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.35, 3000), tMix + 0.3, 0.035)
# the gas floats up and across the kitchen
groove(tGas, tL1 - 0.05, gain=0.04, drums=False)
music.add(riser(tL1 - tGas, 300, 2400), tGas, 0.014)
# "I didn't even touch it!": a cheeky stab
music.add(stab(['G4', 'B4', 'D5'], 0.2, 3000), le('l1') - 0.05, 0.03)
# the eye: the science pulse
pulse(tEye + 0.1, tWeapon - 0.05, gain=0.05)
music.add(shimmer(1.6, 1760), tFlood, 0.016)
# "secret weapon": the villain again; then the rabbit's hopping pizzicato
music.add(stab(['D3', 'F3', 'A3', 'D4'], 0.7, 2000), w('n10', 3), 0.04)
for k in range(int((tB - tWild) / 0.21)):
    music.add(pz(midi(nm(['G4', 'B4', 'D5', 'B4', 'G4', 'D5'][k % 6])), 0.3, 0.6), tWild + 0.15 + k * 0.21, 0.035, 0.2 if k % 2 else -0.2)
music.add(stab(['F3', 'G#3', 'C4'], 0.5, 2000), tB + 0.3, 0.03)
# the two tips: bright and quick
groove(tFridge + 0.1, tMax - 0.05, gain=0.045, chords=CH_MAJ, lead='glock', bpm=124)
music.add(ov(glock(midi(nm('C6')), 1.0), glock(midi(nm('G6')), 1.0)), tOpen + 0.3, 0.03)
music.add(ov(glock(midi(nm('E6')), 1.0), glock(midi(nm('C7')), 1.0)), tSharpW, 0.03)
# little brother: the goggles march, the "NOPE!", the end
march(tWalk - 0.2, tM1 + 0.1, gain=0.045)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.4, 3200), tNope, 0.045)
march(tNope + 0.5, END - 0.1, gain=0.04)
music.add(pad([midi(nm('C3')), midi(nm('E4')), midi(nm('G4')), midi(nm('C5'))], D - END + 0.5, cutoff=2400, a=0.3, r=1.0), END - 0.2, 0.028)
music.add(stab(['A4', 'C5', 'E5', 'A5'], 0.5, 3200), END + 0.1, 0.04)
music.add(glock(midi(nm('A5')), 1.6), END + 0.15, 0.025)
music.add(glock(midi(nm('E6')), 1.6), END + 0.4, 0.02)

# ================= sound design =================
# the kitchen: a quiet room tone and the pot simmering whenever we're in it
for k, (a, b) in enumerate(KITCHEN):
    amb.add(fade(hum(b - a, 120) * 0.25 + lp(noise(b - a), 300) * 0.3, 0.15, 0.2), a, 0.012)
    amb.add(simmer(b - a, k), a, 0.008, -0.4)
# the knife chopping on the board
for a, b in CHOP:
    k0 = int(np.ceil(a * 7.5 / np.pi)); k = k0
    while k * np.pi / 7.5 < b - 0.05:
        sfx.add(chop(k), k * np.pi / 7.5, 0.03 if a < 1 else 0.02, 0.1)
        k += 1
# sniffles round the family
r = np.random.default_rng(5)
for t in [0.9, 2.3, 3.5, 4.0, 6.7, 6.95, 24.0, 26.98, 27.2, 55.6, 57.3, 57.6]:
    if t < D - 0.5: sfx.add(sniff(int(t * 10)), t, 0.012 * r.uniform(0.6, 1.0), r.uniform(-0.5, 0.5))
# the onion face pops on; the gas puff
sfx.add(ov(pop(), boing(240, 0.35) * 0.5), tFace - 0.03, 0.035)
sfx.add(puff(0.6), tFight + 0.05, 0.025)
# the zoom into the cut face; the cells wobble like water balloons
sfx.add(whoosh(0.7), tZoom + 0.2, 0.03)
sfx.add(whoosh(0.4), tCells - 0.15, 0.025)
sfx.add(wobble(le('n04') - tWob + 0.3), tWob, 0.025)
# the two kids who can't sit together: grumbles
sfx.add(ov(bloop(300, 220, 0.25), bloop(420, 330, 0.25)), tKids, 0.02)
# the slice: a whoosh as the blade drops, the cells bursting row by row, the chemicals mixing
sfx.add(whoosh(0.8), tKnife - 0.2, 0.035)
NY, CH, Y0 = 9, 1.7, 2.0
top = Y0 + NY * CH
for j in range(NY - 1, -1, -1):
    cy = Y0 + (j + 0.5) * CH
    for T in np.arange(tKnife, w('n06', 11) + 0.3, 0.01):
        y = (top + 14) + ((Y0 - 1.0) - (top + 14)) * smooth(tKnife, w('n06', 11) + 0.2, T)
        if y < cy - 1.1:
            for c in range(3): sfx.add(pop(), T + c * 0.03, 0.012, (c - 1) * 0.35)
            break
sfx.add(ov(bloop(200, 520, 0.4), bloop(260, 640, 0.4)), tMix + 0.25, 0.03)
# the gas hisses up out of the cells; a whoosh into the kitchen
sfx.add(hiss(tFloat - tGas + 0.3), tGas + 0.2, 0.02)
sfx.add(whoosh(0.5), tFloat - 0.1, 0.025)
sfx.add(hiss(tL1 - tFloat), tFloat, 0.012, 0.3)
# the eye: a wet blink in, zaps down the nerves, a squint, the tears flood and drip
sfx.add(whoosh(0.5), tEye - 0.1, 0.025)
sfx.add(blink(), tEye + 0.25, 0.03)
for k in range(int((tWash - tSting) / 0.45)): sfx.add(zap(0.3, k), tSting + k * 0.45, 0.009 * (1 - 0.5 * k / 10), (-1) ** k * 0.3)
sfx.add(blink(), tSting + 0.1, 0.025)
sfx.add(flood(tWash - tFlood + 0.5), tFlood, 0.03)
for k in range(14): sfx.add(drip(600 + 50 * (k % 5), k), tFlood + 0.4 + k * 0.22, 0.016, (-1) ** k * 0.3)
sfx.add(whoosh(0.6), tWash, 0.02)
# the meadow: birds; the rabbit hops in, bites, puffs, whimpers and hops off
amb.add(fade(birds(tFridge - tWild, 3), 0.2, 0.2), tWild, 0.02)
for k in range(12):
    t = tWild + 0.1 + k / 2.4
    if t > tB - 0.2: break
    sfx.add(hop(), t, 0.025, 0.3 - k * 0.05)
sfx.add(chomp(1), tB - 0.05, 0.04)
sfx.add(puff(0.6), tB + 0.05, 0.03)
sfx.add(whimper(0.8), tB + 0.35, 0.03)
for k in range(4): sfx.add(hop(), tAway + 0.15 + k / 2.6, 0.022, 0.2 + k * 0.1)
# the fridge: the door unseals, hums, cold air; the onion goes in; frost; "slows the whole thing down"
sfx.add(suction(), tOpen + 0.05, 0.04, -0.2)
amb.add(fade(hum(tSharp - tOpen, 100) * 0.6 + lp(noise(tSharp - tOpen), 500) * 0.3, 0.2, 0.3), tOpen, 0.018)
sfx.add(whoosh(0.8), tOpen + 0.1, 0.018, -0.2)
sfx.add(clunk(), tIn, 0.025, -0.2)
sfx.add(shimmer(1.2, 2093), tCold + 0.05, 0.02)
sfx.add(slowdown(0.9), tSlow, 0.025)
# the sharp knife: a shing; the blades fall; the dull one bursts lots of cells (left), the sharp one hardly any
sfx.add(shing(1.0), tSharpW, 0.03, 0.2)
sfx.add(whoosh(0.7), tCut0, 0.03)
r = np.random.default_rng(9)
for k in range(26): sfx.add(pop(), tCut0 + 0.4 + r.uniform(0, tCut1 - tCut0), 0.01, -0.55)
for k in range(5): sfx.add(pop(), tCut0 + 0.5 + k * (tCut1 - tCut0) / 5, 0.009, 0.55)
sfx.add(hiss(1.6), tCut1, 0.014, -0.4)
# Max: footsteps, a snorkel bloop, the goggle snap; the gas bouncing off; munching at the table
for k in range(12):
    t = tWalk + k * np.pi / 9
    if t > le('n13') + 0.2: break
    sfx.add(step_sound(k, soft=True), t, 0.03, 0.3 - k * 0.05)
sfx.add(bloop(500, 250, 0.3), tWalk + 0.6, 0.02, 0.2)
sfx.add(snap(), tNope - 0.1, 0.035)
for k in range(4): sfx.add(boing(300 + 60 * k, 0.25), tNope + 0.25 + k * 0.18, 0.012, (-1) ** k * 0.3)
for k in range(int((END - tHelp) / 0.4)): sfx.add(chomp(20 + k), tHelp + 0.35 + k * 0.4, 0.012, 0.3)
sfx.add(snap(), tGog, 0.03, 0.3)
sfx.add(whoosh(0.4), END - 0.2, 0.02)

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
mus = reverb(music.buf[:n], wet=0.16, length=1.2, decay=3.2)[:n]
fx = reverb(sfx.buf[:n], wet=0.12, length=1.0, decay=3.4)[:n]
bed = mus * 2.5 + amb.buf[:n] * 2.0
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.6 + to_st(vo, 0) * 0.92
import protect as _pr   # keep every word on top of the bed
_vo = to_st(vo, 0) * 0.92
out = _vo + _pr.protect(out - _vo, _vo, SR)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
