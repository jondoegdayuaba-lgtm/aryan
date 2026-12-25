"""Score + sound design for "In This Town: Old Goldie's Secret" (Part 45; a fishing adventure, comedy, then warm).

Usage: venv/bin/python audio/mix_goldie45.py render/ep/goldie45/build
Writes <build>/mix.wav (48 kHz stereo).
It opens and closes on the town-hall bell (sfxlib.town_bell). The town's fish secrets ride Part 15's bouncy theme (read
from mix_oneword.py), with a gag for each: a gust and a boing for the mayor's wig, a wah-wah for the spinach, a cat yowl.
Grandpa and the pier get Part 19's warm theme (read from mix_hide.py) on the music box; the newspaper a ka-ching, the
statue a fanfare, "my lips are sealed" a zip. Dad's flashback is the music box through a dreamy whoosh, then it falls
to single notes on "always on the phone". Old Goldie is a low drone and a shimmer. The chase is the detective tune with
brass and full drums over rushing water: the reel screams, kids shriek in the swimming lesson, traffic on the bridge,
the line creaks and nearly snaps, then Dad's cannonball, "Pull!", and Goldie's leap, with a big splash and the fanfare.
On the beach the town murmurs, then everything holds its breath for Goldie's secret: silence, a record scratch, a gasp.
"No hook" gets a shimmer and the music box. The warm theme carries the end on the piano; the bell again for the loop.
"""
import ast, json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/goldie45/build'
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
# new for this one
_reel = fade(EL('a fishing reel screaming as the line zips out very fast, a rapid clicking ratchet, no music', 2.0, 'reel45'), 0.005, 0.3)
_rush = fade(EL('a small wooden rowboat being dragged very fast across a lake, water rushing and spraying against the hull, no music', 5.0, 'rush45'), 0.2, 0.6)
_splash = fade(EL('a huge fish leaping out of a lake and crashing back down, one big splash, no music', 2.0, 'splash45'), 0.005, 0.4)
_jump = fade(EL('a grown man jumping off a bridge into a lake, a big cannonball splash, no music', 1.5, 'jump45'), 0.005, 0.3)
_traffic = fade(EL('cars driving over a bridge in the morning, tyres rumbling past, one short car horn, no music', 4.0, 'traffic45'), 0.3, 0.6)
_whistle = fade(EL('a swimming coach blowing a whistle twice, short sharp blasts, no music', 1.0, 'whistle45'), 0.005, 0.2)
_cast = fade(EL('a fishing rod being cast, a whippy swish, the reel clicking, then a soft plop in the water, no music', 1.6, 'cast45'), 0.005, 0.3)
_creak = fade(EL('a fishing line stretched very tight, creaking and twanging under strain, a rod bending, no music', 1.6, 'strain45'), 0.05, 0.3)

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

def falling(t0, names, gap=0.33, gain=0.07):
    for i, n in enumerate(names): music.add(pluck(midi(nm(n)), 0.5, 0.3), t0 + i * gap, gain)

# ---- the picture's timeline (matches ep/goldie45/shots.js) ----
SECRET1, LETGO = w('l01', 12), w('l01', 17)
LIB, TROUT = ls('l02'), w('l02', 4)
WHISPER, WIG = ls('tr0'), w('tr0', 4)
ORTIZ, CATF, SPIN, WEEKS = ls('l03'), w('l03', 4), w('l03', 10), w('l03', 14)
PICK, MOUTH, CAT, SCARED = ls('l04'), w('l04', 6), w('l04', 11), w('l04', 15)
BUT, PIER, FORTY = ls('l05'), w('l05', 9), w('l05', 14)
MUST, NEVER, NOTONE = ls('l06'), w('l06', 13), w('l06', 16)
NEWS, THOUS, MAYOR, STATUE = ls('l07'), w('l07', 5), w('l07', 7), w('l07', 12)
LIPS, SEALED = ls('g0'), w('g0', 3)
FL, NOW, PHONE = ls('l08'), w('l08', 14), w('l08', 22)
NEXT, PROMISE = ls('d0'), w('d0', 4)
SAID3 = ls('l09')
JUST, ONEFISH, CAUGHT0 = ls('l10'), w('l10', 9), w('l10', 15)
GOLDIE, BIGGEST, HUNDRED, BSECRET = ls('l11'), w('l11', 3), w('l11', 10), w('l11', 18)
THISSAT, CATCH = ls('l12'), w('l12', 6)
SIX, CRAZY = ls('l13'), w('l13', 6)
PULLED, BOAT = ls('l14'), w('l14', 8)
ACROSS, RIGHT, LESSON = ls('l15'), w('l15', 3), w('l15', 8)
NOTAGAIN = ls('o0')
UNDER, HELD = ls('l16'), w('l16', 3)
LINE, SNAP = ls('l17'), w('l17', 6)
THEN, GRAB, DAD, SUIT = ls('l18'), w('l18', 2), w('l18', 5), w('l18', 9)
SEEN, DROPPED, JUMPED = ls('l19'), w('l19', 12), w('l19', 17)
PULL = ls('d1')
THREE, ONEROD, FLYING = ls('l20'), w('l20', 3), w('l20', 8)
TOWN, NOBODY, CAUGHT = ls('l21'), w('l21', 9), w('l21', 12)
EVERY, LOOKED, SAIDG = ls('l22'), w('l22', 10), w('l22', 15)
YOUR, SINGLE, FISH_E = ls('gd0'), w('gd0', 6), le('gd0')
WHAT = ls('l23')
FORTYY, HOOK1 = ls('gd1'), w('gd1', 7)
WELOOK, NOHOOK, NEVERWAS = ls('l24'), w('l24', 6), w('l24', 10)
IG, CAMEBACK = ls('g1'), w('g2', 9)
DADQ, LONG, THENSAID = ls('l25'), w('l25', 6), w('l25', 8)
NEXT2, NEXT2_E = ls('d2'), le('d2')
MEANT = ls('l26')
LETGO2, WINK, NOWEVERY, PIER3 = ls('l27'), w('l27', 5), w('l27', 6), w('l27', 17)
GLINE, LOOK, NEVERB, ONCE = ls('l28'), w('l28', 6), w('l28', 7), w('l28', 15)
TAIL = le('l28') + 0.25

# ================= music =================
# 1. In this town...: the bell, three strikes; Part 15's theme under the rule and the town's fish secrets
music.add(town_bell(), 0.0, 0.11)
theme(0.85, BUT - 0.15, gain=0.09, start=0, lead='bells', drums=False)
music.add(twinkle(2794), SECRET1 + 0.3, 0.04)
# the trout whispers: a sly little pizzicato on top; the wig: a stab and a boing
for i, n in enumerate(['E5', 'G5', 'E5']): music.add(pluck(midi(nm(n)), 0.25, 0.6), WHISPER + 0.3 + i * 0.22, 0.03)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.16), WIG + 0.12, 0.06)
# For three weeks: wah-wah; the cat is scared of him: a sneaky trill
sad_trombone(WEEKS + 0.05, 0.035)
# But my grandpa: the bounce stops; Part 19's warm theme on the music box for the old pier
music.add(record_scratch(0.35), BUT - 0.12, 0.04)
grandpa(BUT + 0.05, NOTONE - 0.1, gain=0.14, start=0, inst='box', strings_on=True, bass=False)
falling(NOTONE + 0.05, ['C4', 'B3'], 0.36, 0.08)
# the newspaper, the statue: the theme with the band; ka-ching; a fanfare as the sheet comes off
theme(NEWS - 0.05, LIPS - 0.1, gain=0.1, start=24, lead='whistle', drums=True)
music.add(ka_ching(), THOUS + 0.25, 0.03)
fanfare(STATUE + 0.1, 0.05)
# My lips are sealed: a sly pluck and a twinkle
for i, n in enumerate(['G4', 'C5']): music.add(pluck(midi(nm(n)), 0.3, 0.5), LIPS + 0.1 + i * 0.3, 0.05)
music.add(twinkle(3136), SEALED + 0.5, 0.045)
# Dad, thirty years ago: the dreamy whoosh, the warm theme on the music box; Now: it falls to single notes
music.add(reverse_swell(0.7), FL - 0.55, 0.035)
grandpa(FL + 0.05, NOW - 0.1, gain=0.15, start=8, inst='box', strings_on=True, bass=False)
music.add(pad([midi(nm(x)) for x in ['D2', 'A2', 'D3', 'F3']], JUST - NOW + 0.3, cutoff=800, a=0.5, r=0.6), NOW, 0.06)
for t, n in ((NOW + 0.3, 'A4'), (PHONE + 0.1, 'F4')): music.add(music_box(midi(nm(n)), 1.6), t, 0.05)
music.add(music_box(midi(nm('D4')), 1.8), PROMISE + 0.2, 0.05)
falling(SAID3 + 0.1, ['A3', 'G3', 'F3'], 0.33, 0.07)
# just me and Grandpa: the warm theme on the piano; one fish nobody has ever caught: the detective tune, hushed
grandpa(JUST - 0.05, ONEFISH - 0.15, gain=0.14, start=16, inst='piano', strings_on=True, bass=True, tempo=0.95)
sneak(ONEFISH - 0.05, GOLDIE - 0.15, gain=0.11, start=0, lead='pizz', drums=None, bass=True, glk=False)
# Old Goldie: a timpani, a low drone; the fin; a hundred years: a shimmer; the biggest secret: a twinkle
music.add(timp(55.0, 1.4), GOLDIE - 0.02, 0.11)
music.add(pad([midi(nm(x)) for x in ['A1', 'E2', 'A2', 'C3']], THISSAT - GOLDIE, cutoff=700, a=0.6, r=0.5), GOLDIE, 0.08)
music.add(shimmer(1.6, 1760), HUNDRED, 0.03)
music.add(twinkle(2794), BSECRET + 0.3, 0.05)
# This Saturday, we were going to catch her!: the theme with drums
theme(THISSAT - 0.05, SIX - 0.2, gain=0.1, start=8, lead='whistle', drums=True)
music.add(stab(['D4', 'F#4', 'A4', 'D5'], 0.2), CATCH + 0.02, 0.06)
# six in the morning: still; my line went crazy!: a hit, and the chase is on
music.add(pad([midi(nm(x)) for x in ['E3', 'B3', 'E4']], CRAZY - SIX, cutoff=900, a=0.4, r=0.1), SIX, 0.04)
music.add(timp(73.4, 0.8), CRAZY - 0.02, 0.12)
sneak(CRAZY + 0.05, SNAP - 0.1, gain=0.18, start=17, lead='brass', drums='full', tempo=1.22)
music.add(stab(['A2', 'E3', 'A3', 'C#4'], 0.25, 3000), BOAT - 0.02, 0.07)
music.add(stab(['C3', 'G3', 'C4', 'E4'], 0.18, 3000), NOTAGAIN - 0.02, 0.05)
music.add(timp(65.4, 0.6), UNDER - 0.02, 0.09)
# the line was about to snap: the music drops to a held, high string and a heartbeat
music.add(strings([midi(nm(x)) for x in ['E5', 'B5']], DAD - SNAP, a=0.2, r=0.1), SNAP - 0.1, 0.03)
music.add(heartbeat(), SNAP + 0.15, 0.08); music.add(heartbeat(), SNAP + 0.85, 0.08)
# Dad! In his work suit!: a big hit, the tune again; he jumped!: a riser into Pull!
music.add(timp(87.3, 1.0), DAD - 0.02, 0.12)
music.add(stab(['D3', 'A3', 'D4', 'F#4', 'A4'], 0.3, 3000), DAD - 0.02, 0.07)
sneak(DAD + 0.3, PULL - 0.05, gain=0.17, start=17, lead='brass', drums='full', tempo=1.22)
music.add(riser(PULL - DROPPED, 300, 2200), DROPPED, 0.025)
music.add(timp(73.4, 0.8), PULL - 0.02, 0.13)
for i, t in enumerate((THREE + 0.02, w('l20', 2) + 0.02, ONEROD + 0.02)):
    music.add(stab([['D3', 'A3', 'D4'], ['E3', 'B3', 'E4'], ['F#3', 'C#4', 'F#4']][i], 0.2, 3000), t, 0.06)
roll(ONEROD + 0.3, FLYING - 0.05, 0.02, 0.07)
# And Old Goldie came flying out of the water!: the fanfare, a shimmer of gold
fanfare(FLYING - 0.05, 0.07)
music.add(shimmer(2.0, 2093), FLYING + 0.1, 0.04)
# The whole town came running!: Part 15's theme with the band; nobody had ever caught her: a stab, CAUGHT
theme(TOWN - 0.05, EVERY - 0.15, gain=0.11, start=0, lead='whistle', drums=True)
music.add(stab(['G3', 'B3', 'D4', 'G4'], 0.35, 3000), CAUGHT + 0.02, 0.06)
# Everybody wanted to hear: a held question; Goldie looked right at me... and said...: a heartbeat, then nothing
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3']], SAIDG - EVERY + 0.3, cutoff=900, a=0.8, r=0.5), EVERY, 0.05)
for i in range(int((SAIDG + 0.3 - LOOKED) / 0.75)): music.add(heartbeat(), LOOKED + i * 0.75, 0.07)
music.add(riser(SAIDG - LOOKED + 0.2, 200, 1400), LOOKED, 0.015)
# Your grandpa has never caught a single fish.: silence; a record scratch after it
music.add(record_scratch(0.45), FISH_E + 0.02, 0.05)
# Forty years. He's never even used a hook.: a sly pizzicato
sneak(FORTYY - 0.05, WELOOK - 0.1, gain=0.1, start=9, lead='pizz', drums=None, bass=False, glk=False)
# There was no hook.: a shimmer, the music box; There never was.: a warm chord blooms
music.add(shimmer(1.6, 2637), NOHOOK - 0.1, 0.04)
for i, n in enumerate(['A5', 'F5', 'D5']): music.add(music_box(midi(nm(n)), 1.4), NOHOOK + 0.2 + i * 0.3, 0.05)
bloom(NEVERWAS + 0.1, ['D3', 'F3', 'A3', 'D4', 'F4'], 2.6, 0.05)
# I never came here for the fish...: the warm theme in full on the piano
grandpa(IG - 0.1, DADQ - 0.15, gain=0.18, start=0, inst='piano', strings_on=True, bass=True, tempo=0.92)
# Dad didn't say anything for a long time: a held chord; Next Saturday.: it blooms
music.add(pad([midi(nm(x)) for x in ['C3', 'G3', 'C4', 'E4']], NEXT2 - DADQ, cutoff=1000, a=0.6, r=0.3), DADQ, 0.05)
bloom(NEXT2_E + 0.1, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5'], 3.0, 0.07)
# And this time... he meant it.: the warm theme carries the end
grandpa(MEANT - 0.05, GLINE - 0.15, gain=0.17, start=16, inst='piano', strings_on=True, bass=True, tempo=0.95)
music.add(twinkle(3136), WINK + 0.35, 0.05)
# And Grandpa's line? Go back and look.: the music box; the bell for the loop
music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'A3', 'C#4']], NEVERB - GLINE + 0.2, cutoff=1100, a=0.3, r=0.3), GLINE, 0.05)
music.add(twinkle(2794), LOOK + 0.25, 0.04)
grandpa(NEVERB - 0.05, TAIL, gain=0.15, start=0, inst='box', strings_on=True, bass=False, tempo=1.0)
music.add(town_bell(), TAIL - 0.1, 0.1)
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3', 'C4']], D - TAIL, cutoff=1400, a=0.3, r=1.4), TAIL, 0.05)

# ================= sfx =================
# ambience: the lake at sunrise, birds; water lapping under the pier
amb.add(birds(D, seed=6), 0, 0.024, 0.3)
amb.add(lp(noise(D), 500) * 0.018, 0, 1.0)
for t in (0.6, 5.2, 16.6, 21.6, 40.2, 45.0, 51.4):
    amb.add(_pond, t, 0.035)
# Then you let it go: plop
sfx.add(plop(1), LETGO + 0.35, 0.09)
sfx.add(splash(2), LETGO + 0.4, 0.03)
# the trout whispers, the gust, the wig flies: a whoosh, a boing
sfx.add(wind(1.0, 900), WIG + 0.05, 0.05)
sfx.add(whoosh(0.6), WIG + 0.12, 0.07)
sfx.add(boing(220, 0.5), WIG + 0.55, 0.05)
# Mr. Ortiz on the pier: a little splash of the catfish; the grin: a ding of the spinach
sfx.add(splash(4), CATF + 0.1, 0.03, 0.2)
sfx.add(ding(2349), SPIN + 0.2, 0.025)
# Pickles: a splash, a bark; the cat on the crate: a yowl as it bolts
sfx.add(splash(5), MOUTH - 0.2, 0.05)
sfx.add(_bark, MOUTH + 0.2, 0.04, 0.15)
sfx.add(_yowl, SCARED + 0.1, 0.05, -0.15)
for i in range(5): sfx.add(step_sound(30 + i, False), SCARED + 0.5 + i * 0.12, 0.02, -0.2)
# Grandpa casts: swish, click, plop
sfx.add(_cast, PIER - 0.3, 0.06)
# the newspaper: rustle; the statue: the sheet whips off, a cheer
sfx.add(_paper, NEWS + 0.2, 0.06)
sfx.add(cloth(0.6, 3), STATUE + 0.05, 0.08)
sfx.add(whoosh(0.5), STATUE + 0.1, 0.05)
sfx.add(_cheer[:secs(1.6)], STATUE + 0.4, 0.03)
# My lips are sealed: the zip
sfx.add(_zip, SEALED + 0.05, 0.07)
# the flashback: the whoosh; the phone: a buzz
sfx.add(_flash, FL - 0.25, 0.05)
for i in range(3): sfx.add(glide(180, 180, 0.25, 'saw') * 0.3, PHONE - 0.3 + i * 0.4, 0.02)
# six in the morning: the bobber, still; then the reel screams
sfx.add(plop(3), SIX + 0.4, 0.04)
sfx.add(_reel, CRAZY - 0.05, 0.08)
# the whole boat goes: the rope snaps, the water rushes for the whole chase
sfx.add(thump(4), BOAT + 0.05, 0.06)
sfx.add(_rush, BOAT + 0.1, 0.06)
for k, t in enumerate(np.arange(BOAT + 4.6, PULL + 1.0, 4.4)):
    amb.add(_rush, t, 0.05)
# the swimming lesson: a whistle, kids shrieking and laughing; Not again!: a splash
sfx.add(_whistle, RIGHT - 0.1, 0.04, 0.2)
sfx.add(_kidsg, LESSON + 0.1, 0.05)
sfx.add(_kidsl, NOTAGAIN - 0.2, 0.05, -0.15)
sfx.add(splash(7), NOTAGAIN + 0.3, 0.05)
# Under the bridge: traffic overhead, a whoosh as we shoot under
amb.add(_traffic, UNDER - 0.3, 0.05)
sfx.add(whoosh(0.7), UNDER + 0.1, 0.06)
# about to snap: the line strains
sfx.add(_creak, SNAP - 0.6, 0.08)
# Dad grabs the rod: a thump; the traffic again; he dropped his phone: a plop; and he jumped!: the cannonball
amb.add(_traffic, SEEN - 0.2, 0.04)
sfx.add(thump(6), GRAB + 0.1, 0.05)
sfx.add(plop(5), DROPPED + 0.6, 0.06, 0.15)
sfx.add(_jump, JUMPED + 0.15, 0.09)
# Pull!: the reel cranks; Goldie flies: the big splash
sfx.add(_reel[:secs(1.0)], PULL + 0.05, 0.04)
sfx.add(_splash, FLYING + 0.05, 0.1)
# the town comes running: feet; caught!: the cheer
amb.add(_run, TOWN - 0.1, 0.06)
sfx.add(_cheer, CAUGHT + 0.15, 0.06)
amb.add(clap_burst(2.0, 3), CAUGHT + 0.4, 0.025)
# everybody wants to hear: the murmur, then hush
amb.add(_murmur[:secs(LOOKED - EVERY + 0.2)], EVERY, 0.045)
# What?!: the town gasps
sfx.add(_gasp, WHAT - 0.05, 0.06)
# no hook: a hush; the warm part: the lake, birds
amb.add(_pond, WELOOK + 0.5, 0.03)
amb.add(_pond, IG + 1.0, 0.03)
amb.add(_pond, CAMEBACK, 0.03)
# Next Saturday.: aww; the hug: a cheer and claps
sfx.add(_aww, NEXT2_E + 0.15, 0.05)
amb.add(clap_burst(1.6, 5), MEANT + 0.6, 0.025)
# we let Old Goldie go: a splash, a flick of her tail
sfx.add(splash(9), WINK - 0.1, 0.06)
sfx.add(_splash[:secs(1.0)], WINK + 0.4, 0.04)
amb.add(_pond, NOWEVERY + 0.2, 0.035)
amb.add(_pond, GLINE + 0.5, 0.03)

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
