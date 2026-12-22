"""Score + sound design for "In This Town: One Second Late" (the mirror episode).

Usage: venv/bin/python audio/mix_mirror.py render/ep/mirror/build
Writes <build>/mix.wav (48 kHz stereo).
The musical idea: every phrase has a quiet echo exactly one second late, panned to the
other side, like the reflection. Near the end the echo comes one second EARLY.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/mirror/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
R = np.random.default_rng(21)

# waltz in D major with a lydian G#
WALTZ = ['F#5', 'A5', 'D6', 'C#6', 'A5', 'F#5', 'G#5', 'B5', 'E6', 'D6', 'B5', 'G#5',
         'A5', 'C#6', 'F#6', 'E6', 'C#6', 'A5', 'B5', 'G#5', 'E5', 'A5', None, None]
WBASS = ['D3', 'E3', 'F#3', 'A2']


def waltz(beats, beat=0.62, trans=0, wob=0.004, bass=0.5):
    m = Mix(beats * beat + 2.5)
    for k in range(beats):
        n = WALTZ[k % len(WALTZ)]
        tt = k * beat
        if n:
            f = midi(nm(n) + trans)
            m.add(ov(music_box(f, 1.6, wob) * 0.7, bell(f * 2, 0.6) * 0.1), tt, 0.5)
        if bass and k % 3 == 0:
            b = WBASS[(k // 6) % 4]
            m.add(pluck(midi(nm(b) + trans), 0.9, 0.3), tt, bass)
        elif bass:
            m.add(pluck(midi(nm(WBASS[(k // 6) % 4]) + trans + 7), 0.35, 0.5), tt, bass * 0.35)   # 'um-pa-pa' fifths
    return m.buf.mean(1)


def with_echo(x, delay=1.0, gain=0.38, mus=None, t0=0.0, pan=0.0):
    """Add x at t0 and its 'reflection' delay seconds later (delay < 0: the echo comes first)."""
    mus.add(x, t0, 1.0, pan)
    e = lp(x, 3500)
    mus.add(e, t0 + delay, gain, -pan)


music = Mix(D)
sfx = Mix(D)
amb = Mix(D)

NIGHT = ls('l06') - 0.2
MOM0 = ls('l12')
MORNING = ls('l18') - 0.2
KITCHEN = ls('l19')
BATH2 = ls('l22')

# ---------- 1. day: a gentle waltz with a late echo ----------
intro = waltz(int((NIGHT - 0.3) / 0.62), 0.62, 0, 0.004, 0.45)
intro = intro[:secs(NIGHT + 0.6)]
env = np.ones(len(intro)); fo = secs(1.0); env[-fo:] = np.linspace(1, 0, fo)
# drop the music out for "There's only one rule."
tt = np.arange(len(intro)) / SR
env *= np.interp(tt, [0, ls('l04') - 0.3, ls('l04'), ls('l05') - 0.2, ls('l05') + 0.6, 99], [1, 1, 0.25, 0.25, 0.85, 0.85])
with_echo(intro * env * 0.6, 1.0, 0.36, music, 0.0, 0.25)
music.add(pad([midi(nm('D3')), midi(nm('A3')), midi(nm('F#4'))], NIGHT, 1300, 1.5, 1.0), 0, 0.06)
amb.add(birds(NIGHT, seed=3), 0, 0.02, 0.3)
# mirror "glints" on each wave and its late copy
for t0 in (w('l01', 3) + 0.3, w('l02', 1)):
    music.add(shimmer(0.9, 2637), t0, 0.06, -0.3)
    music.add(shimmer(0.9, 2637), t0 + 1.0, 0.05, 0.3)
music.add(bell(midi(nm('D4')), 2.0), ls('l04'), 0.16)                     # "only one rule"
sfx.add(rustle(0.35, 4), ls('l04') + 0.1, 0.08, 0.3)
music.add(reverse_swell(0.9), w('l05', 4) - 0.9, 0.18)                  # "moves first"
music.add(sting(50)[:secs(1.2)] * 0.5, w('l05', 5), 0.3)
music.add(pad([midi(nm('D3')), midi(nm('D#3')), midi(nm('A3'))], 2.4, 900, 0.5, 1.0), w('l05', 3), 0.12)
COVER1 = w('l05', 6) + 0.3 * (ls('l06') - w('l05', 6))
sfx.add(cloth(0.5, 1), COVER1 - 0.45, 0.45)
for k in range(4):
    sfx.add(step_sound(k, soft=True), w('l05', 6) + 0.55 * (ls('l06') - w('l05', 6)) + k * 0.38, 0.22, 0.2 if k % 2 else -0.2)

# ---------- 2. night: brushing, drips, the smile ----------
music.add(drone(55, MOM0 - NIGHT + 0.5, 1.5, 0.5), NIGHT, 0.4)
amb.add(hum(MOM0 - NIGHT, 120) * 0.5, NIGHT, 0.02)
d = NIGHT + 0.4
while d < MOM0 - 0.5:
    sfx.add(drip(1100, int(d * 10)), d, 0.08, -0.2)
    d += 1.35
# brushing scrub
bd = w('l07', 2) - ls('l06')
br = bp(R.normal(0, 1, secs(bd)), 2500, 7000) * (0.25 + 0.75 * np.abs(np.sin(10 * tvec(bd)))) * 0.18
sfx.add(fade(br, 0.05, 0.1), ls('l06'), 0.6, -0.1)
music.add(pad([midi(nm('D3')), midi(nm('F3')), midi(nm('A3'))], 3.5, 800, 2.0, 1.0), ls('l06'), 0.12)
music.add(reverse_swell(1.0), w('l07', 7) - 1.0, 0.25)
music.add(sting(50), w('l07', 8), 0.7)                                    # "smiling"
music.add(shimmer(1.6, 2489), w('l07', 8) + 0.05, 0.08)
hb = ls('l08') + 0.1
while hb < ls('l10') - 0.3:
    music.add(soft_kick(0.3, 90, 40), hb, 0.35)
    music.add(soft_kick(0.3, 80, 38), hb + 0.22, 0.22)
    hb += 0.9 if hb < ls('l09') + 1.5 else 0.7
sfx.add(tick(), w('l09', 4) + 0.15, 0.2, -0.2)                          # brush set down
music.add(riser(ls('l10') - w('l09', 6), 150, 2400), w('l09', 6), 0.12)
KN = [w('l10', 2), w('l10', 2) + 0.36, w('l10', 2) + 0.72]
for i, k in enumerate(KN):
    sfx.add(glass_knock(i), k, 0.75, -0.1)
    music.add(soft_kick(0.5, 70, 30), k, 0.45)
music.add(sting(48), w('l11', 2), 0.8)                                    # "inside"
DROP = ls('l11') + 0.3 * (ls('l12') - ls('l11'))
for k, dt in enumerate([0, 0.16, 0.27]):
    sfx.add(tick() * (1 - 0.3 * k), DROP + dt, 0.3, -0.3)
for k in range(3):
    sfx.add(step_sound(10 + k), ls('l11') + k * 0.2, 0.3, 0.2 if k % 2 else -0.2)

# ---------- 3. mom's room ----------
for k in range(6):
    sfx.add(step_sound(20 + k), ls('l12') + 0.05 + k * 0.21, 0.35, 0.25 if k % 2 else -0.25)
music.add(drone(41.2, MORNING - MOM0 + 0.2, 1.0, 1.0, beat=0.3), MOM0, 0.5)
music.add(pad([midi(nm('A2')), midi(nm('C3')), midi(nm('D#3'))], MORNING - MOM0 - 0.5, 700, 2.0, 1.2), MOM0 + 0.5, 0.18)
amb.add(wind(MORNING - MOM0, 400), MOM0, 0.06)
for k in range(int((MORNING - MOM0) / 1.0)):
    sfx.add(tick() * 0.6, ls('l13') + k * 1.0, 0.08, 0.5)
sfx.add(creak(0.6, 9), w('l14', 2), 0.22, -0.2)                         # the head turns
music.add(reverse_swell(0.8), w('l14', 6) - 0.8, 0.22)
music.add(sting(45), w('l14', 6), 0.7)                                    # "looked right at me"
music.add(shimmer(1.4, 1976), w('l14', 5), 0.08, 0.2)
music.add(bell(midi(nm('A#4')), 2.2), w('l15', 1), 0.12)                 # "didn't"
# the whisper: the narrator's own words, turned into a whisper, then again one second late
v24, vsr = sf.read(f'{B}/narration.wav')
if v24.ndim > 1: v24 = v24.mean(1)
v48 = sps.resample_poly(v24, SR // vsr, 1) if vsr != SR else v24
a0, a1 = w('l16', 2) - 0.05, L['l16']['e'] + 0.1
wh = whisperize(v48[secs(a0):secs(a1)], seed=3)
wh = wh / (np.abs(wh).max() + 1e-9)
music.add(reverb(to_st(wh, -0.4), wet=0.5, length=2.0, decay=2.5)[:, 0] * 0.6, a0 + 1.0, 0.09, -0.5)
music.add(reverb(to_st(wh, 0.4), wet=0.5, length=2.0, decay=2.5)[:, 1] * 0.6, a0 + 1.0, 0.09, 0.5)
music.add(sting(50)[:secs(1.5)] * 0.6, w('l16', 5), 0.4)

# covering the mirrors
music.add(drone(55, MORNING - ls('l17') + 0.3, 0.4, 0.8), ls('l17'), 0.35)
sfx.add(cloth(0.5, 2), ls('l17') + 0.55 * (w('l17', 4) - ls('l17')) - 0.4, 0.45, -0.2)
sfx.add(cloth(0.55, 3), w('l17', 4) + 0.4 * (ls('l18') - w('l17', 4)) - 0.45, 0.45, 0.2)

# ---------- 4. morning ----------
amb.add(birds(BATH2 - MORNING + 0.5, seed=8), MORNING, 0.03, 0.3)
mw = waltz(18, 0.7, 0, 0.008, 0.3)
mw = mw[:secs(ls('l20') - MORNING)]
mw *= np.linspace(0.9, 0.5, len(mw))
# now the echo comes a second EARLY
with_echo(mw, -1.0, 0.3, music, MORNING + 1.2, 0.2)
music.add(pad([midi(nm('D3')), midi(nm('A3'))], ls('l20') - MORNING, 1200, 1.0, 1.0), MORNING, 0.06)
sfx.add(sizzle(ls('l20') - KITCHEN + 0.6, 5), KITCHEN - 0.1, 0.1, -0.3)
FL0 = KITCHEN + 0.35 * (ls('l20') - KITCHEN)
FL1 = KITCHEN + 0.7 * (ls('l20') - KITCHEN)
sfx.add(whoosh(0.4), FL0, 0.18, -0.2)
sfx.add(plop(3), FL1, 0.3, -0.2)
music.add(music_box(midi(nm('A5')), 1.2), w('l20', 4), 0.12, 0.3)     # "good morning"
music.add(music_box(midi(nm('D6')), 1.2), w('l20', 5), 0.1, 0.3)
POP = w('l21', 2) - 0.05
music.add(drone(41.2, POP - w('l20', 6) + 0.2, 0.3, 0.1), w('l20', 6), 0.4)
music.add(reverse_swell(0.9), POP - 0.9, 0.3)
music.add(sting(50), POP, 0.9)
music.add(soft_kick(0.9, 60, 25), POP, 0.8)

# ---------- 5. the empty mirror ----------
music.add(drone(55, D - BATH2 + 0.3, 1.0, 1.5), BATH2, 0.45)
music.add(pad([midi(nm('D3')), midi(nm('D#3')), midi(nm('A3'))], D - BATH2, 800, 2.0, 2.0), BATH2, 0.16)
for k in range(6):
    sfx.add(step_sound(30 + k, soft=True), BATH2 + 0.1 + k * 0.33, 0.22, 0.2 if k % 2 else -0.2)
music.add(reverse_swell(1.2), w('l23', 3) - 1.2, 0.25)
music.add(bell(midi(nm('D#4')), 3.0), w('l23', 3), 0.2)
music.add(soft_kick(0.8, 55, 25), w('l23', 3), 0.6)
hb = ls('l24')
while hb < w('l24', 8) - 0.4:
    music.add(soft_kick(0.3, 90, 40), hb, 0.35)
    music.add(soft_kick(0.3, 80, 38), hb + 0.22, 0.22)
    hb += 0.7
music.add(riser(w('l24', 8) - w('l24', 5), 150, 2600), w('l24', 5), 0.12)
music.add(sting(45), w('l24', 8), 0.95)
music.add(soft_kick(1.0, 55, 24), w('l24', 8), 0.85)
music.add(shimmer(2.0, 1760), w('l24', 8) + 0.1, 0.08)
# the waltz's first notes, alone, and their echo one second late
for k, n in enumerate(['F#5', 'A5', 'D6']):
    music.add(music_box(midi(nm(n)) * 0.985, 2.0, 0.02), w('l24', 8) + 1.4 + k * 0.55, 0.1, -0.3)
    music.add(lp(music_box(midi(nm(n)) * 0.985, 2.0, 0.02), 3000), w('l24', 8) + 2.4 + k * 0.55, 0.05, 0.3)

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
fx = reverb(sfx.buf[:n], wet=0.22, length=1.2, decay=4.0)[:n]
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
