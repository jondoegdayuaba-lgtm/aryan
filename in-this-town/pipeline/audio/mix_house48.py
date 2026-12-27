"""Score + sound design for "In This Town, Part 48: The House That Wouldn't Let Go" (a warm, funny mystery with a heartfelt
turn).

Usage: venv/bin/python audio/mix_house48.py render/ep/house48/build
Writes <build>/mix.wav (48 kHz stereo).
The hook hangs on a quiet, curious pizzicato; the town bell rings under "In this town" and again at the loop. The rule rides
Part 19's sneaky pizzicato theme, light and curious: each memory marble opens with a dreamy whoosh and a glock twinkle (the
tree role a wink, the bathtub a running tap, Sniffles a woof and some digging, Grandma's marble her warm theme on the music
box). The tin-can phone: the counter to 2,190, the warm theme; the can rings (a tinny little bell trill). The move: a low
pad and single music-box notes. Saturday: the truck rumbles in; the house slams its door (a timpani hit), the shutters
slam, the sashes click locked, the attic shutter last; "dun dun" for Finn still inside; muffled banging on the glass. The
town: a murmuring crowd, the mayor's pompous brass and a jangle of two hundred keys, a sad trombone; the ladder clanks,
the window slams in the firefighter's face; Mr. Ortiz's knock on wood; the shutter's BONK, dizzy birds and the crowd
laughing. Grandma's wise line: her theme, quiet. The reveal: a soft sting, the snip in a whooshing flashback, then a
riser into "For us". The knot: a creak and a twinkle; the can's "I lied" over a bare pad; "Me too" blooms. The click, the
door's creak, a warm shimmer, two marble chimes; the memory on the piano with strings; the truck rumbles away; the clock
ticks to eight, the can rings; the bell for the loop.
"""
import ast, hashlib, json, os, subprocess, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/house48/build'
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
sad_trombone, fanfare, dun_dun = _ns['sad_trombone'], _ns['fanfare'], _ns['dun_dun']

# ElevenLabs sound effects: CACHE ONLY. This mix never calls the API; a prompt that is not in audio/.el_sfx is skipped.
CACHE = os.path.join(HERE, '.el_sfx')
MISSING = []
def EL(text, d, tag):
    key = hashlib.sha1(json.dumps([text, round(d, 2), tag, 0.5]).encode()).hexdigest()[:16]
    mp3 = os.path.join(CACHE, key + '.mp3')
    if not os.path.exists(mp3):
        MISSING.append(tag)
        return np.zeros(secs(0.05))
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    x = np.frombuffer(pcm, dtype=np.float32).copy()
    x -= x.mean() if len(x) else 0
    return x / (np.abs(x).max() + 1e-9)

_murmur = fade(EL('a big crowd murmuring excitedly in an outdoor town square, no music', 4.0, 'murmur43'), 0.3, 0.8)
_gasp = fade(EL('a big crowd of people gasping in shock at the same moment, no music', 1.4, 'gasp43'), 0.005, 0.3)
_aww = fade(EL('a crowd of people saying aww softly and warmly together, no music', 1.6, 'aww43'), 0.02, 0.4)
_cheer = fade(EL('a big crowd cheering and clapping loudly outdoors, no music', 3.5, 'cheer43'), 0.05, 0.8)
_laugh = fade(EL('a street full of kids and grown-ups laughing out loud at something funny, short, no music', 2.0, 'laughclouds1'), 0.02, 0.5)
_ooh = fade(EL('a small kids audience going ooooh in surprise, short, no music', 1.4, 'oohodd1'), 0.02, 0.3)
_flash = fade(EL('a soft dreamy magical whoosh with a shimmer, like going back in time to a memory, no music', 1.4, 'flash44'), 0.05, 0.4)
_woof = fade(EL('one happy small dog bark, a single woof, no music', 0.6, 'woof14'), 0.003, 0.15)
_sniff = fade(EL('a dog sniffing the ground eagerly, quick short sniffs, no music', 1.8, 'sniff43'), 0.02, 0.3)
_tap = fade(EL('a bathtub tap turned on, water running and splashing into a bath, no music', 3.0, 'tapg2'), 0.05, 0.5)
_lock = fade(EL('a door lock bolt clicking open, one crisp click, no music', 0.5, 'lockclick42'), 0.002, 0.08)
_door = fade(EL('an old wooden front door slowly creaks open, no music', 1.4, 'door41'), 0.01, 0.3)
_snip = fade(EL('scissors snipping twice, crisp and clean, no music', 0.6, 'snipg2'), 0.002, 0.1)
_bonk = fade(EL('a cartoon BONK, a padded spinning bar smacking someone, hollow comedic hit with a boing, no music', 1.0, 'bonk'), 0.002, 0.2)
_dizzy = fade(EL('cartoon dizzy birds tweeting in a circle after a bonk on the head, no music', 2.5, 'dizzy16'), 0.05, 0.5)
_heart = fade(EL('one strong heartbeat, a deep lub-dub thump, no music', 0.6, 'heart17'), 0.005, 0.15)
_kidslaugh = fade(EL('a few children laughing happily together, short, no music', 1.6, 'kidslaugh42'), 0.02, 0.3)
_creakb = fade(EL('a very loud long creaky squeaky old wooden floorboard, no music', 1.0, 'squeakyboard42'), 0.01, 0.2)
_run = fade(EL('a big crowd of people running fast across grass, lots of footsteps, no music', 3.0, 'run44'), 0.05, 0.4)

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

def lpad(t0, t1, names, gain, cutoff=1000, a=0.6, r=0.8):
    music.add(pad([midi(nm(x)) for x in names], t1 - t0 + r * 0.5, cutoff=cutoff, a=a, r=r), t0, gain)

# ---- made here ----
def can_ring(d=0.8, seed=0):
    """A tin can 'ringing': a small bell trill (two tinny tones alternating fast), bright and a bit buzzy."""
    t = tvec(d)
    out = np.zeros(len(t))
    for k, f in enumerate((1840.0, 2210.0)):
        tone = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.71 * t) + 0.25 * np.sin(2 * np.pi * f * 4.1 * t)
        gate = (np.sin(2 * np.pi * 17 * t + k * np.pi) > 0).astype(float)
        out += tone * lp(gate, 300)
    out = bp(out, 900, 6000) * np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.08)
    out += 0.15 * bp(noise(d), 2500, 5000) * lp((np.sin(2 * np.pi * 34 * t) > 0).astype(float), 200)
    return out / (np.abs(out).max() + 1e-9)

def jangle(d=2.0, seed=0, rate=26):
    """A big ring of keys jangling: lots of small metallic pings and clinks."""
    rng = np.random.default_rng(seed)
    out = np.zeros(secs(d) + secs(0.2))
    n = int(d * rate)
    for _ in range(n):
        f = rng.uniform(2600, 7800); dd = rng.uniform(0.03, 0.09)
        tt = tvec(dd)
        p = (np.sin(2 * np.pi * f * tt) + 0.6 * np.sin(2 * np.pi * f * 1.47 * tt)) * np.exp(-tt * rng.uniform(40, 90))
        s = secs(rng.uniform(0, d)); out[s:s + len(p)] += p * rng.uniform(0.3, 1.0)
    out += 0.15 * hp(noise(len(out) / SR), 5000) * np.repeat(rng.uniform(0, 1, len(out) // 480 + 1), 480)[:len(out)]
    return out / (np.abs(out).max() + 1e-9)

def engine(d=3.0, seed=0, rev=1.0):
    """A friendly truck engine: a low chugging rumble."""
    t = tvec(d)
    f = 34 * rev
    chug = 0.5 + 0.5 * np.sin(2 * np.pi * f / 2 * t)
    x = lp(noise(d), 220) * (0.6 + 0.4 * chug) + 0.5 * np.sin(2 * np.pi * f * t) * chug + 0.2 * np.sin(2 * np.pi * 2 * f * t)
    x = x * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.5)
    return x / (np.abs(x).max() + 1e-9)

def clank(seed=0):
    """A metal ladder rung clank."""
    rng = np.random.default_rng(seed)
    d = 0.35; t = tvec(d)
    x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * dec) for f, dec in ((rng.uniform(820, 980), 14), (rng.uniform(2300, 2600), 22), (rng.uniform(3900, 4300), 30)))
    x = x + 0.5 * hp(noise(d), 1500) * np.exp(-t * 60)
    return x / (np.abs(x).max() + 1e-9)

def knot_creak(d=0.5):
    """String pulled tight into a knot: a quick rising squeak of twine."""
    t = tvec(d)
    f = 500 + 900 * (t / d) ** 1.5
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 40 * t))
    x = bp(x + 0.4 * noise(d), 400, 3000) * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.06)
    return x / (np.abs(x).max() + 1e-9)

def shutter_slam(seed=0):
    """A wooden shutter banging shut: a shorter, lighter slam."""
    x = slam()[:secs(0.7)]
    x = ov(hp(x, 120), knock(True, seed) * 0.6)
    return fade(x, 0.001, 0.15)

def sash_drop():
    """A window sash dropping down fast in its frame: a short sliding swish into a wooden clack."""
    s = fade(bp(noise(0.16), 900, 3500), 0.03, 0.02) * 0.6
    return ov(s, pad_to(knock(True, 3) * 0.8, 0.4, 0.14))

def clock_tick():
    return tick()

# ---- the picture's timeline (matches ep/house48/shots.js) ----
HOOKF = wt('h01', 'fault')
BELL1 = ls('l01')
MARBLE2, GLOW2 = wt('l02', 'marble'), wt('l02', 'glowing')
TREE, FINEST = ls('l03'), wt('or0', 'finest')
TUB, BATH = le('or0') + 0.05, wt('l04', 'bathtub')
MY0, MY0E = ls('my0'), le('my0')
DOG, BONE, BURIED, IMM = le('my0') + 0.05, wt('l05', 'bone'), wt('l05', 'buried'), wt('l05', 'immediately')
GMA, SHE6, SILL = ls('l06') + 0.14, wt('l06', 'she'), wt('l06', 'windowsill')
FINN7, TWO7 = ls('l07'), wt('l07', 'two')
L08, EVERY8, RINGS8 = ls('l08'), wt('l08', 'every'), wt('l08', 'rings')
L09, THREE9 = ls('l09'), wt('l09', 'three')
L10, L11, CARE11, L12 = ls('l10'), ls('l11'), wt('l11', 'care'), ls('l12')
L13, TRUCK13, RAN13 = ls('l13'), wt('l13', 'truck'), wt('l13', 'ran')
SLAMW, EVERY14, LOCKED14, WINDOW14, WITH14 = wt('l14', 'slammed'), wt('l14', 'every'), wt('l14', 'locked'), wt('l14', 'window'), wt('l14', 'with')
SL0 = SLAMW - 0.05 + 0.1
SH = [EVERY14 + 0.05 + 0.1, EVERY14 + 0.3 + 0.1, EVERY14 + 0.55 + 0.1]
SA = [LOCKED14 - 0.02 + 0.08, LOCKED14 + 0.22 + 0.08, LOCKED14 + 0.46 + 0.08]
AT = WINDOW14 + 0.12 + 0.1
FN0 = ls('fn0')
L15, MAYOR15, KEY15, TWO15, NOT15, WORKED15 = ls('l15'), wt('l15', 'mayor'), wt('l15', 'key'), wt('l15', 'two'), wt('l15', 'not'), wt('l15', 'worked')
L16, LADDER16, SLAM16 = ls('l16'), wt('l16', 'ladder'), wt('l16', 'slammed')
L17, WOOD17 = ls('l17'), wt('l17', 'wood')
OR1 = ls('or1')
L18, CARE18 = ls('l18'), wt('l18', 'care')
HIT18 = CARE18 - 0.1 + 0.1
L19, TWELVE19 = ls('l19'), wt('l19', 'twelve')
GM0 = ls('gm0')
L21, POINTED, PHONE21 = ls('l21'), wt('l21', 'pointed'), wt('l21', 'phone')
L22, I22, CUT22B = ls('l22'), wt('l22', 'i'), wt('l22', 'cut', 1)
SNIP = CUT22B + 0.05
L23, WAITING, FORUS = ls('l23'), wt('l23', 'waiting'), wt('l23', 'for')
L24, RAN24, TIED, AND24, CAN24 = ls('l24'), wt('l24', 'ran'), wt('l24', 'tied'), wt('l24', 'and'), wt('l24', 'can')
KNOT = AND24 - 0.15
L25, CARE25 = ls('l25'), wt('l25', 'i', 1)
FN1, ME1 = ls('fn1'), wt('fn1', 'me')
CLICK, SWUNG = wt('l26', 'click'), wt('l26', 'swung')
L27, TWO27, ONE27, AND27 = ls('l27'), wt('l27', 'two'), wt('l27', 'one', 1), wt('l27', 'and', 1)
L28, FINNS28, A28 = ls('l28'), wt('l28', "finn's"), wt('l28', 'a')
L29, CLIMB29, COOKIE = ls('l29'), wt('l29', 'climbing'), wt('l29', 'cookie')
LT0, FRIENDS = ls('lt0'), wt('lt0', 'friends')
FN2, AND2 = ls('fn2'), wt('fn2', 'and')
L30, GRANDMA30 = ls('l30'), wt('l30', 'grandma')
L31, EIGHT31, RINGS31 = ls('l31'), wt('l31', 'eight'), wt('l31', 'rings')
L32, HOUSES32, INTOWN = ls('l32'), wt('l32', 'houses'), wt('l32', 'in')
TAIL = D

# ================= music =================
# the hook: a quiet, curious pizzicato under Finn at his window; one low note on "fault"
sneak(0.05, BELL1 - 0.15, gain=0.07, start=0, lead='pizz', drums=None, bass=True, glk=False, tempo=0.95)
lpad(0.05, BELL1, ['D3', 'A3', 'F4'], 0.03, cutoff=900)
music.add(pluck(midi(nm('D2')), 0.7, 0.3), HOOKF + 0.2, 0.06)
# In this town...: the bell, three strikes, the first on "In"
music.add(town_bell(), BELL1 - 0.12, 0.12)
# the rule: the curious theme, light; a glowing marble: a whoosh and a twinkle up the glock
sneak(BELL1 + 0.9, MY0 - 0.1, gain=0.12, start=0, lead='pizz', drums='light', glk=True)
sparkle(GLOW2 - 0.05, ['A5', 'D6', 'F6', 'A6'], 0.08, 0.035)
music.add(twinkle(2794), MARBLE2 + 0.1, 0.04)
music.add(shimmer(1.4, 1760), GLOW2, 0.025)
# the marble scenes: each opens with a soft shimmer; Mr. Ortiz's "finest role" a glock wink
for t0 in (TREE, TUB, DOG, GMA):
    music.add(shimmer(1.2, 2093), t0 - 0.05, 0.025)
music.add(glock(midi(nm('A5')), 1.0), FINEST + 0.15, 0.045)
music.add(glock(midi(nm('D6')), 1.0), FINEST + 0.4, 0.04)
# the mayor's "I would like a different one!": a pompous little brass stab after it
music.add(stab(['D3', 'A3', 'D4', 'F4'], 0.3, 2400), MY0E + 0.02, 0.045)
# Sniffles: a cheeky bass "dun" on "Immediately."
music.add(pluck(midi(nm('D2')), 0.5, 0.3), IMM + 0.75, 0.07)
music.add(glock(midi(nm('A5')), 0.8), IMM + 0.9, 0.03)
# Grandma's marble: her warm theme on the music box; the windowsill twinkle
grandpa(GMA + 0.05, FINN7 - 0.1, gain=0.1, start=0, inst='box', strings_on=False, bass=False)
music.add(twinkle(3136), SILL + 0.3, 0.04)
# Finn and me: the warm theme with strings; the counter to 2,190 ends on a bright ding
grandpa(FINN7 + 0.05, L09 - 0.1, gain=0.12, start=8, inst='box', strings_on=True, bass=True)
bloom(L08 + 0.05, ['F3', 'A3', 'C4', 'F4', 'A4'], L09 - L08, 0.03)
# Then Finn's dad got a new job: the warm theme stops; a low pad; single music-box notes
lpad(L09 + 0.05, L10, ['A2', 'E3', 'A3', 'C4'], 0.045, cutoff=900)
notes([(L09 + 0.4, 'E5'), (THREE9 + 0.2, 'C5'), (THREE9 + 0.9, 'A4')], 0.045)
# the worst thing I've ever said: darker; "I don't even care": a low, sad pluck; three days of nothing
lpad(L10 + 0.05, L13, ['D2', 'A2', 'D3', 'F3'], 0.05, cutoff=750)
notes([(L10 + 0.6, 'D5'), (L11 + 0.2, 'A4'), (CARE11 + 0.6, 'F4'), (L12 + 0.3, 'E4'), (L12 + 0.95, 'D4')], 0.04)
music.add(pluck(midi(nm('D2')), 0.8, 0.25), CARE11 + 0.45, 0.06)
# Saturday: the curious theme again, lighter, with a running beat for Finn
lpad(L13 + 0.05, SLAMW - 0.1, ['C3', 'G3', 'C4', 'E4'], 0.04, cutoff=1200)
sneak(L13 + 0.1, SLAMW - 0.12, gain=0.12, start=9, lead='pizz', drums='light', glk=False, tempo=1.1)
# the house SLAMS: a timpani hit and a brass stab; the slams roll on with a busy pizz; "With Finn still inside!": dun dun
music.add(timp(73.4, 1.0), SL0, 0.1)
music.add(stab(['D3', 'A3', 'D4', 'F4'], 0.35, 2600), SL0, 0.05)
sneak(EVERY14 - 0.05, WITH14 - 0.12, gain=0.14, start=17, lead='pizz', drums='full', tempo=1.25)
dun_dun(WITH14 - 0.05, 0.05)
# Mom! The door won't open!: a tense held note
lpad(FN0, L15, ['D3', 'G#3', 'D4'], 0.04, cutoff=900)
# The whole town came to help: the theme, bouncy; the mayor's pompous brass; "Not one worked": a sad trombone
sneak(L15 + 0.1, L16 - 0.1, gain=0.12, start=0, lead='brass', drums='light', tempo=1.05)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.3, 2800), MAYOR15 + 0.2, 0.045)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.4, 2800), TWO15 + 0.05, 0.04)
sad_trombone(WORKED15 + 0.35, 0.045)
# the fire brigade: the theme climbs with the ladder; SLAM: a hit and a stop
sneak(L16 + 0.05, SLAM16 - 0.05, gain=0.12, start=9, lead='pizz', drums='full', tempo=1.15)
music.add(timp(73.4, 0.8), SLAM16 + 0.02, 0.09)
music.add(stab(['D3', 'A3', 'D4'], 0.25, 2400), SLAM16 + 0.02, 0.04)
# Mr. Ortiz talks to the house: gentle and serious: a warm pad, a few music-box notes
lpad(L17 + 0.05, L18, ['F2', 'C3', 'F3', 'A3'], 0.045, cutoff=1100)
notes([(L17 + 0.6, 'C5'), (WOOD17 + 0.4, 'A4'), (OR1 + 0.4, 'F4'), (OR1 + 1.3, 'G4')], 0.04)
# the house did not care: a pizz tiptoe, then the bonk lands dry; a glock "boing" after
notes([(L18 + 0.1, 'D4'), (L18 + 0.3, 'F4'), (L18 + 0.5, 'A4')], 0.06, 'pizz')
music.add(glock(midi(nm('A5')), 1.0), HIT18 + 0.5, 0.035)
# 112 years: a held, wondering chord
lpad(L19 + 0.05, GM0, ['D3', 'A3', 'D4', 'E4'], 0.045, cutoff=1300)
music.add(strings([midi(nm(x)) for x in ['A4', 'D5']], GM0 - L19, a=0.8, r=0.6), L19 + 0.4, 0.015)
# Grandma: her theme, quiet, on the music box
grandpa(GM0 + 0.05, L21 - 0.05, gain=0.1, start=0, inst='box', strings_on=True, bass=False)
# she pointed up: a rising glock; "at our tin-can phone": two questioning pizz notes
sparkle(POINTED + 0.1, ['D5', 'F5', 'A5', 'D6'], 0.1, 0.035)
notes([(PHONE21 + 0.05, 'A3'), (PHONE21 + 0.4, 'G#3')], 0.07, 'pizz')
# The string was cut. I cut it.: a soft sting, a low minor pad; the flashback: a whoosh and a quiet music box
music.add(sting(57), L22 + 0.25, 0.04)
lpad(L22 + 0.1, L23, ['D2', 'A2', 'D3', 'F3'], 0.05, cutoff=700)
notes([(I22 + 0.2, 'F4'), (CUT22B + 0.7, 'D4')], 0.045)
# The house wasn't keeping Finn. It was waiting. For us.: a riser into a warm bloom
lpad(L23 + 0.05, FORUS, ['A2', 'E3', 'A3', 'C4'], 0.045, cutoff=900)
music.add(riser(FORUS - WAITING + 0.1, 300, 2400), WAITING - 0.1, 0.025)
bloom(FORUS + 0.05, ['F3', 'A3', 'C4', 'F4', 'A4'], L24 - FORUS + 0.3, 0.045)
# I ran up to my room: the theme at a run; TIED!: a twinkle; picked up the can
sneak(L24 + 0.15, CAN24 + 0.3, gain=0.13, start=17, lead='pizz', drums='light', glk=True, tempo=1.2)
music.add(twinkle(2794), KNOT + 0.1, 0.05)
music.add(glock(midi(nm('C6')), 1.0), KNOT + 0.15, 0.035)
# Finn? I lied. I do care.: bare: a soft pad, the music box, one note at a time
lpad(L25 + 0.1, FN1, ['F2', 'C3', 'F3', 'A3'], 0.045, cutoff=900, a=1.0)
notes([(L25 + 0.5, 'A4'), (CARE25 + 0.3, 'C5'), (CARE25 + 1.2, 'F5')], 0.04)
# Me too.: the bloom
bloom(ME1 + 0.25, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5'], CLICK - ME1 + 0.2, 0.045)
# Click. The door swung open.: a warm hit and a shimmer of light
music.add(stab(['F3', 'C4', 'F4', 'A4', 'C5'], 0.5, 3000), CLICK + 0.02, 0.045)
music.add(timp(87.3, 1.2), CLICK + 0.02, 0.07)
music.add(shimmer(2.0, 1760), SWUNG - 0.1, 0.04)
lpad(SWUNG, L27 + 0.5, ['F3', 'C4', 'F4', 'A4'], 0.04, cutoff=1600)
# a memory back: her theme on the music box, two marble twinkles; one for Finn, one for me
grandpa(L27 + 0.1, L28 - 0.05, gain=0.12, start=0, inst='box', strings_on=True, bass=True)
music.add(twinkle(2794), L27 + 0.4, 0.04)
music.add(twinkle(3136), TWO27 + 0.02, 0.05)
music.add(glock(midi(nm('F6')), 1.0), ONE27 + 0.15, 0.03)
music.add(glock(midi(nm('A6')), 1.0), AND27 + 0.2, 0.03)
# the memory: the warm theme on the piano with strings
grandpa(L28 + 0.05, FN2 - 0.1, gain=0.13, start=8, inst='piano', strings_on=True, bass=True)
# climbing over the fence: two cheeky pizz notes; Want to be best friends?: a twinkle and a bloom
notes([(CLIMB29 + 0.1, 'C5'), (CLIMB29 + 0.35, 'E5'), (CLIMB29 + 0.6, 'G5')], 0.035, 'pizz')
music.add(twinkle(3136), FRIENDS + 0.55, 0.04)
# I was the new kid once: the theme, full and warm
grandpa(FN2 + 0.05, L30 - 0.1, gain=0.14, start=16, inst='piano', strings_on=True, bass=True)
bloom(AND2 + 0.1, ['F3', 'A3', 'C4', 'F4', 'A4'], L30 - AND2, 0.03)
# So Finn moved: bittersweet: a soft pad and single notes; Grandma: a warm chord
lpad(L30 + 0.05, GRANDMA30, ['D3', 'A3', 'D4', 'F4'], 0.045, cutoff=1000)
notes([(L30 + 0.5, 'A4'), (L30 + 1.4, 'F4'), (GRANDMA30 - 0.2, 'E4')], 0.04)
bloom(GRANDMA30 + 0.1, ['F3', 'A3', 'C4', 'F4', 'A4'], L31 - GRANDMA30 + 0.3, 0.04)
# every night at eight: the music box, gentle; the can rings: a twinkle and the warm theme for the end
notes([(L31 + 0.3, 'C5'), (EIGHT31 + 0.15, 'F5')], 0.04)
music.add(twinkle(2794), RINGS31 + 0.3, 0.04)
grandpa(RINGS31 + 0.2, INTOWN - 0.05, gain=0.13, start=0, inst='piano', strings_on=True, bass=True)
bloom(HOUSES32, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5'], INTOWN - HOUSES32 + 0.2, 0.035)
# the bell for the loop, and a warm held chord to the end
music.add(town_bell(), INTOWN - 0.12, 0.12)
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3', 'C4']], TAIL - INTOWN, cutoff=1400, a=0.3, r=1.4), INTOWN, 0.045)

# ================= sfx =================
# a sunny street all day: birds, a light breeze; crickets at night (l08, l22's flashback, l31)
amb.add(birds(L08 - 0.2, seed=48), 0.0, 0.018, 0.3)
amb.add(birds(L31 - L09, seed=49), L09, 0.015, -0.3)
amb.add(crickets(L09 - L08 + 0.3, seed=5), L08, 0.02)
amb.add(crickets(TAIL - L31, seed=6), L31, 0.02)
# the hook: Finn's hands on the glass (a few soft bumps)
for k, t in enumerate((0.25, 0.85, 1.6)): sfx.add(glass_knock(k), t, 0.03, 0.2)
# the glowing marble floats out of a neighbour's door
sfx.add(_door, ls('l02') + 0.05, 0.04, 0.2)
sfx.add(ding(2349), MARBLE2 + 0.1, 0.03)
# the marble scenes: a dreamy whoosh in
for t0 in (TREE, TUB, DOG, GMA): sfx.add(_flash, t0 - 0.2, 0.035)
# the bathtub: a running tap
sfx.add(_tap[:secs(1.8)], TUB + 0.3, 0.035, 0.2)
# Sniffles: a woof for his bone; digging (sniffs and dirt); patting the mound for "Immediately"
sfx.add(_woof, BONE + 0.35, 0.07)
sfx.add(_sniff[:secs(1.0)], BURIED - 0.15, 0.04)
for k in range(5): sfx.add(fade(lp(noise(0.12), 1500), 0.005, 0.05), BURIED + 0.05 + k * 0.17, 0.05, (-0.2, 0.2)[k % 2])
for k in range(2): sfx.add(thump(k + 3), IMM - 0.25 + k * 0.22, 0.04)
# the kitchen windowsill: a glass clink
sfx.add(glass_knock(5), SILL + 0.15, 0.025)
# the counter to 2,190
for k in range(24): sfx.add(tickc(2200 + 30 * k), TWO7 + 0.05 + k * 0.07, 0.012)
sfx.add(ding(2349), TWO7 + 1.75, 0.03)
# l08: the can rings at eight
sfx.add(can_ring(0.7), RINGS8 + 0.02, 0.08, -0.2)
# the move: a cardboard box set down
sfx.add(thump(4), L09 + 0.9, 0.035)
sfx.add(cloth(0.4, 3), L09 + 0.7, 0.03)
# Saturday: the truck rumbles in; Finn runs back inside (footsteps up the steps)
sfx.add(engine(3.2, rev=1.0), L13 - 0.1, 0.05, 0.3)
for k in range(6): sfx.add(step_sound(k), RAN13 + 0.05 + k * 0.16, 0.04)
# the house: the big door SLAMS; the shutters slam; the sashes drop and click locked; the attic shutter last
sfx.add(slam(), SL0 - 0.01, 0.3)
sfx.add(_creakb[:secs(0.5)], SL0 + 0.25, 0.02)
for k, t in enumerate(SH): sfx.add(shutter_slam(k), t - 0.01, 0.22, (-0.35, 0.35, 0.0)[k])
for k, t in enumerate(SA):
    sfx.add(sash_drop(), t - 0.12, 0.07, (-0.3, 0.0, 0.3)[k])
    sfx.add(_lock, t + 0.04, 0.15, (-0.3, 0.0, 0.3)[k])
sfx.add(shutter_slam(5), AT - 0.01, 0.24, 0.3)
sfx.add(_gasp, SH[0] + 0.1, 0.035)
# Finn banging on the window
for k in range(6): sfx.add(glass_knock(k + 2), FN0 + 0.05 + k * 0.24, 0.04, 0.1)
# the whole town: a murmur under it all; the mayor's keys jangle; the locks don't turn (clicks)
amb.add(_murmur, L15 - 0.1, 0.03)
amb.add(_murmur, L15 + 3.6, 0.03)
amb.add(_murmur, L16 + 1.0, 0.025)
amb.add(_murmur, L17 + 0.2, 0.02)
amb.add(_murmur, L19 + 0.0, 0.03)
sfx.add(_run[:secs(1.4)], L15 + 0.1, 0.025)
sfx.add(jangle(1.0, 1), KEY15 - 0.25, 0.05, 0.1)
sfx.add(jangle(1.5, 2), TWO15 - 0.1, 0.06, 0.1)
for k in range(4): sfx.add(_lock, NOT15 - 0.35 + k * 0.22, 0.03)
sfx.add(jangle(0.5, 3), WORKED15 + 0.1, 0.035)
# the ladder: clanks up the rungs; the window SLAMS in his face; the crowd "ooh"s; dizzy birds
for k in range(5): sfx.add(clank(k), L16 + 0.3 + k * 0.33, 0.035, 0.3)
sfx.add(shutter_slam(7), SLAM16 + 0.01, 0.26)
sfx.add(_ooh, SLAM16 + 0.3, 0.04)
sfx.add(_dizzy[:secs(1.2)], SLAM16 + 0.4, 0.02)
# Mr. Ortiz: knocks gently on the wood
for k in range(2): sfx.add(knock(False, k), WOOD17 + 0.35 + k * 0.18, 0.04)
# the shutter swings open: whoosh, BONK; dizzy birds; the crowd laughs
sfx.add(whoosh(0.35), HIT18 - 0.25, 0.04)
sfx.add(_bonk, HIT18 - 0.02, 0.18)
sfx.add(_dizzy[:secs(1.6)], HIT18 + 0.35, 0.025)
sfx.add(_laugh, HIT18 + 0.3, 0.04)
sfx.add(shutter_slam(9), HIT18 + 0.82, 0.06)
# the plaque: a little ding on "twelve"
sfx.add(ding(1568), TWELVE19 + 0.3, 0.025)
# the reveal: the cut string's frayed end; the flashback whoosh; the snip; a whoosh back
sfx.add(_flash, I22 - 0.2, 0.035)
sfx.add(_snip, SNIP - 0.08, 0.16)
sfx.add(whoosh(0.4), SNIP + 0.1, 0.025)
sfx.add(_flash, L23 - 0.2, 0.025)
# I ran up to my room: running steps up the stairs; the knot pulled tight; the can lifted off the sill
for k in range(7): sfx.add(step_sound(k + 3), RAN24 + 0.02 + k * 0.12, 0.04)
sfx.add(knot_creak(0.45), KNOT - 0.35, 0.07)
sfx.add(glass_knock(3), CAN24 - 0.25, 0.025)
# the door: click, then the old front door creaks open
sfx.add(_lock, CLICK - 0.02, 0.2)
sfx.add(_door, SWUNG - 0.25, 0.1)
sfx.add(_aww, SWUNG + 0.5, 0.025)
# two marbles float out: chimes
sfx.add(ding(2637), L27 + 0.35, 0.025)
sfx.add(ding(3136), TWO27 + 0.05, 0.03)
# into the marble: the flash
sfx.add(_flash, FINNS28 - 0.3, 0.04)
sfx.add(_flash, A28 - 0.25, 0.03)
# little me over the fence: the fence creaks, a hop down
sfx.add(creak(0.6, 2), CLIMB29 + 0.2, 0.025)
sfx.add(thump(2), CLIMB29 + 1.1, 0.03)
# Finn laughing through the tears
sfx.add(_kidslaugh[:secs(1.2)], AND2 + 0.9, 0.025)
# the truck drives away
sfx.add(engine(3.0, rev=1.25), L30 - 0.1, 0.055, 0.2)
# eight o'clock: the clock ticks over; the can rings
for k in range(5): sfx.add(clock_tick(), L31 + 0.1 + k * 0.17, 0.02)
sfx.add(ding(1047), EIGHT31 + 0.12, 0.03)
sfx.add(can_ring(1.1, 1), RINGS31 - 0.05, 0.09, -0.2)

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
import protect as _pr   # keep every word on top of the bed
_vo = to_st(vo, 0) * 0.92
out = _vo + _pr.protect(out, _vo, SR)
if os.environ.get('STEMS'):
    sf.write(f'{B}/stem_bed.wav', (out - _vo).astype(np.float32), SR)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
if MISSING: print('WARNING: not in the EL cache (skipped):', sorted(set(MISSING)))
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
