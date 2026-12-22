"""Score + sound design for "In This Town: The Quiet Rule".

Usage: venv/bin/python audio/mix_library.py render/ep/library/build
Writes <build>/mix.wav (48 kHz stereo).
"""
import json, os, sys, math
import numpy as np
import soundfile as sf
from scipy import signal as sps
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/library/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D)
sfx = Mix(D)
amb = Mix(D)
ringb = Mix(D)         # the phone: ducked less than the music

# ---- the same light timeline the picture uses ----
def jhash(n):
    s = math.sin(n * 127.1 + 311.7) * 43758.5453
    return s - math.floor(s)

def flick(T, t0, t1, lo=0.1, p=0.45):
    if T < t0 or T > t1: return 1.0
    return lo if jhash(math.floor(T / 0.066)) < p else 1.0

FLICK1 = (w('l01', 7) - 0.02, w('l01', 7) + 0.55)
FLICK2 = (w('l04', 2) - 0.05, ls('l05') - 0.05)
RING = w('l06', 2) - 0.1
TURN = w('l07', 5) - 0.75
OUT = w('l08', 3)
ON = w('l09', 4)
SPINE = w('l14', 5)
ME = w('l17', 6)
LIBC = ME + 0.42                       # cut to the librarian

def light(T):
    if T < ls('l04') - 0.05: return flick(T, *FLICK1)
    if T < ls('l05'): return flick(T, *FLICK2, 0.08, 0.55)
    if T < ls('l08') - 0.05: return 0.85
    if T < ls('l09') - 0.05: return 0.0 if T > OUT else 0.85 * flick(T, OUT - 0.4, OUT, 0.2, 0.5)
    if T < ls('l10') - 0.05: return flick(T, ON - 0.05, ON + 0.3, 0.15, 0.4) if T > ON else 0.0
    if T < ls('l14') - 0.05: return 1.0
    if T < ls('l15') - 0.05: return 0.8 * flick(T, SPINE - 0.05, SPINE + 0.3, 0.3, 0.5)
    if T < LIBC: return 0.9
    return 0.75 * flick(T, D - 1.6, D, 0.2, 0.5)

FLICKS = [FLICK1, (FLICK2[0], FLICK2[1]), (OUT - 0.4, OUT), (ON - 0.05, ON + 0.3), (SPINE - 0.05, SPINE + 0.3), (D - 1.6, D)]

# ---- instruments ----
def shush(d=1.0, seed=0, lo=1800, hi=7000):
    r = np.random.default_rng(seed)
    n = secs(d)
    t = np.arange(n) / n
    x = bp(r.normal(0, 1, n), lo, hi)
    env = np.minimum(1, t / 0.15) * np.exp(-np.maximum(0, t - 0.5) * 5)
    return fade(x * env, 0.02, 0.15)

def thud(f0=90, f1=34, d=0.8):
    return ov(soft_kick(d, f0, f1), lp(noise(0.25), 400) * 0.5)

def heartbeat(t0, t1, gain=0.3, period=0.85):
    t = t0
    while t < t1:
        sfx.add(soft_kick(0.25, 72, 40), t, gain)
        sfx.add(soft_kick(0.2, 66, 38), t + 0.17, gain * 0.7)
        t += period

def buzz(d, f=120):
    t = tvec(d)
    x = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * 2 * t) * 0.3
    return bp(x, 250, 3200)

def relay():                           # the big switch: lights go out / come on
    return ov(thud(80, 32, 0.7), tick() * 0.5)

def ringtone_phrase():
    seq = ['C6', 'G5', 'E6', 'G5', 'C6', 'G5', 'D6', 'G5']
    out = np.zeros(secs(1.25))
    for j, n in enumerate(seq):
        f = midi(nm(n))
        x = ov(pluck(f, 0.3, 0.85), sine(f * 2, 0.18, 0.003, 0.1) * 0.25)
        i = secs(j * 0.11)
        k = min(len(x), len(out) - i); out[i:i + k] += x[:k]
    return out

def vibe(d):                           # phone buzzing on a wooden table
    t = tvec(d)
    x = np.sin(2 * np.pi * 165 * t) + 0.5 * np.sign(np.sin(2 * np.pi * 330 * t))
    return lp(x, 900) * 0.5

def neck(seed=0, d=0.34):
    return ov(lp(creak(d, seed), 2400) * 0.8, hp(noise(0.03), 2000) * 0.4)

def crack(seed=0):
    r = np.random.default_rng(seed)
    n = secs(0.12); x = np.zeros(n)
    for c in r.integers(0, n - 200, 6): x[c:c + 120] += r.normal(0, 1, 120) * np.hanning(120)
    return bp(x, 900, 6000)

# Original lullaby for the library (A minor). (note, steps)
LULL = [('A4', 1), ('E5', 1), ('D5', 1), ('C5', 1), ('B4', 1), ('C5', 1), ('A4', 2),
        ('F4', 1), ('C5', 1), ('B4', 1), ('A4', 1), ('G#4', 1), ('A4', 1), ('E4', 2)]

def lullaby(t0, t1, step=0.42, gain=0.3, detune=0.0, box=True, pan=0.25, start=0, bass=True):
    k, t = start, t0
    while t < t1:
        n, b = LULL[k % len(LULL)]
        f = midi(nm(n)) * (1 + detune * math.sin(k * 1.9))
        if box: music.add(music_box(f, 1.6, wobble=0.004 + abs(detune)), t, gain * 0.45, pan if k % 2 else -pan)
        else: music.add(bell(f, 1.4) * 0.6, t, gain * 0.4, pan if k % 2 else -pan)
        if bass and k % 4 == 0:
            bn = ['A2', 'F2', 'D2', 'E2'][(k // 4) % 4]
            music.add(pluck(midi(nm(bn)), 1.4, 0.25), t, gain * 0.45)
        t += b * step
        k += 1

# ================= ambience: room tone, hum, clock =================
amb.add(lp(noise(D + 1), 700) * 0.03, 0, 1.0)
n_all = secs(D) + SR * 2
lev = np.array([light(i / 1000) for i in range(int((D + 2) * 1000))])
lev_s = np.repeat(lev, 48)[:n_all]
lev_s = np.convolve(lev_s, np.ones(240) / 240, mode='same')         # 5 ms smoothing
hm = hum(D + 1, 60)[:n_all]; bz = buzz(D + 1)[:n_all]
m = min(len(hm), len(lev_s))
amb.buf[:m] += to_st(hm[:m] * lev_s[:m] * 0.11, 0)
amb.buf[:m] += to_st(bz[:m] * lev_s[:m] * 0.018, 0.1)
# flicker: loud buzz + a click at every switch
fl_gate = np.zeros(m)
for a, b in FLICKS: fl_gate[secs(a):min(m, secs(b))] = 1
sfx.buf[:m] += to_st(bz[:m] * lev_s[:m] * fl_gate * 0.22, 0.15)
for a, b in FLICKS:
    prev = light(a - 0.01)
    for i in range(int(a * 1000), int(b * 1000)):
        cur = light(i / 1000)
        if (cur > 0.5) != (prev > 0.5): sfx.add(tick() * 0.6, i / 1000, 0.18, 0.2)
        prev = cur
# the wall clock: one tick a second
t = 0.4
while t < D - 0.5:
    amb.add(tick(), t, 0.05, 0.5); t += 1.0

# ================= music =================
lullaby(0.15, ls('l05') - 0.05, step=0.42, gain=0.32)
music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'C4']], ls('l05') - 0.2, cutoff=900, a=1.5, r=1.0), 0.1, 0.12)
# froze: everything stops but a thin high tone
music.add(sine(midi(nm('E6')), 3.2, 0.5, 1.0) * 0.6, ls('l05'), 0.05, 0.3)
music.add(drone(55, OUT - ls('l05') + 0.1, 1.5, 0.1, beat=0.4), ls('l05'), 0.16)
music.add(riser(OUT - TURN, 120, 1800), TURN, 0.07)
# lights out: sub + glowing eyes
music.add(soft_kick(1.2, 60, 26), OUT, 0.5)
music.add(drone(41.2, ON - OUT + 0.3, 0.4, 0.3, beat=0.8), OUT + 0.05, 0.22)
music.add(shimmer(1.4, 2640), OUT + 0.25, 0.05)
# back on: the lullaby again, slower and out of tune
lullaby(ON + 0.4, ls('l11') - 0.1, step=0.55, gain=0.26, detune=0.012)
# empty chair: drop
music.add(soft_kick(1.0, 58, 28), w('l11', 4), 0.4)
music.add(drone(49, ls('l14') - w('l11', 4), 1.2, 0.5, beat=0.5), w('l11', 4), 0.18)
music.add(pad([midi(nm(x)) for x in ['A2', 'C3', 'D#3']], 6.0, cutoff=700, a=2.0, r=2.0), ls('l12'), 0.1)
# LEO
music.add(reverse_swell(0.7), SPINE - 0.65, 0.16)
music.add(sting(45), SPINE + 0.02, 0.32)
music.add(soft_kick(0.9, 55, 26), SPINE + 0.02, 0.4)
music.add(drone(36.7, ls('l17') - SPINE, 0.5, 1.0, beat=0.6), SPINE + 0.1, 0.16)
# the drawing: the lullaby on a cracked bell
lullaby(w('l17', 4) - 0.1, ME - 0.1, step=0.3, gain=0.24, detune=0.025, box=False, bass=False)
music.add(reverse_swell(0.6), ME - 0.55, 0.18)
music.add(sting(40), ME + 0.03, 0.38)
music.add(soft_kick(1.0, 52, 24), ME + 0.03, 0.42)
music.add(drone(36.7, D - ME, 0.2, 1.4, beat=0.7), ME, 0.2)
for j, n in enumerate(['E5', 'A5', 'G#5', 'D5']):
    music.add(music_box(midi(nm(n)) * (1 - 0.02 * j), 2.0, wobble=0.02), LIBC + 0.6 + j * 0.5, 0.13, 0.3 if j % 2 else -0.3)

# ================= sfx =================
# readers turning pages at the start
for j, tt in enumerate([0.6, 1.4, 3.9, 6.9, 8.0]):
    sfx.add(rustle(0.45, j), tt, 0.1, (-0.4, 0.3, 0.5, -0.2, 0.2)[j])
sfx.add(shush(0.8, 3, 2200, 6000), w('l01', 9) + 0.15, 0.05, -0.5)          # a far-off "shh"
sfx.add(shush(0.9, 5), w('l05', 10) - 0.15, 0.22, -0.2)                     # the librarian
# the phone
ph = ringtone_phrase()
t = RING
while t < OUT:
    ringb.add(ph, t, 0.32, 0.25); t += 1.2
vb = vibe(OUT - RING)
tt = np.arange(len(vb)) / SR
vb *= (np.sin(2 * np.pi * 1.1 * tt) > -0.3)
ringb.add(fade(vb, 0.01, 0.005), RING, 0.12, 0.25)
# heads turning
offs = [0.15, 0.0, 0.35, 0.25, 0.5, 0.42]
pans = [-0.5, 0.5, -0.4, 0.3, -0.2, 0.4]
for i, o in enumerate(offs):
    sfx.add(neck(i, 0.34), TURN + o, 0.16, pans[i])
sfx.add(neck(9, 0.36), w('l07', 5) - 0.02, 0.22, 0.1)
sfx.add(crack(2), w('l07', 5) + 0.3, 0.28, 0.1)
# out / on
sfx.add(relay(), OUT, 0.5)
sfx.add(relay(), ON, 0.4)
for j, tt in enumerate([ON + 0.5, ON + 0.9, ON + 1.4, ON + 1.9]):
    sfx.add(rustle(0.4, 10 + j), tt, 0.1, (-0.3, 0.4, -0.1, 0.3)[j])
# stamps
for k in range(2):
    sfx.add(ov(knock(False, k), thud(120, 60, 0.3) * 0.5), ls('l10') + 0.483 + 0.967 * k, 0.24, -0.2)
# footsteps
for k in range(5):
    sfx.add(step_sound(k, True), ls('l13') + 0.419 * k, 0.2, -0.3 + 0.1 * k)
# the book slides onto the cart
sfx.add(fade(sweep_noise(1.1, 2400, 700, 3.0, 4), 0.05, 0.2), w('l13', 7), 0.08, -0.1)
sfx.add(knock(False, 7), w('l13', 12) + 0.08, 0.2, -0.1)
# trembling
heartbeat(ls('l15') + 0.1, ls('l16') + 0.2, gain=0.26, period=0.72)
# the book opens, the pages
sfx.add(rustle(0.5, 21), w('l16', 2) - 0.1, 0.16)
sfx.add(rustle(0.7, 22), w('l16', 6), 0.12, 0.2)
# she's right there
sfx.add(shush(1.3, 8, 1600, 6500), LIBC + 0.35, 0.2, 0.0)
sfx.add(shimmer(1.0, 3000), LIBC + 0.3, 0.04)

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
duck2 = 1 - 0.45 * np.repeat(hold, 48)[:n]
mus = reverb(music.buf[:n], wet=0.3, length=2.4, decay=2.6)[:n]
fx = reverb(sfx.buf[:n], wet=0.28, length=1.8, decay=3.0)[:n]
am = amb.buf[:n]
rg = reverb(ringb.buf[:n], wet=0.35, length=2.0, decay=2.8)[:n]
# the ring stops dead when the lights go out (reverb tail included)
i0 = secs(OUT); rg[i0:] = 0
bed = mus * 0.5 + am * 0.6
out = bed * duck[:, None] + rg * duck2[:, None] * 0.34 + fx * 0.8 + to_st(voice, 0) * 0.92
if os.environ.get('STEMS'):
    np.save(f'{B}/stem_bed.npy', (bed * duck[:, None] + rg * duck2[:, None] * 0.34).mean(1)[::4])
    np.save(f'{B}/stem_fx.npy', (fx * 0.8).mean(1)[::4]); np.save(f'{B}/stem_voice.npy', voice[::4] * 0.92)
    np.save(f'{B}/stem_mus.npy', (mus * 0.5 * duck[:, None]).mean(1)[::4]); np.save(f'{B}/stem_am.npy', (am * 0.6 * duck[:, None]).mean(1)[::4]); np.save(f'{B}/stem_rg.npy', (rg * duck2[:, None] * 0.7).mean(1)[::4])
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
