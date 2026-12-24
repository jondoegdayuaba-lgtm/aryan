"""Score + sound design for "Guess the Shadow #1" (Christmas edition).

Usage: venv/bin/python audio/mix_gts1.py render/ep/gts1/build
Writes <build>/mix.wav (48 kHz stereo).
Original music (instruments shared with the Explained series, read from #9's mix): a festive marimba groove with
sleigh bells under the questions; each countdown is three clock ticks over a tense pulse (the last tick louder, with a
heartbeat thump); each reveal is a whoosh, a flash "shing", a correct chime and sparkles, with an "ooh" from kids on the
harder ones; the bonus (Pepper) gets two happy barks and an "aww". The end: fanfare, cheers, the groove, a bell button.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/gts1/build'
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
RV = [ls(i) + 0.03 for i in ['r1', 'r2', 'r3', 'r4', 'r5']]
Q0 = [0, ls('q2'), ls('q3'), ls('q4'), ls('q5')]
C0 = [min(le(i) + 0.15, RV[k] - 1.0) for k, i in enumerate(['q1', 'q2', 'q3', 'q4', 'q5'])]
END = ls('e1')

_bells = fade(EL('jingling sleigh bells, steady festive rhythm, no music', 4.0, 'bellsgift1'), 0.05, 0.3)
_woof = fade(EL('one happy small dog bark, a single woof, no music', 0.6, 'woof14')[:secs(0.5)], 0.003, 0.1)
_aww = fade(EL('a small kids audience going awww, adorable, short, no music', 1.4, 'awwgift1'), 0.01, 0.3)
_yay = fade(EL('a group of kids cheering yay and clapping, short celebration, no music', 2.4, 'yayodd1'), 0.02, 0.5)
_ooh = fade(EL('a small kids audience going ooooh in surprise, short, no music', 1.4, 'oohodd1'), 0.01, 0.3)

def bells(t0, t1, gain):
    t = t0
    while t < t1 - 0.05:
        seg = _bells[:secs(min(4.0, t1 - t))]
        sfx.add(fade(seg, 0.02, 0.15), t, gain); t += 4.0

def correct():
    return ov(bell(1568, 0.9), bell(2093, 1.1) * 0.8)

# ================= the score =================
sfx.add(whoosh(0.6), 0.0, 0.026)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.3, 3000), 0.1, 0.032)
for k in range(5):
    q0, c0, rv = Q0[k], C0[k], RV[k]
    # the question: the festive groove (round 1 starts with the hook)
    groove(q0 + (0.1 if k == 0 else 0.0), c0 - 0.05, 0.044, CH_MAJ, 'marimba', bpm=124)
    bells(q0 + (0.1 if k == 0 else 0.0), c0 - 0.05, 0.016)
    # the countdown
    pulse(c0, rv - 0.05, 0.02 + 0.003 * k, bpm=120 + 6 * k)
    music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'A3']], rv - c0 + 0.2, 900, 0.4, 0.3), c0, 0.012)
    n = 3; step = (rv - c0) / n
    for s in range(n):
        last = s == n - 1
        sfx.add(tick() * (1.0 if not last else 1.4), c0 + s * step, 0.03 if not last else 0.04, 0.15 * (-1) ** s)
        if last: sfx.add(soft_kick(0.3, 90, 40), c0 + s * step, 0.03)
    # the reveal
    sfx.add(whoosh(0.35), rv - 0.12, 0.02)
    music.add(shimmer(1.0, 2400), rv, 0.014)
    music.add(correct(), rv + 0.05, 0.03)
    music.add(sparkle(1.2, 3 + k, 14), rv + 0.1, 0.014)
    if k >= 2 and k < 4: sfx.add(_ooh, rv + 0.25, 0.026, 0.2 * (k - 2))
    if k == 4:
        sfx.add(_woof, rv + 0.45, 0.04, 0.2); sfx.add(_woof, rv + 0.95, 0.032, -0.2)
        sfx.add(_aww, rv + 0.6, 0.026)
        music.add(cymbal(1.6, 2), rv, 0.016)
    nxt = Q0[k + 1] if k < 4 else END
    if nxt - rv > 0.8: groove(rv + 0.3, nxt, 0.04, CH_MAJ, 'marimba', bpm=124)
# the end
for j, (n_, d) in enumerate([('C5', 0.14), ('E5', 0.14), ('G5', 0.14), ('C6', 0.6)]):
    music.add(brass(midi(nm(n_)), d, 2800), END + 0.05 + j * 0.12, 0.024)
music.add(cymbal(1.8, 3), END + 0.4, 0.014)
sfx.add(_yay, END + 0.3, 0.024)
groove(END + 0.5, D, 0.044, CH_MAJ, 'marimba', bpm=128)
bells(END + 0.5, D, 0.016)
music.add(ov(*[bell(f, 1.6) for f in (1047, 1319, 1568, 2093)]), w('e1', 8), 0.018)
for j, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), D - 1.8 + j * 0.12, 0.02, 0.2 * (-1) ** j)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
