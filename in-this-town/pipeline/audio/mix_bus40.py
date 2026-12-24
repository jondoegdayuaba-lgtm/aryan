"""Score + sound design for "In This Town: The Flying School Bus" (Part 40, adventure comedy).

Usage: venv/bin/python audio/mix_bus40.py render/ep/bus40/build
Writes <build>/mix.wav (48 kHz stereo).
Original music (instruments shared with the Explained series, read from #9's mix). A bouncy flying groove in C for the
rule: lift-off (a whoosh and a rising swell as the wings pop out), brass when we fly over the whole town; "one frown"
gets a tape-stop dip and a slide whistle down. Jokes (kids laughing), songs (a glock tune), cookies (a crunch).
The new kid: the bus door hisses open, the groove stops, a low flat pad. "Hold on!": the drop, falling wind, a frantic
minor pizzicato under the jokes and songs; "I don't like cookies." stops everything dead (a record scratch, a lone low
note). Falling faster: a drumroll and rushing air. The backpack zip, Nugget's squeak and a tiny fanfare for the pilot
hat. Oliver's laugh, then the bus rockets up: a huge riser, a whoosh through the cloud, strings and brass, the class
cheering. The groove comes back for "the happiest kid on the bus"; a boing for "won't come down"; a music-box lullaby
and a snore for "since Tuesday", and a happy button.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/bus40/build'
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

_kidlaugh = fade(EL('a bus full of children laughing together at a joke, short, no music', 1.8, 'buslaugh40'), 0.01, 0.4)
_cheer = fade(EL('a bus full of children cheering and whooping happily, short, no music', 2.2, 'buscheer40'), 0.02, 0.5)
_crunch = fade(EL('a child takes a big crunchy bite of a cookie, no music', 0.7, 'cookiecrunch40'), 0.005, 0.1)
_door = fade(EL('a school bus folding door opens with an air hiss, no music', 1.2, 'busdoor40'), 0.01, 0.2)
_scream = fade(EL('children on a roller coaster scream wheee and aaah together as it drops, fun, short, no music', 1.8, 'busdrop40'), 0.02, 0.4)
_zip = fade(EL('a backpack zipper being pulled open quickly, no music', 0.7, 'zip40'), 0.005, 0.1)
_squeak = fade(EL('a tiny cute hamster squeak, no music', 0.5, 'hamster40'), 0.005, 0.08)
_boylaugh = fade(EL('a boy bursts out into a huge loud happy belly laugh, no music', 2.4, 'oliverlaugh40'), 0.01, 0.4)
_snore = fade(EL('a child snoring softly and cutely, two breaths, no music', 1.8, 'snore40'), 0.05, 0.4)
_scratch = fade(EL('a quick vinyl record scratch, comedy stop, no music', 0.6, 'scratch39'), 0.002, 0.08)

def wind(t0, d, gain=0.02, f0=400, f1=1600, seed=1):
    sfx.add(lp(sweep_noise(d, f0, f1, 2.0, seed=seed), 2600), t0, gain)

tLift = w('l01', 5)
tDrop = ls('l08') - 0.1

# 1. the rule: lift-off, the flying groove
groove(0.0, ls('l06') - 0.5, 0.044, CH_MAJ, 'glock', bpm=120)
sfx.add(whoosh(1.0), tLift - 0.9, 0.025)                             # the wings pop out
music.add(riser(1.4, 300, 1800), tLift - 0.6, 0.012)
wind(tLift, 2.6, 0.018, seed=2)
music.add(ov(*[brass(midi(nm(n)), 0.7) for n in ('C4', 'E4', 'G4', 'C5')]), w('l01', 6), 0.014)
# one frown: the dip
music.add(tape_stop(0.5), w('l03', 1) - 0.1, 0.02)
sfx.add(slide_whistle(0.7, 900, 260), w('l03', 5), 0.018)
# jokes, songs, cookies
sfx.add(_kidlaugh, w('l04', 3) + 0.2, 0.05)
for j, n_ in enumerate(['G5', 'E5', 'G5', 'A5', 'G5', 'E5']):
    music.add(glock(midi(nm(n_)), 0.6), w('l04', 6) + j * 0.14, 0.018, 0.2 * (-1) ** j)
sfx.add(_crunch, w('l04', 8) + 0.6, 0.06)
# over the whole town: brass and a cymbal, wind
music.add(ov(*[brass(midi(nm(n)), 1.4) for n in ('F4', 'A4', 'C5', 'F5')]), w('l05', 4) - 0.05, 0.018)
music.add(cymbal(2.0, 3), w('l05', 4) - 0.05, 0.016)
wind(ls('l05'), 2.4, 0.014, 300, 900, seed=3)

# 2. the new kid: the door hisses open, the groove stops; a low flat pad
sfx.add(_door, ls('l06') - 0.1, 0.05)
music.add(pad([midi(nm(n)) for n in ('C3', 'D#3', 'G3')], ls('d0') - ls('l06') + 0.3, 700, a=0.6, r=0.8), ls('l06') + 0.2, 0.014)
music.add(pz(midi(nm('C3')), 0.8, 0.6), w('l07', 4), 0.04)
music.add(pz(midi(nm('B2')), 0.8, 0.6), w('l07', 10), 0.04)
# "Uh oh. Hold on!"
music.add(tape_stop(0.6), w('d0', 2) - 0.3, 0.02)

# 3. the drop: falling wind, screams, a frantic minor pizzicato under the jokes and songs
sfx.add(slide_whistle(1.1, 1200, 200), tDrop, 0.02)
wind(tDrop, ls('o0') - tDrop, 0.022, 900, 300, seed=4)
sfx.add(_scream, tDrop + 0.1, 0.045)
bpm = 150; beat = 60 / bpm
mel = ['A3', 'C4', 'E4', 'A4', 'G4', 'E4', 'F4', 'D4', 'E4', 'C4', 'B3', 'G#3']
j = 0; t = ls('l08') + 0.3
while t < ls('o0') - 0.15:
    music.add(pz(midi(nm(mel[j % len(mel)])), 0.4, 0.35), t, 0.05, 0.25 * (-1) ** j)
    if j % 2 == 0: music.add(soft_kick(0.2, 90, 45), t, 0.03)
    j += 1; t += beat
sfx.add(_kidlaugh, w('l09', 1) + 0.1, 0.03)
for k in range(10): sfx.add(knock(True, k), w('l09', 5) + 0.15 + k * 0.16, 0.006)   # cookies piling up
# "I don't like cookies.": dead stop
sfx.add(_scratch, ls('o0') - 0.2, 0.06)
music.add(pz(midi(nm('E2')), 1.2, 0.8), le('o0') + 0.1, 0.05)
# falling faster: drumroll and rushing air
sfx.add(drumroll(1.5, 3), ls('l10') - 0.2, 0.035)
wind(ls('l10') - 0.2, 1.8, 0.03, 500, 2200, seed=5)

# 4. the backpack, Nugget, the pilot hat
sfx.add(_zip, w('l11', 5), 0.05)
music.add(sparkle(1.0, 7, 12), ls('l12') - 0.05, 0.014)
sfx.add(_squeak, ls('l12') + 0.15, 0.05)
for j, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(brass(midi(nm(n_)), 0.35), w('l12', 2) + j * 0.12, 0.012)
music.add(pad([midi(nm(n)) for n in ('F3', 'A3', 'C4')], 1.6, 900), ls('l13') - 0.1, 0.012)

# 5. he laughed; the bus rockets up through a cloud
sfx.add(_boylaugh, w('l13', 5) + 0.05, 0.07)
music.add(riser(ls('l14') + 0.3 - (w('l13', 5)), 200, 2400), w('l13', 5), 0.016)
sfx.add(whoosh(1.4), ls('l14') - 0.1, 0.035)
wind(ls('l14'), 2.4, 0.03, 300, 2400, seed=6)
tCloud = w('l14', 6)
sfx.add(whoosh(1.0), tCloud, 0.03)
music.add(strings(['C3', 'G3', 'C4', 'E4', 'G4', 'C5'], 3.0, a=0.2, r=1.6), tCloud + 0.4, 0.04)
music.add(ov(*[brass(midi(nm(n)), 1.6) for n in ('C4', 'E4', 'G4', 'C5')]), tCloud + 0.4, 0.018)
music.add(cymbal(2.4, 4), tCloud + 0.4, 0.02)
sfx.add(_cheer, tCloud + 0.5, 0.05)

# 6. the happiest kid on the bus: the groove again; "won't come down": a boing; since Tuesday: a lullaby + a snore
groove(ls('l15') - 0.2, w('l16', 4) - 0.3, 0.042, CH_MAJ, 'marimba', bpm=124)
music.add(tape_stop(0.5), w('l16', 4) - 0.5, 0.02)
sfx.add(slide_whistle(0.6, 300, 1300), w('l16', 7), 0.018)
for j, n_ in enumerate(['C5', 'E5', 'G5', 'E5', 'F5', 'D5', 'C5']):
    music.add(music_box(midi(nm(n_)), 1.4), w('l16', 4) + 0.6 + j * 0.42, 0.02, 0.15 * (-1) ** j)
sfx.add(_snore, ls('l17') + 0.2, 0.03)
for j, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), D - 1.5 + j * 0.12, 0.022, 0.2 * (-1) ** j)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
