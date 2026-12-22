"""Score + sound design for "In This Town: The Snowman".

Usage: venv/bin/python audio/mix_snow.py render/ep/snow/build
Writes <build>/mix.wav (48 kHz stereo).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/snow/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
R = np.random.default_rng(61)

music = Mix(D)
sfx = Mix(D)
amb = Mix(D)

# the snowman's tune: a little winter music box in A minor
TUNE = ['A5', 'C6', 'E6', 'D6', 'C6', 'B5', 'A5', 'E5']


def tune(t0, t1, step=0.4, gain=0.3, detune=0.0, pan=0.25):
    k = 0
    t = t0
    while t < t1:
        f = midi(nm(TUNE[k % 8])) * (1 + detune * np.sin(k * 1.7))
        music.add(music_box(f, 1.6, wobble=0.004 + abs(detune)), t, gain * 0.42, pan if k % 2 else -pan)
        t += step
        k += 1


def crunch(seed=0, soft=False):
    """A boot (or something heavier) pressing into snow."""
    r = np.random.default_rng(seed)
    d = 0.16 if soft else 0.22
    n = secs(d)
    x = r.normal(0, 1, n)
    grains = (r.random(n) < 0.05) * r.random(n) * 3
    x = x * (0.35 + grains)
    x = bp(x, 700, 4200)
    env = np.minimum(1, np.arange(n) / secs(0.015)) * np.exp(-np.arange(n) / secs(d * 0.45))
    body = lp(r.normal(0, 1, n), 300) * env * 0.8
    return fade((x * env + body) * (0.6 if soft else 1.0), 0.002, 0.03)


def puff():
    """Snow bursting apart."""
    n = secs(0.9)
    x = R.normal(0, 1, n)
    env = np.exp(-np.arange(n) / secs(0.22))
    return fade(ov(lp(x, 1800) * env, bp(R.normal(0, 1, n), 1500, 5000) * env * 0.35), 0.003, 0.2)


def tap(seed=0):
    """A twig tapping glass."""
    return ov(glass_knock(seed), tick() * 0.6)


def sleigh(d=1.2, seed=0):
    """Soft jingle shimmer."""
    r = np.random.default_rng(seed)
    out = np.zeros(secs(d))
    for j in range(int(d * 14)):
        t = r.uniform(0, d - 0.25)
        f = r.choice([2637, 3136, 3520, 3951])
        b = bell(f, 0.25) * r.uniform(0.2, 0.5)
        i = secs(t)
        out[i:i + len(b)] += b[:len(out) - i]
    return out


# ---------- the rule (day, snowing) ----------
DAY1_END = ls('l09')
amb.add(wind(DAY1_END, 700), 0, 0.05)
tune(0.2, ls('l03') - 0.2, 0.4, 0.34)
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('C4'))], ls('l03'), 1200, 1.2, 1.2), 0, 0.12)
music.add(pluck(midi(nm('A1')), 2.0, 0.3), 0.15, 0.32)
music.add(sleigh(1.4, 1), w('l01', 5) - 0.1, 0.12, 0.2)                     # "snowman"
# girl's steps on the sidewalk
st = w('l01', 12) + 0.05
k = 0
while st < ls('l02') - 0.1:
    sfx.add(crunch(10 + k, soft=True), st, 0.3, -0.2 if k % 2 else 0.2)
    st += 0.29
    k += 1
music.add(soft_kick(0.5, 70, 32), w('l02', 6), 0.35)                           # "knock it down"
# last winter
music.add(reverse_swell(0.7), ls('l03') - 0.7, 0.22)
music.add(drone(41.2, ls('l05') - ls('l03'), 1.0, 0.8, beat=0.25), ls('l03'), 0.3)
music.add(sting(57)[:secs(1.2)] * 0.6, w('l03', 7), 0.4)                    # "Nobody"
# coal eyes, carrot nose, little black stones
music.add(pluck(midi(nm('E5')), 0.8, 0.6), w('l04', 2), 0.25, -0.2)
music.add(pluck(midi(nm('C5')), 0.8, 0.6), w('l04', 5), 0.25, 0.2)
SM = w('l04', 9)
music.add(glide(midi(nm('A4')), midi(nm('D#5')), le('l04') - SM + 0.4) * 0.25, SM, 0.12, 0.1)
for j in range(7):
    sfx.add(tick(), w('l04', 12) + j * 0.09, 0.12, -0.3 + j * 0.1)           # stones clicking in

# ---------- the next mornings ----------
music.add(reverse_swell(0.6), w('l05', 5) - 0.6, 0.24)
music.add(sting(53)[:secs(1.4)] * 0.7, w('l05', 5), 0.45)                   # "closer"
music.add(drone(36.7, ls('l07') - ls('l06'), 0.4, 0.6, beat=0.4), ls('l06'), 0.34)
music.add(reverse_swell(0.8), w('l06', 6) - 0.8, 0.3)
music.add(sting(45), w('l06', 6), 0.7)                                       # "right under my window"
# Dad laughs it off: cheerful plucks
MOR = ['C5', 'E5', 'G5', 'E5', 'F5', 'A5', 'G5', 'E5']
k = 0
t = ls('l07')
while t < w('l08', 4):
    music.add(pluck(midi(nm(MOR[k % 8])), 0.7, 0.5), t, 0.2, 0.25 if k % 2 else -0.25)
    if k % 4 == 0:
        music.add(pluck(midi(nm(['C3', 'F3'][(k // 4) % 2])), 1.2, 0.3), t, 0.3)
    t += 0.36
    k += 1
sfx.add(glass_knock(3) * 0.5, ls('l07') + 0.3, 0.1, -0.3)                  # mug
# out the door
sfx.add(creak(1.0, 9), ls('l08') + 0.1, 0.35, 0.2)
st = ls('l08') + 0.45
k = 0
while st < w('l08', 5) - 0.1:
    sfx.add(crunch(30 + k), st, 0.4, 0.15 if k % 2 else -0.15)
    st += 0.33
    k += 1
KICK = w('l08', 5) + 0.1
sfx.add(whoosh(0.4), KICK - 0.3, 0.3)
sfx.add(ov(soft_kick(0.5, 90, 35), puff()), KICK, 0.9)
music.add(soft_kick(0.8, 55, 26), KICK, 0.6)
music.add(sting(40)[:secs(1.6)] * 0.6, KICK + 0.05, 0.4)
sfx.add(puff() * 0.5, KICK + 0.35, 0.4, -0.3)                                # the head lands

# ---------- that night ----------
N0 = ls('l09')
amb.add(wind(D - N0, 380), N0, 0.09)
music.add(pad([midi(nm('A1')), midi(nm('D#2')), midi(nm('A2'))], ls('l14') - N0, 600, 1.5, 1.0), N0, 0.16)
music.add(drone(27.5, ls('l14') - N0, 1.5, 0.8, beat=0.5), N0, 0.4)
# crunch... crunch... slowly circling the house (pans around)
st = w('l09', 4)
k = 0
while st < ls('l11') - 0.1:
    pan = np.sin(k * 0.45) * 0.7
    near = 0.9 if st < ls('l10') + 0.8 else 0.6
    sfx.add(lp(crunch(60 + k), 2600) * near, st, 0.55, pan)
    st += 0.62
    k += 1
hb = w('l09', 4)
while hb < ls('l14') - 0.3:
    music.add(soft_kick(0.3, 90, 40), hb, 0.28)
    music.add(soft_kick(0.3, 80, 38), hb + 0.22, 0.16)
    hb += 0.75 if hb < ls('l11') else 0.55
# tap on the window
music.add(riser(w('l11', 2) - ls('l11'), 150, 900), ls('l11'), 0.1)
sfx.add(tap(2), w('l11', 2), 0.55, 0.3)
for j in range(3):
    sfx.add(tap(5 + j), w('l12', j), 0.72, 0.3)
    music.add(soft_kick(0.4, 60, 30), w('l12', j), 0.4)
# under the blanket: breathing, then nothing
b0 = ls('l13') - 0.2
bd = ls('l14') - b0
tb = tvec(bd)
breath = bp(R.normal(0, 1, len(tb)), 300, 1800) * (0.5 + 0.5 * np.sin(tb * 3.4 - 1.2)) ** 2
sfx.add(breath * 0.25, b0, 0.5, -0.1)
music.add(sine(midi(nm('B6')), 1.4, 0.3, 0.8) * 0.3, w('l13', 2), 0.08, 0.2)

# ---------- in the morning ----------
M0 = ls('l14')
amb.add(wind(D - M0, 650), M0, 0.04)
music.add(sleigh(1.0, 4), M0, 0.1, 0.2)
tune(M0 + 0.1, ls('l15'), 0.48, 0.3, 0.008)
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('C4'))], ls('l16') - M0, 900, 1.0, 1.0), M0, 0.12)
GL = w('l15', 4)
music.add(reverse_swell(0.8), GL - 0.8, 0.32)
music.add(sting(44), GL, 0.85)                                               # "Dad's glasses"
music.add(drone(34.6, ls('l17') - GL, 0.3, 0.8, beat=0.6), GL, 0.36)
# Mom, too cheerful
k = 0
t = ls('l16')
while t < ls('l17') - 0.2:
    music.add(pluck(midi(nm(MOR[k % 8])) * (1 - 0.006 * k), 0.7, 0.45), t, 0.17, 0.25 if k % 2 else -0.25)
    t += 0.4
    k += 1
sfx.add(glass_knock(7) * 0.5, w('l16', 3), 0.1, -0.3)
# his car
music.add(soft_kick(0.6, 50, 26), w('l17', 2), 0.45)
music.add(pad([midi(nm('A1')), midi(nm('A#1')), midi(nm('E2'))], ls('l18') - ls('l17') + 0.5, 500, 0.5, 0.8), ls('l17'), 0.2)
amb.add(wind(2.5, 300), ls('l17'), 0.07)

# ---------- and this morning ----------
music.add(drone(27.5, D - ls('l18'), 0.4, 1.5, beat=0.3), ls('l18'), 0.4)
CL = w('l18', 6)
music.add(reverse_swell(1.0), CL - 1.0, 0.32)
music.add(sting(40), CL, 1.0)
music.add(soft_kick(1.0, 55, 24), CL, 0.85)
for j, n in enumerate(['A5', 'C6', 'E6', 'D6', 'C6']):
    music.add(music_box(midi(nm(n)) * (1 - 0.014 * j), 2.0, wobble=0.014), le('l18') + 0.05 + j * 0.42, 0.3, 0.3 if j % 2 else -0.3)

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
