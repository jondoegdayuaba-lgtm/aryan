"""Score + sound design for "Explained #16: Why do you get dizzy after spinning?".

Usage: venv/bin/python audio/mix_explain16.py render/ep/explain16/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own (the instruments and many sounds are shared with #9, read from its mix): the hook (Max
spinning: whooshes going round, a fast chiptune; the stop: a tape-stop and a woozy slide whistle) and a twinkle for "your
EARS"; a bouncy groove for the spinning contest, a drumroll for "Ready... set..." and the whooshes going round at "SPIN!";
a fanfare for "the spinning CHAMPION"; the stop: a tape-stop; Max's POV: a woozy, wobbly pad and cartoon dizzy birds;
inside the head: the curious groove, liquid sloshing as the head turns, a twinkle for the tiny hairs, a ding as the brain
gets the message, a slosh and a screech as the head stops; the glass on its turntable: a whirr, a swirl, a click as it
stops, a squeaky duck; the confused brain and a big "WHAT?!"; the dizzy birds again; "I'm fine!" nervous plucks; a wobbly
walk, a slide whistle and a flop; Pepper's turn: the chiptune again, a bark, a flop; "Pepper WINS!" a fanfare and the sting.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain16/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# the instruments and sounds of #9 (marimba, glock, brass, stab, pz, strings, groove, chip, the sound effects)
_src = open(os.path.join(HERE, 'mix_explain9.py')).read()
exec(_src[_src.index('# ---- instruments (the series\' own) ----'):_src.index('# ================= the score =================')])
from elsfx import el_sfx

# ---- key moments (the same formulas as the shot list) ----
tH1 = w('n01', 5) - 0.1
tEars = w('n01', 17)
tSpin, tStop = w('l1', 2) - 0.05, w('n03', 2) + 0.05
tPush, tIn = w('n04', 1), w('n04', 3) + 0.1
tTurn, tHalt = w('n05', 2) - 0.1, w('n07', 3) - 0.05
tCup = w('n07', 8) - 0.1; tGlass = tCup + 0.45
tWhat = w('n08', 17) - 0.05
tFall = w('n10', 2) - 0.05
tDog, tFlop = w('n11', 1), ls('l2') - 0.45
END = le('l2') + 0.25

# ---- sounds for #16 ----
EL = lambda text, d, tag: el_sfx(text, d, tag=tag)
_birds = fade(EL('cartoon dizzy birds tweeting in a circle after a bonk on the head, no music', 2.5, 'dizzy16'), 0.1, 0.4)
_slosh = fade(EL('liquid sloshing inside a small tube, short, no music', 1.2, 'slosh16'), 0.05, 0.3)
_swirl = fade(EL('water swirling round in a glass, no music', 2.5, 'swirl16'), 0.1, 0.5)
_squeak = fade(EL('a rubber duck squeak, one short squeak, no music', 0.5, 'duck16')[:secs(0.4)], 0.003, 0.08)
_woof = fade(EL('one happy small dog bark, a single woof, no music', 0.6, 'woof14')[:secs(0.5)], 0.003, 0.1)
_click = fade(EL('one big chunky plastic arcade button pressed, a loud click, no music', 0.5, 'click14')[:secs(0.35)], 0.002, 0.08)

def swoosh_round(t0, t1, period, gain, seed=0):
    """whooshes going round: one per turn, panned left-right"""
    k = 0; t = t0
    while t < t1 - 0.2:
        sfx.add(whoosh(min(0.5, period * 0.9)), t, gain, 0.6 * np.sin(k * 1.9)); t += period; k += 1

def woozy(d, f=220):
    """a woozy, detuned, wobbling pad"""
    t = tvec(d); vib = 1 + 0.03 * np.sin(2 * np.pi * 0.7 * t)
    s = sum(np.sin(2 * np.pi * np.cumsum(np.full(len(t), f * m * vib)) / SR) for m in (1, 1.5, 2.02))
    return fade(lp(s * 0.25, 1400), 0.3, 0.5)

# ================= the score =================
# 1. the hook: Max spinning (whooshes round, a fast chiptune), the stop (tape-stop, a woozy slide whistle); "EARS"
chip(0.0, tH1 + 0.05, 0.02, bpm=168)
swoosh_round(0.05, tH1, 0.78, 0.016)
sfx.add(tape_stop(0.5), tH1 - 0.05, 0.02)
sfx.add(slide_whistle(1.0, 900, 300), tH1 + 0.3, 0.012)
sfx.add(_birds[:secs(w('n01', 10) - tH1 - 0.3)], tH1 + 0.3, 0.02)
mystery(w('n01', 10) - 0.2, ls('n02') - 0.1, 0.026)
sfx.add(ov(bell(1760, 1.2), sparkle(1.2, 3, 12) * 0.6), tEars, 0.018, 0.3)
sfx.add(whoosh(0.5), w('n01', 10) - 0.35, 0.02)
# 2. the spinning contest: a bouncy groove; "Ready... set...": a drumroll; "SPIN!": the whooshes going round
groove(ls('n02') - 0.2, tSpin, 0.026, CH_MAJ, 'marimba', bpm=120)
sfx.add(drumroll(tSpin - w('l1', 0) + 0.05, 3), w('l1', 0), 0.018)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.25, 3000), tSpin + 0.02, 0.036)
music.add(cymbal(1.0, 4), tSpin + 0.02, 0.012)
chip(tSpin + 0.05, tStop + 0.05, 0.024, bpm=176)
swoosh_round(tSpin + 0.3, tStop, 0.7, 0.014)
# 3. "the spinning CHAMPION!": a fanfare
for k, (n_, d) in enumerate([('G4', 0.14), ('C5', 0.14), ('E5', 0.14), ('G5', 0.6)]):
    music.add(brass(midi(nm(n_)), d, 2600), w('m1', 3) + k * 0.13, 0.024)
# 4. "Then they stopped.": a tape-stop and a thud; Max's POV: a woozy pad, the dizzy birds, wobbly slide whistles
sfx.add(tape_stop(0.6), tStop - 0.1, 0.026)
sfx.add(thud(2), tStop + 0.05, 0.02)
music.add(woozy(tPush - ls('m2') + 0.4, 196), ls('m2') - 0.2, 0.03)
sfx.add(_birds, ls('m2') + 0.2, 0.022)
for k, (a, b) in enumerate([(500, 300), (300, 550), (550, 250)]): sfx.add(slide_whistle(0.6, a, b), ls('m2') + 0.1 + k * 0.75, 0.008, 0.4 * (-1) ** k)
# 5. "Here's why.": a riser and a whoosh into the head
sfx.add(riser(tIn - tPush + 0.2, 300, 3000), tPush - 0.2, 0.016)
sfx.add(whoosh(0.8), tIn - 0.35, 0.03)
# 6. inside the head: the curious groove; three loops (a twinkle each), "liquid" (a slosh)
groove(tIn, tCup - 0.05, 0.028, CH_MIN, 'marimba', bpm=98)
for k, n_ in enumerate(['C6', 'E6', 'G6']): music.add(glock(midi(nm(n_)), 0.8), w('n04', 7) + k * 0.16, 0.014, 0.3 * (k - 1))
sfx.add(_slosh, w('n04', 12) - 0.05, 0.022, 0.3)
# 7. the magnifier: the head turns (a slosh), the hairs bend (a twinkle), the brain gets it (a ding)
sfx.add(whirr(1.2), tTurn, 0.008, 0.3)
sfx.add(_slosh, tTurn + 0.1, 0.03, 0.2)
sfx.add(ov(bell(2093, 1.0), sparkle(1.0, 5, 14) * 0.6), w('n05', 7) + 0.1, 0.016)
music.add(ov(bell(1568, 1.2), bell(2349, 1.0) * 0.5), w('n05', 13), 0.02)
#    "the liquid starts spinning WITH you": a calm rising glide
sfx.add(fade(glide(300, 900, 1.2, 'sine'), 0.05, 0.3), w('n06', 8), 0.012)
#    the head stops: a screech-ish tape stop... the liquid keeps going (a slosh)
sfx.add(tape_stop(0.5), tHalt - 0.05, 0.02)
sfx.add(_slosh, tHalt + 0.1, 0.034, -0.2)
# 8. the glass on its turntable: a whirr, a swirl, a click as it stops, a squeak
sfx.add(whirr(tGlass - tCup + 0.1), tCup, 0.012)
sfx.add(_swirl, tCup, 0.034)
sfx.add(_click, tGlass - 0.02, 0.04)
sfx.add(_squeak, tGlass + 0.55, 0.04, 0.2)
for k, n_ in enumerate(['G4', 'C5', 'E5']): music.add(pz(midi(nm(n_)), 0.35, 0.6), tCup + 0.05 + k * 0.18, 0.026)
# 9. "Your ears say... your eyes say...": two bloops; "WHAT?!": a stab, a boing, a cymbal
groove(tCup + 2.3, tWhat - 0.05, 0.022, CH_MIN, 'marimba', drums=False, bpm=98)
sfx.add(bloop(300, 700, 0.25), w('n08', 4), 0.016, -0.3)
sfx.add(bloop(700, 300, 0.25), w('n08', 9), 0.016, 0.3)
music.add(stab(['C4', 'D#4', 'F#4', 'A4', 'C5'], 0.45, 3200), tWhat, 0.05)
sfx.add(boing(140, 0.5), tWhat + 0.1, 0.02)
music.add(cymbal(1.4, 6), tWhat, 0.016)
# 10. "That's the dizzy feeling.": the birds
sfx.add(_birds, ls('n09') - 0.1, 0.022)
music.add(woozy(ls('m3') - ls('n09') + 0.2, 220), ls('n09') - 0.1, 0.02)
# 11. "I'm fine! Totally fine!": nervous plucks; "He was not fine.": wobbly steps, a slide whistle, a flop
for k, n_ in enumerate(['C4', 'E4', 'D#4', 'G4', 'F#4']): music.add(pz(midi(nm(n_)), 0.3, 0.6), ls('m3') + k * 0.24, 0.026, 0.2 * (-1) ** k)
for k in range(4): sfx.add(thud(10 + k) * 0.6, ls('n10') + k * 0.28, 0.01, 0.3 * (-1) ** k)
sfx.add(slide_whistle(0.6, 1400, 300), tFall - 0.1, 0.016)
sfx.add(thud(4), tFall + 0.45, 0.04)
sfx.add(boing(120, 0.5), tFall + 0.5, 0.014)
sfx.add(_birds, tFall + 0.6, 0.018)
# 12. Pepper's turn: the chiptune again, a bark, a flop
chip(tDog, tFlop + 0.1, 0.022, bpm=184)
sfx.add(_woof, tDog + 0.15, 0.04, 0.2)
swoosh_round(tDog + 0.3, tFlop, 0.55, 0.01)
sfx.add(thud(6), tFlop + 0.35, 0.034)
sfx.add(slide_whistle(0.5, 1000, 250), tFlop - 0.05, 0.012)
# 13. "Pepper WINS!": a fanfare and the sting
for k, (n_, d) in enumerate([('C5', 0.14), ('E5', 0.14), ('G5', 0.14), ('C6', 0.6)]):
    music.add(brass(midi(nm(n_)), d, 2800), w('l2', 1) + k * 0.13, 0.026)
sfx.add(crowd(1.6, 2) * 0.6, w('l2', 1), 0.012)
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.5, 2800), END - 0.05, 0.04)
music.add(cymbal(1.6, 2), END - 0.05, 0.012)
for k, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), END + 0.2 + k * 0.12, 0.02, 0.2 * (-1) ** k)
sfx.add(whoosh(0.5), END - 0.2, 0.015)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
