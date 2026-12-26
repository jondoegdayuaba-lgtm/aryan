"""Score + sound design for "In This Town, Part 47: The Snow Ghost" (a cosy, funny winter-night heist with a warm twist).

Usage: venv/bin/python audio/mix_ghost47.py render/ep/ghost47/build
Writes <build>/mix.wav (48 kHz stereo).
The hook creeps on a quiet pizzicato over crunching snow and sled runners; the town bell rings under "In this town" and
again at the loop. The rule rides Part 19's sneaky pizzicato theme: a sly stab for "steal snowmen", a twinkle for the
Golden Carrot, a chain rattling round a lamppost and a padlock snap, the vault door's deep clunk after the mayor's shout
(which lands in the clear), one sharp woof from Sergeant Sniffles. The Snow Ghost gets a playful glockenspiel sparkle
(cosy, not spooky); the sunrise pile a crowd gasp and murmur. Picked last: a sad trombone; picked first: a rising
glock. Midnight: the sneaky theme tiptoes, Pickles snores, the squeaky duck stops everything dead; a heartbeat; "way too
easy" a raised-eyebrow note. "We ran": the theme at full speed with sled runners. Forty-six snowmen: a counter and a
fanfare, the kids cheer... "You can go home now" a tape stop. The walk home: a soft sad pad and single music-box notes
over footsteps in snow. The reveal: two pizz notes on the black hat and the sled, a riser into the notepad, a warm hit
on "Snow Ghost"; Part 19's warm theme (Grandma's) carries the flashback and "Two, if you want". Four a.m.: the sneaky
theme again, happy now; the montage counts to 46 and stops on "Not one sound". Sunrise: birds, the town gasps and
murmurs, the warm theme with strings; the mayor's "Ghosts?" in the clear; an innocent whistle at the sky; Humphrey's
tiny hat a twinkle; a warm bloom and the bell for the loop.
"""
import ast, json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/ghost47/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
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

# Part 15's gags, in their own namespace
_ow = ast.parse(open(os.path.join(HERE, 'mix_oneword.py')).read())
_want = {'brass', 'stab', 'record_scratch', 'dun_dun', 'sad_trombone', 'fanfare', 'twinkle', 'whistle'}
_nodes = [n for n in _ow.body if (isinstance(n, ast.FunctionDef) and n.name in _want)]
_ns = dict(globals())
exec(compile(ast.Module(body=_nodes, type_ignores=[]), 'mix_oneword', 'exec'), _ns)
sad_trombone, fanfare, dun_dun, whistle_ = _ns['sad_trombone'], _ns['fanfare'], _ns['dun_dun'], _ns['whistle']

from elsfx import el_sfx
EL = lambda text, d, tag: el_sfx(text, d, tag=tag)
# reused as they are (same prompts, so they come from the cache)
_murmur = fade(EL('a big crowd murmuring excitedly in an outdoor town square, no music', 4.0, 'murmur43'), 0.3, 0.8)
_gasp = fade(EL('a big crowd of people gasping in shock at the same moment, no music', 1.4, 'gasp43'), 0.005, 0.3)
_flash = fade(EL('a soft dreamy magical whoosh with a shimmer, like going back in time to a memory, no music', 1.4, 'flash44'), 0.05, 0.4)
_woof = fade(EL('one happy small dog bark, a single woof, no music', 0.6, 'woof14'), 0.003, 0.15)
_snore = fade(EL('a child snoring softly and cutely, two breaths, no music', 1.8, 'snore40'), 0.05, 0.3)
_duck = fade(EL('a rubber duck squeak, one short squeak, no music', 0.5, 'duck16'), 0.002, 0.08)
_kidcheer = fade(EL('a few children cheering and whooping happily outside in the snow, short, no music', 2.2, 'kidcheer41'), 0.02, 0.4)
_kidsg = fade(EL('a few children gasp in surprise together, short, no music', 0.9, 'kidsgasp42'), 0.005, 0.2)
_wind = fade(EL('cold winter wind blowing across a snowy garden, gentle gusts, ambience, no music', 8.0, 'wind11'), 0.8, 0.8)
_steps = fade(EL('footsteps crunching slowly in deep snow, a few steps, no music', 2.0, 'snowstep12'), 0.05, 0.3)
_snowrun = fade(EL('a child running fast through deep crunchy snow, quick footsteps, no music', 2.2, 'snowrun11'), 0.05, 0.3)
_paper = fade(EL('a newspaper being pulled down and crinkled, short, no music', 0.7, 'paper43'), 0.005, 0.2)
# new for this part
_chain = fade(EL('a heavy metal chain rattling and clanking as it is wrapped around a pole, then a padlock snapping shut with a click, no music', 1.6, 'chain47'), 0.01, 0.2)
_vault = fade(EL('a huge heavy bank vault door swinging shut with a deep metallic clunk and bolts locking, no music', 1.8, 'vault47'), 0.002, 0.4)
_sled = fade(EL('a wooden sled sliding fast over packed snow, runners hissing and crunching, no music', 2.5, 'sled47'), 0.05, 0.3)
# Pickles is a big dog: his snore a little lower and slower than a child's
_dogsnore = fade(sps.resample_poly(_snore, 5, 4), 0.05, 0.3)

def _n(s): return ''.join(ch for ch in s.lower() if ch.isalnum() or ch in "'-")
def wt(i, word, n=0):
    for x in L[i]['words']:
        if _n(x['w']) == word:
            if n == 0: return x['s']
            n -= 1
    raise KeyError(f'{word} in {i}')

def bloom(t0, names, d, gain):
    fr = [midi(nm(x)) for x in names]
    music.add(strings(fr, d, a=0.5, r=1.2), t0, gain)
    music.add(pad(fr[:3], d, cutoff=1500, a=0.6, r=1.2), t0, gain * 0.6)
    for i, f in enumerate(fr[1:]):
        music.add(music_box(f * 2, 1.6), t0 + 0.05 + i * 0.16, gain * 0.35, (-0.3, 0.3)[i % 2])

def notes(seq, gain=0.05, inst='box'):
    for t, n in seq:
        f = midi(nm(n))
        music.add(music_box(f, 1.8) if inst == 'box' else pluck(f, 0.3, 0.45) if inst == 'pizz' else glock(f, 1.0), t, gain)

def sparkle(t0, names, gap=0.09, gain=0.04):
    for i, n in enumerate(names): music.add(glock(midi(nm(n)), 0.9), t0 + i * gap, gain, (-0.25, 0.25)[i % 2])

def whistle_tune(t0, seq, gain=0.05):
    t = t0
    for n, d in seq:
        if n: music.add(whistle_(midi(nm(n)) * 2, d * 0.92), t, gain, 0.15)
        t += d

# ---- the picture's timeline (matches ep/ghost47/shots.js) ----
STEAL, GOLDEN = wt('l01', 'steal'), wt('l02', 'golden')
CHAINS = wt('l03', 'chains'); SNAP = CHAINS + 0.32
MAYOR, VAULTW = wt('l03', 'the', 0), wt('l03', 'vault')
MY0, MY0E = ls("my0"), le("my0"); SHUT = MY0E - 0.04
STATION, SARGE, DOG, VERY = ls('l04'), wt('l04', 'sergeant'), wt('l04', 'dog'), wt('l04', 'very')
BARK = le('l04') - 0.24
FORTY, GHOST = ls('l05'), wt('l05', 'the', 1)
NOBODY, EVERY, APPEARS, NOTE, BETTER = ls('l06'), wt('l06', 'every'), wt('l06', 'appears'), wt('l06', 'note'), wt('l06', 'better')
ONE, NOTONCE, MYGMA = ls('l07'), wt('l07', 'not'), wt('l07', 'my')
NIGHT0 = ls('gm0')
ME, LAST, USUALLY = ls('l08'), wt('l08', 'last'), wt('l08', 'usually')
THISYR, BPICK, FIRSTT = ls('l09'), wt('l09', 'picked'), wt('l09', 'for')
BRAD0, SHRIMP = ls('b0'), wt('b0', 'shrimp')
WRONG, BUT10 = ls('l10'), wt('l10', 'but')
MIDNIGHT, CREPT, PICKLES, SQUEAK = ls('l11'), wt('l11', 'we'), wt('l11', 'pickles'), wt('l11', 'squeaky') - 0.05
BREATHED, ALARM, NOLIGHTS, EASY, WAYTOO = ls('l12'), wt('l12', 'but'), wt('l12', 'no', 1), wt('l12', 'it'), wt('l12', 'way')
PUT, RAN = ls('l13'), wt('l13', 'and')
YARD, F46, MOST, FINALLY = ls('l14'), wt('l14', 'forty-six'), wt('l14', 'the'), wt('l14', 'we', 1)
THANKS, GOHOME = ls('b1'), wt('b1', 'you')
JUST, WALKED, STOLEN = ls('l15'), ls('l16'), wt('l16', "i'd")
PORCH, HAT, SLEDW = ls('l17'), wt('l17', 'in'), wt('l17', 'with')
ROUGH = ls('gm1')
NOTEPAD, BETTER2 = ls('l18'), wt('l18', 'better')
MYGM, IS, SG = ls('l19'), wt('l19', 'is'), wt('l19', 'snow')
AGO, TOO, SO = ls('gm2'), wt('gm2', 'smallest'), wt('gm2', 'so')
TEAM1 = ls('l20')
TWO = ls('gm3')
FOURAM, TWOW = ls('l21'), wt('l21', 'two')
ASLEEP, TWENTY, N46, NOTONE = ls('l22'), wt('l22', 'twenty'), wt('l22', 'forty-six'), wt('l22', 'not')
M0 = TWENTY - 0.05; ML = (NOTONE - 0.12 - M0) / 3
SUNRISE, FOUND, BETTER3, GHOSTS = ls('l23'), wt('l23', 'found'), wt('l23', 'better'), wt('l23', 'ghosts')
MY1, MY1E = ls('my1'), le('my1')
LOOKED, SKY = ls('l24'), wt('l24', 'i')
BACK, TINY, JUSTLIKE = ls('l25'), wt('l25', 'tiny'), wt('l25', 'just')
SOIF, GOOD, BECAUSE = ls('l26'), wt('l26', 'good'), wt('l26', 'because')
INTOWN = wt('l26', 'in', 1)
TAIL = le('l26')

# ================= music =================
# the hook: a quiet creeping pizzicato under my guilty face
sneak(0.05, ls('l01') - 0.15, gain=0.07, start=0, lead='pizz', drums=None, bass=True, glk=False, tempo=0.95)
# In this town...: the bell, three strikes, the first on "In"
music.add(town_bell(), ls('l01') - 0.12, 0.12)
# the rule: the sneaky theme with light drums; a sly stab on "steal snowmen"
sneak(ls('l01') + 0.9, MY0 - 0.12, gain=0.15, start=0, lead='pizz', drums='light')
music.add(stab(['D4', 'F4', 'A4', 'D5'], 0.16), STEAL + 0.25, 0.04)
# the Golden Carrot: a twinkle and a bright stab
music.add(twinkle(2794), GOLDEN + 0.1, 0.05)
music.add(stab(['F4', 'A4', 'C5', 'F5'], 0.25, 3200), GOLDEN + 0.05, 0.035)
# the vault: a low held note under the push-in
music.add(pad([midi(nm(x)) for x in ['D2', 'A2', 'D3']], MY0 - MAYOR + 0.3, cutoff=700, a=0.3, r=0.4), MAYOR, 0.04)
# "Nobody touches Lady Snowington!": the shout in the clear; a brass hit right after it, with the door
music.add(stab(['D3', 'A3', 'D4', 'F4'], 0.4, 2400), SHUT + 0.02, 0.06)
music.add(timp(73.4, 1.0), SHUT + 0.02, 0.08)
# the police station: the theme comes back, lighter; one bass "dun" on "He's a dog"
sneak(STATION + 0.05, FORTY - 0.1, gain=0.12, start=9, lead='pizz', drums='light')
music.add(pluck(midi(nm('D2')), 0.5, 0.3), DOG + 0.3, 0.07)
# the Snow Ghost: a playful sparkle up the glock over a held chord (cosy, not spooky)
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'F4']], NOBODY - FORTY + 0.4, cutoff=1300, a=0.5, r=0.6), FORTY + 0.05, 0.045)
music.add(strings([midi(nm(x)) for x in ['A4', 'D5']], NOBODY - FORTY + 0.3, a=0.8, r=0.6), FORTY + 0.4, 0.02)
sparkle(GHOST - 0.05, ['D5', 'F5', 'A5', 'D6', 'F6', 'A6'], 0.08, 0.04)
music.add(shimmer(1.6, 1760), GHOST + 0.1, 0.03)
# Nobody has ever seen her: two puzzled pizz notes; every sunrise, the pile: the theme, a stab on "appears"
notes([(NOBODY + 0.35, 'A3'), (NOBODY + 0.75, 'G#3')], 0.07, 'pizz')
sneak(EVERY - 0.05, ONE - 0.1, gain=0.12, start=0, lead='pizz', drums='light', glk=True)
music.add(stab(['F4', 'A4', 'C5', 'F5'], 0.22, 3000), APPEARS + 0.1, 0.045)
# "Better luck next year.": a sly glock wink
music.add(glock(midi(nm('A5')), 1.0), BETTER + 0.05, 0.05)
music.add(glock(midi(nm('D6')), 1.0), BETTER + 0.3, 0.04)
# one snowman never stolen; Grandma's: her warm theme on the music box, quiet; goodnight Humphrey
grandpa(ONE + 0.1, ME - 0.1, gain=0.11, start=0, inst='box', strings_on=False, bass=False)
music.add(music_box(midi(nm('F5')), 2.0), NIGHT0 + 0.1, 0.04)
# me, the smallest kid: picked last: a sad trombone; "usually not at all": one low pluck
music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'A3', 'C4']], THISYR - ME + 0.2, cutoff=900, a=0.5, r=0.4), ME, 0.04)
notes([(ME + 0.4, 'E5'), (ME + 1.3, 'C5')], 0.04)
sad_trombone(LAST + 0.3, 0.045)
music.add(pluck(midi(nm('A2')), 0.6, 0.3), USUALLY + 1.0, 0.06)
# But this year...: Brad's sly brass; picked me FIRST: a bright stab, then the glock rises (starry eyes)
sneak(THISYR + 0.05, BRAD0 - 0.1, gain=0.11, start=9, lead='brass', drums='light', bass=True, glk=False)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.3, 3200), BPICK + 0.3, 0.05)
sparkle(FIRSTT + 0.05, ['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], 0.1, 0.04)
music.add(twinkle(3136), FIRSTT + 0.7, 0.04)
# Brad: the theme slinks on the clarinet
sneak(BRAD0 + 0.05, WRONG - 0.05, gain=0.12, start=17, lead='clarinet', drums=None, bass=True)
music.add(stab(['A3', 'C#4', 'E4'], 0.15, 2200), SHRIMP + 0.35, 0.03)
# I knew it was wrong: a held, uneasy pad; music-box notes that don't resolve
music.add(pad([midi(nm(x)) for x in ['G2', 'D3', 'A#3', 'D4']], MIDNIGHT - WRONG + 0.2, cutoff=900, a=0.6, r=0.5), WRONG, 0.045)
notes([(WRONG + 0.5, 'D5'), (BUT10 + 0.4, 'A#4'), (BUT10 + 1.6, 'A4')], 0.04)
# Midnight: one far church bell; the sneaky theme tiptoes (slower, pizz only) until the squeaky toy
music.add(bell(midi(nm('D4')), 2.4), MIDNIGHT + 0.05, 0.04)
sneak(MIDNIGHT + 0.5, SQUEAK - 0.02, gain=0.13, start=0, tempo=0.9, lead='pizz', drums='light', glk=False)
# Nobody breathed: silence, a heartbeat; no alarm / no lights: two questioning plucks; way too easy: a raised eyebrow
music.add(heartbeat(), BREATHED + 0.15, 0.08); music.add(heartbeat(), BREATHED + 0.85, 0.07)
notes([(ALARM + 0.6, 'D4'), (NOLIGHTS + 0.5, 'F4')], 0.07, 'pizz')
music.add(glock(midi(nm('G#5')), 1.2), WAYTOO + 0.35, 0.045)
music.add(stab(['D4', 'G#4'], 0.2, 2000), WAYTOO + 0.6, 0.03)
# We put Humphrey on the sled and we ran: the theme at full speed with full drums
music.add(timp(73.4, 0.6), RAN - 0.02, 0.08)
sneak(RAN + 0.05, YARD - 0.05, gain=0.2, start=17, lead='pizz', drums='full', tempo=1.28)
# Back in Brad's yard: the brass version, bigger; 46 on the counter; the most ever: a fanfare; the kids cheer
sneak(YARD + 0.05, THANKS - 0.1, gain=0.15, start=0, lead='brass', drums='full', tempo=1.1)
fanfare(MOST + 0.05, 0.05)
# Thanks, shrimp. You can go home now.: a tape stop, then nothing; one low note
music.add(tape_stop(0.6), THANKS - 0.05, 0.05)
music.add(pluck(midi(nm('D2')), 0.8, 0.25), GOHOME + 0.6, 0.06)
# And just like that...: the soft sad drop: a low pad, single music-box notes over the walk home
music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'A3', 'C4']], WALKED - JUST + 0.4, cutoff=800, a=0.8, r=0.6), JUST + 0.05, 0.05)
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3']], 2.2, cutoff=800, a=0.6, r=0.6), WALKED - 0.1, 0.05)
music.add(pad([midi(nm(x)) for x in ['C3', 'G3', 'C4', 'E4']], 2.2, cutoff=800, a=0.6, r=0.8), WALKED + 1.9, 0.045)
notes([(JUST + 0.4, 'E5'), (JUST + 1.3, 'C5'), (WALKED + 0.3, 'A4'), (WALKED + 1.2, 'C5'), (WALKED + 2.1, 'G4'), (STOLEN + 0.9, 'E4')], 0.045)
music.add(strings([midi(nm(x)) for x in ['E4', 'A4']], PORCH - STOLEN + 0.3, a=1.0, r=0.4), STOLEN, 0.018)
# But Grandma was on the porch: a warm chord; a pizz note on the black hat and one on the sled (the clue)
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3']], NOTEPAD - PORCH + 0.2, cutoff=1200, a=0.4, r=0.5), PORCH + 0.05, 0.05)
notes([(HAT + 0.35, 'A4'), (SLEDW + 0.45, 'D5')], 0.08, 'pizz')
music.add(glock(midi(nm('D6')), 1.0), SLEDW + 0.5, 0.03)
# Rough night, sweetheart?: her theme, one phrase, the music box
grandpa(ROUGH - 0.05, NOTEPAD - 0.05, gain=0.12, start=0, inst='box', bass=False)
# the notepad... "Better luck next year.": a riser into a shimmer and a glock wink
music.add(riser(BETTER2 - NOTEPAD + 0.1, 300, 2200), NOTEPAD + 0.05, 0.025)
music.add(shimmer(1.4, 1760), BETTER2 - 0.05, 0.04)
sparkle(BETTER2 + 0.1, ['A5', 'D6'], 0.2, 0.05)
# My grandma is the Snow Ghost.: a warm hit on "Snow Ghost", the bloom, then hold
music.add(timp(87.3, 1.2), SG - 0.03, 0.1)
music.add(stab(['F3', 'C4', 'F4', 'A4', 'C5'], 0.5, 3000), SG - 0.03, 0.06)
bloom(SG + 0.15, ['F3', 'A3', 'C4', 'F4', 'A4'], AGO - SG + 0.2, 0.045)
# Forty years ago...: the flashback; her theme on the music box with strings
grandpa(AGO + 0.2, TEAM1 - 0.05, gain=0.14, start=0, inst='box', strings_on=True, bass=False)
# A team of one: one note. Two, if you want.: the warm chord blooms
music.add(music_box(midi(nm('C5')), 1.8), TEAM1 + 0.3, 0.05)
bloom(TWO + 0.2, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5'], FOURAM - TWO + 0.6, 0.05)
# Four in the morning: the sneaky theme, happy and teamed up now (pizz + glock)
sneak(FOURAM + 0.3, TWENTY - 0.1, gain=0.13, start=0, lead='pizz', drums='light', glk=True)
music.add(stab(['D4', 'F4', 'A4', 'D5'], 0.2), TWOW + 0.2, 0.03)
# the montage: faster, a counter blip per snowman, stops dead on "Not one sound"
sneak(TWENTY - 0.05, NOTONE - 0.08, gain=0.17, start=9, lead='pizz', drums='full', tempo=1.3, glk=True)
for k in range(46):
    sfx.add(tickc(2400 + 12 * k), TWENTY - 0.05 + (NOTONE - 0.1 - TWENTY) * k / 46, 0.012)
music.add(glock(midi(nm('D6')), 1.2), NOTONE + 0.05, 0.03)
# sunrise: the town finds them: a hit, then her warm theme with strings and bass
music.add(pad([midi(nm(x)) for x in ['C3', 'G3', 'C4', 'E4']], FOUND - SUNRISE + 0.5, cutoff=1500, a=1.0, r=0.6), SUNRISE + 0.1, 0.05)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.3, 3000), FOUND + 0.1, 0.04)
grandpa(FOUND + 0.5, MY1 - 0.1, gain=0.15, start=8, inst='piano', strings_on=True, bass=True)
music.add(twinkle(3136), GHOSTS + 0.3, 0.05)
# "Ghosts? There are two of them now!": in the clear; a brass button after
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.3, 2800), MY1E + 0.03, 0.05)
# Brad looked at me. I just looked at the sky.: an innocent little whistle
whistle_tune(SKY + 0.75, [('C5', 0.18), ('E5', 0.18), ('G5', 0.36), ('E5', 0.2), ('C6', 0.5)], 0.045)
# Humphrey back, in a tiny black hat: a twinkle; just like mine: her theme on the piano
grandpa(BACK + 0.05, SOIF - 0.05, gain=0.14, start=16, inst='piano', strings_on=True, bass=True)
music.add(twinkle(2794), TINY + 0.25, 0.05)
music.add(glock(midi(nm('F6')), 1.0), JUSTLIKE + 0.45, 0.035)
# So if you're the smallest kid in town, good.: a warm bloom; the bell again for the loop
bloom(SOIF + 0.1, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5'], INTOWN - SOIF + 0.2, 0.05)
sneak(GOOD + 0.4, BECAUSE - 0.05, gain=0.1, start=0, lead='pizz', drums=None, bass=True, glk=True)
music.add(town_bell(), INTOWN - 0.12, 0.12)
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3', 'C4']], D - INTOWN, cutoff=1400, a=0.3, r=1.4), INTOWN, 0.045)

# ================= sfx =================
# winter ambience: soft wind outdoors at dusk and at night; birds only at sunrise
def wind_bed(t0, t1, g):
    t = t0
    while t < t1 - 0.5:
        seg = _wind[:secs(min(8.0, t1 - t))]
        amb.add(fade(seg, 0.6, 0.8), t, g, ((t * 0.37) % 1) - 0.5)
        t += 7.0
wind_bed(0.0, ls('l01'), 0.025)
wind_bed(ls('l01') + 0.4, MY0 - 0.6, 0.02)
wind_bed(STATION, ME, 0.02)
wind_bed(ME, MIDNIGHT, 0.015)
wind_bed(MIDNIGHT, SUNRISE, 0.03)
amb.add(birds(D - SUNRISE, seed=47), SUNRISE + 0.2, 0.02, 0.3)
# the hook: crunchy steps, sled runners under Humphrey
sfx.add(_steps, 0.05, 0.03, -0.2)
sfx.add(_sled[secs(0.4):], 0.1, 0.03, 0.2)
# the rule: kids sneaking snowmen on sleds
sfx.add(_sled, STEAL - 0.6, 0.03, 0.3)
# Mr. Ortiz: the chain wraps round the lamppost, the padlock snaps shut (its click on SNAP)
sfx.add(_chain[secs(0.35):], SNAP - 0.65, 0.09)
# the vault: a low hum; the door swings shut after the mayor's shout
amb.add(hum(MY0E - MAYOR + 0.3, 55), MAYOR, 0.02)
sfx.add(_vault, SHUT, 0.12)
# Sergeant Sniffles: one sharp woof
sfx.add(_woof, BARK, 0.09)
# the Snow Ghost: a soft whoosh of snow
sfx.add(whoosh(0.8), GHOST + 0.05, 0.035)
# the sunrise pile: the town gasps and murmurs; the note
amb.add(_murmur, NOBODY - 0.2, 0.025)
sfx.add(_gasp, APPEARS - 0.15, 0.05)
amb.add(_murmur, APPEARS + 0.3, 0.035)
sfx.add(_paper[:secs(0.5)], NOTE + 0.1, 0.04)
# Grandma's porch at dusk: Pickles dozing
sfx.add(_dogsnore, ONE + 0.4, 0.025)
# Brad's "shrimp": a little scoff
sfx.add(cloth(0.3, 3), SHRIMP + 0.1, 0.03)
# Midnight: we creep in (slow crunchy steps); Pickles snoring on the porch; the squeaky toy
for k in range(3): sfx.add(_steps, CREPT + k * 1.8, 0.03, (-0.2, 0.2)[k % 2])
sfx.add(_dogsnore, PICKLES - 0.3, 0.05)
sfx.add(_dogsnore, PICKLES + 1.6, 0.045)
sfx.add(_duck, SQUEAK, 0.11)
# Nobody breathed: one more snore, and Pickles sleeps on
sfx.add(_dogsnore, ALARM + 0.2, 0.035)
# We put Humphrey on the sled: a heave, a thump; and we ran: runners and running steps
sfx.add(cloth(0.4, 4), PUT + 0.3, 0.04)
sfx.add(thump(2), PUT + 1.0, 0.06)
sfx.add(_sled, RAN - 0.2, 0.09)
sfx.add(_snowrun, RAN + 0.05, 0.06)
# forty-six snowmen: the counter; the kids cheer
for k in range(16): sfx.add(tickc(2200 + 40 * k), F46 + k * 0.05, 0.015)
sfx.add(ding(2349), F46 + 0.85, 0.03)
sfx.add(_kidcheer, MOST + 0.4, 0.05)
sfx.add(_kidcheer[:secs(1.6)], FINALLY + 0.6, 0.035)
# Thanks, shrimp: the pat on the head
sfx.add(cloth(0.25, 6), THANKS + 0.25, 0.04)
# the walk home: footsteps in snow
for k in range(3): sfx.add(_steps, WALKED + 0.1 + k * 1.75, 0.04, (-0.15, 0.15)[k % 2])
# the porch: the old rocking chair creaks
sfx.add(creak(0.9, 6), PORCH + 0.5, 0.025)
# the notepad: a page rustle
sfx.add(page(2), NOTEPAD + 0.9, 0.03)
# My grandma is the Snow Ghost: the kids... no, just me: one soft gasp of snow wind
sfx.add(whoosh(0.6), SG + 0.05, 0.03)
# Forty years ago: the flashback whoosh, and back
sfx.add(_flash, AGO - 0.1, 0.05)
sfx.add(_flash, TEAM1 - 0.3, 0.035)
# four in the morning: the sled, steps
sfx.add(_sled, FOURAM + 0.6, 0.04, -0.2)
sfx.add(_steps, FOURAM + 1.2, 0.03)
# the Snow Bandits fast asleep: three snores
for k in range(3): sfx.add(_snore, ASLEEP + 0.2 + k * 0.7, 0.03, (-0.3, 0, 0.3)[k])
# the montage: a heave onto the sled, the runners out the gate, the pile growing
sfx.add(cloth(0.3, 8), M0 + 0.15, 0.04)
sfx.add(_sled[:secs(1.6)], M0 + ML - 0.1, 0.05)
sfx.add(_sled[secs(0.6):secs(2.0)], M0 + 2 * ML, 0.04, 0.3)
# Not one sound: a tiny "shh"
sfx.add(fade(hp(bp(noise(0.55), 2500, 7000), 2000), 0.08, 0.25), NOTONE + 0.75, 0.025)
# sunrise: the whole town finds them: a gasp, then a murmur all through the square
sfx.add(_gasp, FOUND - 0.05, 0.07)
amb.add(_murmur, FOUND + 0.6, 0.04)
amb.add(_murmur, FOUND + 4.0, 0.035)
amb.add(_murmur, MY1E + 0.05, 0.04)
# Brad looks at me: a little shuffle
sfx.add(cloth(0.3, 9), LOOKED + 0.2, 0.03)
# the porch at the end: Pickles, a contented snore; snow falling quietly
sfx.add(_dogsnore, SOIF + 0.4, 0.025)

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
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.7
# the mayor's two shouts land in the clear: the bed dips well under them
clear = np.ones(n)
for a, b in ((MY0, MY0E), (MY1, MY1E)):
    i0, i1 = secs(a - 0.15), secs(b - 0.05)
    r = secs(0.12)
    clear[i0:i1] = 0.3
    clear[i0 - r:i0] = np.linspace(1, 0.3, r)
    clear[i1:i1 + r] = np.linspace(0.3, 1, r)
out *= clear[:, None]
import protect as _pr   # keep every word on top of the bed
_vo = to_st(vo, 0) * 0.92
out = _vo + _pr.protect(out, _vo, SR)
if os.environ.get('STEMS'):
    sf.write(f'{B}/stem_bed.wav', (out - _vo).astype(np.float32), SR)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
