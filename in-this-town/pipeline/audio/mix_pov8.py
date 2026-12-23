"""Score + sound design for "POV #8: Mayor".

Usage: venv/bin/python audio/mix_pov2.py render/ep/pov8/build
Writes <build>/mix.wav (48 kHz stereo).
The POV theme, "Real Life", on brass. Every MAYOR PROBLEMS! is a rubber stamp, a ding and a note up the scale.
Balloons popping on and the iron boots; thunder and rain on the tent; a sneeze into the microphones, a POOF and a SPLAT;
a drawing roaring to life and a CRUNCH; a megaphone and a balloon popping on; the big switch going ZZT and the power dying;
karts, cheers and a photo-finish flash for the two kid mayors.
The instruments and sounds are the shared ones from the In This Town mixers (mix_tooth.py).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/pov8/build'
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
_bs = open(os.path.join(HERE, 'mix_biscuit.py')).read()
i = _bs.index('def splat('); j = _bs.index('\ndef ', i + 5)
exec(compile(_bs[i:j], 'mix_biscuit.py(splat)', 'exec'), globals())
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

# ================= a year as mayor =================
music.add(reverse_swell(0.8), 0.0, 0.015)
real(0.05, ls('end') - 0.2, gain=0.06, lead='brass', drums='light')
real(0.05, ls('end') - 0.2, gain=0.022, lead='glock', bass=False, comp=False)
tada(w('p01', 3) - 0.05, 0.6)
crowd(CHEER, w('p01', 3) + 0.1, gain=0.014, spread=0.08)

# MAYOR PROBLEMS!: a stamp, a ding and a note up the scale
RULES = [w('p02', 3), w('p03', 4), w('p04', 1), w('p05', 3), w('p08', 9)]
for i, t in enumerate(RULES):
    sfx.add(stamp(i), t - 0.03, 0.05)
    music.add(plus_blip(i), t + 0.02, 0.035)
    music.add(ding(1760 * (1, 1.122, 1.26, 1.335, 1.498, 1.682)[i]), t + 0.05, 0.016, 0.2)
    sfx.add(whoosh(0.4), t + 1.65, 0.02, -0.3)
    sfx.add(pop(), t + 1.95, 0.025, -0.4)

# forty balloons (pop, pop, pop on) and the iron boots: CLANK... (nearly floats off)... CLANK
pops(w('p02', 2) - 0.05, 0.9, 6, g=0.014, seed=5)
sfx.add(thump(), w('p02', 8) - 0.05, 0.04, -0.15)
music.add(slide_whistle(500, 900, 0.35), w('p02', 8) + 0.2, 0.01)
sfx.add(thump(), w('p02', 9) + 0.05, 0.04, 0.15)
# every lie makes it rain: thunder, then the rain drumming on the tent
sfx.add(thunder(2.2, 1), w('p03', 4) - 0.1, 0.03)
amb.add(rain_bed(ls('p04') - w('p03', 4), 2), w('p03', 4), 0.05)
# ahh... CHOO into the microphones (feedback), POOF, SPLAT into the cake
sfx.add(inhale(0.5, 3), w('p04', 1) - 0.5, 0.04)
music.add(feedback(0.6), w('p04', 4) - 0.1, 0.008)
tele_out(w('p04', 1) + 0.12, 1.0, -0.1, 4)
tele_in(w('p04', 6) - 0.02, 1.0, 0.15, 5)
sfx.add(splat(1, 1.0), w('p04', 10) + 0.05, 0.04, 0.1)
crowd(GASP, w('p04', 10) + 0.4, gain=0.016, spread=0.08)
# the drawing comes to life (a shimmer) and ROARS; it sits on your car: CRUNCH
appear_fx(w('p05', 3), ('C6', 'E6', 'G6', 'C7'), 0.9, -0.1)
sfx.add(roar(1.0, 2, 0.7), w('p05', 5) + 0.05, 0.03, 0.2)
sfx.add(slam(), w('p05', 7) + 0.05, 0.04, 0.1)
sfx.add(squish(4), w('p05', 10), 0.025, 0.1)
# a kid floats away (whoosh up, the wind); the megaphone squeals; "your shoelaces are... very nicely tied!" (pop: another balloon)
sfx.add(whoosh(0.8), ls('p06') - 0.05, 0.035)
sfx.add(wind(w('p06', 14) - ls('p06'), 900), ls('p06') + 0.3, 0.02)
music.add(feedback(0.5, 2300), w('p06', 14) - 0.25, 0.006)
music.add(drumroll(w('p06', 17) - w('p06', 16)), w('p06', 16), 0.008)
sfx.add(pop(), w('p06', 19) + 0.15, 0.035, 0.2)
music.add(plus_blip(5), w('p06', 19) + 0.2, 0.03)
music.add(womp(200, 0.5, 0.8), le('p06') + 0.15, 0.016)
# the big switch... ZZT, the power dies (and everybody goes ohhh)
crowd(OOH, w('p07', 2), gain=0.012, spread=0.1)
sfx.add(zzt(0.5), w('p07', 13) - 0.05, 0.035, 0.1)
music.add(power_down(1.2), w('p07', 14), 0.03)
crowd(GASP, w('p07', 16) + 0.2, gain=0.016, spread=0.08)
# the hill race (karts roaring past); a kid wins your job (cheers); "this year? two of them." (a photo-finish flash, more cheers)
sfx.add(zoom(1.0), ls('p08') + 0.05, 0.03)
crowd(CHEER, w('p08', 9), gain=0.016, spread=0.08)
music.add(flash_whine(0.5), w('p08', 12) - 0.1, 0.012)
sfx.add(click(3), w('p08', 12), 0.04)
crowd(CHEER, w('p08', 14) + 0.1, gain=0.02, spread=0.08)
for i in range(5):
    sfx.add(pop(), w('p08', 14) + 0.2 + i * 0.1, 0.02, -0.4 + 0.2 * i)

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
