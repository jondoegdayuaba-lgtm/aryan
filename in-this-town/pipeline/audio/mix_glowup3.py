"""Score + sound design for "Pepper's 30-Day Glow-Up: Day 3" (the haircut; our own daily vote series).

Usage: venv/bin/python audio/mix_glowup3.py render/ep/glowup3/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own (the instruments are shared with Explained #9, read from its mix, like Days 1-2): the
washing machine hums under the first shots (the loop clue: Pepper asleep on it); a big "YOU VOTED" hit and a cheer, a
snip and a sting on "HAIRCUT"; the hop down, the BONK and dizzy birds; the clippers come out: a tense pizzicato and a
shing; BZZZZZ; zoomies: a galloping groove with skids and whooshes, the clippers buzzing; "Again.": crickets; the swipe:
BZZT, a skid, the clump flying (a slide whistle) and FLOOF on Max; the kids laugh; "Then Lily heard it": the music drops
and the clippers hum, then the washing machine hums ON THE SAME NOTE in the flashback; the blanket, the machine on, the
hop up, a lullaby; trim, trim, trim and snores; the reveal: a warm pad, a sparkle and a fanfare for +10%; Max's button
and a woof; "Twenty eight days": the determined pulse; the vote (TEETH: a brush scrub; SIT: a pop and a woof), VOTE NOW:
a ding; the sting.
The clippers' buzz and the washing machine's hum are made here, on the same fundamental (C3), so they really do hum
"just like" each other. Every other effect is an ElevenLabs sound already in the cache (no new generations).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/glowup3/build'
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
tCut = w('n01', 2)
tUp = w('n02', 5) - 0.05; tHop = tUp + 0.3; tLand = tHop + 0.5; tBonk = w('n02', 12)
tBz = le('d1') + 0.08
tZ = w('n04', 2) - 0.08
tSw = w('n05', 1) + 0.05; tFly = w('n05', 2) - 0.02; tWig = ls('m2') - 0.1
tFlash = w('l2', 6) - 0.05
tBl = w('n07', 3) - 0.05; tOn = w('n07', 7); tJ = w('n07', 9) - 0.05; tSl = w('n07', 12)
trims = [w('n08', 0), w('n08', 1), w('n08', 2)]
tWk = w('n09', 3)
T_CLEAN = w('n09', 8) + 0.05
T_DAYS = w('n10', 3)
tA, tB, tNow = w('n11', 11) - 0.05, w('n11', 3) - 0.05, w('n12', 0) - 0.05
END = le('n12') + 0.25

# ---- the two hums, on the same note ----
F0 = 130.81  # C3


def clipper(d, seed=0):
    """Electric dog clippers: a buzzy motor on F0 with a fine rattle of the blade."""
    t = tvec(d)
    r = np.random.default_rng(seed)
    f = F0 * (1 + 0.004 * np.sin(2 * np.pi * 6.0 * t + r.uniform(0, 6)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum((1.0 if h % 2 else 0.55) * np.sin(h * ph) / h ** 0.85 for h in range(1, 16))
    x = np.tanh(1.6 * x / np.abs(x).max())
    x = bp(x, 160, 5200) + 0.12 * bp(r.normal(0, 1, len(t)), 2500, 7000) * (0.6 + 0.4 * np.sin(2 * F0 * np.pi * t))
    x /= np.abs(x).max() + 1e-9
    return fade(x, 0.025, 0.06)


def washer(d, spin=0.0, seed=1):
    """The washing machine: a smooth motor hum on F0, the drum's slow slosh and a low rumble. spin: seconds of spin-up."""
    t = tvec(d)
    r = np.random.default_rng(seed)
    ramp = np.clip(t / spin, 0, 1) if spin > 0 else np.ones_like(t)
    f = F0 * (0.55 + 0.45 * ramp ** 0.6)
    ph = 2 * np.pi * np.cumsum(f) / SR
    rot = 0.5 + 0.5 * np.sin(2 * np.pi * 0.85 * t)
    x = sum(a * np.sin(h * ph) for h, a in enumerate([1.0, 0.75, 0.55, 0.4, 0.3, 0.22, 0.15, 0.1], 1)) * (0.85 + 0.15 * rot)
    x = lp(x, 1600)
    slosh = bp(r.normal(0, 1, len(t)), 250, 1300) * rot ** 2 * 0.22
    rumble = np.sin(2 * np.pi * 48 * t) * 0.2 * (1 + 0.3 * np.sin(2 * np.pi * 1.7 * t))
    x = (x / np.abs(x).max() + slosh + rumble) * (0.3 + 0.7 * ramp)
    x /= np.abs(x).max() + 1e-9
    return fade(x, 0.25 if spin == 0 else 0.02, 0.35)


def hum_on(t0, t1, gain, spin=0.0, pan=0.25):
    if t1 > t0 + 0.2: sfx.add(washer(t1 - t0, spin), t0, gain, pan)


def buzz_on(t0, t1, gain, pan=0.0, seed=0):
    if t1 > t0 + 0.1: sfx.add(clipper(t1 - t0, seed), t0, gain, pan)


# ---- sounds (all from the cache) ----
EL = lambda text, d, tag: el_sfx(text, d, tag=tag)
_snore = fade(EL('a child snoring softly and cutely, two breaths, no music', 1.8, 'snore40'), 0.05, 0.3)
_skid = fade(EL('cartoon paws skidding on a wooden floor, a quick scrabble, no music', 0.8, 'skidg2'), 0.01, 0.15)
_woof = fade(EL('one happy small dog bark, a single woof, no music', 0.6, 'woof14')[:secs(0.5)], 0.003, 0.1)
_cheer = fade(EL('a small group of kids cheering yay, short and happy, no music', 1.5, 'cheerg2'), 0.02, 0.3)
_crickets = fade(EL('crickets chirping at night, an awkward silence, no music', 2.0, 'crickets14'), 0.1, 0.4)
_kidsl = fade(EL('a few children laughing happily together, short, no music', 1.6, 'kidslaugh42'), 0.02, 0.3)
_birds = fade(EL('cartoon dizzy birds tweeting in a circle after a bonk on the head, no music', 2.5, 'dizzy16'), 0.1, 0.4)
_bonk = fade(EL('a cartoon BONK, a padded spinning bar smacking someone, hollow comedic hit with a boing, no music', 1.0, 'bonk'), 0.002, 0.15)
_snip = fade(EL('scissors snipping twice, crisp and clean, no music', 0.6, 'snipg2'), 0.003, 0.1)
_scrub = fade(EL('scrubbing with a sponge and foamy soap, quick squishy scrubs, no music', 2.0, 'scrubg2'), 0.05, 0.3)

# ================= the score =================
# 1. Pepper asleep on the humming washing machine. "YOU VOTED... HAIRCUT!": a big hit and a cheer; a snip and a sting
hum_on(0.0, ls('m1') - 0.05, 0.06)
sfx.add(_snore[:secs(1.2)], 0.0, 0.008, 0.2)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.3, 3200), 0.12, 0.034)
music.add(cymbal(1.0, 3), 0.12, 0.012)
sfx.add(_cheer, 0.2, 0.022)
sfx.add(pop(), HUD0 + 0.05, 0.026)
sfx.add(_snip, tCut - 0.02, 0.034, 0.3)
music.add(stab(['C4', 'D#4', 'F#4'], 0.25, 2600), tCut + 0.05, 0.03)
sfx.add(slide_whistle(0.4, 900, 380), tCut + 0.15, 0.012)
# 2. "...a GIANT fluffy cloud. She can't see a THING!": a bumbling groove; the hop down; the BONK; dizzy birds
groove(ls('n02') + 0.2, ls('n03') - 0.15, 0.016, CH_MAJ, 'marimba', bpm=120)
sfx.add(slide_whistle(0.5, 500, 1100), tHop - 0.05, 0.012)
sfx.add(hop(), tLand, 0.03)
sfx.add(thud(4) * 0.7, tLand + 0.02, 0.018)
for k in range(3): sfx.add(step_sound(k, True), tLand + 0.3 + k * 0.28, 0.012, 0.2)
sfx.add(_bonk, tBonk - 0.04, 0.06, -0.1)
music.add(stab(['C4', 'D#4', 'F#4', 'A4'], 0.3, 2800), tBonk, 0.026)
sfx.add(_birds[:secs(le('m1') - tBonk + 0.2)], tBonk + 0.25, 0.012, -0.2)
# Max: "Pepper! That's a CHAIR!": Pepper's in love with the chair: a glock run
for k, n_ in enumerate(['C6', 'E6', 'G6', 'C7']): music.add(glock(midi(nm(n_)), 0.7), ls('m1') + 0.1 + k * 0.09, 0.012)
# 3. "So Dad got out... the dog clippers.": a tense pizzicato; a shing on "clippers"
sfx.add(whoosh(0.5), ls('n03') - 0.3, 0.016)
for k in range(int((le('d1') - ls('n03')) / 0.3)):
    music.add(pz(midi(nm(['C4', 'D#4', 'G4', 'D#4'][k % 4])), 0.25), ls('n03') + 0.1 + k * 0.3, 0.014)
sfx.add(shing(1.0), w('n03', 6) - 0.05, 0.02)
music.add(stab(['C4', 'D#4', 'G4'], 0.3, 2600), w('n03', 6), 0.026)
# Dad: "Don't worry, girl...": a soft pad
music.add(strings(['C3', 'G3', 'C4', 'E4'], le('d1') - ls('d1') + 0.3, 0.4, 0.4), ls('d1') - 0.05, 0.014)
# 4. BZZZZZ! (the clippers on) and a stab; zoomies: a galloping groove, skids, a whoosh a lap, the clippers still buzzing
sfx.add(snap(), tBz - 0.03, 0.02)
buzz_on(tBz, tBz + 1.05, 0.2)
music.add(stab(['C4', 'D#4', 'F#4', 'A4'], 0.35, 3000), tBz + 0.05, 0.034)
sfx.add(boing(220, 0.5), tBz + 0.12, 0.018)
buzz_on(tBz + 1.0, ls('l1') - 0.1, 0.035, 0.2, seed=1)
groove(tZ - 0.05, ls('l1') - 0.1, 0.026, CH_MAJ, 'marimba', bpm=148)
sfx.add(_skid, tZ - 0.05, 0.026)
for k in range(int((ls('l1') - tZ - 0.6) / 0.6) + 1): sfx.add(whoosh(0.4), tZ + 0.4 + k * 0.6, 0.014, 0.5 * (-1) ** k)
sfx.add(_skid, ls('l1') - 0.35, 0.024, 0.3)
# Lily: "She's under the table. Again.": crickets; a stab on "Again"
sfx.add(_crickets[:secs(le('l1') - ls('l1') + 0.4)], ls('l1') - 0.15, 0.014)
music.add(stab(['C4', 'G4', 'C5'], 0.2, 3200), w('l1', 4), 0.03)
# 5. "One SWIPE...": the clippers under the table; BZZT; she bolts (a skid); the clump flies (a slide whistle); FLOOF on Max
buzz_on(w('n05', 1) - 0.1, tSw - 0.02, 0.04, 0.3, seed=2)
buzz_on(tSw, tSw + 0.45, 0.16, 0.3, seed=3)
sfx.add(whoosh(0.4), tSw, 0.02, 0.3)
music.add(stab(['C4', 'D#4', 'F#4'], 0.2, 3000), tSw + 0.02, 0.026)
sfx.add(_skid, tSw + 0.15, 0.024, -0.3)
buzz_on(tSw + 0.45, tFly + 0.3, 0.03, 0.3, seed=4)
sfx.add(whoosh(0.7), tFly, 0.022)
sfx.add(slide_whistle(0.6, 500, 1400), tFly + 0.05, 0.012)
sfx.add(slide_whistle(0.5, 1400, 600), tWig - 0.45, 0.01)
sfx.add(puff(0.5), tWig, 0.05)
sfx.add(thud(3) * 0.5, tWig + 0.01, 0.014)
music.add(glock(midi(nm('G6')), 0.6), tWig + 0.02, 0.016)
# Max: "Why is my head... warm?": a drumroll, then the kids laugh; a giggly bed
sfx.add(drumroll(w('m2', 4) - ls('m2'), 5), ls('m2') + 0.05, 0.01)
music.add(stab(['C5', 'E5', 'G5'], 0.2, 3600), w('m2', 4) + 0.02, 0.022)
sfx.add(_kidsl, w('m2', 4) + 0.15, 0.028)
groove(w('m2', 4) + 0.05, ls('n06') - 0.15, 0.018, CH_MAJ, 'marimba', bpm=112)
# 6. "Then Lily heard it.": the music drops; just the clippers humming. The idea: a ding
buzz_on(ls('n06') - 0.1, tFlash + 0.05, 0.06, -0.2, seed=5)
music.add(strings(['A2', 'E3', 'A3', 'C4'], le('n06') - ls('n06') + 0.4, 0.4, 0.4), ls('n06') - 0.1, 0.012)
music.add(ov(bell(1760, 1.0), sparkle(1.0, 3, 12) * 0.5), ls('l2'), 0.02)
# 7. "...just like the washing machine!": the flashback: the washing machine hums, on the same note
sfx.add(reverse_swell(0.6), tFlash - 0.55, 0.014)
hum_on(tFlash - 0.05, ls('n07') + 0.15, 0.2)
for k, n_ in enumerate(['E6', 'C6', 'A5', 'G5', 'E5']): music.add(glock(midi(nm(n_)), 0.8), tFlash + k * 0.08, 0.01)
sfx.add(_snore, tFlash + 0.35, 0.012, 0.25)
# 8. "On went her blanket... on went the machine... and Pepper fell fast asleep.": cloth, a click and the hum; the hop
#    up; a lullaby
sfx.add(cloth(0.5, 1), tBl, 0.03, -0.2)
sfx.add(snap(), tOn - 0.06, 0.022, 0.2)
hum_on(tOn, ls('n11') - 0.1, 0.045, spin=0.8)
sfx.add(slide_whistle(0.45, 500, 1200), tJ, 0.012)
sfx.add(hop(), tJ + 0.45, 0.026, 0.2)
lull = ['E5', 'C5', 'G4', 'C5', 'E5', 'D5', 'G4', 'C5', 'E5', 'C5', 'G4', 'C5']
for k in range(int((ls('n09') - tBl) / 0.42)): music.add(music_box(midi(nm(lull[k % len(lull)])), 1.4), tBl + k * 0.42, 0.012, 0.3 * (-1) ** k)
music.add(strings(['C3', 'G3', 'C4', 'E4'], ls('n09') - tBl, 0.6, 0.6), tBl, 0.01)
sfx.add(_snore, tSl + 0.35, 0.016, 0.25)
# 9. "Trim... trim... trim. She just snored.": the clippers, very gently; a swell on each trim; snores
buzz_on(ls('n08') - 0.05, ls('n09') - 0.1, 0.025, -0.2, seed=6)
for k, x in enumerate(trims):
    buzz_on(x - 0.05, x + 0.32, 0.06, -0.2, seed=7 + k)
    sfx.add(puff(0.25) * 0.6, x + 0.05, 0.016, -0.2)
sfx.add(_snore, w('n08', 2) + 0.25, 0.02, 0.25)
sfx.add(_snore[:secs(1.0)], le('n08') - 0.1, 0.012, 0.25)
# 10. "And when she woke up... Pepper could finally SEE!": a rising glock; a warm pad, a sparkle; +10%: a fanfare, a ding
for k, n_ in enumerate(['C5', 'D5', 'E5', 'G5']): music.add(glock(midi(nm(n_)), 0.6), tWk + k * 0.1, 0.01)
music.add(strings(['C3', 'G3', 'C4', 'E4', 'G4'], le('n09') - ls('n09') + 0.8, 0.5, 0.7), ls('n09') - 0.05, 0.03)
sfx.add(shimmer(2.0), T_CLEAN - 0.2, 0.016)
for k, (n_, d) in enumerate([('C4', 0.14), ('E4', 0.14), ('G4', 0.14), ('C5', 0.7)]):
    music.add(brass(midi(nm(n_)), d, 2800), T_CLEAN + 0.05 + k * 0.13, 0.026)
music.add(ov(bell(1568, 1.0), sparkle(1.0, 3, 12) * 0.5), T_CLEAN + 0.1, 0.018)
sfx.add(_cheer, T_CLEAN + 0.15, 0.012)
# 11. Max: "Look, Pepper! I look like YOU!": a glock run, the kids laugh, a woof
for k, n_ in enumerate(['G5', 'A5', 'C6', 'D6', 'E6', 'G6']): music.add(glock(midi(nm(n_)), 0.6), ls('m3') + k * 0.08, 0.012)
music.add(stab(['C5', 'E5', 'G5'], 0.2, 3600), w('m3', 5), 0.022)
sfx.add(_kidsl, le('m3') - 0.1, 0.016)
sfx.add(_woof, le('m3') + 0.02, 0.026, -0.2)
# 12. "Twenty percent! Twenty eight days to go!": a ding on the meter; the determined pulse
sfx.add(whoosh(0.5), ls('n10') - 0.3, 0.016)
music.add(ov(bell(1760, 0.8), sparkle(0.8, 3, 12) * 0.4), w('n10', 0), 0.014)
music.add(strings(['A2', 'E3', 'A3', 'C4'], le('n10') - ls('n10') + 0.4, 0.3, 0.5), ls('n10') - 0.1, 0.024)
sfx.add(thud(7), T_DAYS, 0.034); music.add(stab(['C3', 'G3', 'C4'], 0.4, 2400), T_DAYS, 0.03)
# 13. the vote: a light groove; SIT: a pop and a woof; TEETH: a brush scrub; VOTE NOW: a ding; the sting
sfx.add(whoosh(0.6), ls('n11') - 0.35, 0.022)
groove(ls('n11') - 0.1, END, 0.022, CH_MAJ, 'marimba', bpm=112)
sfx.add(pop(), tB, 0.03, 0.4); music.add(glock(midi(nm('G6')), 0.8), tB, 0.014, 0.4); sfx.add(_woof, tB + 0.25, 0.028, 0.4)
sfx.add(_scrub[:secs(0.8)], tA - 0.05, 0.03, -0.4)
sfx.add(pop(), tA, 0.03, -0.4); music.add(glock(midi(nm('E6')), 0.8), tA, 0.014, -0.4)
music.add(ov(bell(1760, 1.2), sparkle(1.2, 3, 12) * 0.6), tNow, 0.02)
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.5, 2800), END - 0.05, 0.04)
music.add(cymbal(1.6, 2), END - 0.05, 0.012)
for k, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), END + 0.2 + k * 0.12, 0.02, 0.2 * (-1) ** k)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
