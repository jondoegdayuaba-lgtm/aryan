"""Score + sound design for "Explained #17: Why do you see stars when you stand up too fast?".

Usage: venv/bin/python audio/mix_explain17.py render/ep/explain17/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own (the instruments and many sounds are shared with #9, read from its mix): the hook (Max
wobbling: a woozy pad, twinkles, dizzy birds) and a drop for "falling DOWN"; three hours of gaming: chiptune bleeps; Lily:
"PIZZA'S here!" a doorbell-ish ding and a sniff of excitement; "PIZZA!": a whoosh up, a boing, the console clattering; "Big
mistake.": a tape-stop; Max's point of view: a muffled, woozy pad, a ringing tone and twinkles; the science: the curious
groove; "gravity pulls it DOWN": a slide whistle down; "half a litre": glugs; the ketchup bottle: a thunk as it's stood
up and a slow gloop; "less blood": the groove thins; "your EYES": twinkles; the sensors: a beeping alarm; "YELL": a
megaphone blast; the heart: thumps, speeding up; "squeeze": a squeeze; the blood rushes back: a riser; "Stars gone.":
a ding; "stand up slowly": a slow, creaky slow-motion; "Got it."; Pepper ate the pizza: a gulp, a burp-free chomp, the sting.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain17/build'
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
tDown = w('n01', 15)
tJ = w('m1', 0) + 0.05; tLand = tJ + 0.62
tSp = w('m2', 4)
tGrav, tDn = w('n04', 7), w('n04', 10)
tUp = w('n05', 13) - 0.05
tEyes = w('n06', 17) - 0.05
tSen, tYell = w('n07', 5) - 0.05, w('n07', 12) - 0.05
tFast, tSq, tBack, tGone = w('n08', 2), w('n08', 7), w('n08', 16), w('n08', 17)
tSlow = w('n09', 5) - 0.1
tPep = w('n10', 6) - 0.1
END = le('n10') + 0.3

# ---- sounds for #17 ----
EL = lambda text, d, tag: el_sfx(text, d, tag=tag)
_birds = fade(EL('cartoon dizzy birds tweeting in a circle after a bonk on the head, no music', 2.5, 'dizzy16'), 0.1, 0.4)
_woof = fade(EL('one happy small dog bark, a single woof, no music', 0.6, 'woof14')[:secs(0.5)], 0.003, 0.1)
_glug = fade(EL('liquid glugging down a pipe, three big glugs, no music', 1.2, 'glug17'), 0.03, 0.2)
_gloop = fade(EL('thick ketchup slowly sliding down inside a glass bottle, a slow gloopy squelch, no music', 1.5, 'gloop17'), 0.05, 0.3)
_alarm = fade(EL('a cartoon beeping alarm, fast urgent beeps, no music', 1.5, 'alarm17'), 0.02, 0.2)
_mega = fade(EL('a cartoon megaphone blast, a loud squawk, no music', 0.8, 'mega17'), 0.005, 0.15)
_beat = fade(EL('one strong heartbeat, a deep lub-dub thump, no music', 0.6, 'heart17')[:secs(0.55)], 0.003, 0.1)
_crunch = fade(EL('a dog happily chomping a crunchy pizza crust, no music', 1.2, 'chomp17'), 0.02, 0.2)
_clatter = fade(EL('a small plastic game console dropping onto a cushion, a soft clack, no music', 0.6, 'clack17'), 0.003, 0.1)

def woozy(d, f=220):
    """a woozy, detuned, wobbling pad"""
    t = tvec(d); vib = 1 + 0.03 * np.sin(2 * np.pi * 0.7 * t)
    s = sum(np.sin(2 * np.pi * np.cumsum(np.full(len(t), f * m * vib)) / SR) for m in (1, 1.5, 2.02))
    return fade(lp(s * 0.25, 1400), 0.3, 0.5)

def ring(d, f=3200):
    """a thin ringing tone (the head rush)"""
    t = tvec(d); return fade(np.sin(2 * np.pi * f * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * t)), 0.4, 0.6)

def twinkles(t0, t1, gain=0.01, seed=0):
    r = np.random.default_rng(seed); t = t0
    while t < t1:
        sfx.add(bell(float(r.choice([2093, 2349, 2637, 3136, 3520])), 0.6), t, gain, float(r.uniform(-0.6, 0.6))); t += float(r.uniform(0.18, 0.4))

def beats(t0, t1, rate, gain=0.04):
    t = t0
    while t < t1:
        sfx.add(_beat, t, gain); t += 1.0 / rate

# ================= the score =================
# 1. the hook: woozy pad, twinkles, dizzy birds; "falling DOWN": a slide down and a drop
music.add(woozy(w('n01', 11) - 0.0, 196), 0.0, 0.026)
twinkles(0.1, w('n01', 11) - 0.1, 0.009, 1)
sfx.add(_birds[:secs(3.0)], 0.2, 0.016)
sfx.add(ring(2.6), 0.3, 0.003)
sfx.add(whoosh(0.5), w('n01', 11) - 0.3, 0.02)
mystery(w('n01', 11) - 0.1, ls('n02') - 0.1, 0.026)
sfx.add(slide_whistle(0.9, 1100, 220), tDown - 0.05, 0.016)
sfx.add(thud(2), tDown + 0.55, 0.026)
# 2. three hours of gaming: chiptune bleeps
chip(ls('n02') - 0.1, ls('l1') - 0.05, 0.016, bpm=150)
for k in range(6): sfx.add(blip(900 + 300 * (k % 3), 0.06), ls('n02') + 0.2 + k * 0.33, 0.006, 0.3)
music.add(glock(midi(nm('E6')), 0.8), w('n02', 5), 0.012)
# 3. Lily: "PIZZA'S here!": a ding; Pepper wakes (a woof)
music.add(ov(bell(1568, 1.2), bell(2093, 1.0) * 0.6), ls('l1') - 0.05, 0.02)
sfx.add(_woof, w('l1', 1) + 0.2, 0.03, 0.4)
# 4. "PIZZA!": a whoosh up, a boing, the console lands; the bouncy groove
sfx.add(whoosh(0.5), tJ - 0.1, 0.03)
sfx.add(boing(220, 0.5), tJ, 0.018)
sfx.add(thud(5), tLand, 0.03)
sfx.add(_clatter, tJ + 0.85, 0.03, -0.2)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.25, 3000), tJ, 0.034)
groove(tJ, ls('n03') - 0.05, 0.026, CH_MAJ, 'marimba', bpm=124)
# 5. "Big mistake.": a tape-stop; Max's POV: a muffled woozy pad, the ringing, twinkles
sfx.add(tape_stop(0.6), ls('n03') - 0.15, 0.026)
music.add(woozy(ls('n04') - ls('n03') + 0.2, 174), ls('n03') + 0.1, 0.03)
sfx.add(ring(ls('n04') - ls('m2') - 0.2, 3600), ls('m2') + 0.1, 0.004)
twinkles(ls('m2'), ls('n04') - 0.3, 0.01, 2)
sfx.add(_birds, tSp - 0.5, 0.018)
# 6. the science: the curious groove; "gravity... DOWN": a slide whistle down
sfx.add(whoosh(0.7), ls('n04') - 0.3, 0.026)
groove(ls('n04') - 0.05, tEyes - 0.1, 0.026, CH_MIN, 'marimba', bpm=100)
sfx.add(slide_whistle(0.8, 1000, 240), tGrav + 0.1, 0.014)
sfx.add(thud(3) * 0.7, tDn + 0.1, 0.02)
# 7. "half a litre drops into your legs": glugs
sfx.add(_glug, w('n05', 8) - 0.1, 0.03)
# 8. the ketchup bottle: a thunk as it's stood up, a slow gloop
sfx.add(clunk(), tUp + 0.42, 0.03, 0.1)
sfx.add(_gloop, tUp + 0.3, 0.034, 0.1)
for k, n_ in enumerate(['G5', 'E5', 'C5']): music.add(pz(midi(nm(n_)), 0.35, 0.6), tUp + 0.6 + k * 0.2, 0.02)
# 9. "less blood": a dip; "your EYES": twinkles and a ring
sfx.add(tape_stop(0.5), w('n06', 7) - 0.05, 0.014)
music.add(woozy(tSen - tEyes + 0.4, 196), tEyes - 0.2, 0.02)
twinkles(tEyes - 0.1, tYell - 0.2, 0.009, 3)
music.add(stab(['C4', 'D#4', 'F#4', 'A4'], 0.35, 3000), tEyes, 0.03)
# 10. the sensors: beeping alarm; "YELL": a megaphone; the heart starts
sfx.add(_alarm, w('n07', 8), 0.02)
sfx.add(_mega, tYell, 0.04, -0.2)
music.add(cymbal(1.0, 3), tYell, 0.012)
beats(tYell + 0.5, ls('n08'), 1.4, 0.04)
# 11. the heart speeds up; "squeeze"; the blood rushes back (a riser); "Stars gone.": a ding and the fanfare
beats(ls('n08'), tFast, 1.4, 0.04)
beats(tFast, tGone + 0.4, 2.6, 0.04)
pulse(tFast, tGone + 0.2, 0.024, bpm=156)
sfx.add(squish(0.4, 2), tSq, 0.03)
sfx.add(riser(tBack - tSq + 0.2, 300, 3200), tSq, 0.016)
music.add(ov(bell(2093, 1.4), sparkle(1.2, 3, 12) * 0.6), tGone, 0.022)
for k, (n_, d) in enumerate([('G4', 0.14), ('C5', 0.14), ('E5', 0.14), ('G5', 0.5)]):
    music.add(brass(midi(nm(n_)), d, 2600), tGone + 0.05 + k * 0.12, 0.022)
# 12. "stand up slowly": a slow-motion drone, creaks; "Got it."
sfx.add(slowdown(0.9), tSlow - 0.1, 0.02)
music.add(strings(['C3', 'G3', 'C4', 'E4'], le('m3') - tSlow + 0.6, 1.2, 0.8), tSlow, 0.02)
for k in range(5): sfx.add(squish(0.3, k) * 0.4, tSlow + 0.5 + k * 0.7, 0.008, 0.2 * (-1) ** k)
# 13. Pepper had eaten the pizza: a chomp, a smug little sting
groove(ls('n10') - 0.1, END, 0.02, CH_MAJ, 'marimba', drums=False, bpm=112)
sfx.add(_crunch, tPep - 0.1, 0.03, 0.3)
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.5, 2800), END - 0.05, 0.04)
music.add(cymbal(1.6, 2), END - 0.05, 0.012)
for k, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), END + 0.2 + k * 0.12, 0.02, 0.2 * (-1) ** k)
sfx.add(whoosh(0.5), END - 0.2, 0.015)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
