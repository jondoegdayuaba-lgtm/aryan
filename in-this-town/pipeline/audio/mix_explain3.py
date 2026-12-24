"""Score + sound design for "Explained #3: What happens if you swallow gum?".

Usage: venv/bin/python audio/mix_explain3.py render/ep/explain3/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own: the curious A-minor "explainer" groove for the gulp and the big brother's teasing; a
dramatic stab and timpani for "Nooo"; the tape stop at "Relax"; the low science pulse in the stomach, with bubbling acid;
a fast, bright "water slide" groove through the intestines; a "correct / wrong" game-show pair for the myth; an
uh-oh tuba and warning beeps for the stuck ball; a held breath for "Wait..."; a warm, silly major swell for the ending
and the series sting. Sounds: the bubble's stretch and pop, the gulp, the game controller's clicks, the zoom into the
tummy, plops and bloops as the food lands, sizzle as it melts, the rubbery boing, a buzzer, squelchy squeezes, slide
whooshes and a "wheee" glide, the calendar flip, a cartoon flush, a grab rustle, the tiptoe put-down, the whip pan.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain3/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- key moments (the same formulas as the shot list) ----
tPop, tGulp = 0.75, w('n01', 3)
tFreeze = ls('n03') - 0.1
tMyth = w('n03', 3)
tDive, tLab = w('n03', 4) - 0.05, le('n03') + 0.12
tDropEnd = le('n04') + 0.5
dropT = lambda d: tLab + d * (tDropEnd - tLab)
tMelt0, tMelt1 = w('n05', 7) - 0.2, ls('n06') + 1.2
tRubber, tCant = w('n06', 6), w('n06', 11)
tNope = w('n07', 6)
tGo0, tGo1 = w('n08', 2), le('n08') + 0.25
tGut0 = ls('n09') - 0.15
tFlip, tOut, tEnd = w('n10', 4), w('n10', 7), le('n10') + 0.15
tFact, tMythX = w('n11', 0), w('n11', 4)
tGrab = w('n12', 2)
tWarn = w('n12', 4)
tStuck0, tStuck = w('n12', 8) - 0.1, w('n12', 15)
tBack2, tDoc = w('n12', 16) - 0.1, w('n12', 23)
tWhip = ls('n13') - 0.1
tWait, tGone = ls('b2'), w('b2', 10)
END = le('n14') + 0.25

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

# ================= the score =================
# the gulp and the teasing: the series groove
groove(0.0, ls('k1') - 0.05, gain=0.05)
music.add(stab(['C5', 'E5', 'G5'], 0.25, 3000), tGulp, 0.03)
music.add(stab(['A4', 'C5', 'E5'], 0.22, 3000), w('n02', 11), 0.03)
music.add(stab(['F4', 'A4', 'C5', 'F5'], 0.4, 3200), w('b1', 10), 0.04)
# "Nooo!": the dramatic stab and a timpani roll
music.add(stab(['A3', 'C4', 'E4', 'A4'], 1.2, 2400), ls('k1') + 0.05, 0.05)
for k in range(10): music.add(timpani(82, 0.4), ls('k1') + 0.1 + k * 0.08, 0.02 * (0.5 + k / 10))
music.add(timpani(55, 1.4), ls('k1') + 0.95, 0.05)
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('A3'))], tFreeze - ls('k1') + 0.2, cutoff=1400, a=0.3, r=0.3), ls('k1') + 0.2, 0.03)
# "Relax.": the tape stops; a held, curious breath
sfx.add(tape_stop(0.45), tFreeze - 0.05, 0.045)
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('C4'))], tLab - tFreeze + 0.4, cutoff=700, a=0.5, r=0.4), tFreeze + 0.3, 0.035)
# inside the stomach: the science pulse; the gum's little theme when it lands
pulse(tLab - 0.1, tGut0 - 0.05, gain=0.05)
for k, n_ in enumerate(['E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 0.9), dropT(0.95) + 0.1 + k * 0.12, 0.02)
# "rubbery... can't break down": a cocky little brass lick
music.add(stab(['C5', 'E5', 'G5'], 0.18, 3000), tRubber + 0.05, 0.025)
music.add(stab(['D5', 'F5', 'A5'], 0.18, 3000), tRubber + 0.3, 0.025)
# the slide through the intestines: fast and bright
groove(tGut0, tOut, gain=0.055, chords=CH_MAJ, lead='glock', bpm=144)
music.add(riser(tOut - ls('n10'), 300, 2800), ls('n10'), 0.02)
music.add(stab(['C5', 'E5', 'G5', 'C6'], 0.5, 3400), tOut + 0.05, 0.045)
music.add(shimmer(1.6, 2093), tOut + 0.05, 0.02)
# back home: the groove, major
groove(ls('k2') - 0.05, tStuck0 - 0.05, gain=0.045, chords=CH_MAJ, lead='marimba')
# stuck: uh-oh
for k, n_ in enumerate(['E2', 'C2']): music.add(tuba(n_, 0.45 if k == 0 else 0.9), tStuck0 + 0.15 + k * 0.45, 0.06)
music.add(pad([midi(nm('A1')), midi(nm('E2')), midi(nm('C3'))], tBack2 - tStuck0 + 0.3, cutoff=500, a=0.2, r=0.3), tStuck0, 0.04)
# putting it down, very carefully: tiptoe pizzicato
for k, n_ in enumerate(['E4', 'G4', 'E4', 'C4', 'D4', 'B3', 'C4']):
    t = tBack2 + 0.15 + k * 0.3
    if t < tWhip - 0.1: music.add(pz(midi(nm(n_)), 0.4, 0.5), t, 0.04, 0.2 if k % 2 else -0.2)
# "As for his brother?": the groove, hushed
groove(tWhip + 0.1, tWait - 0.05, gain=0.035, chords=CH_MIN, drums=False)
# "Wait...": everything stops; then it dawns on him
music.add(pad([midi(nm('C3')), midi(nm('G3')), midi(nm('D4'))], tGone - tWait + 0.6, cutoff=900, a=0.8, r=0.4), tWait + 0.3, 0.035)
music.add(riser(tGone - tWait, 200, 1600), tWait + 0.2, 0.012)
music.add(stab(['C5', 'E5', 'G5', 'C6'], 0.6, 3200), le('b2') + 0.05, 0.04)
# seven years of worrying: a warm, silly, happy swell
music.add(pad([midi(nm('C3')), midi(nm('E4')), midi(nm('G4')), midi(nm('C5'))], END - ls('n14') + 2.2, cutoff=2400, a=0.4, r=1.0), ls('n14') - 0.1, 0.03)
for k, n_ in enumerate(['G5', 'E5', 'C6', 'G5', 'A5', 'F5', 'E5', 'C5', 'G5']):
    music.add(glock(midi(nm(n_)), 1.1), ls('n14') + k * 0.27, 0.022, 0.2 if k % 2 else -0.2)
# the end sting
music.add(stab(['A4', 'C5', 'E5', 'A5'], 0.5, 3200), END + 0.1, 0.04)
music.add(glock(midi(nm('A5')), 1.6), END + 0.15, 0.025)
music.add(glock(midi(nm('E6')), 1.6), END + 0.4, 0.02)

# ================= sound design =================
# the living room: a faint room tone and birds through the window
for t0, t1 in [(0, tDive), (ls('k2') - 0.1, tStuck0), (tBack2, D)]:
    if t1 - t0 > 0.3:
        amb.add(fade(birds(t1 - t0, int(t0) + 3), 0.3, 0.3), t0, 0.008)
        amb.add(fade(lp(noise(t1 - t0), 300), 0.3, 0.3), t0, 0.004)
# the bubble: stretch... POP... gulp
sfx.add(bubble_stretch(tPop), 0.0, 0.02)
sfx.add(pop(), tPop, 0.06)
sfx.add(gulp(), tGulp, 0.05)
# the big brother's game: controller clicks, a faint game jingle from the TV
for k in range(14):
    t = ls('n02') + 0.1 + k * 0.23 + 0.05 * ((k * 5) % 3)
    if t < ls('b1') + 0.4: sfx.add(click(), t, 0.012, 0.3)
for k, n_ in enumerate(['C6', 'E6', 'G6', 'C7']): amb.add(saw(midi(nm(n_)), 0.08) * 0.3, ls('n02') + 0.4 + k * 0.08, 0.006, 0.4)
# "Nooo!": the crash zoom
sfx.add(whoosh(0.5), ls('k1') - 0.1, 0.05)
# MYTH: the wrong-answer buzzer
sfx.add(buzzer(0.4), tMyth, 0.025)
# the dive into his tummy
sfx.add(rush(tLab - tDive + 0.2, 300, 3200), tDive - 0.1, 0.035)
sfx.add(whoosh(0.7), tLab - 0.35, 0.05)
# the stomach: bubbling acid all the way through; food landing
sfx.add(fade(gurgle(tGut0 - tLab, 1), 0.3, 0.4), tLab, 0.014)
for k in range(int((tGut0 - tLab) / 0.9)): sfx.add(lp(noise(0.4), 300) * np.sin(np.pi * tvec(0.4) / 0.4), tLab + 0.2 + k * 0.9, 0.012)
for i in range(5): sfx.add(ov(plop(i), bloop(320 - 30 * i, 180, 0.25) * 0.4), dropT(i * 0.08 + 0.6) - 0.05, 0.03, (i % 3 - 1) * 0.3)
sfx.add(ov(plop(9), boing(240, 0.5) * 0.6), dropT(0.95) - 0.05, 0.04)
# melting: a sizzle
sfx.add(fade(sizzle(tMelt1 - tMelt0, 2), 0.3, 0.4), tMelt0, 0.012)
# rubbery: boing; can't: a nuh-uh buzzer
sfx.add(boing(200, 0.5), tRubber, 0.035)
sfx.add(buzzer(0.3), tCant, 0.018)
# Nope: a squeak-stop
sfx.add(squeak(1200, 700, 0.18), tNope, 0.025)
# the squeeze: squelches and a rubbery squeak as everything slides along
for k in range(int((tGo1 - tGo0) / 0.4)): sfx.add(squish(0.35, k), tGo0 + k * 0.4, 0.035, (-1) ** k * 0.2)
sfx.add(squeak(700, 300, 0.4), tGo0 + 0.1, 0.02)
sfx.add(whoosh(0.6), tGut0 - 0.3, 0.05)
# the slide: whooshes on each bend, a "wheee"
for k in range(int((tOut - tGut0) / 0.85)): sfx.add(whoosh(0.5), tGut0 + 0.3 + k * 0.85, 0.022, (-1) ** k * 0.4)
sfx.add(wheee(0.9), w('n09', 1), 0.022)
sfx.add(fade(gurgle(tOut - tGut0, 4), 0.3, 0.3), tGut0, 0.008)
# the calendar: paper flips
sfx.add(hp(noise(0.12), 2500) * np.exp(-tvec(0.12) * 30), ls('n10'), 0.025)
sfx.add(hp(noise(0.15), 2200) * np.exp(-tvec(0.15) * 25), tFlip, 0.035)
sfx.add(tick(), tFlip + 0.05, 0.03)
# out the other end: a cartoon flush and a pop
sfx.add(flush(1.3), tOut + 0.05, 0.03)
sfx.add(pop(), tOut + 0.35, 0.03)
sfx.add(whoosh(0.5), ls('k2') - 0.3, 0.035)
# the myth card: correct ding-ding; wrong buzzer + a marker strike
sfx.add(ding2(), tFact + 0.05, 0.02)
sfx.add(buzzer(0.4), tMythX + 0.05, 0.022)
sfx.add(sweep_noise(0.25, 1500, 4000, 3.0, 2), tMythX + 0.25, 0.02)
# grabbing the whole pack: a rustle and a sparkle; the warning beeps
sfx.add(rustle(0.4, 3), tGrab - 0.1, 0.03)
music.add(shimmer(1.0, 2349), tGrab + 0.1, 0.012)
for k in range(3): sfx.add(monitor_beep() * 0.8, tWarn + k * 0.3, 0.015, 0.2)
# stuck: the tunnel thuds and an alarm pulsing with the red light (9 rad/s)
sfx.add(whoosh(0.5), tStuck0 - 0.2, 0.04)
for k in range(int((tBack2 - tStuck0) * 9 / (2 * np.pi))): sfx.add(fade(sine(660, 0.18, 0.02, 0.06), 0.01, 0.05), tStuck0 + 0.2 + k * 2 * np.pi / 9, 0.012)
sfx.add(ov(soft_kick(0.35, 90, 40), squish(0.4, 7) * 0.6), tStuck, 0.05)
# the doctor: a heart-monitor beep
sfx.add(whoosh(0.4), tBack2 - 0.15, 0.035)
for k in range(2): sfx.add(monitor_beep(), tDoc + k * 0.5, 0.018, 0.3)
sfx.add(knock(False, 4) * 0.4, le('n12') - 0.15, 0.03)   # the pack set down on the table
# the whip pan to the sofa
sfx.add(whoosh(0.45), tWhip - 0.1, 0.05)
# "Wait.": a record-scratch stop
sfx.add(tape_stop(0.3), tWait - 0.05, 0.03)
# the end card
sfx.add(whoosh(0.6), END - 0.3, 0.035)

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
