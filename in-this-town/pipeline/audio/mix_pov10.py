"""Score + sound design for "POV #10: Winter".

Usage: venv/bin/python audio/mix_pov10.py render/ep/pov10/build
Writes <build>/mix.wav (48 kHz stereo).
The POV theme, "Real Life", on glockenspiel with sleigh bells for winter. Every WINTER RULE! is a rubber stamp, a ding and
a note up the scale. Snowy footsteps, the bakery's shop bell and a hop onto the bus stop; a sparkle as a new pair of
mittens pops onto the oak; a train-station chime, the chest creaking open and a warm little shimmer; the clock tower's
tick and a bell at midnight with fireworks; then the music drops to a hush for the secret: the music box comes in, a
sledge's runners in the snow, knitting needles clicking by a crackling fire, a flashlight click and footsteps, the clock's
gears and a cane tap. The theme comes back for the end card.
The instruments and sounds are the shared ones from the In This Town mixers (mix_tooth.py).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/pov10/build'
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


tS6 = ls('p06') - 0.12

# ================= a winter in this town =================
music.add(reverse_swell(0.8), 0.0, 0.015)
real(0.05, tS6 - 0.1, gain=0.055, lead='glock', drums='light')
real(0.05, tS6 - 0.1, gain=0.022, lead='pizz', bass=False, comp=False)
music.add(sleigh(tS6 - 0.15, 2 / RBEAT, 5), 0.05, 0.012, 0.3)
amb.add(wind(D, 600), 0, 0.005)
tada(w('p01', 2) - 0.05, 0.6)

# WINTER RULE!: a stamp, a ding and a note up the scale
RULES = [w('p02', 5), w('p03', 11), w('p04', 10), w('p05', 9)]
for i, t in enumerate(RULES):
    sfx.add(stamp(i), t - 0.03, 0.05)
    music.add(plus_blip(i), t + 0.02, 0.035)
    music.add(ding(1760 * (1, 1.122, 1.26, 1.335, 1.498, 1.682)[i]), t + 0.05, 0.016, 0.2)
    sfx.add(whoosh(0.4), t + 1.65, 0.02, -0.3)
    sfx.add(pop(), t + 1.95, 0.025, -0.4)

# the snowman's walk: snowy steps; the bakery's shop bell; a hop up onto the bus stop
for k in range(6): sfx.add(snow_step(k), ls('p02') + 0.1 + k * 0.3, 0.02, (-0.2, 0.2)[k % 2])
music.add(ding(2093), w('p02', 13) - 0.05, 0.012, 0.25)
sfx.add(boing(220, 0.45), w('p02', 14), 0.022, -0.1)
crowd(OOH, w('p02', 18), gain=0.016, spread=0.08)
# the mitten tree: kids' feet in the snow; a new pair pops on with a sparkle
crowd_steps_t = w('p03', 3)
for k in range(8): sfx.add(snow_step(10 + k), crowd_steps_t + k * 0.13, 0.014, (-0.3, 0.3)[k % 2])
sfx.add(pop(), w('p03', 11) - 0.05, 0.03)
sfx.add(sparkle(), w('p03', 11), 0.02, 0.15)
# the Lost and Found: a station chime; the lid creaks open; folded and still warm (a soft shimmer)
music.add(bell(midi(nm('G5')), 1.2), ls('p04') + 0.05, 0.012, 0.2); music.add(bell(midi(nm('E5')), 1.2), ls('p04') + 0.4, 0.012, 0.2)
sfx.add(lid_creak(), w('p04', 3), 0.02)
sfx.add(shine(), w('p04', 15), 0.018)
# the clock tower: ticking; the minute hand jumps (a clunk); midnight: the bell, fireworks and a cheer
for k in range(int((w('p05', 12) - ls('p05')) / 0.5)): sfx.add(tick_clock(k), ls('p05') + 0.1 + k * 0.5, 0.014, (-0.2, 0.2)[k % 2])
sfx.add(lever_clunk(), w('p05', 10), 0.02)
music.add(bell(midi(nm('C4')), 2.4), w('p05', 15) - 0.1, 0.03)
for k in range(3): sfx.add(popper(k), w('p05', 15) + 0.2 + k * 0.3, 0.02, (-0.3, 0.0, 0.3)[k])
crowd(CHEER, w('p05', 15) + 0.2, gain=0.018, spread=0.08)

# the secret: the music drops to a hush; a music-box tune; a flashlight bobbing
music.add(stab(['C4', 'E4', 'G4'], 0.3, 1800), tS6, 0.02)
k = 0; t = tS6 + 0.15
MB = ['E5', 'G5', 'C6', 'B5', 'G5', 'A5', 'F5', 'D5', 'E5', 'G5', 'C6', 'E6', 'D6', 'B5', 'C6', 'G5']
while t < ls('end') - 0.3:
    music.add(music_box(midi(nm(MB[k % len(MB)])), 1.4), t, 0.02, 0.2 if k % 2 else -0.2); t += 0.42; k += 1
music.add(pad([midi(nm('C3')), midi(nm('G3')), midi(nm('E4'))], ls('end') - tS6, cutoff=900, a=0.6, r=0.6), tS6, 0.022)
# Mrs. Hollis: puffing along; the sledge's runners hiss through the snow
for k in range(5): sfx.add(snow_step(20 + k), ls('p07') + 0.05 + k * 0.32, 0.016, -0.15)
sfx.add(hiss(1.6), w('p07', 3), 0.006, 0.2)
# Mrs. Pell: knitting needles clicking; the fire crackling
for k in range(10): sfx.add(click(k), ls('p08') + 0.05 + k * 0.17, 0.01, (-0.15, 0.15)[k % 2])
amb.add(fire_crackle(le('p08') - w('p08', 5) + 0.4, 2), w('p08', 5) - 0.1, 0.012)
# Mr. Pip: the flashlight clicks on; footsteps through the snowy street
sfx.add(click(3), ls('p09') + 0.05, 0.02, 0.2)
for k in range(8): sfx.add(snow_step(30 + k), w('p09', 2) + k * 0.3, 0.016, (-0.2, 0.2)[k % 2])
# Mrs. Hale: the big gears; the hand pushed forward (a clunk); a cane tap
for k in range(6): sfx.add(tick_clock(10 + k), ls('p10') + 0.05 + k * 0.33, 0.016, 0.1)
sfx.add(lever_clunk(), w('p10', 5), 0.024)
sfx.add(tap(2), w('p10', 9), 0.03, -0.1)
sfx.add(glint(), w('p10', 9) + 0.2, 0.015)

# ================= the end card =================
sfx.add(whoosh(0.6), tCard - 0.3, 0.04)
music.add(stab(['C5', 'E5', 'G5', 'C6'], 0.35, 3200), tCard, 0.04)
for i in range(3):
    sfx.add(pop(), tCard + 0.3 + i * 0.12, 0.025, -0.3 + i * 0.3)
real(tCard + 0.05, D - 0.3, gain=0.07, lead='glock', drums='light', start=12)
music.add(sleigh(D - 0.35 - tCard, 2 / RBEAT, 9), tCard + 0.05, 0.014, 0.3)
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
