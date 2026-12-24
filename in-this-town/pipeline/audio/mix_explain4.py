"""Score + sound design for "Explained #4: Why do your fingers get wrinkly in the bath?".

Usage: venv/bin/python audio/mix_explain4.py render/ep/explain4/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own: the curious A-minor "explainer" groove for the bubble bath; a dramatic stab and
timpani for "Mom! My fingers are broken!"; the tape stop at "They're not broken"; a low science pulse for the x-ray
hand and the fingertip cut open, with electric zaps down the nerves; a game-show buzzer for the damaged nerve; a
fast, bright groove for the tire on the wet road, the soap and the marble race; a sparkle as the wrinkles fade; a
warm major groove for "rain tires" (and a car horn); a hushed groove for her little brother; and the series sting.
Sounds: water lapping, bubbles popping, a rubber duck squeak, the hands coming out of the water, the raisin's pop, a
sponge soaking up water, the zoom whoosh, the x-ray scan, squelchy squeezes, a crinkle, the tire hissing through
water, the soap squeak, marbles clinking into bowls and plopping back, a stopwatch, a towel rub, the clock
whizzing round.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain4/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- key moments (the same formulas as the shot list) ----
tHand1, tRaisin = w('n02', 5) - 0.1, w('n02', 7)
tLift = ls('n02') + 0.05
tYell = ls('l1') - 0.1
tCalm = ls('n03') - 0.1
tSponge = w('n03', 10) - 0.1
tCool, tFlash = ls('n04') - 0.1, le('n04')
tX, tXray, tSig = ls('n05') - 0.1, w('n05', 6), w('n05', 9)
tCut, tSq, tCut2, tShrink, tCrink = ls('n06') - 0.1, w('n06', 5), w('n06', 7) - 0.1, w('n06', 9), w('n06', 17)
tPurp0, tPurp = ls('n07') - 0.1, w('n07', 7)
tDoc, tDocX, tDam, tSmooth = ls('n08') - 0.1, w('n08', 8), w('n08', 14), w('n08', 17)
tWhy = ls('n09') - 0.1
tTire, tGrip0, tGrab, tGrip = ls('n10') - 0.1, w('n10', 18) - 0.1, w('n10', 20), w('n10', 21)
tLab, tFast = ls('n11') - 0.1, w('n11', 10)
tDry0, tDry1 = w('n12', 3), w('n12', 10)
tTowel, tRain = ls('n13') - 0.1, w('n13', 10)
tMax, tM1, tFists = ls('n14') - 0.1, ls('m1') - 0.1, w('m1', 4)
tHours = ls('n15') - 0.1
END = le('n15') + 0.25
BATH = [(0, tHand1), (tYell, tCalm), (tPurp0, tDoc), (tWhy, tTire), (tGrip0, tLab), (tTowel, D)]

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

# ---- sounds ----
def chomp(seed=0):
    r = np.random.default_rng(seed)
    crunch = bp(r.normal(0, 1, secs(0.09)), 700, 4200) * np.exp(-tvec(0.09) * 40)
    return ov(crunch * 0.8, soft_kick(0.12, 140, 70) * 0.5)

def crackle(d=1.2, seed=0, rate=90):
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    t = 0.0
    while t < d - 0.02:
        c = hp(r.normal(0, 1, secs(0.006)), 3000) * np.exp(-tvec(0.006) * 600)
        s = secs(t); x[s:s + len(c)] += c[:n - s] * r.uniform(0.2, 1.0)
        t += r.exponential(1 / (rate * (0.4 + 0.6 * t / d)))
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.2)

def rush(d=1.2, f0=300, f1=2400):
    return sweep_noise(d, f0, f1, 3.0) * np.sin(np.pi * tvec(d) / d) ** 1.2

def tape_stop(d=0.5):
    t = tvec(d); f = 300 * (1 - t / d) ** 2 + 30
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = lp(np.sign(np.sin(ph)) * 0.4 + np.sin(ph) * 0.6, 1200) * (1 - t / d)
    return fade(x, 0.005, 0.05)

def bloop(f0=200, f1=520, d=0.3):
    return glide(f0, f1, d) * np.exp(-tvec(d) * 6)

def squeak(f0=900, f1=600, d=0.25):
    t = tvec(d); f = f0 * (f1 / f0) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.03 * np.sin(2 * np.pi * 30 * t))) / SR) * np.sin(np.pi * t / d)

def balloon(d=0.5):
    t = tvec(d); f = 120 * (2.2 ** (t / d))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + bp(noise(d), 300, 1500) * 0.4
    return fade(x * (t / d) ** 0.5, 0.01, 0.06)

def zap(d=1.0, seed=0):
    r = np.random.default_rng(seed); t = tvec(d)
    buzz = np.sign(np.sin(2 * np.pi * 60 * t + 3 * np.sin(2 * np.pi * 7 * t))) * 0.3 + bp(r.normal(0, 1, secs(d)), 2000, 8000) * (r.random(secs(d)) < 0.08) * 1.0
    return fade(lp(buzz, 5000), 0.02, 0.2)

def boing(f0=180, d=0.45):
    t = tvec(d); f = f0 * (1 + 0.6 * np.sin(2 * np.pi * 11 * t) * np.exp(-t * 6))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5)

def squish(d=0.35, seed=0):
    r = np.random.default_rng(seed)
    return ov(lp(r.normal(0, 1, secs(d)), 900) * np.sin(np.pi * tvec(d) / d) * 0.7, glide(260, 140, d) * 0.4 * np.exp(-tvec(d) * 5))

def slurp(d=0.6, seed=0):
    r = np.random.default_rng(seed); t = tvec(d)
    x = bp(r.normal(0, 1, secs(d)), 600, 2500) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t)) * np.sin(np.pi * t / d)
    return x / (np.abs(x).max() + 1e-9)

def kaching():
    drawer = ov(knock(True, 3) * 0.6, lp(noise(0.25), 1800) * np.exp(-tvec(0.25) * 12) * 0.4)
    return ov(drawer, np.concatenate([np.zeros(secs(0.12)), bell(2093, 1.2, partials=((1, 1.0, 2.5), (2.0, 0.6, 3.5), (3.0, 0.3, 5)))]) * 0.9)


def buzzer(d=0.45):
    t = tvec(d)
    x = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 116 * t)) * 0.5
    return fade(lp(x, 1600), 0.005, 0.05)

def ding2():
    return ov(bell(1318, 0.9, partials=((1, 1.0, 3), (2.0, 0.4, 5))), np.concatenate([np.zeros(secs(0.14)), bell(1760, 1.0, partials=((1, 1.0, 3), (2.0, 0.4, 5)))]))

def tuba(n, d=0.5):
    f = midi(nm(n))
    x = saw(f, d) * 0.5 + np.sin(2 * np.pi * f * tvec(d)) * 0.6
    return lp(x, 700) * env_adsr(secs(d), 0.04, 0.1, 0.8, 0.15)

def timpani(f=80, d=0.9):
    t = tvec(d)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.15 * np.exp(-t * 20))) / SR) * np.exp(-t * 3.5) + lp(noise(d), 300) * np.exp(-t * 18) * 0.4

def bubble_stretch(d):
    t = tvec(d); f = 260 + 380 * (t / d) ** 1.3
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + lp(noise(d), 900) * 0.25 * (t / d), 0.05, 0.02)

def gulp():
    return ov(glide(330, 120, 0.22) * np.exp(-tvec(0.22) * 6), soft_kick(0.2, 150, 70) * 0.6)

def gurgle(d=1.0, seed=0):
    r = np.random.default_rng(seed); x = np.zeros(secs(d)); t = 0.0
    while t < d - 0.12:
        f0 = r.uniform(180, 420); dd = r.uniform(0.05, 0.12)
        b_ = glide(f0, f0 * r.uniform(1.4, 2.2), dd) * np.sin(np.pi * tvec(dd) / dd)
        s = secs(t); x[s:s + len(b_)] += b_[:len(x) - s] * r.uniform(0.3, 1.0)
        t += r.exponential(0.07)
    return fade(x / (np.abs(x).max() + 1e-9), 0.1, 0.2)

def flush(d=1.3):
    t = tvec(d)
    swirl = sweep_noise(d, 2400, 300, 2.0, 5) * (0.6 + 0.4 * np.sin(2 * np.pi * (6 + 10 * t / d) * t))
    return fade(swirl * np.sin(np.pi * t / d) ** 0.7, 0.05, 0.3)

def wheee(d=0.8):
    t = tvec(d); f = 500 + 600 * np.sin(np.pi * t / d)
    return fade(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.02 * np.sin(2 * np.pi * 6 * t))) / SR), 0.05, 0.15) * 0.6

def click():
    return hp(noise(0.02), 3000) * np.exp(-tvec(0.02) * 300)

def monitor_beep():
    return fade(np.sin(2 * np.pi * 1000 * tvec(0.12)), 0.005, 0.03)


def duck_squeak(d=0.22):
    t = tvec(d); f = 1250 + 500 * np.sin(np.pi * t / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return bp(x, 700, 4000) * np.sin(np.pi * t / d) ** 0.7

def lap(d, seed=0):
    """water lapping in the tub"""
    r = np.random.default_rng(seed); x = lp(noise(d), 380) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.6 * tvec(d) + r.uniform(0, 6)))
    return x / (np.abs(x).max() + 1e-9)

def splash(d=0.5, seed=0):
    return fade(bp(noise(d), 500, 6000) * np.exp(-tvec(d) * 6), 0.005, 0.1) + plop(seed) * 0.3 if False else fade(bp(noise(d), 500, 6000) * np.exp(-tvec(d) * 6), 0.005, 0.1)

def scan(d=1.0):
    t = tvec(d); f = 300 + 1500 * t / d
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + np.sign(np.sin(2 * np.pi * np.cumsum(f * 0.5) / SR)) * 0.2
    return lp(x, 3000) * fade(np.ones(len(t)), 0.05, 0.2)

def crinkle(d=0.6, seed=0):
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    for k in range(70):
        s = int(r.uniform(0, 0.9) * n); c = bp(r.normal(0, 1, secs(0.006)), 2500, 9000) * np.exp(-tvec(0.006) * 400)
        x[s:s + len(c)] += c[:n - s] * r.uniform(0.2, 1)
    return x / (np.abs(x).max() + 1e-9)

def hiss(d):
    return fade(bp(noise(d), 1800, 9000) * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * tvec(d))), 0.2, 0.2)

def clink(seed=0):
    r = np.random.default_rng(seed); f = r.uniform(2400, 3400)
    return bell(f, 0.25, partials=((1, 1.0, 22), (2.7, 0.5, 30), (5.1, 0.25, 40))) * 0.8

def horn():
    x = np.zeros(secs(0.6))
    for t0, d in ((0.0, 0.16), (0.24, 0.3)):
        y = lp(saw(392, d) * 0.6 + saw(494, d) * 0.5, 2600) * env_adsr(secs(d), 0.01, 0.05, 0.85, 0.05)
        s = secs(t0); x[s:s + len(y)] += y[:len(x) - s]
    return x

def rub(d=1.0):
    t = tvec(d); return fade(bp(noise(d), 600, 3500) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.2 * t))), 0.05, 0.15)

# ================= the score =================
# the bubble bath: the series groove
groove(0.0, tYell - 0.05, gain=0.05)
music.add(stab(['C5', 'E5', 'G5'], 0.22, 3000), w('n01', 8), 0.025)
music.add(ov(glock(midi(nm('E6')), 1.0), glock(midi(nm('B5')), 1.0)), tRaisin, 0.03)
# "Mom! My fingers are broken!": the dramatic stab and a timpani roll
music.add(stab(['A3', 'C4', 'E4', 'A4'], 1.0, 2400), tYell + 0.12, 0.05)
for k in range(9): music.add(timpani(82, 0.4), tYell + 0.15 + k * 0.08, 0.02 * (0.5 + k / 9))
music.add(timpani(55, 1.2), tYell + 0.9, 0.045)
# "They're not broken.": the tape stops; a curious hold; the sponge
sfx.add(tape_stop(0.45), tCalm - 0.05, 0.045)
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('C4'))], tCool - tCalm + 0.4, cutoff=800, a=0.5, r=0.4), tCalm + 0.3, 0.035)
for k, n_ in enumerate(['E4', 'A4', 'C5', 'B4']): music.add(pz(midi(nm(n_)), 0.4, 0.5), tCalm + 0.6 + k * 0.42, 0.03, 0.2 if k % 2 else -0.2)
music.add(stab(['A4', 'C5', 'E5'], 0.2, 2800), w('n03', 15) + 0.05, 0.022)
# "But the real reason is way cooler.": a riser into the flash
music.add(riser(tFlash - tCool, 250, 3200), tCool, 0.02)
music.add(stab(['C5', 'E5', 'G5', 'C6'], 0.45, 3400), w('n04', 5), 0.035)
# the science: the pulse under the x-ray hand and the fingertip
pulse(tX + 0.1, tPurp0 - 0.05, gain=0.05)
# "on purpose": a cheeky brass lick
music.add(stab(['C5', 'E5', 'G5'], 0.18, 3000), tPurp, 0.03)
music.add(stab(['D5', 'F5', 'A5'], 0.3, 3000), tPurp + 0.22, 0.03)
# the doctor's test: the pulse again, then the buzzer and a little "ding" for smooth
pulse(tDoc + 0.05, tWhy - 0.05, gain=0.045)
sfx.add(buzzer(0.45), tDam - 0.05, 0.03)
sfx.add(ding2(), tSmooth + 0.05, 0.03)
# "So why would your body want wrinkly fingers?": a hushed question
music.add(pad([midi(nm('F2')), midi(nm('C3')), midi(nm('A3')), midi(nm('E4'))], tTire - tWhy + 0.3, cutoff=900, a=0.4, r=0.4), tWhy + 0.1, 0.035)
for k, n_ in enumerate(['C5', 'D5', 'E5', 'G5']): music.add(marimba(midi(nm(n_)), 0.5), tWhy + 0.4 + k * 0.32, 0.03, 0.2)
# the tire, the soap and the marble race: fast and bright
groove(tTire, tDry0 - 0.2, gain=0.05, chords=CH_MAJ, lead='glock', bpm=132)
music.add(stab(['C5', 'E5', 'G5', 'C6'], 0.35, 3400), tGrip, 0.035)
music.add(stab(['C5', 'E5', 'G5', 'C6'], 0.5, 3400), tFast, 0.04)
sfx.add(kaching(), tFast + 0.05, 0.022)
# dry off: the wrinkles fade with a sparkle
music.add(pad([midi(nm('C3')), midi(nm('G3')), midi(nm('E4'))], tTowel - tDry0 + 0.6, cutoff=1600, a=0.5, r=0.6), tDry0 - 0.2, 0.03)
music.add(shimmer(tDry1 - tDry0 + 0.6, 2093), tDry0, 0.02)
for k in range(6): music.add(glock(midi(nm(['G5', 'C6', 'E6', 'G6', 'E6', 'C6'][k])), 0.9), tDry0 + k * (tDry1 - tDry0) / 6, 0.016, 0.2 if k % 2 else -0.2)
# "rain tires": the warm groove, and a car horn
groove(tTowel, tMax - 0.05, gain=0.045, chords=CH_MAJ, lead='marimba')
sfx.add(horn(), tRain + 0.35, 0.03, 0.2)
# her little brother: hushed, then he goes for it
groove(tMax + 0.05, tFists - 0.1, gain=0.032, chords=CH_MIN, drums=False)
music.add(stab(['A4', 'C5', 'E5', 'A5'], 0.4, 3200), tFists, 0.04)
groove(tFists + 0.2, tHours - 0.05, gain=0.045, chords=CH_MAJ, lead='glock', bpm=132)
# three hours: the clock whizzes; a warm swell; the end sting
for k in range(28): sfx.add(tick(), tHours + 0.1 + k * (le('n15') - tHours) / 28 * (1 - k / 60), 0.014, 0.3)
music.add(pad([midi(nm('C3')), midi(nm('E4')), midi(nm('G4')), midi(nm('C5'))], END - tHours + 2.0, cutoff=2400, a=0.4, r=1.0), tHours, 0.028)
music.add(stab(['A4', 'C5', 'E5', 'A5'], 0.5, 3200), END + 0.1, 0.04)
music.add(glock(midi(nm('A5')), 1.6), END + 0.15, 0.025)
music.add(glock(midi(nm('E6')), 1.6), END + 0.4, 0.02)

# ================= sound design =================
# the bath: water lapping and bubbles popping in every bathroom shot
for k, (a, b) in enumerate(BATH):
    amb.add(fade(lap(b - a, k) , 0.15, 0.2), a, 0.018)
    r = np.random.default_rng(70 + k)
    for t in np.arange(a + 0.2, b - 0.1, 0.33): sfx.add(pop(), t + r.uniform(0, 0.25), 0.004 * r.uniform(0.4, 1), r.uniform(-0.6, 0.6))
# the duck squeaks as she pushes it; the hands come out of the water; the raisin pops in
for t in (0.7, 1.95): sfx.add(duck_squeak(), t, 0.016, 0.3)
sfx.add(splash(0.6, 1), tLift, 0.03, -0.1)
sfx.add(ov(pop(), boing(260, 0.3) * 0.5), tRaisin - 0.05, 0.03, 0.3)
# the yell: a splash as her arms go up
sfx.add(splash(0.5, 2), tYell + 0.05, 0.03)
# the sponge soaks up water
sfx.add(slurp(0.8, 3), tSponge + 0.25, 0.03, -0.2)
sfx.add(squish(0.4, 4), w('n03', 12), 0.02, -0.2)
# the zoom into the fingertip, the flash
sfx.add(rush(1.2, 300, 3000), tCool + 0.4, 0.02)
sfx.add(whoosh(0.5), tFlash - 0.2, 0.025)
# the x-ray scan, the zaps down the nerves
sfx.add(scan(1.0), tXray - 0.1, 0.018, -0.1)
for k in range(int((ls('n06') - tSig) / 0.55)): sfx.add(zap(0.35, k), tSig + k * 0.55, 0.008, (-1) ** k * 0.3)
# the fingertip: the vessel squeezes, the tip shrinks, the skin crinkles
for k in range(3): sfx.add(squish(0.35, 10 + k), tSq + k * 0.28, 0.018, -0.2 + 0.2 * k)
sfx.add(bloop(520, 200, 0.4), tShrink, 0.025)
sfx.add(crinkle(0.8, 5), tCrink, 0.03)
# the doctor's test: the x-ray scan again
sfx.add(scan(0.8), tDocX - 0.1, 0.015)
# the tire: rolling through water, hissing and spraying
amb.add(fade(ov(lp(noise(tGrip0 - tTire), 220) * 0.8, hiss(tGrip0 - tTire) * 0.6), 0.25, 0.25), tTire, 0.03)
# the soap: a squeak as she grabs it
sfx.add(squeak(1100, 800, 0.25), tGrab + 0.05, 0.025)
sfx.add(splash(0.4, 6), tGrab - 0.1, 0.02)
# the marble race: clinks into the bowls and plops out of the water (the same rhythm as the shot), a stopwatch
for side, P, pan in (('w', 0.95, -0.3), ('s', 1.3, 0.3)):
    for c in range(12):
        t_pick = tLab + c * P + 0.28 * P; t_drop = tLab + c * P + 0.66 * P
        if t_drop > tDry0 - 0.1: break
        sfx.add(plop(c), t_pick, 0.012, pan)
        if side == 's' and c % 3 == 1: sfx.add(plop(c + 30), tLab + c * P + 0.62 * P, 0.016, pan); continue
        sfx.add(clink(c + (0 if side == 'w' else 50)), t_drop, 0.02, pan)
for k in range(int((tDry0 - tLab) / 0.5)): sfx.add(tick(), tLab + k * 0.5, 0.008, 0.4)
# drying off: a towel rub
sfx.add(rub(1.2), tDry0 - 0.1, 0.022)
# Max: bubbles, and a big splash when his fists go up
sfx.add(splash(0.7, 9), tFists + 0.05, 0.035)
for k in range(5): sfx.add(pop(), tMax + 0.3 + k * 0.2, 0.01, 0.3 - k * 0.15)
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
