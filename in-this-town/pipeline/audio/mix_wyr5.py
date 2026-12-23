"""Score + sound design for "Would You Rather...? #5" (superpower edition).

Usage: venv/bin/python audio/mix_wyr1.py render/ep/wyr5/build
Writes <build>/mix.wav (48 kHz stereo).
One original theme, "Pick One!": a bouncy G-major game-show tune for glock, pizzicato and light drums under each question;
it drops out for the 3-2-1 (a ticking clock, a rising note on each number, a riser), then a brass GO! stab and a whoosh
into the answers. The answers get the goofy "Sparky" tune from Part 38 on pizzicato, and the sounds of each scene:
a ZOOM and the storm cutting the power, whooshes in circles; flapping wings and
wind up high; a car lifted (creak, clank) and two punches at the dark; the laugh at the night light, then a shimmer
as the town lights up; Dad's POP-cloud and drizzle under the umbrella; coins pouring and a cannonball splash. At the end the theme comes back big with a cheer.
The instruments and sounds are the shared ones from the In This Town mixers (taken from mix_tooth.py).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/wyr5/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# the shared instruments and sounds (everything between the tooth mixer's imports and its own timeline)
_src = open(os.path.join(HERE, 'mix_tooth.py')).read()
_a = _src.index('# ---- voices for the little extras')
_b = _src.index("# ---- the picture's timeline")
exec(compile(_src[_a:_b], 'mix_tooth.py(shared)', 'exec'), globals())

# the lava, from Part 18's mixer, and the gnome POOF from POV #2
_lv = open(os.path.join(HERE, 'mix_lava.py')).read()
for name in ('blorp', 'lava_bed', 'lava_rise'):
    i = _lv.index(f'def {name}('); j = _lv.index('\ndef ', i + 5)
    exec(compile(_lv[i:j], f'mix_lava.py({name})', 'exec'), globals())
_p2 = open(os.path.join(HERE, 'mix_pov2.py')).read()
i = _p2.index('def gnome_poof('); j = _p2.index('\n# ---- ', i)
exec(compile(_p2[i:j], 'mix_pov2.py(gnome_poof)', 'exec'), globals())

# ---- "Pick One!": G major, 128 bpm, a chord every two beats ----
PBEAT = 60 / 128
PICK = [('D5', .5), ('G5', .5), ('B5', .5), ('G5', .5), ('A5', 1), ('F#5', 1),
        ('G5', .5), ('E5', .5), ('C5', .5), ('E5', .5), ('D5', 1), ('B4', 1),
        ('D5', .5), ('G5', .5), ('B5', .5), ('D6', .5), ('C6', .5), ('B5', .5), ('A5', .5), ('F#5', .5),
        ('G5', 1), ('D5', 1), ('G5', 2)]
PICK_CH = ['G', 'D', 'C', 'G', 'G', 'D', 'C', 'G']
CH.setdefault('G', ['G1', 'D2', 'B2', 'D3', 'G3'])

def pick(t0, t1, **kw):
    kw.setdefault('lead', 'glock')
    play2(PICK, PICK_CH, PBEAT, 2, t0, t1, **kw)

Q = [('q1a', 'q1b', 'q1c', 'q1d', 'q1f'), ('q2a', 'q2b', 'q2c', 'q2d', 'q2e'), ('q3a', 'q3b', 'q3c', 'q3d', 'q3e')]
tEnd = ls('end') - 0.12

for k, (qa, qb, qc, qd, qe) in enumerate(Q):
    t0 = 0.0 if k == 0 else ls(qa) - 0.12
    tc = ls(qc) - 0.05
    tA = ls(qd) - 0.08
    tB = ls(qe) - 0.08
    t1 = ls(Q[k + 1][0]) - 0.12 if k + 1 < len(Q) else tEnd
    # the question: the header pops, the tune, each label pops as it's read
    sfx.add(whoosh(0.5), max(0, t0 - 0.2), 0.03)
    sfx.add(pop(), t0 + 0.02, 0.025)
    pick(t0 + 0.05, tc, gain=0.07, lead='glock', drums='light', start=0 if k == 0 else 8 * k % 23)
    pick(t0 + 0.05, tc, gain=0.03, lead='pizz', bass=False, comp=False)
    music.add(bwip(300, 1200, 0.22), ls(qa) - 0.15, 0.02, -0.2)
    music.add(bwip(260, 1000, 0.22), ls(qb) - 0.15, 0.02, 0.2)
    # 3-2-1: the tune stops; a clock, a note up on each number, a riser; GO!
    music.add(tape_stop(0.3), tc - 0.28, 0.01)
    ws = [x['s'] for x in L[qc]['words']]
    e = le(qc)
    tt = tc
    while tt < e + 0.05:
        sfx.add(tick_clock(int(tt * 10)), tt, 0.03, 0.15 if int(tt * 4) % 2 else -0.15)
        tt += 0.25
    for i, s in enumerate(ws[:3]):
        music.add(marimba(midi(nm(['G5', 'B5', 'D6'][i])), 0.6), s - 0.05, 0.05)
        music.add(timp(65.4 * (1, 1.26, 1.5)[i], 0.7), s - 0.05, 0.03)
    music.add(riser(e - tc + 0.1, 250, 2600), tc, 0.012)
    music.add(stab(['G4', 'B4', 'D5', 'G5'], 0.35, 3200), e + 0.05, 0.045)
    music.add(crash(1.4), e + 0.05, 0.02)
    sfx.add(whoosh(0.6), tA - 0.3, 0.04, -0.2)
    # the answers: the goofy tune, a whoosh between A and B
    sparky(tA + 0.05, tB - 0.05, gain=0.05, lead='pizz', bass=True, comp=False, tempo=1.0)
    music.add(stab(['C5', 'E5', 'G5'], 0.2, 3000), tA + 0.02, 0.018)
    sfx.add(whoosh(0.5), tB - 0.25, 0.04, 0.2)
    music.add(stab(['D5', 'F#5', 'A5'], 0.2, 3000), tB + 0.02, 0.018)
    sparky(tB + 0.05, t1 - 0.05, gain=0.05, lead='pizz', bass=True, comp=False, tempo=1.0, start=12)

# ---- the sounds of each answer ----
# Q1 A: ZOOM, the fastest kid in town; the storm cuts the power (thunder, tape stop); round and round in circles
sfx.add(zoom(1.0), w('q1e', 2) - 0.2, 0.04)
sfx.add(thunder(2.0, 1), w('q1e', 8) - 0.1, 0.035)
music.add(tape_stop(0.35), w('q1e', 8) - 0.1, 0.02)
for i in range(4):
    sfx.add(whoosh(0.35), w('q1e', 13) + i * 0.3, 0.03, (-0.5, 0.5)[i % 2])
# Q1 B: wings flapping, the wind up high; in the dark... can't find the way down (womp)
for i in range(4):
    sfx.add(flap(i % 3), ls('q1g') + i * 0.28, 0.03, 0.1)
sfx.add(wind(2.4, 700), ls('q1g'), 0.03)
sfx.add(thunder(1.6, 2), w('q1g', 7), 0.02)
music.add(womp(220, 0.5, 0.82), w('q1g', 15) + 0.1, 0.02)
# Q2 A: Brock lifts a car (creak, clank); punch, punch... the dark doesn't care
sfx.add(lid_creak(), w('q2d', 6), 0.025)
sfx.add(thump(), w('q2d', 7) + 0.1, 0.04)
sfx.add(clink(900), w('q2d', 7) + 0.12, 0.02)
sfx.add(rain_bed(2.2, 1), w('q2d', 8), 0.02)
sfx.add(swish(0.25), w('q2d', 11), 0.035, -0.2)
sfx.add(swish(0.25), w('q2d', 11) + 0.3, 0.035, 0.2)
# Q2 B: everybody laughs (night light!); then I close my eyes and the whole town lights up
crowd(LAUGH, w('q2e', 7) - 0.1, gain=0.028, spread=0.08)
music.add(riser(0.8, 300, 2600), w('q2e', 10) - 0.2, 0.01)
music.add(shimmer(1.8, 1760), w('q2e', 12), 0.016)
appear_fx(w('q2e', 15), ('C6', 'E6', 'G6', 'C7'), 0.9)
# Q3 A: Dad's thumbs up: POP, a cloud; drizzle; the umbrella goes up
sfx.add(pop(), w('q3d', 8) + 0.05, 0.035)
sfx.add(rain_bed(3.0, 2), w('q3d', 9), 0.018)
sfx.add(whoosh(0.3), w('q3d', 16), 0.03, 0.2)
music.add(womp(196, 0.45, 0.85), w('q3d', 17) + 0.3, 0.015)
# Q3 B: coins pouring down; the class clown cannonballs in
cascade(sfx, ls('q3e'), 1.2, 10, 0.02, seed=4, fn=lambda s: clink(2400 + 300 * (s % 4)))
sfx.add(splash(1.2, 3, 0.8), w('q3e', 10), 0.035)
cascade(sfx, w('q3e', 10) + 0.1, 0.8, 8, 0.018, seed=5, fn=lambda s: clink(2600 + 250 * (s % 3)))

# ---- the end: the theme comes back big; the cheer ----
sfx.add(whoosh(0.6), tEnd - 0.3, 0.04)
pick(tEnd + 0.05, D - 0.4, gain=0.08, lead='glock', drums='light', start=0)
pick(tEnd + 0.05, D - 0.4, gain=0.035, lead='brass', bass=False, comp=False)
sfx.add(pop(), tEnd + 0.1, 0.03, -0.2)
sfx.add(pop(), tEnd + 0.3, 0.03, 0.2)
sfx.add(big_cheer(2.4, 1), le('end') - 0.2, 0.03)
music.add(stab(['G4', 'B4', 'D5', 'G5'], 0.4, 3200), D - 0.75, 0.04)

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
bed = mus * 2.5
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
