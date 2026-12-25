"""Score + sound design for "In This Town: The Movie" (the new scenes; the four chapters keep their own mixes).

Usage: venv/bin/python audio/mix_movie.py render/ep/movie/build
Writes <build>/mix.wav (48 kHz stereo), the same length as the movie timeline.
The assembly cuts this timeline at C1..C4 and splices Parts 15, 19, 43 and 44 in between, so every stretch of music
here ends on its chapter card and fades to nothing at the cut; the chapter after it starts with its own bell.
It opens on the town-hall bell under "In this town", the way every part does. The title gets Part 15's theme with the
whole band; each chapter card gets a drum hit and a short fanfare. The new story (the surprise party) is built from
the series' three themes: Part 15's bouncy theme for the town and its plans, Part 19's detective tune for the sneaking,
and the warm theme for Grandma. Every gag gets its hit (a sad trombone for the wet tree, dun-dun for "Hello,
Sniffles."), the search ends on a ticking clock and a heartbeat at sunset, the willow is held strings and the music
box, and SURPRISE is the loudest moment in the film: a timpani hit, party horns, confetti pops, the cheer, the theme.
It ends on the bell again, for the loop.
"""
import ast, json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/movie/build'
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

# Part 15's bouncy theme and its gags, in their own namespace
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
# reused from Parts 43 and 44 (same prompts, so they come from the cache)
_sniff = fade(EL('a dog sniffing the ground eagerly, quick short sniffs, no music', 1.8, 'sniff43'), 0.02, 0.3)
_poof = fade(EL('a cartoon puff of smoke with leaves rustling, short, no music', 0.9, 'poof43'), 0.003, 0.2)
_murmur = fade(EL('a big crowd murmuring excitedly in an outdoor town square, no music', 4.0, 'murmur43'), 0.3, 0.8)
_gasp = fade(EL('a big crowd of people gasping in shock at the same moment, no music', 1.4, 'gasp43'), 0.005, 0.3)
_knit = fade(EL('knitting needles clicking softly and steadily, no music', 3.0, 'knit43'), 0.1, 0.4)
_cheer = fade(EL('a big crowd cheering and clapping loudly outdoors, no music', 3.5, 'cheer43'), 0.02, 0.8)
_aww = fade(EL('a crowd of people saying aww softly and warmly together, no music', 1.6, 'aww43'), 0.05, 0.4)
_yawn = fade(EL('a long slow sleepy cartoon yawn from a small old animal, cute, no music', 1.6, 'yawn44'), 0.02, 0.3)
_munch = fade(EL('a small tortoise munching crunchy lettuce leaves, slow happy crunching, close up, no music', 2.2, 'munch44'), 0.02, 0.4)
_flash = fade(EL('a soft dreamy magical whoosh with a shimmer, like going back in time to a memory, no music', 1.4, 'flash44'), 0.05, 0.4)
_run = fade(EL('a big crowd of people running fast across grass, lots of footsteps, no music', 3.0, 'run44'), 0.1, 0.6)
_pond = fade(EL('a calm duck pond in the evening, gentle water lapping, ducks quacking softly far away, no music', 5.0, 'pond44'), 0.4, 0.8)
_leaves = fade(EL('pushing through long hanging willow branches, a soft leafy swish and rustle, no music', 1.2, 'leaves44'), 0.02, 0.3)
_bark = fade(EL('a big friendly dog barking twice, proud and happy, no music', 1.0, 'bark44'), 0.005, 0.2)
# new for the movie
_meow = fade(EL('a smug house cat meowing once, short and confident, no music', 0.9, 'meowmv'), 0.005, 0.2)
_horns = fade(EL('a crowd of people blowing party horns and shouting surprise, confetti poppers popping, no music', 2.4, 'surprisemv'), 0.005, 0.6)
_water = fade(EL('water pouring from a watering can onto leaves, splashing gently, no music', 1.8, 'watermv'), 0.05, 0.4)
_wheels = fade(EL('a heavy wooden cart rolling slowly over grass, creaking wheels, no music', 2.6, 'wheelsmv'), 0.2, 0.5)
_chalk = fade(EL('chalk writing quickly on a chalkboard, a few short strokes, no music', 1.4, 'chalkmv'), 0.02, 0.3)
_laugh = fade(EL('a happy crowd at a night party laughing and chatting together, warm, no music', 4.0, 'laughmv'), 0.3, 0.8)
_squeak = fade(EL('rubber balloons squeaking and rubbing together, a few short squeaks, no music', 1.2, 'balloonmv'), 0.02, 0.3)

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

def card(t0, big=False):
    """A chapter card: a drum hit, a short fanfare, a shimmer that rings out."""
    music.add(timp(87.3 if big else 73.4, 1.2), t0 - 0.02, 0.11 if big else 0.09)
    fanfare(t0 - 0.05, 0.06 if big else 0.05)
    music.add(shimmer(2.0, 2637), t0 + 0.4, 0.03)
    sfx.add(whoosh(0.5), t0 - 0.35, 0.04)

def bwomp(t, n='A#2', g=0.1):
    music.add(pluck(midi(nm(n)), 0.7, 0.3), t, g)

# ---- the cuts and cards (match ep/movie/shots.js) ----
C1, C2, C3, C4 = ls('n10') - 0.6, ls('n20') - 0.6, ls('n30') - 0.6, ls('n40') - 3.9
TITLE0, CH1 = le('n07') + 0.35, C1 - 3.0
K2, K3, K4, K5 = le('n13') + 0.3, le('n23') + 0.3, le('n32') + 0.3, C4 + 0.25
END0 = le('n70') + 0.7
CUTS = (C1, C2, C3, C4)

# ================= the cold open, the title, Chapter 1's card =================
music.add(town_bell(), 0.0, 0.11)
theme(0.85, ls('n03') - 0.1, gain=0.09, start=0, lead='bells', drums=False)
music.add(twinkle(2794), w('n02', 1) + 0.2, 0.035)
sfx.add(_leaves, w('n02', 3), 0.04, 0.2)
music.add(shimmer(1.0, 2637), w('n02', 6) + 0.1, 0.03)
# a dog with one word; a grandpa nobody could find; a tortoise who waited eighty years
sfx.add(_bark, ls('n03') + 0.15, 0.04, 0.15)
music.add(stab(['F4', 'A4', 'C5'], 0.12), w('n03', 3), 0.05)
sneak(ls('n04') - 0.05, ls('n05') - 0.1, gain=0.12, start=0, lead='pizz', drums=None, bass=True)
sfx.add(_poof, w('n04', 4) + 0.1, 0.04)
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3']], 2.0, cutoff=900, a=0.3, r=0.6), ls('n05'), 0.05)
sfx.add(_yawn, w('n05', 4), 0.05)
# and a grandma who has never ever been surprised: the mayor pops up with a party horn; she doesn't blink
theme(ls('n06') - 0.05, ls('n07') - 0.3, gain=0.08, start=8, lead='whistle', drums=False)
sfx.add(party_horn(0.6), w('n06', 5) + 0.05, 0.04, 0.3)
sfx.add(pop(), w('n06', 5) + 0.15, 0.04, 0.2)
bwomp(w('n06', 8) + 0.15, 'A#2', 0.1)
# Until now: the record scratch, a swell, then the title on a drum hit
music.add(record_scratch(0.4), ls('n07') - 0.12, 0.05)
music.add(reverse_swell(1.0), TITLE0 - 0.9, 0.05)
card(TITLE0, big=True)
theme(TITLE0 + 0.5, CH1 - 0.15, gain=0.12, start=0, lead='whistle', drums=True)
sfx.add(_cheer[:secs(2.0)], TITLE0 + 0.2, 0.03)
card(CH1)
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3', 'C4']], C1 - CH1 - 0.4, cutoff=1400, a=0.3, r=0.6), CH1 + 0.3, 0.05)

# ================= S1: the chocolate slippers, hide-and-seek day; Chapter 2's card =================
sneak(C1 + 0.1, ls('gm01') - 0.15, gain=0.12, start=0, lead='pizz', drums=None, bass=True, glk=False)
for i in range(8): music.add(pluck(midi(nm(['C5', 'D5', 'E5', 'G5'][i % 4])), 0.2, 0.6), w('n10', 7) + i * 0.12, 0.03, (-0.3, 0.3)[i % 2])
grandpa(ls('gm01') - 0.1, ls('n11') - 0.05, gain=0.13, start=0, inst='box', strings_on=True, bass=False)
music.add(twinkle(3136), we('gm01', 7) + 0.1, 0.04)
bwomp(w('n11', 3) + 0.1, 'C3', 0.08)
sfx.add(whoosh(0.8), ls('n12') - 0.1, 0.03)
theme(w('n12', 3) - 0.05, ls('n13') - 0.1, gain=0.11, start=8, lead='whistle', drums=True)
roll(w('n12', 9), ls('n13') - 0.05)
fanfare(ls('n13') - 0.05, 0.05)
sfx.add(_cheer, ls('n13') + 0.1, 0.06)
for i in range(3): sfx.add(pop(), ls('n13') + 0.2 + i * 0.15, 0.04, (-0.3, 0, 0.3)[i])
card(K2)

# ================= S2: fifty in a row, the mayor, the cat; Chapter 3's card =================
music.add(timp(87.3, 0.9), C2 + 0.55, 0.08)
theme(C2 + 0.6, ls('n21') - 0.1, gain=0.1, start=16, lead='bells', drums=True)
for i in range(4): sfx.add(clink(i), w('n20', 4) + i * 0.22, 0.04, (-0.3, 0.3)[i % 2])
sfx.add(ka_ching(), w('n20', 7) + 0.1, 0.03, 0.2)
dun_dun(w('n21', 4) + 0.05, 0.07)
sneak(ls('m01') - 0.05, ls('n22') - 0.1, gain=0.16, start=9, lead='brass', drums='full', tempo=1.1)
amb.add(_murmur, ls('m01'), 0.05)
music.add(stab(['D3', 'A3', 'D4', 'F4'], 0.25, 3000), w('m01', 5) - 0.02, 0.06)
sneak(ls('n22') - 0.05, ls('n23') - 0.05, gain=0.12, start=0, lead='clarinet', drums='light', bass=True)
sfx.add(_meow, w('n22', 10) + 0.2, 0.05, -0.1)
sfx.add(_meow, we('n23', 2) + 0.05, 0.05, 0.1)
sad_trombone(we('n23', 2) + 0.1, 0.04)
card(K3)

# ================= S3: fifty years and never a word; Chapter 4's card =================
amb.add(_pond, C3 + 0.2, 0.04)
amb.add(_pond, C3 + 5.0, 0.035)
grandpa(C3 + 0.5, ls('n31') - 0.1, gain=0.14, start=8, inst='piano', strings_on=True, bass=True, tempo=0.9)
music.add(shimmer(1.4, 2637), w('n30', 14) + 0.2, 0.03)
music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'A3', 'C#4']], ls('n32') - ls('n31') + 0.2, cutoff=1100, a=0.4, r=0.3), ls('n31'), 0.06)
music.add(twinkle(2794), w('n31', 4) + 0.2, 0.04)
grandpa(ls('n32') - 0.05, K4 - 0.15, gain=0.13, start=16, inst='box', strings_on=True, bass=False)
sfx.add(party_horn(0.5), w('n32', 11) + 0.1, 0.03, 0.3)
card(K4)

# ================= S4: Chapter 5, the surprise =================
card(K5, big=True)
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3', 'C4']], ls('n40') - K5 - 0.3, cutoff=1400, a=0.4, r=0.6), K5 + 0.4, 0.05)
amb.add(birds(D - ls('n40'), seed=9), ls('n40'), 0.024, 0.3)
# Grandma turned eighty too; the whole town wanted to throw her a surprise party
theme(ls('n40') - 0.05, ls('n42') - 0.1, gain=0.1, start=0, lead='bells', drums=False)
music.add(twinkle(3136), w('n40', 9) + 0.2, 0.035)
sfx.add(party_horn(0.6), w('n41', 9) + 0.1, 0.035, 0.3)
# just one problem: nobody has ever surprised my grandma
music.add(record_scratch(0.4), w('n42', 3) - 0.1, 0.045)
dun_dun(w('n42', 10) + 0.05, 0.07)
for i, n in enumerate(['C4', 'B3', 'A#3']): music.add(pluck(midi(nm(n)), 0.5, 0.3), w('n42', 11) + i * 0.34, 0.07)
sfx.add(_knit, ls('n42') + 0.4, 0.03, 0.1)
# the attempts: the detective tune, a hit for every one she spots
sneak(ls('n43') - 0.05, ls('gm10') - 0.1, gain=0.13, start=0, lead='pizz', drums=None, bass=True)
sfx.add(_squeak, w('n43', 4) + 0.1, 0.04, 0.2)
music.add(twinkle(3136), w('gm10', 1) + 0.1, 0.04)
sad_trombone(le('gm10') + 0.05, 0.035)
amb.add(crickets(w('n44', 10) - ls('n44') + 0.3, seed=3), ls('n44'), 0.025)
sneak(ls('n44') - 0.05, w('n44', 10) - 0.1, gain=0.12, start=9, lead='clarinet', drums='light', bass=True)
sfx.add(ding(2349), w('n44', 10) + 0.1, 0.03, 0.3)
dun_dun(w('n44', 16) + 0.05, 0.06)
music.add(twinkle(2794), we('gm11', 2) + 0.05, 0.04)
music.add(stab(['C#3', 'G#3', 'C#4', 'E4'], 0.4, 3000), le('gm11') + 0.15, 0.06)
sneak(ls('n45') - 0.05, ls('o10') - 0.1, gain=0.12, start=17, lead='pizz', drums='light', bass=True)
for i in range(3): sfx.add(rustle(0.4, 30 + i), w('n45', 6) + i * 0.3, 0.035, (-0.2, 0, 0.2)[i])
sfx.add(_water, w('n46', 1), 0.05)
sfx.add(_water[:secs(1.0)], w('n46', 3) + 0.2, 0.04)
for i in range(4): sfx.add(pop() * 0.5, ls('o10') + 0.2 + i * 0.4, 0.025, (-0.3, 0.3)[i % 2])
sad_trombone(we('o10', 4) + 0.1, 0.045)
sneak(ls('n47') - 0.05, ls('gm12') - 0.1, gain=0.12, start=9, lead='clarinet', drums='light', bass=True)
sfx.add(siren_blip(), w('n47', 1) - 0.05, 0.03, -0.2)
sfx.add(_sniff, w('n47', 4), 0.05)
dun_dun(we('gm12', 1) + 0.05, 0.06)
# It's impossible!: the tape stops; the town groans
music.add(tape_stop(0.5), ls('m10') - 0.3, 0.05)
amb.add(_murmur[:secs(2.6)], ls('m10') + 0.2, 0.04)
bwomp(we('m10', 5) + 0.1, 'A#2', 0.09)
# Then I remembered something: the idea; the flashback (the seeker); but she has never hidden
music.add(shimmer(1.2, 3136), w('n48', 2) + 0.1, 0.04)
sfx.add(_flash, w('n48', 4) - 0.3, 0.045)
grandpa(w('n48', 4) - 0.05, w('n48', 9) - 0.1, gain=0.12, start=0, inst='box', strings_on=True, bass=False)
music.add(stab(['A2', 'E3', 'A3', 'C#4'], 0.3, 3000), w('n48', 12) - 0.02, 0.06)
sneak(ls('n49') - 0.05, ls('n50') - 0.1, gain=0.12, start=0, lead='pizz', drums=None, bass=True, glk=False)
music.add(twinkle(2794), w('n49', 8) + 0.2, 0.04)
# the plan: the theme with the band; chalk on every line
theme(ls('n50') - 0.05, ls('n51') - 0.1, gain=0.11, start=0, lead='whistle', drums=True)
for t in (w('n50', 4), w('n50', 6), w('n50', 14)): sfx.add(_chalk, t, 0.05, 0.2)
for i, t in enumerate((w('n50', 23) + 0.3, w('n50', 23) + 0.55)): sfx.add(quack(i + 1, 600), t, 0.03, 0.2)
fanfare(w('n51', 2) - 0.05, 0.045)
music.add(twinkle(3136), w('n51', 9) + 0.2, 0.045)
sneak(w('n51', 3) - 0.05, ls('g10') - 0.1, gain=0.1, start=0, lead='pizz', drums=None, bass=False, glk=False)
# 999... 1000... Ready or not!: a clock under the count, a drum hit
tt = ls('g10') + 0.1
while tt < w('g10', 5) - 0.1:
    sfx.add(tickc(2100 if int((tt - ls('g10')) / 0.5) % 2 else 1800), tt, 0.025, 0.2); tt += 0.5
roll(w('g10', 5), w('g10', 7) - 0.05)
music.add(timp(73.4, 0.9), w('g10', 7) - 0.02, 0.1)
fanfare(w('g10', 7) - 0.05, 0.05)
# the second he started looking, the whole town ran to the pond
sneak(ls('n52') - 0.05, ls('n53') - 0.05, gain=0.17, start=0, lead='brass', drums='full', tempo=1.2)
amb.add(_run, w('n52', 6), 0.06)
# Balloons! Lanterns! The cake! Then everybody hid.
for t, notes in ((w('n53', 0), ['C4', 'E4', 'G4']), (w('n53', 1), ['D4', 'F4', 'A4']), (w('n53', 3), ['E4', 'G4', 'C5'])):
    music.add(stab(notes, 0.14), t - 0.02, 0.06); sfx.add(pop(), t + 0.15, 0.04, 0.2)
sfx.add(_squeak, w('n53', 0) + 0.2, 0.03, -0.2)
sfx.add(ding(2794), w('n53', 1) + 0.25, 0.03, 0.3)
sfx.add(_leaves, w('n53', 9) + 0.1, 0.05)
music.add(shimmer(1.0, 2637), le('n53') + 0.05, 0.03)
# all Grandpa had to do was find her: the detective tune; three wrong places, a bwomp for each
sneak(ls('n54') - 0.05, ls('n55') - 0.1, gain=0.13, start=9, lead='clarinet', drums='light', bass=True)
bwomp(w('n55', 2) + 0.05, 'C3', 0.08)
for t in (w('n56', 3), w('n56', 7), w('n56', 11)): bwomp(t + 0.1, 'A#2', 0.1)
# She found me in three seconds: three ticks; then a sad pad
for i in range(3): sfx.add(tickc(1800), w('g11', 4) + 0.1 + i * 0.3, 0.03)
music.add(pad([midi(nm(x)) for x in ['D2', 'A2', 'D3', 'F3']], ls('n57') - w('g11', 6) + 0.2, cutoff=800, a=0.5, r=0.4), w('g11', 6), 0.06)
# the sun was going down; if the bell rang...: crickets, a clock, a heartbeat
amb.add(crickets(ls('n58') - ls('n57') + 0.4, seed=6), ls('n57'), 0.028)
music.add(pad([midi(nm(x)) for x in ['D2', 'A2', 'D3', 'F3', 'A3']], ls('n58') - ls('n57'), cutoff=700, a=0.6, r=0.3), ls('n57'), 0.06)
tt = ls('n57') + 0.2
while tt < ls('n58') - 0.2:
    sfx.add(tickc(1600), tt, 0.03, 0.2); tt += 0.6
for i in range(int((ls('n58') - w('n57', 5)) / 0.75)):
    music.add(heartbeat(), w('n57', 5) + i * 0.75, 0.06)
sfx.add(ding(1175) * 0.6, w('n57', 7) + 0.1, 0.02)
# Then Grandpa looked up: a swell; the willow; Of course.
music.add(reverse_swell(0.8), w('n58', 2) - 0.5, 0.04)
music.add(strings([midi(nm(x)) for x in ['F3', 'C4', 'F4', 'A4']], ls('g12') - w('n58', 2) + 0.4, a=0.6, r=0.4), w('n58', 2), 0.04)
music.add(twinkle(3136), w('n58', 7) + 0.2, 0.04)
bloom(le('g12') + 0.05, ['F3', 'A3', 'C4', 'F4', 'A4'], 2.4, 0.05)
# around the pond, through the branches, there she was
amb.add(_pond, ls('n59'), 0.05)
for i in range(int((w('n59', 8) - ls('n59')) / 0.45)): sfx.add(step_sound(90 + i, True), ls('n59') + 0.2 + i * 0.45, 0.02, (-0.2, 0.2)[i % 2])
sfx.add(_leaves, w('n59', 8), 0.07)
music.add(strings([midi(nm(x)) for x in ['A3', 'E4', 'A4', 'C#5']], ls('n60') - w('n59', 12) + 0.3, a=0.6, r=0.4), w('n59', 12), 0.045)
# right where she found Sir Shelly: the music box, 1953; then the warm theme under the two of them
sfx.add(_flash, ls('n60') - 0.25, 0.045)
grandpa(ls('n60') - 0.05, ls('gm13') - 0.1, gain=0.14, start=0, inst='box', strings_on=True, bass=False)
grandpa(ls('gm13') - 0.05, ls('g14') - 0.1, gain=0.13, start=8, inst='piano', strings_on=True, bass=True, tempo=0.92)
amb.add(_pond, ls('gm13') + 1.0, 0.035)
sfx.add(_flash, w('g14', 6) - 0.3, 0.04)
grandpa(ls('g14') - 0.05, ls('n61') - 0.1, gain=0.15, start=16, inst='piano', strings_on=True, bass=True, tempo=0.92)
amb.add(_pond, ls('g14') + 3.0, 0.035)
music.add(twinkle(2794), we('g14', 25) + 0.1, 0.04)
# for the first time in eighty years, my grandma was surprised: a riser, a held breath... SURPRISE!
music.add(riser(ls('m11') - w('n61', 4), 250, 2200), w('n61', 4), 0.03)
roll(w('n61', 8), ls('m11') - 0.05, 0.02, 0.07)
SUR = ls('m11')
music.add(timp(87.3, 1.4), SUR - 0.02, 0.13)
fanfare(SUR - 0.03, 0.07)
sfx.add(_horns, SUR + 0.05, 0.08)
sfx.add(_cheer, SUR + 0.3, 0.08)
amb.add(clap_burst(2.5, 5), SUR + 0.5, 0.03)
for i in range(6): sfx.add(pop(), SUR + 0.1 + i * 0.12, 0.05, (-0.4, 0.4, -0.2, 0.2, 0, 0.3)[i])
theme(SUR + 0.7, ls('gm15') - 0.1, gain=0.12, start=0, lead='whistle', drums=True)
# Okay. That part she knew about.: a sly pluck
music.add(pluck(midi(nm('G4')), 0.3, 0.6), ls('n62') + 0.05, 0.05)
music.add(twinkle(3136), w('gm15', 1) + 0.1, 0.04)
dun_dun(le('gm15') + 0.05, 0.05)
# the cake rolls out: wheels, a thump for two hundred pounds, a twinkle for each cherry
theme(ls('n63') - 0.05, ls('n64') - 0.1, gain=0.1, start=8, lead='bells', drums=True)
sfx.add(_wheels, w('n63', 3) - 0.2, 0.05)
music.add(timp(55, 1.0), w('n63', 8) - 0.02, 0.1)
sfx.add(thump(4), w('n63', 9), 0.05)
for i in range(3): music.add(twinkle(2794 + i * 300), w('n63', 13) + 0.1 + i * 0.2, 0.03, (-0.3, 0, 0.3)[i])
sfx.add(_aww, le('n63') + 0.05, 0.035)
# the secret of the chocolate slippers: the music box, last summer, a wagon at midnight
music.add(reverse_swell(0.7), ls('n64') + 0.4, 0.035)
grandpa(ls('n64') + 0.3, ls('n65') - 0.1, gain=0.14, start=0, inst='box', strings_on=True, bass=False)
sfx.add(_flash, ls('gm16') - 0.3, 0.04)
amb.add(crickets(ls('n65') - w('gm16', 12) + 0.3, seed=8), w('gm16', 12), 0.025)
sfx.add(_wheels, w('gm16', 16), 0.04)
# the whole cake, every last crumb; Pickles only had one slice. Okay. Three.
sfx.add(_munch, w('n65', 3), 0.05)
music.add(pluck(midi(nm('C5')), 0.3, 0.6), w('n65', 9) + 0.05, 0.05)
sfx.add(_bark[:secs(0.6)], w('n65', 10) + 0.4, 0.035)
music.add(record_scratch(0.35), ls('n66') - 0.12, 0.04)
bwomp(w('n66', 1) + 0.1, 'C3', 0.08)
sfx.add(burp(0.45, 3), we('n66', 1) + 0.15, 0.025)
# So that's my grandma: the party at night, the warm theme in full
amb.add(_laugh, ls('n67') - 0.2, 0.045)
amb.add(_laugh, ls('n67') + 3.4, 0.035)
grandpa(ls('n67') - 0.05, ls('n68') - 0.05, gain=0.16, start=24, inst='piano', strings_on=True, bass=True, tempo=0.95)
# Well... Almost.: everything stops; a twinkle
music.add(twinkle(3136), we('n68', 1) + 0.1, 0.045)
# the next morning: the cake was GONE; a trail of crumbs all the way to Sunny Hill
music.add(tape_stop(0.4), w('n69', 9) - 0.35, 0.045)
sfx.add(whoosh(0.5), w('n69', 9) - 0.15, 0.05)
dun_dun(w('n69', 9) + 0.1, 0.07)
sneak(w('n69', 10) - 0.05, ls('n70') - 0.1, gain=0.12, start=0, lead='pizz', drums=None, bass=True)
for i in range(6): sfx.add(step_sound(120 + i, False), w('n69', 14) + i * 0.3, 0.02, (-0.2, 0.2)[i % 2])
# Grandma just winked. And so did Pickles.: two twinkles; the bell for the loop
music.add(twinkle(2794), w('n70', 2) + 0.1, 0.05)
music.add(twinkle(3136), w('n70', 5) + 0.15, 0.05)
sfx.add(_bark[:secs(0.5)], le('n70') + 0.05, 0.03)
grandpa(ls('n70') - 0.05, END0 + 0.2, gain=0.12, start=0, inst='box', strings_on=True, bass=False)
music.add(town_bell(), END0 - 0.1, 0.1)
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3', 'C4']], D - END0, cutoff=1400, a=0.3, r=1.4), END0, 0.05)

# ================= ambience =================
amb.add(birds(C3, seed=4), 0, 0.022, 0.3)
amb.add(lp(noise(D), 600) * 0.018, 0, 1.0)
for i in range(3): sfx.add(creak(0.5, 3 + i), ls('n01') + 0.6 + i * 1.6, 0.015, -0.15)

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
# every cut is clean: the bed falls to nothing over the last 0.6 s before it and comes back over 0.1 s after
env = np.ones(n)
for c in CUTS:
    a, b = secs(c - 0.6), secs(c)
    env[a:b] = np.minimum(env[a:b], np.linspace(1, 0, b - a) ** 1.5)
    c2 = secs(c + 0.1)
    env[b:c2] = np.minimum(env[b:c2], np.linspace(0, 1, c2 - b))
bed = (mus * 1.6 + am * 1.3) * env[:, None]
out = bed * duck[:, None] + fx * env[:, None] * duck[:, None] ** 0.5 * 1.7 + to_st(vo, 0) * 0.92
import protect as _pr   # keep every word on top of the bed
_vo = to_st(vo, 0) * 0.92
out = _vo + _pr.protect(out - _vo, _vo, SR)
out = master(out, 0.97)
fo = secs(0.8)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
json.dump({'cuts': CUTS, 'duration': D}, open(f'{B}/cuts.json', 'w'))
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's', 'cuts', [round(c, 2) for c in CUTS])
