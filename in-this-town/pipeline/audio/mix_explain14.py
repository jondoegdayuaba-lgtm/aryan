"""Score + sound design for "Explained #14: Why can't you tickle yourself?".

Usage: venv/bin/python audio/mix_explain14.py render/ep/explain14/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own (the instruments and many sounds are shared with #9, read from its mix): a deadpan hook
(fingers wiggling, crickets, a "..." boop) and a whoosh into the giant head, where the guesser hums and twinkles; a proud
little brass fanfare for "the most ticklish kid alive"; "Watch!" a stab, then crickets while he tickles himself; "Huh?"
a bloop, "Nothing." a sad pizzicato; "Let me try." sneaky pizzicato steps; the tickle attack: a frantic chiptune, boings,
Pepper's WOOF; a riser and a whoosh into his head; inside: the curious explainer groove, rising zips for the signals, a
twinkle for the guesser, a descending glide as the feeling is turned WAY down, question bloops for "someone else's
fingers", a riser to FULL BLAST (a big stab, a cymbal, a cartoon laugh); the tickle lab: bleepy glock, a servo whirr; "no
delay": a flat meh; "a fifth of a second": a tick-tock and a ding, then giggly sparkles; "too late": a cuckoo-ish buzzer;
the Tickle-Tron: a drumroll and a ta-da, a big button CLICK, a BEEP, the servo, a fluttering feather and the frantic
chiptune again; "TURN IT OFF!" a little alarm; "Nope." a record stop and the sting.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain14/build'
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
tCut1 = w('n01', 6) - 0.05
tSelf = le('m1') + 0.1
tTick, tClose = ls('m3') - 0.05, w('m3', 3) - 0.2
tPush, tIn = w('n03', 6) - 0.1, w('n03', 8) + 0.2
tBack, tGuess = w('n04', 5), w('n04', 11)
tDown = w('n05', 5)
tBlast = w('n07', 7) - 0.05
tHandle = w('n08', 9) - 0.25
tFifth, tMore = w('n09', 13), w('n09', 19) - 0.1
tPress = w('m4', 1) + 0.12; tBeep = tPress + 0.35; tReach = tBeep + 0.3
tPanic = w('m5', 5) - 0.1
END = le('l2') + 0.25

# ---- sounds for #14 ----
EL = lambda text, d, tag: el_sfx(text, d, tag=tag)
_crick = fade(EL('crickets chirping in an awkward comedic silence, no music', 2.0, 'crickets14'), 0.2, 0.5)
_woof = fade(EL('one happy small dog bark, a single woof, no music', 0.6, 'woof14')[:secs(0.5)], 0.003, 0.1)
_click = fade(EL('one big chunky plastic arcade button pressed, a loud click, no music', 0.5, 'click14')[:secs(0.35)], 0.002, 0.08)
_servo = fade(EL('a small robot arm servo motor whirring for a moment, no music', 1.2, 'servo14'), 0.05, 0.25)
_flutter = fade(EL('a feather fluttering and brushing quickly against clothes, soft, no music', 2.0, 'feather14'), 0.1, 0.3)
_scratch = fade(EL('a vinyl record scratch stop, short comedic, no music', 0.7, 'scratch14')[:secs(0.6)], 0.003, 0.1)

def wiggle(d, seed=0):
    """fingers wiggling on a T-shirt: soft fast brushing"""
    n = noise(d) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * tvec(d)) ** 2)
    return fade(bp(n, 1800, 5200), 0.03, 0.08)

def zip_up(d=0.25, f0=500, f1=1800):
    return fade(glide(f0, f1, d, 'sine') * 0.8 + glide(f0 * 2, f1 * 2, d, 'sine') * 0.2, 0.005, 0.05)

def alarm(d=1.2):
    t = tvec(d); f = 900 + 300 * (np.sin(2 * np.pi * 3 * t) > 0)
    return fade(lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.25, 3200), 0.02, 0.1)

# ================= the score =================
# 1. the hook: wiggling fingers, crickets, "..."; whoosh into the head; the guesser twinkles
sfx.add(wiggle(tCut1 - 0.1), 0.05, 0.012)
sfx.add(_crick[:secs(tCut1 + 0.2)], 0.0, 0.016)
sfx.add(bloop(380, 300, 0.25), 0.72, 0.014, 0.3)
sfx.add(whoosh(0.5), tCut1 - 0.25, 0.024)
mystery(tCut1, ls('n02') - 0.15, 0.024)
sfx.add(ov(bell(1760, 1.2), sparkle(1.2, 3, 12) * 0.6), tCut1 + 0.1, 0.014)
for k in range(5): sfx.add(zip_up(0.22), tCut1 + 0.2 + k * 0.42, 0.006, 0.2 * (-1) ** k)
# 2. "the most ticklish kid alive": a playful groove and a proud fanfare
groove(ls('n02') - 0.2, le('m1') + 0.05, 0.026, CH_MAJ, 'marimba', bpm=112)
for k, (n_, d) in enumerate([('G4', 0.14), ('C5', 0.14), ('E5', 0.14), ('G5', 0.5)]):
    music.add(brass(midi(nm(n_)), d, 2400), w('n02', 5) + k * 0.13, 0.022)
# 3. "Watch! I'm SUPER ticklish!": a stab; then crickets while he tickles himself
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.2, 2800), w('m1', 0), 0.024)
sfx.add(wiggle(ls('m2') - tSelf + 0.3, 2), tSelf, 0.014)
sfx.add(_crick, tSelf + 0.15, 0.03)
# 4. "Huh?" a bloop; "Nothing." a sad pizzicato
sfx.add(bloop(520, 300, 0.3), w('m2', 0) + 0.05, 0.02)
for k, n_ in enumerate(['E4', 'D#4', 'D4', 'C#4']): music.add(pz(midi(nm(n_)), 0.45, 0.5), w('m2', 1) + 0.25 + k * 0.22, 0.026)
# 5. "Let me try.": sneaky pizzicato steps
for k, n_ in enumerate(['C3', 'D#3', 'G3', 'F#3', 'C3', 'D#3']): music.add(pz(midi(nm(n_)), 0.3, 0.6), ls('l1') - 0.1 + k * 0.2, 0.03, 0.2 * (-1) ** k)
# 6. the tickle attack: frantic chiptune, boings, a WOOF
chip(tTick, le('m3') + 0.2, 0.022, bpm=176)
sfx.add(wiggle(le('m3') - tTick, 4), tTick, 0.016)
for k, t_ in enumerate([tTick + 0.15, tTick + 1.1, w('m3', 2) + 0.1, w('m3', 3) + 0.2, w('m3', 4) + 0.2]): sfx.add(boing(160 + 40 * k, 0.4), t_, 0.012, 0.3 * (-1) ** k)
sfx.add(_woof, w('m3', 1) + 0.2, 0.04, 0.35)
# 7. "Let's look inside his head.": a riser and a whoosh; the flash
sfx.add(riser(tIn - tPush + 0.2, 300, 3000), tPush - 0.2, 0.016)
sfx.add(whoosh(0.8), tIn - 0.35, 0.03)
# 8. inside the head: the curious groove; zips for the signals; a twinkle for the guesser; "GUESSING..." bloops
groove(tIn, ls('n07') - 0.1, 0.028, CH_MIN, 'marimba', bpm=98)
for k in range(int((ls('n05') - w('n04', 3)) / 0.45)): sfx.add(zip_up(0.2), w('n04', 3) + k * 0.45, 0.007, 0.2 * (-1) ** k)
sfx.add(ov(bell(2093, 1.0), sparkle(1.0, 5, 14) * 0.6), tBack, 0.018)
for k, f in enumerate([600, 700, 820]): sfx.add(bloop(f, f * 1.2, 0.15), tGuess + k * 0.16, 0.012, -0.2)
# 9. "turns that feeling WAY down": a long descending glide (the meter drops)
sfx.add(fade(glide(1400, 180, 1.0, 'sine') * 0.7 + glide(700, 90, 1.0, 'sine') * 0.3, 0.01, 0.2), tDown - 0.1, 0.022)
sfx.add(tape_stop(0.4), w('n05', 6) + 0.1, 0.01)
# 10. "someone ELSE's fingers": question bloops, a wobbly buzzer
for k, (a, b) in enumerate([(300, 600), (600, 300), (300, 800)]): sfx.add(bloop(a, b, 0.22), w('n06', 5) + k * 0.25, 0.016, 0.3 * (-1) ** k)
# 11. "...at FULL blast!": a riser, then the big stab, a cymbal, a cartoon laugh, boings
sfx.add(riser(tBlast - ls('n07') + 0.1, 250, 3400), ls('n07') - 0.1, 0.022)
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4', 'C5'], 0.5, 3200), tBlast, 0.05)
music.add(cymbal(1.8, 4), tBlast, 0.018)
sfx.add(laugh(1.2, 3), tBlast + 0.1, 0.03)
for k in range(3): sfx.add(boing(140 + 60 * k, 0.4), tBlast + 0.15 + k * 0.3, 0.014, 0.3 * (-1) ** k)
chip(tBlast + 0.05, ls('n08') - 0.2, 0.02, bpm=176)
# 12. the tickle lab: bleepy glock arpeggios, a servo whirr, the handle moving
groove(ls('n08') - 0.15, ls('n10') - 0.15, 0.024, CH_MAJ, 'glock', drums=True, bpm=104)
for k in range(6): sfx.add(blip(1400 + 200 * (k % 3), 0.06), ls('n08') + k * 0.12, 0.008, 0.3)
sfx.add(_servo, w('n08', 7) - 0.1, 0.02, -0.25)
sfx.add(_servo, w('n08', 13) - 0.1, 0.018, 0.25)
# 13. "no delay": a flat meh; "a fifth of a second": tick-tock and a ding; "WAY more": giggly sparkles and a rising glide
music.add(brass(midi(nm('C3')), 0.6, 900), w('n09', 4), 0.022)
for k in range(4): sfx.add(tick(), w('n09', 7) + k * 0.25, 0.014, 0.3 * (-1) ** k)
sfx.add(ov(bell(2349, 0.8), bell(3136, 0.6) * 0.4), tFifth + 0.05, 0.02)
sfx.add(fade(glide(300, 1500, 0.8, 'sine'), 0.01, 0.1), tMore - 0.2, 0.012)
sfx.add(sparkle(1.2, 7, 16), tMore, 0.014)
# 14. "the brain's guess comes too late": a buzzer, a little laugh
sfx.add(buzzer(0.45), w('n10', 7) - 0.05, 0.014)
sfx.add(laugh(0.8, 5), w('n10', 7) + 0.3, 0.018)
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('C4'))], ls('n11') - ls('n10'), cutoff=800, a=0.3, r=0.4), ls('n10'), 0.016)
# 15. "So Max built his own.": a drumroll and a ta-da
sfx.add(drumroll(ls('m4') - ls('n11') - 0.4, 2), ls('n11'), 0.02)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.35, 3000), w('n11', 4) + 0.1, 0.034)
music.add(cymbal(1.0, 5), w('n11', 4) + 0.1, 0.01)
# 16. "Tickle-Tron... ACTIVATE!": CLICK, BEEP, the servo, the feather starts
sfx.add(_click, tPress - 0.02, 0.06, -0.2)
for k, f in enumerate([1600, 2100]): sfx.add(blip(f, 0.12), tBeep + k * 0.14, 0.02, -0.2)
sfx.add(_servo, tReach, 0.024, -0.2)
music.add(stab(['D4', 'F#4', 'A4', 'D5'], 0.25, 3000), tBeep, 0.026)
# 17. it works: the feather, the frantic chiptune; "TURN IT OFF!": a little alarm
sfx.add(_flutter, tReach + 0.45, 0.026, -0.2)
sfx.add(_flutter, tReach + 2.4, 0.026, -0.2)
sfx.add(_flutter, tReach + 4.3, 0.026, -0.2)
chip(tReach + 0.5, ls('l2') - 0.2, 0.022, bpm=176)
for k in range(4): sfx.add(boing(160 + 50 * k, 0.4), tReach + 0.7 + k * 0.9, 0.01, 0.3 * (-1) ** k)
sfx.add(alarm(1.4), w('m5', 9) - 0.05, 0.008, 0.3)
# 18. "Nope.": a record stop... then the sting and the end card (the feather keeps going, softly)
sfx.add(_scratch, ls('l2') - 0.25, 0.03)
sfx.add(_flutter, ls('l2') + 0.1, 0.012, -0.2)
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.5, 2800), END - 0.05, 0.04)
music.add(cymbal(1.6, 2), END - 0.05, 0.012)
for k, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), END + 0.2 + k * 0.12, 0.02, 0.2 * (-1) ** k)
sfx.add(whoosh(0.5), END - 0.2, 0.015)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
