"""Score + sound design for "Explained #8: Why you should never hold in a sneeze".

Usage: venv/bin/python audio/mix_explain8.py render/ep/explain8/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own: a sneaky pizzicato hide-and-seek tiptoe with birds outside the sunny window; a tickly
glock trill as the dust bunny floats into Max's nose; a rising "ah... ahh..." riser; a honk for the pinch and a tense
tremolo while he holds it; FREEZE: a record scratch, the music stops, a STOP hit; a whoosh into the nose; the curious
A-minor explainer groove inside (a zing when the pollen lands, a sparkly tickle); an electric zap up the nerve, the big
red button and its alarm; a huge breath in, the eyes squeezing, a drumroll while the chest squeezes; the ACHOO blast and
a slow-motion droplet whoosh across the room; a wind gust that blows the pollen away; the blocked version: a thunk, the
pressure hissing up with the gauge creaking and alarm beeps, a muffled throb in the throat and ears; the hospital: room
tone, a monitor, a soft serious pad and a hit for the tear; a reassuring glock for "super rare"; the heart monitor, a
little sneeze and a MYTH buzzer; the calm major groove for the elbow; the sneeze into the elbow with flying cushions; the
"FOUND YOU!" sting, a slide-whistle "uh-oh" for Max losing, and the series sting for "Bless you!".
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain8/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- key moments (the same formulas as the shot list) ----
tS2, tTk = w('n01', 5) - 0.1, w('n02', 5)
tS3 = ls('n02') - 0.1
tAh0, tAh1 = w('m1', 0) - 0.15, w('m1', 1) + 0.35
tN03, tPinch, tShut, tHeld = ls('n03') - 0.1, w('n03', 2) - 0.05, w('n03', 5), w('n03', 9)
tHoldEnd, tStop, tNever, tWhy = ls('n04') - 0.12, w('n04', 0) - 0.02, w('n04', 1), w('n04', 4)
tNose = ls('n05') - 0.15
tPol, tLand = w('n05', 6) - 0.3, w('n05', 7) + 0.05
tN06, tSig, tBrain, tS9, tHit = ls('n06') - 0.1, w('n06', 2) - 0.1, w('n06', 7), w('n06', 8) - 0.1, w('n06', 11) + 0.04
tN07, tIn, tS11, tShut2, tSq, tHard = ls('n07') - 0.1, w('n07', 1) - 0.1, w('n07', 6) - 0.1, w('n07', 8), w('n07', 12) - 0.1, w('n07', 16)
tN08, tCh, tSp, tRoom = ls('n08') - 0.05, w('n08', 0) + 0.05, w('n08', 1) + 0.55, w('n08', 14)
tN09, tBl = ls('n09') - 0.1, w('n09', 4) - 0.05
tN10, tBlk, tSigns, tTrap, tNow = ls('n10') - 0.1, w('n10', 3) - 0.1, w('n10', 5), w('n10', 8) - 0.2, w('n10', 12)
tN11, tThr, tEar = ls('n11') - 0.1, w('n11', 6) - 0.05, w('n11', 9) - 0.1
tN12, tS19, tTore = ls('n12') - 0.1, w('n12', 11) - 0.1, w('n12', 13)
tN13, tRare, tBut = ls('n13') - 0.1, w('n13', 1), w('n13', 3)
tN14, tBeat, tSz, tMyth = ls('n14') - 0.1, w('n14', 5), w('n14', 8) - 0.05, w('n14', 11)
tN15, tLet, tElb = ls('n15') - 0.1, w('n15', 1) - 0.05, w('n15', 6) - 0.25
tM2, tC = ls('m2') - 0.05, w('m2', 1) + 0.03
tL1, tFound = ls('l1') - 0.1, w('l1', 0)
tN16, tLost = ls('n16') - 0.1, w('n16', 1)
tD1, tBless = ls('d1'), w('d1', 0)
END = le('d1') + 0.25
ROOM = [(0, tNose), (tSp, tN09), (tN15, D)]
XRAY = [(tN06, tSp), (tN10, tN12), (tN14, tN15)]
HOSP = [(tN12, tN14)]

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


def square(f, d, duty=0.5, bright=5000):
    t = tvec(d); ph = (f * t) % 1
    return lp(np.where(ph < duty, 1.0, -1.0), bright) * env_adsr(secs(d), 0.003, 0.05, 0.7, 0.04)

def chip(t0, t1, gain=0.04, bpm=140, mix=None):
    """the game on the TV: a bouncy square-wave tune with a triangle bass and a noise hat"""
    m = mix or music; beat = 60 / bpm; t = t0; k = 0
    mel = ['E5', 'G5', 'C6', 'G5', 'A5', 'G5', 'E5', 'D5', 'E5', 'G5', 'A5', 'C6', 'B5', 'G5', 'A5', None]
    bass = ['C3', 'C3', 'G2', 'G2', 'A2', 'A2', 'F2', 'G2']
    while t < t1 - 0.05:
        n_ = mel[k % len(mel)]
        if n_: m.add(square(midi(nm(n_)), beat * 0.45, 0.25), t, gain * 0.5, 0.15)
        if k % 2 == 0:
            f = midi(nm(bass[(k // 2) % len(bass)])); tt = tvec(beat * 0.9)
            tri = 2 * np.abs(2 * ((f * tt) % 1) - 1) - 1
            m.add(tri * env_adsr(len(tt), 0.005, 0.1, 0.8, 0.05), t, gain * 0.7, -0.1)
        m.add(hp(noise(0.03), 6000) * np.exp(-tvec(0.03) * 120), t + beat * 0.5, gain * 0.35, 0.3)
        t += beat / 2; k += 1

def coin():
    return ov(square(988, 0.06, 0.5), np.concatenate([np.zeros(secs(0.06)), square(1319, 0.25, 0.5)]))

def slide_whistle(d=0.7, f0=1400, f1=300):
    t = tvec(d); f = f0 * (f1 / f0) ** (t / d)
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + 0.02 * np.sin(2 * np.pi * 7 * t)), 0.02, 0.1)

def thud(seed=0):
    return ov(soft_kick(0.45, 90, 38), muffled_knock(seed) * 0.7, lp(noise(0.12), 600) * np.exp(-tvec(0.12) * 30) * 0.5)

def snore(d=1.4):
    t = tvec(d)
    x = lp(noise(d), 380) * np.clip(np.sin(np.pi * t / (d * 0.55)), 0, 1) ** 1.5
    x += np.sin(2 * np.pi * np.cumsum(90 + 20 * np.sin(2 * np.pi * 31 * t)) / SR) * np.clip(np.sin(np.pi * t / (d * 0.55)), 0, 1) ** 2 * 0.25
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.2)

def blip(f=1200, d=0.08):
    return np.sin(2 * np.pi * f * tvec(d)) * np.exp(-tvec(d) * 40)

def buzzer(d=0.5):
    t = tvec(d); x = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 116 * t)) * 0.5
    return fade(lp(x, 2200), 0.01, 0.06)

def huh(d=0.5):
    t = tvec(d); f = 300 * (1 + 0.5 * (t / d) ** 2)
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.7 + np.sin(4 * np.pi * np.cumsum(f) / SR) * 0.2, 0.02, 0.1)

def crackle(d, seed=0, rate=60, lo=1500, hi=9000):
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    for _ in range(int(d * rate)):
        i = r.integers(0, max(1, n - 300)); c = r.normal(0, 1, 240) * np.exp(-np.arange(240) / 20)
        x[i:i + 240] += bp(c, lo, hi) * r.uniform(0.2, 1.0)
    return x / (np.abs(x).max() + 1e-9)

def fizz_snd(d=1.5, seed=0):
    return fade(ov(crackle(d, seed, 260, 3000, 11000) * 0.6, hp(noise(d), 6000) * 0.25), 0.05, 0.3)

def pssst(d=0.5):
    return fade(bp(noise(d), 2500, 9000) * np.exp(-tvec(d) * 4), 0.003, 0.15)

def spray(d, seed=0):
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    x = bp(r.normal(0, 1, n), 1200, 7000) * (0.8 + 0.2 * np.sin(2 * np.pi * 9 * t)) + crackle(d, seed, 120, 2000, 8000) * 0.3
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.1)

def squeak(d=0.25):
    t = tvec(d); f = 900 + 500 * np.sin(np.pi * t / d)
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + bp(noise(d), 800, 3000) * 0.2, 0.01, 0.05)

def ring(d=1.2):
    """a kitchen timer going off: a fast little bell trill"""
    out = np.zeros(secs(d)); b = bell(2637, 0.12, partials=((1, 1.0, 20), (2.4, 0.4, 30)))
    for k in range(int(d / 0.06)): i = secs(k * 0.06); out[i:i + len(b)] += b[:len(out) - i] * (0.7 + 0.3 * (k % 2))
    return fade(out, 0.005, 0.1)

def clap(seed=0):
    r = np.random.default_rng(seed); x = np.zeros(secs(0.15))
    for k in range(3): i = secs(k * 0.011); b = bp(r.normal(0, 1, secs(0.03)), 900, 5000) * np.exp(-tvec(0.03) * 120); x[i:i + len(b)] += b
    tail = bp(r.normal(0, 1, secs(0.12)), 900, 4000) * np.exp(-tvec(0.12) * 35) * 0.6; x[secs(0.03):secs(0.03) + len(tail)] += tail[:len(x) - secs(0.03)]
    return x

def laugh(d=0.9, seed=0, f0=None):
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    rate = r.uniform(4.5, 6.0); f0 = f0 or r.uniform(300, 420)
    pulses = np.clip(np.sin(2 * np.pi * rate * t), 0, 1) ** 2
    x = bp(r.normal(0, 1, n), 400, 2600) * pulses * 0.6
    x += np.sin(2 * np.pi * (f0 + 30 * np.sin(2 * np.pi * rate * t)) * t) * pulses * 0.35
    return fade(x * np.exp(-t / d * 1.2), 0.03, 0.2)

def crash():
    return ov(thud(9), knock(True, 3) * 0.6, crackle(0.5, 4, 200, 1500, 7000) * 0.3 * np.exp(-tvec(0.5) * 8))


# ---- new sounds for #7 ----
def gulp(seed=0):
    r = np.random.default_rng(seed); d = 0.2
    x = glide(r.uniform(230, 280), r.uniform(110, 140), d) * np.exp(-tvec(d) * 12) * 0.8
    x += lp(r.normal(0, 1, secs(d)), 700) * np.exp(-tvec(d) * 30) * 0.3
    return fade(x, 0.004, 0.05)

def crunch(d=0.35, seed=0):
    x = crackle(d, seed, 420, 1500, 9000) * np.exp(-tvec(d) * 6)
    return ov(x * 0.8, bell(2900, 0.25, partials=((1, 1.0, 14), (1.7, 0.5, 20))) * 0.2)

def hic_fx():
    """a tiny comic accent under each hic: a quick upward bloop"""
    return ov(glide(520, 980, 0.09) * np.exp(-tvec(0.09) * 25) * 0.7, pop() * 0.4)

def inhale(d=0.6, f0=500, f1=2600):
    return fade(sweep_noise(d, f0, f1, 2.0) * np.sin(np.pi * tvec(d) / d) ** 0.7, 0.02, 0.1)

def stretch(d=1.0):
    """a balloon stretching: a nasal rubbery squeak sliding up"""
    t = tvec(d); f = 380 * (2.2 ** (t / d)) * (1 + 0.03 * np.sin(2 * np.pi * 13 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = bp(np.sign(np.sin(ph)) * 0.5 + np.sin(ph) * 0.5, 600, 3200)
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.12)

def whip(d=0.22):
    """the snap of the vocal cords: a sharp crack with a tiny pitched knock"""
    t = tvec(d)
    x = hp(noise(d), 1500) * np.exp(-t * 60) * 1.0 + np.sin(2 * np.pi * 620 * t) * np.exp(-t * 40) * 0.5
    return ov(x, soft_kick(0.15, 160, 80) * 0.5)

def slurp(d=0.7, seed=0):
    r = np.random.default_rng(seed); t = tvec(d)
    x = bp(r.normal(0, 1, secs(d)), 500, 3000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 7 * t))) + crackle(d, seed, 80, 1200, 5000) * 0.3
    return fade(x / (np.abs(x).max() + 1e-9) * np.sin(np.pi * t / d), 0.02, 0.1)

def clinky(seed=0):
    return bell(2400 + 300 * seed, 0.5, partials=((1, 1.0, 9), (2.7, 0.4, 14)))

def heartbeat():
    x = np.zeros(secs(0.42))
    a = soft_kick(0.16, 70, 40); b = soft_kick(0.14, 64, 36)
    x[:len(a)] += a; i = secs(0.17); x[i:i + len(b)] += b[:len(x) - i] * 0.7
    return lp(x, 300)

def drumroll(d, seed=0):
    r = np.random.default_rng(seed); x = np.zeros(secs(d) + secs(0.06)); k = 0
    while k / 24 < d:
        s = bp(r.normal(0, 1, secs(0.05)), 900, 7000) * np.exp(-tvec(0.05) * 70) * (0.35 + 0.65 * (k / 24 / d))
        i = secs(k / 24); x[i:i + len(s)] += s; k += 1
    return x[:secs(d)]

def cymbal(d=1.6, seed=0):
    r = np.random.default_rng(seed)
    return fade(hp(r.normal(0, 1, secs(d)), 4500) * np.exp(-tvec(d) * 2.6), 0.002, 0.3)

def sad_trombone(t0, gain=0.04):
    for k, (n_, dd) in enumerate([('G3', 0.38), ('F#3', 0.38), ('F3', 0.38), ('E3', 1.0)]):
        f = midi(nm(n_)); t = tvec(dd)
        wob = 1 + (0.012 * np.sin(2 * np.pi * 6 * t) * (t / dd) if k == 3 else 0)
        ph = 2 * np.pi * np.cumsum(f * wob) / SR
        x = lp(np.sign(np.sin(ph)) * 0.3 + np.sin(ph) * 0.7, 1300) * env_adsr(len(t), 0.03, 0.1, 0.8, 0.12)
        music.add(x, t0 + k * 0.4, gain, -0.05)

def mystery(t0, t1, gain=0.03):
    """whole-tone music box drifting up and down, over a soft pad"""
    music.add(pad([midi(nm('C3')), midi(nm('E3')), midi(nm('G#3')), midi(nm('D4'))], t1 - t0 + 0.5, cutoff=1100, a=0.6, r=0.6), t0, gain * 0.9)
    scale = ['C5', 'D5', 'E5', 'F#5', 'G#5', 'A#5', 'C6']
    seq = [0, 2, 4, 6, 5, 3, 1, 3, 5, 4, 2, 0]
    k = 0; t = t0 + 0.1
    while t < t1 - 0.1:
        music.add(music_box(midi(nm(scale[seq[k % len(seq)]])), 1.4), t, gain * 1.1, 0.25 if k % 2 else -0.25); t += 0.26; k += 1


# ---- new sounds for #8 ----
def honk(d=0.22):
    """the pinch: a squeezed bike-horn honk"""
    t = tvec(d); f = 420 * (1 + 0.08 * np.sin(np.pi * t / d))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = bp(np.sign(np.sin(ph)) * 0.5 + np.sin(2 * ph) * 0.4, 400, 2600) * np.sin(np.pi * t / d) ** 0.5
    return fade(x / (np.abs(x).max() + 1e-9), 0.01, 0.04)

def tremolo(names, d, gain_rise=True, rate=12):
    """tense strings: a fast tremolo that grows"""
    x = strings(names, d, a=0.15, r=0.1, vib=6.5, bright=3000)
    t = tvec(d)[:len(x)]
    m = 0.55 + 0.45 * np.abs(np.sin(np.pi * rate * t))
    if gain_rise: m *= 0.35 + 0.65 * (t / d)
    return x * m

def scratch(d=0.45):
    """a record scratch: a fast pitch zig-zag of filtered noise"""
    t = tvec(d); f = 900 + 1700 * np.abs(np.sin(2 * np.pi * 3.2 * t))
    x = np.zeros(len(t)); nz = noise(d)
    for k in range(4):
        i0, i1 = int(len(t) * k / 4), int(len(t) * (k + 1) / 4)
        seg = bp(nz[i0:i1], 600 + 500 * k, 3200 + 900 * k)
        x[i0:i1] = seg * np.sin(np.pi * np.linspace(0, 1, i1 - i0)) ** 0.6
    x += np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.15
    return fade(x / (np.abs(x).max() + 1e-9), 0.003, 0.05)

def zing(f0=900, f1=2400, d=0.35):
    return ov(glide(f0, f1, d) * np.exp(-tvec(d) * 6) * 0.6, bell(f1, 0.6, partials=((1, 1.0, 6), (2.4, 0.3, 10))) * 0.3)

def sparkle(d=1.2, seed=0, rate=14):
    r = np.random.default_rng(seed); x = np.zeros(secs(d) + secs(0.4))
    for _ in range(int(d * rate)):
        i = r.integers(0, secs(d)); b = bell(r.uniform(2600, 5200), 0.3, partials=((1, 1.0, 12), (2.7, 0.3, 18)))
        x[i:i + len(b)] += b * r.uniform(0.3, 1.0)
    return x[:secs(d)] / (np.abs(x).max() + 1e-9)

def alarm(d=1.2):
    """a cartoon klaxon: two tones swapping"""
    t = tvec(d); f = np.where((t * 5) % 1 < 0.5, 880, 660)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = lp(np.sign(np.sin(ph)) * 0.4 + np.sin(ph) * 0.6, 3000)
    return fade(x, 0.01, 0.15)

def press(seed=0):
    """the big red button: a chunky plastic clack and a low thump"""
    return ov(knock(True, seed) * 0.8, soft_kick(0.35, 120, 45) * 0.8, bp(noise(0.05), 1500, 6000) * np.exp(-tvec(0.05) * 80) * 0.5)

def blast(d=1.4):
    """the ACHOO: a burst of air that opens up and rolls away"""
    t = tvec(d); nz = noise(d)
    x = bp(nz, 300, 7000) * np.exp(-t * 3.0) + lp(nz, 500) * np.exp(-t * 2.0) * 0.8
    return fade(ov(x / (np.abs(x).max() + 1e-9), soft_kick(0.5, 80, 35) * 0.9), 0.003, 0.3)

def slowmo(d=3.0):
    """slow motion: a low, smeared whoosh with a downward sigh"""
    t = tvec(d); nz = noise(d)
    x = lp(nz, 700) * np.sin(np.pi * t / d) ** 1.5
    x += np.sin(2 * np.pi * np.cumsum(140 * (0.6 ** (t / d))) / SR) * np.sin(np.pi * t / d) * 0.25
    return fade(x / (np.abs(x).max() + 1e-9), 0.2, 0.5)

def gust(d=1.2):
    return fade(sweep_noise(d, 300, 2400, 1.5) * np.sin(np.pi * tvec(d) / d) ** 0.8, 0.05, 0.3)

def pressure(d=2.0):
    """air squeezed with nowhere to go: a rising hiss and a groaning creak"""
    t = tvec(d); k = t / d
    x = bp(noise(d), 1500, 7000) * k ** 1.2 * 0.6
    x += np.sin(2 * np.pi * np.cumsum(90 + 120 * k + 6 * np.sin(2 * np.pi * 7 * t)) / SR) * 0.35 * k
    return fade(x / (np.abs(x).max() + 1e-9), 0.1, 0.1)

def muffle(d=0.8, f=70):
    """a throb heard from inside: a deep muffled whump"""
    t = tvec(d)
    return fade(lp(np.sin(2 * np.pi * f * t) + 0.4 * noise(d), 220) * np.exp(-t * 4), 0.01, 0.2)

def ear_ring(d=1.0):
    t = tvec(d)
    return fade(np.sin(2 * np.pi * 3100 * t) * (1 + 0.1 * np.sin(2 * np.pi * 4 * t)) * np.exp(-t * 2.2), 0.05, 0.3)

def monitor_beep(f=1000):
    return np.sin(2 * np.pi * f * tvec(0.09)) * env_adsr(secs(0.09), 0.004, 0.02, 0.8, 0.03)

def cushion_thump(seed=0):
    return ov(lp(noise(0.18), 700) * np.exp(-tvec(0.18) * 18), soft_kick(0.2, 100, 55) * 0.6, cloth(0.3, seed) * 0.5)

def thunk():
    """BLOCKED: a dull wooden door shutting"""
    return ov(muffled_knock(3) * 0.9, soft_kick(0.3, 90, 40) * 0.8)

def birdsong(d):
    return birds(d, 7)

# ================= the score =================
# hide-and-seek: the sneaky pizzicato tiptoe (A minor, staccato), a soft kick
sneak = ['A3', 'C4', 'E4', 'C4', 'A3', 'G#3', 'A3', 'E3', 'F3', 'A3', 'C4', 'A3', 'E4', 'D4', 'C4', 'B3']
k = 0; t = 0.12
while t < tAh0 - 0.05:
    music.add(pz(midi(nm(sneak[k % len(sneak)])), 0.25, 0.7), t, 0.042, 0.18 if k % 2 else -0.18)
    if k % 4 == 0: music.add(pz(midi(nm(['A2', 'F2', 'E2', 'A2'][(k // 4) % 4])), 0.5, 0.4), t, 0.05, -0.1)
    if k % 8 == 0: music.add(soft_kick(0.3, 90, 45), t, 0.035)
    if k % 2 == 1: music.add(shaker(), t, 0.01, 0.3)
    t += 0.23; k += 1
# "SHH!": a tiny pop; the tickle: a glock trill up as the dust floats in
music.add(glock(midi(nm('E6')), 0.8), tS2 + 0.15, 0.018, 0.2)
for k_, n_ in enumerate(['C6', 'D6', 'E6', 'F6', 'G6', 'A6', 'B6', 'C7']): music.add(glock(midi(nm(n_)), 0.5), tTk - 0.55 + k_ * 0.06, 0.012, 0.25 * (-1) ** k_)
# "Ah... ahh...": a riser that climbs with each ah
music.add(riser(tN03 - tAh0 + 0.1, 220, 2600), tAh0, 0.02)
music.add(stab(['A3', 'C4', 'E4'], 0.3, 2000), w('m1', 0), 0.03)
music.add(stab(['B3', 'D4', 'F4'], 0.4, 2400), w('m1', 1), 0.035)
# pinch/shut/held: tense tremolo strings growing until the FREEZE
music.add(tremolo(['A3', 'C4', 'D#4', 'A4'], tHoldEnd - tN03 + 0.05), tN03, 0.06)
# FREEZE: the music stops dead; STOP!: a hit; "Never do that": a low held pad; "Here's why": the zoom riser
music.add(stab(['C3', 'D#3', 'F#3', 'A3', 'C4'], 0.55, 2800), tStop, 0.05)
music.add(soft_kick(0.5, 70, 35), tStop, 0.05)
music.add(pad([midi(nm('A2')), midi(nm('D#3')), midi(nm('A3'))], tWhy - tNever + 0.3, cutoff=800, a=0.3, r=0.3), tNever, 0.03)
music.add(riser(tNose - tWhy + 0.1, 300, 4200), tWhy - 0.05, 0.022)
# inside the nose / the brain: the curious explainer groove; the pollen lands: a zing
groove(tNose + 0.1, tHit - 0.05, gain=0.048, bpm=104)
music.add(zing(1100, 2600, 0.4), tLand - 0.05, 0.02, 0.1)
# the signal: the science pulse rising; the SNEEZE button: a big stab
music.add(stab(['A3', 'C4', 'E4', 'A4'], 0.5, 3200), tHit + 0.01, 0.05)
# the breath in: a pad that swells; eyes shut: a pluck; the squeeze: drumroll and climbing tremolo
music.add(pad([midi(nm('F2')), midi(nm('C3')), midi(nm('A3')), midi(nm('E4'))], tSq - tIn, cutoff=1500, a=1.0, r=0.3), tIn, 0.04)
music.add(glock(midi(nm('A6')), 0.6), tShut2, 0.02)
music.add(drumroll(tCh - tSq - 0.02, 5), tSq, 0.032, 0.1)
music.add(tremolo(['E3', 'G#3', 'B3', 'E4'], tCh - tSq), tSq, 0.05)
# ACHOO!: the big hit and a cymbal; slow motion: everything low and stretched
music.add(stab(['A2', 'E3', 'A3', 'C#4', 'E4'], 0.8, 3400), tCh, 0.06)
music.add(cymbal(2.2, 4), tCh + 0.02, 0.03)
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('A3')), midi(nm('C#4'))], tN09 - tSp + 0.4, cutoff=1100, a=0.4, r=0.5), tSp, 0.035)
for k_ in range(int((tN09 - tSp - 0.3) / 0.9)): music.add(music_box(midi(nm(['E5', 'C#5', 'A4', 'B4'][k_ % 4])) * 0.5, 2.0), tSp + 0.3 + k_ * 0.9, 0.03, 0.2 * (-1) ** k_)
# "That's how your body blasts the tickle out": back to the groove (major), the pollen whooshes away
groove(tN09 + 0.05, tN10 - 0.05, gain=0.045, chords=CH_MAJ, bpm=108)
# the blocked version: the tense pulse; the pressure: rising tremolo, a stab at "nowhere"
pulse(tN10 + 0.05, tN12 - 0.15, gain=0.05, bpm=112)
music.add(tremolo(['A3', 'C4', 'D#4', 'F#4'], tN12 - tTrap - 0.1), tTrap, 0.045)
music.add(stab(['D#3', 'F#3', 'A3', 'C4'], 0.4, 2400), tNow + 0.02, 0.045)
# the hospital: a soft serious pad; the tear: a hit
music.add(pad([midi(nm('D3')), midi(nm('A3')), midi(nm('C4')), midi(nm('F4'))], tN13 - tN12, cutoff=1000, a=0.8, r=0.6), tN12, 0.035)
music.add(stab(['D3', 'F3', 'G#3', 'B3'], 0.5, 2400), tTore + 0.02, 0.05)
# "That's super rare": a gentle glock; "But it's not worth it": two low notes
for k_, n_ in enumerate(['C6', 'E6', 'G6']): music.add(glock(midi(nm(n_)), 0.9), tRare + k_ * 0.1, 0.018, 0.2 * (-1) ** k_)
music.add(tuba('D3', 0.3), tBut + 0.05, 0.045); music.add(tuba('A2', 0.5), tBut + 0.4, 0.045)
# the myth: a light pulse under the monitor; MYTH!: the buzzer (sound design) and a stab
groove(tN14 + 0.05, tN15 - 0.05, gain=0.036, chords=CH_MAJ, lead='glock', drums=False, bpm=100)
music.add(stab(['C4', 'E4', 'G4'], 0.3, 2800), tMyth + 0.35, 0.035)
# "So let it out. Into your elbow.": the calm major groove
groove(tN15 + 0.05, tM2 - 0.05, gain=0.045, chords=CH_MAJ, lead='marimba', bpm=108)
# "Ah... CHOO!": a riser, a hit
music.add(riser(tC - tM2, 300, 2800), tM2, 0.018)
music.add(stab(['C3', 'G3', 'C4', 'E4'], 0.5, 3000), tC, 0.05)
# "FOUND YOU!": a bright fanfare; "Max lost hide-and-seek": a slide whistle down and a tuba wah-wah
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.2, 3400), tFound - 0.02, 0.045)
music.add(stab(['E4', 'G4', 'C5', 'E5'], 0.55, 3400), tFound + 0.2, 0.05)
for k_, n_ in enumerate(['G5', 'C6', 'E6', 'G6']): music.add(glock(midi(nm(n_)), 0.9), tFound + 0.25 + k_ * 0.08, 0.02, 0.2)
music.add(slide_whistle(0.7, 1300, 330), tLost - 0.05, 0.022, 0.1)
for k_, n_ in enumerate(['G2', 'F#2']): music.add(tuba(n_, 0.32 if k_ == 0 else 0.6), tLost + 0.55 + k_ * 0.36, 0.045, -0.05)
# "Bless you!": the series sting
music.add(pad([midi(nm('C3')), midi(nm('E4')), midi(nm('G4')), midi(nm('C5'))], D - tBless + 0.3, cutoff=2400, a=0.3, r=1.0), tBless - 0.1, 0.028)
music.add(stab(['A4', 'C5', 'E5', 'A5'], 0.5, 3200), END - 0.05, 0.04)
music.add(glock(midi(nm('A5')), 1.6), END, 0.025)
music.add(glock(midi(nm('E6')), 1.6), END + 0.25, 0.02)

# ================= sound design =================
# the living room: a quiet hum and birds outside the sunny window; the hospital: an air vent hum; the x-ray: a soft drone
for a, b in ROOM: amb.add(fade(hum(b - a, 60) * 0.3 + lp(noise(b - a), 300) * 0.4, 0.2, 0.3), a, 0.004); amb.add(fade(birdsong(b - a), 0.3, 0.3), a, 0.006, 0.5)
for a, b in HOSP: amb.add(fade(hum(b - a, 50) * 0.3 + lp(noise(b - a), 500) * 0.6, 0.2, 0.3), a, 0.006)
for a, b in XRAY: amb.add(fade(lp(noise(b - a), 260) * 0.6 + hum(b - a, 55) * 0.2, 0.2, 0.3), a, 0.004)
# Lily's footsteps searching far off (from the start until Max's close-up)
for k_ in range(int((tS2 + 0.3) / 0.42)): sfx.add(step_sound(k_, True) * 0.6, 0.15 + k_ * 0.42, 0.012, -0.35)
# the dust bunny: a soft float whoosh and a sparkly tickle as it slides in
sfx.add(whoosh(1.0), tS3 + 0.3, 0.008, 0.2)
sfx.add(sparkle(1.0, 2), tTk - 0.2, 0.01, 0.15)
# "Ah... ahh...": a sniff in each time
sfx.add(inhale(0.4, 600, 3000), w('m1', 0) - 0.05, 0.016)
sfx.add(inhale(0.5, 700, 3400), w('m1', 1) - 0.05, 0.02)
# the pinch: a honk; shut: a little lip pop; held: a strained squeak and cloth shaking
sfx.add(honk(), tPinch + 0.1, 0.03, 0.05)
sfx.add(pop(), tShut + 0.05, 0.02)
sfx.add(squeak(0.35), tHeld + 0.05, 0.014, 0.1)
for k_ in range(int((tHoldEnd - tHeld) / 0.1)): sfx.add(cloth(0.25, k_) * 0.5, tHeld + k_ * 0.1, 0.005, 0.1 * (-1) ** k_)
# FREEZE: the record scratch; the STOP stamp: a thump; the dive into his nose: a whoosh, a flash
sfx.add(scratch(0.45), tHoldEnd - 0.02, 0.04)
sfx.add(thud(2), tStop + 0.02, 0.03)
sfx.add(whoosh(0.8), tNose - 0.65, 0.03)
sfx.add(shimmer(0.8, 2093), tNose - 0.2, 0.012)
# inside the nose: a breathy tunnel; the pollen floats in, lands (a squish) and tickles (sparkle crackle)
sfx.add(fade(lp(noise(tN06 - tNose), 500) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.4 * tvec(tN06 - tNose))), 0.3, 0.3), tNose, 0.008)
sfx.add(squish(0.3, 4), tLand, 0.025)
sfx.add(fade(sparkle(tN06 - tLand - 0.3, 5, 18) * 0.6 + crackle(tN06 - tLand - 0.3, 3, 60, 3000, 9000) * 0.3, 0.1, 0.2), tLand + 0.2, 0.012, 0.1)
# the signal: an electric zap that runs up; the brain: a hum; the glove hits the button: CLACK; the alarm
sfx.add(fade(zap(tBrain - tSig + 0.4, 2) * np.linspace(0.3, 1, secs(tBrain - tSig + 0.4)), 0.05, 0.2), tSig, 0.016)
sfx.add(crackle(tS9 - tSig, 7, 80, 2500, 9000), tSig, 0.008)
sfx.add(whoosh(0.4), tHit - 0.35, 0.02)
sfx.add(press(4), tHit, 0.06)
sfx.add(alarm(tN07 - tHit - 0.05), tHit + 0.08, 0.012, 0.15)
# the breath: a huge inhale; eyes squeeze shut: a squish; the chest and belly squeeze: creaks, a groan of pressure
sfx.add(inhale(tS11 - tIn + 0.1, 300, 2200), tIn, 0.04)
sfx.add(blink(), tShut2 + 0.05, 0.03)
sfx.add(creak(0.7, 3), tSq + 0.2, 0.018, -0.1)
sfx.add(creak(0.6, 5), tHard - 0.1, 0.02, 0.1)
sfx.add(pressure(tCh - tSq), tSq, 0.012)
# ACHOO!: the blast; slow motion: the smeared whoosh, droplets pitter-pattering on the far wall
sfx.add(blast(1.4), tCh - 0.02, 0.07)
sfx.add(whoosh(0.6), tCh, 0.03, 0.2)
sfx.add(slowmo(tN09 - tSp + 0.2), tSp, 0.03)
for k_ in range(10): sfx.add(drip(1200 + 120 * k_, k_) * 0.5, tRoom + 0.1 + k_ * 0.07, 0.008, -0.3 + 0.06 * k_)
# "blasts the tickle out": a gust; the pollen goes flying (a whoosh and a pop)
sfx.add(gust(1.1), tBl - 0.2, 0.035)
sfx.add(ov(pop(), boing(300, 0.3) * 0.5), tBl + 0.6, 0.02, 0.2)
# BLOCKED: the arm pinches (a honk), the no-entry signs (thunks); the trapped air: pressure hiss and creak; beeps
sfx.add(honk(0.18), tBlk + 0.2, 0.02, 0.05)
sfx.add(thunk(), tSigns, 0.04, -0.15); sfx.add(thunk(), tSigns + 0.25, 0.035, 0.15)
sfx.add(pressure(tN12 - tTrap - 0.1), tTrap, 0.028)
sfx.add(creak(1.2, 6), tTrap + 0.3, 0.015)
for k_ in range(int((tN12 - tNow - 0.1) / 0.22)): sfx.add(blip(1400, 0.08), tNow + 0.05 + k_ * 0.22, 0.012, 0.25)
# the throat: a deep muffled throb; the ears: muffled whumps and a little ring
sfx.add(muffle(0.8, 65), tThr, 0.05)
sfx.add(muffle(0.6, 80), tEar, 0.04, -0.2); sfx.add(muffle(0.6, 80), tEar + 0.05, 0.04, 0.2)
sfx.add(ear_ring(1.0), tEar + 0.1, 0.004, 0.1)
# the hospital: the heart monitor beeping; the X-ray clipped up (a clack); the tear circle pops on
for k_ in range(int((tN14 - tN12) / 0.85)): sfx.add(monitor_beep(1000), tN12 + 0.2 + k_ * 0.85, 0.008, 0.3)
sfx.add(ov(knock(True, 2) * 0.5, crunch(0.2, 3) * 0.3), tS19 + 0.25, 0.018, 0.2)
sfx.add(pop(), tTore + 0.02, 0.03)
# "super rare": a twinkle; "not worth it": a finger wag tick-tick
sfx.add(sparkle(0.6, 9, 20), tRare, 0.008)
for k_ in range(4): sfx.add(tick(), tBut + 0.05 + k_ * 0.12, 0.012, 0.25)
# the myth: the heart monitor (ECG) beeps with the heart; the x-ray sneeze; MYTH!: a buzzer
for k_ in range(int((tN15 - tN14) / 0.6)): sfx.add(monitor_beep(1200), tN14 + 0.15 + k_ * 0.6, 0.01, -0.25)
for k_ in range(int((tN15 - tN14) / 0.6)): sfx.add(heartbeat(), tN14 + 0.18 + k_ * 0.6, 0.012)
sfx.add(blast(0.8), tSz, 0.035)
sfx.add(buzzer(0.45), tMyth, 0.018)
sfx.add(thud(5), tMyth + 0.02, 0.02)
# the elbow: a sniff, the arm swooshes up; "CHOO" into the elbow: a muffled blast, the couch jumps, cushions fly and land
sfx.add(cloth(0.4, 3), tLet + 0.05, 0.016)
sfx.add(whoosh(0.35), tElb, 0.02)
sfx.add(inhale(0.45, 700, 3200), w('m2', 0) - 0.05, 0.018)
sfx.add(lp(blast(1.2), 1800), tC - 0.02, 0.07)
sfx.add(whoosh(0.5), tC + 0.05, 0.025, -0.2)
sfx.add(cushion_thump(1), tC + 0.75, 0.03, -0.25)
sfx.add(cushion_thump(2), tC + 0.95, 0.025, 0.25)
# Lily pops up over the couch: a whoosh-pop; Lily cheers (a giggle); Dad's mug, footsteps
sfx.add(ov(whoosh(0.3), pop() * 0.6), tL1 + 0.05, 0.03)
sfx.add(laugh(0.9, 14, 420), tN16 + 0.4, 0.01, -0.2)
sfx.add(clinky(1), tD1 - 0.3, 0.008, 0.25)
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
