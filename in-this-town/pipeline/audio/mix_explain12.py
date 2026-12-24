"""Score + sound design for "Explained #12: Why do cats always land on their feet?".

Usage: venv/bin/python audio/mix_explain12.py render/ep/explain12/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own (the instruments and many sounds are shared with #9, read from its mix): the hook, a
mysterious riser as big Ginger falls upside down, three swishes as she twists, a soft landing and a "HOW?!" stab; a
lullaby and a purr for the nap on the fridge; the bark, a startled "!" sting, claws scrabbling, a slide whistle down as she
rolls off upside down, a yowl; Lily's "NO!" stab; a tape slowdown into the slow-motion lab, a low drone and a slow
heartbeat; the balance sensor sloshes (bubbles) and dings for DOWN; a curious explainer groove, a swish for each step of
the twist (head, front half, back half); an x-ray hum and a bendy boing for the backbone; a stretch for the legs; the
landing (a soft thump and a spring boing for "springs"); back in the kitchen, a thump and a smug meow; a light groove and
a tiny mew for the kitten's hop; the groove drops for "never ever drop a cat" (a buzzer and a stab); in the yard: wind,
a sneaky pizz for Max's plan, a drumroll, a spinning whoosh for the jump and a big snow WHUMP; laughter, a smug pizz and
a lick for Ginger; a proud stab for "I'm okay!" and the sting.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain12/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# the instruments and sounds of #9 (marimba, glock, brass, stab, pz, strings, groove, pulse, the sound effects)
_src = open(os.path.join(HERE, 'mix_explain9.py')).read()
exec(_src[_src.index('# ---- instruments (the series\' own) ----'):_src.index('# ================= the score =================')])
from elsfx import el_sfx

# ---- key moments (the same formulas as the shot list) ----
H0 = 0.45
hHead, hFront, hBack, hLand = H0 + 0.35, H0 + 0.8, H0 + 1.25, w('n01', 8) + 0.02
tS2 = ls('n02') - 0.25
tS3, tBark = ls('n03') - 0.1, w('n03', 2) - 0.02
tS4, tR0, tOff, tUp = ls('n04') - 0.25, w('n04', 1) - 0.05, w('n04', 3), w('n04', 4)
tS5, tNo = ls('l1') - 0.12, w('l1', 1)
L0 = ls('n05') - 0.12
tS7, tEar, tDown = ls('n06') - 0.1, w('n06', 3) - 0.1, w('n06', 14)
tS8, sHead = ls('n07') - 0.1, w('n07', 5) - 0.05
tS9, sFront, sBack = ls('n08') - 0.1, w('n08', 2), w('n08', 8) - 0.05
tS10, rFront, rBack, tBendy = ls('n09') - 0.1, w('n09', 4), w('n09', 6) + 0.15, w('n09', 9)
tS11, sLegs, sArch = ls('n10') - 0.1, w('n10', 2), w('n10', 7)
tS12, sLand, sSpring = ls('n11') - 0.1, w('n11', 3), w('n11', 8)
tS13, tLand = w('n11', 10) - 0.6, w('n11', 10) - 0.35
tS14, tK0 = ls('n12') - 0.15, w('n12', 2)
tK1 = tK0 + 0.55
tS15, tNever = ls('n13') - 0.15, w('n13', 8) - 0.05
tS16 = ls('m1') - 0.2
tS17 = ls('n14') - 0.15
tJ0 = le('n14') + 0.12
tJ1 = tJ0 + 0.85
tS19 = ls('l2') - 0.05
tS20, tLick, tOnly = ls('n15') - 0.15, w('n15', 6), w('n15', 9)
tS21 = ls('m2') - 0.15
END = le('m2') + 0.25

# ---- sounds for #12 ----
EL = lambda text, d, tag: el_sfx(text, d, tag=tag)
_bk = fade(el_sfx('one single short bark from a small friendly dog, close, no music', 0.6, tag='bark')[:secs(0.42)], 0.003, 0.08)
_meow = fade(EL('one short cute friendly cat meow, close up, no music', 0.9, 'meow11')[:secs(0.8)], 0.003, 0.1)
_wind = EL('cold winter wind blowing across a snowy garden, gentle gusts, ambience, no music', 8.0, 'wind11')
_purr = EL('a cat purring softly and steadily while asleep, close up, no music', 3.0, 'purr12')
_claws = fade(EL('a cat scrambling, claws scrabbling and slipping on a smooth metal surface, quick, no music', 1.0, 'claws12')[:secs(0.9)], 0.003, 0.12)
_yowl = fade(EL('a surprised cartoon cat yowl, short and high, close up, no music', 0.9, 'yowl12')[:secs(0.8)], 0.003, 0.1)
_mew = fade(EL('one tiny high kitten mew, very short and cute, close up, no music', 0.6, 'mew12')[:secs(0.5)], 0.003, 0.08)
_whump = fade(EL('a child falling face first into a deep pile of soft snow, one big soft whump and a crunch, no music', 1.2, 'snowwhump12')[:secs(1.1)], 0.003, 0.2)
_crunch = fade(EL('footsteps crunching slowly in deep snow, a few steps, no music', 2.0, 'snowstep12'), 0.02, 0.2)
_lick = fade(EL('a cat licking its paw, small wet licking sounds, close up, no music', 1.2, 'lick12')[:secs(1.1)], 0.01, 0.15)

def swish(d=0.4, f0=500, f1=2600, seed=0):
    """a twisting swish: a quick filtered whoosh with a rising whistle on top"""
    t = tvec(d); r = np.random.default_rng(seed)
    x = bp(r.normal(0, 1, secs(d)), 600, 4800) * np.sin(np.pi * t / d) ** 2
    x = x / (np.abs(x).max() + 1e-9) + glide(f0, f1, d) * np.sin(np.pi * t / d) * 0.25
    return fade(x, 0.003, 0.05)

def xray_hum(d=3.0):
    """an x-ray machine hum with a buzz"""
    t = tvec(d)
    x = (np.sin(2 * np.pi * 120 * t) * 0.5 + np.sign(np.sin(2 * np.pi * 60 * t)) * 0.15 + np.sin(2 * np.pi * 1760 * t) * 0.06 * (0.5 + 0.5 * np.sin(t * 9)))
    return fade(lp(x, 2600), 0.2, 0.3)

def wind_bed(t0, t1, gain=0.02):
    d = t1 - t0; n = secs(d); x = np.zeros(n)
    for i in range(0, n, len(_wind) - secs(0.5)):
        seg = fade(_wind, 0.25, 0.25)[:n - i]; x[i:i + len(seg)] += seg
    amb.add(fade(x, 0.3, 0.4), t0, gain)
    amb.add(fade(wind(d, 420), 0.3, 0.4), t0, gain * 0.35)

def slow_beat(t0, t1, gain=0.03, bpm=52):
    """the slow-motion heartbeat"""
    k = 0
    while t0 + k * 60 / bpm < t1 - 0.3:
        sfx.add(heartbeat(), t0 + k * 60 / bpm, gain); k += 1

# ================= the score =================
# 1. the hook: big Ginger falls upside down (a mysterious riser and falling wind), three swishes as she twists,
#    a soft landing and a "HOW?!" stab
mystery(0, hLand, 0.022)
sfx.add(riser(hLand - 0.1, 300, 2400), 0.05, 0.012)
amb.add(fade(wind(hLand - H0, 900), 0.1, 0.2), H0, 0.02)
sfx.add(swish(0.35, 500, 2200, 1), hHead - 0.05, 0.026, -0.2)
sfx.add(swish(0.4, 450, 2400, 2), hFront - 0.05, 0.03, 0.0)
sfx.add(swish(0.4, 400, 2600, 3), hBack - 0.05, 0.03, 0.2)
sfx.add(soft_kick(0.4, 120, 45), hLand, 0.04); sfx.add(boing(240, 0.4), hLand + 0.02, 0.018)
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.45, 2800), hLand, 0.04)
music.add(cymbal(1.4, 2), hLand, 0.012)
# 2. the nap on top of the fridge: a lullaby and a purr
lullaby(tS2, tS3 + 0.2, 0.03)
sfx.add(fade(_purr[:secs(tBark - tS2)], 0.2, 0.15), tS2 + 0.1, 0.03, -0.15)
# 3. Pepper barks: WOOF; her eyes snap open (a "!" sting)
sfx.add(_bk, tBark, 0.055, 0.2)
music.add(stab(['D3', 'G#3', 'D4', 'F4'], 0.3, 3200), tBark + 0.25, 0.035)
sfx.add(ov(bell(1760, 0.5), bell(2637, 0.4) * 0.5), tBark + 0.27, 0.016)
# 4. she jumps up, claws scrabble, she rolls off upside down: a slide whistle down, a yowl, an "UPSIDE DOWN!" stab
sfx.add(_claws, tR0 - 0.05, 0.035)
sfx.add(_yowl, tR0 + 0.1, 0.03, -0.1)
music.add(strings(['A3', 'C4', 'E4'], tS5 - tR0 + 0.4, a=0.3, r=0.3), tR0, 0.022)
sfx.add(slide_whistle(1.3, 1500, 350), tOff, 0.016)
music.add(stab(['A2', 'E3', 'A3', 'C4', 'E4'], 0.35, 3000), tUp, 0.035)
# 5. "Ginger, NO!": a tense stab and a pizz run
music.add(stab(['F2', 'C3', 'F3', 'G#3', 'C4'], 0.4, 3000), tNo, 0.04)
music.add(cymbal(1.0, 5), tNo, 0.008)
# 6. "Let's slow it down.": a flash, a tape slowdown into the lab; a low drone and a slow heartbeat
sfx.add(whoosh(0.7), L0 - 0.3, 0.03)
sfx.add(slowdown(1.0), L0 - 0.1, 0.03)
sfx.add(ov(bell(1318, 1.2), bell(1976, 0.9) * 0.4), L0, 0.012)
music.add(pad([midi(nm('A1')), midi(nm('E2')), midi(nm('A2'))], tS8 - L0 + 0.4, cutoff=500, a=0.4, r=0.4), L0, 0.035)
slow_beat(L0 + 0.3, tS8, 0.022)
# 7. the balance sensor in her ear: the fluid sloshes (bubbles), and a ding for DOWN
music.add(pad([midi(nm('A3')), midi(nm('C4')), midi(nm('E4')), midi(nm('B4'))], tS8 - tS7, cutoff=1300, a=0.4, r=0.4), tS7, 0.018)
sfx.add(bubbles(tDown - tEar, 4, 7), tEar, 0.02, 0.1)
sfx.add(squish(0.4, 3), tEar + 0.2, 0.014)
sfx.add(ov(bell(2093, 1.0), bell(3136, 0.7) * 0.4), tDown, 0.026)
sfx.add(blip(880, 0.12), tDown - 0.15, 0.014)
# 8-11. the twist: the curious explainer groove; a swish for every step
groove(tS8, tS12 - 0.05, 0.03, CH_MIN, 'marimba', bpm=96)
sfx.add(swish(0.5, 500, 2200, 4), sHead - 0.05, 0.032, -0.15)
sfx.add(ov(bell(1760, 0.5)), sHead + 0.4, 0.012)
sfx.add(swish(0.7, 400, 2000, 5), sFront - 0.05, 0.034, 0.0)
music.add(stab(['A3', 'C4', 'E4'], 0.25, 2600), sFront + 0.05, 0.02)
sfx.add(swish(0.7, 350, 1800, 6), sBack - 0.05, 0.034, 0.15)
music.add(stab(['C4', 'E4', 'G4'], 0.25, 2600), sBack + 0.05, 0.02)
# the x-ray replay: a rewind blip, an x-ray hum, the two swishes again, a bendy boing
sfx.add(tape_stop(0.4), tS10 - 0.05, 0.012)
sfx.add(xray_hum(le('n09') - ls('n09') + 0.3), ls('n09'), 0.014)
sfx.add(shimmer(1.4, 2349), ls('n09') + 0.05, 0.012)
sfx.add(swish(0.6, 400, 2000, 7), rFront - 0.05, 0.026, -0.1)
sfx.add(swish(0.6, 350, 1800, 8), rBack - 0.05, 0.026, 0.1)
sfx.add(boing(150, 0.7), tBendy, 0.022); sfx.add(stretch(0.7), tBendy - 0.4, 0.01)
# legs out (a stretch) and the back arched (a boing up)
sfx.add(stretch(0.8), sLegs, 0.014)
sfx.add(bloop(220, 560, 0.35), sArch + 0.05, 0.022)
# 12. the landing: a soft thump, then the legs bend like springs (boing!) and a ding
sfx.add(soft_kick(0.5, 110, 40), sLand, 0.045); sfx.add(thud(2), sLand, 0.02)
music.add(stab(['C3', 'G3', 'C4', 'E4'], 0.35, 2600), sLand, 0.03)
sfx.add(boing(200, 0.5), sSpring - 0.05, 0.03); sfx.add(boing(260, 0.4), sSpring + 0.25, 0.018)
sfx.add(ov(bell(2093, 1.0), sparkle(0.8, 6, 16) * 0.5), w('n11', 12), 0.016)
# 13. back in the kitchen: a thump, a smug meow; Pepper whimpers
sfx.add(whoosh(0.4), tS13 - 0.1, 0.014)
sfx.add(thud(4), tLand, 0.03); sfx.add(_meow, tLand + 0.45, 0.032, -0.15)
sfx.add(whimper(0.6), tLand + 0.7, 0.012, 0.25)
# 14. the kitten: a light groove, a tiny mew, a hop and a little thump
groove(tS13 + 0.1, tS15 + 0.1, 0.026, CH_MAJ, 'glock', drums=False, bpm=104)
sfx.add(_mew, tS14 + 0.2, 0.028, 0.15)
sfx.add(hop(), tK0, 0.022); sfx.add(boing(320, 0.3), tK1 - 0.02, 0.014); sfx.add(thud(5), tK1, 0.012)
sfx.add(_mew, tK1 + 0.3, 0.02, 0.15)
# 15. "it still takes time to twist... never, ever drop a cat": a pad, a buzzer and a stab
music.add(pad([midi(nm('D3')), midi(nm('F3')), midi(nm('A3')), midi(nm('C4'))], tS16 - tS15, cutoff=900, a=0.4, r=0.5), tS15, 0.028)
sfx.add(buzzer(0.5), tNever, 0.016)
music.add(stab(['D3', 'G#3', 'D4', 'F4'], 0.4, 3000), tNever, 0.035)
# 16-17. the yard: wind and crunchy snow; a sneaky pizz under Max's plan; "Max. No." and a drumroll
wind_bed(tS16, END + 1.0, 0.016)
sfx.add(_crunch[:secs(1.2)], tS16 + 0.1, 0.014, 0.1)
sneak = ['D4', 'F4', 'A4', 'D5', 'C5', 'A4', 'F4', 'A4', 'G4', 'E4', 'C#4', 'E4']
for k, n_ in enumerate(sneak):
    if tS16 + 0.15 + k * 0.28 < tS17: music.add(pz(midi(nm(n_)), 0.3, 0.6), tS16 + 0.15 + k * 0.28, 0.03, 0.18 if k % 2 else -0.18)
sfx.add(drumroll(tJ0 - tS17, 3), tS17, 0.018)
# 18. the jump: a spring, a spinning whoosh, a slide whistle down and a big snow WHUMP (the music stops dead)
sfx.add(boing(140, 0.5), tJ0 - 0.02, 0.024)
sfx.add(whoosh(0.5), tJ0 + 0.1, 0.026); sfx.add(swish(0.45, 500, 2400, 9), tJ0 + 0.35, 0.022)
sfx.add(slide_whistle(0.5, 1400, 400), tJ1 - 0.5, 0.012)
sfx.add(_whump, tJ1 - 0.03, 0.06)
sfx.add(soft_kick(0.5, 90, 35), tJ1, 0.04)
music.add(cymbal(1.2, 6), tJ1, 0.01)
# 19. "He landed on his face!": a silly groove, laughter, muffled kicking
groove(tS19 + 0.1, tS21, 0.026, CH_MAJ, 'marimba', drums=True, bpm=112)
sfx.add(laugh(1.0, 2, 520), tS19 + 0.2, 0.012, -0.25)
for k in range(4): sfx.add(crunch(0.2, k), tS19 + 0.3 + k * 0.45, 0.012, 0.1)
# 20. Ginger: a smug pizz and a lick
for k, n_ in enumerate(['G4', 'B4', 'D5', 'F#5']): music.add(pz(midi(nm(n_)), 0.3, 0.6), tS20 + 0.2 + k * 0.22, 0.02, 0.15)
sfx.add(_lick, tLick, 0.026, -0.1)
sfx.add(_meow, tOnly + 0.3, 0.016, -0.15)
# 21. "I'm okay!": a snow poof as he pops up, a proud stab, laughter, the sting and the end card
sfx.add(puff(0.5), tS21 + 0.05, 0.03)
sfx.add(_crunch[:secs(0.5)], tS21 + 0.05, 0.014)
music.add(stab(['C3', 'E3', 'G3', 'C4'], 0.35, 2600), ls('m2') + 0.1, 0.035)
sfx.add(laugh(1.0, 3, 300), le('m2') - 0.2, 0.014, 0.1)
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.5, 2800), END - 0.05, 0.04)
music.add(cymbal(1.6, 2), END - 0.05, 0.012)
for k, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), END + 0.2 + k * 0.12, 0.02, 0.2 * (-1) ** k)
sfx.add(whoosh(0.5), END - 0.2, 0.015)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
