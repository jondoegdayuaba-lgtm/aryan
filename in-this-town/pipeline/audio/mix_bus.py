"""Score + sound design for "In This Town: The Saturday Bus".

Usage: venv/bin/python audio/mix_bus.py render/ep/bus/build
Writes <build>/mix.wav (48 kHz stereo).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/bus/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
R = np.random.default_rng(73)

music = Mix(D)
sfx = Mix(D)
amb = Mix(D)

TUNE = ['D5', 'F5', 'A5', 'G5', 'F5', 'E5', 'D5', 'A4']


def tune(t0, t1, step=0.4, gain=0.3, detune=0.0, pan=0.25):
    k = 0
    t = t0
    while t < t1:
        f = midi(nm(TUNE[k % 8])) * (1 + detune * np.sin(k * 1.7))
        music.add(music_box(f, 1.6, wobble=0.004 + abs(detune)), t, gain * 0.42, pan if k % 2 else -pan)
        t += step
        k += 1


def engine(d, rpm=1.0, seed=0):
    """Diesel idle: low pulsing rumble."""
    r = np.random.default_rng(seed)
    t = tvec(d)
    f = 31 * rpm
    x = sum(np.sin(2 * np.pi * f * h * t + r.random() * 6) / h for h in (1, 2, 3, 4))
    x = x * (0.6 + 0.4 * np.sin(2 * np.pi * f / 4 * t) ** 2)
    x = lp(x, 260) + lp(r.normal(0, 1, len(t)), 180) * 0.5
    return fade(x / (np.abs(x).max() + 1e-9), 0.3, 0.4)


def squeal(d=1.3):
    """Brakes squealing to a stop."""
    t = tvec(d)
    f = 3100 - 500 * t / d + 25 * np.sin(2 * np.pi * 9 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.minimum(1, t / 0.08) * np.clip(1.15 - t / d, 0, 1) ** 1.5
    x = (np.sin(ph) + 0.3 * np.sin(2 * ph)) * env * 0.5 + bp(R.normal(0, 1, len(t)), 2000, 6000) * env * 0.2
    return fade(x, 0.01, 0.15)


def hiss(d=0.9):
    """Air brakes / pneumatic door: pssshht."""
    n = secs(d)
    x = hp(R.normal(0, 1, n), 1800)
    env = np.minimum(1, np.arange(n) / secs(0.02)) * np.exp(-np.arange(n) / secs(d * 0.35))
    return fade(x * env, 0.002, 0.1)


def horn(d=0.65):
    t = tvec(d)
    x = sum(saw(f, d)[:len(t)] for f in (311, 392)) * 0.5
    x = lp(x, 1600) * np.minimum(1, t / 0.03) * np.clip((d - t) / 0.08, 0, 1)
    return fade(x, 0.005, 0.05)


def squeak(seed=0, d=0.18):
    """A fingertip dragged on wet glass."""
    r = np.random.default_rng(seed)
    t = tvec(d)
    f = r.uniform(1300, 2100) + r.uniform(-400, 400) * t / d
    ph = 2 * np.pi * np.cumsum(f + 60 * np.sin(2 * np.pi * 30 * t)) / SR
    env = np.sin(np.pi * t / d) ** 0.7
    return fade(np.sign(np.sin(ph)) * 0.15 * env + np.sin(ph) * 0.4 * env, 0.005, 0.02)


def murmur(d, seed=0):
    """Classroom chatter, far away."""
    r = np.random.default_rng(seed)
    n = secs(d)
    x = bp(r.normal(0, 1, n), 250, 1600)
    m = lp(np.abs(r.normal(0, 1, n)), 4) * 3
    return x * np.clip(m, 0, 1.5)


# ---------- the rule ----------
RULE_END = ls('l03')
amb.add(wind(D, 500), 0, 0.04)
amb.add(birds(RULE_END, seed=3) * 0.6, 0, 0.03)
music.add(pad([midi(nm('D3')), midi(nm('A3')), midi(nm('F4'))], RULE_END, 1000, 1.4, 1.2), 0, 0.12)
music.add(pluck(midi(nm('D2')), 2.2, 0.3), 0.1, 0.3)
tune(0.2, ls('l03') - 0.3, 0.42, 0.32)
sfx.add(engine(5.0, 1.0, 1), 0.0, 0.18)                                  # the bus rolls up
sfx.add(squeal(1.0) * 0.6, w('l01', 13) + 0.1, 0.1, 0.4)
sfx.add(hiss(0.8), w('l01', 13) + 1.0, 0.12, 0.4)
sfx.add(engine(2.4, 0.9, 2), w('l01', 13) + 0.8, 0.12, 0.3)
music.add(soft_kick(0.5, 70, 32), w('l02', 1), 0.35)                    # "don't"
st = ls('l02') + 0.05
k = 0
while st < le('l02'):
    sfx.add(step_sound(10 + k, soft=True), st, 0.22, -0.2 if k % 2 else 0.2)
    st += 0.42
    k += 1

# ---------- last Saturday ----------
music.add(reverse_swell(0.7), ls('l03') - 0.7, 0.22)
music.add(drone(36.7, ls('l06') - ls('l03'), 1.0, 0.8, beat=0.3), ls('l03'), 0.32)
music.add(pad([midi(nm('D3')), midi(nm('A3')), midi(nm('C4')), midi(nm('F4'))], w('l09', 2) - ls('l03'), 1300, 1.0, 0.8), ls('l03'), 0.2)
tune(ls('l04'), ls('l05') + 1.2, 0.55, 0.22, 0.01)
for j in range(4):
    sfx.add(tick(), ls('l03') + 0.2 + j * 0.5, 0.18, -0.3)              # bedroom clock
BRK = w('l03', 6)
sfx.add(squeal(1.4), BRK - 0.05, 0.34, 0.2)
sfx.add(hiss(1.0), BRK + 1.3, 0.3, 0.2)
IDLE0 = BRK + 0.6
idle = engine(ls('l16') + 1.8 - IDLE0, 0.95, 5)
amb.add(idle, IDLE0, 0.22)
music.add(sting(50)[:secs(1.3)] * 0.6, w('l04', 1), 0.35)               # "yellow"
music.add(soft_kick(0.6, 60, 30), w('l05', 3), 0.4)                       # "number"
music.add(sine(midi(nm('C#6')), 1.6, 0.4, 1.0) * 0.3, w('l05', 8), 0.08, 0.2)   # "fogged"
# the door
DOOR = w('l06', 2)
sfx.add(hiss(1.1), DOOR - 0.05, 0.3, 0.0)
sfx.add(ov(tick(), soft_kick(0.15, 300, 140) * 0.5), DOOR + 0.75, 0.45)
music.add(reverse_swell(0.6), w('l06', 4) - 0.6, 0.25)
music.add(sine(midi(nm('A5')), 1.8, 0.05, 1.4) * 0.35, w('l06', 4), 0.1)          # the driver smiles
# brother runs
st = ls('l07') + 0.45
k = 0
while st < w('l08', 3):
    sfx.add(step_sound(30 + k, soft=True), st, 0.34, 0.15 if k % 2 else -0.15)
    st += 0.21
    k += 1
music.add(riser(w('l08', 3) - ls('l07'), 160, 1400), ls('l07'), 0.13)
hb = ls('l07') + 0.3
while hb < w('l08', 3):
    music.add(soft_kick(0.3, 90, 40), hb, 0.26)
    music.add(soft_kick(0.3, 80, 38), hb + 0.2, 0.15)
    hb += 0.5
st = ls('l08') - 0.2
k = 0
while st < w('l08', 3):
    sfx.add(step_sound(50 + k), st, 0.3, -0.25)
    st += 0.27
    k += 1
CATCH = w('l08', 3)
sfx.add(ov(cloth(0.4, 4), whoosh(0.3) * 0.5), CATCH - 0.05, 0.5)
music.add(soft_kick(0.6, 60, 28), CATCH, 0.5)
# the driver stops smiling
STOP = w('l09', 2)
music.add(reverse_swell(0.7), STOP - 0.7, 0.3)
music.add(sting(44), STOP, 0.75)
music.add(drone(34.6, ls('l16') - STOP, 0.4, 0.6, beat=0.5), STOP, 0.4)
music.add(pad([midi(nm('D2')), midi(nm('D#2')), midi(nm('A2'))], ls('l16') - STOP, 600, 0.8, 0.6), STOP, 0.18)

# ---------- the kids ----------
music.add(soft_kick(0.8, 55, 26), w('l10', 3), 0.55)                      # "them"
KIDS = w('l11', 0)
for j in range(6):
    sfx.add(glass_knock(20 + j) * 0.6, KIDS + j * 0.11, 0.35, -0.5 + j * 0.2)   # hands slap the glass
    sfx.add(squeak(40 + j, 0.25), KIDS + 0.3 + j * 0.13, 0.12, -0.5 + j * 0.2)
music.add(shimmer(2.4, 1320), KIDS, 0.08)
for j, n in enumerate(['A4', 'G4', 'F4', 'E4']):
    music.add(music_box(midi(nm(n)) * (1 - 0.01 * j), 1.6, wobble=0.01), w('l12', 0) + j * 0.55, 0.2, 0.3 if j % 2 else -0.3)
music.add(reverse_swell(0.8), w('l13', 7) - 0.8, 0.28)
music.add(sine(midi(nm('F5')), 2.0, 0.1, 1.5) * 0.4, w('l13', 7), 0.1)            # "Lily"
# she writes in the fog
for j, t in enumerate([37.1, 37.25, 37.4, 37.55, 37.7, 37.85, 38.0, 38.12]):
    sfx.add(squeak(60 + j, 0.14), t, 0.32, 0.1)
RUN = w('l15', 0)
music.add(reverse_swell(0.6), RUN - 0.6, 0.35)
music.add(ov(sting(38), soft_kick(1.0, 55, 24) * 0.6), RUN, 1.0)

# ---------- honk, drive away ----------
HONK = w('l16', 2)
sfx.add(horn(0.7), HONK, 0.26, -0.1)
sfx.add(hiss(0.9), w('l16', 3), 0.35)
sfx.add(ov(tick(), soft_kick(0.15, 300, 140) * 0.5), w('l16', 4) - 0.05, 0.4)
ga = w('l16', 4)
rev = engine(2.8, 1.0, 9)
tt = tvec(2.8)
rev = engine(2.8, 1.4, 9) * np.clip(1.2 - tt / 2.8, 0, 1)
sfx.add(rev, ga, 0.35, -0.3)

# ---------- Monday ----------
M0 = ls('l17')
amb.add(murmur(ls('l19') - M0 + 0.2, 4), M0 - 0.1, 0.05)
amb.add(birds(ls('l19') - M0, seed=8) * 0.5, M0, 0.02)
k = 0
t = M0 + 0.1
MOR = ['D5', 'F5', 'A5', 'F5', 'G5', 'B5', 'A5', 'F5']
while t < ls('l18') + 0.2:
    music.add(pluck(midi(nm(MOR[k % 8])), 0.7, 0.45), t, 0.17, 0.25 if k % 2 else -0.25)
    if k % 4 == 0:
        music.add(pluck(midi(nm(['D3', 'G3'][(k // 4) % 2])), 1.2, 0.3), t, 0.28)
    t += 0.38
    k += 1
music.add(soft_kick(0.5, 60, 30), w('l17', 5), 0.4)                       # "gone"
music.add(pad([midi(nm('D3')), midi(nm('F3')), midi(nm('A#3'))], ls('l19') - ls('l18'), 900, 0.6, 0.6), ls('l18'), 0.14)
music.add(sine(midi(nm('E6')), 1.6, 0.3, 1.0) * 0.3, w('l18', 4), 0.08, 0.2)

# ---------- and today is Saturday ----------
S0 = ls('l19')
music.add(drone(36.7, D - S0, 0.5, 1.5, beat=0.3), S0, 0.38)
for j in range(4):
    sfx.add(tick(), S0 + 0.1 + j * 0.5, 0.2, -0.3)
FB = w('l20', 4)
sfx.add(squeal(1.6), FB - 0.3, 0.5, 0.3)
music.add(reverse_swell(0.9), FB - 0.9, 0.3)
music.add(sting(41), FB, 0.95)
music.add(soft_kick(1.0, 55, 24), FB, 0.8)
amb.add(engine(D - FB, 0.95, 11), FB + 0.4, 0.2)
sfx.add(hiss(1.0), le('l20') + 1.4, 0.4, 0.2)
for j, n in enumerate(['D5', 'F5', 'A5', 'G5', 'F5']):
    music.add(music_box(midi(nm(n)) * (1 - 0.014 * j), 2.0, wobble=0.014), le('l20') + 0.3 + j * 0.42, 0.3, 0.3 if j % 2 else -0.3)

# ---------- assemble ----------
v24, vsr = sf.read(f'{B}/narration.wav')
if v24.ndim > 1: v24 = v24.mean(1)
v48 = sps.resample_poly(v24, SR // vsr, 1) if vsr != SR else v24
n = secs(D) + SR // 2
voice = np.zeros(n); voice[:min(n, len(v48))] = v48[:n]
ctrl = np.abs(voice[::48])
k = 120
e = np.convolve(ctrl, np.ones(k) / k, mode='same')
e = np.clip(e / (np.percentile(e[e > 1e-4], 50) + 1e-9), 0, 1)
hold = np.array([e[max(0, i - 250):i + 1].max() for i in range(len(e))])
duck = 1 - 0.68 * hold
duck = np.repeat(duck, 48)[:n]

mus = reverb(music.buf[:n], wet=0.28, length=2.2, decay=2.6)[:n]
fx = reverb(sfx.buf[:n], wet=0.2, length=1.2, decay=4.0)[:n]
am = amb.buf[:n]
out = mus * duck[:, None] * 0.5 + fx * 0.8 + am * duck[:, None] * 0.6 + to_st(voice, 0) * 0.92
if os.environ.get('STEMS'):
    np.save(f'{B}/stem_bed.npy', (mus * duck[:, None] * 0.5 + am * duck[:, None] * 0.6).mean(1)[::4])
    np.save(f'{B}/stem_fx.npy', (fx * 0.8).mean(1)[::4]); np.save(f'{B}/stem_voice.npy', voice[::4] * 0.92)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
