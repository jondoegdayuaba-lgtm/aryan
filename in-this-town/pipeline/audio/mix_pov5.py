"""Score + sound design for "POV #5: School Day".

Usage: venv/bin/python audio/mix_pov2.py render/ep/pov5/build
Writes <build>/mix.wav (48 kHz stereo).
The POV theme, "Real Life", with the school bell. Every NEXT UP! is a rubber stamp, a ding and a note up the
scale. Picture day's shutter and POOF; a hiccup and the class laughing at show and tell; the cafeteria scattering, a
yawn and a room full of snores; a record scratch, a gavel, a gasp and a timpani for NO MORE RECESS; a deadpan ding.
The instruments and sounds are the shared ones from the In This Town mixers (mix_tooth.py).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/pov5/build'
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

# ================= a normal school day =================
tP = ls('p08')
music.add(reverse_swell(0.8), 0.0, 0.015)
real(0.05, tP - 0.1, gain=0.06, lead='whistle', drums='light')
real(0.05, tP - 0.1, gain=0.022, lead='glock', bass=False, comp=False)
sfx.add(bell(1318.5, 1.2) * 0.5, 0.25, 0.02, 0.3)        # the school bell
sfx.add(crowd_steps(2.4, 9, 1, soft=True), 0.1, 0.02)

# NEXT UP!: a stamp, a ding, a note up the scale
NEXT = [w('p02', 2), w('p04', 1), w('p06', 1), w('p08', 10)]
for i, t in enumerate(NEXT):
    sfx.add(stamp(i), t - 0.03, 0.05)
    music.add(plus_blip(i), t + 0.02, 0.035)
    music.add(ding(1760 * (1, 1.122, 1.26, 1.335)[i]), t + 0.05, 0.016, 0.2)
    sfx.add(whoosh(0.4), t + 1.65, 0.02, -0.3)
    sfx.add(pop(), t + 1.95, 0.025, -0.4)

# picture day: say cheese... FLASH, POOF
sfx.add(shutter(1), w('p03', 5), 0.04)
poof_fx(w('p03', 5) + 0.1, 0.9, 0.1, 1)
music.add(womp(220, 0.45, 0.85), w('p03', 13) + 0.2, 0.016)
# show and tell: a tiny "rawr", hic; the class laughs
sfx.add(hic(2, 0.6), w('p05', 11) - 0.1, 0.035)
crowd(LAUGH, w('p05', 11) + 0.1, gain=0.028, spread=0.08)
# lunch: everyone scatters; the yawn; the whole cafeteria snores
sfx.add(walla(1.2, 4, 6), ls('p06'), 0.015, -0.1)
sfx.add(inhale(0.7, 3), w('p07', 3) - 0.1, 0.028)
snores(w('p07', 7), tP - 0.1, g=0.016, pan=-0.2, f0=42, period=1.5, seed=5)
snores(w('p07', 7) + 0.4, tP - 0.1, g=0.012, pan=0.25, f0=58, period=1.8, seed=6, small=True)
# recess: a record scratch; NO MORE RECESS! the gavel; the whole class gasps; FOREVER (timpani)
music.add(scratch(), tP - 0.1, 0.035)
sfx.add(thump(), w('p08', 8), 0.04)
crowd(GASP, w('p08', 10), gain=0.025, spread=0.07)
music.add(timp(65.4, 1.0), w('p08', 11), 0.035)
music.add(stab(['C4', 'D#4', 'F#4'], 0.5, 1800), w('p08', 11), 0.02)
# totally normal: a deadpan ding
music.add(ding(1318.5), w('p09', 2) + 0.2, 0.012)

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
