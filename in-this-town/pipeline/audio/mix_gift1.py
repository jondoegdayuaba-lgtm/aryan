"""Score + sound design for "Pick a Present #1" (Christmas edition).

Usage: venv/bin/python audio/mix_gift1.py render/ep/gift1/build
Writes <build>/mix.wav (48 kHz stereo).
Original music (instruments shared with the Explained series, read from #9's mix): a bright festive groove with
sleigh bells and glockenspiel under the hook; "LOCKED IN!": a lock clunk; each present: a drumroll on "is...", a pop
as the lid flies off and a magic shimmer; 1. the controller: a ta-da fanfare and sparkles; 2. the sock: everything
stops, a sad trombone "wah wah wah"; 3. the puppy: a happy bark, an "aww", cheers, a big fanfare; the end: the groove
with bells and a warm "Merry Christmas" sparkle.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/gift1/build'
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
OP = [w('o1', 3) + 0.3, w('o2', 3) + 0.3, w('o3', 4) + 0.3]
RS = [ls('r1') - 0.05, ls('r2') - 0.05, ls('r3') - 0.05]
END = ls('e1')

_bells = fade(EL('jingling sleigh bells, steady festive rhythm, no music', 4.0, 'bellsgift1'), 0.05, 0.3)
_woof = fade(EL('one happy small dog bark, a single woof, no music', 0.6, 'woof14')[:secs(0.5)], 0.003, 0.1)
_aww = fade(EL('a small kids audience going awww, adorable, short, no music', 1.4, 'awwgift1'), 0.01, 0.3)
_yay = fade(EL('a group of kids cheering yay and clapping, short celebration, no music', 2.4, 'yayodd1'), 0.02, 0.5)
_ooh = fade(EL('a small kids audience going ooooh in surprise, short, no music', 1.4, 'oohodd1'), 0.01, 0.3)

def bells(t0, t1, gain):
    t = t0
    while t < t1:
        seg = _bells[:secs(min(4.0, t1 - t))]
        sfx.add(fade(seg, 0.02, 0.15), t, gain); t += 4.0

def trombone(t0, gain):
    # the sad "wah wah wah waaah", a muted brass falling a semitone each time
    for k, (n_, d) in enumerate([('D4', 0.42), ('C#4', 0.42), ('C4', 0.42), ('B3', 1.3)]):
        x = brass(midi(nm(n_)), d, 1200)
        if k == 3:   # the last one wobbles
            tt = tvec(d); x = x * (1 + 0.35 * np.sin(2 * np.pi * 6 * tt)) * 0.8
        music.add(x, t0 + k * 0.48, gain)

# ================= the score =================
# the hook: festive groove, bells, a whoosh; the numbers: three glock notes
sfx.add(whoosh(0.5), 0.0, 0.026)
music.add(ov(*[bell(f, 1.2) for f in (1047, 1319, 1568)]), 0.05, 0.016)
groove(0.1, OP[0] - 0.6, 0.042, CH_MAJ, 'marimba', bpm=126)
bells(0.1, OP[0] - 0.6, 0.02)
for k, (i, n_) in enumerate([(3, 'C6'), (4, 'E6'), (6, 'G6')]): music.add(glock(midi(nm(n_)), 0.9), w('h1', i), 0.022)
# "No changing your mind!": a clunk and a lock click
sfx.add(clunk(), ls('h2') + 0.15, 0.03)
sfx.add(blip(1800, 0.05), ls('h2') + 0.3, 0.012)

for k in range(3):
    t0 = ls(['o1', 'o2', 'o3'][k])
    # the drumroll into the pop
    music.add(drumroll(OP[k] - t0 + 0.05, k), t0, 0.016)
    sfx.add(pop(), OP[k], 0.045)
    sfx.add(whoosh(0.45), OP[k] + 0.02, 0.022)
    music.add(shimmer(1.2, 1760), OP[k] + 0.1, 0.012)
    if k == 0:
        for j, (n_, d) in enumerate([('C5', 0.14), ('E5', 0.14), ('G5', 0.14), ('C6', 0.6)]):
            music.add(brass(midi(nm(n_)), d, 2800), RS[k] + 0.15 + j * 0.12, 0.024)
        music.add(sparkle(1.2, 3, 14), RS[k] + 0.2, 0.014)
        sfx.add(_ooh, RS[k] + 0.4, 0.024)
        groove(RS[k] + 0.6, ls('o2') - 0.1, 0.04, CH_MAJ, 'marimba', bpm=126)
        bells(RS[k] + 0.6, ls('o2') - 0.1, 0.016)
    elif k == 1:
        sfx.add(tape_stop(0.5), RS[k] + 0.05, 0.02)
        trombone(RS[k] + 0.5, 0.03)
        sfx.add(_bells[:secs(0.6)] * 0.0, RS[k], 0.0)
    else:
        sfx.add(_woof, RS[k] + 0.3, 0.04, 0.2)
        sfx.add(_woof, RS[k] + 0.85, 0.032, -0.2)
        sfx.add(_aww, RS[k] + 0.5, 0.026)
        sfx.add(_yay, RS[k] + 1.2, 0.024)
        for j, (n_, d) in enumerate([('G4', 0.14), ('C5', 0.14), ('E5', 0.14), ('G5', 0.14), ('C6', 0.7)]):
            music.add(brass(midi(nm(n_)), d, 3000), RS[k] + 0.2 + j * 0.11, 0.026)
        music.add(cymbal(1.8, 2), RS[k] + 0.2, 0.016)
        music.add(sparkle(1.6, 7, 16), RS[k] + 0.3, 0.016)

# the end: groove + bells, a warm sparkle on "Merry Christmas", the button
groove(END - 0.2, D, 0.042, CH_MAJ, 'marimba', bpm=126)
bells(END - 0.2, D, 0.018)
music.add(ov(*[bell(f, 1.6) for f in (1047, 1319, 1568, 2093)]), w('e1', 8), 0.018)
music.add(sparkle(1.6, 9, 14), w('e1', 8), 0.014)
for j, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), D - 1.6 + j * 0.12, 0.02, 0.2 * (-1) ** j)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
