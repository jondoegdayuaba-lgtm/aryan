"""Score + sound design for "In This Town, Part 49: The Goat Who Picked Me" (a slapstick comedy with a warm ending).

Usage: venv/bin/python audio/mix_goat49.py render/ep/goat49/build
Writes <build>/mix.wav (48 kHz stereo).
The hook: a sneaky pizzicato under my face nose to nose with Turnip, a bleat as the kids run, a riser and a hit on "he
picked ME"; the town bell under "In this town". The rule rides a new bouncy F-major "romp" (pizz, glock, oom-pah); the
parrot squawks, the goose honks after the mayor, Grandma's memory gets her warm theme on the music box. Turnip's legend
goes minor and sneaky ("dun dun" on his name), with a chomp for each thing he ate and a sad little toot for the trumpet.
The bedroom: the romp on the music box, a twinkle for Marshmallow, a counter to 47 biscuits; the kitchen at dawn: the
clock. Parade day: the marching drums under the romp in brass; a record scratch kills the music on "the fire station
fence"; CRASH. The chase: the romp at a gallop, full drums, brass stabs on every hit (cake SPLAT, fountain, parrot, the
goose, the mayor, the whole town running). The finish line: the music drops out; the trip, 47 biscuits scattering in the
quiet; the town goes silent. He lies down: a soft warm pad and music-box notes. Dad comes running: the warm theme on the
piano with strings, all the way to the end; the sash CHOMP and the town laughing; the bell again for the loop, a little
button, one soft happy bleat.
"""
import ast, hashlib, json, os, subprocess, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/goat49/build'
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
record_scratch, fanfare, dun_dun = _ns['record_scratch'], _ns['fanfare'], _ns['dun_dun']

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

def cut(x, d, fo=0.15):
    """the first d seconds of a sound, faded out"""
    return fade(x[:secs(d)], 0.003, fo)

# made for this part (cached)
_bleat = fade(EL('a funny goat bleating loudly, one long silly meh-eh-eh bleat, no music', 1.4, 'bleat49'), 0.01, 0.25)
_softbleat = fade(EL('a goat bleating softly and happily, a short gentle meh, no music', 0.9, 'softbleat49'), 0.01, 0.2)
_goose = fade(EL('an angry goose honking loudly several times while chasing someone, no music', 1.6, 'goose49'), 0.01, 0.3)
_fence = fade(EL('a wooden fence being smashed and crashing down, planks splintering and falling, no music', 1.4, 'fence49'), 0.002, 0.3)
_drums = fade(EL('a cheerful marching band snare drum and bass drum playing a parade beat outdoors, no melody', 4.0, 'drums49'), 0.02, 0.6)
_splat = fade(EL('a big cream cake splatting messily onto the floor, a wet comedic splat, no music', 0.8, 'splat49'), 0.002, 0.2)
_biscuits = fade(EL('a pile of small crunchy dog biscuits spilling and scattering across a stone street, no music', 1.2, 'biscuits49'), 0.005, 0.3)
_munch = fade(EL('a goat munching and chewing on cloth happily, crunchy chewing sounds, no music', 1.6, 'munch49'), 0.02, 0.3)
_hooves = fade(EL('a goat hooves clip-clopping fast and unevenly on a stone street, hopping, no music', 2.0, 'hooves49'), 0.02, 0.3)
# from earlier parts (cached)
_murmur = fade(EL('a big crowd murmuring excitedly in an outdoor town square, no music', 4.0, 'murmur43'), 0.3, 0.8)
_gasp = fade(EL('a big crowd of people gasping in shock at the same moment, no music', 1.4, 'gasp43'), 0.005, 0.3)
_aww = fade(EL('a crowd of people saying aww softly and warmly together, no music', 1.6, 'aww43'), 0.02, 0.4)
_cheer = fade(EL('a big crowd cheering and clapping loudly outdoors, no music', 3.5, 'cheer43'), 0.05, 0.8)
_laugh = fade(EL('a street full of kids and grown-ups laughing out loud at something funny, short, no music', 2.0, 'laughclouds1'), 0.02, 0.5)
_flash = fade(EL('a soft dreamy magical whoosh with a shimmer, like going back in time to a memory, no music', 1.4, 'flash44'), 0.05, 0.4)
_woof = fade(EL('one happy small dog bark, a single woof, no music', 0.6, 'woof14'), 0.003, 0.15)
_sniff = fade(EL('a dog sniffing the ground eagerly, quick short sniffs, no music', 1.8, 'sniff43'), 0.02, 0.3)
_kidslaugh = fade(EL('a few children laughing happily together, short, no music', 1.6, 'kidslaugh42'), 0.02, 0.3)
_kidsgasp = fade(EL('a few children gasp in surprise together, short, no music', 0.9, 'kidsgasp42'), 0.005, 0.2)
_run = fade(EL('a big crowd of people running fast across grass, lots of footsteps, no music', 3.0, 'run44'), 0.05, 0.4)
_panic = fade(EL('a crowd of people shrieking playfully and running away fast, footsteps, no music', 2.2, 'panic43'), 0.03, 0.4)
_squawk = fade(EL('a parrot squawking loudly and angrily like an alarm, two loud squawks, no music', 1.4, 'squawk42'), 0.005, 0.2)
_squawkb = fade(EL('a parrot gives one short offended squawk, funny, no music', 0.8, 'squawk42b'), 0.005, 0.15)
_honk = fade(EL('one single loud funny goose honk, close up, no music', 0.8, 'honk11'), 0.005, 0.15)
_chomp = fade(EL('a dog happily chomping a crunchy pizza crust, no music', 1.2, 'chomp17'), 0.005, 0.2)
_crunch = fade(EL('a child takes a big crunchy bite of a cookie, no music', 0.7, 'cookiecrunch40'), 0.003, 0.15)
_splash = fade(EL('a big cartoon water splash, a bucket of water hitting someone, no music', 1.0, 'splashg2'), 0.003, 0.25)
_door = fade(EL('an old wooden front door slowly creaks open, no music', 1.4, 'door41'), 0.01, 0.3)
_munchs = fade(EL('a small tortoise munching crunchy lettuce leaves, slow happy crunching, close up, no music', 2.2, 'munch44'), 0.05, 0.4)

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
# Turnip's romp: a bouncy F-major oom-pah tune, 132 bpm (pizz or brass or music box over plucked bass and chords)
RBEAT = 60 / 132
ROMP = [('C5', .5), ('A4', .5), ('F4', .5), ('A4', .5), ('C5', 1), ('C5', 1),
        ('D5', .5), ('C5', .5), ('A#4', .5), ('A4', .5), ('G4', 2),
        ('A#4', .5), ('G4', .5), ('E4', .5), ('G4', .5), ('A#4', 1), ('A#4', 1),
        ('C5', .5), ('A#4', .5), ('A4', .5), ('G4', .5), ('F4', 2),
        ('A4', .5), ('C5', .5), ('F5', .5), ('C5', .5), ('A4', .5), ('C5', .5), ('F5', 1),
        ('E5', .5), ('D5', .5), ('C5', .5), ('A#4', .5), ('A4', 1), ('G4', 1),
        ('A#4', .5), ('D5', .5), ('A#4', .5), ('G4', .5), ('E4', .5), ('G4', .5), ('C5', 1),
        ('A4', .5), ('G4', .5), ('F4', .5), ('E4', .5), ('F4', 2)]
R_CH = ['F', 'C', 'C', 'F', 'F', 'C', 'C', 'F']

def romp(t0, t1, gain=0.12, start=0, tempo=1.0, lead='pizz', drums='light', bass=True, glk=True, stabs=False):
    bt = RBEAT / tempo
    t, k = t0, start
    while t < t1 - 0.05:
        n, b = ROMP[k % len(ROMP)]
        f = midi(nm(n)); pan = 0.15 if k % 2 else -0.15
        if lead == 'pizz':
            music.add(pluck(f, 0.25, 0.5), t, gain * 0.55, pan)
            if glk and b >= 1: music.add(glock(f * 2, 0.6), t, gain * 0.09, -pan)
        elif lead == 'brass':
            music.add(brass(f, min(b * bt * 0.85, 0.55), 2800), t, gain * 0.32, pan)
            music.add(pluck(f, 0.2, 0.5), t, gain * 0.25, -pan)
            if glk and b >= 1: music.add(glock(f * 2, 0.6), t, gain * 0.06, -pan)
        elif lead == 'box':
            music.add(ov(music_box(f * 2, 1.4) * 0.8, pluck(f, 0.6, 0.3) * 0.3), t, gain * 0.5, pan)
        elif lead == 'clarinet':
            d = min(b * bt * 0.95, 0.9)
            x = lp(np.sign(np.sin(2 * np.pi * f * tvec(d))) * 0.5 + np.sin(2 * np.pi * f * tvec(d)), 1800) * env_adsr(secs(d), 0.02, 0.1, 0.8, 0.06)
            music.add(x, t, gain * 0.22, pan)
        k += 1; t += b * bt
    beat0 = sum(b for _, b in ROMP[:start % len(ROMP)])
    nb = int((t1 - t0) / bt + 0.5)
    for i in range(nb):
        tt = t0 + i * bt
        if tt > t1 - 0.05: break
        ch = CH[R_CH[int((beat0 + i) // 4) % len(R_CH)]]
        if bass and i % 2 == 0:
            music.add(pluck(midi(nm(ch[0 if i % 4 == 0 else 1])), 0.22, 0.3), tt, gain * 0.55)
        if i % 2 == 1:
            for j, x in enumerate(ch[2:]):
                music.add(pluck(midi(nm(x)), 0.14, 0.6), tt + j * 0.008, gain * 0.12, 0.3)
        if stabs and i % 8 == 7:
            music.add(stab(ch[2:], 0.18, 2800), tt + bt / 2, gain * 0.25)
        if drums == 'light':
            if i % 4 == 0: music.add(soft_kick(0.25, 95, 46), tt, gain * 0.3)
            music.add(shaker(), tt + bt / 2, gain * 0.05, -0.3)
        elif drums == 'full':
            if i % 2 == 0: music.add(soft_kick(0.25, 100, 45), tt, gain * 0.5)
            else: music.add(snare(), tt, gain * 0.2, 0.1)
            for h in (0, 1): music.add(shaker(), tt + h * bt / 2, gain * 0.05, -0.3)
        elif drums == 'march':
            if i % 2 == 0: music.add(soft_kick(0.3, 90, 42), tt, gain * 0.4)
            music.add(snare(0.12), tt + bt / 2, gain * 0.1, 0.15)
            if i % 4 == 3:
                for r in range(3): music.add(snare(0.08), tt + bt / 2 + (r + 1) * bt / 8, gain * 0.07, 0.15)

def toot(f0=330, f1=190, d=0.9):
    """a bent trumpet's sad, wobbly little toot (a brass glide down with a flutter)"""
    t = tvec(d)
    f = f0 + (f1 - f0) * (t / d) ** 1.6
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.02 * np.sin(2 * np.pi * 9 * t))) / SR
    x = lp(sps.sawtooth(ph) * 0.7 + np.sin(ph) * 0.3, 1800) * np.minimum(1, t / 0.04) * np.minimum(1, (d - t) / 0.15)
    x = x + 0.12 * bp(noise(d), 800, 2500) * np.minimum(1, t / 0.04) * np.exp(-t * 3)
    return x / (np.abs(x).max() + 1e-9)

def plank(seed=0):
    """one fence plank clattering down"""
    return fade(ov(knock(True, seed) * 0.8, hp(noise(0.12), 800) * np.exp(-tvec(0.12) * 30) * 0.4), 0.001, 0.08)

# ---- the picture's timeline (matches ep/goat49/shots.js) ----
BELL1 = ls('l01')
TODAY0, ME0 = wt('h01', 'today'), wt('h01', 'me')
RAN0 = wt('h01', 'ran')
PETS2, TWELVE2, FOREVER2 = wt('l02', 'pets'), wt('l02', 'twelve'), wt('l02', 'forever')
L03, PR0, OR0, FAN0 = ls('l03'), ls('pr0'), ls('or0'), wt('or0', 'fan')
L04, GOOSE4, FORTY4, EVERY4 = ls('l04'), wt('l04', 'goose'), wt('l04', 'forty-one'), wt('l04', 'every')
MY0, MY0E = ls('my0'), le('my0')
L05, IT5, GM0 = ls('l05'), wt('l05', 'it'), ls('gm0')
L06, TURNIP6 = ls('l06'), wt('l06', 'turnip')
L07, THREE7, THIRTY7, FOUR7, MAIL7, HAT7, TRUMP7 = ls('l07'), wt('l07', 'three'), wt('l07', 'thirty'), wt('l07', 'four'), wt('l07', 'mailboxes'), wt('l07', 'hat'), wt('l07', 'trumpet')
L08, KID8, RUNS8 = ls('l08'), wt('l08', 'kid', 1), wt('l08', 'runs')
L09, PLAN9, MARSH9 = ls('l09'), wt('l09', 'plan'), wt('l09', 'marshmallow')
L10, F47 = ls('l10'), wt('l10', 'forty-seven')
LT0, YOU0 = ls('lt0'), wt('lt0', 'you')
L11, SIX11, BUT11 = ls('l11'), wt('l11', 'six'), wt('l11', 'but')
DD0, CHAMP0 = ls('dd0'), wt('dd0', 'champ')
L12, DRUMS12, WHOLE12, SAW12, TAIL12, STARTED12 = ls('l12'), wt('l12', 'drums'), wt('l12', 'whole'), wt('l12', 'saw'), wt('l12', 'tail'), wt('l12', 'started')
L13, FIRE13, CRASH = ls('l13'), wt('l13', 'fire'), wt('l13', 'crash')
L14, TURNIP14, HOP14 = ls('l14'), wt('l14', 'turnip'), wt('l14', 'hopping')
MY1 = ls('my1')
L15, EVERY15, RAN15B = ls('l15'), wt('l15', 'every'), wt('l15', 'ran', 2)
L16, BAKERY16, CAKE16, FOUNT16, ORTIZ16 = ls('l16'), wt('l16', 'bakery'), wt('l16', 'cake'), wt('l16', 'fountain'), wt('l16', 'ortiz')
PR1 = ls('pr1')
L17, GOOSE17, MAYOR17B, TURNIP17, WHOLE17 = ls('l17'), wt('l17', 'goose'), wt('l17', 'mayor', 1), wt('l17', 'turnip'), wt('l17', 'whole')
L18, LINE18, DAD18, THERE18 = ls('l18'), wt('l18', 'line'), wt('l18', 'dad'), wt('l18', 'there')
L19, TRIP19, F47B, STOOD19 = ls('l19'), wt('l19', 'tripped'), wt('l19', 'forty-seven'), wt('l19', 'stood')
L20 = ls('l20')
L21, HE21, KNEE21 = ls('l21'), wt('l21', 'he', 1), wt('l21', 'knee')
L22, FOLLOW22 = ls('l22'), wt('l22', 'following')
L23, RUNNING23 = ls('l23'), wt('l23', 'running')
L24, DAD24, JUMPED24, LIKE24 = ls('l24'), wt('l24', 'dad'), wt('l24', 'jumped'), wt('l24', 'like')
DD1, CARROT1 = ls('dd1'), wt('dd1', 'carrot')
L25, AND25 = ls('l25'), wt('l25', 'and')
DD2, DD3 = ls('dd2'), ls('dd3')
L26, SIX26, NOT26, CARROT26, EVERY26 = ls('l26'), wt('l26', 'six'), wt('l26', 'not'), wt('l26', 'carrot'), wt('l26', 'every', 1)
L27, TURNIP27 = ls('l27'), wt('l27', 'turnip')
GM1, FAMILY1 = ls('gm1'), wt('gm1', 'family')
L28, BISCUIT28, HE28, SASH28 = ls('l28'), wt('l28', 'biscuit'), wt('l28', 'he'), wt('l28', 'sash')
L29, SIX29 = ls('l29'), wt('l29', 'six')
L30, DONT30, INTOWN = ls('l30'), wt('l30', "don't"), wt('l30', 'in')
TOWN30E = le('l30')
TAIL = D

# ================= music =================
# the hook: a sneaky pizzicato under my face nose to nose with Turnip; it stops on "Today"; a riser; a hit on "ME"
sneak(0.05, TODAY0 - 0.08, gain=0.075, start=0, lead='pizz', drums='light', glk=False, tempo=1.0)
lpad(0.05, TODAY0, ['D3', 'A3', 'F4'], 0.025, cutoff=900)
music.add(riser(ME0 - TODAY0 + 0.05, 300, 2600), TODAY0, 0.03)
music.add(stab(['D3', 'A3', 'D4', 'F4'], 0.3, 2600), ME0 + 0.02, 0.05)
music.add(timp(73.4, 0.8), ME0 + 0.02, 0.07)
# In this town...: the bell, three strikes, the first on "In"
music.add(town_bell(), BELL1 - 0.12, 0.12)
# the rule: Turnip's romp, light and bouncy; a glock sparkle on 312 pets; "Forever" a twinkle and a held chord
romp(BELL1 + 0.85, L04 - 0.05, gain=0.11, start=0, lead='pizz', drums='light')
sparkle(TWELVE2 + 0.25, ['F5', 'A5', 'C6', 'F6'], 0.08, 0.035)
music.add(twinkle(2794), FOREVER2 + 0.1, 0.045)
music.add(shimmer(1.2, 1760), FOREVER2, 0.02)
# the parrot: a glock wink after "fan"
music.add(glock(midi(nm('C6')), 1.0), FAN0 + 0.45, 0.04)
# the mayor and the goose: the romp in brass at a trot; a pompous stab after "Every single day"
romp(L04 + 0.05, L05 - 0.05, gain=0.11, start=16, lead='brass', drums='full', tempo=1.15)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.35, 2600), MY0E + 0.03, 0.05)
# Grandma: her warm theme on the music box; the memory a soft shimmer
grandpa(L05 + 0.05, L06 - 0.05, gain=0.1, start=0, inst='box', strings_on=True, bass=False)
music.add(shimmer(1.2, 2093), IT5 - 0.1, 0.025)
# Turnip: minor and sneaky; "dun dun" on his name; a chomp on each thing he ate; the trumpet's sad toot
dun_dun(TURNIP6 + 0.38, 0.05)
sneak(L07 + 0.05, L08 - 0.05, gain=0.12, start=0, lead='pizz', drums='light', glk=True, tempo=1.05)
music.add(toot(), TRUMP7 + 0.42, 0.06, 0.2)
# every year the kid runs: the theme slows to single sad notes (Turnip's sad face)
lpad(L08 + 0.05, L09, ['D3', 'A3', 'D4', 'F4'], 0.04, cutoff=900)
notes([(L08 + 0.3, 'A4'), (L08 + 1.1, 'F4'), (KID8 + 0.1, 'E4'), (RUNS8 + 0.3, 'D4')], 0.045)
# my plan: the romp on the music box; Marshmallow: a twinkle and a dreamy shimmer; the counter to 47 ends on a ding
romp(L09 + 0.05, LT0 - 0.05, gain=0.1, start=0, lead='box', drums=None, tempo=1.0)
music.add(twinkle(3136), MARSH9 + 0.1, 0.05)
music.add(shimmer(1.6, 1760), MARSH9, 0.03)
romp(LT0 + 0.05, L11 - 0.05, gain=0.08, start=8, lead='pizz', drums=None, tempo=1.0)
# the kitchen at dawn: the warm theme, very soft, on the piano; Dad's wink a twinkle
grandpa(L11 + 0.05, L12 - 0.05, gain=0.09, start=0, inst='piano', strings_on=True, bass=False)
music.add(twinkle(2794), CHAMP0 + 0.25, 0.05)
# parade day: the romp in brass over the marching drums; Marshmallow saw me: a twinkle; she runs: a riser
romp(L12 + 0.05, FIRE13 - 0.2, gain=0.12, start=0, lead='brass', drums='march', tempo=1.0)
music.add(twinkle(3136), SAW12 + 0.3, 0.05)
music.add(riser(FIRE13 - STARTED12, 400, 2400), STARTED12, 0.025)
# "the fire station fence": a record scratch kills the music; a held tense note; CRASH: timpani and brass
music.add(record_scratch(), FIRE13 - 0.22, 0.09)
lpad(FIRE13 + 0.1, CRASH, ['D3', 'G#3', 'D4'], 0.04, cutoff=900)
music.add(timp(73.4, 1.2), CRASH + 0.02, 0.1)
music.add(stab(['D3', 'A3', 'D4', 'F4'], 0.35, 2600), CRASH + 0.02, 0.06)
# Turnip lands, hops at me: tense; "Not again": a brass stab
sneak(L14 + 0.05, MY1 - 0.05, gain=0.12, start=17, lead='pizz', drums='full', glk=False, tempo=1.3)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.3, 2600), le('my1') + 0.02, 0.045)
# THE CHASE: the romp at a gallop, full drums, brass stabs on the beat and on every hit
romp(L15 + 0.05, L18 - 0.1, gain=0.13, start=0, lead='brass', drums='full', tempo=1.45, stabs=True)
for t in (CAKE16 + 0.05, FOUNT16 + 0.1, GOOSE17 + 0.1, MAYOR17B + 0.05, TURNIP17 + 0.05):
    music.add(stab(['F3', 'C4', 'F4', 'A4'], 0.22, 3000), t, 0.05)
music.add(timp(87.3, 0.8), CAKE16 + 0.05, 0.07)
# the finish line: the music drops out on a last stab; one low note for "He wasn't there"
music.add(stab(['F3', 'C4', 'F4', 'A4', 'C5'], 0.5, 3000), LINE18 + 0.05, 0.05)
music.add(pluck(midi(nm('D2')), 1.2, 0.25), THERE18 + 0.1, 0.05)
music.add(music_box(midi(nm('A4')), 1.8), THERE18 + 0.15, 0.03)
# he didn't eat the biscuits: a soft warm pad; music-box notes, one at a time
lpad(L21 + 0.05, L23, ['F2', 'C3', 'F3', 'A3'], 0.04, cutoff=900, a=1.0)
notes([(HE21 + 0.2, 'C5'), (KNEE21 + 0.25, 'A4'), (L22 + 0.5, 'F5'), (FOLLOW22 + 0.25, 'E5')], 0.04)
music.add(twinkle(2794), FOLLOW22 + 0.3, 0.03)
# Dad comes running: the warm theme on the piano with strings, building to the end
grandpa(L23 + 0.05, L25 - 0.05, gain=0.11, start=0, inst='piano', strings_on=True, bass=True)
bloom(DAD24 + 0.05, ['F3', 'A3', 'C4', 'F4', 'A4'], 2.0, 0.035)
# thirty years ago: the music box, a memory
grandpa(L25 + 0.05, DD2 - 0.05, gain=0.1, start=8, inst='box', strings_on=True, bass=False)
lpad(DD2 + 0.02, L26, ['D3', 'A3', 'D4', 'F4'], 0.04, cutoff=1000)
notes([(DD3 + 0.4, 'F4'), (wt('dd3', 'sorry') + 0.1, 'E4')], 0.04)
# every morning: the warm theme again, the romp's little tune on the music box over it
grandpa(L26 + 0.05, L28 - 0.05, gain=0.12, start=16, inst='piano', strings_on=True, bass=True)
music.add(twinkle(3136), FAMILY1 + 0.35, 0.04)
# so I didn't run: a bloom; the sash CHOMP: a brass hit and the romp, happy, to the end
bloom(L28 + 0.02, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5'], 1.6, 0.04)
music.add(stab(['F3', 'C4', 'F4', 'A4', 'C5'], 0.35, 3000), SASH28 + 0.05, 0.05)
grandpa(L29 + 0.05, INTOWN - 0.05, gain=0.12, start=0, inst='piano', strings_on=True, bass=True)
romp(L30 + 0.05, INTOWN - 0.1, gain=0.06, start=32, lead='box', drums=None, bass=False)
# the bell for the loop; the button; a warm held chord to the end
music.add(town_bell(), INTOWN - 0.12, 0.12)
music.add(pluck(midi(nm('C4')), 0.25, 0.5), TOWN30E + 0.12, 0.06)
music.add(ov(pluck(midi(nm('F3')), 0.6, 0.5), pluck(midi(nm('F4')), 0.6, 0.5) * 0.6), TOWN30E + 0.36, 0.07)
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3', 'C4']], TAIL - INTOWN, cutoff=1400, a=0.3, r=1.4), INTOWN, 0.04)

# ================= sfx =================
# outdoors: birds all day; the crowd under the parade (not when the town goes quiet)
amb.add(birds(L09 - 0.2, seed=49), 0.0, 0.016, 0.3)
amb.add(birds(TAIL - L12 + 0.2, seed=50), L12 - 0.1, 0.014, -0.3)
for t in (0.0, 3.6, BELL1 + 2.6, BELL1 + 6.2, BELL1 + 9.8, L04 + 0.5, L12 + 1.0, L12 + 4.4, L15, L15 + 3.6, L16 + 1.0, L17 + 0.3, L18 + 0.3, L23 + 1.0, L24 + 2.5, DD1 + 1.0, L27 + 2.0, L28 + 0.5):
    amb.add(_murmur, t, 0.022)
# the hook: Turnip chewing my sash; the kids who ran; his bleat as they run
sfx.add(cut(_munch, 1.4), 0.15, 0.06)
sfx.add(cut(_munch, 1.2, 0.3), 1.55, 0.05)
for k, t in enumerate((wt('h01', 'every', 1), wt('h01', 'one', 1), RAN0)):
    sfx.add(cut(_hooves, 0.9), t + 0.05, 0.05, (-0.2, 0.2, 0.0)[k])
sfx.add(cut(_kidsgasp, 0.6), wt('h01', 'every', 1) + 0.1, 0.03)
sfx.add(cut(_bleat, 0.95, 0.25), RAN0 + 0.28, 0.08)
sfx.add(_gasp, ME0 + 0.05, 0.025)
# the rule: the crowd cheers the 312 pets; a happy woof in the rows
sfx.add(cut(_cheer, 2.2, 0.6), PETS2 + 0.05, 0.03)
sfx.add(_woof, wt('l01', 'pets') + 0.4, 0.04, -0.3)
# the parrot: a squawk after "Bravo"
sfx.add(_squawkb, PR0 + 0.75, 0.06, 0.2)
# the goose: honking after the mayor round the fountain; one honk on "Every. Single. Day."
sfx.add(_goose, GOOSE4 + 0.3, 0.08, 0.2)
sfx.add(cut(_goose, 1.2), FORTY4 + 0.95, 0.06, -0.2)
sfx.add(_honk, MY0E - 0.15, 0.08)
# Grandma's memory: a dreamy whoosh in; Sir Shelly munching
sfx.add(_flash, IT5 - 0.25, 0.04)
sfx.add(cut(_munchs, 1.2), GM0 + 0.6, 0.025)
# Turnip: a hop and a bleat in his yard; a chomp for the mailboxes, the hat, the trumpet
sfx.add(cut(_hooves, 1.2), THREE7 + 0.05, 0.05)
sfx.add(cut(_bleat, 0.9, 0.3), THIRTY7 + 0.2, 0.04)
sfx.add(_chomp, MAIL7 + 0.15, 0.06)
sfx.add(_chomp, HAT7 + 0.15, 0.055)
sfx.add(cut(_chomp, 0.5), TRUMP7 + 0.1, 0.05)
# the kids who ran (memories): running and a gasp; Turnip's sad little bleat
sfx.add(cut(_kidsgasp, 0.7), L08 + 0.15, 0.03)
sfx.add(cut(_run, 1.2), KID8 + 0.05, 0.025)
sfx.add(cut(_softbleat, 0.7), RUNS8 + 0.35, 0.04)
# the bedroom: biscuits poured into my pockets (a counter), a ding at 47; my sister sniffing; giggles
for k in range(24): sfx.add(tickc(2200 + 30 * k), L10 + 0.3 + k * ((F47 + 0.4 - L10 - 0.3) / 24), 0.012)
sfx.add(ding(2349), F47 + 0.45, 0.03)
sfx.add(cut(_biscuits, 1.0), L10 + 0.2, 0.03)
sfx.add(cut(_sniff, 0.9), LT0 + 0.05, 0.05)
sfx.add(cut(_kidslaugh, 1.4), wt('lt0', 'doggy') + 0.1, 0.04)
# the kitchen at six: the clock ticks; a ding on six; the door; my snore
for k in range(6): sfx.add(tick(), L11 + 0.1 + k * 0.3, 0.02)
sfx.add(ding(1047), SIX11 + 0.1, 0.03)
sfx.add(cut(_door, 1.0), L11 + 1.0, 0.025, 0.3)
# parade day: the marching drums; the town cheers; Marshmallow: aww, a woof
sfx.add(_drums, DRUMS12 - 0.05, 0.14)
sfx.add(cut(_drums, 2.0, 0.6), DRUMS12 + 3.95, 0.09)
sfx.add(_cheer, WHOLE12 + 0.1, 0.035)
sfx.add(cut(_aww, 1.2), SAW12 + 0.35, 0.03)
sfx.add(_woof, TAIL12 + 0.25, 0.07, -0.2)
# the fence: CRASH; planks clatter; the crowd gasps; Turnip bleats
sfx.add(_fence, CRASH - 0.03, 0.28)
sfx.add(slam(), CRASH - 0.02, 0.08)
for k in range(4): sfx.add(plank(k), CRASH + 0.45 + k * 0.17, 0.05, (-0.3, 0.3)[k % 2])
sfx.add(_gasp, CRASH + 0.15, 0.04)
sfx.add(_bleat, CRASH + 0.55, 0.1)
# he lands and hops at me: a thump; hooves on the stone
sfx.add(thump(2), L14 + 0.1, 0.07)
sfx.add(_hooves, HOP14 - 0.1, 0.08)
# the chase: every pet bolts; the crowd shrieks and runs; hooves; the cake SPLAT; the fountain splash; the parrot; the goose
sfx.add(_woof, ls('l15') + 0.2, 0.06)
sfx.add(_panic, EVERY15 + 0.05, 0.05)
sfx.add(cut(_hooves, 1.8), RAN15B + 0.05, 0.07)
sfx.add(whoosh(0.4), RAN15B - 0.05, 0.04)
sfx.add(cut(_hooves, 1.4), BAKERY16 - 0.1, 0.06)
sfx.add(_splat, CAKE16 + 0.05, 0.2)
sfx.add(cut(_kidsgasp, 0.6), CAKE16 + 0.35, 0.03)
sfx.add(_splash, FOUNT16 + 0.05, 0.07)
sfx.add(cut(_hooves, 1.2), ORTIZ16 - 0.4, 0.06)
sfx.add(_squawk, PR1 + 0.6, 0.07, 0.2)
sfx.add(_goose, GOOSE17 + 0.1, 0.08, -0.2)
sfx.add(cut(_bleat, 0.8), TURNIP17 + 0.35, 0.05)
sfx.add(_run, WHOLE17 - 0.1, 0.05)
sfx.add(cut(_panic, 1.5), WHOLE17 + 0.4, 0.03)
# the finish line: I trip (a whoosh, a thump), 47 biscuits scatter; the crowd gasps; then quiet
sfx.add(whoosh(0.35), TRIP19 - 0.15, 0.05)
sfx.add(thump(4), TRIP19 + 0.25, 0.09)
sfx.add(_biscuits, F47B - 0.05, 0.16)
sfx.add(cut(_kidsgasp, 0.8), F47B + 0.3, 0.035)
sfx.add(cut(_hooves, 0.7), STOOD19 - 0.3, 0.04)
amb.add(wind(L23 - L20 + 0.4), L20, 0.01)
# he sniffs a biscuit; a soft happy bleat; he lies down; aww
sfx.add(cut(_sniff, 0.8), L21 + 0.4, 0.04)
sfx.add(_softbleat, wt('l21', 'down') + 0.2, 0.05)
sfx.add(cloth(0.4, 2), wt('l21', 'lay') + 0.1, 0.02)
sfx.add(_aww, KNEE21 + 0.35, 0.03)
# Dad comes running: his footsteps up the street
for k in range(10): sfx.add(step_sound(k), RUNNING23 + 0.05 + k * 0.17, 0.035, 0.2)
# Turnip jumps up and runs to him: a happy bleat, hooves; the crowd goes aww
sfx.add(cut(_bleat, 0.9, 0.3), JUMPED24 + 0.05, 0.06)
sfx.add(cut(_hooves, 1.1), JUMPED24 + 0.3, 0.06)
sfx.add(_aww, LIKE24 + 0.6, 0.035)
sfx.add(cut(_kidslaugh, 1.0), LIKE24 + 0.3, 0.02)
# the carrot: crunch, munch
sfx.add(_crunch, CARROT1 + 0.45, 0.07)
sfx.add(cut(_munch, 1.0), CARROT1 + 0.85, 0.05)
# thirty years ago: a dreamy whoosh in; little Dad runs (footsteps); a whoosh back
sfx.add(_flash, L25 - 0.2, 0.04)
for k in range(7): sfx.add(step_sound(k + 3), AND25 + 0.4 + k * 0.15, 0.03)
sfx.add(_flash, DD2 - 0.3, 0.025)
sfx.add(cut(_munch, 0.9), DD2 + 0.1, 0.03)
# every morning: the clock, the door; birds at dawn; the carrot crunch through the fence
for k in range(5): sfx.add(tick(), L26 + 0.15 + k * 0.3, 0.02)
sfx.add(ding(1047), SIX26 + 0.1, 0.025)
sfx.add(cut(_door, 1.0), L26 + 1.2, 0.025, 0.3)
sfx.add(_crunch, CARROT26 + 0.35, 0.06)
sfx.add(cut(_munch, 1.0), CARROT26 + 0.7, 0.04)
sfx.add(_crunch, EVERY26 + 0.3, 0.04)
# the pen empty: the broken fence creaks
sfx.add(creak(0.8, 3), L27 + 1.4, 0.02)
# a biscuit: crunch; my sash: CHOMP, munch; the town laughs
sfx.add(_crunch, HE28 + 0.15, 0.07)
sfx.add(_chomp, SASH28 - 0.2, 0.08)
sfx.add(cut(_munch, 1.0), SASH28 + 0.1, 0.06)
sfx.add(cut(_laugh, 1.1, 0.35), SASH28 + 0.1, 0.05)
sfx.add(cut(_kidslaugh, 0.9), SASH28 + 0.2, 0.03)
# dawn, two of us at the fence: crunch; a soft bleat
sfx.add(_crunch, SIX29 + 0.3, 0.05)
sfx.add(cut(_softbleat, 0.8), le('l29') - 0.3, 0.045)
# the end: a parade day; hooves; the crowd cheering; one soft happy bleat after "town"
sfx.add(cut(_hooves, 1.6), L30 + 0.1, 0.05)
sfx.add(cut(_cheer, 2.0, 0.6), L30 + 0.2, 0.02)
sfx.add(_softbleat, TOWN30E + 0.55, 0.055)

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
print('MISSING:', sorted(set(MISSING)) if MISSING else 'none')
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
