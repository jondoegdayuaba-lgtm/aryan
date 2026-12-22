"""Score + sound design for "In This Town: The 3 AM Call".

Usage: venv/bin/python audio/mix_phone.py render/ep/phone/build
Writes <build>/mix.wav (48 kHz stereo). Phone rings are gated with the same function the
picture uses to shake the phones (sin(9T) > 0.1), so they ring exactly when they shake.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/phone/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
R = np.random.default_rng(33)


def gate(t0, t1):
    t = t0 + tvec(t1 - t0)
    g = (np.sin(9 * t) > 0.1).astype(float)
    k = secs(0.006)
    return np.convolve(g, np.ones(k) / k, mode='same'), t


def cell_ring(t0, t1):
    g, t = gate(t0, t1)
    x = np.zeros_like(t)
    # little marimba chirps inside each "on" burst
    notes = [nm('E6'), nm('B5'), nm('G#6'), nm('E6')]
    on = np.flatnonzero(np.diff(np.r_[0, (g > 0.5).astype(int)]) == 1)
    for j, i in enumerate(on):
        for q in range(2):
            f = midi(notes[(2 * j + q) % 4])
            b = ov(sine(f, 0.2, 0.002, 0.12) * np.exp(-tvec(0.2) * 14), sine(f * 4, 0.08, 0.001, 0.05) * 0.2)
            s = i + secs(q * 0.13)
            x[s:s + len(b)] += b[:max(0, len(x) - s)]
    vib = lp(saw(150, t1 - t0), 600) * g * 0.35 * (1 + 0.3 * np.sin(2 * np.pi * 31 * t))
    return x * 0.6, vib


def land_ring(t0, t1):
    g, t = gate(t0, t1)
    hammer = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 24 * t))
    tone = np.sin(2 * np.pi * 1040 * t) + 0.7 * np.sin(2 * np.pi * 1310 * t) + 0.35 * np.sin(2 * np.pi * 2680 * t)
    x = tone * (0.35 + 0.65 * lp(hammer, 300)) * g
    return x * 0.4


def tele(x):
    """Telephone line colour."""
    y = bp(x, 380, 3200, 3)
    return np.tanh(y * 3) / 3


def creak_step(seed):
    return ov(step_sound(seed) * 1.2, creak(0.5, seed) * 0.5)


music = Mix(D)
sfx = Mix(D)
amb = Mix(D)
ring = Mix(D)      # phones: ducked a little under the voice

# ---------- opening: soft minor motif ----------
MOT = ['A4', 'C5', 'B4', 'E4', 'A4', 'C5', 'D5', 'B4']
for k in range(16):
    tt = 0.2 + k * 0.55
    if tt > ls('l04') - 0.6: break
    n = MOT[k % 8]
    music.add(ov(bell(midi(nm(n)), 1.6) * 0.5, pluck(midi(nm(n)), 0.8, 0.4) * 0.5), tt, 0.16, 0.25 if k % 2 else -0.25)
    if k % 4 == 0:
        music.add(pluck(midi(nm(['A2', 'F2', 'D2', 'E2'][(k // 4) % 4])), 1.4, 0.25), tt, 0.35)
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('C4'))], ls('l04') + 0.5, 900, 2.0, 1.2), 0, 0.12)
music.add(drone(55, D + 0.2, 2.0, 2.0, beat=0.2), 0, 0.3)
amb.add(crickets(ls('l04'), seed=2), 0, 0.03)

# the landline in the hall (shots 2-3), the cell (shot 4)
x = land_ring(w('l01', 3), w('l02', 4)); ring.add(lp(x, 4000), w('l01', 3), 0.45, -0.2)
c, v = cell_ring(w('l02', 4), w('l02', 7)); ring.add(c, w('l02', 4), 0.5, 0.2); sfx.add(v, w('l02', 4), 0.3, 0.2)
music.add(soft_kick(0.6, 60, 28), w('l02', 7), 0.4)                    # "Nobody."
# the clock
for k in range(int((w('l03', 5) - ls('l03')) / 1.0) + 1):
    sfx.add(tick(), ls('l03') + 0.05 + k * 1.0, 0.22, 0.2)
music.add(bell(midi(nm('A3')), 2.5), w('l03', 1), 0.18)
# cell rings on the nightstand from "never a wrong number" until she answers
ANS = w('l09', 2)
c, v = cell_ring(w('l03', 5), ANS)
renv = np.interp(w('l03', 5) + np.arange(len(c)) / SR, [w('l03', 5), ls('l05'), ls('l05') + 0.01, ANS], [0.55, 0.55, 0.8, 0.8])
ring.add(c * renv, w('l03', 5), 0.5, 0.2); sfx.add(v * renv, w('l03', 5), 0.3, 0.2)
music.add(drone(41.2, ls('l13') - ls('l04'), 1.0, 0.5, beat=0.3), ls('l04'), 0.35)
music.add(pad([midi(nm('A2')), midi(nm('C3')), midi(nm('D#3'))], ls('l13') - ls('l06') + 0.5, 700, 2.0, 1.0), ls('l06'), 0.16)
music.add(reverse_swell(0.8), w('l06', 6) - 0.8, 0.22)                 # "home"
music.add(sting(45)[:secs(1.4)] * 0.6, w('l06', 6), 0.45)
music.add(sting(48), w('l07', 3), 0.6)                                 # "But I was home."

# ---------- the call ----------
sfx.add(tick(), ANS, 0.35, 0.1)                                         # tap
line_noise = tele(R.normal(0, 1, secs(le('l12') - ANS))) * 0.05
amb.add(line_noise * np.linspace(0.6, 1, len(line_noise)), ANS, 0.25, 0.25)
v24, vsr = sf.read(f'{B}/narration.wav')
if v24.ndim > 1: v24 = v24.mean(1)
v48 = sps.resample_poly(v24, SR // vsr, 1) if vsr != SR else v24
# "don't let it in" also comes through the phone, whispered, a beat late
a0, a1 = w('l11', 2) - 0.05, le('l11') + 0.05
wh = tele(whisperize(v48[secs(a0):secs(a1)], seed=5))
wh = wh / (np.abs(wh).max() + 1e-9)
music.add(wh, a0 + 0.35, 0.12, 0.35)
music.add(reverse_swell(0.9), w('l10', 4) - 0.9, 0.2)                 # "own voice"
music.add(sting(50)[:secs(1.6)] * 0.7, w('l10', 4), 0.5)
DEAD = w('l12', 4)
for k in range(3):
    sfx.add(sine(480, 0.16, 0.005, 0.02) * 0.5, DEAD + 0.1 + k * 0.32, 0.12, 0.25)

# ---------- the stairs ----------
music.add(drone(36.7, ls('l18') - ls('l13') + 0.5, 1.0, 1.0, beat=0.4), ls('l13'), 0.5)
music.add(pad([midi(nm('A2')), midi(nm('A#2')), midi(nm('E3'))], ls('l17') - ls('l13'), 600, 1.5, 1.0), ls('l13'), 0.2)
STOP = w('l15', 2) + 0.2
st = ls('l13') + 0.3
k = 0
while st < STOP:
    far = 1.0 if st < ls('l15') else 0.8
    sfx.add(creak_step(k), st, 0.38 * far, -0.2 if k % 2 else 0.2)
    st += 0.98
    k += 1
sfx.add(creak(1.4, 7), w('l13', 6) - 0.1, 0.35, -0.3)                  # "creak"
hb = ls('l14') + 0.2
while hb < ls('l18') - 0.4:
    music.add(soft_kick(0.3, 90, 40), hb, 0.32)
    music.add(soft_kick(0.3, 80, 38), hb + 0.22, 0.2)
    hb += 0.85 if hb < ls('l15') else 0.66
# the doorknob
KN0 = w('l16', 3) - 0.2
for j in range(6):
    sfx.add(tick() * 0.8, KN0 + j * 0.17 + R.uniform(0, 0.05), 0.22, 0.4)
sfx.add(lp(creak(1.1, 11), 3500), KN0, 0.18, 0.4)
music.add(riser(ls('l17') - KN0, 150, 2000), KN0, 0.12)
# hiding: everything goes muffled, a held breath
sfx.add(cloth(0.5, 4), ls('l17') - 0.05, 0.4)
br = bp(R.normal(0, 1, secs(0.7)), 500, 2500) * np.sin(np.pi * np.clip(tvec(0.7) / 0.7, 0, 1)) ** 2 * 0.25
sfx.add(br, w('l17', 6) - 0.4, 0.4)
music.add(sine(midi(nm('E6')), 2.2, 1.0, 1.0) * 0.5, w('l17', 6), 0.05)

# ---------- the house phone ----------
PICK = ls('l20') + 0.15 * (ls('l21') - ls('l20'))
x = land_ring(ls('l18') + 0.05, PICK)
x = reverb(to_st(lp(x, 2600)), wet=0.45, length=1.8, decay=3.0)[:, 0]
ring.add(x, ls('l18') + 0.05, 0.4, -0.2)
st = ls('l19') + 0.1
k = 0
while st < ls('l20') - 0.1:
    sfx.add(creak_step(40 + k), st, 0.34, -0.2 if k % 2 else 0.2)
    st += 0.98
    k += 1
sfx.add(ov(tick(), soft_kick(0.12, 300, 120) * 0.6), PICK, 0.5, -0.1)   # handset lifted
music.add(drone(55, D - ls('l20') + 0.3, 0.6, 1.5), ls('l20'), 0.45)
music.add(pad([midi(nm('A2')), midi(nm('C3')), midi(nm('D#3'))], D - ls('l20'), 800, 1.0, 2.0), ls('l20'), 0.2)
HELLO = w('l22', 0)
music.add(reverse_swell(1.1), HELLO - 1.1, 0.3)
music.add(sting(45), HELLO, 0.95)
music.add(soft_kick(1.0, 55, 24), HELLO, 0.85)
# her "Hello?" again, through the phone line, one beat later
h0, h1 = HELLO - 0.05, le('l22') + 0.05
hh = tele(v48[secs(h0):secs(h1)])
hh = hh / (np.abs(hh).max() + 1e-9)
music.add(reverb(to_st(hh), wet=0.4, length=2.0, decay=2.4)[:, 0], h1 + 0.25, 0.2, 0.3)
amb.add(crickets(D - ls('l18'), seed=9), ls('l18'), 0.02)

# ---------- assemble ----------
n = secs(D) + SR // 2
voice = np.zeros(n); voice[:min(n, len(v48))] = v48[:n]
ctrl = np.abs(voice[::48])
k = 120
e = np.convolve(ctrl, np.ones(k) / k, mode='same')
e = np.clip(e / (np.percentile(e[e > 1e-4], 50) + 1e-9), 0, 1)
hold = np.array([e[max(0, i - 250):i + 1].max() for i in range(len(e))])
duck = 1 - 0.68 * hold
duck = np.repeat(duck, 48)[:n]
rduck = 1 - 0.45 * np.repeat(hold, 48)[:n]

mus = reverb(music.buf[:n], wet=0.28, length=2.2, decay=2.6)[:n]
fx = reverb(sfx.buf[:n], wet=0.22, length=1.2, decay=4.0)[:n]
rg = reverb(ring.buf[:n], wet=0.15, length=0.8, decay=5.0)[:n]
am = amb.buf[:n]
# while she hides under the blanket, the world is muffled
muff = np.ones(n)
m0, m1 = secs(ls('l17')), secs(ls('l18') - 0.1)
muff[m0:m1] = 0.0
k2 = secs(0.08); muff = np.convolve(muff, np.ones(k2) / k2, mode='same')
lpd = np.stack([lp(fx[:, i], 700) for i in range(2)], 1)
fx = fx * muff[:, None] + lpd * (1 - muff[:, None])
out = mus * duck[:, None] * 0.42 + fx * 0.8 + rg * rduck[:, None] * 0.55 + am * duck[:, None] * 0.6 + to_st(voice, 0) * 0.92
if os.environ.get('STEMS'):
    np.save(f'{B}/stem_bed.npy', (mus * duck[:, None] * 0.42 + am * duck[:, None] * 0.6).mean(1)[::4])
    np.save(f'{B}/stem_fx.npy', (fx * 0.8 + rg * rduck[:, None] * 0.55).mean(1)[::4]); np.save(f'{B}/stem_voice.npy', voice[::4] * 0.92)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
