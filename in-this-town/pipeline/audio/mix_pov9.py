"""Score + sound design for "POV #9: Grandpa".

Usage: venv/bin/python audio/mix_pov9.py render/ep/pov9/build
Writes <build>/mix.wav (48 kHz stereo).
The POV theme, "Real Life", on brass. Every GRANDPA RULE! is a rubber stamp, a ding and a note up the scale.
A rocking chair; a POOF to ten years old and a glint off the glasses; a kickflip and a cheer; four chomps and a brain-freeze
shiver; garage sparks, tennis-ball eyes boinging and a toast POP; phone taps and a womp; the whole town scattering, a hush
and a trophy fanfare; ducks and a newspaper.
The instruments and sounds are the shared ones from the In This Town mixers (mix_tooth.py).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/pov9/build'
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

_hd = open(os.path.join(HERE, 'mix_hide.py')).read()
i = _hd.index('def quack('); j = _hd.index('\ndef bark(', i)
exec(compile(_hd[i:j], 'mix_hide.py(quack)', 'exec'), globals())
_ts = open(os.path.join(HERE, 'mix_toaster.py')).read()
i = _ts.index('def sparks('); j = _ts.index('\ndef ', i + 5)
exec(compile(_ts[i:j], 'mix_toaster.py(sparks)', 'exec'), globals())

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

# ================= a day as Grandpa =================
music.add(reverse_swell(0.8), 0.0, 0.015)
real(0.05, ls('end') - 0.2, gain=0.06, lead='brass', drums='light')
real(0.05, ls('end') - 0.2, gain=0.022, lead='glock', bass=False, comp=False)
sfx.add(creak(1.2, 3), 0.1, 0.02, -0.2)
tada(w('p01', 2) - 0.05, 0.6)

# GRANDPA RULE!: a stamp, a ding and a note up the scale
RULES = [w('p02', 7), w('p05', 4), w('p06', 3), w('p07', 7)]
for i, t in enumerate(RULES):
    sfx.add(stamp(i), t - 0.03, 0.05)
    music.add(plus_blip(i), t + 0.02, 0.035)
    music.add(ding(1760 * (1, 1.122, 1.26, 1.335, 1.498, 1.682)[i]), t + 0.05, 0.016, 0.2)
    sfx.add(whoosh(0.4), t + 1.65, 0.02, -0.3)
    sfx.add(pop(), t + 1.95, 0.025, -0.4)

# ten again: POOF (the cane goes flying); "glasses and all" (a glint)
poof_fx(w('p02', 6) - 0.05, 1.0, -0.1, 2, woo=False)
appear_fx(w('p02', 7) + 0.1, ('C6', 'E6', 'G6', 'C7'), 0.8, 0.1)
music.add(ding(2637), w('p02', 9) + 0.05, 0.012, 0.3)
# a kickflip: wheels rolling up the ramp, a whoosh, a clean landing; the kids go wild
sfx.add(zoom(1.0), ls('p03') + 0.05, 0.025)
sfx.add(whoosh(0.5), w('p03', 3) - 0.1, 0.03)
sfx.add(thump(), w('p03', 5), 0.03)
crowd(CHEER, w('p03', 7), gain=0.016, spread=0.08)
# four ice creams: chomp, chomp... "Brain freeze!" (a shiver and an icy jingle)
for k in range(4):
    sfx.add(chomp(k), w('p04', 2) + k * 0.22, 0.03, (-0.3, 0.3)[k % 2])
sfx.add(shiver(1.2, 2), w('p04', 5) + 0.05, 0.025)
ice_jingle(w('p04', 5), w('p04', 5) + 1.0, 0.05)
music.add(slide_whistle(1400, 700, 0.5), w('p04', 6) + 0.1, 0.008)
# the garage: sparks; the sheet whips off (whoosh); the tennis-ball eyes BOING; and... POP (toast)
sfx.add(sparks(w('p05', 10) - ls('p05'), 3), ls('p05'), 0.018, 0.2)
sfx.add(whoosh(0.4), w('p05', 10) - 0.1, 0.035)
sfx.add(boing(220, 0.5), w('p05', 13) + 0.05, 0.03, -0.2)
sfx.add(boing(260, 0.45), w('p05', 13) + 0.2, 0.025, 0.2)
sfx.add(pop(), le('p05') + 0.2, 0.04)
# the phone: tap, tap, tap (+1, +1, +1); "he looks older than you" (a womp)
for k in range(3):
    sfx.add(click(k), w('p06', 3) + k * 0.28, 0.03, 0.2)
    music.add(plus_blip(k + 2), w('p06', 3) + k * 0.28 + 0.05, 0.02)
music.add(womp(200, 0.5, 0.8), w('p06', 10), 0.014)
# hide and seek: the whole town scatters; "nobody has found you" (shh); forty-nine years: a trophy fanfare
sfx.add(crowd_steps(w('p07', 10) - ls('p07'), 16, 4), ls('p07') + 0.2, 0.025)
sfx.add(lp(noise(0.6), 3500) * np.exp(-tvec(0.6) * 5), w('p07', 10) - 0.4, 0.015)
music.add(stab(['C5', 'E5', 'G5', 'C6'], 0.3, 3000), w('p07', 15) - 0.02, 0.025)
music.add(ding(2093), w('p07', 17), 0.014, 0.25)
# the duck pond: quack, quack; the newspaper rustles
for snd, t in quacks(ls('p08') + 0.2, 2, 3):
    sfx.add(snd, t, 0.02, -0.3)
sfx.add(rustle(0.6, 2), w('p08', 6) - 0.05, 0.035, 0.1)
for snd, t in quacks(le('p08') + 0.1, 3, 7):
    sfx.add(snd, t, 0.016, 0.3)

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
