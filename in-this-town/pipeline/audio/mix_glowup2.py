"""Score + sound design for "Pepper's 30-Day Glow-Up: Day 2" (the bath; our own daily vote series).

Usage: venv/bin/python audio/mix_glowup2.py render/ep/glowup2/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own (the instruments are shared with Explained #9, read from its mix, like Day 1): a big
"YOU VOTED" hit and a crowd cheer, then a nervous little sting on Pepper's face; Max's "How hard can it be?": a cocky
brass lick; zoomies: a fast galloping groove with skids and a whoosh each lap; "Again.": crickets; the tub: a tense
pizzicato, a scrabble, "NOPE": a stab; the tap runs, the shake, the SPLASH (and a sad trombone-ish slide for Max); Lily's
giggle bed; the idea: a ding; the duck: a magical shimmer; the SQUEAK, the leap (a slide whistle up) and the SPLOOSH;
scrubbing: a bouncy bubble groove with pops; "clean": a choir-like pad, a sparkle and a fanfare for +10%; "cloud": a harp
run, then the second shake and splash; "Twenty-nine days": the determined pulse; the vote (HAIRCUT: snips; SIT: a pop
and a woof), VOTE NOW: a ding; the sting.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/glowup2/build'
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

# ---- key moments (the same formulas as the shot list) ----
HUD0 = 0.0
tBath = w('n01', 2)
tZoom = ls('n03') + 0.35
tSplash = w('n05', 3) + 0.35
tSq = w('n07', 1) + 0.05
tJump = w('n07', 4) - 0.1
T_CLEAN = w('n09', 8) + 0.05
tShake2 = le('m3') + 0.1
tA, tB, tNow = w('n11', 11) - 0.05, w('n11', 6) - 0.05, w('n12', 0) - 0.05
END = le('n12') + 0.25

# ---- sounds ----
EL = lambda text, d, tag: el_sfx(text, d, tag=tag)
_fly = fade(EL('a cartoon house fly buzzing around in circles, close, no music', 3.0, 'flyg1'), 0.2, 0.4)
_shake = fade(EL('a wet dog shaking itself dry, fur flapping and water splattering, no music', 1.2, 'shakeg1'), 0.02, 0.2)
_bubbles = fade(EL('soap bubbles popping in a bubble bath, playful, no music', 1.5, 'bubblesg1'), 0.05, 0.3)
_crickets = fade(EL('crickets chirping at night, an awkward silence, no music', 2.0, 'crickets14'), 0.1, 0.4)
_woof = fade(EL('one happy small dog bark, a single woof, no music', 0.6, 'woof14')[:secs(0.5)], 0.003, 0.1)
_tap = fade(EL('a bathtub tap turned on, water running and splashing into a bath, no music', 3.0, 'tapg2'), 0.1, 0.4)
_splash = fade(EL('a big cartoon water splash, a bucket of water hitting someone, no music', 1.0, 'splashg2'), 0.003, 0.2)
_squeak = fade(EL('a rubber duck squeak, one squeeze, no music', 0.5, 'squeakg2'), 0.002, 0.08)
_sploosh = fade(EL('a small dog jumping into a full bathtub, a big sploosh of water, no music', 1.0, 'splooshg2'), 0.003, 0.2)
_scrub = fade(EL('scrubbing with a sponge and foamy soap, quick squishy scrubs, no music', 2.0, 'scrubg2'), 0.05, 0.3)
_cheer = fade(EL('a small group of kids cheering yay, short and happy, no music', 1.5, 'cheerg2'), 0.02, 0.3)
_skid = fade(EL('cartoon paws skidding on a wooden floor, a quick scrabble, no music', 0.8, 'skidg2'), 0.01, 0.15)
_snip = fade(EL('scissors snipping twice, crisp and clean, no music', 0.6, 'snipg2'), 0.003, 0.1)

def flies(t0, t1, gain=0.012):
    t = t0
    while t < t1 - 0.3:
        seg = _fly[:secs(min(len(_fly) / SR, t1 - t))]
        sfx.add(fade(seg, 0.15, 0.25), t, gain, 0.4 * np.sin(t)); t += len(seg) / SR - 0.2

# ================= the score =================
# 1. "YOU VOTED... BATH!": a big hit and a cheer; Pepper's face falls: a nervous sting
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.3, 3200), 0.12, 0.034)
music.add(cymbal(1.0, 3), 0.12, 0.012)
sfx.add(_cheer, 0.2, 0.022)
sfx.add(pop(), HUD0 + 0.05, 0.026)
flies(0.0, ls('m1'), 0.012)
music.add(stab(['C4', 'D#4', 'F#4'], 0.25, 2600), tBath + 0.02, 0.03)
sfx.add(slide_whistle(0.4, 900, 380), tBath + 0.12, 0.012)
sfx.add(whoosh(0.5), w('n02', 0) - 0.25, 0.02)
for k, n_ in enumerate(['E5', 'D5', 'C5']): music.add(glock(midi(nm(n_)), 0.6), w('n02', 3) + k * 0.12, 0.014)
# 2. Max: "How hard can it be?": a cocky brass lick
for k, (n_, d) in enumerate([('C4', 0.1), ('E4', 0.1), ('G4', 0.1), ('A#4', 0.4)]):
    music.add(brass(midi(nm(n_)), d, 2600), w('m1', 1) + k * 0.1, 0.022)
# 3. zoomies: a fast galloping groove, skids, a whoosh a lap
groove(ls('n03') - 0.05, ls('l1') - 0.1, 0.026, CH_MAJ, 'marimba', bpm=148)
sfx.add(_skid, tZoom - 0.05, 0.026)
for k in range(5): sfx.add(whoosh(0.4), tZoom + 0.4 + k * 0.6, 0.014, 0.5 * (-1) ** k)
sfx.add(_skid, ls('l1') - 0.35, 0.024, 0.3)
# Lily: "She's under the table. Again.": crickets; a stab on "Again"
sfx.add(_crickets[:secs(le('l1') - ls('l1') + 0.4)], ls('l1') - 0.15, 0.014)
music.add(stab(['C4', 'G4', 'C5'], 0.2, 3200), w('l1', 4), 0.03)
# 4. the tub: a tense pizzicato; NOPE: a stab and a scrabble; Max straining
sfx.add(whoosh(0.5), ls('n04') - 0.3, 0.018)
for k in range(10): music.add(pz(midi(nm(['C4', 'D#4', 'G4', 'D#4'][k % 4])), 0.25), ls('n04') + 0.1 + k * 0.27, 0.016)
music.add(stab(['C4', 'D#4', 'F#4', 'A4'], 0.35, 3000), w('n04', 6) + 0.35, 0.036)
sfx.add(_skid, w('n04', 6) + 0.4, 0.02)
sfx.add(drumroll(le('m2') - ls('m2') + 0.1, 5), ls('m2') - 0.05, 0.012)
# 5. the water: the tap runs; the shake; the SPLASH on Max; a slide down; Pepper lands on the mat
sfx.add(_tap[:secs(tSplash - ls('n05') + 1.6)], ls('n05') + 0.15, 0.016)
sfx.add(_shake, tSplash - 0.05, 0.058)
sfx.add(_splash, tSplash + 0.18, 0.062, 0.2)
music.add(stab(['C4', 'D#4', 'F#4', 'A4'], 0.35, 2800), tSplash + 0.2, 0.03)
sfx.add(slide_whistle(0.7, 700, 220), tSplash + 0.5, 0.012)
sfx.add(thud(4) * 0.7, tSplash + 1.5, 0.02)
# Lily: "Who's getting the bath here?": a giggly bed
groove(ls('l2') - 0.1, ls('n06') - 0.1, 0.02, CH_MAJ, 'marimba', bpm=112)
sfx.add(_tap[secs(1.0):secs(1.0 + le('l2') - ls('l2') + 0.4)], ls('l2') - 0.1, 0.008)
# 6. the idea: a ding; the duck: a magical shimmer and a harp-like glock run
music.add(ov(bell(1760, 1.0), sparkle(1.0, 3, 12) * 0.5), w('n06', 2), 0.02)
music.add(strings(['C3', 'G3', 'C4', 'E4'], le('n06') - ls('n06') + 0.6, 0.4, 0.6), ls('n06') - 0.05, 0.022)
sfx.add(shimmer(1.6), w('n06', 6) - 0.15, 0.014)
for k, n_ in enumerate(['C5', 'E5', 'G5', 'C6', 'E6']): music.add(glock(midi(nm(n_)), 0.8), w('n06', 8) + k * 0.08, 0.014)
# 7. SQUEAK; the leap (a slide whistle up); SPLOOSH; a cheer
sfx.add(_squeak, tSq, 0.064, -0.2)
music.add(stab(['C5', 'E5', 'G5'], 0.2, 3600), tSq + 0.02, 0.024)
sfx.add(slide_whistle(0.55, 300, 1300), tJump, 0.014)
sfx.add(_sploosh, tJump + 0.55, 0.062)
sfx.add(_cheer, tJump + 0.8, 0.012)
# 8. scrub, scrub, scrub: a bouncy bubble groove; bubbles; a pop per word
groove(ls('n08') - 0.05, ls('n09') - 0.1, 0.024, CH_MAJ, 'marimba', bpm=128)
sfx.add(_bubbles, w('n08', 0) - 0.05, 0.026, -0.3)
sfx.add(_bubbles, w('n08', 1) - 0.05, 0.02, 0.3)
for k in range(5): sfx.add(pop(), w('n08', k), 0.028, 0.4 * (-1) ** k); music.add(glock(midi(nm(['C6', 'E6', 'G6', 'A6', 'C7'][k])), 0.5), w('n08', k), 0.01)
sfx.add(_scrub[:secs(le('n08') - w('n08', 2) + 0.3)], w('n08', 2) - 0.05, 0.03)
# 9. "...Pepper was clean.": a warm pad, a sparkle; +10%: a fanfare and a ding
music.add(strings(['C3', 'G3', 'C4', 'E4', 'G4'], le('n09') - ls('n09') + 0.8, 0.5, 0.7), ls('n09') - 0.05, 0.03)
sfx.add(shimmer(2.0), T_CLEAN - 0.2, 0.016)
for k, (n_, d) in enumerate([('C4', 0.14), ('E4', 0.14), ('G4', 0.14), ('C5', 0.7)]):
    music.add(brass(midi(nm(n_)), d, 2800), T_CLEAN + 0.05 + k * 0.13, 0.026)
music.add(ov(bell(1568, 1.0), sparkle(1.0, 3, 12) * 0.5), T_CLEAN + 0.1, 0.018)
# 10. "She looks like a CLOUD!": a glock run; the second shake and splash
for k, n_ in enumerate(['G5', 'A5', 'C6', 'D6', 'E6', 'G6']): music.add(glock(midi(nm(n_)), 0.6), ls('m3') + k * 0.08, 0.012)
sfx.add(_shake, tShake2 - 0.05, 0.045)
sfx.add(_splash, tShake2 + 0.2, 0.058, 0.1)
music.add(stab(['C4', 'D#4', 'F#4', 'A4'], 0.3, 2800), tShake2 + 0.22, 0.028)
sfx.add(_woof, tShake2 + 0.9, 0.026, -0.2)
# 11. "Ten percent! Twenty-nine days to go.": a determined pulse
sfx.add(whoosh(0.5), ls('n10') - 0.3, 0.016)
music.add(strings(['A2', 'E3', 'A3', 'C4'], le('n10') - ls('n10') + 0.4, 0.3, 0.5), ls('n10') - 0.1, 0.024)
sfx.add(thud(7), w('n10', 2), 0.034); music.add(stab(['C3', 'G3', 'C4'], 0.4, 2400), w('n10', 2), 0.03)
# 12. the vote: a light groove; SIT: a pop and a woof; HAIRCUT: snips; VOTE NOW: a ding; the sting
sfx.add(whoosh(0.6), ls('n11') - 0.35, 0.022)
groove(ls('n11') - 0.1, END, 0.022, CH_MAJ, 'marimba', bpm=112)
sfx.add(pop(), tB, 0.03, 0.4); music.add(glock(midi(nm('G6')), 0.8), tB, 0.014, 0.4); sfx.add(_woof, tB + 0.25, 0.028, 0.4)
sfx.add(_snip, tA - 0.05, 0.034, -0.4)
sfx.add(pop(), tA, 0.03, -0.4); music.add(glock(midi(nm('E6')), 0.8), tA, 0.014, -0.4)
music.add(ov(bell(1760, 1.2), sparkle(1.2, 3, 12) * 0.6), tNow, 0.02)
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.5, 2800), END - 0.05, 0.04)
music.add(cymbal(1.6, 2), END - 0.05, 0.012)
for k, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), END + 0.2 + k * 0.12, 0.02, 0.2 * (-1) ** k)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
