"""Score + sound design for "Explained #13: What happens when you crack your knuckles?".

Usage: venv/bin/python audio/mix_explain13.py render/ep/explain13/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own (the instruments and many sounds are shared with #9, read from its mix): two knuckle
cracks and a whoosh into the giant knuckle, where a bubble pops into being (a deep round POP and a bell); a playful
kitchen groove with crack after crack; three big cracks for "Listen to this!"; a squish for "Ew!", a stab for "Stop!" and
a shocked sting for "fall off"; a riser and a whoosh for "zoom in"; the curious explainer groove inside the knuckle, a pop
for each label, a sparkle for the gas and a fizzing soda; a rubbery stretch as the bones pull apart; the groove drops to a
heartbeat and a riser, and the bubble forms: a big POP, a boom, a cymbal; "Again!": a dud, a bloop and a "?"; a ticking
clock while the bubble melts back; a little march for the doctor's sixty years (cracks and calendar pages); two dings for
"both hands fine"; a soft pad for "tell a grown-up"; a fast chiptune time-lapse with a whirring clock; one tiny pop, a
satisfied sparkle; a wah-wah for Lily's verdict and the sting.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain13/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# the instruments and sounds of #9 (marimba, glock, brass, stab, pz, strings, groove, pulse, march, chip, the sound effects)
_src = open(os.path.join(HERE, 'mix_explain9.py')).read()
exec(_src[_src.index('# ---- instruments (the series\' own) ----'):_src.index('# ================= the score =================')])
from elsfx import el_sfx

# ---- key moments (the same formulas as the shot list) ----
HC = [w('n01', 2) - 0.02, w('n01', 4) - 0.02]
tIn, tPop0 = w('n01', 6) - 0.12, w('n01', 6) + 0.02
C3 = [ls('n02') + 0.2, w('n02', 2) + 0.1, w('n02', 4) + 0.1, w('n02', 7) + 0.05]
C4 = [le('m1') + 0.22, le('m1') + 0.55, le('m1') + 0.88]
tEw, tStop, tFall = w('l1', 0), w('l1', 1), w('l1', 6)
tZoom = w('n03', 3)
t7 = tZoom + 0.4
tBone, tBag, tJuice = w('n04', 5), w('n04', 10), w('n04', 13)
tGas, tFizz = w('n05', 4), w('n05', 10) - 0.15
tPull0, tPull1 = w('n06', 5) - 0.1, w('n06', 11) + 0.2
tPop = w('n07', 8) - 0.04
tS11, tAgain, tHuh = ls('m2') - 0.1, w('m2', 0) + 0.15, w('m2', 1)
tS12 = ls('n08') - 0.1
tS13, tAtt = ls('n09') - 0.1, w('n09', 6)
tDoc = w('n09', 7) - 0.1
CD = []
_t = w('n09', 9) - 0.05
while _t < le('n09') - 0.1: CD.append(_t); _t += 0.34
tS15, tOK = ls('n10') - 0.1, w('n10', 1)
tS16 = ls('n11') - 0.1
tS17, tTL0, tTL1 = ls('n12') - 0.15, w('n12', 2), le('n12') + 0.15
tP = le('n12') + 0.45
tS19 = ls('l2') - 0.1
END = le('l2') + 0.25

# ---- sounds for #13 ----
EL = lambda text, d, tag: el_sfx(text, d, tag=tag)
_crack = fade(EL('a single sharp knuckle crack, one quick joint pop, very close up, no music', 0.5, 'crack13')[:secs(0.3)], 0.002, 0.08)
_fizz = fade(EL('a soda bottle cap twisted open, a short hiss then fizzing bubbles, no music', 1.6, 'fizz13'), 0.005, 0.3)
_bigpop = fade(EL('one big round satisfying cartoon bubble pop, deep and bouncy, no music', 0.8, 'bigpop13')[:secs(0.7)], 0.002, 0.12)

def wahwah(t0, gain=0.03):
    """a sad trombone wah-wah, from brass"""
    for k, (n_, d) in enumerate([('A#3', 0.35), ('A3', 0.35), ('G#3', 0.35), ('G3', 0.9)]):
        music.add(brass(midi(nm(n_)), d, 1600), t0 + k * 0.38, gain)

# ================= the score =================
# 1. the hook: two cracks; a whoosh into the knuckle; the bubble pops into being
music.add(stab(['A3', 'C4', 'E4', 'A4'], 0.25, 2600), HC[0], 0.026)
for k, t_ in enumerate(HC): sfx.add(_crack, t_, 0.05, [-0.15, 0.15][k])
sfx.add(whoosh(0.5), tIn - 0.25, 0.026)
sfx.add(_bigpop, tPop0 - 0.01, 0.055); sfx.add(soft_kick(0.4, 120, 45), tPop0, 0.03)
sfx.add(ov(bell(1568, 1.0), bell(2349, 0.8) * 0.4), tPop0 + 0.02, 0.018)
music.add(cymbal(1.2, 2), tPop0, 0.01)
mystery(tPop0 + 0.2, ls('n02') - 0.2, 0.022)
sfx.add(shimmer(1.4, 2093), w('n01', 9), 0.01)
# 2. the kitchen: a playful groove; crack after crack
groove(ls('n02') - 0.25, tZoom - 0.1, 0.028, CH_MAJ, 'marimba', bpm=108)
for k, t_ in enumerate(C3): sfx.add(_crack, t_, 0.038, 0.15 * (-1) ** k)
# 3. "Listen to this!": three BIG cracks, each with a hit
for k, t_ in enumerate(C4):
    sfx.add(_crack, t_, 0.06, 0.1 * (-1) ** k); sfx.add(soft_kick(0.25, 140, 60), t_, 0.02)
music.add(stab(['C4', 'E4', 'G4'], 0.18, 2800), C4[-1], 0.026)
# 4. "Ew!" (a squish and a slide down), "Stop!" (a stab), "fall off" (a shocked sting)
sfx.add(squish(0.4, 3), tEw, 0.022); sfx.add(slide_whistle(0.5, 1200, 450), tEw + 0.1, 0.01)
music.add(stab(['D3', 'A3', 'D4', 'F4'], 0.3, 3000), tStop, 0.032)
music.add(stab(['C3', 'F#3', 'C4', 'D#4'], 0.35, 3200), tFall, 0.034)
sfx.add(ov(bell(1760, 0.5), bell(2637, 0.4) * 0.5), tFall + 0.05, 0.012)
# 5. "Let's zoom in.": a riser and a whoosh into the knuckle
sfx.add(riser(t7 - tZoom + 0.3, 300, 3000), tZoom - 0.3, 0.018)
sfx.add(whoosh(0.8), t7 - 0.35, 0.034)
# 6. inside the knuckle: the curious explainer groove; a pop for each label; sparkle for the gas; a fizzing soda
groove(t7, ls('n07') - 0.1, 0.03, CH_MIN, 'marimba', bpm=96)
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('C4'))], ls('n07') - t7, cutoff=700, a=0.5, r=0.4), t7, 0.014)
for k, t_ in enumerate([tBone, tBone + 0.15, tBag, tJuice]): sfx.add(pop(), t_, 0.02, [-0.25, 0.25, 0.0, 0.0][k])
sfx.add(squish(0.35, 5), tJuice + 0.05, 0.012)
sfx.add(ov(bell(2093, 0.9), sparkle(0.9, 4, 18) * 0.6), tGas, 0.018)
sfx.add(_fizz, tFizz, 0.03, 0.15)
# 7. the bones pull apart: a rubbery stretch, a creak, and the groove thins out
sfx.add(stretch(tPull1 - tPull0), tPull0, 0.016)
sfx.add(bloop(180, 360, 0.4), tPull1 - 0.3, 0.014)
# 8. the gas gathers (a riser and a heartbeat)... POP!
sfx.add(riser(tPop - ls('n07') + 0.1, 250, 3200), ls('n07') - 0.1, 0.02)
for k in range(int((tPop - ls('n07')) / 0.55) + 1): sfx.add(heartbeat(), ls('n07') + k * 0.55, 0.02)
sfx.add(_bigpop, tPop - 0.01, 0.07); sfx.add(soft_kick(0.6, 100, 38), tPop, 0.05)
music.add(stab(['A2', 'E3', 'A3', 'C#4', 'E4'], 0.45, 3000), tPop, 0.045)
music.add(cymbal(1.6, 3), tPop, 0.016)
sfx.add(ov(bell(1568, 1.2), bell(2349, 1.0) * 0.4), tPop + 0.05, 0.016)
# 9. "Again!": a push and a dud; "Huh?": a question bloop
sfx.add(whip(0.2), tAgain - 0.1, 0.014)
sfx.add(muffled_knock(), tAgain + 0.05, 0.03)
sfx.add(bloop(500, 260, 0.35), tHuh + 0.05, 0.02)
for k, n_ in enumerate(['E4', 'D#4', 'D4']): music.add(pz(midi(nm(n_)), 0.3, 0.6), tHuh + 0.3 + k * 0.25, 0.024)
sfx.add(bloop(300, 700, 0.3), w('m2', 2), 0.018, 0.2)
# 10. "about twenty minutes": a ticking clock; the bubble melts back (a soft reverse swell)
music.add(pad([midi(nm('F3')), midi(nm('A3')), midi(nm('C4')), midi(nm('E4'))], ls('n09') - tS12, cutoff=900, a=0.4, r=0.4), tS12, 0.026)
for k in range(int((le('n08') - w('n08', 2)) / 0.16)): sfx.add(tick(), w('n08', 2) + k * 0.16, 0.01, 0.3 if k % 2 else -0.3)
sfx.add(reverse_swell(1.6), le('n08') - 1.4, 0.012)
# 11. "it won't wreck your fingers": a light groove; "still attached!": a ding
groove(tS13, tDoc, 0.026, CH_MAJ, 'glock', drums=False, bpm=104)
sfx.add(ov(bell(2093, 0.8), bell(3136, 0.6) * 0.4), tAtt, 0.018)
# 12. the doctor: a little march for the sixty years; soft cracks; calendar pages flip
march(tDoc, ls('n10') - 0.15, 0.03, bpm=116)
for k, t_ in enumerate(CD): sfx.add(_crack, t_, 0.026, -0.15)
for k in range(int((w('n09', 20) + 0.2 - (w('n09', 9) - 0.1)) / 0.12)): sfx.add(page_flip(k), w('n09', 9) - 0.1 + k * 0.12, 0.008, 0.25)
# 13. "Both hands ended up totally fine.": a proud stab and two dings
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.45, 2800), tS15 + 0.15, 0.036)
for k in range(2): sfx.add(ov(bell(2093 + 300 * k, 0.8), bell(3136, 0.5) * 0.4), tOK + 0.12 * k, 0.02, [-0.2, 0.2][k])
groove(tS15 + 0.3, tS16, 0.022, CH_MAJ, 'marimba', drums=False, bpm=104)
# 14. "tell a grown-up": a soft pad and a glock
music.add(pad([midi(nm('F3')), midi(nm('A3')), midi(nm('C4')), midi(nm('F4'))], tS17 - tS16 + 0.2, cutoff=900, a=0.3, r=0.4), tS16, 0.026)
sfx.add(glock(midi(nm('A5')), 0.6), tS16 + 0.5, 0.012, 0.25)
# 15. the twenty-minute wait: a fast chiptune time-lapse, a whirring clock, fast ticks
chip(tTL0, tTL1, 0.022, bpm=172)
sfx.add(whirr(tTL1 - tTL0), tTL0, 0.012)
for k in range(int((tTL1 - tTL0) / 0.09)): sfx.add(tick(), tTL0 + k * 0.09, 0.006, 0.3 if k % 2 else -0.3)
sfx.add(tape_stop(0.4), tTL1 - 0.1, 0.014)
# 16. one tiny pop... a satisfied sparkle; "Worth it."
sfx.add(_crack, tP, 0.03)
sfx.add(ov(bell(2637, 1.2), sparkle(1.2, 9, 14) * 0.5), tP + 0.2, 0.016)
for k, n_ in enumerate(['C5', 'E5', 'G5', 'B5', 'D6']): music.add(glock(midi(nm(n_)), 1.0), tP + 0.25 + k * 0.1, 0.012, 0.2 * (-1) ** k)
music.add(pad([midi(nm('C3')), midi(nm('G3')), midi(nm('E4')), midi(nm('B4'))], tS19 - tP, cutoff=1200, a=0.4, r=0.4), tP + 0.2, 0.022)
# 17. "You waited twenty minutes for THAT?": a wah-wah, then the sting and the end card
wahwah(w('l2', 5) + 0.35, 0.022)
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.5, 2800), END - 0.05, 0.04)
music.add(cymbal(1.6, 2), END - 0.05, 0.012)
for k, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), END + 0.2 + k * 0.12, 0.02, 0.2 * (-1) ** k)
sfx.add(whoosh(0.5), END - 0.2, 0.015)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
