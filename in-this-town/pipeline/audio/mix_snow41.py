"""Score + sound design for "In This Town: The Great Snowball War" (Part 41, action comedy with a warm twist).

Usage: venv/bin/python audio/mix_snow41.py render/ep/snow41/build
Writes <build>/mix.wav (48 kHz stereo).
Original music (instruments shared with the Explained series, read from #9's mix). An epic little war theme in D minor
(pizzicato and soft kicks, a snare-ish drumroll, brass stabs) for the rule; a deflating slide whistle for "we lost";
a bright march for the plan (a catapult creak and thwack, a pile of snowballs). "Four minutes": the march stops dead,
snowballs whizz and splat. The avalanche: a frantic minor pizzicato, kids yelling, two splats for Jake and Lily. Just me
behind a snowman: tense low strings and a heartbeat. The front door creaks open, a held chord: Grandma. 1962: a music-box
memory. The giant snowball: a long riser and a rumbling roll, one push, a huge crunch as the fort explodes, a cymbal and
cheering brass. Grandpa crawls out of the snow (a puff, a chuckle). 1962 again: a warm waltz. Shoveling all winter
(scrape, scrape), "He did not." gets a button.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/snow41/build'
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

_splat = fade(EL('a snowball hits a puffy winter jacket with a soft thud splat, no music', 0.5, 'splat41'), 0.003, 0.08)
_whizz = fade(EL('a snowball whizzes fast past your ear, short whoosh, no music', 0.5, 'whizz41'), 0.003, 0.08)
_yell = fade(EL('a group of kids charging and yelling a battle cry in a snowball fight, fun, short, no music', 1.8, 'charge41'), 0.02, 0.4)
_creak = fade(EL('an old wooden front door slowly creaks open, no music', 1.4, 'door41'), 0.02, 0.3)
_crunch = fade(EL('a giant snowball smashes into a snow fort, huge crunchy snow explosion, no music', 1.6, 'fortsmash41'), 0.003, 0.5)
_roll = fade(EL('a big heavy snowball rolling and crunching through deep snow, no music', 2.5, 'roll41'), 0.1, 0.4)
_cheer = fade(EL('a few children cheering and whooping happily outside in the snow, short, no music', 2.2, 'kidcheer41'), 0.02, 0.5)
_chuckle = fade(EL('an old man chuckles warmly, impressed, short, no music', 1.2, 'grandpachuckle41'), 0.01, 0.3)
_shovel = fade(EL('a snow shovel scraping a driveway, two scrapes, no music', 1.6, 'shovel41'), 0.02, 0.3)
_thwack = fade(EL('a wooden catapult arm snaps forward with a thwack, no music', 0.6, 'catapult41'), 0.003, 0.1)
_heart = fade(EL('a nervous heartbeat, four beats, no music', 1.8, 'heartbeat41'), 0.02, 0.3)

tWar = w('l01', 12)
tLost = ls('l04')
tPlan = ls('l05') - 0.1
tFour = ls('l06') - 0.1
tAval = ls('l07') - 0.1
tMe = ls('l08') - 0.1
tDoor = ls('l09') - 0.1
tRoll = ls('l12') - 0.1
tPush = w('l13', 1) - 0.1
tHit = w('l13', 6)
tWon = ls('l14') - 0.1

def march(t0, t1, gain, minor=False, bpm=132):
    beat = 60 / bpm
    mel = (['D4', 'F4', 'A4', 'D5', 'C5', 'A4', 'A#4', 'G4'] if minor else ['D4', 'F#4', 'A4', 'D5', 'B4', 'A4', 'G4', 'A4'])
    bass = ['D2', 'A2'] if minor else ['D2', 'A2']
    j = 0; t = t0
    while t < t1 - 0.1:
        music.add(pz(midi(nm(mel[j % len(mel)])), 0.38, 0.35), t, gain, 0.2 * (-1) ** j)
        if j % 2 == 0:
            music.add(soft_kick(0.2, 90, 45), t, gain * 0.7)
            music.add(pz(midi(nm(bass[(j // 2) % 2])), 0.5, 0.5), t, gain * 0.8)
        j += 1; t += beat

# 1. the rule: an epic little war theme (minor), a snowball splat on "war"
march(0.0, tLost - 0.2, 0.045, minor=True)
music.add(drumroll(1.2, 2), tWar - 1.2, 0.02)
music.add(ov(*[brass(midi(nm(n)), 0.8) for n in ('D3', 'A3', 'D4', 'F4')]), tWar, 0.02)
sfx.add(_whizz, tWar - 0.5, 0.04); sfx.add(_splat, tWar, 0.06)
music.add(ov(*[brass(midi(nm(n)), 0.5) for n in ('A#2', 'F3', 'A#3')]), w('l03', 5), 0.016)   # All. Winter.
sfx.add(_shovel, w('l03', 2), 0.04)
# twelve years: a sad slide whistle
music.add(tape_stop(0.5), tLost - 0.3, 0.018)
sfx.add(slide_whistle(1.0, 800, 220), w('l04', 7), 0.018)

# 2. the plan: a bright march, catapult, the pile
march(tPlan, tFour - 0.2, 0.042, minor=False, bpm=140)
sfx.add(_thwack, w('l05', 8) + 0.05, 0.06)
sfx.add(whoosh(0.8), w('l05', 8) + 0.15, 0.02)
music.add(sparkle(1.0, 5, 10), w('l05', 9), 0.014)
music.add(ov(*[brass(midi(nm(n)), 0.5) for n in ('D4', 'F#4', 'A4', 'D5')]), w('l05', 11), 0.016)
# four minutes: dead stop, snowballs everywhere
music.add(tape_stop(0.6), tFour - 0.35, 0.022)
for k in range(10):
    sfx.add(_whizz, tFour + 0.05 + k * 0.11, 0.018, 0.5 * (-1) ** k)
    sfx.add(_splat, tFour + 0.6 + k * 0.11, 0.03, 0.4 * (-1) ** k)

# 3. the avalanche: frantic minor pizzicato, a battle cry, splats for Jake and Lily
bpm = 156; beat = 60 / bpm
mel = ['D4', 'E4', 'F4', 'A4', 'G4', 'F4', 'E4', 'C#4']
j = 0; t = tAval + 0.15
while t < tMe - 0.2:
    music.add(pz(midi(nm(mel[j % len(mel)])), 0.32, 0.3), t, 0.05, 0.25 * (-1) ** j)
    if j % 2 == 0: music.add(soft_kick(0.2, 90, 45), t, 0.03)
    j += 1; t += beat
sfx.add(_yell, tAval + 0.1, 0.05)
for k in range(6): sfx.add(_whizz, tAval + 0.5 + k * 0.25, 0.015, 0.5 * (-1) ** k)
sfx.add(_splat, w('l07', 10) - 0.05, 0.07); sfx.add(slide_whistle(0.5, 700, 250), w('l07', 10), 0.012)
sfx.add(_splat, w('l07', 13) - 0.05, 0.07); sfx.add(slide_whistle(0.5, 800, 280), w('l07', 13), 0.012)

# 4. just me: tense low strings, a heartbeat, snowballs whizzing past
music.add(pad([midi(nm(n)) for n in ('D2', 'A2', 'D3', 'F3')], tDoor - tMe + 0.4, 600, a=0.4, r=0.6), tMe, 0.016)
sfx.add(_heart, tMe + 0.3, 0.05)
for k in range(6): sfx.add(_whizz, ls('l08') + k * 0.5 + 0.35, 0.02, 0.6 * (-1) ** k)

# 5. Grandma: the door creaks open, a held chord; 1962: a music-box memory
sfx.add(_creak, tDoor + 0.2, 0.05)
music.add(strings(['D3', 'A3', 'D4', 'F#4', 'A4'], ls('l11') - ls('l10') + 0.4, a=0.5, r=0.8), ls('l10') - 0.2, 0.03)
music.add(ov(*[brass(midi(nm(n)), 1.2) for n in ('D3', 'A3', 'D4')]), ls('l10'), 0.014)
for j, n_ in enumerate(['A4', 'D5', 'F#5', 'E5', 'D5', 'C#5', 'D5']):
    music.add(music_box(midi(nm(n_)), 1.2), ls('l11') + 0.1 + j * 0.42, 0.02, 0.15 * (-1) ** j)

# 6. the giant snowball: a long riser and a rolling rumble; one push; the fort explodes
music.add(riser(tPush - tRoll, 150, 1600), tRoll, 0.016)
sfx.add(_roll, tRoll + 0.2, 0.05); sfx.add(_roll, tRoll + 2.4, 0.06)
music.add(drumroll(tPush - (w('l12', 9) - 0.1), 4), w('l12', 9) - 0.1, 0.03)
music.add(ov(*[brass(midi(nm(n)), 0.4) for n in ('D3', 'A3', 'D4')]), tPush - 0.05, 0.02)
sfx.add(whoosh(1.2), tPush + 0.1, 0.03)
sfx.add(_roll, tPush + 0.05, 0.05)
sfx.add(_crunch, tHit - 0.05, 0.09)
music.add(soft_kick(0.6, 70, 30), tHit, 0.07)
music.add(cymbal(2.4, 5), tHit, 0.022)

# 7. we won: a triumphant major march with brass and cheering
march(tWon, ls('l15') - 0.3, 0.045, minor=False, bpm=144)
music.add(ov(*[brass(midi(nm(n)), 1.6) for n in ('D4', 'F#4', 'A4', 'D5')]), tWon, 0.02)
music.add(strings(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'], 2.6, a=0.1, r=1.0), tWon, 0.035)
sfx.add(_cheer, tWon + 0.1, 0.05)
# their captain crawls out: a snow puff, a pause; "It was Grandpa." a sting
music.add(tape_stop(0.5), ls('l15') - 0.4, 0.018)
sfx.add(whoosh(0.7), ls('l15') + 0.6, 0.015)
music.add(ov(*[pz(midi(nm(n)), 0.9, 0.7) for n in ('D3', 'F3', 'A#3')]), w('l15', 10), 0.04)
sfx.add(_chuckle, le('p0') + 0.05, 0.04)

# 8. 1962 again: a warm waltz; shoveling all winter; "He did not." button
bar = 60 / 96 * 3
for k, ch in enumerate([('D3', 'F#4', 'A4'), ('G2', 'G4', 'B4'), ('A2', 'E4', 'C#5'), ('D3', 'F#4', 'D5')]):
    t = ls('l16') - 0.1 + k * bar
    music.add(pz(midi(nm(ch[0])), 0.6, 0.6), t, 0.04)
    for b in (1, 2): music.add(ov(*[music_box(midi(nm(n)), 0.5) for n in ch[1:]]), t + b * bar / 3, 0.014)
sfx.add(_shovel, ls('l17') + 0.1, 0.05); sfx.add(_shovel, ls('l17') + 1.8, 0.04)
march(ls('l17'), ls('l18') - 0.1, 0.034, minor=False, bpm=118)
music.add(tape_stop(0.5), ls('l18') - 0.35, 0.02)
for j, n_ in enumerate(['D5', 'F#5', 'A5', 'D6']): music.add(glock(midi(nm(n_)), 1.2), le('l18') + 0.25 + j * 0.12, 0.024, 0.2 * (-1) ** j)
sfx.add(slide_whistle(0.4, 400, 1200), le('l18') + 0.1, 0.014)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
