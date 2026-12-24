"""Score + sound design for "Zoom Quiz #1" (a new series: guess what it is from a super zoomed-in picture).

Usage: venv/bin/python audio/mix_zoom1.py render/ep/zoom1/build
Writes <build>/mix.wav (48 kHz stereo).
Original music (instruments shared with the Explained series, read from #9's mix): a bright, curious quiz groove under
each "Number N"; while the picture slowly zooms out, the music drops to a soft mystery pad with a gentle rising tone and
a clock tick every second (the last one higher); the reveal: a whoosh out, a pop, a "correct" chime with sparkles and a
small "ooh"; the last round (GENIUS) gets a drumroll and a cymbal; the end: a fanfare, cheers and the groove.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/zoom1/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

_src = open(os.path.join(HERE, 'mix_explain9.py')).read()
exec(_src[_src.index('# ---- instruments (the series\' own) ----'):_src.index('# ================= the score =================')])
from elsfx import el_sfx
EL = lambda text, d, tag: el_sfx(text, d, tag=tag)

# ---- key moments (the same formulas as the shot list) ----
RV = [w('r1', 2), w('r2', 0), w('r3', 0), w('r4', 2), w('r5', 0)]
Q0 = [0, ls('q2'), ls('q3'), ls('q4'), ls('q5')]
C0 = [min(le(q) + 0.15, rv - 1.0) for q, rv in zip(['q1', 'q2', 'q3', 'q4', 'q5'], RV)]
END = ls('e1')

_ooh = fade(EL('a small kids audience going ooooh in surprise, short, no music', 1.4, 'oohodd1'), 0.01, 0.3)
_yay = fade(EL('a group of kids cheering yay and clapping, short celebration, no music', 2.4, 'yayodd1'), 0.02, 0.5)

def correct():
    return ov(bell(1568, 0.9), bell(2093, 1.1) * 0.8)

# ================= the score =================
sfx.add(whoosh(0.5), 0.0, 0.026)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.3, 3000), 0.1, 0.03)
for k in range(5):
    t0, c0, rv = Q0[k], C0[k], RV[k]
    # "Number N": a curious groove under the question
    groove(t0 + 0.05, c0, 0.04, CH_MAJ, 'marimba', drums=k > 0, bpm=116 + 4 * k)
    if k > 0: music.add(stab([['C4', 'E4', 'G4'], ['D4', 'F#4', 'A4'], ['E4', 'G#4', 'B4'], ['F4', 'A4', 'C5'], ['G4', 'B4', 'D5']][k], 0.22, 2800), t0 + 0.05, 0.026)
    # the slow zoom out: a mystery pad, a rising tone, ticks
    music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'A3', 'C4']], rv - c0 + 0.2, 900, 0.3, 0.3), c0, 0.014)
    sfx.add(riser(rv - c0, 180, 900) * 0.6, c0, 0.006)
    n = max(1, round(rv - c0)); step = (rv - c0) / n
    for s in range(n):
        last = s == n - 1
        sfx.add(tick() * (1.4 if last else 1.0), c0 + s * step, 0.04 if last else 0.03, 0.15 * (-1) ** s)
    if k == 4: music.add(drumroll(rv - c0 - 0.3, 5), c0 + 0.3, 0.016)
    # the reveal
    sfx.add(whoosh(0.45), rv - 0.1, 0.03)
    sfx.add(pop(), rv + 0.05, 0.03)
    music.add(correct(), rv + 0.1, 0.03)
    music.add(sparkle(1.2, 3 + k, 14), rv + 0.15, 0.014)
    if k == 4: music.add(cymbal(1.6, 2), rv, 0.016)
    sfx.add(_ooh, rv + 0.3, 0.026, 0.2 * (k - 2) / 2)
    nxt = Q0[k + 1] if k < 4 else END
    groove(rv + 0.4, nxt, 0.04, CH_MAJ, 'marimba', bpm=124)

# the end: fanfare, cheers, groove to the finish
for j, (n_, d) in enumerate([('C5', 0.14), ('E5', 0.14), ('G5', 0.14), ('C6', 0.6)]):
    music.add(brass(midi(nm(n_)), d, 2800), END + 0.05 + j * 0.12, 0.024)
music.add(cymbal(1.8, 3), END + 0.4, 0.014)
sfx.add(_yay, END + 0.3, 0.026)
groove(END + 0.5, D, 0.045, CH_MAJ, 'marimba', bpm=128)
for j, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), D - 1.8 + j * 0.12, 0.02, 0.2 * (-1) ** j)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
