"""Score + sound design for "In This Town: The Name in the Clouds" (Part 39, comedy, then warm and magical).

Usage: venv/bin/python audio/mix_clouds.py render/ep/clouds/build
Writes <build>/mix.wav (48 kHz stereo).
Original music (instruments shared with the Explained series, read from #9's mix). A bright birthday-morning groove in C
for the rule, with birds; every time the clouds gather, a rising magic shimmer and a bell chord when the name is done.
"Thea." and "Toe.": the music grinds to a halt (tape stop), a slide whistle falls, the street laughs. A bouncy
pizzicato for the year of "Toe" (the dog's little whine). The tenth birthday: just a soft music box. Grandpa's tap,
then a long swell: strings, glock and harp-like plucks as the clouds draw the picture, the big chord when it's done;
the town goes quiet (only birds and a held pad); warm strings under Grandpa; the groove comes back for "nobody calls me
Toe"; a drumroll for Jake's name; a record-scratch stop on "Jaek", a slide whistle, kids laughing, a happy button.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/clouds/build'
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

_laugh = fade(EL('a street full of kids and grown-ups laughing out loud at something funny, short, no music', 2.0, 'laughclouds1'), 0.01, 0.4)
_cheer = fade(EL('a group of neighbours cheering and whooping happily outdoors, short, no music', 2.2, 'cheerclouds1'), 0.02, 0.5)
_whine = fade(EL('a small dog makes a short curious little whine, no music', 0.8, 'dogwhine39'), 0.005, 0.15)
_awe = fade(EL('a crowd outdoors gasps softly in amazement, a quiet wow, short, no music', 1.6, 'aweclouds1'), 0.02, 0.5)
_scratch = fade(EL('a quick vinyl record scratch, comedy stop, no music', 0.6, 'scratch39'), 0.002, 0.08)

def gather(t0, d, gain=0.02):
    """the clouds gathering: a magic shimmer that rises, airy whoosh underneath"""
    music.add(shimmer(d + 0.4, 1320), t0, gain)
    sfx.add(lp(sweep_noise(d, 300, 1800, 3.0, seed=int(t0 * 10)), 3000) * np.linspace(0.2, 1, secs(d))[:, None].mean(1) if False else
            lp(sweep_noise(d, 300, 1800, 3.0, seed=int(t0 * 10)), 3000), t0, gain * 0.5)
def formed(t, gain=0.018, notes=(1047, 1319, 1568, 2093)):
    music.add(ov(*[bell(f, 1.8) for f in notes]), t, gain)
    music.add(sparkle(1.4, int(t * 7) % 50, 16), t, gain * 0.8)
def flop(t, gain=0.03):
    """the comedy halt: tape stop + a slide whistle falling"""
    music.add(tape_stop(0.5), t - 0.45, gain * 0.7)
    sfx.add(slide_whistle(0.6, 1300, 320), t, gain * 0.6)

# ---- moments ----
tMia, tLily, tJake = 0.5, ls('l03') - 0.4, w('l03', 8) - 0.6
tThea, tToe, tJaek = w('l04', 9) - 0.3, w('l06', 8) - 0.3, w('l14', 6) - 0.3
tPic = ls('l10') - 0.2
TAP = w('l09', 3)

amb.add(birds(D, seed=4), 0, 0.012)

# 1. the rule: the birthday groove, the clouds writing MIA, the town waving
groove(0.0, ls('m0') - 0.45, 0.044, CH_MAJ, 'glock', bpm=112)
gather(tMia, 2.6); formed(tMia + 2.4)
sfx.add(_cheer, ls('l02') + 0.1, 0.05)
gather(tLily, 2.2, 0.016); formed(tLily + 2.2, 0.014, (1319, 1568, 2093, 2637))
gather(tJake, 1.3, 0.018); formed(tJake + 1.3, 0.02, (523, 784, 1047, 1319))
music.add(ov(*[brass(midi(nm(n)), 0.5) for n in ('C4', 'E4', 'G4')]), w('l03', 10), 0.014)       # "so BIG"
sfx.add(whoosh(0.8), w('l03', 12) - 0.2, 0.02)                                                    # off to the next town
# "My name is Theo...": the groove keeps going; the gathering is slow, like holding your breath
gather(tThea, 2.4, 0.018)
sfx.add(drumroll(1.2, 1), ls('m0') - 1.25, 0.03)
# "Thea."
flop(ls('m0'))
music.add(bell(392, 1.2), ls('m0') + 0.05, 0.012)
sfx.add(_laugh, ls('l05') - 0.1, 0.06)

# 2. the ninth birthday: running out (footsteps), the groove again, the gathering, "Toe."
groove(ls('l06') - 0.2, ls('m1') - 0.45, 0.042, CH_MAJ, 'marimba', bpm=124)
for i in range(7): sfx.add(step_sound(i), ls('l06') - 0.05 + i * 0.19, 0.035, 0.2 * (-1) ** i)
gather(tToe, 1.9, 0.018)
sfx.add(drumroll(1.0, 2), ls('m1') - 1.05, 0.03)
flop(ls('m1'))
sfx.add(_laugh, ls('k0') + 0.4, 0.055)
# the year of "Toe": a bouncy pizzicato; the dog's whine
bpm = 132; beat = 60 / bpm
for j, n_ in enumerate(['C4', 'G3', 'E4', 'G3', 'D4', 'G3', 'F4', 'E4', 'C4', 'G3', 'E4', 'G3', 'D4', 'B3', 'C4', None]):
    t = ls('l07') - 0.1 + j * beat
    if n_ and t < ls('l08') - 0.4: music.add(pz(midi(nm(n_)), 0.5, 0.4), t, 0.05, 0.2 * (-1) ** j)
    if j % 2 == 0 and t < ls('l08') - 0.4: music.add(soft_kick(0.25, 90, 45), t, 0.03)
sfx.add(_whine, w('l07', 11), 0.05)

# 3. the tenth birthday: a soft music box (A minor -> F), the tap, Grandpa's whisper
for j, n_ in enumerate(['E5', 'C5', 'A4', 'C5', 'E5', 'D5', 'C5', 'A4', 'F4', 'A4', 'C5', 'B4']):
    music.add(music_box(midi(nm(n_)), 1.6), ls('l08') - 0.2 + j * 0.42, 0.022, 0.15 * (-1) ** j)
music.add(pad(['A3', 'C4', 'E4'] and [midi(nm(n)) for n in ('A3', 'C4', 'E4')], 4.6, 900), ls('l08') - 0.2, 0.012)
for k in range(2): sfx.add(knock(False, k), TAP + k * 0.22, 0.02)
music.add(reverse_swell(1.2), ls('g0') - 0.9, 0.02)

# 4. the picture: a long swell, plucks running up, glock, strings, and the big chord when it's done
music.add(riser(tPic + 5.1 - ls('g0'), 200, 2000), ls('g0'), 0.01)
gather(tPic, 4.8, 0.022)
for j in range(int(4.8 / 0.25)):
    n_ = ['C5', 'E5', 'G5', 'C6', 'G5', 'E5'][j % 6]
    music.add(pluck(midi(nm(n_)) * (1 + 0.0 * j), 0.8, 0.6, seed=j), tPic + j * 0.25, 0.016 + j * 0.0008, 0.3 * (-1) ** j)
music.add(strings(['C4', 'E4', 'G4', 'C5'], 3.0, a=1.6, r=1.0), tPic + 0.8, 0.03)
music.add(strings(['F3', 'A3', 'C4', 'F4'], 2.6, a=0.6, r=1.0), tPic + 3.6, 0.03)
tDone = tPic + 4.9
music.add(strings(['C3', 'G3', 'C4', 'E4', 'G4', 'C5'], 4.6, a=0.2, r=2.0), tDone - 0.15, 0.04)
music.add(ov(*[brass(midi(nm(n)), 1.6) for n in ('C4', 'E4', 'G4', 'C5')]), tDone - 0.15, 0.016)
formed(tDone - 0.1, 0.026, (523, 784, 1047, 1319, 1568, 2093))
music.add(cymbal(2.4, 3), tDone - 0.15, 0.02)
# the whole town goes quiet: only a held pad and the birds; a soft gasp
music.add(pad([midi(nm(n)) for n in ('C4', 'G4', 'E5')], ls('g1') - ls('l12') + 0.6, 1200, a=0.8, r=1.2), ls('l12') - 0.1, 0.014)
sfx.add(_awe, ls('l12') + 0.1, 0.04)
amb.add(birds(6.0, seed=9), ls('l12'), 0.012)
# Grandpa: warm strings
music.add(strings(['F3', 'A3', 'C4', 'F4'], 2.2, a=0.5, r=0.8), ls('g1') - 0.1, 0.026)
music.add(strings(['G3', 'B3', 'D4', 'G4'], 2.2, a=0.4, r=1.2), w('g1', 4) - 0.1, 0.026)
sfx.add(sparkle(0.8, 21, 12), w('g1', 7), 0.012)                  # the wink

# 5. nobody calls me Toe: the groove comes back, the kids cheer
groove(ls('l13') - 0.15, ls('m2') - 0.45, 0.044, CH_MAJ, 'glock', bpm=124)
sfx.add(_cheer, ls('l13') + 0.2, 0.04)
gather(tJaek, 2.2, 0.018)
sfx.add(drumroll(1.25, 5), ls('m2') - 1.3, 0.034)
# "Jaek.": the record scratch, a slide whistle, the street laughing, then a happy button
sfx.add(_scratch, ls('m2') - 0.15, 0.06)
sfx.add(slide_whistle(0.7, 1400, 300), ls('m2') + 0.05, 0.02)
sfx.add(_laugh, le('m2') + 0.1, 0.06)
groove(le('m2') + 0.25, D, 0.04, CH_MAJ, 'marimba', bpm=132)
for j, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), D - 1.5 + j * 0.12, 0.022, 0.2 * (-1) ** j)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
