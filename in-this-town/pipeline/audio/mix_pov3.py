"""Score + sound design for "POV #3: Birthday".

Usage: venv/bin/python audio/mix_pov2.py render/ep/pov3/build
Writes <build>/mix.wav (48 kHz stereo).
The POV theme, "Real Life", on a party whistle. Every BIRTHDAY GIFT! is a rubber stamp, a ding and a note up the
scale. The scenes: a party horn, the dog's leap and bark (and bacon sizzling), the map whooshing down and unrolling to
crickets, a robot bursting out of its box and Jake's flying off, the toaster's POP; confetti; a record scratch for
"until", and the whole class laughing.
The instruments and sounds are the shared ones from the In This Town mixers (mix_tooth.py).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/pov3/build'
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

# ================= the birthday =================
tP = w('p11', 0)
music.add(reverse_swell(0.8), 0.0, 0.015)
real(0.05, tP - 0.1, gain=0.06, lead='whistle', drums='light')
real(0.05, tP - 0.1, gain=0.025, lead='glock', bass=False, comp=False)
sfx.add(party_horn(1), 0.6, 0.02, -0.2)
sfx.add(popper(1), 1.4, 0.03, 0.25)

# the gifts: a stamp, a ding, a note up the scale
GIFTS = [w('p02', 9), w('p04', 3), w('p06', 5)]
for i, t in enumerate(GIFTS):
    sfx.add(stamp(i), t - 0.03, 0.05)
    music.add(plus_blip(i), t + 0.02, 0.035)
    music.add(ding(1760 * (1, 1.122, 1.26)[i]), t + 0.05, 0.016, 0.2)
    sfx.add(whoosh(0.4), t + 1.65, 0.02, -0.3)
    sfx.add(pop(), t + 1.95, 0.025, -0.4)

# the dog: ears up, a leap onto the bed, his first words... bacon
sfx.add(whine(0.5), w('p02', 2), 0.012, 0.2)
sfx.add(thump(), w('p02', 8), 0.03)
sfx.add(bark(1), w('p02', 10) + 0.2, 0.03, 0.1)
sfx.add(sizzle(1.2, 2), ls('p03'), 0.015, -0.2)
sfx.add(pant(1.0), w('p03', 3), 0.02, 0.2)
# the map: falls out of the sky, unrolls... blank
music.add(shimmer(1.4, 1760), w('p04', 2), 0.012)
sfx.add(whoosh(0.7), w('p04', 4), 0.035)
sfx.add(flutter_paper(0.8, 3, 7), ls('p05') + 0.15, 0.03)
sfx.add(crickets(1.2, 4), w('p05', 5), 0.02)
music.add(womp(220, 0.5, 0.82), w('p05', 6) + 0.15, 0.02)
# the robots: a gift box bursts; Jake's flies off; mine is a toaster... POP
sfx.add(big_pop(), w('p06', 5) - 0.05, 0.03)
sfx.add(servo(0.3), w('p06', 6), 0.02, 0.2)
sfx.add(whoosh(0.9), ls('p07') + 0.1, 0.045, -0.2)
music.add(riser(0.5, 400, 2600), ls('p07') + 0.05, 0.008)
sfx.add(swish(0.25), w('p07', 3) - 0.05, 0.03)
music.add(womp(196, 0.45, 0.85), w('p07', 6) + 0.25, 0.018)
music.add(stab(['C5', 'E5', 'G5'], 0.12, 3000), w('p08', 4) - 0.02, 0.012)
music.add(tape_stop(0.25), ls('p09') - 0.2, 0.02)
sfx.add(big_pop(), ls('p09') + 0.12, 0.06)
sfx.add(boing(380, 0.35), ls('p09') + 0.3, 0.025)
# best birthday ever: confetti
sfx.add(popper(2), w('p10', 1), 0.035, 0.2)
crowd(CHEER[:3], w('p10', 2), gain=0.015, spread=0.07)
# until... show and tell
music.add(scratch(), tP - 0.1, 0.035)
music.add(timp(65.4, 1.0), w('p11', 3), 0.03)
crowd(LAUGH, w('p11', 11), gain=0.032, spread=0.08)
sfx.add(gulp(1), w('p11', 7), 0.02)

# ================= the end card =================
sfx.add(whoosh(0.6), tCard - 0.3, 0.04)
music.add(stab(['C5', 'E5', 'G5', 'C6'], 0.35, 3200), tCard, 0.04)
for i in range(3):
    sfx.add(pop(), tCard + 0.3 + i * 0.12, 0.025, -0.3 + i * 0.3)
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
