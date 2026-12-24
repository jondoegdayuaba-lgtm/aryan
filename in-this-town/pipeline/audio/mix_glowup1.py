"""Score + sound design for "Pepper's 30-Day Glow-Up: Day 1" (our own daily vote series).

Usage: venv/bin/python audio/mix_glowup1.py render/ep/glowup1/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own (the instruments and many sounds are shared with Explained #9, read from its mix): a
bouncy, cheeky groove for Pepper and her mess, with buzzing flies; a pop as the HUD lands and a whoosh for the "30 DAYS TO
THE DOG SHOW" banner; a wrong-answer buzzer for "zero percent"; a brass stab for "She's PERFECT!"; the shake (a wet dog
shaking, mud flying) and a big SPLAT; a riser into the damage report and a pop for every item (burrs, leaf, sandwich);
"SIT!": a hit, then a slide whistle and a flop as she rolls on her back, and crickets for Lily's deadpan; the socks pop up
with a glock run; Lily's outrage: a stab; Duchess: a regal fanfare, a shimmer, a crowd, a cymbal for "never lost"; Max's
"We have work to do": a determined drumroll; "Thirty days... zero percent": two booms, the buzzer; "YOU": a riser; the
vote: a light groove, bubbles for BATH, a pop for SIT, a ding for VOTE NOW, and the sting.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/glowup1/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# the instruments and sounds of Explained #9 (marimba, glock, brass, stab, pz, strings, groove, chip, the sound effects)
_src = open(os.path.join(HERE, 'mix_explain9.py')).read()
exec(_src[_src.index('# ---- instruments (the series\' own) ----'):_src.index('# ================= the score =================')])
from elsfx import el_sfx

# ---- key moments (the same formulas as the shot list) ----
HUD0 = w('n01', 4) - 0.05
tShake = le('m1') + 0.08
tFlop = le('m2') + 0.12
tSocks = w('n06', 3) - 0.1
tNever = w('n08', 6) - 0.05
tA, tB, tNow = w('n10', 9) - 0.05, w('n10', 13) - 0.05, w('n11', 0) - 0.05
END = le('n11') + 0.25

# ---- sounds for the glow-up ----
EL = lambda text, d, tag: el_sfx(text, d, tag=tag)
_fly = fade(EL('a cartoon house fly buzzing around in circles, close, no music', 3.0, 'flyg1'), 0.2, 0.4)
_shake = fade(EL('a wet dog shaking itself dry, fur flapping and water splattering, no music', 1.2, 'shakeg1'), 0.02, 0.2)
_splat = fade(EL('a cartoon mud splat hitting a person, wet squelchy splat, no music', 0.6, 'splatg1'), 0.003, 0.15)
_bubbles = fade(EL('soap bubbles popping in a bubble bath, playful, no music', 1.5, 'bubblesg1'), 0.05, 0.3)
_crickets = fade(EL('crickets chirping at night, an awkward silence, no music', 2.0, 'crickets14'), 0.1, 0.4)
_woof = fade(EL('one happy small dog bark, a single woof, no music', 0.6, 'woof14')[:secs(0.5)], 0.003, 0.1)

def flies(t0, t1, gain=0.012):
    t = t0
    while t < t1 - 0.3:
        seg = _fly[:secs(min(len(_fly) / SR, t1 - t))]
        sfx.add(fade(seg, 0.15, 0.25), t, gain, 0.4 * np.sin(t)); t += len(seg) / SR - 0.2

# ================= the score =================
# 1. the hook: a cheeky bouncy groove; flies; the HUD lands; the banner
groove(0.0, ls('n03') - 0.05, 0.026, CH_MAJ, 'marimba', bpm=118)
flies(0.0, ls('n02') + 1.2, 0.014)
sfx.add(_woof, 0.25, 0.03, -0.1)
sfx.add(pop(), HUD0 + 0.02, 0.03); sfx.add(tick(), HUD0 + 0.1, 0.02, 0.3)
sfx.add(whoosh(0.5), w('n01', 9) - 0.25, 0.022)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.25, 3000), w('n01', 9), 0.03)
# 2. "zero percent": the buzzer; "She's PERFECT!": a brass stab; the shake and the SPLAT
sfx.add(buzzer(0.5), w('n02', 4) + 0.15, 0.026)
for k, (n_, d) in enumerate([('G4', 0.12), ('C5', 0.12), ('E5', 0.45)]):
    music.add(brass(midi(nm(n_)), d, 2600), w('m1', 2) + k * 0.11, 0.024)
sfx.add(_shake, tShake - 0.05, 0.05)
sfx.add(_splat, tShake + 0.2, 0.05, 0.25)
sfx.add(thud(3) * 0.6, tShake + 0.22, 0.02)
music.add(stab(['C4', 'D#4', 'F#4', 'A4'], 0.35, 2800), tShake + 0.22, 0.03)
sfx.add(slide_whistle(0.6, 900, 300), tShake + 0.5, 0.012)
# 3. the damage report: a riser; the curious groove; a pop for every item
sfx.add(riser(1.1, 300, 2600), ls('n03') - 0.4, 0.014)
sfx.add(whoosh(0.6), w('n03', 4) - 0.2, 0.018)
groove(ls('n03') + 0.2, ls('n07') - 0.1, 0.024, CH_MIN, 'marimba', bpm=104)
flies(ls('n04'), ls('n05'), 0.012)
for k, t in enumerate([w('n04', 0), w('n04', 5), w('n04', 7), w('n04', 11)]):
    sfx.add(pop(), t, 0.03, 0.3 * (-1) ** k); music.add(glock(midi(nm(['C6', 'E6', 'G6', 'C7'][k])), 0.7), t, 0.012)
sfx.add(boing(160, 0.45), w('n04', 11) + 0.35, 0.014)
# 4. problem two: a buzzer; "SIT!": a hit; she rolls on her back: a slide whistle down, a flop, a squeaky wiggle
sfx.add(pop(), w('n05', 0), 0.03)
sfx.add(buzzer(0.4), w('n05', 5) + 0.05, 0.018)
music.add(stab(['C4', 'G4', 'C5'], 0.2, 3200), w('m2', 1), 0.034)
sfx.add(slide_whistle(0.45, 1200, 280), tFlop - 0.05, 0.016)
sfx.add(thud(5), tFlop + 0.42, 0.034)
for k in range(5): sfx.add(blip(900 + 160 * (k % 3), 0.07), tFlop + 0.6 + k * 0.12, 0.008, 0.3 * (-1) ** k)
# Lily's deadpan: crickets
sfx.add(_crickets[:secs(le('l1') - ls('l1') + 0.4)], ls('l1') - 0.15, 0.014)
# 5. the sock collection: they pop up, a glock run; Lily: a stab
for k in range(8): sfx.add(pop(), tSocks + k * 0.05, 0.012, 0.5 * np.sin(k * 1.7))
for k, n_ in enumerate(['C5', 'E5', 'G5', 'C6', 'E6']): music.add(glock(midi(nm(n_)), 0.8), tSocks + 0.1 + k * 0.08, 0.014)
music.add(stab(['C4', 'D#4', 'F#4', 'A4', 'C5'], 0.4, 3200), w('l2', 0) - 0.02, 0.04)
sfx.add(_woof, le('l2') - 0.1, 0.03, 0.3)
# 6. Duchess: a regal fanfare, a shimmer, a crowd; "NEVER LOST": a cymbal
sfx.add(whoosh(0.7), ls('n07') - 0.35, 0.024)
music.add(strings(['C3', 'G3', 'C4', 'E4', 'G4'], le('n08') - ls('n07') + 0.3, 0.4, 0.6), ls('n07') - 0.05, 0.03)
for k, (n_, d) in enumerate([('C4', 0.2), ('G4', 0.2), ('C5', 0.2), ('E5', 0.2), ('G5', 0.8)]):
    music.add(brass(midi(nm(n_)), d, 2800), w('n07', 3) + k * 0.16, 0.026)
sfx.add(shimmer(2.0), w('n07', 3) - 0.1, 0.012)
sfx.add(crowd(2.2, 3) * 0.6, w('n07', 3) + 0.2, 0.012)
for k, n_ in enumerate(['C5', 'E5', 'G5']): music.add(glock(midi(nm(n_)), 0.8), w('n08', [0, 2, 3][k]), 0.012)
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.5, 3000), tNever, 0.04)
music.add(cymbal(1.6, 4), tNever, 0.016)
# 7. "Okay. We have work to do.": a determined drumroll and pulse
sfx.add(whoosh(0.5), ls('m3') - 0.3, 0.016)
music.add(strings(['A2', 'E3', 'A3', 'C4'], le('m3') - ls('m3') + 0.4, 0.3, 0.5), ls('m3') - 0.1, 0.026)
sfx.add(drumroll(le('m3') - w('m3', 1) + 0.1, 5), w('m3', 1) - 0.1, 0.014)
music.add(stab(['A3', 'C4', 'E4', 'A4'], 0.3, 3000), w('m3', 3), 0.03)
# 8. "Thirty days. Zero percent.": two booms; "YOU": a riser
sfx.add(thud(7), w('n09', 0), 0.04); music.add(stab(['C3', 'G3', 'C4'], 0.4, 2400), w('n09', 0), 0.034)
sfx.add(thud(8), w('n09', 2), 0.04); sfx.add(buzzer(0.35), w('n09', 3), 0.016)
sfx.add(riser(le('n09') - w('n09', 4) + 0.2, 300, 3200), w('n09', 4), 0.014)
music.add(cymbal(1.2, 7), le('n09') + 0.1, 0.014)
# 9. the vote: a light groove; BATH: bubbles; SIT: a pop and a woof; VOTE NOW: a ding; the sting
sfx.add(whoosh(0.6), ls('n10') - 0.35, 0.022)
groove(ls('n10') - 0.1, END, 0.022, CH_MAJ, 'marimba', bpm=112)
sfx.add(_bubbles, tA - 0.05, 0.03, -0.4)
sfx.add(pop(), tA, 0.03, -0.4); music.add(glock(midi(nm('E6')), 0.8), tA, 0.014, -0.4)
sfx.add(pop(), tB, 0.03, 0.4); music.add(glock(midi(nm('G6')), 0.8), tB, 0.014, 0.4); sfx.add(_woof, tB + 0.3, 0.03, 0.4)
music.add(ov(bell(1760, 1.2), sparkle(1.2, 3, 12) * 0.6), tNow, 0.02)
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.5, 2800), END - 0.05, 0.04)
music.add(cymbal(1.6, 2), END - 0.05, 0.012)
for k, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), END + 0.2 + k * 0.12, 0.02, 0.2 * (-1) ** k)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
