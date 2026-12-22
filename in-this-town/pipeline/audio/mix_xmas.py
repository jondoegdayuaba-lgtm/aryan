"""Score + sound design for "In This Town: The Second Plate".

Usage: venv/bin/python audio/mix_xmas.py render/ep/xmas/build
Writes <build>/mix.wav (48 kHz stereo).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/xmas/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D)
sfx = Mix(D)
amb = Mix(D)

# an original little carol, and its minor shadow
CAROL = ['G5', 'B5', 'D6', 'B5', 'C6', 'A5', 'F#5', 'A5', 'G5', 'D5', 'E5', 'F#5', 'G5', 'B5', 'A5', 'G5']
SHADOW = ['G5', 'A#5', 'D6', 'A#5', 'C6', 'A5', 'F5', 'A5', 'G5', 'D5', 'D#5', 'F5', 'G5', 'A#5', 'A5', 'F#5']
BASS = ['G2', 'E2', 'C2', 'D2']


def carol(t0, t1, step=0.38, gain=0.3, mel=CAROL, detune=0.0, bass=True, box=True, pan=0.25, start=0):
    k, t = start, t0
    while t < t1:
        f = midi(nm(mel[k % 16])) * (1 + detune * np.sin(k * 1.9))
        if box:
            music.add(music_box(f, 1.5, wobble=0.004 + abs(detune)), t, gain * 0.45, pan if k % 2 else -pan)
        else:
            music.add(bell(f, 1.2) * 0.6, t, gain * 0.4, pan if k % 2 else -pan)
        if bass and k % 4 == 0:
            music.add(pluck(midi(nm(BASS[(k // 4) % 4])), 1.2, 0.3), t, gain * 0.5)
        t += step
        k += 1


def jingle(d, seed=0, rate=7.5, density=1.0):
    """Sleigh bells: bursts of tiny high bells, shaken in a rhythm."""
    r = np.random.default_rng(seed)
    n = secs(d)
    x = np.zeros(n + secs(0.4))
    t = 0.0
    while t < d:
        for _ in range(int(r.integers(3, 7) * density)):
            f = r.uniform(2600, 5200)
            b = bell(f, 0.22, partials=((1, 1.0, 14), (2.3, 0.4, 20), (3.9, 0.2, 26)))
            i = secs(t + r.uniform(0, 0.035))
            x[i:i + len(b)] += b * r.uniform(0.3, 1.0)
        t += 1 / rate * r.uniform(0.85, 1.15)
    x += hp(r.normal(0, 1, len(x)), 6000) * 0.02
    return fade(x / (np.abs(x).max() + 1e-9), 0.01, 0.15)


def crackle(d, seed=0, rate=10):
    r = np.random.default_rng(seed)
    n = secs(d)
    x = lp(r.normal(0, 1, n), 700) * 0.06
    for _ in range(int(d * rate)):
        i = r.integers(0, max(1, n - 400))
        c = r.normal(0, 1, 300) * np.exp(-np.arange(300) / 40)
        x[i:i + 300] += bp(c, 1200, 5500) * r.uniform(0.2, 0.8)
    return x


def laughs(d, seed=0):
    r = np.random.default_rng(seed)
    n = secs(d)
    t = np.arange(n) / SR
    x = np.zeros(n)
    rate = 5.2
    pulses = np.clip(np.sin(2 * np.pi * rate * t), 0, 1) ** 2
    x += bp(r.normal(0, 1, n), 300, 1400) * pulses
    x += np.sin(2 * np.pi * (130 + 18 * np.sin(2 * np.pi * rate * t)) * t) * pulses * 0.4
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.3)


def breath(d=1.8, seed=0):
    r = np.random.default_rng(seed)
    n = secs(d)
    t = np.arange(n) / n
    x = bp(r.normal(0, 1, n), 180, 1200)
    env = np.where(t < 0.45, np.sin(np.pi * t / 0.45) * 0.6, np.sin(np.pi * (t - 0.45) / 0.55) * 1.0) ** 1.4
    return fade(x * env, 0.02, 0.1)


def shush(d=1.0, seed=0):
    r = np.random.default_rng(seed)
    n = secs(d)
    t = np.arange(n) / n
    x = bp(r.normal(0, 1, n), 1800, 7000)
    env = np.minimum(1, t / 0.15) * np.exp(-np.maximum(0, t - 0.5) * 5)
    return fade(x * env, 0.02, 0.15)


def scratch(d=0.3, seed=0):
    """Claws dragged over paper and card from the inside."""
    r = np.random.default_rng(seed)
    n = secs(d)
    t = np.arange(n) / SR
    x = bp(r.normal(0, 1, n), 1200, 6000)
    am = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * r.uniform(28, 40) * t))
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7
    return fade(x * am * env + lp(r.normal(0, 1, n), 500) * 0.3 * env, 0.005, 0.03)


def clink(f=2100):
    return bell(f, 0.4, partials=((1, 1.0, 8), (2.7, 0.5, 12), (5.1, 0.25, 18)))


def thud(f0=90, f1=34, d=0.8):
    return ov(soft_kick(d, f0, f1), lp(noise(0.25), 400) * 0.5)


def crunch(d=0.45, seed=0):
    """Snow packing underfoot."""
    r = np.random.default_rng(seed)
    n = secs(d)
    x = np.zeros(n)
    for _ in range(40):
        i = r.integers(0, n - 300)
        g = bp(r.normal(0, 1, 240), 800, 4000) * np.exp(-np.arange(240) / 50)
        x[i:i + 240] += g * r.uniform(0.2, 1)
    x *= np.exp(-np.arange(n) / secs(d * 0.5))
    return fade(x / (np.abs(x).max() + 1e-9), 0.003, 0.05)


# ---------- the rule ----------
amb.add(wind(w('l01', 9) + 0.3, 420), 0, 0.05)
music.add(pad([midi(nm('G3')), midi(nm('B3')), midi(nm('D4'))], ls('l02') + 0.6, 1300, 1.0, 0.8), 0, 0.1)
music.add(pluck(midi(nm('G2')), 2.0, 0.3), 0.08, 0.28)
carol(0.15, w('l02', 3) - 0.15, 0.36, 0.28, CAROL, 0.0, bass=True)
sfx.add(jingle(1.4, 1, density=0.6), 0.2, 0.05, 0.3)
W0 = w('l01', 9)
amb.add(crackle(w('l02', 8) - W0, 2), W0, 0.12)                               # the fire indoors
sfx.add(jingle(0.6, 2, rate=9, density=0.5), w('l02', 2), 0.07, -0.2)          # "Santa"
music.add(soft_kick(0.5, 64, 30), w('l02', 4), 0.32)                           # "and one..."
music.add(drone(36.7, ls('l03') - w('l02', 4) + 0.6, 0.3, 0.6, beat=0.5), w('l02', 4), 0.3)
carol(w('l02', 4) + 0.05, ls('l03') - 0.1, 0.42, 0.22, SHADOW, 0.02, bass=False, start=0)
music.add(ov(sting(43)[:secs(1.4)] * 0.45, soft_kick(0.5, 60, 30)), w('l02', 7), 0.4)      # "thing"
# far away across the moon: bells
sfx.add(jingle(ls('l03') - w('l02', 8), 3, rate=8, density=0.6), w('l02', 8), 0.05, 0.4)
music.add(reverse_swell(0.7), w('l02', 9) - 0.7, 0.18)

# ---------- Dad ----------
D0 = ls('l03')
amb.add(crackle(ls('l05') - D0, 5), D0, 0.12)
carol(D0 + 0.05, ls('l04') - 0.1, 0.36, 0.2, CAROL, 0.0, bass=True, start=8)
sfx.add(clink(2300), D0 + 0.15, 0.12, 0.2)                                    # he picks up the plate
amb.add(laughs(1.0, 3), w('l03', 5) - 0.05, 0.1, 0.25)                        # Dad laughing
music.add(pad([midi(nm('E3')), midi(nm('G3')), midi(nm('B3'))], ls('l05') - ls('l04'), 900, 0.5, 0.6), ls('l04'), 0.1)
music.add(music_box(midi(nm('B5')), 1.6), w('l04', 4), 0.12, 0.2)            # "one"
OFF = le('l04') - 0.05
sfx.add(tick(), OFF, 0.45, 0.3)                                              # the lamp goes off
music.add(glide(midi(nm('G4')), midi(nm('D4')), 0.6) * 0.2, OFF, 0.06)

# ---------- midnight ----------
M0 = ls('l05')
for j, t in enumerate(np.arange(M0, w('l05', 4), 1.0)):
    sfx.add(tick() * 0.6, t + 0.05, 0.18, -0.3)                                # the bedroom clock
music.add(drone(41.2, ls('l06') - M0, 0.4, 0.5, beat=0.3), M0, 0.3)
music.add(soft_kick(0.5, 62, 30), w('l05', 1), 0.3)                           # "midnight"
B0, B1 = w('l05', 4), w('l06', 3) + 0.25
sfx.add(jingle(B1 - B0, 7, rate=7.5), B0, 0.26, 0.1)                          # bells on the roof
sfx.add(whoosh(1.0), B0 + 0.2, 0.12, -0.3)
for j, t in enumerate(np.arange(w('l05', 6), ls('l06'), 0.21)):
    sfx.add(ov(soft_kick(0.18, 120, 60) * 0.5, crunch(0.18, 20 + j) * 0.4), t, 0.14, 0.2)   # hooves on the roof
amb.add(wind(D - B0, 380) * 0.5, B0, 0.04)
# then they stop: cut dead, a breath of silence
music.add(reverse_swell(0.4), B1 - 0.4, 0.06)

# ---------- something else landed ----------
music.add(riser(w('l07', 3) - ls('l07') + 0.05, 120, 900), ls('l07'), 0.08)
LAND = w('l07', 3)
sfx.add(thud(70, 28, 1.2), LAND, 0.9)
sfx.add(crunch(0.7, 3), LAND, 0.5, 0.1)
sfx.add(whoosh(0.5), LAND - 0.35, 0.25, -0.2)
music.add(sting(38), LAND + 0.03, 0.55)
music.add(drone(30.9, ls('l09') - LAND + 1.0, 0.2, 1.0, beat=0.7), LAND, 0.42)
HV = w('l08', 0) + 0.08
sfx.add(thud(80, 30, 0.9), HV, 0.75)                                         # "heavy"
sfx.add(crunch(0.5, 8), HV, 0.4, 0.15)
SL = w('l08', 1)
sfx.add(creak(1.6, 12) * 0.9, SL + 0.1, 0.22, 0.2)                            # "slow": into the chimney
sfx.add(lp(noise(1.2), 900) * fade(np.ones(secs(1.2)), 0.3, 0.6) * 0.5, SL + 0.3, 0.14)   # brick and soot
for j in range(5):
    sfx.add(tick() * 0.4, SL + 0.4 + j * 0.23, 0.12, 0.1 * j)

# ---------- the stairs ----------
S0 = ls('l09')
amb.add(hum(D - S0, 50) * 0.4, S0, 0.015)
for j, t in enumerate(np.arange(S0 + 0.05, S0 + 1.3, 0.42)):
    sfx.add(step_sound(40 + j, soft=True), t, 0.12, 0.2)
sfx.add(creak(0.7, 21) * 0.7, w('l09', 4), 0.16, 0.3)                        # a floorboard
music.add(pad([midi(nm('D2')), midi(nm('G#2')), midi(nm('D3'))], ls('l12') - S0, 520, 1.0, 0.6), S0, 0.26)

# ---------- by the tree ----------
C0 = ls('l10')
music.add(soft_kick(0.6, 58, 26), w('l10', 2), 0.38)                         # "crouched"
music.add(shimmer(2.0, 1240), w('l10', 5), 0.05)
t, k = C0 + 0.4, 0
while t < ls('l12') - 0.3:
    sfx.add(breath(1.9, 60 + k), t, 0.16 + 0.02 * k, -0.35)
    t += 2.0
    k += 1
carol(w('l10', 6), ls('l12') - 0.2, 0.55, 0.15, SHADOW, 0.03, bass=False, start=0)
TAP = w('l11', 7)
for j, t in enumerate(np.arange(TAP, ls('l12') - 0.1, 0.32)):
    sfx.add(ov(tick() * 0.8, clink(1500) * 0.15), t, 0.2, 0.15)               # fingertips on the wood
music.add(soft_kick(0.5, 60, 28), w('l11', 6), 0.3)                           # "plate"

# ---------- it turned and looked up ----------
T0 = ls('l12')
sfx.add(creak(0.9, 33) * 0.8, w('l12', 2), 0.2, -0.1)                        # its neck turning
music.add(drone(34.6, ls('l14') - T0, 0.3, 0.6, beat=0.9), T0, 0.32)
music.add(reverse_swell(1.0), w('l12', 8) - 1.0, 0.3)
music.add(sting(40), w('l12', 8) + 0.02, 0.6)                                 # "me"
music.add(soft_kick(0.9, 52, 24), w('l12', 8) + 0.02, 0.6)
music.add(shimmer(2.4, 1580), w('l13', 1), 0.07)                              # "smiled"
sfx.add(shush(1.3, 4), w('l13', 5) + 0.05, 0.14, -0.1)                        # sshh
sfx.add(shush(1.0, 5), w('l13', 8) + 0.45, 0.09, 0.15)
HB = le('l13') - 0.1
for j in range(3):
    sfx.add(soft_kick(0.25, 70, 40), HB + j * 0.55, 0.32)
    sfx.add(soft_kick(0.2, 66, 38), HB + j * 0.55 + 0.17, 0.22)

# ---------- morning ----------
Q0 = ls('l14')
amb.add(birds(ls('l16') - Q0, seed=8) * 0.5, Q0, 0.025)
music.add(pad([midi(nm('G3')), midi(nm('B3')), midi(nm('D4')), midi(nm('F#4'))], ls('l16') - Q0, 1500, 1.0, 1.0, voices=4), Q0, 0.1)
carol(Q0 + 0.1, w('l14', 6) - 0.1, 0.44, 0.22, CAROL, 0.0, bass=True, start=0)
music.add(ov(soft_kick(0.6, 58, 28), sine(midi(nm('D3')), 1.4, 0.01, 1.0) * 0.4), w('l14', 6), 0.38)   # "extra"
carol(w('l14', 7), ls('l15') - 0.1, 0.5, 0.18, SHADOW, 0.015, bass=False, start=4)
music.add(reverse_swell(0.6), w('l15', 3) - 0.6, 0.24)
music.add(ov(sting(43)[:secs(1.5)] * 0.5, soft_kick(0.5, 58, 28)), w('l15', 3), 0.48)   # "name"
music.add(drone(36.7, D - ls('l16') + 0.2, 0.5, 1.5, beat=0.5), ls('l16') - 0.2, 0.28)
music.add(music_box(midi(nm('G5')), 2.0, wobble=0.01), w('l16', 0), 0.14, 0.25)
music.add(music_box(midi(nm('A#5')), 2.0, wobble=0.014), w('l16', 2), 0.12, -0.25)

# ---------- at night, it scratches ----------
N0 = ls('l17')
music.add(pad([midi(nm('C#2')), midi(nm('G2')), midi(nm('C#3'))], D - N0, 450, 0.8, 1.2), N0, 0.18)
SC = w('l17', 4) + 0.05
t, k = SC, 0
while t < D - 0.8:
    sfx.add(scratch(0.22 + 0.08 * (k % 3), 70 + k), t, 0.22 + 0.025 * min(k, 6), 0.05 * ((k % 3) - 1))
    t += 0.26 + 0.12 * ((k * 7) % 3)
    k += 1
sfx.add(soft_kick(0.4, 80, 40), SC + 0.9, 0.35)                               # something shifts inside
sfx.add(soft_kick(0.4, 76, 38), SC + 2.0, 0.3)
for j, n in enumerate(['G5', 'D6', 'A#5', 'F#5']):
    music.add(music_box(midi(nm(n)) * (1 - 0.02 * j), 2.0, wobble=0.02), le('l17') + 0.3 + j * 0.55, 0.16, 0.3 if j % 2 else -0.3)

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
fx = reverb(sfx.buf[:n], wet=0.2, length=1.4, decay=3.4)[:n]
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
