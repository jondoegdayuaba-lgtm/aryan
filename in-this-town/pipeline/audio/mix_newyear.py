"""Score + sound design for "In This Town: Never Say Zero".

Usage: venv/bin/python audio/mix_newyear.py render/ep/newyear/build
Writes <build>/mix.wav (48 kHz stereo).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/newyear/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D)
sfx = Mix(D)
amb = Mix(D)
muff = Mix(D)          # the party heard "through a wall" (low-passed at the end)
pmus = Mix(D)          # party music: stops dead at the freeze
party = Mix(D)         # cheers + horns: stop dead at the freeze

MID = w('l04', 5)
THROW = w('l04', 6)
ZERO = w('l05', 0)
FREEZE = ZERO + 0.5
RESUME = ls('l12') + 0.1

# Auld Lang Syne (traditional), as a music box. (note, beats)
AULD = [('C5', 1), ('F5', 1.5), ('F5', .5), ('F5', 1), ('A5', 1), ('G5', 1.5), ('F5', .5), ('G5', 1), ('A5', 1), ('F5', 1.5), ('F5', .5),
        ('A5', 1), ('C6', 1), ('D6', 3), ('D6', 1), ('C6', 1.5), ('A5', .5), ('A5', 1), ('F5', 1), ('G5', 1.5), ('F5', .5), ('G5', 1),
        ('A5', 1), ('F5', 1.5), ('D5', .5), ('D5', 1), ('C5', 1), ('F5', 3)]
MINOR = {'A5': 'G#5', 'D6': 'C#6', 'D5': 'C#5'}
BASSN = ['F2', 'C2', 'A#1', 'C2']


def auld(t0, t1, beat=0.36, gain=0.3, minor=False, detune=0.0, bass=True, box=True, pan=0.25, start=0, dest=None):
    dest = dest or music
    k, t = start, t0
    while t < t1:
        n, b = AULD[k % len(AULD)]
        if minor: n = MINOR.get(n, n)
        f = midi(nm(n)) * (1 + detune * np.sin(k * 1.9))
        if box:
            dest.add(music_box(f, 1.6, wobble=0.004 + abs(detune)), t, gain * 0.45, pan if k % 2 else -pan)
        else:
            dest.add(bell(f, 1.2) * 0.6, t, gain * 0.4, pan if k % 2 else -pan)
        if bass and k % 3 == 0:
            bn = BASSN[(k // 3) % 4]
            if minor and bn == 'A#1': bn = 'G#1'
            dest.add(pluck(midi(nm(bn)), 1.2, 0.3), t, gain * 0.5)
        t += b * beat
        k += 1


def crowd(d, seed=0, level=1.0):
    """A room of people talking and laughing."""
    r = np.random.default_rng(seed)
    n = secs(d)
    x = bp(r.normal(0, 1, n), 250, 2400)
    am = lp(r.normal(0, 1, n), 6)
    x *= 0.55 + 0.45 * am / (np.abs(am).max() + 1e-9)
    t = 0.2
    while t < d - 0.8:
        i = secs(t)
        lg = laugh(r.uniform(0.6, 1.1), int(r.integers(0, 999)))
        x[i:i + len(lg)] += lg[:n - i] * r.uniform(0.6, 1.4)
        t += r.uniform(0.7, 1.8)
    return fade(x * level / (np.abs(x).max() + 1e-9), 0.2, 0.3)


def laugh(d=0.9, seed=0):
    r = np.random.default_rng(seed)
    n = secs(d)
    t = np.arange(n) / SR
    rate = r.uniform(4.5, 6.0)
    f0 = r.uniform(150, 260)
    pulses = np.clip(np.sin(2 * np.pi * rate * t), 0, 1) ** 2
    x = bp(r.normal(0, 1, n), 300, 1600) * pulses * 0.8
    x += np.sin(2 * np.pi * (f0 + 20 * np.sin(2 * np.pi * rate * t)) * t) * pulses * 0.35
    return fade(x * np.exp(-t / d * 1.2), 0.03, 0.2)


def cheer(d=2.5, seed=0):
    r = np.random.default_rng(seed)
    n = secs(d)
    t = np.arange(n) / SR
    env = np.minimum(1, t / 0.12) * np.exp(-t / (d * 0.55))
    x = bp(r.normal(0, 1, n), 350, 3200) * env
    for k in range(6):
        lg = laugh(r.uniform(0.8, 1.5), seed * 10 + k)
        i = secs(r.uniform(0, 0.5))
        x[i:i + len(lg)] += lg[:n - i] * 0.7
    for k in range(2):                                   # whistles
        g = glide(r.uniform(1400, 1800), r.uniform(2300, 2900), 0.5) * 0.25
        i = secs(r.uniform(0.1, 0.8))
        x[i:i + len(g)] += fade(g, 0.05, 0.1)[:n - i]
    return fade(x / (np.abs(x).max() + 1e-9), 0.01, 0.4)


def horn(d=0.8, f=520, seed=0):
    """Party blowout: a buzzy reed + paper unrolling."""
    r = np.random.default_rng(seed)
    t = tvec(d)
    fr = f * (1 + 0.05 * np.minimum(1, t / 0.15)) * (1 + 0.01 * np.sin(2 * np.pi * 6 * t))
    ph = np.cumsum(fr) / SR
    x = 2 * (ph - np.floor(ph + 0.5))
    x = bp(x * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 31 * t))), 450, 3200)
    x += bp(r.normal(0, 1, len(t)), 2000, 7000) * 0.12
    return fade(x / (np.abs(x).max() + 1e-9), 0.03, 0.12)


def boom(seed=0, far=False):
    r = np.random.default_rng(seed)
    b = ov(soft_kick(1.2, 70, 24), lp(r.normal(0, 1, secs(0.7)), 260) * np.exp(-np.arange(secs(0.7)) / secs(0.18)) * 0.8)
    cr = crackle(1.5, seed)
    out = np.zeros(secs(2.2))
    out[:len(b)] += b
    i = secs(0.25)
    out[i:i + len(cr)] += cr * np.exp(-np.arange(len(cr)) / secs(0.6)) * 0.55
    out = lp(out, 650) if far else out
    return out / (np.abs(out).max() + 1e-9)


def crackle(d, seed=0, rate=60):
    r = np.random.default_rng(seed)
    n = secs(d)
    x = np.zeros(n)
    for _ in range(int(d * rate)):
        i = r.integers(0, max(1, n - 300))
        c = r.normal(0, 1, 240) * np.exp(-np.arange(240) / 30)
        x[i:i + 240] += bp(c, 1500, 7000) * r.uniform(0.2, 1.0)
    return x


def whistle(d=0.9, seed=0):
    r = np.random.default_rng(seed)
    g = glide(r.uniform(700, 900), r.uniform(2200, 2800), d) * 0.5 + hp(r.normal(0, 1, secs(d)), 3000) * 0.2
    return fade(g * np.linspace(0.3, 1, secs(d)), 0.05, 0.05)


def pop(seed=0):
    r = np.random.default_rng(seed)
    n = secs(0.25)
    x = hp(r.normal(0, 1, n), 900) * np.exp(-np.arange(n) / 600)
    return ov(x, soft_kick(0.15, 220, 90) * 0.6)


def tape_stop(d=0.8):
    """Everything winding down to nothing."""
    t = tvec(d)
    rate = (1 - t / d) ** 1.6
    x = np.zeros(len(t))
    for f in [174.6, 220, 261.6, 349.2]:
        ph = np.cumsum(f * rate) / SR
        x += 2 * (ph - np.floor(ph + 0.5))
    nz = sweep_noise(d, 3000, 120, 3, 5) * 0.8
    x = lp(x, 1600) * 0.5 + nz
    return x * (1 - t / d) ** 0.7 / (np.abs(x).max() + 1e-9)


def ring(d, f=5600):
    t = tvec(d)
    x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * (f * 0.749) * t)
    return x * env_adsr(len(t), 0.4, 0.1, 1.0, 1.2)


def static(d, seed=0):
    r = np.random.default_rng(seed)
    n = secs(d)
    x = bp(r.normal(0, 1, n), 700, 9000)
    fl = 0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 9 * np.arange(n) / SR + r.uniform(0, 6)))
    return fade(x * fl, 0.01, 0.05)


def dong(f=55):
    return ov(bell(f * 2, 2.6, partials=((1, 1.0, 1.0), (2.4, 0.5, 1.6), (4.1, 0.2, 2.6))), soft_kick(0.9, f * 1.4, f * 0.55) * 0.8)


def beep(f=880, d=0.2):
    return sine(f, d, 0.004, 0.08)


def heartbeat(t0, t1, gain=0.3, period=0.85):
    t = t0
    while t < t1:
        sfx.add(soft_kick(0.25, 72, 40), t, gain)
        sfx.add(soft_kick(0.2, 66, 38), t + 0.17, gain * 0.7)
        t += period


def swish(seed=0):
    r = np.random.default_rng(seed)
    n = secs(0.3)
    x = bp(r.normal(0, 1, n), 1200, 6000) * np.sin(np.pi * np.arange(n) / n) ** 2
    return x


# ================= 1. the rule (outside) =================
amb.add(wind(ls('l02') + 0.2, 420), 0, 0.05)
music.add(pad([midi(nm('F3')), midi(nm('A3')), midi(nm('C4'))], ls('l02') + 0.5, 1300, 0.8, 0.6), 0, 0.09)
auld(0.12, ls('l02') - 0.1, 0.34, 0.3, start=0)
for j, (t, s) in enumerate([(0.6, 1), (0.95, 2), (1.7, 3), (2.25, 4), (2.8, 5), (3.6, 6)]):
    sfx.add(boom(s, far=j % 2 == 1), t, 0.36 if j % 2 == 0 else 0.22, 0.4 * ((j % 3) - 1))
for t in [0.0, 1.0, 1.8]:
    sfx.add(whistle(0.6, int(t * 10)), t, 0.05, 0.3)
music.add(ov(soft_kick(0.5, 62, 30), sine(midi(nm('F2')), 1.2, 0.01, 0.9) * 0.4), w('l01', 13), 0.3)        # "zero"

# ================= 2-3. stop at one; the party =================
P0 = ls('l02')
muff.add(crowd(FREEZE - P0, 3), P0, 0.08)
sfx.add(beep(880), w('l02', 0), 0.12, 0.1)                     # TV "2"
sfx.add(beep(1175, 0.35), w('l02', 3), 0.14, 0.1)              # TV "1"
party.add(cheer(1.6, 2), w('l02', 4) - 0.05, 0.2)               # "Everybody does" - ONE!
pmus.add(pad([midi(nm('F3')), midi(nm('A3')), midi(nm('C4')), midi(nm('E4'))], ls('l04') - P0, 1500, 0.6, 0.6, voices=4), P0, 0.08)
auld(P0 + 0.05, ls('l04') - 0.2, 0.3, 0.24, start=4, pan=0.3, dest=pmus)
for t in [6.9, 8.1, 9.4]:
    muff.add(boom(int(t * 7), far=True), t, 0.5)
sfx.add(horn(0.75, 520, 1), w('l03', 9) + 0.02, 0.28, 0.15)     # "dumb" - he blows his horn

# ================= 4. midnight =================
M0 = ls('l04')
for t in np.arange(M0 + 0.05, MID, 0.5):
    sfx.add(tick(), t, 0.22, -0.1)                             # the wall clock, loud in the quiet
music.add(riser(MID - M0, 150, 1400), M0, 0.045)
music.add(dong(98) * 0.8, MID, 0.28)                          # the clock strikes midnight
music.add(shimmer(1.6, 1397), MID + 0.05, 0.05)
party.add(cheer(2.4, 5), MID + 0.1, 0.2)
sfx.add(pop(1), THROW, 0.32, 0.2); sfx.add(pop(2), THROW + 0.12, 0.25, -0.2)   # confetti poppers
for k, t in enumerate([THROW + 0.02, THROW + 0.42, FREEZE - 0.7, FREEZE - 0.4]):
    muff.add(boom(20 + k, far=True), t, 0.75)
party.add(horn(0.6, 600, 3), MID + 0.5, 0.12, -0.3)
auld(MID + 0.05, FREEZE - 0.05, 0.22, 0.2, start=14, pan=0.3, dest=pmus)
pmus.add(pad([midi(nm('F3')), midi(nm('A3')), midi(nm('C4'))], FREEZE - MID, 2200, 0.1, 0.05, voices=4), MID, 0.06)

# ================= 5. "Zero!" =================
music.add(ov(soft_kick(0.6, 60, 28), sine(midi(nm('C2')), 0.9, 0.005, 0.6) * 0.4), ZERO, 0.35)
sfx.add(tape_stop(0.7), FREEZE - 0.02, 0.26)
music.add(drone(43.65, ls('l08') - FREEZE + 0.6, 0.4, 0.8, beat=0.3), FREEZE, 0.3)
amb.add(ring(ls('l08') - FREEZE, 5600), FREEZE + 0.05, 0.012)

# ================= 6-7. everything stopped =================
music.add(shimmer(2.6, 1175), w('l06', 2), 0.05)                         # "stopped"
auld(w('l06', 3), ls('l08') - 0.3, 0.62, 0.18, minor=True, detune=0.02, bass=False, start=0)
music.add(ov(soft_kick(0.7, 56, 26), sine(midi(nm('F1')), 1.4, 0.01, 1.0) * 0.5), w('l07', 1), 0.34)   # "froze"
music.add(reverse_swell(0.6), w('l07', 3) - 0.6, 0.12)
heartbeat(w('l07', 3), ls('l08') - 0.2, 0.2, 0.9)
for k in range(3):                                                        # the two of us, the only things moving
    sfx.add(step_sound(50 + k, soft=True), w('l07', 4) + k * 0.45, 0.1, 0.2)

# ================= 8-9. the TV counts again =================
C0 = ls('l08')
ON = w('l08', 4)
sfx.add(static(ON - C0 + 0.05, 4), C0, 0.06)
sfx.add(tick(), ON, 0.4)
amb.add(hum(ls('l12') - ON, 50) * 0.6, ON, 0.03)
music.add(drone(34.6, ls('l12') - ON + 0.3, 0.4, 0.3, beat=0.8), ON, 0.22)
music.add(pad([midi(nm('F2')), midi(nm('G#2')), midi(nm('B2'))], ls('l12') - ON, 600, 0.8, 0.3), ON, 0.13)
for k, t in enumerate([w('l09', 0), w('l09', 1), w('l09', 2)]):
    music.add(dong(55 - k * 2), t + 0.02, 0.36)
    music.add(beep(440 - k * 20, 0.25) * 0.5, t, 0.05)
music.add(dong(49) * 0.6, w('l09', 2) + 0.7, 0.16)                          # 7, quieter
# whisper: ticking, breath
for t in np.arange(ls('l10'), ls('l11') - 0.1, 0.62):
    sfx.add(tick() * 0.7, t, 0.12, 0.2)
sfx.add(bp(noise(0.9), 1800, 6000) * np.hanning(secs(0.9)), w('l10', 2), 0.04, -0.2)
for k, t in enumerate([ls('l11'), w('l11', 2), w('l11', 2) + 0.36]):
    music.add(dong(51 - k * 2), t, 0.26 + 0.05 * k)
ONE = w('l11', 4)
music.add(reverse_swell(0.5), ONE - 0.5, 0.15)
music.add(ov(dong(43), soft_kick(0.8, 52, 24)), ONE, 0.38)                 # ...one.
# then: silence, a held breath

# ================= 12. the fireworks went off =================
F0 = ls('l12')
for k, t in enumerate([RESUME + 0.45, RESUME + 0.9, RESUME + 1.3, RESUME + 1.8, RESUME + 2.4, RESUME + 3.0]):
    sfx.add(whistle(0.7, 40 + k), t - 0.75, 0.06, 0.3 * ((k % 3) - 1))
    (sfx if t < w('l12', 4) else muff).add(boom(30 + k, far=t >= w('l12', 4)), t, 0.6 if t < w('l12', 4) else 0.7, 0.3 * ((k % 3) - 1))
amb.add(wind(w('l12', 4) - F0, 420), F0, 0.04)
amb.add(cheer(2.8, 9), w('l12', 6) - 0.1, 0.2)                            # "cheered"
muff.add(crowd(ls('l15') - w('l12', 6), 11), w('l12', 6) + 1.0, 0.07)
sfx.add(horn(0.7, 560, 7), w('l12', 6) + 0.3, 0.12, 0.3)
sfx.add(horn(0.6, 640, 8), w('l12', 7) + 0.1, 0.09, -0.3)
music.add(pad([midi(nm('F3')), midi(nm('A3')), midi(nm('C4')), midi(nm('F4'))], ls('l13') - F0, 2000, 0.3, 0.4, voices=4), F0, 0.07)
auld(F0 + 0.1, ls('l13') - 0.2, 0.3, 0.2, start=0, pan=0.3)

# ================= 13-14. except Max =================
X0 = ls('l13')
music.add(reverse_swell(0.5), w('l13', 1) - 0.5, 0.2)
music.add(sting(41), w('l13', 1) + 0.02, 0.5)                               # "Max"
music.add(drone(43.65, ls('l15') - X0 + 0.5, 0.2, 0.8, beat=0.6), X0, 0.3)
amb.add(ring(ls('l15') - X0, 5600), X0 + 0.2, 0.012)
heartbeat(w('l14', 0), ls('l15') - 0.2, 0.22, 0.8)
music.add(ov(soft_kick(0.6, 56, 26), sine(midi(nm('F1')), 1.2, 0.01, 1.0) * 0.4), w('l14', 3), 0.32)   # "frozen"

# ================= 15. still standing there =================
Y0 = ls('l15')
amb.add(birds(ls('l16') - Y0, seed=12) * 0.4, Y0, 0.02)
for t in np.arange(Y0 + 0.1, ls('l16'), 1.0):
    sfx.add(tick() * 0.6, t, 0.1, -0.2)
for k, t in enumerate(np.arange(Y0 + 0.3, w('l15', 7) - 0.1, 0.35)):
    sfx.add(swish(60 + k), t, 0.05, 0.25)                                    # Grandma's duster
music.add(pad([midi(nm('F3')), midi(nm('G#3')), midi(nm('C4'))], ls('l16') - Y0, 900, 1.0, 0.8), Y0, 0.12)
auld(Y0 + 0.1, ls('l16') - 0.2, 0.5, 0.22, minor=True, detune=0.012, bass=False, start=0)
music.add(ov(soft_kick(0.5, 58, 28), sine(midi(nm('C3')), 1.2, 0.01, 0.9) * 0.3), w('l15', 9), 0.3)   # "horn"
sfx.add(horn(0.35, 330, 11) * np.linspace(1, 0.2, secs(0.35)), w('l15', 9) + 0.35, 0.035, 0.1)       # a tiny deflated toot

# ================= 16-17. every year =================
N0 = ls('l16')
muff.add(crowd(D - N0, 21), N0, 0.1)
for k, (t, f) in enumerate([(N0, 880), (w('l16', 3), 880), (w('l16', 6), 880), (ls('l17'), 880), (w('l17', 3), 880), (w('l17', 7) - 0.06, 1175)]):
    sfx.add(beep(f, 0.22), t, 0.09, 0.1)
for t in [N0 + 0.8, N0 + 2.1, N0 + 3.4]:
    muff.add(boom(int(t * 5), far=True), t, 0.5)
music.add(pad([midi(nm('F2')), midi(nm('G#2')), midi(nm('C3'))], D - N0, 700, 1.0, 1.0), N0, 0.12)
auld(N0 + 0.05, w('l17', 7), 0.4, 0.2, minor=True, detune=0.02, bass=False, start=14)
music.add(riser(w('l17', 10) - w('l17', 7), 120, 900), w('l17', 7), 0.07)
amb.add(cheer(1.6, 14) * np.linspace(1, 0.4, secs(1.6)), w('l17', 7) + 0.05, 0.1)    # a muffled "ONE!"
EYES = w('l17', 10)
sfx.add(creak(0.5, 31) * 0.7, w('l17', 9) + 0.15, 0.12, 0.0)               # his eyes, sliding
music.add(reverse_swell(0.6), EYES - 0.55, 0.16)
music.add(sting(38), EYES + 0.04, 0.36)
music.add(soft_kick(0.9, 52, 24), EYES + 0.04, 0.4)
music.add(drone(36.7, D - EYES, 0.2, 1.4, beat=0.7), EYES, 0.2)
for j, n in enumerate(['F5', 'C6', 'G#5', 'E5']):
    music.add(music_box(midi(nm(n)) * (1 - 0.02 * j), 2.0, wobble=0.02), le('l17') + 0.2 + j * 0.5, 0.15, 0.3 if j % 2 else -0.3)

# ================= assemble =================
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

# hard cut at the freeze: the party and its music stop dead (silence after "one" too)
gate = np.ones(n)
def cut(t0, t1, fo=0.03):
    i0, i1 = secs(t0), min(n, secs(t1))
    gate[i0:i1] = 0
    f = secs(fo); gate[max(0, i0 - f):i0] *= np.linspace(1, 0, min(f, i0))
cut(FREEZE, RESUME - 0.12)
muffled = sps.sosfilt(sps.butter(2, 520, 'low', fs=SR, output='sos'), muff.buf[:n], axis=0)
mus = reverb(music.buf[:n], wet=0.28, length=2.2, decay=2.6)[:n]
fx = reverb(sfx.buf[:n], wet=0.2, length=1.4, decay=3.4)[:n]
am = amb.buf[:n]
pm = reverb(pmus.buf[:n], wet=0.28, length=2.2, decay=2.6)[:n] * gate[:, None]
pt = reverb(party.buf[:n], wet=0.15, length=1.2, decay=3.4)[:n] * gate[:, None]
bed = mus * 0.5 + pm * 0.5 + am * 0.6 + pt * 0.6 + muffled * gate[:, None] * 0.9
out = bed * duck[:, None] + fx * 0.8 + to_st(voice, 0) * 0.92
if os.environ.get('STEMS'):
    np.save(f'{B}/stem_bed.npy', (bed * duck[:, None]).mean(1)[::4])
    np.save(f'{B}/stem_fx.npy', (fx * 0.8).mean(1)[::4]); np.save(f'{B}/stem_voice.npy', voice[::4] * 0.92)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
