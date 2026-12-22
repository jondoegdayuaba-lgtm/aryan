"""Score + sound design for "In This Town: The Midnight Ice Cream Truck".

Usage: venv/bin/python audio/mix_icecream.py render/ep/icecream/build
Writes <build>/mix.wav (48 kHz stereo).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/icecream/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

R = np.random.default_rng(11)

# ---------------- local sounds ----------------
MEL = ['G5', 'E5', 'G5', 'C6', 'B5', 'G5', 'E5', 'G5', 'A5', 'F5', 'A5', 'D6', 'C6', 'B5', 'G5', None,
       'E5', 'G5', 'C6', 'E6', 'D6', 'C6', 'A5', 'C6', 'B5', 'G5', 'F5', 'D5', 'C5', None, None, None]
BASS = ['C3', 'E3', 'F3', 'G3', 'C3', 'A2', 'G2', 'C3']


def jingle(step=0.25, trans=0, notes=32, wob=0.004, sour=0.0, bass=0.5, start=0):
    """The truck's tune (original), as a mono signal."""
    dur = notes * step + 2.5
    m = Mix(dur)
    for k in range(notes):
        n = MEL[(start + k) % 32]
        tt = k * step
        if n:
            f = midi(nm(n) + trans) * 2 ** (sour * R.uniform(-1, 1) / 12)
            m.add(ov(music_box(f, 1.5, wob) * 0.7, bell(f * 2, 0.5) * 0.12), tt, 0.5, 0)
        if bass and (start + k) % 2 == 0:
            b = BASS[((start + k) // 4) % 8]
            m.add(pluck(midi(nm(b) + trans), 0.5, 0.3), tt, bass * (0.9 if (start + k) % 4 == 0 else 0.55), 0)
    return m.buf[:secs(dur)].mean(1)


def speaker(x):
    """Tinny truck loudspeaker."""
    y = bp(x, 350, 4200, 2)
    return np.tanh(y * 2.2) / 2.2


def coin(seed=0):
    r = np.random.default_rng(seed)
    f0 = 2600 + r.uniform(-300, 300)
    t = tvec(0.5)
    x = np.zeros_like(t)
    for ratio, amp, dk in ((1, 1, 9), (1.48, 0.6, 12), (2.31, 0.5, 16), (3.73, 0.3, 22)):
        x += amp * np.sin(2 * np.pi * f0 * ratio * t + r.uniform(0, 6)) * np.exp(-dk * t)
    click = hp(r.normal(0, 1, len(t)), 3000) * np.exp(-t * 300)
    # little second bounce
    x2 = np.zeros_like(x)
    o = secs(0.09)
    x2[o:] = x[:-o] * 0.35
    return fade((x + x2) * 0.5 + click * 0.4, 0.001, 0.05)


def sweep_noise(d, f0, f1, q=4.0, seed=0):
    """Band-passed noise whose centre glides f0 -> f1 (log)."""
    r = np.random.default_rng(seed)
    n = secs(d)
    x = r.normal(0, 1, n)
    out = np.zeros(n)
    blk = 256
    zi = None
    for i in range(0, n, blk):
        fc = f0 * (f1 / f0) ** (i / n)
        lo, hi = fc / (1 + 1 / q), fc * (1 + 1 / q)
        sos = sps.butter(2, [lo, min(hi, SR / 2 - 100)], 'bandpass', fs=SR, output='sos')
        if zi is None:
            zi = np.zeros((sos.shape[0], 2))
        out[i:i + blk], zi = sps.sosfilt(sos, x[i:i + blk], zi=zi)
    return out


def glide(f0, f1, d, wave='sine'):
    t = tvec(d)
    f = f0 * (f1 / f0) ** (t / d)
    ph = np.cumsum(f) / SR
    if wave == 'sine':
        return np.sin(2 * np.pi * ph)
    return 2 * (ph - np.floor(ph + 0.5))


def drip(f=700, seed=0):
    r = np.random.default_rng(seed)
    f = f * r.uniform(0.8, 1.25)
    d = 0.14
    t = tvec(d)
    x = glide(f, f * 2.3, d) * np.exp(-t * 38)
    return fade(x, 0.001, 0.01)


def slurp(d=0.45):
    x = sweep_noise(d, 700, 2600, 3.0, 3)
    t = tvec(d)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7
    wet = ov(drip(500, 1) * 0.5, np.zeros(secs(0.25)))
    y = x * env * 0.25
    y[:len(wet)] += wet * 0.4
    return fade(y, 0.01, 0.05)


def melt(d=1.8):
    t = tvec(d)
    s = glide(420, 95, d, 'saw')
    s = lp(s, 900) * np.exp(-t * 0.6) * np.clip(t / 0.05, 0, 1)
    goo = lp(R.normal(0, 1, len(t)), 300) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * np.exp(-t * 1.2)
    return fade(s * 0.45 + goo * 1.2, 0.01, 0.3)


def scrape(d=0.35):
    t = tvec(d)
    return sweep_noise(d, 4500, 1800, 2.5, 9) * np.sin(np.pi * t / d) * 0.6


def plop():
    t = tvec(0.25)
    return glide(320, 70, 0.25) * np.exp(-t * 18) + lp(R.normal(0, 1, len(t)), 500) * np.exp(-t * 40) * 0.5


def thunk():
    return ov(soft_kick(0.35, 160, 55) * 0.9, muffled_knock(3) * 0.8, lp(R.normal(0, 1, secs(0.08)), 1800) * np.exp(-tvec(0.08) * 60) * 0.4)


def hum(d):
    t = tvec(d)
    x = sum(np.sin(2 * np.pi * 60 * h * t) / h for h in (1, 2, 3, 5))
    return lp(x, 400) * (1 + 0.1 * np.sin(2 * np.pi * 0.7 * t))


def step_sound(seed=0):
    r = np.random.default_rng(seed)
    t = tvec(0.14)
    body = soft_kick(0.14, 150 * r.uniform(0.9, 1.1), 70)
    grit = hp(r.normal(0, 1, len(t)), 1500) * np.exp(-t * 90) * 0.25
    return body * 0.7 + grit


def rustle(d=0.6, seed=0):
    r = np.random.default_rng(seed)
    n = secs(d)
    x = hp(r.normal(0, 1, n), 2500)
    env = np.zeros(n)
    for _ in range(int(d * 22)):
        c = r.integers(0, n - secs(0.03))
        env[c:c + secs(0.03)] += np.hanning(secs(0.03)) * r.uniform(0.3, 1.0)
    return x * env * 0.5


# ---------------- timing ----------------
NIGHT1 = ls('l06') - 0.2           # "Last night..." tension begins
MUSIC_FWD = w('l07', 3)            # "we heard the music"
BACKWARDS = ls('l08')              # "But it was playing backwards"
MAN = ls('l09')
YOU = w('l13', 0)
STOP = ls('l14')
RAN = w('l22', 1)
DOOR = w('l22', 2) + (ls('l23') - w('l22', 2)) * 0.93
MORNING = ls('l23') - 0.15
LEO = w('l25', 2)
TONIGHT = ls('l26')
HORN_SHOT = w('l26', 3)

music = Mix(D)
sfx = Mix(D)
amb = Mix(D)

# ---------- 1. intro: the truck's tune, cheerful with a sour edge ----------
j = jingle(0.25, 0, 48, 0.004, 0.0, 0.5)
intro_len = NIGHT1 - 0.0
jj = speaker(j)[:secs(intro_len)]
env = np.ones(len(jj)); fo = secs(1.2); env[-fo:] = np.linspace(1, 0, fo)
music.add(jj * env * 0.9 + j[:len(jj)] * env * 0.25, 0.0, 0.5)
music.add(pad([midi(nm('C3')), midi(nm('G3'))], intro_len + 0.5, 900, 1.5, 1.2), 0, 0.07)
amb.add(crickets(3.6, seed=3), 0, 0.03)
# the clock strikes twelve
sfx.add(tick(), w('l01', 9) - 0.05, 0.3, 0.2)
music.add(reverb(to_st(bell(midi(nm('C3')), 3.5)), wet=0.4, length=2.0, decay=2.0)[:, 0], w('l01', 10), 0.2)
# "Never go alone": a little dip of dread
music.add(sting(48)[:secs(1.0)] * 0.3, w('l03', 0), 0.12)
music.add(drone(55, 1.6, 0.3, 0.8), ls('l03'), 0.15)
# coins on the counter
for i in range(4):
    sfx.add(coin(i), w('l04', 1 + i) + 0.16, 0.28, -0.3 + 0.2 * i)
# "never, ever" accents
music.add(soft_kick() * 0.6, w('l05', 1), 0.3)
music.add(soft_kick() * 0.6, w('l05', 2), 0.35)
music.add(bell(midi(nm('F#5')), 1.4), w('l05', 5), 0.1, 0.2)   # "flavor" - an off note

# ---------- 2. last night: tension ----------
music.add(drone(55, MUSIC_FWD - NIGHT1 + 1.0, 1.2, 0.8), NIGHT1, 0.45)
music.add(pad([midi(nm('A2')), midi(nm('C3')), midi(nm('E3'))], MUSIC_FWD - NIGHT1 + 0.8, 700, 2.0, 1.0), NIGHT1, 0.2)
amb.add(crickets(MAN - NIGHT1 + 2, seed=4), NIGHT1, 0.035)
amb.add(wind(MAN - NIGHT1, 450), NIGHT1, 0.05)
hi = sine(midi(nm('E6')), MUSIC_FWD - NIGHT1, 1.5, 1.0) * (1 + 0.004 * np.sin(2 * np.pi * 5 * tvec(MUSIC_FWD - NIGHT1)))
music.add(hi, NIGHT1 + 0.3, 0.05, 0.4)
# midnight: headlights + a single bell
music.add(bell(midi(nm('A3')), 2.2), w('l07', 2), 0.18)
music.add(reverse_swell(0.9), MUSIC_FWD - 0.9, 0.12)

# ---------- 3. the music... playing backwards ----------
fwd = speaker(jingle(0.25, 0, 6, 0.006, 0.15, 0.35))
fwd = fwd[:secs(BACKWARDS - MUSIC_FWD + 0.15)]
fwd *= np.linspace(0.6, 1, len(fwd))
music.add(fwd, MUSIC_FWD, 0.5, 0.25)
# reversed: render the tune and flip it; slow it down and wobble it
rev = jingle(0.3, -1, 28, 0.012, 0.3, 0.4, start=4)[:secs(25 * 0.3 + 0.9)][::-1]
rev = sps.resample(rev, int(len(rev) * 1.12))
t = np.arange(len(rev)) / SR
rev = rev * (1 + 0.05 * np.sin(2 * np.pi * 0.35 * t))
REV_END = YOU - 0.05
rev = rev[:secs(REV_END - BACKWARDS)]
renv = np.ones(len(rev)); a = secs(0.15); renv[:a] = np.linspace(0, 1, a)
# quieter under the vendor lines, grows towards the reveal
tt = BACKWARDS + np.arange(len(rev)) / SR
renv *= np.interp(tt, [BACKWARDS, MAN, ls('l11'), ls('l12'), REV_END - 0.6, REV_END - 0.02, REV_END],
                  [1.0, 0.7, 0.5, 0.6, 0.9, 0.9, 0.0])
music.add(speaker(rev) * renv * 0.8 + rev * renv * 0.3, BACKWARDS, 1.1, -0.15)

# ---------- 4. the man, the smile, the menu ----------
music.add(drone(41.2, YOU - MAN + 0.3, 1.0, 0.1, beat=0.3), MAN, 0.5)
music.add(shimmer(1.6, 2093), w('l09', 5) - 0.1, 0.08)          # "huge smile" glint
music.add(sting(45)[:secs(1.6)] * 0.6, w('l10', 2), 0.45)        # "way too huge"
music.add(soft_kick(0.5, 70, 30), w('l10', 2), 0.5)
hb = ls('l11') + 0.2
while hb < YOU - 1.0:
    music.add(soft_kick(0.3, 90, 40), hb, 0.35)
    music.add(soft_kick(0.3, 80, 38), hb + 0.22, 0.22)
    hb += 0.9 if hb < ls('l12') else 0.68
music.add(pluck(midi(nm('E4')), 0.6, 0.7), w('l11', 10), 0.25, 0.2)  # "bottom"
music.add(riser(YOU - w('l12', 5), 150, 2600), w('l12', 5), 0.12)
music.add(reverse_swell(1.0), YOU - 1.0, 0.3)
# YOU.
music.add(sting(45), YOU, 1.0)
music.add(soft_kick(0.9, 60, 25), YOU, 0.85)
sfx.add(whoosh(0.5), YOU - 0.12, 0.25)

# ---------- 5. Leo orders it ----------
music.add(drone(55, ls('l16') - STOP + 0.5, 0.6, 1.0, beat=0.35), STOP, 0.45)
music.add(pad([midi(nm('A2')), midi(nm('A#2')), midi(nm('E3'))], ls('l16') - STOP, 800, 1.0, 1.0), STOP, 0.16)
music.add(bell(midi(nm('D#5')), 1.6), w('l14', 10), 0.14, 0.2)   # "that one"
# the man laughed: descending music-box "ha-ha-ha-ha" + low plucks
for k, n in enumerate(['E5', 'D#5', 'D5', 'C#5', 'C5']):
    music.add(music_box(midi(nm(n)), 0.7, 0.01), w('l15', 2) + k * 0.12, 0.22, 0.3 * (-1) ** k)
    music.add(pluck(midi(nm(n) - 24), 0.35, 0.4), w('l15', 2) + k * 0.12, 0.25)
sfx.add(whoosh(0.4), w('l15', 4) - 0.1, 0.25, -0.2)             # hands him the cone
sfx.add(pop(), w('l15', 7) + 0.05, 0.18)
# Leo's face on the cone
music.add(reverse_swell(0.6), w('l16', 2) - 0.6, 0.16)
music.add(sting(50)[:secs(1.4)] * 0.5, w('l16', 2), 0.4)
music.add(music_box(midi(nm('C6')), 1.6, 0.02), w('l16', 3), 0.1, -0.2)

# ---------- 6. lick, melt, scoop, freezer ----------
LICK = w('l17', 3)
sfx.add(slurp(0.45), LICK - 0.05, 0.55, 0.1)
music.add(drone(41.2, ls('l21') - LICK + 0.4, 0.8, 0.6, beat=0.45), LICK, 0.5)
music.add(pad([midi(nm('D3')), midi(nm('F3')), midi(nm('G#3'))], ls('l21') - LICK, 700, 1.2, 1.0), LICK + 0.2, 0.18)
MELT = w('l18', 4)
sfx.add(melt(2.2), MELT - 0.3, 0.32)
music.add(glide(midi(nm('E5')), midi(nm('E4')), 1.6) * np.exp(-tvec(1.6) * 1.2) * 0.4, MELT - 0.2, 0.12, 0.2)
for k in range(14):
    tt = MELT + 0.2 + k * 0.22 + R.uniform(-0.05, 0.05)
    sfx.add(drip(650, k), tt, 0.18 + 0.1 * R.uniform(), R.uniform(-0.5, 0.5))
SCOOP = w('l20', 2)
sfx.add(scrape(0.35), SCOOP - 0.05, 0.4, -0.1)
sfx.add(plop(), SCOOP + 0.32, 0.4)
sfx.add(whoosh(0.5), w('l20', 5) + 0.05, 0.22, -0.3)
FZ0 = w('l20', 5)
FZ = ls('l21') - FZ0
sfx.add(plop(), FZ0 + FZ * 0.45, 0.45, -0.2)                       # into the tub
sfx.add(lp(rustle(0.6, 4), 3000), FZ0 + FZ * 0.6, 0.2, -0.2)       # lid sliding
sfx.add(thunk(), FZ0 + FZ * 0.95, 0.45, -0.2)                        # lid shut
amb.add(hum(3.2), FZ0, 0.05)
music.add(wind(1.6, 1500), FZ0 + 0.2, 0.06)                         # cold air

# ---------- 7. "and for you?" ----------
music.add(drone(55, RAN - ls('l21') + 0.2, 0.4, 0.2, beat=0.2), ls('l21'), 0.5)
music.add(pad([midi(nm('A2')), midi(nm('C3')), midi(nm('D#3'))], RAN - ls('l21'), 900, 0.8, 0.2), ls('l21'), 0.2)
music.add(reverse_swell(0.8), w('l21', 9) - 0.8, 0.25)
music.add(sting(48), w('l21', 9), 0.75)
music.add(music_box(midi(nm('G5')), 1.2, 0.03), w('l21', 7), 0.12, 0.2)

# ---------- 8. I ran ----------
sfx.add(whoosh(0.5), RAN - 0.2, 0.35)
music.add(riser(DOOR - RAN, 180, 2200), RAN, 0.12)
st = RAN - 0.05
k = 0
while st < DOOR - 0.25:
    far = 1.0 if st < w('l22', 2) else np.interp(st, [w('l22', 2), DOOR], [0.8, 0.35])
    sfx.add(step_sound(k), st, 0.32 * far, -0.25 if k % 2 else 0.25)
    st += 0.23
    k += 1
# pulse under the run
p = RAN
while p < DOOR - 0.2:
    music.add(soft_kick(0.25, 95, 45), p, 0.3)
    p += 0.46
sfx.add(slam(), DOOR, 0.6)
music.add(soft_kick(0.8, 60, 25), DOOR, 0.6)

# ---------- 9. morning ----------
amb.add(birds(TONIGHT - MORNING + 0.3, seed=6), MORNING, 0.035, 0.3)
music.add(pad([midi(nm('C3')), midi(nm('G3')), midi(nm('E4'))], LEO - MORNING, 1400, 1.5, 1.0), MORNING, 0.07)
slow = jingle(0.42, -12, 12, 0.008, 0.05, 0.0, start=16)
music.add(slow[:secs(LEO - MORNING - 0.4)] * np.linspace(1, 0.6, secs(LEO - MORNING - 0.4)), MORNING + 0.3, 0.35, 0.15)
sfx.add(creak(0.7, 8), w('l23', 6) - 0.2, 0.25, 0.2)               # mailbox flap
sfx.add(rustle(0.7, 1), w('l23', 5), 0.12)                          # paper
sfx.add(rustle(0.4, 2), ls('l24'), 0.08)
music.add(bell(midi(nm('E5')), 1.4), w('l24', 6), 0.1)             # "bottom"
music.add(reverse_swell(0.9), LEO - 0.9, 0.25)
music.add(sting(45), LEO, 0.8)
music.add(soft_kick(0.9, 60, 25), LEO, 0.7)

# ---------- 10. tonight... the music again ----------
amb.add(crickets(D - TONIGHT + 0.4, seed=7), TONIGHT - 0.2, 0.035)
music.add(drone(55, D - TONIGHT + 0.3, 1.0, 1.5), TONIGHT - 0.2, 0.45)
endj = jingle(0.28, -1, 22, 0.01, 0.25, 0.35, start=0)
endj = speaker(endj)
seg = endj[:secs(D - TONIGHT + 0.2)]
tt = TONIGHT + np.arange(len(seg)) / SR
seg = seg * np.interp(tt, [TONIGHT, HORN_SHOT, D - 1.2, D], [0.15, 0.6, 1.0, 0.0])
music.add(lp(seg, 2500), TONIGHT, 0.6, 0.3)
music.add(music_box(midi(nm('C#6')), 2.0, 0.03), D - 1.05, 0.14)

# ---------- assemble ----------
v, vsr = sf.read(f'{B}/narration.wav')
if v.ndim > 1: v = v.mean(1)
v = sps.resample_poly(v, SR // vsr, 1) if vsr != SR else v
n = secs(D) + SR // 2
voice = np.zeros(n); voice[:min(n, len(v))] = v[:n]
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
    np.save(f'{B}/stem_fx.npy', fx.mean(1)[::4] * 0.8); np.save(f'{B}/stem_voice.npy', voice[::4] * 0.92)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
