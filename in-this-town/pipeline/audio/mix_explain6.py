"""Score + sound design for "Explained #6: Why does your foot fall asleep?".

Usage: venv/bin/python audio/mix_explain6.py render/ep/explain6/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own: a bouncy chiptune from the video game on the TV; a cheerful stab for "Coming!"; a
wobble, a slide whistle and a thud as his foot gives way; a "dun-dun-DUN" for "My foot's gone!"; a little music-box
lullaby as the foot falls asleep; the curious A-minor explainer groove for the nerves; a heavy squash; the low science
pulse for the blood vessels; a buzzer for "blocked"; a cold hush for numb; a pop, a riser and a crackling rush as every
nerve wakes up; a fizzy sparkle for the pins and needles; a cheeky pizzicato for Lily; a bright major groove for the
tips; a party fanfare for the wiggle break; and a slide whistle, a crash and the series sting for Dad.
Sounds: game blips and coins, the clock whizzing round, Dad calling, the controller dropping, the thud on the rug,
snores, the nightcap's pop, message blips running up the nerve, the giant bottom landing, a squish, the garden hose
spraying and the boot's squeak, the brain's "huh?", bubbles popping, electric crackle, a soda fizz, the poke's zap,
hopping, footsteps, the timer's ring, the crash.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain6/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- key moments (the same formulas as the shot list) ----
tLapse, tFoot, tDad, tM1 = w('n01', 7) - 0.05, ls('n02') - 0.1, ls('d1') - 0.1, ls('m1') - 0.1
tN03, tUp = ls('n03') - 0.1, ls('n03') - 0.05
tJel, tTip = tUp + 0.35, w('n03', 3) + 0.05
tLand = tTip + 0.55
tM2 = ls('m2') - 0.1
tN04, tCap = ls('n04') - 0.1, w('n04', 7) - 0.1
tX, tUpB = ls('n05') - 0.1, w('n05', 15) - 0.1
tN06, tSit, tSq = ls('n06') - 0.1, w('n06', 3), w('n06', 8)
tHose, tStep = w('n06', 10) - 0.1, w('n06', 11) + 0.05
tN07 = ls('n07') - 0.1
tN08, tBlock, tBrainQ, tQ = ls('n08') - 0.1, w('n08', 3), w('n08', 6) - 0.1, w('n08', 9)
tNumbS, tNumb = w('n08', 13) - 0.1, w('n08', 15) - 0.1
tStand, tLift, tRush, tShout = ls('n09') - 0.1, w('n09', 4), w('n09', 8) - 0.1, w('n09', 15) - 0.1
tPins, tSoda = ls('n10') - 0.1, w('n10', 5) - 0.1
tL1, tPoke, tM3 = ls('l1') - 0.1, w('l1', 2), ls('m3') - 0.1
tOK, tToes, tWalk, tWakeS, tWake = ls('n11') - 0.1, w('n11', 12) - 0.1, w('n11', 15) - 0.1, w('n11', 18) - 0.1, w('n11', 20)
tN12, tWig = ls('n12') - 0.1, w('n12', 8) - 0.15
tN13, tDadUp, tFall = ls('n13') - 0.1, w('n13', 2), w('n13', 4)
tDadLand = tFall + 0.6
END = le('n13') + 0.25
ROOM = [(0, tX), (tStand, tLift), (tSoda, tOK), (tToes, tWakeS + 1.4), (tN12, D)]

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


# ================= the score =================
# the game on the TV: a bouncy chiptune; on "two hours" it whizzes into fast-forward
chip(0.05, tLapse, gain=0.05)
chip(tLapse, tLapse + 0.9, gain=0.04, bpm=280)
music.add(riser(0.9, 300, 2600), tLapse, 0.012)
chip(tLapse + 0.9, tDad - 0.05, gain=0.045)
# Dad calls: the game ducks under; "Coming!": a cheerful stab
_chip2 = Mix(D)
chip(tDad, tN03, gain=0.03, mix=_chip2)
music.buf += np.stack([lp(_chip2.buf[:, c], 1500) for c in range(_chip2.buf.shape[1])], 1) if _chip2.buf.ndim == 2 else lp(_chip2.buf, 1500)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.22, 3000), tM1 + 0.32, 0.035)
# he stands; the foot goes to jelly; the slide whistle; the thud; "My foot's gone!": dun-dun-DUN
music.add(wobble(tTip - tJel + 0.1), tJel, 0.03)
music.add(slide_whistle(0.55, 1500, 260), tTip, 0.03, 0.1)
music.add(stab(['D3', 'F3', 'A3'], 0.28, 1800), tM2 + 0.05, 0.04)
music.add(stab(['C#3', 'E3', 'G3'], 0.28, 1800), tM2 + 0.42, 0.04)
music.add(stab(['D3', 'F3', 'A3', 'D4'], 0.9, 2000), tM2 + 0.8, 0.045)
music.add(soft_kick(0.9, 60, 30), tM2 + 0.8, 0.05)
# "It's just asleep.": a music-box lullaby
music.add(pad([midi(nm('F3')), midi(nm('A3')), midi(nm('C4'))], tX - tN04 + 0.4, cutoff=1200, a=0.6, r=0.5), tN04, 0.025)
for k, n_ in enumerate(['C6', 'A5', 'F5', 'A5', 'G5', 'E5', 'C5']): music.add(music_box(midi(nm(n_)), 1.6), tCap + k * 0.3, 0.032, 0.15)
# into the x-ray: the explainer groove; up to the brain: a glock run and a chime
music.add(riser(0.8, 250, 3200), tX - 0.6, 0.016)
groove(tX + 0.1, tN06 - 0.05, gain=0.05)
for k, n_ in enumerate(['A4', 'C5', 'E5', 'A5', 'C6', 'E6']): music.add(glock(midi(nm(n_)), 0.8), tUpB + 0.15 + k * 0.16, 0.022, 0.2)
music.add(glock(midi(nm('A6')), 1.4), w('n05', 21), 0.028)
# the squash: a hush as the bottom comes down, a heavy stab
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('C4'))], tHose - tN06 + 0.3, cutoff=900, a=0.3, r=0.3), tN06, 0.03)
music.add(stab(['A2', 'E3', 'A3'], 0.5, 1800), tSq + 0.02, 0.045)
# the garden hose: a bright little marimba
for k in range(int((tN07 - tHose) / 0.2)): music.add(marimba(midi(nm(['E5', 'G5', 'A5', 'C6'][k % 4])), 0.35), tHose + 0.05 + k * 0.2, 0.03, 0.2 if k % 2 else -0.2)
# the blood vessels: the science pulse; "blocked": a buzzer; the brain: "huh?"; numb: a cold hush
pulse(tN07 + 0.05, tBrainQ - 0.05, gain=0.05)
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('B3'))], tStand - tBrainQ + 0.2, cutoff=800, a=0.4, r=0.4), tBrainQ, 0.03)
music.add(shimmer(1.6, 2093), tNumb, 0.012)
# "Then you stand up.": a held breath; "The squeeze is gone": POP; every nerve wakes: a riser into a racing groove
music.add(riser(tLift - tStand + 0.1, 200, 1800), tStand, 0.012)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.3, 3200), tLift + 0.05, 0.04)
groove(tRush, tPins - 0.05, gain=0.05, chords=CH_MAJ, lead='glock', bpm=150)
music.add(riser(tShout - tRush, 300, 4000), tRush, 0.014)
music.add(stab(['A3', 'C#4', 'E4', 'A4'], 0.4, 3000), tShout + 0.05, 0.04)
# pins and needles: a sparkly glock over a light groove; fizzy soda
groove(tPins, tL1 - 0.05, gain=0.04, chords=CH_MAJ, lead='glock', drums=False, bpm=124)
# Lily: a cheeky pizzicato tiptoe; the poke: a stab; "Don't touch it!": a hopping pizzicato
for k in range(int((tPoke - tL1) / 0.18)): music.add(pz(midi(nm(['E4', 'G4', 'B4', 'G4'][k % 4])), 0.3, 0.6), tL1 + 0.05 + k * 0.18, 0.035, 0.2 if k % 2 else -0.2)
music.add(stab(['F4', 'A4', 'C5'], 0.18, 3000), tPoke + 0.02, 0.035)
for k in range(int((tOK - tM3) / 0.42)): music.add(pz(midi(nm(['C5', 'G4', 'E5', 'G4'][k % 4])), 0.3, 0.6), tM3 + 0.1 + k * 0.42, 0.035, 0.2 if k % 2 else -0.2)
# the tips: the bright groove; "wakes right up": a glock sparkle; the wiggle break: the timer, a party fanfare and claps
groove(tOK + 0.05, tWig - 0.05, gain=0.045, chords=CH_MAJ, lead='glock', bpm=124)
for k, n_ in enumerate(['C6', 'E6', 'G6', 'C7']): music.add(glock(midi(nm(n_)), 1.0), tWake + k * 0.08, 0.024, 0.2)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.25, 3200), tWig + 0.05, 0.04)
music.add(stab(['D4', 'F4', 'A4', 'D5'], 0.25, 3200), tWig + 0.3, 0.04)
music.add(stab(['E4', 'G4', 'C5', 'E5'], 0.6, 3200), tWig + 0.55, 0.045)
chip(tWig + 0.6, tN13 - 0.05, gain=0.05, bpm=150)
beat = 60 / 150
for k in range(int((tN13 - tWig - 0.6) / beat)):
    if k % 2 == 1: music.add(clap(k), tWig + 0.6 + k * beat, 0.03, 0.1)
# Dad: a hush; the wobble; the slide whistle; the crash; the sting
music.add(pad([midi(nm('C3')), midi(nm('G3')), midi(nm('C4'))], tFall - tN13 + 0.2, cutoff=1000, a=0.2, r=0.3), tN13, 0.025)
music.add(wobble(tFall - tDadUp), tDadUp + 0.3, 0.03)
music.add(slide_whistle(0.62, 1300, 200), tFall, 0.032, 0.1)
music.add(pad([midi(nm('C3')), midi(nm('E4')), midi(nm('G4')), midi(nm('C5'))], D - END + 0.5, cutoff=2400, a=0.3, r=1.0), END - 0.2, 0.028)
music.add(stab(['A4', 'C5', 'E5', 'A5'], 0.5, 3200), END + 0.1, 0.04)
music.add(glock(midi(nm('A5')), 1.6), END + 0.15, 0.025)
music.add(glock(midi(nm('E6')), 1.6), END + 0.4, 0.02)

# ================= sound design =================
# the room: a quiet indoor hum; the TV's game blips and coins while he plays
for a, b in ROOM: amb.add(fade(hum(b - a, 60) * 0.3 + lp(noise(b - a), 300) * 0.4, 0.2, 0.3), a, 0.004)
for k, tt in enumerate([0.9, 1.7, 2.6, 3.5, 4.2]): sfx.add(coin(), tt, 0.012, -0.3)
for k in range(10): sfx.add(blip(700 + 200 * (k % 3), 0.05), 0.3 + k * 0.33, 0.008, -0.3)
# the clock whizzes round, the window darkens
for k in range(14): sfx.add(tick() * 0.7, tLapse + k * 0.065, 0.012, 0.2)
sfx.add(whoosh(0.9), tLapse, 0.014)
# "Coming!": the controller clatters down
sfx.add(ov(knock(True, 2) * 0.6, knock(False, 4) * 0.4), tM1 + 0.15, 0.02, -0.1)
# he gets up (cloth), the thud on the rug
sfx.add(cloth(0.4, 3), tUp, 0.014)
sfx.add(thud(1), tLand - 0.05, 0.06)
sfx.add(boing(220, 0.45), tLand + 0.02, 0.025, 0.1)
# the nightcap pops on; snores
sfx.add(pop(), tCap, 0.03, 0.2)
sfx.add(snore(1.3), tCap + 0.4, 0.016, 0.2)
# the x-ray: a soft zoom; message blips running up the nerve
sfx.add(whoosh(0.7), tX - 0.3, 0.016)
for k in range(int((tN06 - tX) / 0.55)): sfx.add(blip(1600 + 300 * (k % 3), 0.07), tX + 0.4 + k * 0.55, 0.008, 0.2 * (-1) ** k)
for k in range(4): sfx.add(ov(glock(midi(nm('E6')), 0.5) * 0.5, blip(2400, 0.06)), w('n05', 19) + k * 0.25, 0.008, 0.2)
# the giant bottom: a whoosh down, a heavy squishy landing; "squash"
sfx.add(whoosh(0.4), tSit - 0.1, 0.02)
sfx.add(ov(thud(2), squish(0.4, 3) * 0.8), tSit + 0.33, 0.055)
sfx.add(squish(0.5, 5), tSq + 0.02, 0.03)
# the hose: the spray, the boot's squeak and stomp, then a dribble
sfx.add(spray(tStep + 0.35 - tHose, 1), tHose, 0.02, 0.2)
sfx.add(ov(squeak(0.2), thud(4) * 0.6), tStep + 0.18, 0.03, -0.1)
for k in range(3): sfx.add(drip(900 + 100 * k, k), tStep + 0.5 + k * 0.35, 0.012, 0.2)
# the vessel: a squish; cells piling up; "blocked": the buzzer; "huh?"; the "?" pops
sfx.add(squish(0.4, 7), w('n07', 2) + 0.05, 0.02)
sfx.add(buzzer(0.45), tBlock, 0.02)
sfx.add(huh(0.45), tBrainQ + 0.3, 0.02, 0.1)
sfx.add(pop(), tQ, 0.025, 0.2)
# numb: an icy shimmer and a snore
sfx.add(snore(1.2), tNumb + 0.3, 0.014, -0.2)
# he stands (cloth); POP; the rush: an electric crackle building; the bubbles pop round the brain
sfx.add(cloth(0.5, 6), tStand + 0.1, 0.016)
sfx.add(ov(pop(), boing(260, 0.4) * 0.8), tLift + 0.05, 0.04)
sfx.add(fade(crackle(tShout - tRush + 1.2, 5, 140) * np.linspace(0.3, 1, secs(tShout - tRush + 1.2)), 0.1, 0.3), tRush, 0.018)
for k in range(int((tShout - tRush) / 0.12)): sfx.add(blip(1400 + 500 * ((k * 7) % 5), 0.05), tRush + 0.1 + k * 0.12, 0.007, 0.5 * np.sin(k))
for k in range(7): sfx.add(ov(pop(), blip(900 + 180 * k, 0.07) * 0.6), tShout + 0.1 + k * 0.16, 0.026, 0.4 * ((k % 3) - 1))
# pins and needles: a tingly crackle; "fizzy soda": psst and fizz
sfx.add(crackle(tSoda - tPins + 0.3, 9, 200, 3000, 10000), tPins, 0.012)
sfx.add(pssst(0.5), tSoda + 0.1, 0.03, 0.1)
sfx.add(fizz_snd(tL1 - tSoda, 3), tSoda + 0.2, 0.018, 0.1)
# the poke: a zap; "Don't touch it!": hops on the boards, laughter
sfx.add(ov(zap(0.35, 2) * 0.8, pop() * 0.6), tPoke + 0.02, 0.03, 0.1)
for k in range(int((tOK - tM3) / 0.42)): sfx.add(hop(), tM3 + 0.3 + k * 0.42, 0.03, -0.1)
sfx.add(laugh(1.4, 3), tM3 + 0.4, 0.014, 0.25)
# "Wiggle your toes": cloth; "walk it off": footsteps; "wakes right up": a pop and a sparkle
sfx.add(rustle(0.6, 2), tToes + 0.1, 0.012)
for k in range(int((tWakeS - tWalk) / 0.28)): sfx.add(step_sound(k + 10), tWalk + 0.05 + k * 0.28, 0.02, (-1) ** k * 0.1)
sfx.add(ov(pop(), shimmer(0.8, 2349) * 0.6), tWake, 0.03, 0.15)
# the wiggle break: the timer rings; Lily laughs
sfx.add(ring(1.0), tWig - 0.25, 0.02, -0.3)
sfx.add(laugh(1.2, 8), tWig + 0.6, 0.012, 0.3)
# Dad: he gets up (cloth, a creak of knees), wobbles, and crashes down; Max laughs
sfx.add(ov(cloth(0.5, 9), creak(0.4, 3) * 0.3), tDadUp, 0.016)
sfx.add(crash(), tDadLand, 0.06)
sfx.add(laugh(1.4, 12), tDadLand + 0.3, 0.014, 0.25)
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
