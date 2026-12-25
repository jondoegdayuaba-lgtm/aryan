"""Score + sound design for "I Survived 100 Days on a Floating Island" (long-form, ~5 min).

Usage: venv/bin/python audio/mix_days100.py render/ep/days100/build
Writes <build>/mix.wav (48 kHz stereo).
A DAY card slams on every new day. The bouncy theme carries the building; the chase tune the contest and the bailing;
the warm theme the wish, the night, the bridge and the last night. The storm has thunder and rain; the crack a rumble and
sad strings for the drift; Day 100 a fanfare, confetti and a cheer; the twist a magic whoosh and a comic dun dun.
"""
import ast, json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/days100/build'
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
w = lambda i, k: L[i]['words'][k]['s']

def roll(t0, t1, g0=0.02, g1=0.06, rate=0.055):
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

def lowpad(t0, t1, names, gain=0.05, cutoff=900):
    music.add(pad([midi(nm(x)) for x in names], max(0.3, t1 - t0), cutoff=cutoff, a=0.5, r=0.6), t0, gain)

def slam(t, big=1.0):
    """A DAY card: a timpani hit, a stab and a whoosh."""
    music.add(timp(55.0, 1.0), t - 0.02, 0.11 * big)
    music.add(stab(['D3', 'A3', 'D4', 'F#4', 'A4'], 0.22, 3000), t - 0.01, 0.05 * big)
    sfx.add(whoosh(0.45), t - 0.3, 0.05 * big)

def ding_up(t, g=0.04): music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.18), t, g); music.add(twinkle(2794), t + 0.12, g * 0.8)

# thunder and rain from Part 4's storm
_ag = ast.parse(open(os.path.join(HERE, 'mix_aging.py')).read())
_nodes = [n for n in _ag.body if isinstance(n, ast.FunctionDef) and n.name in ('rain_bed', 'thunder')]
_ns2 = dict(globals()); exec(compile(ast.Module(body=_nodes, type_ignores=[]), 'mix_aging', 'exec'), _ns2)
rain_bed, thunder = _ns2['rain_bed'], _ns2['thunder']

# new sounds for this one (ElevenLabs sound effects, cached after the first build)
_baa = fade(EL('a cute fluffy sheep bleating baa once, close up, no music', 1.2, 'baa100'), 0.01, 0.2)
_bawk = fade(EL('a chicken clucking bawk bawk, short and sassy, close up, no music', 1.2, 'bawk100'), 0.01, 0.2)
_ribbit = fade(EL('a few small frogs croaking ribbit, short, cartoonish, no music', 1.2, 'ribbit100'), 0.01, 0.2)
_crack = fade(EL('the ground cracking open with a deep rumble, rocks and earth splitting apart, no music', 2.5, 'crack100'), 0.01, 0.5)
_slide = fade(EL('kids sliding down a long water slide, rushing water and happy screaming wheee, no music', 3.5, 'slide100'), 0.05, 0.6)
_splash = fade(EL('a big cartoon water splash, a bucket of water hitting someone, no music', 1.0, 'splashg2'), 0.005, 0.2)
_sploosh = fade(EL('a small dog jumping into a full bathtub, a big sploosh of water, no music', 1.0, 'splooshg2'), 0.005, 0.2)
_crunch = fade(EL('a child takes a big crunchy bite of a cookie, no music', 0.7, 'cookiecrunch40'), 0.005, 0.15)
_surprise = fade(EL('a crowd of people blowing party horns and shouting surprise, confetti poppers popping, no music', 2.4, 'surprisemv'), 0.02, 0.4)
_kidcheer = fade(EL('a small group of kids cheering yay, short and happy, no music', 1.5, 'cheerg2'), 0.02, 0.3)
_wheee = fade(EL('children on a roller coaster scream wheee and aaah together as it drops, fun, short, no music', 1.8, 'busdrop40'), 0.02, 0.3)
_creakdoor = fade(EL('a wooden back door swung open fast, a creak and a thump, no music', 1.0, 'door11'), 0.005, 0.2)

# ---- the picture's timeline (matches ep/days100/shots.js) ----
TITLE0 = le('a01') + 0.25
RW0 = ls('n004') + 0.2; REVEAL = ls('n005')
CANDLES = w('n013', 6) + 0.15; SMOKE0 = w('n013', 7) - 0.1
P0, P1 = ls('n021') - 0.05, w('n021', 6) - 0.1
LEAF0 = ls('n026') + 0.2; BOOM = ls('n028') - 0.75; BOW0 = ls('n030') - 0.6
SL0 = w('n037', 4) + 0.3
DR0, DR_END = w('n044', 3), ls('a10') + 1.0
BR0, BR1 = ls('m13') - 0.3, ls('n049') - 0.2
R0, R1 = ls('m15') - 1.6, ls('m15') + 0.05
DN0, DN1 = w('n061', 3) - 0.1, w('n061', 13) - 0.1
SM2 = ls('n064') - 0.05
CARDS = ['a02', 'a03', 'a04', 'a05', 'a06', 'a08', 'a10', 'a12', 'a13', 'a14', 'a15', 'a16']

# ================= music =================
# 1. Day 100: the island, all of it: the bouncy theme on bells; the fanfare under "Nugget the boss"
theme(0.4, RW0 - 0.05, gain=0.1, start=0, lead='bells', drums=True)
fanfare(w('n003', 6), 0.04)
for k in range(6): music.add(music_box(midi(nm(['C5', 'D5', 'E5', 'G5', 'A5', 'C6'][k])), 0.4), w('n002', 7) + k * 0.12, 0.025)
# "But on Day one...": the tape rewinds; one block: everything stops, one plucked note; the big problem: dun dun
sfx.add(tape_stop(0.6), RW0 - 0.1, 0.06)
music.add(reverse_swell(1.0), RW0, 0.05)
music.add(pluck(midi(nm('C4')), 0.8, 0.3), REVEAL + 0.05, 0.06)
music.add(pluck(midi(nm('G3')), 0.8, 0.3), w('n005', 2) + 0.05, 0.05)
dun_dun(w('n005', 6) + 0.1, 0.05)
# "SAM! You're on MY side!": a record scratch; "My twin sister.": a sneaky pizz
music.add(record_scratch(0.35), ls('m01') - 0.05, 0.03)
sneak(ls('n006') - 0.05, ls('a01') - 0.4, gain=0.07, start=0, lead='pizz', drums=None, bass=False, glk=False)
# the announcer: a low drone and a timpani; "Forever": a big dun dun
lowpad(ls('a01') - 0.4, TITLE0, ['D2', 'A2', 'D3', 'F3'], 0.06, 700)
music.add(timp(55.0, 1.4), ls('a01') - 0.1, 0.1)
roll(w('a01', 3), w('a01', 10) - 0.05, 0.01, 0.05)
dun_dun(w('a01', 10) + 0.05, 0.06)
# the title: a riser into a fanfare
music.add(riser(1.6, 250, 2400), TITLE0 - 0.6, 0.03)
fanfare(TITLE0 + 0.9, 0.06)
sfx.add(whoosh(0.9), TITLE0 + 0.3, 0.06)

# 2. The wish: the warm theme on the music box; the candles: a breath and a puff; the smoke: a magic shimmer
grandpa(ls('n010') - 0.2, ls('n014') - 0.3, gain=0.13, start=0, inst='box', strings_on=True, bass=True)
music.add(twinkle(2794), w('n010', 9) + 0.1, 0.04)
music.add(stab(['G4', 'B4', 'D5'], 0.14), ls('m02') + 0.1, 0.035)
sfx.add(whoosh(0.5), CANDLES - 0.35, 0.03)
music.add(shimmer(2.2, 1760), SMOKE0 + 0.4, 0.035)
sfx.add(_flash, SMOKE0 + 1.8, 0.05)
# waking up in the sky: wind; "SAM! What did you DO?!": a scratch
music.add(shimmer(1.6, 1320), ls('n014') + 0.2, 0.03)
sfx.add(record_scratch(0.3), ls('m03') - 0.05, 0.03)

# 3. Days 1-10: every DAY card slams
for c in CARDS: slam(ls(c) - 0.05, 1.0 if c not in ('a10', 'a16') else 0.7)
theme(ls('a02') + 0.6, ls('n023') - 0.1, gain=0.09, start=8, lead='whistle', drums=True)
# +1 wood: a pop and a ding; ten planks: ka-ching
ding_up(P1 + 0.15, 0.04)
music.add(ka_ching(), ls('n022') + 0.15, 0.04)
# "Don't worry...": the warm theme; the toothbrush balloon at night: the music box, slow
grandpa(ls('n023') - 0.05, ls('a03') - 0.1, gain=0.12, start=8, inst='box', strings_on=True, bass=False, tempo=0.9)
# Day 2: Mia ate both apples: a sad trombone on "You snooze, you lose"
sad_trombone(le('m05') + 0.05, 0.04)
# Day 5: the first house; "It's perfect"; the wind steals the door: a slide whistle
theme(ls('a04') + 0.6, LEAF0, gain=0.09, start=0, lead='pluck', drums=True)
music.add(slide_whistle(1500, 400, 0.6), LEAF0 + 0.2, 0.035)
# Day 10: the storm: a dark pad, thunder, rain; the bathtub: a comic womp; bail!: the chase tune
lowpad(ls('a05') + 0.5, BOOM + 0.2, ['A1', 'E2', 'A2', 'C3'], 0.06, 700)
sneak(ls('m07') - 0.1, ls('n029') - 0.1, gain=0.13, start=17, lead='pizz', drums='full', tempo=1.15)
# the rainbow: a bloom; another island: the fanfare
bloom(ls('n029') + 0.2, ['F3', 'A3', 'C4', 'F4', 'A4'], 4.0, 0.06)
music.add(shimmer(2.5, 2093), BOW0 + 0.3, 0.04)
fanfare(w('n030', 6), 0.05)

# 4. Day 20: the new island, the animals: the bouncy theme; the one bridge: a fight (stabs)
theme(ls('a06') + 0.5, ls('m08') - 0.1, gain=0.09, start=8, lead='bells', drums=True)
music.add(stab(['C4', 'D#4', 'G4'], 0.2), ls('m08') + 0.05, 0.05)
music.add(stab(['C#4', 'E4', 'G#4'], 0.2), ls('n034') + 0.05, 0.055)

# 5. The contest: a drum roll and the fanfare; the prize: ka-ching; the rope: a hit per word
roll(ls('a07') - 0.3, ls('a07') + 1.0, 0.02, 0.07)
fanfare(ls('a07') + 1.0, 0.06)
music.add(ka_ching(), ls('n035') + 0.3, 0.035)
music.add(twinkle(3136), w('n035', 4) + 0.2, 0.03)
for k in range(4): music.add(timp(55.0 * (1 + 0.12 * k), 0.6), w('m09', k) - 0.02, 0.07 + 0.01 * k)
# the build-off: the chase tune with brass and full drums, faster and faster
sneak(ls('n037') - 0.1, ls('n040') - 0.2, gain=0.15, start=0, lead='brass', drums='full', tempo=1.15)
for t in (w('n037', 3), w('n038', 3), w('n039', 3)): music.add(stab(['C4', 'E4', 'G4'], 0.12), t, 0.035)
for t in (w('n037', 6), w('n038', 6), w('n039', 6)): music.add(stab(['C#4', 'F4', 'G#4', 'C#5'], 0.16), t, 0.045)
# "By Day thirty...": the band drops out; "not one nice word": a sad trombone
lowpad(ls('n040'), ls('a08') - 0.1, ['C3', 'G3', 'C4', 'E4'], 0.04, 1100)
sad_trombone(le('n040') - 0.4, 0.035)

# 6. Day 33: the last carrot: a held, tense pad and a heartbeat; WARNING: an alarm and a timpani; the crack; the drift: sad strings
lowpad(ls('m11') - 0.1, ls('a09') - 0.1, ['D2', 'A2', 'D3', 'F3'], 0.05, 800)
for k in range(4): music.add(heartbeat(), w('n042', 4) + k * 0.8, 0.06 + k * 0.01)
for k in range(3): sfx.add(siren_blip(), ls('a09') - 0.1 + k * 0.42, 0.04)
music.add(timp(49.0, 1.6), ls('n043') - 0.05, 0.12)
bloom(DR0, ['D3', 'F3', 'A3', 'D4', 'F4'], DR_END - DR0 + 0.6, 0.055)

# 7. Alone: the warm theme, slow, on the piano; the worst week: just a low pad; "I heard something": a shimmer
grandpa(ls('n045') - 0.1, ls('n047') - 0.2, gain=0.11, start=8, inst='piano', strings_on=True, bass=False, tempo=0.8)
lowpad(ls('n047') - 0.2, ls('n048') + 1.0, ['A2', 'E3', 'A3', 'C4'], 0.05, 800)
for t, n in ((ls('n047') + 0.4, 'E5'), (ls('n047') + 1.4, 'C5'), (ls('n047') + 2.3, 'A4')): music.add(music_box(midi(nm(n)), 1.6), t, 0.045)
music.add(shimmer(1.6, 1320), w('n048', 6), 0.04)
# the bridge: a riser that blooms into the warm theme with strings
music.add(riser(BR1 - BR0 + 0.4, 220, 1800), BR0, 0.025)
bloom(BR1, ['F3', 'A3', 'C4', 'F4', 'A4'], 3.0, 0.07)
grandpa(BR1 + 2.0, ls('a11') - 0.3, gain=0.15, start=0, inst='box', strings_on=True, bass=True)

# 8. Day 50, the judging: a drum roll; "Nobody": a record scratch; one island: the bouncy theme and a fanfare
roll(ls('a11') - 0.2, w('n051', 6) - 0.05, 0.015, 0.07)
music.add(record_scratch(0.35), w('n051', 6), 0.035)
theme(ls('n052') - 0.05, ls('a12') - 0.4, gain=0.1, start=0, lead='whistle', drums=True)
fanfare(w('n052', 9) if len(L['n052']['words']) > 9 else ls('n052') + 2.0, 0.045)

# 9. Days 60-90, the montage: the full band; the slide: whooshes; "Again!": the theme; Day 90: a fanfare
theme(ls('a12') + 0.5, R0, gain=0.11, start=8, lead='bells', drums=True)
theme(R1 + 0.2, ls('mo2') - 0.3, gain=0.1, start=0, lead='whistle', drums=True)
fanfare(ls('a15') + 0.6, 0.045)
music.add(twinkle(2794), w('n058', 10) if len(L['n058']['words']) > 10 else ls('n058') + 3, 0.04)
# Mom at the telescope: the warm theme on the music box
grandpa(ls('mo2') - 0.4, ls('a16') - 0.3, gain=0.12, start=8, inst='box', strings_on=False, bass=False)

# 10. Day 99: the last night, the first block: the warm theme on the piano with strings; "Me neither": a bloom
grandpa(ls('a16') + 0.6, ls('a17') - 0.4, gain=0.13, start=0, inst='piano', strings_on=True, bass=True, tempo=0.9)
bloom(ls('m16') + 0.1, ['C4', 'E4', 'G4', 'C5', 'E5'], 2.4, 0.05)

# 11. Day 100: the fanfare, the theme; down through the clouds: a riser and wind; home: the warm theme
fanfare(ls('a17') + 0.3, 0.07)
theme(le('a17') + 0.1, DN0, gain=0.11, start=0, lead='whistle', drums=True)
music.add(riser(DN1 - DN0, 1800, 300), DN0, 0.02)
grandpa(DN1 + 0.2, ls('n062') - 0.3, gain=0.13, start=0, inst='box', strings_on=True, bass=True)

# 12. The twist: a mystery pizz; the flashback: a magic whoosh; "SAME WISH": dun dun (the comic one); together: a bloom
sneak(ls('n062') - 0.1, ls('n063') - 0.1, gain=0.06, start=0, lead='pizz', drums=None, bass=False, glk=True)
sfx.add(_flash, ls('n063') - 0.25, 0.06)
lowpad(ls('n063'), SM2, ['F2', 'C3', 'F3', 'A3'], 0.05, 1100)
dun_dun(w('n064', 4) + 0.1, 0.04)
bloom(SM2 + 1.6, ['F3', 'A3', 'C4', 'F4', 'A4'], 3.0, 0.065)
music.add(shimmer(2.0, 2093), SM2 + 0.4, 0.04)
grandpa(ls('n065') - 0.1, ls('m18') - 0.2, gain=0.14, start=8, inst='box', strings_on=True, bass=True)
# "A BIGGER island.": a sneaky stab; then the loop: the bells of the start
music.add(stab(['D4', 'F#4', 'A4', 'D5'], 0.25), w('m18', 1) + 0.05, 0.05)
music.add(twinkle(3136), le('m18') + 0.2, 0.04)
theme(le('m18') + 0.5, D, gain=0.09, start=0, lead='bells', drums=False)

# ================= sound effects =================
# Day 100: birds and wind up high
amb.add(birds(TITLE0, 3), 0, 0.012)
amb.add(wind(D, 450), 0, 0.012)
for k, t in enumerate((w('n002', 2), w('n002', 4), w('n002', 6))): sfx.add(pop(), t + 0.05, 0.03)
sfx.add(_bawk, w('n003', 3), 0.05)
# the birthday: a yard, a few birds; Mom; the cookie: a crunch
amb.add(birds(ls('n014') - ls('n010'), 7), ls('n010'), 0.02)
sfx.add(_crunch, ls('m02') + 0.3, 0.05)
# the smoke: a soft whoosh up
sfx.add(whoosh(1.2), SMOKE0 + 0.3, 0.03)
# the punches: a thock for every punch (7 a second), the tree shakes
t = P0 + 0.2
while t < P1 - 0.05:
    sfx.add(knock(True, int(t * 100) % 7), t, 0.05); t += 1 / 7
sfx.add(pop(), P1 + 0.05, 0.06)
# the branch: a creak and a pop; the planks: a wooden clatter
sfx.add(creak(0.8, 5), w('m04', 5) - 0.2, 0.04)
sfx.add(pop(), w('m04', 5) + 0.15, 0.05)
for k in range(5): sfx.add(knock(False, k), ls('n022') + 0.05 + k * 0.07, 0.03)
# night: crickets; the balloon: a rubber squeak
amb.add(crickets(ls('a03') - (w('n023', 8) - 0.1), 5), w('n023', 8) - 0.1, 0.02)
# the apples: two crunches
sfx.add(_crunch, w('n024', 7), 0.05); sfx.add(_crunch, w('n024', 8) + 0.1, 0.05)
# the box house: knocks; the leaf door: a whoosh of wind
for k in range(4): sfx.add(knock(True, k), ls('n025') + 0.4 + k * 0.25, 0.03)
sfx.add(wind(1.6, 900), LEAF0 - 0.1, 0.05)
# the storm: thunder, rain for three days; bail: buckets of water
sfx.add(thunder(3.0, 1), ls('n027') + 0.6, 0.09)
sfx.add(thunder(3.2, 2), BOOM, 0.13)
amb.add(fade(rain_bed(ls('n029') - BOOM + 0.5, 3), 0.6, 1.0), BOOM + 0.1, 0.05)
for k in range(5): sfx.add(_splash if k % 2 else _sploosh, ls('m07') + 0.2 + k * 0.45, 0.04)
amb.add(birds(ls('a06') - ls('n029'), 9), ls('n029') + 0.4, 0.02)
# Day 20: baa, bawk, carrots popping up
sfx.add(_baa, w('n031', 4), 0.06); sfx.add(_bawk, w('n031', 6), 0.05)
for k in range(8): sfx.add(pop(), w('n031', 9) + 0.1 + k * 0.09, 0.02)
sfx.add(_baa, w('n032', 3) + 0.2, 0.05); sfx.add(_bawk, w('n032', 6) + 0.1, 0.06)
amb.add(birds(ls('a07') - ls('a06'), 11), ls('a06'), 0.015)
# the contest: the rope pulled tight
sfx.add(cloth(0.4, 3), w('n036', 3), 0.05)
# the build-off: hammering, the slide whoosh, the farm, the pool splash, the waterfall, frogs
for k in range(6): sfx.add(knock(True, k), ls('n037') + 0.1 + k * 0.18, 0.025)
sfx.add(_wheee, SL0, 0.04)
sfx.add(_sploosh, w('n039', 3) + 0.2, 0.05)
sfx.add(_splash, w('n039', 7), 0.06)
sfx.add(_ribbit, w('n039', 10) if len(L['n039']['words']) > 10 else le('n039') - 0.6, 0.06)
sfx.add(_ribbit, ls('n040') + 0.6, 0.035)
amb.add(birds(ls('a08') - ls('n037'), 13), ls('n037'), 0.012)
# Day 33: the block pulled out; the alarm; the crack; the island tearing apart; Mia's "Sam!" echoes
sfx.add(pop(), le('n042') - 0.3, 0.06)
sfx.add(_crack, ls('n043') - 0.1, 0.12)
sfx.add(rumble(2.5) if 'rumble' in globals() else thunder(2.5, 5), w('n043', 5), 0.07)
sfx.add(_crack, w('n044', 3) - 0.2, 0.07)
sfx.add(wind(DR_END - DR0, 380), DR0, 0.04)
# alone: wind, Nugget pecking
amb.add(wind(ls('m13') - ls('a10'), 350), ls('a10'), 0.03)
for k in range(5): sfx.add(knock(False, 10 + k), ls('n045') + 2.0 + k * 0.32, 0.012)
sfx.add(_bawk, w('n045', 8) if len(L['n045']['words']) > 8 else le('n045') - 0.5, 0.04)
# the bridge: blocks clacking into place, fast
t = BR0
while t < BR1:
    sfx.add(knock(True, int(t * 37) % 9), t, 0.03); t += 0.16
for k in range(10): sfx.add(step_sound(k, False), BR0 + 0.2 + k * 0.18, 0.025)
# Day 50: the judging; Nugget bawks; the rope comes out; the high five
sfx.add(_bawk, ls('n051') + 0.6, 0.05)
sfx.add(cloth(0.4, 7), ls('n052') + 1.2, 0.05)
sfx.add(clap_burst(0.3, 9), le('n053') - 0.3, 0.06)
sfx.add(_kidcheer, le('n053') - 0.1, 0.04)
# Days 60-90: building; the slide ride; the farm; Nugget; the sign
for k in range(8): sfx.add(knock(True, 20 + k), ls('n054') + 0.1 + k * 0.3, 0.015)
sfx.add(_slide, R0 - 0.2, 0.07)
sfx.add(_sploosh, R1 - 0.1, 0.06)
sfx.add(_kidcheer, ls('m15') + 0.4, 0.04)
sfx.add(_bawk, w('n057', 8) if len(L['n057']['words']) > 8 else le('n057') - 0.6, 0.05)
for k in range(10): sfx.add(pop(), w('n058', 8) + k * 0.08 if len(L['n058']['words']) > 8 else ls('n058') + 2 + k * 0.08, 0.02)
amb.add(birds(ls('a16') - ls('a12'), 15), ls('a12'), 0.015)
# Day 99: evening crickets and wind
amb.add(crickets(ls('a17') - ls('a16'), 17), ls('a16'), 0.02)
# Day 100: confetti and a cheer; the island floats down through the clouds; the yard; Mom
sfx.add(_surprise, ls('a17') + 0.25, 0.06)
sfx.add(wind(DN1 - DN0 + 1.0, 700), DN0, 0.06)
sfx.add(whoosh(1.4), DN1 - 0.6, 0.05)
amb.add(birds(D - DN1, 19), DN1, 0.02)
sfx.add(_kidcheer, ls('mo3') - 1.4, 0.05)
# the twist: the cake; the smoke merge: a magic swirl; the ladder: steps; the candles at the end: a blow
sfx.add(whoosh(0.9), SM2 + 0.2, 0.035)
for k in range(8): sfx.add(step_sound(30 + k, True), ls('n065') + 1.0 + k * 0.22, 0.02)
sfx.add(whoosh(0.5), le('m18') + 0.05, 0.03)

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
