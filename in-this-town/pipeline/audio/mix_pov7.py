"""Score + sound design for "POV #7: Mailman".

Usage: venv/bin/python audio/mix_pov2.py render/ep/pov7/build
Writes <build>/mix.wav (48 kHz stereo).
The POV theme, "Real Life", with the mailman's whistle. Every ON YOUR ROUTE! is a rubber stamp, a ding and a note
up the scale. A sneeze and a teleport POP up to the windy water tower; a soggy squish and a shrink; a puppy's yip and a
shadow scrabbling away; lava and a pogo stick; a basket kart and flying paper; Mr. Grumble's Hmph and a door SLAM; a run
of flower pops, and a laugh.
The instruments and sounds are the shared ones from the In This Town mixers (mix_tooth.py).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/pov7/build'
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

# ================= a week on the route =================
music.add(reverse_swell(0.8), 0.0, 0.015)
real(0.05, ls('end') - 0.2, gain=0.06, lead='whistle', drums='light')
real(0.05, ls('end') - 0.2, gain=0.022, lead='glock', bass=False, comp=False)
mail_whistle(0.1, ls('p02') - 0.1, 1.3)
sfx.add(crowd_steps(ls('p02') - 0.2, 4, 1, soft=True), 0.1, 0.02, 0.2)

# ON YOUR ROUTE!: a stamp, a ding, a note up the scale
RULES = [w('p02', 2), w('p03', 9), w('p04', 6), w('p05', 6), w('p08', 7)]
for i, t in enumerate(RULES):
    sfx.add(stamp(i), t - 0.03, 0.05)
    music.add(plus_blip(i), t + 0.02, 0.035)
    music.add(ding(1760 * (1, 1.122, 1.26, 1.335, 1.498)[i]), t + 0.05, 0.016, 0.2)
    sfx.add(whoosh(0.4), t + 1.65, 0.02, -0.3)
    sfx.add(pop(), t + 1.95, 0.025, -0.4)

# Monday: ahh... CHOO! letters everywhere; POP, up on the water tower; wind, paper fluttering down
sfx.add(inhale(0.5, 1), w('p02', 2) - 0.5, 0.04)
tele_out(w('p02', 2) + 0.12, 1.0, -0.1, 1)
sfx.add(flutter_paper(1.4, 1), w('p02', 2) + 0.2, 0.02, -0.2)
tele_in(w('p02', 4) - 0.02, 1.0, 0.15, 2)
sfx.add(wind(ls('p03') - w('p02', 4), 600), w('p02', 4), 0.03)
sfx.add(flutter_paper(1.2, 2), w('p02', 7), 0.018, 0.3)
# Tuesday: a soggy squelch, a grumble... squash, puff, minus one inch
sfx.add(squish(3), w('p03', 5), 0.03)
shrink_fx(w('p03', 9) + 0.05, 1.0, 0.0, 3)
music.add(minus_blip(), w('p03', 10), 0.03)
# Wednesday: a happy yip; the shadow scrambles up the wall
sfx.add(yip(1), w('p04', 4), 0.04, 0.2)
sfx.add(scrabble(1.0, 2), w('p04', 7) - 0.05, 0.035, -0.2)
music.add(slide_whistle(400, 1400, 0.4), w('p04', 7), 0.012)
# Friday: the lava rises; boing, boing, boing; a letter into the mailbox (clink)
music.add(lava_rise(1.0), ls('p05') - 0.1, 0.03)
sfx.add(lava_bed(ls('p06') - ls('p05'), 3), ls('p05') + 0.2, 0.02)
p0 = ls('p05') + 0.1
for i in range(int((ls('p06') - 0.3 - p0) / 0.645)):
    sfx.add(boing(260 + 20 * (i % 2), 0.28), p0 + i * 0.645, 0.022, -0.2 + 0.4 * (i % 2))
sfx.add(clink(1200), w('p05', 12) + 0.2, 0.025, 0.2)
# Saturday: a basket kart flies past (zoom); paper everywhere
sfx.add(zoom(0.9), w('p06', 5) - 0.2, 0.035)
sfx.add(flutter_paper(1.6, 3), w('p06', 7) - 0.1, 0.025, 0.1)
# every day: Mr. Grumble snatches it. Hmph. (the door SLAM)
grumphit(w('p07', 5), 0.9)
sfx.add(slam(), w('p07', 5) + 0.45, 0.03, 0.2)
# one day: thank you, thank you: the flowers pop up everywhere; then a muffled little "help" under the pile
pop_run(w('p08', 9) - 0.05, 14, 0.07, ['G5', 'B5', 'D6', 'G6', 'B6', 'D7'], 0.8, seed=4)
harp_gliss(w('p08', 9), ['C6', 'E6', 'G6', 'C7', 'E7'], 0.06, 0.02)
crowd(LAUGH, w('p09', 0) + 0.4, gain=0.022, spread=0.08)
music.add(womp(220, 0.45, 0.85), le('p09') + 0.05, 0.016)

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
