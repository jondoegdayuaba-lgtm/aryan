"""Score + sound design for "In This Town: The Slowest Kid in Town" (Part 46; an underdog race with a big heart).

Usage: venv/bin/python audio/mix_slow46.py render/ep/slow46/build
Writes <build>/mix.wav (48 kHz stereo).
It opens and closes on the town-hall bell. The rule and the town ride Part 15's bouncy theme; every good deed is a whoosh
with a shimmer and a stab. "The slowest kid" gets a sad trombone; on the curb it falls to single notes. The Town Dash gets
the band and a fanfare; Brad a sly brass stab and a ka-ching for his gold sneakers. "On your marks" is a drum roll, "Go!" a
hit, a crowd roar and the chase tune with brass and full drums; it deflates on "Last". The balloon, the apples (a note for
every apple) and the donut (a rumble, a thump) each end in a bigger whoosh, and the chase comes back faster. The shoelace:
the music drops to a held string and a heartbeat; the fall, a thump and a gasp. "I could finally win" rises... and on
"But I stopped" everything stops. Part 19's warm theme carries the kindness; the biggest whoosh, a fanfare, a crowd
roar for the tie. The bell at night, a comic six hours, a sad trombone for Mr. Ortiz, and the bell again for the loop.
"""
import ast, json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/slow46/build'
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
# reused as they are (same prompts, so they come from the cache)
_murmur = fade(EL('a big crowd murmuring excitedly in an outdoor town square, no music', 4.0, 'murmur43'), 0.3, 0.8)
_gasp = fade(EL('a big crowd of people gasping in shock at the same moment, no music', 1.4, 'gasp43'), 0.005, 0.3)
_cheer = fade(EL('a big crowd cheering and clapping loudly outdoors, no music', 3.5, 'cheer43'), 0.02, 0.8)
_aww = fade(EL('a crowd of people saying aww softly and warmly together, no music', 1.6, 'aww43'), 0.05, 0.4)
_flash = fade(EL('a soft dreamy magical whoosh with a shimmer, like going back in time to a memory, no music', 1.4, 'flash44'), 0.05, 0.4)
_run = fade(EL('a big crowd of people running fast across grass, lots of footsteps, no music', 3.0, 'run44'), 0.1, 0.6)
_pond = fade(EL('a calm duck pond in the evening, gentle water lapping, ducks quacking softly far away, no music', 5.0, 'pond44'), 0.4, 0.8)
_bark = fade(EL('a big friendly dog barking twice, proud and happy, no music', 1.0, 'bark44'), 0.005, 0.2)
_paper = fade(EL('a newspaper being pulled down and crinkled, short, no music', 0.7, 'paper43'), 0.005, 0.2)
_zip = fade(EL('a backpack zipper being pulled open quickly, no music', 0.7, 'zip40'), 0.005, 0.2)
_yowl = fade(EL('a surprised cartoon cat yowl, short and high, close up, no music', 0.9, 'yowl12'), 0.005, 0.2)
_kidsl = fade(EL('a few children laughing happily together, short, no music', 1.6, 'kidslaugh42'), 0.02, 0.3)
_kidsg = fade(EL('a few children gasp in surprise together, short, no music', 0.9, 'kidsgasp42'), 0.005, 0.2)

def _n(s): return ''.join(ch for ch in s.lower() if ch.isalnum() or ch == "'")
def wt(i, word, n=0):
    for x in L[i]['words']:
        if _n(x['w']) == word:
            if n == 0: return x['s']
            n -= 1
    raise KeyError(f'{word} in {i}')

def roll(t0, t1, g0=0.02, g1=0.06, rate=0.055):
    """A snare drum roll that swells."""
    t = t0
    while t < t1:
        sfx.add(snare(0.09), t, g0 + (g1 - g0) * clamp((t - t0) / max(0.01, t1 - t0)), 0.1 * np.sin(t * 9))
        t += rate

def bloom(t0, names, d, gain):
    fr = [midi(nm(x)) for x in names]
    music.add(strings(fr, d, a=0.5, r=1.2), t0, gain)
    music.add(pad(fr[:3], d, cutoff=1500, a=0.6, r=1.2), t0, gain * 0.6)
    for i, f in enumerate(fr[1:]):
        music.add(music_box(f * 2, 1.6), t0 + 0.05 + i * 0.16, gain * 0.35, (-0.3, 0.3)[i % 2])

def falling(t0, names, gap=0.33, gain=0.07):
    for i, n in enumerate(names): music.add(pluck(midi(nm(n)), 0.5, 0.3), t0 + i * gap, gain)

def zoom(t, big=1.0):
    """A good deed: the whoosh, a shimmer and a stab."""
    sfx.add(whoosh(0.5 + 0.3 * big), t - 0.05, 0.07 * (0.8 + 0.4 * big))
    sfx.add(whoosh(0.35), t + 0.25, 0.04 * big, 0.3)
    music.add(shimmer(1.0 + 0.6 * big, 1760 + 440 * big), t, 0.035 * big)
    music.add(stab(['C4', 'E4', 'G4', 'C5'] if big < 1.2 else ['D4', 'F#4', 'A4', 'D5'], 0.2), t + 0.02, 0.05 + 0.015 * big)

def honk(t, g=0.04):
    for k, f in enumerate((330, 415)):
        sfx.add(glide(f, f, 0.22, 'saw') * 0.4, t + k * 0.26, g)

# ---- the picture's timeline (matches ep/slow46/shots.js) ----
FASTER, FOREVER = wt('l01', 'faster'), wt('l01', 'forever')
GMA, EIGHTY, JOGS = ls('l02'), wt('l02', 'eighty'), wt('l02', 'jogs')
MORNING = ls('gm0')
MAIL, BEFORE = ls('l03'), wt('l03', 'before')
LEE = ls('le0')
ME, SLOWEST = ls('l04'), wt('l04', 'slowest')
EVERYT, FIRST1 = ls('l05'), wt('l05', 'and')
NEVER, NEVER2 = ls('l06'), wt('l06', 'and')
ONCE, DASH, WINNER, BELLW = ls('l07'), wt('l07', 'dash'), wt('l07', 'and'), wt('l07', 'bell')
BRAD, FIVE, HE, EXPENSIVE = ls('l08'), wt('l08', 'five'), wt('l08', "he's"), wt('l08', 'expensive')
GOLD, SLOWPOKE = ls('b0'), wt('b0', 'slowpoke')
MARKS, GETSET, GO = ls('o0'), wt('o0', 'get'), wt('o0', 'go')
ROCKETS, ANDME, LAST = ls('l09'), wt('l09', 'and'), wt('l09', 'last')
NOTICED, BUSY = ls('l10'), wt('l10', 'everybody')
BALLOON, FLEW, JUMPED, CAUGHT = ls('l11'), wt('l11', 'flew'), wt('l11', 'jumped'), wt('l11', 'caught')
THANKS = ls('k0')
W1 = wt('l12', 'whoosh')
APPLES, DROPPED, PICKED, W2 = ls('l13'), wt('l13', 'dropped'), wt('l13', 'i'), wt('l13', 'whoosh')
DONUT = ls('l14'); TD = DONUT + 0.55; LAND = TD + 0.9
MYDONUT = ls('bk0')
STOPPED1, W3 = ls('l15'), wt('l15', 'whoosh')
PASS1, PASS2, PASS3 = wt('l16', 'passed'), wt('l16', 'passed', 1), wt('l16', 'passed', 2)
MYBOY = ls('gm1')
ONLY, FINISHL = ls('l17'), wt('l17', 'and')
LACE = ls('l18'); TRIP = wt('l18', 'shoelace') + 0.25; FALL = TRIP + 0.7
FLAT, INFRONT, EVERYR = ls('l19'), wt('l19', 'in'), wt('l19', 'every')
NOBODY = ls('l20')
RIGHT, COULD, FORLIFE = ls('l21'), wt('l21', 'i'), wt('l21', 'for')
BUT = ls('l22'); STOPPED = wt('l22', 'stopped')
WHY = ls('b1')
BECAUSE = ls('l23')
TIED, DOUBLE, BIGGEST, SOBIG = ls('l24'), wt('l24', 'double'), wt('l24', 'biggest'), wt('l24', 'so')
TIE = ls('o1')
BACK, HELPED = ls('l25'), wt('l25', 'helped')
WHOA = ls('b2')
NIGHT = ls('l26')
NEXTYR, SIX, EVERYB = ls('l27'), wt('l27', 'six'), wt('l27', 'everybody')
ANYONE = ls('o2')
BEST, RACE, BECAUSE2 = ls('l28'), wt('l28', 'race'), wt('l28', 'because')
TAIL = le('l28') + 0.25
TAPE = SOBIG + 0.55   # we break the tape

# ================= music =================
# 1. In this town...: the bell; Part 15's bouncy theme under the rule, Grandma and the mailman
music.add(town_bell(), 0.0, 0.11)
theme(0.85, ME - 0.1, gain=0.09, start=0, lead='bells', drums=False)
music.add(twinkle(2794), FOREVER + 0.2, 0.04)
music.add(stab(['G4', 'B4', 'D5'], 0.14), EIGHTY + 0.15, 0.04)
music.add(record_scratch(0.3), LEE + 0.05, 0.03)
# And me? the slowest kid: the bounce stops; a sad trombone; Sir Shelly plods past
sad_trombone(SLOWEST + 0.35, 0.04)
for i, n in enumerate(['C3', 'D3', 'C3', 'D3', 'C3']): music.add(pluck(midi(nm(n)), 0.35, 0.4), SLOWEST + 0.9 + i * 0.4, 0.04)
# I run over as fast as I can: a sneaky little pizz; somebody faster gets there first: a whoosh, a ding
sneak(EVERYT + 0.05, FIRST1 - 0.05, gain=0.08, start=0, lead='pizz', drums=None, bass=False, glk=False)
# So I never get to help anyone: single falling notes on the music box, a low pad
music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'A3', 'C4']], ONCE - NEVER + 0.3, cutoff=800, a=0.5, r=0.6), NEVER, 0.05)
for t, n in ((NEVER + 0.3, 'E5'), (NEVER + 1.2, 'C5'), (NEVER2 + 0.2, 'A4'), (NEVER2 + 1.1, 'E4')):
    music.add(music_box(midi(nm(n)), 1.6), t, 0.05)
# The Town Dash: the theme with the band, a fanfare; the winner rings the bell: a far bell
theme(ONCE - 0.05, BRAD - 0.1, gain=0.1, start=8, lead='whistle', drums=True)
fanfare(DASH + 0.05, 0.05)
music.add(bell(midi(nm('G5')), 2.0), BELLW + 0.1, 0.03)
# Brad: a sly brass line; five in a row: five stabs; expensive shoes: ka-ching
sneak(BRAD - 0.05, MARKS - 0.1, gain=0.1, start=9, lead='brass', drums='light', bass=True, glk=False)
for k in range(5): music.add(stab(['C4', 'E4', 'G4'], 0.08), FIVE + 0.1 + k * 0.12, 0.025 + k * 0.006)
music.add(ka_ching(), EXPENSIVE + 0.35, 0.035)
music.add(twinkle(3136), EXPENSIVE + 0.6, 0.035)
# On your marks! Get set!: a drum roll that swells; a heartbeat
roll(MARKS + 0.2, GO - 0.02, 0.015, 0.075)
music.add(heartbeat(), MARKS + 0.3, 0.06); music.add(heartbeat(), GETSET + 0.1, 0.07)
# Go!: a big hit and the chase tune with the brass and full drums
music.add(timp(73.4, 0.8), GO - 0.01, 0.13)
music.add(stab(['D3', 'A3', 'D4', 'F#4', 'A4'], 0.3, 3000), GO - 0.01, 0.08)
sneak(GO + 0.1, ANDME - 0.05, gain=0.2, start=17, lead='brass', drums='full', tempo=1.22)
# And me? Last. Like always.: it deflates
sad_trombone(LAST + 0.05, 0.04)
# But then I noticed something.: a held question; nobody helping anybody: a low tense pad
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3']], BALLOON - NOTICED + 0.2, cutoff=900, a=0.5, r=0.4), NOTICED, 0.05)
music.add(shimmer(1.2, 1320), NOTICED + 0.55, 0.025)
# the balloon flies away: a rising glide; So I jumped: a riser and a boing; caught it: a stab
music.add(glide(523, 1047, 1.0, 'sine') * 0.5, FLEW + 0.05, 0.035)
music.add(riser(CAUGHT - JUMPED + 0.1, 300, 1800), JUMPED - 0.1, 0.02)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.18), CAUGHT + 0.03, 0.05)
music.add(twinkle(2794), THANKS + 0.2, 0.045)
# whoosh! the theme comes back with drums, under the apples
zoom(W1, 1.0)
theme(W1 + 0.4, DONUT - 0.1, gain=0.1, start=0, lead='whistle', drums=True)
for k in range(12):   # a note for every apple
    music.add(music_box(midi(nm(['C5', 'D5', 'E5', 'G5', 'A5', 'C6'][k % 6])) * (2 if k >= 6 else 1), 0.5), PICKED + 0.08 + k * 0.13, 0.03)
zoom(W2, 1.15)
# the giant donut: a timpani, the theme stops; My donut!: dun dun; I stopped it: a strain
music.add(timp(55.0, 1.2), TD + 0.05, 0.1)
music.add(pad([midi(nm(x)) for x in ['D2', 'A2', 'D3', 'F3']], W3 - TD, cutoff=900, a=0.3, r=0.2), TD, 0.05)
dun_dun(MYDONUT + 0.6, 0.05)
roll(STOPPED1 + 0.3, W3 - 0.05, 0.015, 0.05)
# Whoosh! Way faster!: the biggest yet, and the chase tune comes back faster
zoom(W3, 1.4)
music.add(timp(87.3, 0.9), W3, 0.1)
sneak(W3 + 0.35, LACE - 0.05, gain=0.21, start=17, lead='brass', drums='full', tempo=1.32)
for t in (PASS1, PASS2, PASS3): music.add(stab(['E4', 'G#4', 'B4', 'E5'], 0.12), t + 0.22, 0.035)
music.add(stab(['A2', 'E3', 'A3', 'C4'], 0.3, 3000), ONLY + 0.05, 0.06)
# And then, Brad's shoelace.: the music drops to a held high string and a heartbeat
music.add(strings([midi(nm(x)) for x in ['E5', 'B5']], FLAT - LACE + 0.6, a=0.15, r=0.3), LACE - 0.05, 0.03)
music.add(reverse_swell(0.6), LACE - 0.55, 0.03)
music.add(heartbeat(), LACE + 0.3, 0.08); music.add(heartbeat(), LACE + 1.0, 0.08)
# He went flat on his face: a hit; every single runner ran right past him: a cold pad
music.add(timp(49.0, 1.2), FALL - 0.02, 0.12)
music.add(pad([midi(nm(x)) for x in ['C2', 'G2', 'C3', 'D#3']], RIGHT - EVERYR + 0.3, cutoff=800, a=0.5, r=0.5), EVERYR, 0.05)
# Nobody had ever stopped for Brad. Not once.: single music-box notes, sad
for t, n in ((NOBODY + 0.3, 'G4'), (NOBODY + 1.1, 'D#4'), (NOBODY + 1.9, 'C4')): music.add(music_box(midi(nm(n)), 1.8), t, 0.05)
# The finish line was right there. I could finally win.: a heartbeat speeding up, a riser...
for i, t in enumerate(np.arange(RIGHT + 0.2, BUT - 0.05, 0.62 - 0.0)): music.add(heartbeat(), t, 0.06 + 0.004 * i)
music.add(riser(BUT - COULD + 0.05, 200, 2400), COULD - 0.05, 0.03)
music.add(strings([midi(nm(x)) for x in ['A4', 'E5', 'A5']], BUT - COULD, a=0.8, r=0.05), COULD, 0.03)
# But I stopped.: everything stops. (silence)
# Why'd you stop?: one music-box note each
music.add(music_box(midi(nm('E5')), 1.8), WHY + 0.15, 0.05)
# Because you needed help.: the warm chord blooms; Part 19's warm theme on the music box
bloom(BECAUSE + 0.15, ['C3', 'E3', 'G3', 'C4', 'E4'], 2.2, 0.05)
grandpa(TIED - 0.05, BIGGEST - 0.3, gain=0.15, start=0, inst='box', strings_on=True, bass=False)
music.add(twinkle(3136), DOUBLE + 0.45, 0.05)
# And I got the biggest whoosh of my whole life.: a riser, the biggest whoosh, a fanfare
music.add(riser(BIGGEST - wt('l24', 'and') + 0.1, 250, 2600), wt('l24', 'and') - 0.05, 0.03)
zoom(BIGGEST + 0.05, 1.8)
music.add(timp(73.4, 1.2), BIGGEST + 0.05, 0.13)
fanfare(SOBIG - 0.05, 0.07)
theme(SOBIG + 0.7, BACK - 0.1, gain=0.11, start=0, lead='whistle', drums=True)
music.add(stab(['G3', 'B3', 'D4', 'G4'], 0.35, 3000), TIE + 0.02, 0.07)
# Brad helped somebody back: the warm theme on the piano; his own whoosh
grandpa(BACK - 0.05, NIGHT - 0.1, gain=0.16, start=8, inst='piano', strings_on=True, bass=True, tempo=0.95)
zoom(HELPED + 0.6, 0.7)
music.add(twinkle(2794), WHOA + 0.9, 0.05)
# That night, we rang the town bell together.: the bell, a warm pad, crickets
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3', 'C4']], NEXTYR - NIGHT, cutoff=1200, a=0.6, r=0.4), NIGHT, 0.05)
music.add(town_bell(), NIGHT + 0.6, 0.12)
# next year's race took six hours: the bouncy theme, light; a ka-ching on SIX
theme(NEXTYR - 0.05, ANYONE - 0.1, gain=0.09, start=8, lead='bells', drums=False)
music.add(ka_ching(), SIX + 0.3, 0.03)
# Is anyone going to finish?: a sad trombone
sad_trombone(le('o2') + 0.05, 0.045)
# Best race ever.: a warm bloom; the bell again for the loop
bloom(BEST + 0.1, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5'], 2.6, 0.06)
music.add(twinkle(3136), RACE + 0.35, 0.05)
music.add(town_bell(), TAIL - 0.1, 0.1)
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3', 'C4']], D - TAIL, cutoff=1400, a=0.3, r=1.4), TAIL, 0.05)

# ================= sfx =================
# ambience: a sunny morning town, birds; a crowd at the race from the Town Dash to the tie; crickets at night
amb.add(birds(NIGHT, seed=46), 0, 0.022, 0.3)
amb.add(birds(D - NEXTYR, seed=47), NEXTYR, 0.02, -0.3)
amb.add(crickets(ANYONE - NIGHT + 0.5), NIGHT - 0.1, 0.03)
for t in np.arange(ONCE + 0.5, GO - 0.2, 3.6): amb.add(_murmur, t, 0.035)
# the rule: a kid helps, then whoosh
sfx.add(cloth(0.4, 2), FASTER - 1.3, 0.04)
zoom(FASTER + 0.05, 0.8)
# Grandma: running steps; she passes the bus: the engine, Morning, driver!: a honk
for i in range(10): sfx.add(step_sound(i, False), GMA + 0.1 + i * 0.3, 0.018, -0.1)
amb.add(lp(noise(MAIL - JOGS + 0.5), 180) * 0.08, JOGS - 0.2, 1.0)
honk(MORNING + 0.75, 0.035)
# the mailman: a streak; the letter
sfx.add(whoosh(0.7), MAIL + 0.1, 0.06)
sfx.add(_paper[:secs(0.5)], BEFORE + 0.3, 0.04)
# me: slow steps; the baker's bag; Grandma's whoosh beats me to it
for i in range(8): sfx.add(step_sound(10 + i, False), EVERYT + 0.2 + i * 0.5, 0.02)
sfx.add(whoosh(0.5), FIRST1 + 0.05, 0.07)
sfx.add(ding(2349), FIRST1 + 0.45, 0.025)
# the start line: Mr. Ortiz's megaphone (a click), the crowd cheers on Go!, the pack thunders off
sfx.add(_cheer[:secs(1.8)], DASH + 0.2, 0.03)
sfx.add(cloth(0.3, 5), MARKS - 0.1, 0.03)
sfx.add(_cheer, GO + 0.05, 0.06)
amb.add(_run, GO + 0.05, 0.08)
sfx.add(whoosh(0.8), GO + 0.1, 0.06)
amb.add(_run, BUSY - 0.3, 0.05)
# the balloon: the kid's gasp; the jump: a whoosh, a boing; Thank you!
sfx.add(_kidsg, FLEW - 0.1, 0.04)
sfx.add(whoosh(0.6), JUMPED + 0.05, 0.05)
sfx.add(boing(330, 0.4), CAUGHT + 0.05, 0.04)
# the apples: the bag thumps down, apples bounce; then a blur of grabs
sfx.add(thump(3), DROPPED + 0.15, 0.06)
for k in range(10): sfx.add(plop(k + 1), DROPPED + 0.3 + k * 0.09, 0.02, (k % 3 - 1) * 0.3)
for k in range(12): sfx.add(cloth(0.25, k), PICKED + 0.08 + k * 0.13, 0.025, (k % 2 - 0.5) * 0.4)
# the donut: a creak, it falls, it lands (a big thump and a rumble), it rolls; I stop it: a thud
sfx.add(creak(0.8), TD - 0.4, 0.05)
sfx.add(whoosh(0.8), TD + 0.3, 0.05)
sfx.add(thump(8), LAND, 0.12)
amb.add(lp(noise(STOPPED1 - LAND + 0.5), 120) * 0.25, LAND, 1.0)
sfx.add(_gasp[:secs(1.0)], LAND + 0.1, 0.03)
sfx.add(thump(2), STOPPED1 + 0.08, 0.1)
sfx.add(creak(0.9, 6), STOPPED1 + 0.2, 0.04)
# I passed the bus (a honk), the mailman, Grandma: a whoosh each; That's my boy!: a cheer
for t in (PASS1, PASS2, PASS3): sfx.add(whoosh(0.45), t + 0.15, 0.07)
honk(PASS1 + 0.45, 0.03)
sfx.add(_cheer[:secs(2.0)], MYBOY + 0.1, 0.035)
amb.add(_cheer, FINISHL - 0.2, 0.04)
for i in range(14): sfx.add(step_sound(20 + i, False), ONLY + i * 0.2, 0.02)
# the shoelace: slow steps; the trip: a scuff, a whoosh, a THUMP; the town gasps; the pack runs past him
sfx.add(step_sound(40, False), TRIP - 0.1, 0.05)
sfx.add(whoosh(0.5), TRIP + 0.1, 0.05)
sfx.add(thump(5), FALL, 0.13)
sfx.add(_gasp, INFRONT - 0.05, 0.07)
amb.add(_run[:secs(2.4)], EVERYR, 0.06)
# the finish line right there: the crowd, far
amb.add(_cheer, RIGHT + 0.2, 0.025)
amb.add(_cheer, RIGHT + 2.4, 0.03)
# But I stopped.: a skid, then silence
sfx.add(sweep_noise(0.35, 3000, 900), BUT + 0.05, 0.05)
# I tied his shoe: the lace pulled tight twice
sfx.add(cloth(0.25, 7), DOUBLE - 0.5, 0.05); sfx.add(cloth(0.25, 8), DOUBLE + 0.15, 0.06)
# So big, I took Brad with me!: the wind, the tape snaps, the crowd roars, claps
sfx.add(wind(1.4, 1200), SOBIG - 0.1, 0.06)
sfx.add(pop(), TAPE, 0.05)
sfx.add(_cheer, TAPE + 0.05, 0.08)
amb.add(clap_burst(2.4, 3), TIE + 0.3, 0.03)
sfx.add(_cheer, TIE + 0.6, 0.05)
# Brad pulls the runner up; aww
sfx.add(cloth(0.3, 9), HELPED + 0.1, 0.04)
sfx.add(_aww, WHOA + 0.2, 0.04)
# next year: the crowd chatting, a clock ticking
amb.add(_murmur, NEXTYR + 0.3, 0.025)
for k in range(8): sfx.add(tick(), SIX + 0.6 + k * 0.5, 0.02)
sfx.add(_aww, EVERYB + 0.9, 0.035)
# Best race ever.: the high five
sfx.add(clap_burst(0.3, 9), RACE + 0.25, 0.05)
sfx.add(_kidsl[:secs(1.2)], RACE + 0.45, 0.035)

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
