"""Score + sound design for "Odd One Out #1" (a new series: three levels of spot-the-different-one).

Usage: venv/bin/python audio/mix_odd1.py render/ep/odd1/build
Writes <build>/mix.wav (48 kHz stereo).
Original music (instruments shared with the Explained series, read from #9's mix): the hook, a bright game-show groove;
each level: a whoosh and a stab as the grid pops in, a ripple of little pops for the items; the countdown: the music
drops to a soft tense pulse with a clock tick every second (higher and louder for the last two); the reveal: a pop, a
"correct" chime with sparkles and a small crowd "ooh"; level 3 gets a drumroll into the reveal; the end: a fanfare,
cheers and the groove.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/odd1/build'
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
LVS = [
    (ls('a1'), w('a1', 10) + 0.55, 5, w('r1', 4)),
    (ls('a2'), w('a2', 7) + 0.25, 5, w('r2', 0)),
    (ls('a3'), w('a3', 11) + 0.45, 4, w('r3', 2)),
]
END = ls('e1')

_ooh = fade(EL('a small kids audience going ooooh in surprise, short, no music', 1.4, 'oohodd1'), 0.01, 0.3)
_yay = fade(EL('a group of kids cheering yay and clapping, short celebration, no music', 2.4, 'yayodd1'), 0.02, 0.5)

def correct():
    return ov(bell(1568, 0.9), bell(2093, 1.1) * 0.8)

# ================= the score =================
# 1. the hook: whoosh, a title stab, the groove
sfx.add(whoosh(0.6), 0.0, 0.03)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.3, 3000), 0.12, 0.034)
music.add(cymbal(1.2, 1), 0.12, 0.01)
groove(0.1, LVS[0][1] - 0.05, 0.05, CH_MAJ, 'marimba', bpm=120)

for k, (t0, c0, n, rv) in enumerate(LVS):
    # the grid pops in
    sfx.add(whoosh(0.5), t0 - 0.25, 0.026)
    music.add(stab([['C4', 'E4', 'G4'], ['D4', 'F#4', 'A4'], ['E4', 'G#4', 'B4']][k], 0.25, 3000), t0, 0.03)
    for j in range(8): sfx.add(pop(), t0 + 0.08 + j * 0.07, 0.006, 0.5 * np.sin(j * 1.7))
    # the countdown: a tense pulse and a clock tick each second (the last two higher, with a heartbeat thump)
    pulse(c0, rv - 0.05, 0.022 + 0.004 * k, bpm=120 + 10 * k)
    music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'A3']], rv - c0 + 0.2, 900, 0.4, 0.3), c0, 0.014)
    for s in range(n):
        last = s >= n - 2
        sfx.add(tick() * (1.0 if not last else 1.4), c0 + s, 0.03 if not last else 0.04, 0.15 * (-1) ** s)
        if last: sfx.add(soft_kick(0.3, 90, 40), c0 + s, 0.03)
        sfx.add(tick() * 0.5, c0 + s + 0.5, 0.012, -0.15 * (-1) ** s)
    if k == 2: music.add(drumroll(rv - c0 - 1.0, 2), c0 + 1.0, 0.016)
    # the reveal
    sfx.add(pop(), rv, 0.04)
    music.add(correct(), rv + 0.05, 0.03)
    music.add(sparkle(1.2, 3 + k, 14), rv + 0.1, 0.014)
    if k == 2: music.add(cymbal(1.6, 2), rv, 0.016)
    sfx.add(_ooh, rv + 0.25, 0.028, 0.2 * (k - 1))
    # back to the groove until the next level (or the end)
    nxt = LVS[k + 1][1] if k < 2 else END
    groove(rv + 0.3, nxt - 0.05 if k < 2 else END, 0.045, CH_MAJ, 'marimba', bpm=120 + 4 * (k + 1))

# 3. the end: fanfare, cheers, groove to the finish
for j, (n_, d) in enumerate([('C5', 0.14), ('E5', 0.14), ('G5', 0.14), ('C6', 0.6)]):
    music.add(brass(midi(nm(n_)), d, 2800), END + 0.05 + j * 0.12, 0.024)
music.add(cymbal(1.8, 3), END + 0.4, 0.014)
sfx.add(_yay, END + 0.3, 0.026)
groove(END + 0.5, D, 0.045, CH_MAJ, 'marimba', bpm=128)
for j, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), D - 1.8 + j * 0.12, 0.02, 0.2 * (-1) ** j)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
