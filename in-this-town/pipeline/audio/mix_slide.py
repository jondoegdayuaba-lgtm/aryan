"""Score + sound design for "In This Town: The Tube Slide".

Usage: venv/bin/python audio/mix_slide.py render/ep/slide/build
Writes <build>/mix.wav (48 kHz stereo).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/slide/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D)
sfx = Mix(D)
amb = Mix(D)

# an original dusk lullaby, and its bent "other side" copy
MEL = ['E5', 'C#6', 'B5', 'A5', 'E5', 'F#5', 'A5', 'G#5', 'E5', 'B4', 'C#5', 'E5']
BENT = ['E5', 'C6', 'B5', 'A5', 'E5', 'F5', 'A5', 'G#5', 'D#5', 'A#4', 'C5', 'E5']
BASS = ['A2', 'F#2', 'D2', 'E2']


def lullaby(t0, t1, step=0.42, gain=0.3, mel=MEL, detune=0.0, bass=True, pan=0.25, start=0):
    k = start
    t = t0
    while t < t1:
        f = midi(nm(mel[k % 12])) * (1 + detune * np.sin(k * 1.9))
        music.add(music_box(f, 1.6, wobble=0.004 + abs(detune)), t, gain * 0.45, pan if k % 2 else -pan)
        if bass and k % 3 == 0:
            music.add(pluck(midi(nm(BASS[(k // 3) % 4])), 1.0, 0.3), t, gain * 0.45)
        t += step
        k += 1


def load_voice(path):
    a, sr = sf.read(path)
    if a.ndim > 1:
        a = a.mean(1)
    return sps.resample_poly(a, SR // sr, 1) if sr != SR else a


def comb(x, ms=7.0, fb=0.55):
    """Tube resonance: a short feedback comb."""
    d = max(1, int(SR * ms / 1000))
    a = np.zeros(d + 1); a[0] = 1; a[-1] = -fb
    return sps.lfilter([1.0], a, x) * (1 - fb)


def tube_voice(x):
    """A voice heard from far up inside a plastic tube."""
    y = bp(x, 260, 2100)
    y = comb(y, 6.5, 0.6) + comb(y, 11.0, 0.45) * 0.6
    y = np.concatenate([y, np.zeros(secs(1.6))])
    return y / (np.abs(y).max() + 1e-9)


def laughs(d, seed=0):
    """Kids laughing a little way off: pulsed, band-limited noise."""
    r = np.random.default_rng(seed)
    n = secs(d)
    x = np.zeros(n)
    t = np.arange(n) / SR
    for v in range(3):
        rate = r.uniform(5.5, 7.5)
        pulses = np.clip(np.sin(2 * np.pi * rate * t + r.uniform(0, 6)), 0, 1) ** 2
        bursts = np.clip(lp(np.abs(r.normal(0, 1, n)), 1.2) * 4 - 0.4, 0, 1)
        x += bp(r.normal(0, 1, n), r.uniform(700, 1000), r.uniform(2200, 3200)) * pulses * bursts
    return fade(x / (np.abs(x).max() + 1e-9), 0.1, 0.5)


def buzz(d=0.12, f=120):
    """Sodium lamp striking: a rough mains buzz."""
    t = tvec(d)
    x = np.sign(np.sin(2 * np.pi * f * t)) * 0.4 + np.sin(2 * np.pi * f * 2 * t) * 0.3
    return fade(lp(x, 2500), 0.005, 0.02)


def lamp_on(t, gain=0.3, pan=0.0):
    sfx.add(tick(), t, gain * 1.2, pan)
    for a, g in [(0.0, 0.8), (0.1, 0.4), (0.22, 1.0)]:
        sfx.add(buzz(0.08), t + a, gain * g * 0.6, pan)


def rung(seed=0):
    """Shoe on a metal ladder rung."""
    return ov(step_sound(seed, soft=True) * 0.7, bell(620 + 40 * seed, 0.35, partials=((1, 1.0, 9), (2.7, 0.4, 14))) * 0.25)


def rumble(d, seed=0, cut=160):
    """Sliding through a long plastic tube: low roar with a slow wobble."""
    r = np.random.default_rng(seed)
    n = secs(d)
    t = np.arange(n) / SR
    x = lp(r.normal(0, 1, n), cut, 4) * 3.0 + bp(r.normal(0, 1, n), 300, 900) * 0.35
    x *= 0.75 + 0.25 * np.sin(2 * np.pi * 1.7 * t) * np.sin(2 * np.pi * 0.43 * t + 1)
    ridges = (np.sin(2 * np.pi * 6.5 * t) > 0.92).astype(float)
    x += lp(ridges * r.normal(0, 1, n), 700) * 0.6          # bumping over the tube's seams
    return fade(x / (np.abs(x).max() + 1e-9), 0.08, 0.2)


# ---------- the rule (dusk) ----------
A0 = ls('l03')
amb.add(birds(A0 + 1.5, seed=9) * 0.8, 0, 0.05)
amb.add(crickets(ls('l10') - 0.2, seed=4), 0, 0.05)
music.add(pad([midi(nm('A3')), midi(nm('C#4')), midi(nm('E4'))], A0, 1100, 1.2, 1.0), 0, 0.1)
music.add(pluck(midi(nm('A2')), 2.2, 0.3), 0.08, 0.28)
lullaby(0.15, w('l01', 10) - 0.2, 0.42, 0.28, MEL, 0.0, bass=False)
music.add(soft_kick(0.45, 66, 30), w('l01', 4), 0.3)                         # "never"
lamp_on(w('l01', 13), 0.35, 0.2)                                             # one lamp comes on
amb.add(hum(ls('l03') - w('l01', 13), 120) * 0.5, w('l01', 13) + 0.4, 0.02)
music.add(reverse_swell(0.5), w('l02', 2) - 0.5, 0.2)
music.add(ov(soft_kick(0.6, 60, 28), sine(midi(nm('E3')), 1.2, 0.01, 1.0) * 0.3), w('l02', 2), 0.42)   # "once"

# ---------- last kid at the park ----------
lullaby(A0 + 0.05, ls('l05') - 0.1, 0.4, 0.26, MEL, 0.0, bass=True, start=0)
for j, t in enumerate(np.arange(A0 + 0.3, ls('l05') + 0.2, np.pi / 2.3)):    # the swing's chains
    sfx.add(creak(0.5, 10 + j) * 0.6, t, 0.12, -0.25)
amb.add(laughs(w('l04', 1) - w('l03', 4), 3), w('l03', 4), 0.03, 0.2)        # the others leave
st, k = w('l03', 4), 0
while st < ls('l04') + 0.4:
    sfx.add(step_sound(30 + k, soft=True), st, 0.05, 0.3)
    st += 0.36
    k += 1
# streetlights, one by one
for i in range(6):
    lamp_on(w('l04', 2) - 0.05 + i * 1.9 / 6, 0.22, -0.5 + i * 0.2)
for t, m in [(w('l04', 4), 'E6'), (w('l04', 6), 'A6')]:                      # "one", "one"
    music.add(music_box(midi(nm(m)), 1.2), t, 0.1, 0.2)

# ---------- Mom at the gate / one more turn ----------
M0 = ls('l05')
music.add(pad([midi(nm('D3')), midi(nm('F#3')), midi(nm('A3')), midi(nm('C#4'))], ls('l07') - M0, 1400, 0.8, 0.8), M0, 0.12)
lullaby(M0 + 0.1, ls('l07') - 0.15, 0.4, 0.22, MEL, 0.0, bass=True, start=4)
music.add(ov(music_box(midi(nm('C#6')), 1.6), music_box(midi(nm('E6')), 1.6) * 0.7), w('l06', 3), 0.18)  # "one more turn"

# ---------- climbing, sliding ----------
for j, t in enumerate([16.0, 16.35, 16.7, 17.05]):
    sfx.add(rung(j), t, 0.32, 0.1)
lullaby(ls('l07') + 0.05, w('l07', 8) - 0.2, 0.3, 0.2, MEL, 0.0, bass=False, start=0)
music.add(riser(w('l07', 8) - ls('l07'), 220, 1400), ls('l07'), 0.08)
SL = w('l07', 8) - 0.1
sfx.add(cloth(0.4, 5), SL - 0.05, 0.35)
sfx.add(whoosh(0.8), SL, 0.3, 0.1)
music.add(glide(midi(nm('E6')), midi(nm('E4')), 1.2) * fade(np.ones(secs(1.2)), 0.01, 0.4) * 0.2, SL, 0.12)

# ---------- inside the tube ----------
T0, T1 = SL + 0.25, ls('l10') + 0.05
sfx.add(rumble(T1 - T0, 2), T0, 0.26)
sfx.add(sweep_noise(T1 - T0, 300, 120, 3.0, seed=7) * 0.6, T0, 0.08)
for j, t in enumerate(np.arange(ls('l08') + 0.3, T1 - 0.4, 0.75)):
    sfx.add(whoosh(0.5) * 0.5, t, 0.08 + 0.01 * j, -0.4 if j % 2 else 0.4)
music.add(drone(41.2, T1 - ls('l08'), 0.6, 0.4, beat=0.8), ls('l08'), 0.3)
lullaby(ls('l08') + 0.2, ls('l09') - 0.2, 0.5, 0.16, BENT, 0.02, bass=False)    # the tune bends
music.add(riser(T1 - ls('l09') + 0.2, 120, 2600), ls('l09') - 0.2, 0.14)
music.add(soft_kick(0.6, 58, 28), w('l09', 1), 0.35)                          # "longer"

# ---------- the other park ----------
O0 = w('l10', 3)
sfx.add(whoosh(0.5), O0 - 0.35, 0.3, 0.2)
sfx.add(ov(soft_kick(0.35, 120, 50), cloth(0.5, 9) * 0.6), O0 + 0.45, 0.55)  # she shoots out and lands
amb.add(wind(D - O0, 380) * 0.5, O0, 0.05)
music.add(drone(36.7, D - O0, 1.2, 1.5, beat=0.35), O0 + 0.2, 0.4)
music.add(pad([midi(nm('A2')), midi(nm('C3')), midi(nm('D#3'))], ls('l12') - O0, 600, 1.2, 1.0), O0 + 0.2, 0.14)
music.add(soft_kick(0.6, 56, 26), w('l10', 8), 0.42)                         # "empty"
music.add(shimmer(1.6, 990), w('l10', 8), 0.05)
sfx.add(creak(0.7, 31) * 0.8, w('l10', 8) + 0.15, 0.16, -0.3)               # a swing moves on its own
sfx.add(creak(0.6, 32) * 0.6, w('l10', 8) + 1.55, 0.1, -0.3)
sfx.add(tick(), w('l11', 3), 0.28, 0.2)                                       # "off": dead click
sfx.add(buzz(0.05, 100), w('l11', 3) + 0.05, 0.08, 0.2)
music.add(soft_kick(0.55, 58, 28), w('l11', 7), 0.38)                         # "dark"

# ---------- the thing at the gate ----------
G0 = ls('l12')
lullaby(w('l12', 1), ls('l14') - 0.1, 0.46, 0.2, BENT, 0.025, bass=False, start=0)
music.add(reverse_swell(0.6), w('l12', 7) - 0.6, 0.2)
music.add(ov(music_box(midi(nm('A5')), 2.0, wobble=0.02), music_box(midi(nm('A#5')), 2.0, wobble=0.02) * 0.7), w('l12', 7), 0.16)
# "come home, sweetie": a whisper rides under the words
v24, vsr = sf.read(f'{B}/narration.wav')
if v24.ndim > 1: v24 = v24.mean(1)
v48 = sps.resample_poly(v24, SR // vsr, 1) if vsr != SR else v24
a, b = secs(ls('l13') - 0.05), secs(w('l13', 3) - 0.05)
wh = fade(whisperize(v48[a:b], seed=3), 0.03, 0.15)
wh = wh / (np.abs(wh).max() + 1e-9)
sfx.add(wh, ls('l13') - 0.05 + 0.09, 0.09, -0.6)
sfx.add(wh, ls('l13') - 0.05 + 0.16, 0.07, 0.6)
music.add(drone(29.1, ls('l15') - ls('l13'), 0.8, 1.0, beat=0.9), ls('l13'), 0.18)
music.add(reverse_swell(0.6), w('l14', 1) - 0.6, 0.22)
music.add(ov(sting(45)[:secs(1.4)] * 0.5, soft_kick(0.5, 60, 30)), w('l14', 1), 0.42)   # "never"
music.add(soft_kick(0.5, 58, 28), w('l14', 4), 0.32)                                  # "sweetie"

# ---------- my name, from the top of the slide ----------
N0 = ls('l15')
music.add(pad([midi(nm('E2')), midi(nm('A#2')), midi(nm('E3'))], w('l15', 10) - N0, 500, 1.0, 0.4), N0, 0.24)
NAME = w('l15', 10)
music.add(shimmer(2.4, 1320), NAME - 0.1, 0.09)
c1 = tube_voice(load_voice(f'{B}/call1.wav'))
sfx.add(c1, NAME + 0.2, 0.17, 0.35)                                          # the call, far up the tube
# the real Mom's voice: warm, for one breath
music.add(pad([midi(nm('A3')), midi(nm('C#4')), midi(nm('E4')), midi(nm('A4'))], ls('l17') - ls('l16') + 0.2, 1800, 0.5, 0.6, voices=4), ls('l16'), 0.12)
music.add(music_box(midi(nm('C#6')), 1.8), w('l16', 3), 0.16, -0.2)
music.add(music_box(midi(nm('E6')), 1.8), w('l16', 3) + 0.42, 0.12, 0.2)

# ---------- the real one ----------
R1 = w('l17', 1)
music.add(reverse_swell(0.8), w('l17', 2) - 0.8, 0.32)
music.add(sting(40), w('l17', 2) + 0.02, 0.6)
music.add(soft_kick(1.0, 52, 24), w('l17', 2) + 0.02, 0.65)
music.add(drone(34.6, D - R1, 0.4, 1.5, beat=0.6), R1, 0.3)
st, k = w('l17', 2) + 0.4, 0
while st < D - 1.3:                                                           # it walks toward us
    sfx.add(step_sound(60 + k), st, 0.22, -0.05 if k % 2 else 0.05)
    st += 0.78
    k += 1
c2 = tube_voice(load_voice(f'{B}/call2.wav'))
sfx.add(c2, le('l17') + 0.35, 0.45, 0.4)                                      # the real Mom, still calling
for j, n in enumerate(['E5', 'C6', 'B5', 'A#4']):
    music.add(music_box(midi(nm(n)) * (1 - 0.018 * j), 2.0, wobble=0.02), le('l17') + 0.5 + j * 0.5, 0.2, 0.3 if j % 2 else -0.3)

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

mus = reverb(music.buf[:n], wet=0.28, length=2.2, decay=2.6)[:n]
fx = reverb(sfx.buf[:n], wet=0.22, length=1.6, decay=3.2)[:n]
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
