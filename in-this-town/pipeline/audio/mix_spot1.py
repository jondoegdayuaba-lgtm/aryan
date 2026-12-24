"""Score + sound design for "Spot the Difference #1".

Usage: venv/bin/python audio/mix_spot1.py render/ep/spot1/build
Writes <build>/mix.wav (48 kHz stereo).
Original music (instruments shared with the Explained series, read from #9's mix): the hook is a whoosh as the camera
swoops in, a title stab and a bouncy groove. The hunt is 12 seconds of a tense pulse and a clock tick each second; the
last three ticks are louder, with a heartbeat thump. TIME'S UP is a buzzer. Each find gets a pop and a "correct" chime,
with sparkles and the groove back between the finds. The end is a fanfare, cheers, the groove and a glockenspiel button.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/spot1/build'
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
GO = w('h1', 9) + 0.25
UP = GO + 12
RV = [w('d1', 3), w('d2', 3), w('d3', 4)]
END = ls('e1')

_yay = fade(EL('a group of kids cheering yay and clapping, short celebration, no music', 2.4, 'yayodd1'), 0.02, 0.5)
_buzz = fade(EL('a short game show time is up buzzer, one loud buzz, no music', 0.9, 'buzzspot1'), 0.005, 0.15)

def correct():
    return ov(bell(1568, 0.9), bell(2093, 1.1) * 0.8)

# ================= the score =================
# the hook
sfx.add(whoosh(0.8), 0.0, 0.03)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.3, 3000), 0.15, 0.034)
music.add(cymbal(1.2, 1), 0.15, 0.01)
groove(0.1, GO - 0.1, 0.048, CH_MAJ, 'marimba', bpm=120)
music.add(stab(['D4', 'G4', 'B4', 'D5'], 0.3, 3200), GO - 0.25, 0.034)
# the hunt: twelve seconds
pulse(GO, UP - 0.05, 0.022, bpm=120)
music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'A3']], UP - GO + 0.2, 900, 0.5, 0.3), GO, 0.014)
for s in range(12):
    last = s >= 9
    sfx.add(tick() * (1.0 if not last else 1.4), GO + s, 0.028 if not last else 0.04, 0.15 * (-1) ** s)
    if last: sfx.add(soft_kick(0.3, 90, 40), GO + s, 0.03)
    sfx.add(tick() * 0.5, GO + s + 0.5, 0.011, -0.15 * (-1) ** s)
music.add(riser(3.0, 300, 1400), UP - 3.0, 0.01)
# time's up
sfx.add(_buzz, UP, 0.04)
sfx.add(whoosh(0.5), UP + 0.02, 0.02)
groove(UP + 0.9, RV[0] - 0.1, 0.036, CH_MAJ, 'marimba', bpm=124)
# the three finds
for k, rv in enumerate(RV):
    sfx.add(pop(), rv, 0.04)
    music.add(correct(), rv + 0.05, 0.03)
    music.add(sparkle(1.2, 3 + k, 14), rv + 0.1, 0.014)
    if k == 2: music.add(cymbal(1.6, 2), rv, 0.016)
    nxt = RV[k + 1] - 0.1 if k < 2 else END
    groove(rv + 0.3, nxt, 0.04, CH_MAJ, 'marimba', bpm=124 + 4 * k)
# the end
for j, (n_, d) in enumerate([('C5', 0.14), ('E5', 0.14), ('G5', 0.14), ('C6', 0.6)]):
    music.add(brass(midi(nm(n_)), d, 2800), END + 0.05 + j * 0.12, 0.024)
music.add(cymbal(1.8, 3), END + 0.4, 0.014)
sfx.add(_yay, END + 0.3, 0.026)
groove(END + 0.5, D, 0.045, CH_MAJ, 'marimba', bpm=128)
for j, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), D - 1.8 + j * 0.12, 0.02, 0.2 * (-1) ** j)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
