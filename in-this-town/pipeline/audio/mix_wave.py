"""Score + sound design for "In This Town: Don't Wave Back".

Usage: venv/bin/python audio/mix_wave.py render/ep/wave/build
Writes <build>/mix.wav (48 kHz stereo).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/wave/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
R = np.random.default_rng(55)

music = Mix(D)
sfx = Mix(D)
amb = Mix(D)

# the lady's "hello" tune: a music box waltz in E minor
WAVE = ['E5', 'G5', 'B5', 'A5', 'G5', 'F#5', 'E5', 'B4']


def wave_tune(t0, t1, step=0.36, gain=0.3, detune=0.0, pan=0.2):
    k = 0
    t = t0
    while t < t1:
        f = midi(nm(WAVE[k % 8])) * (1 + detune * np.sin(k * 1.7))
        music.add(music_box(f, 1.6, wobble=0.004 + abs(detune)), t, gain * 0.42, pan if k % 2 else -pan)
        t += step
        k += 1


def lamp_click(seed=0):
    return ov(tick(), hp(np.random.default_rng(seed).normal(0, 1, secs(0.03)), 2500) * 0.3)


# ---------- opening ----------
NIGHT1_END = ls('l15')
amb.add(crickets(NIGHT1_END + 0.5, seed=4), 0, 0.03)
amb.add(wind(NIGHT1_END, 380), 0, 0.05)
wave_tune(0.25, ls('l02') - 0.2, 0.42, 0.34)
music.add(pad([midi(nm('E3')), midi(nm('B3')), midi(nm('G4'))], ls('l04'), 1100, 1.5, 1.5), 0, 0.12)
music.add(pluck(midi(nm('E2')), 2.0, 0.3), 0.25, 0.3)
# the clock strikes nine
OCLOCK = w('l01', 5)
for j in range(3):
    sfx.add(tick(), w('l01', 3) + j * 0.5 - 0.2, 0.25, -0.3)
music.add(ov(bell(midi(nm('E3')), 3.0) * 0.8, soft_kick(0.6, 70, 40) * 0.3), OCLOCK, 0.4, -0.2)
# rule
music.add(reverse_swell(0.7), w('l02', 4) - 0.7, 0.2)
music.add(sting(52)[:secs(1.2)] * 0.6, w('l02', 4), 0.4)                    # "Never"
music.add(drone(41.2, ls('l05') - ls('l03'), 1.0, 1.0, beat=0.25), ls('l03'), 0.32)
music.add(reverse_swell(0.6), w('l03', 9) - 0.6, 0.22)                        # "inviting" (she grins)
music.add(sine(midi(nm('A#5')), 1.6, 0.05, 1.2) * 0.4, w('l03', 9), 0.1, 0.3)
# curtains
sfx.add(sweep_noise(0.7, 900, 3000, 3, seed=2) * 0.6, w('l04', 5) - 0.1, 0.22, 0.3)
sfx.add(sweep_noise(0.6, 1200, 2600, 3, seed=3) * 0.5, w('l04', 7), 0.18, -0.3)
wave_tune(ls('l04') + 0.1, w('l04', 7) + 0.3, 0.42, 0.18, 0.0, 0.35)

# ---------- tonight ----------
music.add(pad([midi(nm('C3')), midi(nm('G3')), midi(nm('D#4'))], ls('l08') - ls('l05'), 900, 1.0, 0.4), ls('l05'), 0.13)
music.add(drone(55, ls('l08') - ls('l05'), 0.6, 0.3, beat=0.3), ls('l05'), 0.3)
# Max runs to the window and hops on the seat
st = ls('l05') + 0.05
k = 0
while st < w('l05', 5) - 0.05:
    sfx.add(step_sound(10 + k, soft=True), st, 0.3, -0.2 if k % 2 else 0.2)
    st += 0.2
    k += 1
sfx.add(ov(soft_kick(0.2, 120, 60), cloth(0.3, 6) * 0.5), w('l05', 5) + 0.15, 0.35)
wave_tune(ls('l06'), ls('l07') + 0.2, 0.36, 0.32)
# the girl runs to stop him
st = ls('l07') + 0.05
k = 0
while st < w('l07', 6):
    sfx.add(step_sound(30 + k), st, 0.3, 0.1)
    st += 0.3
    k += 1
music.add(riser(w('l07', 6) - ls('l07') + 0.6, 180, 1600), ls('l07'), 0.12)
wave_tune(w('l07', 6), ls('l08') - 0.05, 0.3, 0.3, 0.004)

# ---------- she stopped. she smiled. ----------
STOP = w('l08', 1)
music.add(soft_kick(0.5, 70, 30), STOP, 0.4)
SMILE = w('l08', 3)
music.add(reverse_swell(0.7), SMILE - 0.7, 0.3)
music.add(sting(46), SMILE, 0.75)
music.add(drone(36.7, ls('l12') - SMILE, 0.4, 1.0, beat=0.5), SMILE, 0.45)
music.add(pad([midi(nm('E2')), midi(nm('F2')), midi(nm('B2'))], ls('l12') - SMILE, 600, 1.0, 1.0), SMILE, 0.18)
sfx.add(lp(creak(0.9, 3), 2500), w('l09', 2), 0.16, 0.3)                    # she steps back

# ---------- the front door ----------
DOOR = w('l10', 6) - 0.2
sfx.add(creak(1.6, 12), DOOR, 0.5, 0.2)
sfx.add(lp(slam(), 900)[:secs(0.4)] * 0.4, DOOR - 0.05, 0.25, 0.2)          # latch
music.add(sting(41)[:secs(1.5)] * 0.7, w('l10', 6), 0.45)
# her footsteps across the street, slow
t = ls('l11')
step_ts = [k * np.pi / 2.4 for k in range(200)]
for k, ts in enumerate(step_ts):
    if ls('l11') <= ts < ls('l12') + 0.1:
        sfx.add(ov(step_sound(60 + k), hp(R.normal(0, 1, secs(0.08)), 1800) * 0.06), ts, 0.38, 0.15 if k % 2 else -0.15)
hb = ls('l11') + 0.1
while hb < ls('l13') - 0.2:
    music.add(soft_kick(0.3, 90, 40), hb, 0.3)
    music.add(soft_kick(0.3, 80, 38), hb + 0.22, 0.18)
    hb += 0.8 if hb < ls('l12') else 0.6
wave_tune(ls('l11') + 0.2, ls('l12'), 0.55, 0.2, 0.02)                        # out of tune now

# ---------- lock + hide ----------
LOCK = w('l12', 1) + 0.28
sfx.add(ov(tick(), soft_kick(0.1, 400, 200) * 0.6, knock(True, 5)[:secs(0.08)] * 0.4), LOCK, 0.6, -0.1)
st = w('l12', 5) - 0.2
k = 0
while st < ls('l13') - 0.5:
    sfx.add(step_sound(80 + k, soft=True), st, 0.28, -0.2 if k % 2 else 0.2)
    st += 0.18
    k += 1
sfx.add(cloth(0.5, 7), w('l12', 7), 0.35)

# ---------- knock knock knock ----------
K = [w('l13', 0), w('l13', 1), w('l13', 2)]
for j, tk in enumerate(K):
    sfx.add(knock(True, 20 + j), tk - 0.02, 0.95, 0.0)
    music.add(soft_kick(0.5, 60, 30), tk - 0.02, 0.5)
music.add(drone(30.9, ls('l15') - ls('l13') + 0.3, 0.3, 0.8, beat=0.7), ls('l13'), 0.4)
# then nothing: one thin high note
music.add(sine(midi(nm('B6')), 1.8, 0.3, 1.0) * 0.3, w('l14', 3), 0.08, 0.2)
music.add(soft_kick(0.6, 50, 26), w('l14', 3), 0.35)

# ---------- morning ----------
M0 = ls('l15') - 0.1
amb.add(birds(ls('l17') - M0, seed=6), M0, 0.05)
MOR = ['C5', 'E5', 'G5', 'E5', 'D5', 'F5', 'A5', 'G5']
k = 0
t = M0 + 0.1
while t < ls('l16') + 0.2:
    n = MOR[k % 8]
    music.add(pluck(midi(nm(n)), 0.7, 0.5), t, 0.2, 0.25 if k % 2 else -0.25)
    if k % 4 == 0:
        music.add(pluck(midi(nm(['C3', 'F3'][(k // 4) % 2])), 1.2, 0.3), t, 0.3)
    t += 0.38
    k += 1
sfx.add(glass_knock(3) * 0.5, w('l15', 3) + 0.2, 0.12, -0.3)               # mug on the counter
# empty house: just wind and one low note
amb.add(wind(ls('l17') - ls('l16') + 0.5, 600), ls('l16'), 0.08)
music.add(pluck(midi(nm('A2')), 2.5, 0.25), w('l16', 7), 0.35)                # "dark"
music.add(sine(midi(nm('E4')), 2.0, 0.4, 1.2) * 0.4, w('l16', 3), 0.08)

# ---------- I thought it was over ----------
amb.add(crickets(D - ls('l17') + 0.5, seed=8), ls('l17'), 0.03)
music.add(pad([midi(nm('C3')), midi(nm('G3')), midi(nm('E4'))], ls('l18') - ls('l17') + 0.4, 1000, 0.6, 0.6), ls('l17'), 0.13)
for j, n in enumerate(['G5', 'E5', 'C5']):
    music.add(music_box(midi(nm(n)), 1.6), ls('l17') + 0.15 + j * 0.42, 0.2)

# ---------- nine o'clock again ----------
O2 = w('l18', 4)
for j in range(3):
    sfx.add(tick(), ls('l18') + j * 0.5, 0.25, -0.3)
music.add(ov(bell(midi(nm('E3')), 3.0) * 0.8, soft_kick(0.6, 70, 40) * 0.3), O2, 0.45, -0.2)
LT = w('l18', 7) - 0.05
for dt in [0, 0.08, 0.16, 0.24, 0.3]:
    sfx.add(lamp_click(int(dt * 100)), LT + dt, 0.25, 0.3)
amb.add(hum(D - LT, 60) * 0.5, LT, 0.03)
music.add(drone(41.2, D - LT, 0.5, 2.0, beat=0.3), LT, 0.35)
music.add(pad([midi(nm('E2')), midi(nm('A#2')), midi(nm('D#3'))], D - LT, 700, 1.0, 2.0), LT, 0.16)
wave_tune(ls('l19'), ls('l20') - 0.1, 0.36, 0.3, 0.01)
# it was Max
MAX = w('l20', 2)
music.add(reverse_swell(0.8), MAX - 0.8, 0.3)
music.add(sting(45), MAX, 0.8)
# the spin
SPIN = w('l21', 1)
sfx.add(whoosh(0.5), SPIN, 0.45)
# breathing under the blanket
b0 = ls('l22') - 0.4
bd = ls('l23') - b0
tb = tvec(bd)
breath = bp(R.normal(0, 1, len(tb)), 300, 1800) * (0.5 + 0.5 * np.sin(tb * 3 - 1.2)) ** 2
sfx.add(breath * 0.25, b0, 0.5, 0.1)
hb = ls('l21') + 0.3
while hb < ls('l23') - 0.1:
    music.add(soft_kick(0.3, 90, 40), hb, 0.32)
    music.add(soft_kick(0.3, 80, 38), hb + 0.2, 0.2)
    hb += 0.55
# she was in it. waving.
IN = w('l23', 0)
music.add(sting(40), IN, 1.0)
music.add(soft_kick(1.0, 55, 24), IN, 0.9)
WV = w('l23', 4)
music.add(reverse_swell(0.6), WV - 0.6, 0.25)
for j, n in enumerate(['E5', 'G5', 'B5', 'A5', 'G5']):
    music.add(music_box(midi(nm(n)) * (1 - 0.012 * j), 2.0, wobble=0.012), WV + 0.1 + j * 0.42, 0.3, 0.3 if j % 2 else -0.3)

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
out = mus * duck[:, None] * 0.42 + fx * 0.8 + am * duck[:, None] * 0.6 + to_st(voice, 0) * 0.92
if os.environ.get('STEMS'):
    np.save(f'{B}/stem_bed.npy', (mus * duck[:, None] * 0.42 + am * duck[:, None] * 0.6).mean(1)[::4])
    np.save(f'{B}/stem_fx.npy', (fx * 0.8).mean(1)[::4]); np.save(f'{B}/stem_voice.npy', voice[::4] * 0.92)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
