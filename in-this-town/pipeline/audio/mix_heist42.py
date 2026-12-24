"""Score + sound design for "In This Town: The Cookie Heist" (Part 42, heist comedy with a warm twist).

Usage: venv/bin/python audio/mix_heist42.py render/ep/heist42/build
Writes <build>/mix.wav (48 kHz stereo).
Original music (instruments shared with the Explained series, read from #9's mix). A sneaky pizzicato heist groove in
A minor for the rule (a sly stab on "if you can", a brass hit on "nobody has"); everything stops for "Because of
Captain" and the parrot screams; the town wakes up (lights clicking on, dogs). The plan: the groove comes back with a
stab for each of the crew. Three o'clock: a ticking clock and Captain snoring. "Go": the groove at full speed with the
ticking timer. The cat flap swings, the lock clicks. The squeaky board: a dead stop, one eye opens, a heartbeat, then a
breath out. Ten seconds: fast ticking and a riser; the lid lifts (a shimmer)... a record scratch for "Empty". A burp.
The flashback: old-timey music-box ragtime with vinyl crackle and chomping. The lights: a switch clunk and a brass
"dun dun". Mrs. Crumb: a sly tuba; the oven: warm strings, glockenspiel sparkle; "a second parrot": an offended squawk
and a button.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/heist42/build'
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

_squawk = fade(EL('a parrot squawking loudly and angrily like an alarm, two loud squawks, no music', 1.4, 'squawk42'), 0.003, 0.2)
_squawk2 = fade(EL('a parrot gives one short offended squawk, funny, no music', 0.8, 'squawk42b'), 0.003, 0.15)
_wake = fade(EL('a quiet neighborhood at night suddenly wakes up, dogs barking, windows opening, distant people shouting, no music', 2.6, 'townwake42'), 0.05, 0.5)
_flap = fade(EL('a plastic cat flap in a door swinging and flapping shut, no music', 0.9, 'catflap42'), 0.003, 0.15)
_lock = fade(EL('a door lock bolt clicking open, one crisp click, no music', 0.5, 'lockclick42'), 0.002, 0.08)
_board = fade(EL('a very loud long creaky squeaky old wooden floorboard, no music', 1.0, 'squeakyboard42'), 0.005, 0.2)
_burp = fade(EL('a small funny cartoon burp, short, no music', 0.7, 'burp42'), 0.003, 0.12)
_scratch = fade(EL('a record scratch, comedic, short, no music', 0.6, 'scratch42'), 0.002, 0.08)
_switch = fade(EL('a big old light switch flicked on with a loud clunk, then fluorescent lights buzzing on, no music', 1.2, 'switch42'), 0.002, 0.3)
_oven = fade(EL('an oven door opening with a metal creak and a warm whoosh of heat, no music', 1.3, 'ovendoor42'), 0.005, 0.3)
_lid = fade(EL('a ceramic cookie jar lid lifting off with a soft clink, no music', 0.6, 'jarlid42'), 0.003, 0.1)
_door = fade(EL('a shop door creaking slowly open with a tiny bell jingle, no music', 1.4, 'shopdoor42'), 0.01, 0.3)
_kidsgasp = fade(EL('a few children gasp in surprise together, short, no music', 0.9, 'kidsgasp42'), 0.005, 0.2)
_kidslaugh = fade(EL('a few children laughing happily together, short, no music', 1.6, 'kidslaugh42'), 0.02, 0.4)

tRule = 0.0
tCap = ls('l04') - 0.15
tScream = ls('c0')
tPlan = ls('l06') - 0.1
tThree = ls('l08') - 0.1
tGo = w('l09', 2)
tShh = ls('y0') - 0.1
tSqueak = w('l11', 5)
tEye = w('l12', 1)
tClosed = w('l14', 2)
tTen = ls('l15') - 0.05
tLid = w('l15', 8)
tEmpty = w('l16', 0)
tBurp = w('l17', 1) + 0.05
tFlash = ls('l18') - 0.08
tLights = w('l19', 2) + 0.05
tCrumb = ls('m0') - 0.1
tOven = w('l20', 1)
tNames = w('l20', 9)
tNext = ls('m1') - 0.1
tParrot = w('m1', 8)

HEIST = [('A2', ['A3', 'C4', 'E4']), ('A2', ['A3', 'C4', 'E4']), ('F2', ['F3', 'A3', 'C4']), ('E2', ['E3', 'G#3', 'B3'])]

def sneak(t0, t1, gain, bpm=112, tick=False):
    """A tiptoe heist groove: walking pizzicato bass, off-beat staccato chords, a snap on 2 and 4."""
    beat = 60 / bpm; k = 0; t = t0
    walk = ['A2', 'C3', 'E3', 'G#2', 'A2', 'B2', 'C3', 'E3', 'F2', 'A2', 'C3', 'A2', 'E2', 'G#2', 'B2', 'E3']
    while t < t1 - 0.05:
        bar = (k // 4) % len(HEIST)
        music.add(pz(midi(nm(walk[k % len(walk)])), 0.32, 0.4), t, gain * 0.9, -0.15)
        if k % 2 == 1:
            music.add(ov(*[pz(midi(nm(n)), 0.12, 0.25) for n in HEIST[bar][1]]), t, gain * 0.55, 0.25)
            music.add(snap(), t, gain * 0.35, 0.3)
        if k % 4 == 0: music.add(soft_kick(0.18, 95, 45), t, gain * 0.6)
        if tick: sfx.add(tick_(), t, gain * 0.45, 0.4 * (-1) ** k)
        k += 1; t += beat

def tick_():
    return tick()

# 1. the rule: a sneaky groove in the cosy bakery
sneak(0.0, tCap - 0.1, 0.045, bpm=108)
music.add(stab(['A3', 'C4', 'E4', 'A4']), w('l02', 5) - 0.04, 0.02)          # Take one,
music.add(ov(glock(midi(nm('E5')), 0.8), glock(midi(nm('A5')), 0.8)), w('l02', 9), 0.02)   # if you can (a sly wink)
sfx.add(whoosh(0.4), w('l02', 9) - 0.2, 0.01)
music.add(ov(*[brass(midi(nm(n)), 0.8) for n in ('A2', 'E3', 'A3', 'C4')]), w('l03', 3), 0.022)   # nobody has
music.add(soft_kick(0.4, 80, 35), w('l03', 3), 0.06)

# 2. Because of Captain: everything stops; THIEF! THIEF!; the whole town wakes up
music.add(tape_stop(0.45), tCap - 0.3, 0.018)
music.add(pad([midi(nm(n)) for n in ('A2', 'E3', 'A3', 'C4')], tScream - tCap + 0.2, 700, a=0.3, r=0.3), tCap, 0.014)
music.add(ov(*[brass(midi(nm(n)), 0.5) for n in ('D3', 'G#3', 'D4')]), w('l04', 2), 0.02)
sfx.add(_squawk, tScream - 0.05, 0.05)
music.add(cymbal(1.4, 3), tScream, 0.012)
music.add(drumroll(1.4, 2), ls('l05') + 0.1, 0.016)
music.add(stab(['A3', 'C4', 'E4']), w('l05', 2), 0.016)                     # sees everything
sfx.add(_squawk2, w('l05', 9) - 0.1, 0.03)                                  # he screams
sfx.add(_wake, w('l05', 10), 0.05)
for k in range(5): sfx.add(clunk(), w('l05', 12) - 0.2 + k * 0.17, 0.012, 0.6 * (-1) ** k)   # lights clicking on

# 3. the plan: the groove comes back; a stab for each of the crew
sneak(tPlan, tThree - 0.15, 0.045, bpm=116)
music.add(ov(glock(midi(nm('C6')), 0.6), glock(midi(nm('E6')), 0.6)), w('l07', 2), 0.022)       # the brains: ding
music.add(ov(*[brass(midi(nm(n)), 0.5) for n in ('A1', 'A2', 'E3')]), w('l07', 5), 0.026)      # the muscle: a big brass hit
music.add(soft_kick(0.3, 70, 35), w('l07', 5), 0.06)
sfx.add(squeak(0.22), w('l07', 10) + 0.05, 0.02)                                                # Max: a tiny squeak
sfx.add(boing(320, 0.35), w('l07', 15), 0.016)                                                  # cat flap

# 4. three o'clock: a ticking clock, Captain snoring
for k in range(int((tGo - tThree) / 0.5)): sfx.add(tick(), tThree + 0.2 + k * 0.5, 0.03, 0.3 * (-1) ** k)
music.add(pad([midi(nm(n)) for n in ('A2', 'E3', 'B3', 'C4')], tGo - tThree, 800, a=0.6, r=0.3), tThree, 0.016)
sfx.add(snore(1.3), w('l08', 6) + 0.2, 0.04); sfx.add(snore(1.3), w('l08', 6) + 1.7, 0.035)
music.add(ov(*[pz(midi(nm(n)), 0.5, 0.5) for n in ('A2', 'E3', 'A3')]), w('l08', 9), 0.04)       # four
music.add(riser(tGo - ls('l09'), 200, 1400), ls('l09'), 0.012)

# 5. GO: the full heist groove with the ticking timer
music.add(stab(['A3', 'C4', 'E4', 'A4'], 0.3), tGo, 0.026)
sfx.add(whoosh(0.6), tGo + 0.05, 0.02)
sneak(tGo + 0.05, tShh - 0.1, 0.05, bpm=132, tick=True)
sfx.add(_flap, w('l10', 4), 0.05)
sfx.add(_lock, w('l10', 6) - 0.04, 0.07)
sfx.add(_door, w('l10', 8) - 0.1, 0.035)

# 6. "Don't step on the squeaky board": low strings and ticking; the squeak; one eye; a heartbeat; phew
music.add(pad([midi(nm(n)) for n in ('A1', 'E2', 'A2', 'C3')], tSqueak - tShh + 0.1, 600, a=0.4, r=0.1), tShh, 0.02)
for k in range(int((tSqueak - tShh) / 0.42)): sfx.add(tick(), tShh + 0.1 + k * 0.42, 0.028, 0.3 * (-1) ** k)
sfx.add(_board, tSqueak - 0.08, 0.08)
music.add(tape_stop(0.3), tSqueak - 0.15, 0.014)
music.add(ov(*[strings([n], 1.4, a=0.6, r=0.4) for n in ('D#4',)]), tEye - 0.2, 0.03)          # one eye opens: a thin high note
music.add(sine(midi(nm('A1')), 1.8, 0.4, 0.5), tEye, 0.03)
for k in range(4): sfx.add(heartbeat(), ls('l13') - 0.3 + k * 0.55, 0.05)
sfx.add(whoosh(0.8), tClosed + 0.55, 0.02)                                                    # we breathe out
music.add(ov(*[pz(midi(nm(n)), 0.7, 0.6) for n in ('C4', 'E4', 'A4')]), tClosed + 0.6, 0.03)

# 7. ten seconds left: fast ticks and a riser; the lid lifts (a shimmer)... EMPTY (record scratch)
sneak(tTen, tLid - 0.05, 0.05, bpm=150, tick=True)
music.add(riser(tEmpty - tTen - 0.1, 250, 2600), tTen, 0.016)
music.add(drumroll(tLid - w('l15', 3), 3), w('l15', 3), 0.02)
sfx.add(_lid, tLid - 0.05, 0.06)
music.add(shimmer(1.0, 1760), tLid, 0.016)
music.add(ov(*[strings([n], 1.0, a=0.3, r=0.2) for n in ('A4', 'C#5', 'E5')]), tLid + 0.05, 0.02)
sfx.add(_scratch, tEmpty - 0.1, 0.07)
music.add(ov(*[pz(midi(nm(n)), 0.5, 0.5) for n in ('A2',)]), w('l16', 1), 0.03)                 # crumbs
sfx.add(slide_whistle(0.7, 1200, 350), w('l16', 5), 0.016)                                     # one green feather
sfx.add(_kidsgasp, w('l16', 6) + 0.2, 0.025)

# 8. Captain burped
sfx.add(_burp, tBurp - 0.05, 0.08)
music.add(ov(tuba('E2', 0.35)), tBurp + 0.35, 0.05)
music.add(ov(tuba('A1', 0.5)), tBurp + 0.7, 0.05)

# 9. the flashback: old-timey music-box ragtime, vinyl crackle, chomping
amb.add(crackle(tLights - tFlash, 3, 40), tFlash, 0.012)
rag = ['A4', 'C5', 'E5', 'C5', 'A4', 'E5', 'D5', 'C5', 'B4', 'D5', 'G#4', 'B4', 'A4', 'C5', 'E5', 'A5']
for j, n_ in enumerate(rag):
    t = tFlash + 0.1 + j * 0.16
    if t > tLights - 0.5: break
    music.add(music_box(midi(nm(n_)), 0.5), t, 0.024, 0.15 * (-1) ** j)
    if j % 2 == 0: music.add(pz(midi(nm(['A2', 'E2', 'A2', 'E2', 'D2', 'E2', 'A2', 'E2'][(j // 2) % 8])), 0.3, 0.4), t, 0.03)
for k in range(6): sfx.add(chomp(k), w('l18', 4) + k * 0.18, 0.035, 0.3 * (-1) ** k)
music.add(tape_stop(0.4), ls('l19') - 0.35, 0.014)
music.add(pad([midi(nm(n)) for n in ('A2', 'E3', 'A3')], tLights - ls('l19') + 0.1, 600, a=0.3, r=0.1), ls('l19'), 0.014)

# 10. the lights came on: a switch clunk, a brass "dun dun"
sfx.add(_switch, tLights - 0.06, 0.07)
music.add(ov(*[brass(midi(nm(n)), 0.35) for n in ('D3', 'A3', 'D4')]), tLights + 0.1, 0.026)
music.add(ov(*[brass(midi(nm(n)), 0.9) for n in ('C#3', 'G#3', 'C#4')]), tLights + 0.5, 0.026)
music.add(soft_kick(0.4, 70, 30), tLights + 0.5, 0.06)
sfx.add(_kidsgasp, tLights + 0.15, 0.03)

# 11. Mrs. Crumb: a sly tuba walk; "the first ones who ever got this far": warm strings
for j, n_ in enumerate(['A1', 'C2', 'E2', 'G#1', 'A1', 'E2']):
    music.add(tuba(n_, 0.32), tCrumb + 0.3 + j * 0.45, 0.04)
    if j % 2: music.add(snap(), tCrumb + 0.3 + j * 0.45, 0.012, 0.3)
music.add(strings(['F3', 'A3', 'C4', 'F4'], 1.6, a=0.6, r=0.6), w('m0', 7) - 0.2, 0.03)
music.add(strings(['C3', 'G3', 'C4', 'E4', 'G4'], 1.6, a=0.4, r=0.8), w('m0', 11), 0.032)

# 12. the oven: a creak and a whoosh of warmth, glockenspiel sparkle, warm major
sfx.add(_oven, tOven - 0.05, 0.06)
music.add(strings(['C3', 'G3', 'C4', 'E4', 'G4', 'C5'], tNext - tOven + 0.3, a=0.6, r=0.8), tOven, 0.035)
music.add(sparkle(1.6, 7, 12), w('l20', 4), 0.014)
for j, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), w('l20', 4) + 0.05 + j * 0.14, 0.022, 0.2 * (-1) ** j)
music.add(ov(*[pz(midi(nm(n)), 0.8, 0.7) for n in ('F3', 'A3', 'C4', 'F4')]), tNames, 0.04)

# 13. Same time next year? a happy groove in C; a second parrot: an offended squawk, laughs, a button
groove(tNext, le('m1') + 1.6, 0.04, chords=CH_MAJ, lead='marimba', drums=True, bass=True, arp=True, bpm=120)
sfx.add(_squawk2, tParrot + 0.45, 0.045)
sfx.add(_kidslaugh, tParrot + 0.8, 0.03)
music.add(tape_stop(0.4), le('m1') + 1.2, 0.016)
sfx.add(chomp(9), le('m1') + 1.25, 0.04); sfx.add(chomp(10), le('m1') + 1.45, 0.04)
for j, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), le('m1') + 1.7 + j * 0.11, 0.024, 0.2 * (-1) ** j)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
