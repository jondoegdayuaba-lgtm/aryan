"""Score + sound design for "POV #4: In Charge".

Usage: venv/bin/python audio/mix_pov2.py render/ep/pov4/build
Writes <build>/mix.wav (48 kHz stereo).
The POV theme, "Real Life". Every SIBLING ALERT! is a rubber stamp, a ding and a note up the scale. The scenes:
Leo face-first in his cereal; Mia's ACHOO-POOFs (the roof, the principal's chair, the lion's roar); Leo's yawn and a
classroom of snores; Theo's puppy, yip, POOF, and a backpack walking by itself; then a record scratch, the clock
ticking down to Mom, and a tired womp.
The instruments and sounds are the shared ones from the In This Town mixers (mix_tooth.py).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/pov4/build'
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

# ================= in charge =================
tP = ls('p10')
music.add(reverse_swell(0.8), 0.0, 0.015)
real(0.05, tP - 0.1, gain=0.06, lead='whistle', drums='light')
real(0.05, tP - 0.1, gain=0.022, lead='glock', bass=False, comp=False)
sfx.add(soft_kick(0.25, 90, 45), w('p01', 8) + 0.1, 0.03)     # Leo, face-first into the cereal
sfx.add(splash(0.5, 1, 0.3), w('p01', 8) + 0.12, 0.02)

# each sibling: a stamp, a ding, a note up the scale
ALERTS = [w('p02', 4), w('p06', 4), w('p08', 6)]
for i, t in enumerate(ALERTS):
    sfx.add(stamp(i), t - 0.03, 0.05)
    music.add(plus_blip(i), t + 0.02, 0.035)
    music.add(ding(1760 * (1, 1.122, 1.26)[i]), t + 0.05, 0.016, 0.2)
    sfx.add(whoosh(0.4), t + 1.65, 0.02, -0.3)
    sfx.add(pop(), t + 1.95, 0.025, -0.4)

# Mia: ahh... ACHOO! poof; the roof; the principal's chair (coffee goes flying); the lion cage
poof_fx(w('p02', 4) + 0.15, 1.0, 0.0, 1)
sfx.add(wind(1.4, 700), ls('p03'), 0.03)
poof_fx(ls('p04') - 0.05, 0.8, 0.2, 2)
sfx.add(clink(2400), w('p04', 3) + 0.2, 0.02, 0.3)
poof_fx(ls('p05') - 0.05, 0.8, -0.2, 3)
sfx.add(roar(1.0, 2), w('p05', 4), 0.035, 0.2)
# Leo: the yawn, and the whole class snores; the teacher's chalk slides
sfx.add(inhale(0.7, 2), w('p06', 4) - 0.1, 0.03)
snores(w('p07', 4), ls('p08') - 0.1, g=0.018, pan=-0.2, f0=40, period=1.6, seed=3)
snores(w('p07', 4) + 0.5, ls('p08') - 0.1, g=0.014, pan=0.25, f0=55, period=1.9, seed=4, small=True)
sfx.add(swish(0.25), w('p07', 8), 0.02)
# Theo: yip! POOF; the backpack walks itself to school
sfx.add(yip(1), w('p08', 6) - 0.05, 0.035, 0.2)
poof_fx(w('p08', 6) + 0.2, 0.9, -0.1, 4)
sfx.add(crowd_steps(1.6, 3.4, 2, soft=True), ls('p09') + 0.3, 0.03)
# five minutes: the tension (ticks); a long sigh of a job
music.add(scratch(), tP - 0.1, 0.035)
for i in range(6):
    sfx.add(tick_clock(i), tP + i * 0.42, 0.03, 0.15)
music.add(timp(65.4, 1.0), w('p10', 5), 0.03)
music.add(womp(196, 0.5, 0.85), ls('p11') + 1.2, 0.02)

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
