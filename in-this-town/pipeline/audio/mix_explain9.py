"""Score + sound design for "Explained #9: Why do we yawn?".

Usage: venv/bin/python audio/mix_explain9.py render/ep/explain9/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own: a cheeky pizzicato dare for "try not to yawn"; a sunny breakfast groove in C with birds
and spoon clinks; every yawn gets its own sleepy slide (Max, then Lily higher, Dad lower, the dog a little whine), with a
counter ding for each; the music stops for "why?", three question bloops; the lab: a quirky science pulse, bubbling
glassware, O2 bubble pops, the valve hiss, the counter clicks, a MYTH buzzer; the head: a whoosh in, the curious explainer
groove, a soft snore, the fan popping up and whirring, the jaw creaking open, a big cool breath, the blood rushing with a
heartbeat, a falling glock as the brain cools, a bright ding for awake; bedtime: a music-box lullaby and crickets; bored:
a clock ticking; the race: the crowd and a drumroll; the video call: a whole-tone music box and a chain of little yawns
spreading; seeing, hearing (sound rings), reading (a page and a ding); warm strings and heart pops for the people you
love; a playful pizz for the dog's yawn; a sly tick-tock for "did you yawn?"; a proud brass stab for "Nope", a tape-stop
slide into his yawn; "Told you": the sting.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain9/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- key moments (the same formulas as the shot list) ----
tS2 = w('n02', 0) - 0.1
tY1 = w('m1', 0) - 0.25
tS4, tYL, tYD, tYG = ls('n03') - 0.1, w('n03', 3) - 0.15, w('n03', 6) - 0.2, w('n03', 10) - 0.1
tS5, tS6 = w('n03', 5) - 0.1, w('n03', 7) - 0.1
tS7 = ls('n04') - 0.1
tS8, tYM = ls('n05') - 0.1, w('n05', 7) - 0.3
tS9, tValve, tExtra = ls('n06') - 0.1, w('n06', 3), w('n06', 5)
tS10, tC1, tC2, tC3, tMyth = w('n06', 7) - 0.1, w('n06', 8) - 0.05, w('n06', 10), w('n06', 11) + 0.2, le('n06') - 0.3
tS11, tFan = ls('n07') - 0.1, w('n07', 9)
tS13, tJaw, tAir, tBlood = ls('n08') - 0.1, w('n08', 1), w('n08', 5), w('n08', 10)
tS15, tCool, tAwake = ls('n09') - 0.1, w('n09', 2), w('n09', 10)
tS16, tYT = ls('n10') - 0.1, w('n10', 3) - 0.1
tS17, tYB = w('n10', 7) - 0.12, w('n10', 7) - 0.15
tS18, tYR = w('n10', 8) - 0.12, w('n10', 12) - 0.35
tS19, tYC = ls('n11') - 0.1, w('n11', 5) - 0.1
tS20, tSee1, tSee2 = ls('n12') - 0.1, w('n12', 0) - 0.15, w('n12', 2)
tS21, tH1, tH2 = w('n12', 3) - 0.1, w('n12', 3) - 0.3, w('n12', 4)
tS22, tRd = w('n12', 5) - 0.1, w('n12', 10)
tS23, tYRd = w('n12', 11) - 0.35, w('n12', 11) - 0.15
tS24, tF1, tF2, tF3 = ls('n13') - 0.1, w('n13', 1) - 0.1, w('n13', 4), w('n13', 7)
tS25, tDM, tDD = ls('n14') - 0.1, w('n14', 1) - 0.1, w('n14', 6) - 0.05
tS26, tPoint = ls('n15') - 0.1, w('n15', 2)
tS27, tNope, tYF = ls('m2') - 0.1, w('m2', 0), w('m2', 5) - 0.25
tS28 = ls('n16') - 0.1
END = le('n16') + 0.25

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


def sparkle(d=1.2, seed=0, rate=14):
    r = np.random.default_rng(seed); x = np.zeros(secs(d) + secs(0.4))
    for _ in range(int(d * rate)):
        i = r.integers(0, secs(d)); b = bell(r.uniform(2600, 5200), 0.3, partials=((1, 1.0, 12), (2.7, 0.3, 18)))
        x[i:i + len(b)] += b * r.uniform(0.3, 1.0)
    return x[:secs(d)] / (np.abs(x).max() + 1e-9)

def gust(d=1.2):
    return fade(sweep_noise(d, 300, 2400, 1.5) * np.sin(np.pi * tvec(d) / d) ** 0.8, 0.05, 0.3)


# ---- new sounds for #9 ----
def yawn_snd(f0=330, f1=170, d=1.1, seed=0):
    """a cartoon yawn: a breathy vowel that slides down and opens up, then a little mouth pop"""
    t = tvec(d); k = t / d
    f = f0 * (f1 / f0) ** (k ** 0.8) * (1 + 0.02 * np.sin(2 * np.pi * 5 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = (2 * ((ph / (2 * np.pi)) % 1) - 1)
    vowel = bp(tone, 500, 1600) * 0.8 + lp(tone, 700) * 0.4
    br = bp(np.random.default_rng(seed).normal(0, 1, secs(d)), 700, 3000) * 0.35
    x = (vowel + br) * np.sin(np.pi * np.clip(k * 1.15, 0, 1)) ** 0.7
    return fade(x / (np.abs(x).max() + 1e-9), 0.08, 0.2)

def dog_yawn(d=0.9):
    t = tvec(d); k = t / d
    f = 700 + 500 * np.sin(np.pi * k) - 250 * k
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + bp(noise(d), 900, 3500) * 0.25
    return fade(x * np.sin(np.pi * k) ** 0.6, 0.04, 0.12)

def bubbles(d, seed=0, rate=9):
    r = np.random.default_rng(seed); x = np.zeros(secs(d) + secs(0.2))
    for _ in range(int(d * rate)):
        i = r.integers(0, secs(d)); b = glide(r.uniform(500, 1200), r.uniform(1400, 2600), 0.06) * np.exp(-tvec(0.06) * 50)
        x[i:i + len(b)] += b * r.uniform(0.4, 1.0)
    return x[:secs(d)]

def whirr(d):
    t = tvec(d)
    x = np.sin(2 * np.pi * 95 * t) * 0.4 + np.sin(2 * np.pi * 190 * t) * 0.2 + bp(noise(d), 300, 1400) * 0.4 * (1 + 0.3 * np.sin(2 * np.pi * 21 * t))
    return fade(x, 0.25, 0.3)

def page_flip(seed=0):
    return fade(bp(np.random.default_rng(seed).normal(0, 1, secs(0.25)), 1500, 7000) * np.exp(-tvec(0.25) * 12), 0.01, 0.05)

def crowd(d, seed=0):
    r = np.random.default_rng(seed); t = tvec(d)
    x = bp(r.normal(0, 1, secs(d)), 300, 2500) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.7 * t))
    return fade(x / (np.abs(x).max() + 1e-9), 0.3, 0.3)

def whistle(d=0.35):
    t = tvec(d); f = 2600 * (1 + 0.03 * np.sin(2 * np.pi * 40 * t))
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.7 + bp(noise(d), 2000, 4000) * 0.2, 0.01, 0.05)

def lullaby(t0, t1, gain=0.03):
    mel = ['E5', 'G5', 'C6', 'G5', 'E5', 'D5', 'C5', 'D5', 'E5', 'C5']
    music.add(pad([midi(nm('C3')), midi(nm('G3')), midi(nm('E4'))], t1 - t0 + 0.6, cutoff=900, a=0.4, r=0.6), t0, gain * 1.1)
    k = 0; t = t0 + 0.05
    while t < t1 - 0.1:
        music.add(music_box(midi(nm(mel[k % len(mel)])), 1.4), t, gain * 1.2, 0.2 if k % 2 else -0.2); t += 0.36; k += 1

# ================= the score =================
# 1. the dare: a cheeky pizz staccato in F, a tick-tock
dare = ['F4', 'A4', 'C5', 'A4', 'F4', 'E4', 'F4', 'C4']
for k, n_ in enumerate(dare): music.add(pz(midi(nm(n_)), 0.25, 0.7), 0.1 + k * 0.25, 0.045, 0.18 if k % 2 else -0.18)
for k in range(8): sfx.add(tick(), 0.12 + k * 0.25, 0.008, 0.3 if k % 2 else -0.3)
music.add(stab(['F3', 'A3', 'C4'], 0.25, 2200), 2.05, 0.022)
# 2. breakfast: the sunny groove in C; birds out of the window; a spoon clink here and there
groove(tS2, tS7 - 0.05, 0.034, CH_MAJ, 'glock', drums=True, bpm=96)
amb.add(birds(tS7 - tS2, 3), tS2, 0.008)
for t_ in (tS2 + 0.6, tS2 + 1.4, tS4 + 0.9): sfx.add(glass_knock(2), t_, 0.012, 0.2)
# the yawn chain: Max (big), Lily (higher), Dad (lower), the dog (a little whine); each with a counter ding
sfx.add(slide_whistle(1.2, 900, 320), tY1 + 0.25, 0.012, -0.1)
sfx.add(cloth(0.5, 2), tY1 + 0.1, 0.016)
sfx.add(yawn_snd(420, 240, 1.0, 1), tYL + 0.05, 0.03, 0.1)
sfx.add(yawn_snd(190, 105, 1.0, 2), tYD + 0.05, 0.045, -0.1)
sfx.add(dog_yawn(0.9), tYG + 0.1, 0.03)
for k, t_ in enumerate((tYL + 0.35, tYD + 0.3, tYG + 0.35)): sfx.add(glock(midi(nm(['C6', 'E6', 'G6'][k])), 0.9), t_, 0.016, 0.25)
# 3. "why?": the music stops; three question bloops as the bubbles pop
music.add(stab(['C3', 'G3', 'C4', 'E4'], 0.3, 2200), tS7, 0.03)
for k, t_ in enumerate((w('n04', 1), w('n04', 2), w('n04', 4) - 0.05)): sfx.add(bloop(260 + 60 * k, 600 + 90 * k, 0.28), t_, 0.025, [-0.25, 0.25, 0][k])
sfx.add(huh(0.5), w('n04', 4), 0.008)
# 4. the lab: a quirky science pulse; bubbling glassware; O2 bubble pops; the valve hiss; the counter clicks; MYTH
pulse(tS8, tS11 - 0.1, 0.03)
amb.add(bubbles(tS11 - tS8, 5, 7), tS8, 0.01)
sfx.add(yawn_snd(250, 140, 1.4, 3), tYM + 0.05, 0.03)
for k in range(10): sfx.add(pop(), tYM + 0.2 + k * 0.17, 0.006, 0.2 * (-1) ** k)
sfx.add(squeak(0.22), tValve - 0.1, 0.012)
sfx.add(hiss(2.6), tValve, 0.012, 0.25)
for t_ in (tC1, tC2, tC3): sfx.add(ov(blip(1500, 0.08), coin() * 0.5), t_, 0.014, 0.3)
for t_, f_ in ((tC1 - 0.3, 230), (tC2 - 0.25, 250), (tC3 - 0.25, 220)): sfx.add(yawn_snd(f_, f_ * 0.55, 0.65, 4), t_, 0.022)
sfx.add(buzzer(0.45), tMyth, 0.018)
sfx.add(thud(5), tMyth + 0.02, 0.022)
# 5. the head: a whoosh in; the curious explainer groove; a soft snore; the fan pops up and whirrs
sfx.add(whoosh(0.7), tS11 - 0.05, 0.03)
groove(tS11, tS16 - 0.05, 0.036, CH_MIN, 'marimba', bpm=100)
sfx.add(snore(1.4), tS11 + 0.6, 0.012)
sfx.add(ov(pop(), boing(240, 0.35) * 0.6), tFan, 0.03)
sfx.add(whirr(tS13 - tFan + 0.3), tFan + 0.05, 0.016, -0.3)
# the jaw creaks open; a big cool breath in; the blood rushes up with a heartbeat
sfx.add(creak(1.0, 4), tJaw - 0.05, 0.016)
sfx.add(inhale(1.4, 600, 3400), tAir - 0.15, 0.03)
sfx.add(gust(1.2), tAir + 0.1, 0.012, -0.2)
sfx.add(riser(1.2, 200, 1800), tBlood - 0.4, 0.012)
sfx.add(whoosh(0.9), tBlood - 0.05, 0.022)
for k in range(5): sfx.add(heartbeat(), tBlood + 0.1 + k * 0.42, 0.028)
# cooling: a falling glock; awake: a bright ding and a sparkle
for k, n_ in enumerate(['G6', 'E6', 'C6', 'A5', 'G5', 'E5', 'C5']): sfx.add(glock(midi(nm(n_)), 0.7), tCool + k * 0.13, 0.012, 0.25 * (-1) ** k)
sfx.add(ov(bell(1568, 1.6), sparkle(1.0, 3, 18) * 0.4), tAwake, 0.026)
# 6. tired: a lullaby, crickets; bored: a slow clock; the race: crowd, a whistle, a drumroll
lullaby(tS16, tS17, 0.028)
amb.add(crickets(tS17 - tS16, 4), tS16, 0.01)
sfx.add(yawn_snd(260, 150, 1.4, 6), tYT + 0.1, 0.028)
for k in range(3): sfx.add(tick(), tS17 + 0.05 + k * 0.3, 0.016, 0.3 if k % 2 else -0.3)
sfx.add(yawn_snd(240, 150, 0.7, 7), tYB + 0.05, 0.022)
amb.add(crowd(tS19 - tS18 + 0.2, 8), tS18, 0.016)
sfx.add(whistle(0.35), tS18 + 0.2, 0.012, 0.3)
music.add(drumroll(tS19 - tS18 - 0.1, 3), tS18 + 0.05, 0.03)
sfx.add(yawn_snd(280, 160, 1.0, 8), tYR + 0.05, 0.024)
# 7. contagious: the whole-tone music box; a chain of little yawns spreading out tile by tile
mystery(tS19, tS20 - 0.05, 0.026)
for ring, cnt in ((0, 1), (1, 4), (1.5, 4)):
    for c in range(cnt): sfx.add(yawn_snd(300 + 40 * c - 30 * ring, 170 + 20 * c, 0.9, 10 + c + int(ring * 4)), tYC + ring * 0.42 + c * 0.05, 0.016 / (1 + 0.3 * ring), (c - 1.5) * 0.25)
for k in range(9): sfx.add(pop(), tYC + 0.3 + k * 0.12, 0.007, ((k % 3) - 1) * 0.3)
# 8. seeing, hearing, reading: the breakfast groove again
groove(tS20, tS24 - 0.05, 0.03, CH_MAJ, 'glock', drums=True, bpm=96)
sfx.add(yawn_snd(300, 170, 0.8, 11), tSee1 + 0.05, 0.02, -0.2); sfx.add(yawn_snd(400, 230, 0.8, 12), tSee2 + 0.05, 0.022, 0.2)
sfx.add(yawn_snd(420, 230, 0.8, 13), tH1 + 0.05, 0.026, -0.25)
for k in range(3): sfx.add(whoosh(0.25), tH1 + 0.25 + k * 0.18, 0.008, -0.2 + 0.15 * k)
sfx.add(yawn_snd(300, 170, 0.8, 14), tH2 + 0.05, 0.02, 0.1)
sfx.add(page_flip(2), tS22 + 0.1, 0.02)
sfx.add(ov(glock(midi(nm('E6')), 0.9), pop() * 0.5), tRd - 0.6, 0.018)
sfx.add(yawn_snd(400, 230, 1.2, 15), tYRd + 0.05, 0.026)
# 9. the people you love: a warm string swell, heart pops, a family of yawns
music.add(strings(['C4', 'E4', 'G4', 'C5'], tS25 - tS24 + 0.4, a=0.5, r=0.6, bright=2200), tS24, 0.05)
sfx.add(yawn_snd(190, 110, 1.0, 16), tF1 + 0.05, 0.026, 0.0)
sfx.add(yawn_snd(330, 190, 1.0, 17), tF2 + 0.05, 0.02, -0.25)
sfx.add(yawn_snd(410, 230, 1.0, 18), tF3 + 0.05, 0.02, 0.25)
for k in range(5): sfx.add(pop(), tF2 + 0.2 + k * 0.28, 0.008, 0.25 * (-1) ** k)
# 10. the dog: a playful pizz; Max yawns; Pepper yawns back (a little whine), a tail thump
pz_mel = ['C5', 'E5', 'G5', 'E5', 'F5', 'A5', 'G5', 'E5', 'D5', 'G5', 'C5', 'E5']
k = 0; t = tS25 + 0.05
while t < tS26 - 0.1:
    music.add(pz(midi(nm(pz_mel[k % len(pz_mel)])), 0.3, 0.6), t, 0.032, 0.2 if k % 2 else -0.2)
    if k % 2 == 0: music.add(pz(midi(nm(['C3', 'F3', 'G3', 'C3'][(k // 2) % 4])), 0.5, 0.4), t, 0.04, -0.1)
    t += 0.27; k += 1
sfx.add(yawn_snd(320, 180, 1.2, 19), tDM + 0.1, 0.024, -0.2)
sfx.add(dog_yawn(1.0), tDD + 0.1, 0.03, 0.2)
for k in range(3): sfx.add(thud(k + 1), tDD + 1.0 + k * 0.22, 0.01, 0.25)
# 11. "did you yawn?": a sly tick-tock; the point: a little zing
for k in range(int((tS27 - tS26) / 0.3)): sfx.add(tick(), tS26 + 0.05 + k * 0.3, 0.014, 0.3 if k % 2 else -0.3)
music.add(pad([midi(nm('F3')), midi(nm('A3')), midi(nm('C4')), midi(nm('E4'))], tS27 - tS26 + 0.3, cutoff=900, a=0.3, r=0.4), tS26, 0.03)
sfx.add(glock(midi(nm('A5')), 0.6), tPoint, 0.014, 0.25)
# 12. "Nope.": a proud brass stab; then the yawn: a tape-stop slide and a slide whistle down
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.35, 2600), tNope, 0.035)
for k, n_ in enumerate(['F4', 'A4', 'C5']): music.add(pz(midi(nm(n_)), 0.3, 0.6), tNope + 0.5 + k * 0.3, 0.03, 0.15)
sfx.add(tape_stop(0.7), tYF - 0.1, 0.018)
sfx.add(slide_whistle(1.0, 1000, 300), tYF + 0.15, 0.012)
# 13. "Told you.": the sting, everybody's yawns, the end card
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.5, 2800), tS28 + 0.12, 0.04)
music.add(cymbal(1.6, 2), tS28 + 0.12, 0.012)
for k, (f_, t_) in enumerate(((410, 0.1), (190, 0.45), (300, 1.6))): sfx.add(yawn_snd(f_, f_ * 0.57, 1.1, 20 + k), tS28 + t_, 0.018, (k - 1) * 0.3)
sfx.add(dog_yawn(0.9), tS28 + 0.85, 0.022)
for k, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), END + k * 0.12, 0.02, 0.2 * (-1) ** k)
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
