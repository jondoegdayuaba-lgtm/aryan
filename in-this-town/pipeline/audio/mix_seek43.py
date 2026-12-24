"""Score + sound design for "In This Town: Grandma Is the Seeker" (Part 43, the sequel to Part 19; comedy, then warm).

Usage: venv/bin/python audio/mix_seek43.py render/ep/seek43/build
Writes <build>/mix.wav (48 kHz stereo).
A sequel, so it uses Part 19's own two original themes (read from mix_hide.py): the sneaky pizzicato "hide and seek"
tune in D minor and Grandpa's warm theme in F major. The town's big plan gets the theme on brass with full drums and
a hit for each gadget (a drone buzzing, a detective dog sniffing, a WANTED cake, a poof of leaves). The seeker: a drum
roll, a crowd gasp. Grandma's porch: the warm theme on a music box over a rocking chair and knitting needles. "One. Two.
Three.": three hits climbing. Her walk: the theme strutting. Everything stops for "Found you."; the newspaper
crinkles; three seconds, fifty years, over. The gasp. Then Grandpa's theme on piano and strings for "she let him win",
three sandwiches (three dings), the winner fanfare, and the sneaky theme for the ending, with a bark for Sergeant
Sniffles.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/seek43/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
we = lambda i, k: L[i]['words'][k]['e']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))
easeOut = lambda t: 1 - (1 - clamp(t)) ** 3

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# Part 19's sound effects, instruments and its two themes
_src = open(os.path.join(HERE, 'mix_hide.py')).read()
def pad_to(x, d, at=0.0):
    out = np.zeros(secs(max(d, at + len(x) / SR)))
    s = secs(at); out[s:s + len(x)] += x
    return out
exec(_src[_src.index('# ---- sound effects ----'):_src.index('# ================= music =================')])
from elsfx import el_sfx
EL = lambda text, d, tag: el_sfx(text, d, tag=tag)

_crowdrun = fade(EL('a crowd of happy people laughing and running off to hide, lots of footsteps, no music', 3.4, 'crowdrun43'), 0.05, 0.6)
_drone = fade(EL('a small quadcopter drone taking off and hovering, buzzing propellers, no music', 3.0, 'drone43'), 0.1, 0.5)
_sniff = fade(EL('a dog sniffing the ground eagerly, quick short sniffs, no music', 1.8, 'sniff43'), 0.02, 0.3)
_poof = fade(EL('a cartoon puff of smoke with leaves rustling, short, no music', 0.9, 'poof43'), 0.003, 0.2)
_murmur = fade(EL('a big crowd murmuring excitedly in an outdoor town square, no music', 4.0, 'murmur43'), 0.3, 0.8)
_gasp = fade(EL('a big crowd of people gasping in shock at the same moment, no music', 1.4, 'gasp43'), 0.005, 0.3)
_panic = fade(EL('a crowd of people shrieking playfully and running away fast, footsteps, no music', 2.2, 'panic43'), 0.01, 0.5)
_knit = fade(EL('knitting needles clicking softly and steadily, no music', 3.0, 'knit43'), 0.1, 0.4)
_cheer = fade(EL('a big crowd cheering and clapping loudly outdoors, no music', 3.5, 'cheer43'), 0.02, 0.8)
_paper = fade(EL('a newspaper being pulled down and crinkled, short, no music', 0.7, 'paper43'), 0.003, 0.15)
_aww = fade(EL('a crowd of people saying aww softly and warmly together, no music', 1.6, 'aww43'), 0.05, 0.4)
_yeah = fade(EL('a crowd of people shouting yeah together once, fired up, no music', 1.0, 'yeah43'), 0.005, 0.25)

def roll(t0, t1, g0=0.02, g1=0.06, rate=0.055):
    """A snare drum roll that swells."""
    t = t0
    while t < t1:
        sfx.add(snare(0.09), t, g0 + (g1 - g0) * clamp((t - t0) / max(0.01, t1 - t0)), 0.1 * np.sin(t * 9))
        t += rate

# ---- the picture's timeline (matches ep/seek43/shots.js) ----
NOBODY, HUSH = w('l01', 17), w('l01', 20) - 0.1
CNT0, CNT1 = w('l01', 14), we('l01', 16) + 0.3
LAST, REVEAL = ls('l02'), ls('l02') + 0.9
BENCH_L, OPEN_T, NOW_T = ls('l03'), w('l03', 9), w('l03', 14)
UP_T, PEEK = w('l03', 15), le('l03') + 0.1
THISYEAR, BADLY = ls('l04'), w('l04', 8)
MAYOR, WATCH = ls('m0'), w('m0', 3)
DRONE_T, MAGNI = w('l05', 4), w('l05', 7)
DOG_L, SNIFFLES = ls('l06'), w('l06', 6)
CAKE_L, WANTED = ls('l07'), w('l07', 12)
ORTIZ_L, QUIT, SEEKER_O = ls('l08'), w('l08', 3) + 0.05, w('l08', 9)
SEE = ls('o0')
PICK, GRANDMA = ls('l09'), w('l10', 1)
UHOH = ls('g0')
NEVER, KNITS = ls('l11'), w('l11', 9)
COUNT_L = ls('l12')
ONE, TWO, THREE = w('gm0', 0), w('gm0', 1), w('gm0', 2)
WALK, PAST2, PAST3 = ls('l13'), w('l13', 6), w('l13', 9)
STRAIGHT = ls('l14')
FOUND = w('gm1', 0)
SECONDS, FIFTY, OVER = ls('l15'), w('l15', 2), w('l15', 4)
GASP = w('l16', 3)
STARED = w('l16', 4)
HOWLONG = ls('g1')
DEAR = we('gm2', 5)
KNEW, WIN = ls('l17'), w('l17', 12)
HAPPY = ls('gm3')
BAG, SANDW = w('l18', 2), w('l18', 6)
SCOOT = ls('gm4')
WINNER, GMWIN = ls('m1'), w('m1', 9)
LOST, HAPPIER = ls('l19'), w('l19', 2)
THREEUS, FOUR, PEEKD = ls('l20'), w('l20', 9), w('l20', 13) + 0.15
TAIL = le('l20') + 0.9

# ================= music =================
# the rule: everybody scatters; the sneaky theme, light
music.add(stab(['D3', 'A3', 'D4', 'F4'], 0.18, 2400), 0.12, 0.06)
sneak(0.15, CNT0 - 0.15, gain=0.22, start=0, drums='light')
# fifty years: the counter climbs, ta-da at 50; "nobody" gets a stab; a wink on the shush
for i, n in enumerate(['F4', 'A4', 'C5', 'F5', 'A5', 'C6']):
    music.add(glock(midi(nm(n)), 1.0), CNT0 + 0.05 + i * (CNT1 - CNT0 - 0.2) / 6, 0.06)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.5, 3000), CNT1 + 0.02, 0.08)
music.add(glock(midi(nm('A5')), 1.0), HUSH + 0.05, 0.06)
sneak(HUSH + 0.3, LAST - 0.25, gain=0.16, start=9, lead='clarinet', drums=None, bass=True)
# last year: a breath of Grandpa's theme on the music box; the newspaper comes down, a sting
music.add(reverse_swell(0.6), LAST - 0.6, 0.03)
grandpa(LAST - 0.05, BENCH_L - 0.15, gain=0.14, start=0, inst='box', bass=False)
music.add(stab(['F3', 'A3', 'C4', 'F4', 'A4'], 0.5, 2800), REVEAL, 0.07)
# the bench, right out in the open, and now I hide there too
sneak(BENCH_L - 0.05, THISYEAR - 0.3, gain=0.2, start=0, drums='light')
music.add(twinkle(2794), OPEN_T + 0.05, 0.04)
music.add(twinkle(3136), PEEK + 0.05, 0.05)
# but this year: everything stops; a low chord; BADLY: a timpani hit, the crowd
music.add(tape_stop(0.45), THISYEAR - 0.35, 0.06)
music.add(pad([midi(nm(x)) for x in ['D2', 'A2', 'D3', 'F3']], BADLY - THISYEAR + 0.3, cutoff=800, a=0.3, r=0.3), THISYEAR, 0.07)
music.add(timp(73.4, 1.2), BADLY - 0.02, 0.12)
music.add(stab(['D3', 'A3', 'D4', 'F4', 'A4'], 0.4, 3000), BADLY - 0.02, 0.1)
# Not on my watch!: two brass hits under the mayor
music.add(pad([midi(nm(x)) for x in ['G2', 'D3', 'A#3', 'D4']], WATCH - MAYOR + 0.2, cutoff=900, a=0.2, r=0.3), MAYOR + 0.05, 0.05)
music.add(stab(['D3', 'A3', 'D4', 'F4'], 0.18, 3000), WATCH - 0.02, 0.09)
music.add(stab(['D3', 'A3', 'D4', 'F4', 'A4'], 0.6, 3000), w('m0', 5) - 0.02, 0.09)
music.add(timp(73.4, 1.0), w('m0', 5) - 0.02, 0.08)
# the town's plan: the theme on brass with full drums; a hit for every gadget
sneak(ls('l05') - 0.1, SEE - 0.2, gain=0.22, start=17, lead='brass', drums='full', tempo=1.05)
music.add(stab(['A2', 'E3', 'A3', 'C#4'], 0.25, 3000), DRONE_T - 0.02, 0.07)
music.add(twinkle(2637), MAGNI + 0.05, 0.05)
music.add(stab(['A2', 'E3', 'A3', 'C#4'], 0.25, 3000), SNIFFLES - 0.02, 0.07)
music.add(timp(73.4, 0.6), WANTED - 0.02, 0.1); music.add(stab(['D3', 'A3', 'D4', 'F4'], 0.2, 3000), WANTED - 0.02, 0.08)
music.add(timp(73.4, 0.9), WANTED + 0.28, 0.1); music.add(stab(['C#3', 'G#3', 'C#4', 'E4'], 0.5, 3000), WANTED + 0.28, 0.08)
music.add(stab(['D3', 'A3', 'D4', 'F#4', 'A4'], 0.4, 3000), SEEKER_O - 0.02, 0.08)
# I see everything: the band drops out; a low held note and a sly clarinet
music.add(pad([midi(nm(x)) for x in ['D2', 'A2', 'D3', 'E3']], PICK - SEE + 0.1, cutoff=700, a=0.2, r=0.3), SEE - 0.1, 0.07)
sneak(SEE + 0.2, PICK - 0.15, gain=0.13, start=9, lead='clarinet', drums=None, bass=False)
# the seeker is... a drum roll; MY GRANDMA: a hit and a gasp
music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'A3', 'C#4']], GRANDMA - PICK + 0.2, cutoff=1000, a=0.4, r=0.2), PICK, 0.06)
roll(PICK + 0.2, GRANDMA - 0.05, 0.015, 0.07)
music.add(timp(73.4, 1.2), GRANDMA - 0.02, 0.12)
music.add(stab(['D3', 'A3', 'D4', 'F4', 'A4'], 0.6, 3000), GRANDMA - 0.02, 0.09)
# uh oh: a little falling pluck
music.add(pluck(midi(nm('A2')), 0.5, 0.3), UHOH + 0.05, 0.12)
music.add(pluck(midi(nm('G#2')), 0.9, 0.3), UHOH + 0.4, 0.12)
# never played, not once: the warm theme on a music box, years going by; then the porch, on the piano
grandpa(NEVER - 0.1, KNITS - 0.1, gain=0.15, start=0, inst='box', strings_on=True, bass=False, tempo=1.05)
grandpa(KNITS - 0.05, COUNT_L - 0.2, gain=0.15, start=8, inst='piano', bass=True)
# she didn't count to a thousand: a held question, ticks speeding up
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'D4', 'E4']], ONE - COUNT_L + 0.1, cutoff=1100, a=0.4, r=0.1), COUNT_L, 0.06)
music.add(riser(ONE - COUNT_L, 200, 1800), COUNT_L, 0.025)
# One. Two. Three.: three hits climbing
for t, ch, tp in ((ONE, ['D3', 'A3', 'D4', 'F4'], 73.4), (TWO, ['F3', 'C4', 'F4', 'A4'], 87.3), (THREE, ['A2', 'E3', 'A3', 'C#4', 'E4'], 110.0)):
    music.add(timp(tp, 0.7), t - 0.02, 0.11)
    music.add(stab(ch, 0.3, 3000), t - 0.02, 0.09)
# her walk: the theme strutting along, right past all of them
sneak(WALK - 0.1, STRAIGHT - 0.05, gain=0.22, start=0, drums='full', tempo=1.12)
music.add(stab(['D3', 'A3', 'D4', 'F4'], 0.18, 3000), PAST2 - 0.02, 0.07)
music.add(stab(['D3', 'A3', 'D4', 'F4'], 0.18, 3000), PAST3 - 0.02, 0.07)
# straight to our bench: the theme on its own, slower, a riser... then nothing
sneak(STRAIGHT - 0.03, FOUND - 0.4, gain=0.18, start=0, drums=None, tempo=1.0, glk=False)
music.add(riser(FOUND - STRAIGHT - 0.3, 250, 2200), STRAIGHT, 0.03)
# FOUND YOU: silence; then a held high string and a heartbeat
music.add(strings([midi(nm(x)) for x in ['A4', 'E5']], SECONDS - FOUND + 0.2, a=0.3, r=0.3), FOUND + 0.1, 0.035)
for i in range(2): music.add(heartbeat(), FOUND + 0.25 + i * 0.55, 0.09)
# three seconds, fifty years: a low bell; OVER: the music collapses
music.add(tower_dong(146.8), FIFTY - 0.02, 0.07)
music.add(pad([midi(nm(x)) for x in ['D2', 'A2', 'D3', 'F3']], OVER - FIFTY + 0.3, cutoff=800, a=0.2, r=0.3), FIFTY, 0.06)
music.add(tape_stop(0.6), OVER - 0.05, 0.08)
# the gasp, then a held breath (strings) while he stares at her
music.add(strings([midi(nm(x)) for x in ['F3', 'C4', 'F4', 'A4']], HOWLONG - GASP + 0.6, a=0.9, r=0.8), GASP + 0.3, 0.05)
# how long have you known? Grandpa's theme on piano and strings
grandpa(HOWLONG - 0.1, KNEW - 0.15, gain=0.16, start=0, inst='piano', strings_on=True, bass=True, tempo=0.92)
music.add(twinkle(2794), DEAR + 0.05, 0.04)
# every single year she knew: the theme on the music box, memories; "she let him win"
grandpa(KNEW - 0.05, HAPPY - 0.15, gain=0.16, start=16, inst='box', strings_on=True, bass=False, tempo=0.95)
# you looked so happy on that bench: the strings bloom
grandpa(HAPPY - 0.05, SCOOT - 0.1, gain=0.18, start=24, inst='piano', strings_on=True, bass=True, tempo=0.92)
# three sandwiches: three dings
for i, n in enumerate(['C6', 'E6', 'G6']): music.add(glock(midi(nm(n)), 1.0), SANDW + i * 0.28, 0.07)
# the winner is... a drum roll; GRANDMA!: the fanfare
music.add(pad([midi(nm(x)) for x in ['C3', 'G3', 'C4', 'E4']], GMWIN - WINNER + 0.2, cutoff=1100, a=0.3, r=0.2), WINNER, 0.06)
roll(WINNER + 0.3, GMWIN - 0.05, 0.015, 0.07)
music.add(timp(87.3, 1.2), GMWIN - 0.02, 0.12)
music.add(stab(['F3', 'A3', 'C4', 'F4', 'A4'], 0.18, 3000), GMWIN - 0.02, 0.1)
music.add(stab(['F3', 'A3', 'C4', 'F4', 'A4', 'C5'], 1.0, 3000), GMWIN + 0.2, 0.1)
grandpa(GMWIN + 0.5, LOST - 0.1, gain=0.18, start=16, inst='piano', strings_on=True, bass=True, tempo=1.05)
# Grandpa lost.: one comic pluck; and he's never looked happier: the theme in full
music.add(pluck(midi(nm('C3')), 0.4, 0.3), LOST + 0.25, 0.1)
grandpa(HAPPIER - 0.05, THREEUS - 0.1, gain=0.2, start=0, inst='piano', strings_on=True, bass=True, tempo=1.0)
# now there are three of us: the sneaky theme is back; four, if you count Sergeant Sniffles: a ta-da
sneak(THREEUS - 0.05, TAIL - 0.1, gain=0.22, start=0, drums='light')
music.add(stab(['D3', 'F3', 'A3', 'D4'], 0.14, 3000), FOUR - 0.02, 0.08)
music.add(twinkle(3136), PEEKD + 0.05, 0.05)
music.add(stab(['D3', 'F3', 'A3', 'D4'], 0.14, 3000), TAIL - 0.02, 0.09)
music.add(stab(['F3', 'A3', 'C4', 'F4', 'A4'], 1.4, 3000), TAIL + 0.18, 0.09)

# ================= sfx =================
# ambience: a busy sunny town, birds in the park
amb.add(birds(D, seed=1), 0, 0.028, 0.3)
amb.add(lp(noise(D), 600) * 0.02, 0, 1.0)
amb.add(_crowdrun, 0.35, 0.05)
for i in range(10): sfx.add(step_sound(i, True), 0.5 + i * 0.13, 0.035, (-0.4, 0.4)[i % 2])
# fifty trophies: a blip on every number, a ding at 50
dt = 0.001; last = 1; tt = CNT0
while tt < CNT1:
    n = round(1 + 49 * easeOut((tt - CNT0) / (CNT1 - CNT0)))
    if n != last:
        sfx.add(tickc(1800 + 18 * n), tt, 0.03, 0.1); last = n
    tt += dt
sfx.add(ding(2093), CNT1, 0.06)
# last year: the newspaper comes down
sfx.add(page(1, 0.5), LAST + 0.25, 0.06)
# two newspapers go up at once
sfx.add(page(2, 0.35), UP_T + 0.05, 0.06, -0.2); sfx.add(page(3, 0.35), UP_T + 0.09, 0.06, 0.2)
# this year: the crowd in the square, and BADLY
amb.add(_murmur, THISYEAR - 0.2, 0.05)
sfx.add(_yeah, BADLY + 0.02, 0.07)
# the drone; the magnifying glass glints
sfx.add(_drone, DRONE_T - 0.35, 0.06, 0.15)
sfx.add(_drone[:secs(1.6)], MAGNI - 0.3, 0.045, -0.15)
# Sergeant Sniffles: sniff sniff sniff, a police blip and a woof
sfx.add(_sniff, DOG_L + 0.15, 0.07)
sfx.add(siren_blip(), SNIFFLES - 0.05, 0.035, -0.2)
sfx.add(bark(4), w('l06', 7) + 0.35, 0.06, 0.1)
# the WANTED cake: a gasp from the baker's customers
sfx.add(_gasp[:secs(0.9)], WANTED + 0.05, 0.025)
# Mr. Ortiz quits being a tree: poof
sfx.add(_poof, QUIT - 0.08, 0.09)
sfx.add(rustle(0.6, 3), QUIT + 0.1, 0.03, 0.2)
# I see everything: the binoculars focus
sfx.add(glide(900, 1500, 0.35) * 0.4, SEE + 0.05, 0.03)
# the seeker: the crowd murmurs, then gasps
amb.add(_murmur, PICK - 0.2, 0.045)
sfx.add(_gasp, GRANDMA + 0.05, 0.09)
# never played: a rocking chair creaking, every year; then the knitting needles
for i in range(4): sfx.add(creak(0.5, 3 + i), NEVER + 0.3 + i * 1.15, 0.025, -0.15)
sfx.add(_knit, KNITS - 0.2, 0.06, 0.1)
sfx.add(creak(0.5, 9), KNITS + 0.6, 0.02, -0.15)
# she didn't count: ticks speeding up
tt, gap = COUNT_L + 0.1, 0.5
while tt < ONE - 0.1:
    sfx.add(tickc(2400), tt, 0.03, 0.2); tt += gap; gap = max(0.12, gap * 0.8)
# two: everybody runs; three: her glasses glint
sfx.add(_panic, TWO + 0.05, 0.07)
sfx.add(twinkle(3520), THREE + 0.15, 0.06)
# her walk: slippers on the pavement, the drone overhead, Sniffles sniffing the wrong way, Mr. Ortiz in a mailbox
for i in range(int((FOUND - 0.3 - WALK) / 0.4)): sfx.add(step_sound(40 + i, True), WALK + 0.1 + i * 0.4, 0.025, (-0.2, 0.2)[i % 2])
sfx.add(_drone[:secs(1.8)], WALK - 0.1, 0.05, 0.2)
sfx.add(_sniff[:secs(1.1)], PAST2 + 0.05, 0.06, -0.2)
sfx.add(creak(0.4, 6), PAST3 + 0.1, 0.035, 0.2)
# found you: the newspaper crinkles down
sfx.add(_paper, FOUND - 0.08, 0.1)
# three seconds: a stopwatch click; over: the paper flops onto the grass
sfx.add(tickc(2600), SECONDS + 0.05, 0.05)
sfx.add(ding(1568), SECONDS + 0.35, 0.045)
sfx.add(page(5, 0.4), OVER + 0.05, 0.06)
sfx.add(thump(2), OVER + 0.45, 0.05)
# the whole town gasped
sfx.add(_gasp, GASP - 0.1, 0.11)
# she let him win: a cheer, far away in the memory
amb.add(_cheer[:secs(1.6)], WIN - 0.3, 0.025)
# you looked so happy on that bench: aww
sfx.add(_aww, le('gm3') - 0.1, 0.05)
# the knitting bag: a rustle, then three sandwiches pop out
sfx.add(rustle(0.5, 8), BAG + 0.1, 0.05)
for i in range(3): sfx.add(pop(), SANDW + i * 0.28, 0.06, (-0.3, 0, 0.3)[i])
# scoot over: the bench creaks, we slide
sfx.add(squeak(800, 0.18), w('gm4', 1) + 0.05, 0.035, -0.3); sfx.add(squeak(950, 0.16), w('gm4', 1) + 0.12, 0.03, 0.3)
sfx.add(thump(4), le('gm4') + 0.45, 0.04)
# the winner: the whole town cheers
sfx.add(_cheer, GMWIN + 0.05, 0.09)
amb.add(clap_burst(2.5, 2), GMWIN + 0.3, 0.04)
# three of us: newspapers up; Sergeant Sniffles peeks: a little woof
sfx.add(page(6, 0.35), THREEUS + 0.05, 0.05, -0.2); sfx.add(page(7, 0.35), THREEUS + 0.1, 0.05, 0.2)
sfx.add(bark(9, small=True), PEEKD + 0.1, 0.06, 0.25)
for i, t in enumerate((TAIL + 0.5, TAIL + 0.68)): sfx.add(quack(i, 560), t, 0.03, -0.2)

# ================= assemble =================
v24, vsr = sf.read(f'{B}/narration.wav')
if v24.ndim > 1: v24 = v24.mean(1)
v48 = sps.resample_poly(v24, SR // vsr, 1) if vsr != SR else v24
n = secs(D) + SR // 2
vo = np.zeros(n); vo[:min(n, len(v48))] = v48[:n]
ctrl = np.abs(vo[::48])
k = 120
e = np.convolve(ctrl, np.ones(k) / k, mode='same')
e = np.clip(e / (np.percentile(e[e > 1e-4], 50) + 1e-9), 0, 1)
hold = np.array([e[max(0, i - 250):i + 1].max() for i in range(len(e))])
duck = 1 - 0.6 * hold
duck = np.repeat(duck, 48)[:n]
mus = reverb(music.buf[:n], wet=0.2, length=1.6, decay=3.0)[:n]
fx = reverb(sfx.buf[:n], wet=0.14, length=1.2, decay=3.4)[:n]
am = amb.buf[:n]
bed = mus * 1.35 + am * 1.1
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.5 + to_st(vo, 0) * 0.92
import protect as _pr   # keep every word on top of the bed
_vo = to_st(vo, 0) * 0.92
out = _vo + _pr.protect(out - _vo, _vo, SR)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
