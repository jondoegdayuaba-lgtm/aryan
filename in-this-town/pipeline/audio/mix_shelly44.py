"""Score + sound design for "In This Town: Sir Shelly's One Word" (Part 44, the sequel to Part 15; mystery, comedy, then warm).

Usage: venv/bin/python audio/mix_shelly44.py render/ep/shelly44/build
Writes <build>/mix.wav (48 kHz stereo).
A sequel, so it brings back Part 15's bouncy theme (read from mix_oneword.py) for the town and its bets, and Part 19's
warm theme (read from mix_hide.py) for Grandma and Sir Shelly. It opens and closes on the new town-hall bell
(sfxlib.town_bell). The pets' words each get a hit: a hush for the bunny, dun-dun for "Guilty.", a fanfare for
"Delicious." Sir Shelly's eighty silent years are crickets and a yawn. The bets are the theme with full drums, a
ka-ching for each one, a coin for Grandpa's dollar and a sly twinkle for his secret. "Gone": the music falls away; a
clock ticks by the door all day. The search is the detective tune with a hit for every wrong find (a rock, a helmet, a
pineapple, Mr. Ortiz). The photo: a dreamy flashback, the warm theme on the music box, ducks at the pond. I ran: drums.
Under the willow everything holds its breath (high strings, a heartbeat), then stops for "Ruthie." A warm chord blooms
after it, and the warm theme carries the end: a coin-fan and a cheer for the twelve hundred dollars, lettuce munching,
and the bell again for the loop.
"""
import ast, json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/shelly44/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
we = lambda i, k: L[i]['words'][k]['e']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# Part 19's sound effects, instruments and its two themes (sneak, grandpa)
_src = open(os.path.join(HERE, 'mix_hide.py')).read()
def pad_to(x, d, at=0.0):
    out = np.zeros(secs(max(d, at + len(x) / SR)))
    s = secs(at); out[s:s + len(x)] += x
    return out
exec(_src[_src.index('# ---- sound effects ----'):_src.index('# ================= music =================')])

# Part 15's bouncy theme and a few of its gags, in their own namespace (so its BEAT and squeak don't clash)
_ow = ast.parse(open(os.path.join(HERE, 'mix_oneword.py')).read())
_want = {'BEAT', 'THEME', 'CHORDS', 'whistle', 'theme', 'sneaky', 'brass', 'stab', 'ka_ching', 'record_scratch', 'burp',
         'party_horn', 'dun_dun', 'sad_trombone', 'fanfare', 'clink', 'twinkle'}
_nodes = [n for n in _ow.body if (isinstance(n, ast.FunctionDef) and n.name in _want) or
          (isinstance(n, ast.Assign) and any(getattr(t, 'id', None) in _want for t in n.targets))]
_ns = dict(globals())
exec(compile(ast.Module(body=_nodes, type_ignores=[]), 'mix_oneword', 'exec'), _ns)
theme, ka_ching, record_scratch, burp = _ns['theme'], _ns['ka_ching'], _ns['record_scratch'], _ns['burp']
party_horn, dun_dun, sad_trombone, fanfare, clink = _ns['party_horn'], _ns['dun_dun'], _ns['sad_trombone'], _ns['fanfare'], _ns['clink']

from elsfx import el_sfx
EL = lambda text, d, tag: el_sfx(text, d, tag=tag)
# Part 43's, reused as they are (same prompts, so they come from the cache)
_drone = fade(EL('a small quadcopter drone taking off and hovering, buzzing propellers, no music', 3.0, 'drone43'), 0.1, 0.5)
_sniff = fade(EL('a dog sniffing the ground eagerly, quick short sniffs, no music', 1.8, 'sniff43'), 0.02, 0.3)
_poof = fade(EL('a cartoon puff of smoke with leaves rustling, short, no music', 0.9, 'poof43'), 0.003, 0.2)
_murmur = fade(EL('a big crowd murmuring excitedly in an outdoor town square, no music', 4.0, 'murmur43'), 0.3, 0.8)
_gasp = fade(EL('a big crowd of people gasping in shock at the same moment, no music', 1.4, 'gasp43'), 0.005, 0.3)
_knit = fade(EL('knitting needles clicking softly and steadily, no music', 3.0, 'knit43'), 0.1, 0.4)
_cheer = fade(EL('a big crowd cheering and clapping loudly outdoors, no music', 3.5, 'cheer43'), 0.02, 0.8)
_aww = fade(EL('a crowd of people saying aww softly and warmly together, no music', 1.6, 'aww43'), 0.05, 0.4)
# new for this one
_lib = fade(EL('a quiet library with children giggling and chattering loudly, pages turning, no music', 3.0, 'lib44'), 0.2, 0.3)
_yawn = fade(EL('a long slow sleepy cartoon yawn from a small old animal, cute, no music', 1.6, 'yawn44'), 0.02, 0.3)
_cash = fade(EL('a stack of paper money being fanned and counted fast, crisp bills flicking, no music', 1.6, 'cash44'), 0.01, 0.3)
_munch = fade(EL('a small tortoise munching crunchy lettuce leaves, slow happy crunching, close up, no music', 2.2, 'munch44'), 0.02, 0.4)
_flash = fade(EL('a soft dreamy magical whoosh with a shimmer, like going back in time to a memory, no music', 1.4, 'flash44'), 0.05, 0.4)
_search = fade(EL('a crowd of people outdoors calling out and searching, footsteps, rustling bushes, no music', 3.5, 'search44'), 0.2, 0.6)
_run = fade(EL('a big crowd of people running fast across grass, lots of footsteps, no music', 3.0, 'run44'), 0.1, 0.6)
_pond = fade(EL('a calm duck pond in the evening, gentle water lapping, ducks quacking softly far away, no music', 5.0, 'pond44'), 0.4, 0.8)
_leaves = fade(EL('pushing through long hanging willow branches, a soft leafy swish and rustle, no music', 1.2, 'leaves44'), 0.02, 0.3)
_helmet = fade(EL('an old metal helmet clonking onto grass, one hollow clonk, no music', 0.8, 'helmet44'), 0.003, 0.2)
_bark = fade(EL('a big friendly dog barking twice, proud and happy, no music', 1.0, 'bark44'), 0.005, 0.2)

def roll(t0, t1, g0=0.02, g1=0.06, rate=0.055):
    """A snare drum roll that swells."""
    t = t0
    while t < t1:
        sfx.add(snare(0.09), t, g0 + (g1 - g0) * clamp((t - t0) / max(0.01, t1 - t0)), 0.1 * np.sin(t * 9))
        t += rate

def bloom(t0, names, d, gain):
    """A warm chord that blooms: strings, a soft pad and a music-box arpeggio on top."""
    fr = [midi(nm(x)) for x in names]
    music.add(strings(fr, d, a=0.5, r=1.2), t0, gain)
    music.add(pad(fr[:3], d, cutoff=1500, a=0.6, r=1.2), t0, gain * 0.6)
    for i, f in enumerate(fr[1:]):
        music.add(music_box(f * 2, 1.6), t0 + 0.05 + i * 0.16, gain * 0.35, (-0.3, 0.3)[i % 2])

# ---- the picture's timeline (matches ep/shelly44/shots.js) ----
ONEW, JUST, LIFE = w('l01', 8), w('l01', 10), w('l01', 15)
GMA, EIGHTY0, STILL, HIS = ls('l02'), w('l02', 4), w('l02', 9), w('l02', 12)
LIB_L, FIRSTDAY = ls('l03'), w('l03', 8)
SHH, SHH_E = w('bn0', 0), le('bn0')
SNF, CASE = ls('l04'), w('l04', 8)
GUILTY, GUILTY_E = w('sn0', 0), le('sn0')
PK, PKFL, KNOW = ls('l05'), w('l05', 4) - 0.08, w('l05', 6)
DELIC, DELIC_E = w('pk0', 0), le('pk0')
BUT, EIGHTY, NOTONE, WORD0 = ls('l06'), w('l06', 3), w('l06', 5), w('l06', 8)
FOUND7, NIGHT, APART = ls('l07'), w('l07', 18), w('l07', 19)
BDAY, TOWNBET = ls('l08'), w('l08', 8)
LET, SLOW, NAP = w('l08a', 0), w('l08b', 0), w('l08c', 0)
LIBR, DOLL50, ILY, AGAIN = ls('l09'), w('l09', 4), w('l09', 6), w('l09', 7)
GP_L, DOLL1, WOULDNT = ls('l10'), w('l10', 4), w('l10', 9)
SECRET_L, SECRET = ls('g0'), w('g0', 2)
MORN, BDAY2, GONE = ls('l11'), w('l11', 6), w('l11', 10)
LETT_L, NOTT, BEDW, EMPTY = ls('l12'), w('l12', 2), w('l12', 6), w('l12', 7)
DOOR_L, DOOR, ALLDAY = ls('l13'), w('l13', 11), w('l13', 12)
SEARCH, SEARCHED = ls('l14'), w('l14', 4)
DRONE_L, DRONE, ROCK = ls('l15'), w('l15', 2), w('l15', 5)
SNF2, HELMET, PINE = ls('l16'), w('l16', 4), w('l16', 7)
ORTIZ_L, ORTIZ, LETTUCE_O = ls('l17'), w('l17', 2), w('l17', 8)
HERE_L, SH1, SH2, SH3 = ls('o0'), w('o0', 1), w('o0', 2), w('o0', 3)
NOTHING, SUN, GAVEUP = w('l18', 0), w('l18', 2), w('l18', 9)
THEN, PHOTO = ls('l19'), w('l19', 5)
FL2, WILLOW_W, DUCK = ls('l20') - 0.1, w('l20', 11), w('l20', 14)
RAN_L, RAN = ls('l21'), w('l21', 1)
THERE, RIGHT, TWOB, TWELVE = ls('l22'), w('l22', 4), w('l22', 8), w('l22', 13)
CAME, RUNNING, LAST = ls('l23'), w('l23', 4), w('l23', 9)
LOOKED, EIGHTY2, SILENCE, SAID = ls('l24'), w('l24', 6), w('l24', 9), w('l24', 12)
RUTHIE, RUTHIE_E = w('ss0', 0), we('ss0', 0)
NAME, FL3, SEV73, TODAY = ls('l25'), w('l25', 2) - 0.08, w('l25', 10), w('l25', 14)
REMEM = ls('gm0')
NOBODY, NOBODY2, GRANDPA = ls('l26'), w('l26', 5), w('l26', 7)
IF1, SAME = ls('g1'), w('g1', 9)
WON, DOLLARS, SPENT, LETT2 = ls('l27'), w('l27', 4), w('l27', 6), w('l27', 11)
R_L, R, FL4, TIME = ls('l28'), w('l28', 2), w('l28', 7) - 0.08, w('l28', 19)
TAIL = le('l28') + 0.25

# ================= music =================
# 1. In this town...: the town hall bell, three strikes; Part 15's theme comes in under the rule
music.add(town_bell(), 0.0, 0.11)
theme(0.85, HIS + 0.2, gain=0.09, start=0, lead='bells', drums=False)
music.add(twinkle(2794), ONEW + 0.3, 0.04)
music.add(pluck(midi(nm('C5')), 0.4, 0.7), JUST + 0.02, 0.05)
# ...he still hasn't said his...: the theme trails off, a puzzled bwomp
for i, n in enumerate(['C4', 'B3']):
    music.add(pluck(midi(nm(n)), 0.5, 0.3), le('l02') + 0.02 + i * 0.3, 0.07)
# the library: a tiptoe pizzicato under the noisy kids; Shhh: dead stop, then a frozen shimmer
sneak(LIB_L - 0.05, SHH - 0.25, gain=0.13, start=0, lead='pizz', drums=None, bass=True)
music.add(shimmer(1.2, 2637), SHH_E - 0.1, 0.035)
# Sergeant Sniffles' first case: the detective tune; Guilty.: dun-dun
sneak(SNF - 0.05, GUILTY - 0.25, gain=0.15, start=9, lead='clarinet', drums='light', bass=True)
dun_dun(GUILTY_E + 0.02, 0.07)
# Pickles: the theme again; the Part 15 flashback on the music box; Delicious.: the fanfare
theme(PK - 0.05, PKFL - 0.1, gain=0.08, start=24, lead='bells', drums=False)
music.add(reverse_swell(0.7), PKFL - 0.6, 0.03)
for i, n in enumerate(['F5', 'A5', 'C6', 'A5', 'G5', 'E5', 'F5']):
    music.add(music_box(midi(nm(n)), 1.2), PKFL + 0.1 + i * 0.25, 0.05, 0.2)
fanfare(DELIC_E + 0.02, 0.05)
# But Sir Shelly: record scratch, nothing; eighty years: a low note; not one single word: three falling plucks
music.add(record_scratch(0.4), BUT - 0.12, 0.05)
music.add(pluck(midi(nm('F2')), 0.9, 0.3), EIGHTY + 0.02, 0.08)
for i, n in enumerate(['C4', 'B3', 'A#3']):
    music.add(pluck(midi(nm(n)), 0.5, 0.3), NOTONE + 0.02 + i * 0.36, 0.08)
# Grandma found him when she was seven: the warm theme on the music box; a night on the porch
grandpa(FOUND7 - 0.1, BDAY - 0.2, gain=0.15, start=0, inst='box', strings_on=True, bass=False)
music.add(twinkle(3136), APART + 0.2, 0.03)
# the whole town bet on his word: the theme with the band; a hit for every bet on the board
theme(BDAY - 0.05, SECRET_L - 0.15, gain=0.11, start=0, lead='whistle', drums=True)
for t in (LET, SLOW, NAP): music.add(stab(['F4', 'A4', 'C5'], 0.12), t - 0.02, 0.05)
music.add(stab(['C4', 'E4', 'G4'], 0.14), AGAIN - 0.02, 0.05)
# It's a secret.: a sly pizzicato and a twinkle
sneak(SECRET_L - 0.05, MORN - 0.2, gain=0.12, start=0, lead='pizz', drums=None, bass=False, glk=False)
music.add(twinkle(2794), SECRET + 0.3, 0.04)
# the morning of his birthday: a party horn ... gone: the tape stops, dun-dun
music.add(party_horn(0.6), BDAY2 + 0.1, 0.035, 0.3)
music.add(tape_stop(0.45), GONE - 0.4, 0.05)
dun_dun(GONE + 0.05, 0.08)
# his lettuce, his bed: a low held chord, single notes
music.add(pad([midi(nm(x)) for x in ['D2', 'A2', 'D3', 'F3']], DOOR_L - LETT_L + 0.4, cutoff=800, a=0.6, r=0.6), LETT_L, 0.07)
for t, n in ((NOTT, 'A4'), (BEDW, 'F4'), (EMPTY, 'D4')): music.add(music_box(midi(nm(n)), 1.6), t + 0.02, 0.05)
# Grandma by the door, all day: the warm theme, slow and sad, on the piano
grandpa(DOOR_L - 0.1, SEARCH - 0.2, gain=0.12, start=8, inst='piano', strings_on=True, bass=True, tempo=0.85)
# the whole town searched: the detective tune with brass and drums; a hit for every wrong find
sneak(SEARCH - 0.05, NOTHING - 0.25, gain=0.17, start=17, lead='brass', drums='full', tempo=1.05)
music.add(stab(['A2', 'E3', 'A3', 'C#4'], 0.25, 3000), DRONE - 0.02, 0.06)
music.add(pluck(midi(nm('A#2')), 0.7, 0.3), ROCK + 0.05, 0.12)     # a rock: bwomp
music.add(stab(['D3', 'A3', 'D4', 'F4'], 0.18, 3000), HELMET - 0.02, 0.06)
music.add(stab(['D3', 'A3', 'D4', 'F#4', 'A4'], 0.3, 3000), PINE - 0.02, 0.07)
music.add(stab(['C#3', 'G#3', 'C#4', 'E4'], 0.4, 3000), LETTUCE_O - 0.02, 0.07)
# Nothing. The sun went down.: everything stops; sad trombone; the town walks home
music.add(tape_stop(0.5), NOTHING - 0.3, 0.05)
sad_trombone(NOTHING + 0.35, 0.04)
music.add(pad([midi(nm(x)) for x in ['D2', 'A2', 'D3', 'F3']], THEN - SUN + 0.2, cutoff=700, a=0.8, r=0.4), SUN, 0.06)
# Then I saw the old photo: a question, a shimmer; the flashback: the warm theme on the music box, 1953
music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'A3', 'C#4']], FL2 - THEN + 0.2, cutoff=1100, a=0.4, r=0.3), THEN, 0.06)
music.add(reverse_swell(0.8), PHOTO - 0.5, 0.04)
grandpa(FL2 + 0.05, RAN_L - 0.2, gain=0.15, start=0, inst='box', strings_on=True, bass=False, tempo=1.0)
# I ran!: drums and the detective tune, fast; a riser to the willow
sneak(RAN_L - 0.05, THERE - 0.1, gain=0.18, start=0, lead='brass', drums='full', tempo=1.2)
music.add(timp(73.4, 0.8), RAN - 0.02, 0.1)
music.add(riser(THERE - RAN, 300, 2000), RAN + 0.1, 0.025)
# there he was: a held chord; two blocks, twelve hours: a sly pluck and a clock
music.add(strings([midi(nm(x)) for x in ['F3', 'C4', 'F4', 'A4']], CAME - THERE, a=0.4, r=0.6), THERE, 0.045)
music.add(twinkle(3136), RIGHT + 0.25, 0.04)
music.add(pluck(midi(nm('C4')), 0.4, 0.4), TWOB + 0.02, 0.06)
music.add(pluck(midi(nm('A3')), 0.6, 0.3), TWELVE + 0.02, 0.06)
# the whole town came running: drums under a climbing line; Grandma got there last: it drops to a held string
sneak(CAME - 0.05, LAST - 0.1, gain=0.15, start=17, lead='pizz', drums='full', tempo=1.15)
music.add(strings([midi(nm(x)) for x in ['A4', 'E5']], RUTHIE - LAST + 0.1, a=0.8, r=0.2), LAST, 0.03)
# Sir Shelly looked up at her... eighty years of silence... and he said...: a heartbeat, and nothing
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3']], SAID - LOOKED, cutoff=900, a=1.0, r=0.6), LOOKED, 0.05)
for i in range(int((SAID + 0.5 - LOOKED - 0.3) / 0.75)):
    music.add(heartbeat(), LOOKED + 0.3 + i * 0.75, 0.07)
music.add(riser(SAID - SILENCE, 200, 1400), SILENCE, 0.015)
# ...Ruthie.: after the word, a warm chord blooms and Grandpa's theme comes in on the piano
bloom(RUTHIE_E + 0.12, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5'], 3.0, 0.07)
grandpa(NAME - 0.1, FL3 - 0.1, gain=0.15, start=0, inst='piano', strings_on=True, bass=True, tempo=0.92)
# This is the spot... 1953: the music box, the same theme
grandpa(FL3 - 0.05, REMEM - 0.15, gain=0.15, start=8, inst='box', strings_on=True, bass=False, tempo=0.95)
# You remembered.: the strings bloom
grandpa(REMEM - 0.05, NOBODY - 0.15, gain=0.17, start=16, inst='piano', strings_on=True, bass=True, tempo=0.92)
# Nobody had bet on Ruthie. Nobody... except Grandpa.: a held question, then the twinkle and the ticket
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'D4', 'E4']], GRANDPA - NOBODY, cutoff=1000, a=0.4, r=0.2), NOBODY, 0.05)
music.add(pluck(midi(nm('A3')), 0.5, 0.4), NOBODY2 + 0.02, 0.06)
music.add(stab(['F3', 'A3', 'C4', 'F4', 'A4'], 0.6, 2600), GRANDPA - 0.02, 0.06)
music.add(twinkle(3136), GRANDPA + 0.3, 0.05)
# If I only had one word...: the warm theme in full
grandpa(IF1 - 0.1, WON - 0.15, gain=0.18, start=24, inst='piano', strings_on=True, bass=True, tempo=0.95)
# Grandpa won twelve hundred dollars!: a drum hit, the fanfare, Part 15's theme with the band
music.add(timp(87.3, 1.0), DOLLARS - 0.02, 0.1)
fanfare(DOLLARS - 0.05, 0.06)
theme(DOLLARS + 0.6, R_L - 0.15, gain=0.11, start=24, lead='whistle', drums=True)
# And that R?: a question; Grandma painted it when she was seven: the music box, 1953; the bell for the loop
music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'A3', 'C#4']], FL4 - R_L + 0.2, cutoff=1100, a=0.3, r=0.3), R_L, 0.05)
music.add(twinkle(2794), R + 0.25, 0.04)
grandpa(FL4 - 0.05, TAIL, gain=0.15, start=0, inst='box', strings_on=True, bass=False, tempo=1.0)
music.add(town_bell(), TAIL - 0.1, 0.1)
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3', 'C4']], D - TAIL, cutoff=1400, a=0.3, r=1.4), TAIL, 0.05)

# ================= sfx =================
# ambience: a sunny town, birds; the porch, a rocking chair and knitting needles
amb.add(birds(D, seed=4), 0, 0.026, 0.3)
amb.add(lp(noise(D), 600) * 0.02, 0, 1.0)
for i in range(3): sfx.add(creak(0.5, 3 + i), GMA + 0.4 + i * 1.6, 0.02, -0.15)
sfx.add(_knit, GMA + 0.2, 0.04, 0.1)
# the library: the noisy kids; Shhh: they freeze (a little zip)
amb.add(_lib[:secs(SHH - LIB_L - 0.05)], LIB_L, 0.05)
sfx.add(glide(1400, 2600, 0.18) * 0.5, SHH_E + 0.05, 0.02)
# Sergeant Sniffles: the bakery bell, a police blip, sniffing; Guilty: a gasp from the bakery
sfx.add(ding(2349), SNF + 0.1, 0.03, 0.3)
sfx.add(siren_blip(), w('l04', 1) - 0.05, 0.03, -0.2)
sfx.add(_sniff, w('l04', 4), 0.06)
sfx.add(_gasp[:secs(0.9)], GUILTY_E + 0.1, 0.035)
# Pickles: a woof; the fair flashback whoosh; Delicious: a slurp of cake and a little burp
sfx.add(_bark, PK + 0.3, 0.04, 0.15)
sfx.add(_flash, PKFL - 0.3, 0.05)
sfx.add(burp(0.45, 3), DELIC_E + 0.05, 0.03)
# But Sir Shelly: crickets on the porch; the yawn
amb.add(crickets(FOUND7 - BUT + 0.5, seed=2), BUT, 0.03)
sfx.add(_yawn, NOTONE + 0.05, 0.06)
sfx.add(_murmur[:secs(1.4)], WORD0 + 0.2, 0.03)   # the street groans
# never one night apart: a night porch, crickets, the creak
amb.add(crickets(BDAY - NIGHT + 0.2, seed=5), NIGHT - 0.6, 0.025)
# the bets: the crowd in the square; ka-ching for every bet; money slapped down; a coin in the jar
amb.add(_murmur, BDAY - 0.1, 0.045)
for t in (LET, SLOW, NAP): sfx.add(ka_ching(), t + 0.25, 0.025, 0.2)
sfx.add(page(3, 0.3), DOLL50 + 0.05, 0.06)
sfx.add(thump(2), DOLL50 + 0.1, 0.04)
sfx.add(clink(1), DOLL1 + 0.1, 0.06, 0.15)
sfx.add(clink(2), DOLL1 + 0.22, 0.04, 0.15)
# the morning: the porch door; gone: a crash zoom whoosh
sfx.add(creak(0.6, 7), MORN + 0.1, 0.03)
sfx.add(whoosh(0.5), GONE - 0.15, 0.05)
# all day by the door: a clock ticking
tt = DOOR_L + 0.2
while tt < SEARCH - 0.3:
    sfx.add(tickc(2100 if int((tt - DOOR_L) / 0.6) % 2 else 1800), tt, 0.025, 0.2); tt += 0.6
# the search: people calling, the drone, sniffing, the helmet, the pineapple, Mr. Ortiz rustling
amb.add(_search, SEARCH, 0.05)
amb.add(_search, SEARCH + 3.4, 0.035)
sfx.add(_drone, DRONE_L - 0.1, 0.05, 0.15)
sfx.add(thump(5), ROCK + 0.05, 0.03)
sfx.add(_sniff[:secs(1.2)], SNF2 + 0.05, 0.06, -0.15)
sfx.add(_helmet, HELMET + 0.05, 0.07)
sfx.add(pop(), PINE + 0.1, 0.05, 0.2)
sfx.add(_bark[:secs(0.6)], PINE + 0.45, 0.035, -0.1)
sfx.add(_poof, ORTIZ_L + 0.1, 0.05)
for i, t in enumerate((SH1, SH2, SH3)): sfx.add(rustle(0.4, 10 + i), t + 0.05, 0.035, (-0.2, 0, 0.2)[i])
# Nothing. The sun went down.: crickets at sunset, slow steps home
amb.add(crickets(THEN - NOTHING + 1.0, seed=7), NOTHING + 0.3, 0.03)
for i in range(6): sfx.add(step_sound(60 + i, True), SUN + 0.2 + i * 0.5, 0.02, (-0.2, 0.2)[i % 2])
# the photo, the flashback: a whoosh; ducks at the pond
sfx.add(_flash, FL2 - 0.25, 0.05)
amb.add(_pond, FL2 + 0.2, 0.05)
for i, t in enumerate((DUCK + 0.25, DUCK + 0.45)): sfx.add(quack(i + 3, 600), t, 0.03, 0.2)
# I ran!: running footsteps, quick; through the willow curtain
for i in range(int((THERE - RAN_L) / 0.17)): sfx.add(step_sound(80 + i, False), RAN_L + 0.2 + i * 0.17, 0.03, (-0.25, 0.25)[i % 2])
sfx.add(_leaves, THERE - 0.1, 0.07)
amb.add(_pond, THERE + 0.3, 0.04)
amb.add(_pond, THERE + 5.0, 0.035)
# two blocks, twelve hours: a slow-motion clock tick
sfx.add(tickc(1600), TWELVE + 0.4, 0.03); sfx.add(tickc(1400), TWELVE + 0.9, 0.03)
# the whole town came running: lots of feet, the willow branches swishing
amb.add(_run, CAME - 0.1, 0.06)
sfx.add(_leaves, RUNNING + 0.3, 0.04, 0.2)
sfx.add(_leaves, LAST + 0.1, 0.035, -0.2)
amb.add(_pond, LAST + 2.0, 0.035)
# ...Ruthie.: the town gasps, softly; then aww
sfx.add(_gasp, RUTHIE_E + 0.3, 0.04)
sfx.add(_aww, le('gm0') + 0.05, 0.04)
amb.add(_pond, NAME + 2.5, 0.03)
amb.add(_pond, REMEM + 0.5, 0.03)
# Except Grandpa.: the ticket flips
sfx.add(page(8, 0.25), GRANDPA + 0.1, 0.05)
# the same one: aww
sfx.add(_aww, SAME + 0.4, 0.035)
# twelve hundred dollars: the town cheers, money fanned; he spent it all on lettuce: munching
sfx.add(_cheer, DOLLARS + 0.05, 0.08)
amb.add(clap_burst(2.0, 3), DOLLARS + 0.3, 0.03)
sfx.add(_cash, SPENT - 0.3, 0.05)
sfx.add(_munch, LETT2 + 0.05, 0.07)
# the R: a twinkle; 1953: a whoosh, a brush on the shell
sfx.add(_flash, FL4 - 0.25, 0.045)
for i in range(3): sfx.add(rustle(0.18, 20 + i) * 0.6, FL4 + 0.5 + i * 0.35, 0.03)
amb.add(_pond, FL4 + 0.2, 0.03)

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
bed = mus * 1.6 + am * 1.3
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.7 + to_st(vo, 0) * 0.92
import protect as _pr   # keep every word on top of the bed
_vo = to_st(vo, 0) * 0.92
out = _vo + _pr.protect(out - _vo, _vo, SR)
if os.environ.get('STEMS'):
    sf.write(f'{B}/stem_bed.wav', (out - _vo).astype(np.float32), SR)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
