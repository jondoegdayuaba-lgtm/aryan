"""Score + sound design for "In This Town: The Fourth Sleeping Bag".

Usage: venv/bin/python audio/mix_sleepover.py render/ep/sleepover/build
Writes <build>/mix.wav (48 kHz stereo).
"""
import json, os, sys, math
import numpy as np
import soundfile as sf
from scipy import signal as sps
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/sleepover/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D)
sfx = Mix(D)
amb = Mix(D)
tv = Mix(D)            # the TV in the room (cartoon, then static)

# ---- the same timeline the picture uses ----
MID = w('l01', 12) - 0.12          # cut to the clock: midnight
OFF = w('l04', 10)                 # the lamp goes off
SIT = ls('l06') + 0.35
PEEK = ls('l14')
FOUR1 = ls('l08')
FOUR2 = ls('l15')
MORN = ls('l16')
KITCH = ls('l17')
GRIN = w('l18', 7)
BREATH_RATE = 0.42                 # breaths per second (the bag's swell in the picture)

def night(T):
    return (MID <= T < ls('l02')) or (OFF <= T < MORN)

# ---- instruments ----
def chime(f=196.0, d=3.5):
    return bell(f, d, partials=((1, 1.0, 1.0), (2.0, 0.5, 1.6), (3.0, 0.3, 2.2), (4.2, 0.2, 3.0), (5.4, 0.12, 4.0)))

def breath(d, inhale=True, seed=0):
    r = np.random.default_rng(seed)
    n = secs(d); t = np.arange(n) / n
    x = bp(r.normal(0, 1, n), 350 if inhale else 250, 2600 if inhale else 1800)
    env = np.sin(np.pi * t) ** (1.2 if inhale else 0.8)
    return fade(x * env, 0.05, 0.1)

def zipper(d=0.7, seed=0, teeth=55):
    """Ratchet of zipper teeth + a light hiss."""
    r = np.random.default_rng(seed)
    n = secs(d); x = np.zeros(n)
    k = int(d * teeth)
    for j in range(k):
        c = int(n * (j / k) ** 0.9) + r.integers(-30, 30)
        if 0 <= c < n - 80: x[c:c + 80] += hp(r.normal(0, 1, 80), 3000) * np.exp(-np.arange(80) / 14) * r.uniform(0.5, 1)
    return fade(x + hp(r.normal(0, 1, n), 4000) * 0.08, 0.01, 0.05)

def click():
    return ov(tick() * 0.8, hp(noise(0.015), 1500) * 0.5)

def heartbeat(t0, t1, gain=0.3, period=0.85):
    t = t0
    while t < t1:
        sfx.add(soft_kick(0.25, 72, 40), t, gain)
        sfx.add(soft_kick(0.2, 66, 38), t + 0.17, gain * 0.7)
        t += period

# Original lullaby (D minor) for the sleepover. (note, steps)
LULL = [('D5', 1), ('F5', 1), ('A5', 2), ('G5', 1), ('F5', 1), ('E5', 2),
        ('D5', 1), ('E5', 1), ('F5', 1), ('A4', 1), ('C#5', 2), ('D5', 2)]
LULL_MAJ = [('D5', 1), ('F#5', 1), ('A5', 2), ('G5', 1), ('F#5', 1), ('E5', 2),
            ('D5', 1), ('E5', 1), ('F#5', 1), ('A4', 1), ('C#5', 2), ('D5', 2)]

def lullaby(t0, t1, step=0.36, gain=0.3, detune=0.0, box=True, pan=0.25, start=0, bass=True, tune=LULL):
    k, t = start, t0
    while t < t1:
        n, b = tune[k % len(tune)]
        f = midi(nm(n)) * (1 + detune * math.sin(k * 1.9))
        if box: music.add(music_box(f, 1.6, wobble=0.004 + abs(detune)), t, gain * 0.45, pan if k % 2 else -pan)
        else: music.add(bell(f, 1.4) * 0.6, t, gain * 0.4, pan if k % 2 else -pan)
        if bass and k % 4 == 0:
            bn = ['D3', 'A#2', 'G2', 'A2'][(k // 4) % 4] if tune is LULL else ['D3', 'G2', 'B2', 'A2'][(k // 4) % 4]
            music.add(pluck(midi(nm(bn)), 1.4, 0.25), t, gain * 0.45)
        t += b * step
        k += 1

def cartoon(t0, t1, gain=0.1):
    """A bouncy cartoon theme coming out of the TV speaker."""
    seq = ['C5', 'E5', 'G5', 'E5', 'F5', 'A5', 'G5', 'E5', 'D5', 'F5', 'E5', 'C5', 'D5', 'B4', 'C5', 'G4']
    k, t = 0, t0
    while t < t1:
        f = midi(nm(seq[k % len(seq)]))
        tv.add(ov(pluck(f, 0.25, 0.8), sine(f * 2, 0.12, 0.003, 0.08) * 0.2), t, gain, 0.1)
        if k % 2 == 0: tv.add(pluck(f / 4, 0.3, 0.3), t, gain * 0.8, 0.1)
        if k % 4 == 2: tv.add(hp(noise(0.05), 3000) * fade(np.ones(secs(0.05)), 0.002, 0.04), t, gain * 0.25, 0.1)
        t += 0.19; k += 1

# ================= ambience =================
amb.add(lp(noise(D + 1), 700) * 0.03, 0, 1.0)
amb.add(hum(D + 1, 50) * 0.5, 0, 0.03, -0.3)                       # fridge in the next room
# the wall clock: one tick a second, louder at night
t = 0.3
while t < KITCH - 0.2:
    amb.add(tick(), t, 0.09 if night(t) else 0.045, 0.3); t += 1.0
# crickets outside the window at night
amb.add(crickets(MORN - OFF, seed=4), OFF, 0.025, -0.6)
amb.add(crickets(ls('l02') - MID, seed=5), MID, 0.02, -0.6)
# TV: cartoon in the evening, static from the blue screen at night
cartoon(0.0, MID, 0.12)
cartoon(ls('l02'), OFF, 0.12)
cartoon(OFF, ls('l05') - 0.05, 0.05)
st = hp(lp(noise(MORN - ls('l05')), 7000), 1500)
tv.add(fade(st, 0.3, 0.5), ls('l05'), 0.02, 0.1)
tv.add(fade(hp(lp(noise(ls('l02') - MID), 7000), 1500), 0.05, 0.1), MID, 0.015, 0.1)

# ================= music =================
lullaby(0.15, MID - 0.05, step=0.36, gain=0.3)
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'F4']], MID, cutoff=1000, a=1.2, r=0.6), 0.1, 0.1)
# midnight: the clock chimes
music.add(chime(146.8, 3.5), w('l01', 13), 0.15, 0.2)
music.add(drone(73.4, ls('l02') - MID + 0.2, 0.3, 0.4, beat=0.3), MID, 0.07)
# Mom counts: the lullaby again, softer
lullaby(ls('l02') + 0.1, OFF - 0.05, step=0.36, gain=0.24, start=4)
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'D4']], OFF - ls('l02'), cutoff=900, a=1.0, r=0.4), ls('l02'), 0.08)
# lights off
music.add(soft_kick(0.9, 70, 30), OFF, 0.32)
music.add(drone(55, ls('l05') - OFF + 0.4, 0.3, 0.6, beat=0.25), OFF, 0.14)
# two in the morning: two chimes
music.add(chime(146.8, 3.0), w('l05', 1), 0.14, 0.2)
music.add(chime(146.8, 3.0), w('l05', 1) + 0.75, 0.11, 0.2)
music.add(drone(49, FOUR1 - ls('l05'), 1.0, 0.3, beat=0.35), ls('l05'), 0.14)
# counting: one note per number, going up
for j, (wid, n) in enumerate([(0, 'D5'), (1, 'F5'), (2, 'A5')]):
    music.add(music_box(midi(nm(n)), 1.4, wobble=0.006), w('l07', wid), 0.16, (-0.3, 0.0, 0.3)[j])
music.add(riser(FOUR1 - le('l07'), 150, 1400), le('l07'), 0.05)
# FOUR
music.add(reverse_swell(0.7), FOUR1 - 0.65, 0.16)
music.add(sting(50), FOUR1 + 0.02, 0.34)
music.add(soft_kick(1.1, 56, 26), FOUR1 + 0.02, 0.42)
music.add(music_box(midi(nm('G#5')), 2.0, wobble=0.02), FOUR1 + 0.02, 0.14, 0.4)   # the wrong note
music.add(drone(36.7, ls('l12') - FOUR1, 0.4, 0.8, beat=0.6), FOUR1 + 0.1, 0.27)
music.add(pad([midi(nm(x)) for x in ['D3', 'G#3', 'C4']], ls('l12') - ls('l09'), cutoff=700, a=2.0, r=1.0), ls('l09'), 0.11)
# eyes shut, counting again: high trembling tone + heartbeat
music.add(sine(midi(nm('A6')), PEEK - ls('l12'), 0.8, 0.5) * 0.5, ls('l12'), 0.03, 0.3)
for j, (wid, n) in enumerate([(0, 'D5'), (1, 'F5'), (2, 'A5')]):
    music.add(music_box(midi(nm(n)) * 0.985, 1.4, wobble=0.02), w('l13', wid), 0.13, (-0.3, 0.0, 0.3)[j])
music.add(drone(41.2, FOUR2 - ls('l12'), 0.5, 0.2, beat=0.8), ls('l12'), 0.18)
music.add(riser(FOUR2 - PEEK, 120, 2000), PEEK, 0.06)
# the whisper
music.add(reverse_swell(0.6), FOUR2 - 0.55, 0.2)
music.add(sting(45), FOUR2 + 0.05, 0.38)
music.add(soft_kick(1.2, 52, 24), FOUR2 + 0.05, 0.45)
music.add(shimmer(1.4, 2640), FOUR2 + 0.1, 0.05)
music.add(drone(36.7, MORN - FOUR2 + 0.3, 0.2, 0.6, beat=0.7), FOUR2 + 0.1, 0.2)
# morning: the lullaby in a major key, too sweet
lullaby(MORN + 0.15, ls('l18') + 0.4, step=0.34, gain=0.26, tune=LULL_MAJ)
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'F#4']], ls('l18') - MORN + 0.4, cutoff=1400, a=0.8, r=0.6), MORN, 0.07)
# "all four of you": the lullaby goes wrong
lullaby(w('l18', 5), D - 0.3, step=0.42, gain=0.22, detune=0.03, box=False, bass=False, start=2)
music.add(reverse_swell(0.6), GRIN - 0.55, 0.18)
music.add(sting(43), GRIN + 0.02, 0.36)
music.add(soft_kick(1.0, 52, 24), GRIN + 0.02, 0.42)
music.add(drone(36.7, D - GRIN, 0.2, 1.4, beat=0.7), GRIN, 0.2)
music.add(shimmer(1.6, 3000), GRIN + 0.15, 0.04)

# ================= sfx =================
# sleepover giggles: little rustles of the bags
for j, tt in enumerate([0.8, 2.1, 3.3, 9.2, 10.6]):
    sfx.add(rustle(0.45, j), tt, 0.1, (-0.4, 0.3, 0.5, -0.2, 0.2)[j])
sfx.add(cloth(0.5, 3), w('l03', 2), 0.12, 0.0)       # Lily waves
sfx.add(cloth(0.5, 4), w('l03', 4), 0.12, 0.3)       # Jay waves
# Mom lies them down, then the lamp
for j, tt in enumerate([ls('l04') + 0.1, ls('l04') + 0.4, ls('l04') + 0.7]):
    sfx.add(cloth(0.45, 10 + j), tt, 0.1, (-0.4, 0.0, 0.4)[j])
sfx.add(click(), OFF, 0.35, 0.3)
# woke up: a sharp breath
sfx.add(breath(0.45, True, 7), w('l05', 6) - 0.05, 0.1, -0.2)
# sitting up in the bag
sfx.add(rustle(0.8, 30), SIT, 0.18, -0.2)
sfx.add(cloth(0.6, 31), SIT + 0.25, 0.14, -0.2)
heartbeat(ls('l07'), FOUR1 + 0.5, gain=0.22, period=0.8)
# the fourth one breathes (in time with the swelling bag in the picture)
per = 1.0 / BREATH_RATE
t = FOUR1 + 0.6
k = 0
while t < MORN - 0.4:
    g = 0.05
    if ls('l11') - 0.3 <= t < ls('l12'): g = 0.12
    if PEEK <= t: g = 0.04
    sfx.add(breath(per * 0.45, True, 40 + k), t, g, 0.15)
    sfx.add(breath(per * 0.5, False, 80 + k), t + per * 0.5, g * 0.9, 0.15)
    t += per; k += 1
# zipped all the way up
sfx.add(zipper(0.9, 3), w('l10', 0) - 0.05, 0.1, 0.1)
# shut eyes: faster heart, trembling
heartbeat(ls('l12') + 0.2, FOUR2, gain=0.24, period=0.6)
sfx.add(rustle(0.5, 33), ls('l12') - 0.05, 0.14, -0.2)
# the zipper slowly opening
zt = PEEK + 0.4
for j in range(6):
    sfx.add(zipper(0.18, 50 + j, teeth=40), zt + j * 0.32, 0.08, 0.1)
# morning
amb.add(birds(KITCH - MORN + 0.3, seed=8), MORN, 0.035, -0.4)
amb.add(birds(D - KITCH, seed=9), KITCH, 0.03, -0.5)
sfx.add(sizzle(ls('l18') - KITCH + 0.3, 5), KITCH - 0.1, 0.07, 0.4)
for k in range(5):
    sfx.add(step_sound(k, True), KITCH + 0.15 + 0.55 * k, 0.16, 0.2)
# plates set on the table
for j in range(4):
    sfx.add(glass_knock(j) * 0.6, w('l17', 5) + 0.25 * j, 0.08, (-0.3, 0.3, -0.15, 0.15)[j])
sfx.add(glass_knock(9) * 0.7, w('l17', 8) + 0.05, 0.11, 0.0)
# the fourth looks up
sfx.add(lp(creak(0.5, 6), 2200), GRIN - 0.1, 0.1, 0.2)

# ================= assemble =================
v24, vsr = sf.read(f'{B}/narration.wav')
if v24.ndim > 1: v24 = v24.mean(1)
v48 = sps.resample_poly(v24, SR // vsr, 1) if vsr != SR else v24
n = secs(D) + SR // 2
voice = np.zeros(n); voice[:min(n, len(v48))] = v48[:n]
# the second "Four." is not the narrator: whisper it, close and wide
a0, a1 = FOUR2 - 0.05, le('l15') + 0.15
seg = voice[secs(a0):secs(a1)].copy()
voice[secs(a0):secs(a1)] = 0
wh = whisperize(seg, seed=3)
wh = wh / (np.abs(wh).max() + 1e-9) * np.abs(seg).max() * 0.9
wst = reverb(to_st(wh, 0.0), wet=0.45, length=2.2, decay=2.4)
ctrl = np.abs(voice[::48])
k = 120
e = np.convolve(ctrl, np.ones(k) / k, mode='same')
e = np.clip(e / (np.percentile(e[e > 1e-4], 50) + 1e-9), 0, 1)
hold = np.array([e[max(0, i - 250):i + 1].max() for i in range(len(e))])
duck = 1 - 0.68 * hold
duck = np.repeat(duck, 48)[:n]
mus = reverb(music.buf[:n], wet=0.3, length=2.4, decay=2.6)[:n]
fx = reverb(sfx.buf[:n], wet=0.25, length=1.6, decay=3.0)[:n]
am = amb.buf[:n]
tvb = reverb(lp(tv.buf[:n].T, 2600).T, wet=0.35, length=1.2, decay=3.5)[:n]
bed = mus * 0.5 + am * 0.6 + tvb * 0.6
out = bed * duck[:, None] + fx * 0.8 + to_st(voice, 0) * 0.92
i0 = secs(a0); m = min(len(wst), n - i0)
out[i0:i0 + m] += wst[:m] * 0.95
if os.environ.get('STEMS'):
    np.save(f'{B}/stem_bed.npy', (bed * duck[:, None]).mean(1)[::4])
    np.save(f'{B}/stem_fx.npy', (fx * 0.8).mean(1)[::4]); np.save(f'{B}/stem_voice.npy', voice[::4] * 0.92)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
