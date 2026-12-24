"""Score + sound design for "Explained #7: Why do you get hiccups?".

Usage: venv/bin/python audio/mix_explain7.py render/ep/explain7/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own: a bouncy marimba groove while Lily chugs the lemonade (with a five-second tick); a
cheering stab for Max; a goofy tuba "uh-oh" for the hiccups, and the music itself hiccups (cuts out) at every hic; the
curious A-minor explainer groove for the x-ray (a chime for the diaphragm, a slide down for the plunger, an air rush);
fizz and a stretching balloon for the stomach; the science pulse and an electric buzz for the nerves; boings for the
twitches; a held breath and a SNAP for the vocal cords; a sneaky pizzicato tiptoe for Max, a big hit for BOO! and a
sad trombone when it doesn't work; a calm major groove for the tips, the clock whizzing, an ice-water slurp; a
whole-tone mystery music box for "nobody knows why" and a soft heartbeat for the ultrasound; a happy fanfare when they
stop; Dad's cocky oom-pah, a drumroll, the giant HIC! (boing, crash) and the series sting.
Lily's own "Hic!" is reused (from her line) for the two hics she has between lines.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain7/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- key moments (the same formulas as the shot list) ----
tS2, tM1, tL1, tN02, tL2 = w('n01', 9) - 0.15, ls('m1') - 0.1, ls('l1') - 0.1, ls('n02') - 0.1, ls('l2') + 0.1
tCrush = w('l1', 0) + 0.1
HIC_L = [w('l1', 2), ls('l2') - 0.17, w('l2', 3), 37.72, w('l3', 0)]
tX, tDia, tS8 = ls('n03') - 0.1, w('n03', 7), w('n03', 8) - 0.1
tN04, tPull, tPlunger, tAir = ls('n04') - 0.1, w('n04', 5) - 0.05, w('n04', 9), w('n04', 10)
tN05, tGulp, tBlow, tBalloon, tS11, tPush = ls('n05') - 0.1, w('n05', 1), w('n05', 5) - 0.05, w('n05', 11), w('n05', 12) - 0.1, w('n05', 14)
tN06, tBug, tS13, tTw, tJump, tYank = ls('n06') - 0.1, w('n06', 1), w('n06', 8) - 0.1, w('n06', 10), w('n06', 14), w('n06', 16)
tN07, tVocal, tSnap = ls('n07') - 0.1, w('n07', 5), w('n07', 7)
tN08, tSnap2 = ls('n08') - 0.1, w('n08', 4) - 0.02
tS16, tSneak = le('n08') - 0.02, ls('n09') - 0.4
tM2, tBoo, tS18, tHic3 = ls('m2') - 0.08, w('m2', 0), le('m2') + 0.08, w('l3', 0)
tN10, tProof = ls('n10') + 0.1, w('n10', 2)
tS20 = w('n10', 7) - 0.1
TW2 = [w('n10', 8), w('n10', 9) + 0.2, w('n10', 11) - 0.1]
tFew, tS22, tSip = w('n10', 15) - 0.1, w('n10', 19) - 0.1, w('n10', 20)
tN11 = ls('n11') - 0.1
QPOPS = [w('n11', 3), w('n11', 5) + 0.1, w('n11', 7), w('n11', 10)]
tUS = w('n11', 13) - 0.1
BH = [w('n11', 14), w('n11', 16) + 0.2, w('n11', 18) + 0.1]
tN12, tYay = ls('n12') - 0.1, w('n12', 2)
tN13, tDrink, tS27, tDH = ls('n13') - 0.1, w('n13', 8) - 0.2, w('n13', 9) + 0.05, w('d1', 0)
END = le('d1') + 0.25
ROOM = [(0, tX), (tS16, tS20), (tFew, tN11), (tN12, D)]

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

# ================= the score =================
# Lily chugs: a bouncy C-major groove; "in five seconds": the stopwatch ticks
groove(0.05, tM1, gain=0.05, chords=CH_MAJ, lead='marimba', bpm=116)
for k in range(10): music.add(tick(), w('n01', 9) - 0.1 + k * 0.12, 0.03, 0.2)
# "No way! You did it!": a cheering stab and a glock run
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.25, 3200), tM1 + 0.2, 0.045)
music.add(stab(['D4', 'F4', 'A4', 'D5'], 0.25, 3200), tM1 + 0.45, 0.04)
music.add(stab(['E4', 'G4', 'C5', 'E5'], 0.5, 3200), tM1 + 0.7, 0.045)
for k, n_ in enumerate(['C6', 'E6', 'G6', 'C7']): music.add(glock(midi(nm(n_)), 0.9), tM1 + 0.75 + k * 0.08, 0.02, 0.2)
# "Told you.": a smug little pizzicato; "Hic!": everything stops
for k in range(int((HIC_L[0] - tL1 - 0.1) / 0.2)): music.add(pz(midi(nm(['C5', 'E5', 'G5', 'E5'][k % 4])), 0.3, 0.6), tL1 + 0.15 + k * 0.2, 0.035, 0.2 if k % 2 else -0.2)
# "And now... she has the hiccups.": the goofy tuba uh-oh (wah, wah, wah, waaah)
for k, n_ in enumerate(['C3', 'B2', 'A#2', 'A2']): music.add(tuba(n_, 0.38 if k < 3 else 0.9), tN02 + 0.35 + k * 0.42, 0.05, -0.05)
# "Make it stop!": cross pizzicato stabs
for k in range(int((HIC_L[2] - tL2) / 0.24)): music.add(pz(midi(nm(['A4', 'A4', 'C5', 'A4', 'D5', 'A4'][k % 6])), 0.25, 0.7), tL2 + 0.05 + k * 0.24, 0.035, 0.2 if k % 2 else -0.2)
# into the x-ray: a riser; the explainer groove; "diaphragm": a chime
music.add(riser(0.9, 250, 3200), tX - 0.6, 0.016)
groove(tX + 0.15, tN06 - 0.05, gain=0.05)
music.add(glock(midi(nm('A6')), 1.6), tDia + 0.05, 0.03)
music.add(glock(midi(nm('E6')), 1.4), tDia + 0.3, 0.022)
# "pulls down like a plunger": a slide down; "air rushes in": a rising shimmer
music.add(slide_whistle(0.6, 900, 260), tPull, 0.026, 0.1)
music.add(shimmer(1.2, 1568), tAir, 0.014)
# "blows up your stomach like a balloon": a stretching rise; "balloon": a boing
music.add(boing(330, 0.5), tBalloon + 0.05, 0.03, 0.1)
# the nerves: the science pulse; the twitches: a stab each
pulse(tN06, tN07 - 0.05, gain=0.05)
for tt in (tTw, tJump): music.add(stab(['A2', 'E3', 'A3'], 0.3, 1800), tt + 0.01, 0.045)
# the vocal cords: a held breath (pad + rising tick), the SNAP: a hit; again for "the hic"
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('B3')), midi(nm('C4'))], tS16 - tN07 + 0.3, cutoff=900, a=0.4, r=0.4), tN07, 0.035)
for k in range(int((tSnap - tN07 - 0.2) / 0.25)): music.add(tick(), tN07 + 0.2 + k * 0.25, 0.012 + 0.012 * k / 10, 0.3 * (-1) ** k)
music.add(stab(['A3', 'C4', 'E4', 'A4'], 0.35, 3000), tSnap + 0.01, 0.045)
for k in range(int((tSnap2 - tN08 - 0.3) / 0.22)): music.add(tick(), tN08 + 0.3 + k * 0.22, 0.016, 0.3 * (-1) ** k)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.35, 3200), tSnap2 + 0.01, 0.05)
# Max's cure: the sneaky pizzicato tiptoe; BOO!: a big hit; "Hic.": nothing... the sad trombone
for k in range(int((tM2 - tSneak) / 0.21)): music.add(pz(midi(nm(['E3', 'G3', 'A3', 'G3', 'E3', 'D#3', 'E3', 'B2'][k % 8])), 0.25, 0.7), tSneak + 0.05 + k * 0.21, 0.04, 0.15 if k % 2 else -0.15)
music.add(stab(['D3', 'F3', 'G#3', 'B3', 'D4'], 0.5, 2600), tBoo, 0.055)
music.add(soft_kick(0.5, 70, 35), tBoo, 0.06)
sad_trombone(tN10 + 0.15, 0.045)
# the tips: the calm major groove; the clock whizzing (fast glock); "cold water": a tinkly glock
groove(tS20 + 0.05, tN11 - 0.05, gain=0.042, chords=CH_MAJ, lead='glock', drums=False, bpm=108)
for k, n_ in enumerate(['C6', 'D6', 'E6', 'G6', 'A6', 'C7']): music.add(glock(midi(nm(n_)), 0.6), tFew + 0.05 + k * 0.13, 0.016, 0.2 * (-1) ** k)
# "Scientists still aren't sure why": the whole-tone mystery music box; the ultrasound: it carries on, softer
mystery(tN11 + 0.05, tN12 - 0.05, gain=0.03)
# "stopped after six minutes": a happy fanfare
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.22, 3200), tYay - 0.05, 0.04)
music.add(stab(['F4', 'A4', 'C5', 'F5'], 0.22, 3200), tYay + 0.2, 0.04)
music.add(stab(['G4', 'B4', 'D5', 'G5'], 0.7, 3200), tYay + 0.45, 0.045)
for k, n_ in enumerate(['G5', 'C6', 'E6', 'G6']): music.add(glock(midi(nm(n_)), 1.0), tYay + 0.5 + k * 0.09, 0.02, 0.2)
# Dad: the cocky oom-pah; a drumroll while he chugs; the giant HIC: a boing, a crash, the hit; the sting
march(tN13 + 0.05, tDrink + 0.1, gain=0.048)
music.add(drumroll(tDH - tDrink - 0.05, 3), tDrink + 0.05, 0.03, 0.1)
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.6, 3000), tDH, 0.055)
music.add(pad([midi(nm('C3')), midi(nm('E4')), midi(nm('G4')), midi(nm('C5'))], D - END + 0.5, cutoff=2400, a=0.3, r=1.0), END - 0.2, 0.028)
music.add(stab(['A4', 'C5', 'E5', 'A5'], 0.5, 3200), END + 0.1, 0.04)
music.add(glock(midi(nm('A5')), 1.6), END + 0.15, 0.025)
music.add(glock(midi(nm('E6')), 1.6), END + 0.4, 0.02)

# ================= sound design =================
# the room: a quiet hum; the game on the TV, far off
for a, b in ROOM: amb.add(fade(hum(b - a, 60) * 0.3 + lp(noise(b - a), 300) * 0.4, 0.2, 0.3), a, 0.004)
for k in range(12): sfx.add(blip(700 + 200 * (k % 3), 0.05), 0.4 + k * 0.6, 0.005, -0.4)
# the can: psst open, glug glug glug, the crush
sfx.add(pssst(0.45), 0.05, 0.02, 0.15)
for k in range(int((tM1 - 0.25) / 0.27)): sfx.add(gulp(k), 0.25 + k * 0.27, 0.035, 0.05)
sfx.add(ov(laugh(0.6, 2) * 0.4, pop() * 0.5), tM1 + 0.3, 0.012, 0.25)
sfx.add(crunch(0.4, 1), tCrush, 0.04, 0.1)
# every hic of Lily's: a tiny bloop and a jump of her clothes
for tt in HIC_L: sfx.add(ov(hic_fx(), cloth(0.3, int(tt * 10)) * 0.5), tt + 0.02, 0.02, 0.05)
sfx.add(laugh(1.2, 4), tN02 + 0.9, 0.012, 0.3)
# the x-ray: a soft zoom; the diaphragm's whoomph; air; the plunger's suction
sfx.add(whoosh(0.7), tX - 0.3, 0.016)
sfx.add(ov(lp(noise(0.5), 400) * np.exp(-tvec(0.5) * 6), soft_kick(0.3, 80, 40)), tPull + 0.05, 0.03)
sfx.add(suction(), tPlunger + 0.1, 0.03, 0.1)
sfx.add(inhale(1.0, 400, 2200), tAir - 0.25, 0.03)
# the fizzy drink: a gulp, fizz all down the food pipe and in the stomach; the stretching balloon; the push: a squish
sfx.add(gulp(9), tGulp, 0.04)
sfx.add(pssst(0.5), tGulp + 0.15, 0.025, 0.1)
sfx.add(fizz_snd(tN06 - tGulp - 0.3, 3), tGulp + 0.3, 0.02, 0.1)
sfx.add(stretch(1.0), tBlow, 0.02, 0.1)
sfx.add(ov(squish(0.45, 5), soft_kick(0.3, 90, 45) * 0.6), tPush + 0.05, 0.035)
# the nerves: an electric buzz and crackle; the twitches: boing, thud, and the gulp of air
sfx.add(fade(zap(tTw - tBug + 0.2, 4) * np.linspace(0.4, 1, secs(tTw - tBug + 0.2)), 0.1, 0.15), tBug, 0.018)
sfx.add(crackle(tN07 - tBug, 6, 90, 2500, 9000), tBug, 0.01)
for tt in (tTw, tJump): sfx.add(ov(boing(150, 0.5), thud(int(tt)) * 0.6), tt, 0.04)
sfx.add(inhale(0.5, 700, 3600), tYank - 0.1, 0.04)
# the vocal cords: air whispering in; SNAP; again; then Lily's hic in the room
sfx.add(inhale(tSnap - tN07, 300, 1400) * 0.6, tN07 + 0.05, 0.014)
sfx.add(whip(), tSnap, 0.05)
sfx.add(inhale(tSnap2 - tN08, 300, 1400) * 0.6, tN08 + 0.05, 0.014)
sfx.add(ov(whip(), pop() * 0.6), tSnap2, 0.05)
# Max tiptoes; BOO! ; "hic." ; he deflates (a slow whistle down)
for k in range(int((tM2 - tSneak - 0.2) / 0.4)): sfx.add(step_sound(k + 3) * 0.5, tSneak + 0.25 + k * 0.4, 0.012, 0.2)
sfx.add(whoosh(0.3), tM2 + 0.02, 0.02)
sfx.add(slowdown(0.9), tN10 + 0.05, 0.014, 0.2)
# the x-ray twitches fading out: smaller and smaller boings
for (tt, a) in zip(TW2, (1.0, 0.6, 0.3)): sfx.add(boing(150, 0.4), tt, 0.03 * a)
# the clock whizzes on; slow sips: a clink of ice and a slurp
for k in range(14): sfx.add(tick() * 0.7, tFew + 0.05 + k * 0.065, 0.012, 0.2)
sfx.add(whoosh(0.8), tFew, 0.012)
sfx.add(clinky(0), tS22 + 0.3, 0.012, 0.2); sfx.add(clinky(1), tS22 + 0.42, 0.01, 0.2)
sfx.add(slurp(0.8, 2), tSip + 0.7, 0.02, 0.1)
sfx.add(clinky(2), tSip + 1.6, 0.01, 0.2)
# the question marks pop; the ultrasound: a soft heartbeat and tiny hic bloops
for tt in QPOPS: sfx.add(pop(), tt, 0.025, 0.3)
for k in range(int((tN12 - tUS) / 0.42)): sfx.add(heartbeat(), tUS + k * 0.42, 0.02)
for tt in BH: sfx.add(glide(900, 1500, 0.07) * np.exp(-tvec(0.07) * 30), tt + 0.02, 0.012, -0.1)
# "stopped": a happy sigh of cloth; the couch creaks
sfx.add(ov(cloth(0.5, 7), creak(0.4, 2) * 0.3), tYay, 0.016)
# Dad: the can opens; glug glug; the giant HIC: a whoosh up, the can spinning away, a crash, the kids laughing
sfx.add(pssst(0.45), tN13 + 0.2, 0.024, -0.1)
for k in range(int((tDH - tDrink - 0.1) / 0.24)): sfx.add(gulp(20 + k), tDrink + 0.1 + k * 0.24, 0.04, -0.05)
sfx.add(ov(boing(110, 0.7), soft_kick(0.5, 60, 30)), tDH, 0.06)
sfx.add(cymbal(1.8, 2), tDH + 0.02, 0.025)
sfx.add(whoosh(0.5), tDH + 0.05, 0.02, 0.2)
sfx.add(ov(knock(True, 6) * 0.5, crunch(0.25, 8) * 0.4), tDH + 0.9, 0.02, 0.3)
sfx.add(laugh(1.4, 12), tDH + 0.35, 0.016, 0.25)
sfx.add(laugh(1.2, 15, 380), tDH + 0.5, 0.012, -0.25)
sfx.add(whoosh(0.5), END - 0.2, 0.015)

# ================= assemble =================
v24, vsr = sf.read(f'{B}/narration.wav')
if v24.ndim > 1: v24 = v24.mean(1)
v48 = sps.resample_poly(v24, SR // vsr, 1) if vsr != SR else v24
n = secs(D) + SR // 2
vo = np.zeros(n); vo[:min(n, len(v48))] = v48[:n]
# Lily's two extra hics (between lines): her own "Hic!" from "Told you. Hic!", cut clean and pasted
h0, h1 = secs(HIC_L[0] - 0.04), secs(HIC_L[0] + 0.30)
hic = vo[h0:h1].copy(); hic = fade(hic, 0.005, 0.06)
for tt in (HIC_L[1], HIC_L[3]):
    i = secs(tt - 0.04); vo[i:i + len(hic)] += hic * 0.85
# the music hiccups too: it cuts out for a moment at every hic in the room
gate = np.ones(n)
for tt in HIC_L:
    a, b = secs(tt - 0.03), secs(tt + 0.28)
    gate[a:b] = np.minimum(gate[a:b], 0.15)
gate = np.convolve(gate, np.ones(secs(0.02)) / secs(0.02), mode='same')
music.buf[:n] *= gate[:len(music.buf[:n]), None]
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
