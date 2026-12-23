"""Score + sound design for "POV #2: Day One".

Usage: venv/bin/python audio/mix_pov2.py render/ep/pov2/build
Writes <build>/mix.wav (48 kHz stereo).
The POV theme, "Real Life" (from POV #1), on a sunny whistle for the first day in town. Every NEW RULE! is a rubber
stamp, a ding and a note up the scale. The scenes: the balloon's pop, rain for the lie, a flower popping up and the
bus driver's mower. Then three o'clock: the music stops, the clock ticks, the tower bell... and the floor is lava (an
air horn, the lava rising and bubbling, the theme twice as frantic). Gnome poofs, a sad trombone, and the end card.
The instruments and sounds are the shared ones from the In This Town mixers (mix_tooth.py), plus the lava from Part 18.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/pov2/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

_src = open(os.path.join(HERE, 'mix_tooth.py')).read()
_a = _src.index('# ---- voices for the little extras')
_b = _src.index("# ---- the picture's timeline")
exec(compile(_src[_a:_b], 'mix_tooth.py(shared)', 'exec'), globals())

# the lava, from Part 18's mixer
_lv = open(os.path.join(HERE, 'mix_lava.py')).read()
for name in ('blorp', 'lava_bed', 'lava_rise', 'tower_dong'):
    i = _lv.index(f'def {name}('); j = _lv.index('\ndef ', i + 5)
    exec(compile(_lv[i:j], f'mix_lava.py({name})', 'exec'), globals())

def gnome_poof(seed=0):
    """touch the lava: sizzle, POOF, and a little porcelain 'ting'"""
    d = 0.5; t = tvec(d)
    x = bp(noise(d), 250, 2400) * np.exp(-t * 9) * (1 - np.exp(-t * 300))
    p = ov(x / np.abs(x).max(), pop() * 0.6, soft_kick(0.3, 90, 50) * 0.5)
    return ov(p, pad_to(sizzle(0.5, seed) * 0.35, 0.5), pad_to(bell(2637, 0.9, partials=((1, 1.0, 4), (2.4, 0.4, 7))) * 0.25, 0.9, 0.12))

# ---- "Real Life" (the POV theme): C major, 126 bpm ----
RBEAT = 60 / 126
REAL = [('E5', .5), ('G5', .5), ('C6', 1), ('B5', .5), ('A5', .5), ('G5', 1),
        ('F5', .5), ('A5', .5), ('D6', 1), ('C6', .5), ('B5', .5), ('G5', 1),
        ('E5', .5), ('G5', .5), ('C6', .5), ('E6', .5), ('D6', .5), ('C6', .5), ('B5', .5), ('G5', .5),
        ('A5', .5), ('B5', .5), ('C6', 1), ('G5', .5), ('C6', 1.5)]
REAL_CH = ['C', 'G', 'F', 'G', 'C', 'G', 'F', 'C']
def real(t0, t1, **kw):
    kw.setdefault('lead', 'whistle')
    play2(REAL, REAL_CH, RBEAT, 2, t0, t1, **kw)

tEnd = ls('end') - 0.12
tCard = tEnd + 0.35
t3 = ls('p08') - 0.12
tLava = w('p09', 4)

# ================= the day =================
music.add(reverse_swell(0.8), 0.0, 0.015)
real(0.05, t3, gain=0.06, lead='whistle', drums='light')
real(0.05, t3, gain=0.025, lead='glock', bass=False, comp=False)

# the rules: a stamp, a ding, a note up the scale
RULES = [w('p03', 0), w('p05', 9), w('p06', 10), tLava]
for i, t in enumerate(RULES):
    sfx.add(stamp(i), t - 0.03, 0.05)
    music.add(plus_blip(i), t + 0.02, 0.035)
    music.add(ding(1760 * (1, 1.122, 1.26, 1.335)[i]), t + 0.05, 0.016, 0.2)
    sfx.add(whoosh(0.4), t + 1.65, 0.02, -0.3)     # the emoji flies up into the row
    sfx.add(pop(), t + 1.95, 0.025, -0.4)

# a balloon for "nice shoes"
sfx.add(pop(), w('p03', 0) - 0.05, 0.05, 0.1)
sfx.add(balloon_rub(1), w('p03', 0) + 0.15, 0.025, 0.1)
cascade(sfx, ls('p03') + 0.9, 1.2, 4, 0.02, seed=2, fn=lambda s: balloon_rub(s % 4))
# the lie: a poof of cloud, then rain and a grumble of thunder
sfx.add(poof(1), w('p04', 9) + 0.35, 0.03)
sfx.add(rain_bed(ls('p06') - w('p05', 2) + 0.2, 1), w('p05', 2) - 0.1, 0.025)
sfx.add(thunder(1.6, 2), w('p05', 9) + 0.2, 0.025)
# thank you: a glass, a flower popping up; the bus driver's mower
sfx.add(clink(2600), w('p06', 6) - 0.1, 0.02, 0.2)
appear_fx(w('p06', 9), g=1.0, pan=0.1)
sfx.add(pop(), w('p06', 10) - 0.02, 0.04, 0.1)
sfx.add(mower_fx(le('p07') - ls('p07') + 0.6), ls('p07') - 0.05, 0.03, -0.1)
cascade(sfx, ls('p07') + 0.4, 1.6, 5, 0.015, seed=4, fn=lambda s: pop())

# ================= three o'clock =================
music.add(tape_stop(0.4), t3 - 0.05, 0.03)
for i, t in enumerate(np.arange(t3 + 0.15, w('p08', 4) - 0.05, 0.5)):
    sfx.add(tick_clock(i), t, 0.04, 0.2 if i % 2 else -0.2)
music.add(tower_dong(196), w('p08', 4) - 0.02, 0.05)
music.add(timp(65.4, 1.2), w('p08', 6) - 0.02, 0.04)
music.add(timp(69.3, 1.2), w('p08', 6) + 0.3, 0.035)
# THE FLOOR IS LAVA
music.add(lava_rise(1.4), ls('p09') - 0.25, 0.04)
sfx.add(air_horn(0.7), tLava - 0.02, 0.03)
music.add(crash(1.6), tLava, 0.025)
sfx.add(lava_bed(tEnd - tLava + 0.6, 3), tLava, 0.035)
real(tLava + 0.05, ls('p11') - 0.12, gain=0.06, lead='brass', drums='full', tempo=1.25, start=8)
# the jogger: a jump, comes up short: gnome
sfx.add(whoosh(0.5), ls('p10') + 0.1, 0.03, 0.2)
sfx.add(gnome_poof(1), w('p10', 3) - 0.04, 0.05)
music.add(womp(311, 0.4, 0.85), w('p10', 3) + 0.2, 0.015)

# ================= guess who forgot =================
music.add(tape_stop(0.3), ls('p11') - 0.15, 0.025)
music.add(slide_whistle(1200, 500, 0.45), ls('p11') + 0.15, 0.012)       # he steps off the porch...
sfx.add(gnome_poof(2), 27.22, 0.06)                                       # POOF
sfx.add(sizzle(0.8, 4), 27.3, 0.015)
# sad trombone
for i, (f, d) in enumerate([(233.1, 0.32), (220.0, 0.32), (207.7, 0.32), (196.0, 1.0)]):
    music.add(brass(f, d, 1500), ls('p12') + 0.45 + i * 0.34, 0.045)
music.add(wobble(1.0, 98), ls('p12') + 0.45 + 3 * 0.34, 0.012)

# ================= the end card =================
sfx.add(whoosh(0.6), tCard - 0.3, 0.04)
music.add(stab(['C5', 'E5', 'G5', 'C6'], 0.35, 3200), tCard, 0.04)
for i in range(4):
    sfx.add(pop(), tCard + 0.3 + i * 0.12, 0.025, -0.3 + i * 0.2)
real(tCard + 0.05, D - 0.3, gain=0.07, lead='brass', drums='light', start=12)
real(tCard + 0.05, D - 0.3, gain=0.03, lead='glock', bass=False, comp=False, start=12)

# ================= assemble =================
v24, vsr = sf.read(f'{B}/narration.wav')
if v24.ndim > 1: v24 = v24.mean(1)
v48 = sps.resample_poly(v24, SR // vsr, 1) if vsr != SR else v24
n = secs(D) + SR // 2
vo = np.zeros(n); vo[:min(n, len(v48))] = v48[:n]
ctrl = np.abs(vo[::48])
k = 120
e = np.convolve(ctrl, np.ones(k) / k, mode='same')
e = np.clip(e / (np.percentile(e[e > 1e-4], 50) + 1e-9), 0, 1)
hold = np.array([e[max(0, i - 250):i + 1].max() for i in range(len(e))])
duck = 1 - 0.55 * hold
duck = np.repeat(duck, 48)[:n]
mus = reverb(music.buf[:n], wet=0.16, length=1.2, decay=3.2)[:n]
fx = reverb(sfx.buf[:n], wet=0.12, length=1.0, decay=3.4)[:n]
bed = mus * 3.2
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.6 + to_st(vo, 0) * 0.92
import protect as _pr   # keep every word on top of the bed
_vo = to_st(vo, 0) * 0.92
out = _vo + _pr.protect(out - _vo, _vo, SR)
if os.environ.get('STEMS'):
    sf.write(f"{B}/stem_bed.wav", (out - _vo).astype(np.float32), SR)
    sf.write(f'{B}/stem_vo.wav', _vo.astype(np.float32), SR)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
