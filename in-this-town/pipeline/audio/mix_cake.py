"""Score + sound design for "In This Town: The Extra Candle".

Usage: venv/bin/python audio/mix_cake.py render/ep/cake/build
Writes <build>/mix.wav (48 kHz stereo).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/cake/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
R = np.random.default_rng(88)

music = Mix(D)
sfx = Mix(D)
amb = Mix(D)

# an original little birthday waltz (3/4), and its minor shadow
WALTZ = ['D5', 'F#5', 'A5', 'F#5', 'G5', 'B5', 'A5', 'F#5', 'E5', 'G5', 'F#5', 'D5']
SHADOW = ['D5', 'F5', 'A5', 'F5', 'G5', 'A#5', 'A5', 'F5', 'E5', 'G5', 'F5', 'C#5']
BASS = [('D3', 'A3'), ('G2', 'D3'), ('A2', 'E3'), ('D3', 'A3')]


def waltz(t0, t1, step=0.36, gain=0.3, mel=WALTZ, detune=0.0, box=True, bass=True, pan=0.25):
    k = 0
    t = t0
    while t < t1:
        f = midi(nm(mel[k % 12])) * (1 + detune * np.sin(k * 1.9))
        if box:
            music.add(music_box(f, 1.4, wobble=0.004 + abs(detune)), t, gain * 0.45, pan if k % 2 else -pan)
        else:
            music.add(pluck(f, 0.5, 0.65), t, gain * 0.5, pan if k % 2 else -pan)
        if bass and k % 3 == 0:
            b = BASS[(k // 3) % 4]
            music.add(pluck(midi(nm(b[0])), 0.9, 0.3), t, gain * 0.55)
        elif bass:
            b = BASS[(k // 3) % 4]
            music.add(pluck(midi(nm(b[1])), 0.4, 0.3), t, gain * 0.25, 0.15)
        t += step
        k += 1


def crackle(d, seed=0, rate=9):
    """Candle flames: soft sparse ticks over a faint breathy hiss."""
    r = np.random.default_rng(seed)
    n = secs(d)
    x = lp(r.normal(0, 1, n), 900) * 0.05
    for _ in range(int(d * rate)):
        i = r.integers(0, max(1, n - 400))
        c = r.normal(0, 1, 300) * np.exp(-np.arange(300) / 40)
        x[i:i + 300] += bp(c, 1500, 6000) * r.uniform(0.2, 0.7)
    return x


def puff(d=0.5, seed=0):
    """A breath of air: pfff."""
    r = np.random.default_rng(seed)
    n = secs(d)
    x = bp(r.normal(0, 1, n), 300, 2600)
    env = np.minimum(1, np.arange(n) / secs(0.04)) * np.exp(-np.arange(n) / secs(d * 0.45))
    return fade(x * env, 0.005, 0.08)


def breath(d=1.7, seed=0):
    """One slow breath: in, then out."""
    r = np.random.default_rng(seed)
    n = secs(d)
    t = np.arange(n) / n
    x = bp(r.normal(0, 1, n), 250, 1700)
    env = np.where(t < 0.42, np.sin(np.pi * t / 0.42) * 0.6, np.sin(np.pi * (t - 0.42) / 0.58) * 1.0) ** 1.4
    return fade(x * env, 0.02, 0.1)


def laughs(d, seed=0):
    """Several people laughing in another room: pulsed, band-limited noise."""
    r = np.random.default_rng(seed)
    n = secs(d)
    x = np.zeros(n)
    for v in range(4):
        rate = r.uniform(5.0, 7.0)
        t = np.arange(n) / SR
        pulses = np.clip(np.sin(2 * np.pi * rate * t + r.uniform(0, 6)), 0, 1) ** 2
        bursts = np.clip(lp(np.abs(r.normal(0, 1, n)), 1.2) * 4 - 0.4, 0, 1)
        lo, hi = r.uniform(400, 700), r.uniform(1400, 2400)
        x += bp(r.normal(0, 1, n), lo, hi) * pulses * bursts
    return fade(x / (np.abs(x).max() + 1e-9), 0.1, 0.5)


def buzz(d=0.12):
    """Filament buzz as a bulb tries to come on."""
    t = tvec(d)
    x = np.sign(np.sin(2 * np.pi * 120 * t)) * 0.4 + np.sin(2 * np.pi * 240 * t) * 0.3
    return fade(lp(x, 2500), 0.005, 0.02)


def clunk():
    return ov(tick(), soft_kick(0.2, 180, 90) * 0.6)


def scrape(d=0.35, seed=0):
    """Chair legs dragged on a wooden floor."""
    r = np.random.default_rng(seed)
    t = tvec(d)
    f = 180 + 60 * np.sin(2 * np.pi * 23 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sign(np.sin(ph)) * 0.3 + bp(r.normal(0, 1, len(t)), 300, 1800) * 0.5
    env = np.sin(np.pi * t / d) ** 0.8
    return fade(lp(x, 2200) * env, 0.01, 0.05)


# ---------- the rule ----------
R0 = ls('l03')
amb.add(crackle(R0, 1), 0, 0.12)
music.add(pad([midi(nm('D3')), midi(nm('A3')), midi(nm('F4'))], R0, 1000, 1.2, 1.0), 0, 0.12)
music.add(pluck(midi(nm('D2')), 2.2, 0.3), 0.08, 0.3)
waltz(0.15, R0 - 0.4, 0.4, 0.3, SHADOW, 0.004, box=True, bass=False)
music.add(soft_kick(0.5, 70, 32), w('l01', 9), 0.35)                       # "extra"
music.add(sine(midi(nm('A5')), 1.6, 0.2, 1.2) * 0.3, w('l01', 9), 0.08, 0.2)
music.add(soft_kick(0.45, 66, 30), w('l01', 12), 0.3)                      # "don't"
sfx.add(crackle(1.4, 4, 16), ls('l02'), 0.2)                                # the black candle burns

# ---------- the party ----------
P0 = ls('l03')
amb.add(laughs(w('l03', 4) - P0 + 0.3, 2), P0, 0.035)                       # chatter, lights on
waltz(P0 + 0.05, w('l03', 4) - 0.1, 0.36, 0.26, WALTZ, 0.0, box=False, bass=True)
sfx.add(clunk(), w('l03', 4) - 0.25, 0.4)                                  # lights off
music.add(reverse_swell(0.6), w('l03', 4) - 0.6, 0.15)
amb.add(crackle(ls('l06') - w('l03', 4) + 3, 5), w('l03', 4), 0.12)
st = w('l03', 4) + 0.1
k = 0
while st < ls('l04') - 0.1:
    sfx.add(step_sound(10 + k, soft=True), st, 0.2, 0.2 if k % 2 else 0.1)
    st += 0.43
    k += 1
SING0 = w('l03', 4) + 0.2
SING1 = w('l06', 1) + 0.05                                                  # grandma stops singing
waltz(SING0, SING1, 0.36, 0.27, WALTZ, 0.0, box=True, bass=True)
music.add(pad([midi(nm('D4')), midi(nm('F#4')), midi(nm('A4'))], SING1 - SING0, 2200, 0.6, 0.05, voices=4), SING0, 0.06)
# counting the candles
CT = w('l04', 3) + 0.05
for j in range(10):
    sfx.add(pluck(midi(nm('A5')) * (1 + 0.06 * j), 0.25, 0.8), CT + j * 0.13, 0.14, -0.3 + j * 0.06)
music.add(reverse_swell(0.5), w('l05', 2) - 0.5, 0.22)
music.add(ov(sting(50)[:secs(1.6)] * 0.6, soft_kick(0.6, 60, 30)), w('l05', 2), 0.5)     # "eleven"
# grandma stops singing: the waltz dies
music.add(glide(midi(nm('D5')), midi(nm('D4')), 0.6) * 0.25, SING1, 0.12)
music.add(drone(36.7, ls('l08') - SING1, 0.4, 0.6, beat=0.3), SING1, 0.32)
music.add(pad([midi(nm('D3')), midi(nm('D#3')), midi(nm('A3'))], ls('l08') - SING1, 700, 0.6, 0.5), SING1, 0.14)
GRAB = w('l06', 4)
sfx.add(ov(cloth(0.35, 3), soft_kick(0.25, 120, 60) * 0.3), GRAB, 0.5)
music.add(soft_kick(0.6, 60, 28), GRAB, 0.4)
sfx.add(whoosh(0.5) * 0.4, w('l07', 4) - 0.1, 0.14, -0.3)                    # whispered

# ---------- Tyler blows them out ----------
music.add(riser(w('l09', 1) - ls('l08'), 180, 1600), ls('l08'), 0.1)
sfx.add(scrape(0.4, 2), w('l08', 4) - 0.15, 0.3, -0.2)                      # he climbs onto his chair
waltz(ls('l08') + 0.2, w('l09', 1) - 0.1, 0.3, 0.16, WALTZ, 0.012, box=True, bass=False)
BLOW = w('l09', 1)
sfx.add(puff(1.1, 7), BLOW, 0.55)
LAST = w('l09', 5)
for j in range(10):
    sfx.add(puff(0.18, 20 + j) * 0.5, BLOW + 0.12 + j * 0.075, 0.12, -0.4 + j * 0.08)
sfx.add(puff(0.35, 40), LAST, 0.35)
music.add(reverse_swell(0.7), LAST - 0.7, 0.3)
music.add(sting(41), LAST, 0.85)
music.add(soft_kick(1.0, 55, 24), LAST, 0.7)

# ---------- in the dark ----------
amb.add(laughs(w('l10', 2) - ls('l10') + 0.4, 6), ls('l10') - 0.1, 0.12, 0.1)  # everyone laughed
for t in [w('l10', 4), w('l10', 5) + 0.1, w('l10', 7)]:
    sfx.add(tick(), t, 0.5, 0.35)                                              # switch flicks
F0 = w('l10', 7) + 0.1
for a, g in [(0.12, 0.35), (0.32, 0.2), (0.55, 0.45)]:
    sfx.add(buzz(0.1), F0 + a, g, -0.1)
music.add(drone(34.6, D - ls('l11'), 1.0, 1.5, beat=0.4), ls('l11') - 0.4, 0.36)
music.add(pad([midi(nm('D2')), midi(nm('G#2')), midi(nm('D3'))], w('l12', 4) + 0.6 - ls('l11'), 500, 1.5, 0.5), ls('l11'), 0.16)
BR = w('l11', 4)
t = BR
k = 0
while t < w('l13', 2) - 0.6:
    sfx.add(breath(1.8, 50 + k), t, 0.3 + 0.05 * k, -0.45)
    t += 1.85
    k += 1
EYES = w('l12', 1)
music.add(reverse_swell(0.8), EYES - 0.8, 0.3)
music.add(shimmer(2.2, 1100), EYES, 0.1)
music.add(sting(38), EYES + 0.05, 0.7)

# ---------- lights ----------
LON = w('l13', 2)
sfx.add(clunk(), LON - 0.02, 0.6)
amb.add(hum(ls('l15') - LON, 60) * 0.5, LON, 0.03)
music.add(ov(sine(midi(nm('A6')), 1.4, 0.005, 1.2) * 0.4, sine(midi(nm('E6')), 1.4, 0.005, 1.2) * 0.3), LON, 0.12)
music.add(pad([midi(nm('D3')), midi(nm('F3')), midi(nm('A3'))], ls('l15') - LON, 900, 0.4, 0.6), LON, 0.12)
music.add(soft_kick(0.6, 58, 28), w('l13', 9), 0.45)                       # "empty"
music.add(music_box(midi(nm('C#6')), 1.8, wobble=0.012), w('l13', 9), 0.12, 0.3)
music.add(reverse_swell(0.6), w('l14', 2) - 0.6, 0.25)
music.add(ov(sting(46)[:secs(1.5)] * 0.5, soft_kick(0.5, 60, 30)), w('l14', 2), 0.45)   # "who"

# ---------- the extra chair ----------
X0 = ls('l15')
amb.add(birds(ls('l16') - X0 + 0.3, seed=6) * 0.6, X0, 0.03)
for j in range(5):
    sfx.add(tick(), X0 + 0.2 + j * 0.5, 0.14, 0.35)
waltz(X0 + 0.1, ls('l16') - 0.2, 0.42, 0.2, SHADOW, 0.01, box=True, bass=False)
music.add(soft_kick(0.5, 62, 30), w('l15', 3), 0.38)                       # "chair"

# ---------- twelve candles ----------
Y0 = ls('l16')
amb.add(crackle(D - Y0, 9), Y0, 0.14)
waltz(Y0 + 0.05, w('l16', 6) - 0.05, 0.33, 0.3, SHADOW, 0.018, box=True, bass=True)
TW = w('l16', 6)
for j in range(11):
    sfx.add(pluck(midi(nm('A5')) * (1 + 0.05 * j), 0.2, 0.8), TW + j * 0.028, 0.1, -0.3 + j * 0.06)
music.add(reverse_swell(0.6), w('l16', 7) - 0.6, 0.3)
END = w('l16', 7)
music.add(sting(38), END + 0.05, 0.55)
music.add(soft_kick(1.0, 52, 24), END + 0.05, 0.5)
music.add(drone(36.7, D - END, 0.3, 1.5, beat=0.6), END, 0.3)
for j, n in enumerate(['D5', 'F5', 'A5', 'F5', 'C#5']):
    music.add(music_box(midi(nm(n)) * (1 - 0.016 * j), 2.0, wobble=0.016), END + 0.5 + j * 0.42, 0.26, 0.3 if j % 2 else -0.3)
sfx.add(breath(1.9, 90), END + 0.6, 0.32, -0.2)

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
fx = reverb(sfx.buf[:n], wet=0.18, length=1.2, decay=4.0)[:n]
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
