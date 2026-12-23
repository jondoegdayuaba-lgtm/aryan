"""Score + sound design for "POV #6: Dog Life".

Usage: venv/bin/python audio/mix_pov2.py render/ep/pov6/build
Writes <build>/mix.wav (48 kHz stereo).
The POV theme, "Real Life", with a bark and paws. Every DOG RULE! is a rubber stamp, a ding and a note up the
scale. A yip and a POOF; tails swishing behind the hedge; the lava rising and a gnome POOF; a timpani, a live-TV beep,
"Boring." and the crowd laughing; a party horn and confetti; bacon sizzling, panting and a happy bark.
The instruments and sounds are the shared ones from the In This Town mixers (mix_tooth.py).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/pov6/build'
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

_lv = open(os.path.join(HERE, 'mix_lava.py')).read()
for name in ('blorp', 'lava_bed', 'lava_rise'):
    i = _lv.index(f'def {name}('); j = _lv.index('\ndef ', i + 5)
    exec(compile(_lv[i:j], f'mix_lava.py({name})', 'exec'), globals())
_p2 = open(os.path.join(HERE, 'mix_pov2.py')).read()
i = _p2.index('def gnome_poof('); j = _p2.index('\n# ---- ', i)
exec(compile(_p2[i:j], 'mix_pov2.py(gnome_poof)', 'exec'), globals())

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

# ================= dog life =================
tP = ls('p08')
music.add(reverse_swell(0.8), 0.0, 0.015)
real(0.05, ls('end') - 0.2, gain=0.06, lead='whistle', drums='light')
real(0.05, ls('end') - 0.2, gain=0.022, lead='glock', bass=False, comp=False)
sfx.add(bark(1), 0.5, 0.03, 0.2)
sfx.add(paws(1.6, 6.0, 1), 0.3, 0.02)

# DOG RULE!: a stamp, a ding, a note up the scale
RULES = [w('p02', 10), w('p04', 7), w('p05', 3), w('p08', 7)]
for i, t in enumerate(RULES):
    sfx.add(stamp(i), t - 0.03, 0.05)
    music.add(plus_blip(i), t + 0.02, 0.035)
    music.add(ding(1760 * (1, 1.122, 1.26, 1.335)[i]), t + 0.05, 0.016, 0.2)
    sfx.add(whoosh(0.4), t + 1.65, 0.02, -0.3)
    sfx.add(pop(), t + 1.95, 0.025, -0.4)

# hi, little kid! yip... POOF
sfx.add(yip(1), w('p02', 2) - 0.05, 0.035, 0.2)
poof_fx(w('p02', 10) + 0.1, 0.9, -0.1, 1)
# hide and seek: the hedge rustles; the tails wag (swish swish swish)
for i in range(4):
    sfx.add(swish(0.18), w('p03', 5) + i * 0.22, 0.02, -0.3 + 0.2 * i)
# the lava: it rises; a jogger comes up short: POOF, a gnome
music.add(lava_rise(1.0), ls('p04') - 0.1, 0.03)
sfx.add(lava_bed(ls('p05') - ls('p04'), 3), ls('p04') + 0.2, 0.02)
sfx.add(whoosh(0.4), w('p04', 8), 0.03)
sfx.add(gnome_poof(1), w('p04', 14) - 0.05, 0.05)
# one word, ever: everyone leans in (timpani); live on TV (a beep); "Boring." the crowd laughs
music.add(timp(65.4, 1.0), w('p05', 3), 0.025)
music.add(ding(1975.5) * 0.6, w('p06', 6), 0.012, 0.3)
crowd(LAUGH, w('p07', 0) + 0.55, gain=0.028, spread=0.08)
music.add(womp(220, 0.45, 0.85), w('p07', 0) + 0.4, 0.016)
# the birthday: a party horn and confetti; all day, about bacon (sizzle, panting)
sfx.add(party_horn(1), w('p08', 4), 0.025, -0.2)
sfx.add(popper(2), w('p08', 4) + 0.3, 0.03, 0.25)
sfx.add(sizzle(1.4, 2), w('p09', 8) - 0.1, 0.018, -0.2)
sfx.add(pant(1.2), w('p09', 8) + 0.3, 0.022, 0.2)
sfx.add(bark(2), w('p09', 8) + 1.0, 0.03, 0.1)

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
