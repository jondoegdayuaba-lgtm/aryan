"""Score + sound design for "Can You Beat It? #2: Rising Water" (gaming series, survival; an original game).

Usage: venv/bin/python audio/mix_rise2.py render/ep/rise2/build
Writes <build>/mix.wav (48 kHz stereo).
The sea all the way through (soft waves, gulls of wind), the game's start jingle (which also ends the video, for the
loop), a fanfare for "Welcome to Rising Water!", a low surge every time the water rises, the countdown and GO, then the
bouncy chiptune game theme. Every duck: a pop and a QUACK. The falling stairs crumble and splash. Floor six: the theme
faster, quacks all round. Floor nine: one button = a bonk ("1 of 2"); the music drops out. The ducks: a slow music box.
The bean on floor seven: a heartbeat and a clock. "You came back?": one soft chord. 3-2-1-UP: beeps, a whoosh, the
surge and a big splash. The two buttons: two clicks, a ding, the doors, a fanfare and a cheer. "His name changed": a
glitch and a shimmer. The bean's words: a tender music-box tune; the flash back gets a rewind; "Until you": a warm
swell. "Round two": a snap, a whoosh, the start jingle and the theme again.
"""
import ast, json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/rise2/build'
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

# ---- game sounds (chiptune-ish: square and triangle waves) ----
def sq(f, d, duty=0.5):
    t = tvec(d); ph = (f * t) % 1.0
    return np.where(ph < duty, 1.0, -1.0) * 0.6
def tri(f, d):
    t = tvec(d); ph = (f * t) % 1.0
    return (4 * np.abs(ph - 0.5) - 1)
def note(f, d, wave='sq', a=0.004, r=0.08):
    x = sq(f, d, 0.25) if wave == 'sq' else tri(f, d)
    x = lp(x, 5200)
    return fade(x * np.exp(-tvec(d) * 2.5), a, r)
def blip(f0=380, f1=900, d=0.12):     # a jump
    t = tvec(d); f = f0 * (f1 / f0) ** (t / d); ph = np.cumsum(f) / SR
    return fade(lp(np.where(ph % 1 < 0.5, 1.0, -1.0) * 0.5, 4000), 0.002, 0.03)
def thud(g=1.0):                       # a landing
    t = tvec(0.14); return fade(np.sin(2 * np.pi * 70 * t) * np.exp(-t * 30) * g + lp(noise(0.14), 600) * np.exp(-t * 40) * 0.4, 0.001, 0.02)
def buzzer(d=0.42):                    # a fail
    t = tvec(d); return fade(lp((sq(110, d, 0.5) + sq(116, d, 0.5)) * 0.5, 1800) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 9 * t))), 0.005, 0.05)
def chime(base=784):                   # a respawn
    out = np.zeros(secs(0.6))
    for i, m in enumerate((1, 1.25, 1.5, 2.0)):
        x = note(base * m, 0.22, 'tri'); s = secs(i * 0.06); out[s:s + len(x)] += x * 0.5
    return out
def beep(f=880, d=0.16): return fade(sq(f, d, 0.5) * 0.5, 0.003, 0.03)
def fallwhistle(d=1.6, f0=1400, f1=260):
    return fade(glide(f0, f1, d) * 0.6, 0.02, 0.2)
def jingle(t0, gain=0.06, up=True):    # the game's start jingle
    seq = ['C5', 'E5', 'G5', 'C6'] if up else ['C6', 'G5', 'E5', 'C5']
    for i, n in enumerate(seq): music.add(note(midi(nm(n)), 0.22 if i < 3 else 0.6), t0 + i * 0.09, gain)
    music.add(note(midi(nm('G6')), 0.5, 'tri'), t0 + 0.36, gain * 0.5)
CH = {'C': ['C3', 'G3', 'C4', 'E4'], 'G': ['G2', 'D3', 'G3', 'B3'], 'A': ['A2', 'E3', 'A3', 'C4'], 'F': ['F2', 'C3', 'F3', 'A3']}
MEL = ['E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'C5', 'D5', 'E5', 'G5', 'C6', 'B5', 'A5', 'G5', 'E5', 'G5']
def game(t0, t1, gain=0.08, bpm=150, drums=True, lead=True, prog='CGAF', ofs=0):
    """The game theme: square lead, triangle bass, a kick/snare/hat beat."""
    b = 60 / bpm; t = t0; k = ofs
    while t < t1 - 0.05:
        ch = CH[prog[(k // 8) % len(prog)]]
        if k % 2 == 0: music.add(note(midi(nm(ch[0])), b * 1.8, 'tri') * 0.9, t, gain * 1.1)
        if k % 8 in (0, 3, 6): music.add(note(midi(nm(ch[2])) , b * 0.9, 'sq') * 0.35, t, gain * 0.6, -0.3)
        if lead and k % 2 == 0: music.add(note(midi(nm(MEL[(k // 2) % len(MEL)])), b * 1.6, 'sq'), t, gain * 0.55, 0.15)
        if drums:
            if k % 4 == 0: music.add(soft_kick() if 'soft_kick' in globals() else thud(), t, gain * 1.4)
            if k % 4 == 2: music.add(snare(0.12), t, gain * 0.8)
            music.add(hp(noise(0.04), 6000) * np.exp(-tvec(0.04) * 80), t, gain * 0.25, 0.3)
        t += b / 2; k += 1

def quack(f=330, seed=0):
    """a rubber-duck quack: a buzzy, nasal pitch drop"""
    r = np.random.default_rng(seed); f = f * r.uniform(0.9, 1.12); d = 0.22
    t = tvec(d); fr = f * (1.25 - 0.45 * t / d); ph = np.cumsum(fr) / SR
    x = 2 * (ph - np.floor(ph + 0.5)) + 0.4 * np.sign(np.sin(2 * np.pi * ph * 2))
    x = bp(x, 700, 2600) * np.exp(-t * 7) * 1.6
    return fade(x, 0.004, 0.04)
def squeak(f=1300, d=0.18):
    t = tvec(d); return fade(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.35 * np.sin(t / d * np.pi))) / SR) * 0.5, 0.005, 0.04)
def splash(d=0.9, seed=0, big=1.0):
    r = np.random.default_rng(seed); n = noise(d); t = tvec(d)
    x = bp(n, 400, 5000) * np.exp(-t * (6 / big)) * 0.9 + lp(n, 700) * np.exp(-t * 4) * 0.6
    out = x.copy()
    for k in range(int(8 * big)):
        dp = drip(900 + r.uniform(-300, 600), seed + k); s = secs(0.05 + r.uniform(0, d * 0.7))
        out[s:s + len(dp)] += dp[:len(out) - s] * 0.35
    return fade(out, 0.004, 0.2)
def surge(d=1.4):
    """the water rising: a low swell of rushing water"""
    t = tvec(d); n = noise(d); env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7
    return fade(lp(n, 500) * env * 1.2 + bp(n, 600, 2200) * env * 0.35 + np.sin(2 * np.pi * 48 * t) * env * 0.3, 0.05, 0.3)
def waves(d):
    t = tvec(d); n = noise(d); env = 0.6 + 0.4 * np.sin(2 * np.pi * t / 4.2) ** 2
    return lp(n, 800) * env * 0.5 + bp(n, 1800, 5000) * (0.3 + 0.7 * np.clip(np.sin(2 * np.pi * t / 4.2 + 0.6), 0, 1) ** 3) * 0.12
def crumble(seed=0):
    r = np.random.default_rng(seed); out = np.zeros(secs(0.5))
    th = thud(1.0); out[:len(th)] += th * 0.8
    for k in range(10):
        x = lp(noise(0.04), 2400) * np.exp(-tvec(0.04) * 60); s = secs(r.uniform(0, 0.4)); out[s:s + len(x)] += x * 0.5
    return fade(out, 0.002, 0.1)
def glitch(d=0.35, seed=3):
    r = np.random.default_rng(seed); out = np.zeros(secs(d)); t = 0
    while t < d - 0.03:
        x = sq(r.uniform(200, 1800), 0.03, 0.5) * 0.5; s = secs(t); out[s:s + len(x)] += x[:len(out) - s]; t += r.uniform(0.02, 0.05)
    return fade(out, 0.002, 0.03)
def snap():
    t = tvec(0.08); return fade(bp(noise(0.08), 1800, 7000) * np.exp(-t * 70) * 1.4, 0.001, 0.02)
def click():
    t = tvec(0.06); return fade(bp(noise(0.06), 900, 4000) * np.exp(-t * 90) + np.sin(2 * np.pi * 1600 * t) * np.exp(-t * 80) * 0.5, 0.001, 0.01)
def rewind(d=0.6):
    t = tvec(d); f = 1800 * (0.3 + t / d); ph = np.cumsum(f) / SR
    return fade((np.sin(2 * np.pi * ph) * 0.3 + bp(noise(d), 1200, 6000) * 0.4) * (0.4 + 0.6 * t / d), 0.02, 0.05)
def tender(t0, t1, gain=0.05, bpm=84):
    """a slow music-box tune over warm chords (the bean's words)"""
    seq = ['E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'C5', 'D5', 'E5', 'G5', 'E5', 'D5', 'C5', 'A4', 'C5', 'D5']
    b = 60 / bpm; t = t0; k = 0
    while t < t1 - 0.1:
        music.add(music_box(midi(nm(seq[k % len(seq)])), 1.6), t, gain); t += b; k += 1
    chords = [['C3', 'G3', 'E4'], ['A2', 'E3', 'C4'], ['F2', 'C3', 'A3'], ['G2', 'D3', 'B3']]
    t = t0; k = 0
    while t < t1 - 0.2:
        d = min(b * 4, t1 - t); music.add(pad([midi(nm(x)) for x in chords[k % 4]], d + 0.4, cutoff=1100, a=0.6, r=0.6), t, gain * 0.8); t += b * 4; k += 1

# ---- the picture's timeline (as in ep/rise2/shots.js) ----
TGO = wt('g0', 'go'); TDUCK0 = wt('l02', 'you', 1)
TW, TSEV, TFOUR, TJUST = wt('l06', 'twelve'), wt('l06', 'seven'), wt('l06', 'four'), wt('l06', 'just')
J10 = [16.85, wt('l05', 'jump'), wt('l05', 'jump', 1), wt('l05', 'jump', 2), wt('l05', 'jump', 2) + 0.28]
T12 = ls('l07'); TPR = wt('l07', 'needs')
TJD = wt('l10', 'jumped'); TUP = wt('l11', 'up'); TSAME = wt('l12', 'same'); TOPEN = wt('g1', 'door')
TNAME, TCH = wt('l13', 'name'), wt('l13', 'changed'); TFB = wt('b3', 'the') - 0.04
TUNTIL = wt('b4', 'until'); TREADY = wt('b4', 'ready'); TRESET = wt('b4', 'two') - 0.05
DPOP = [TDUCK0, 13.4, 14.8, 16.6, 17.4, TW, TW + 0.12, TW + 0.25, TSEV, TSEV + 0.1, TSEV + 0.2, TSEV + 0.3, TSEV + 0.38, TFOUR + 0.1]

# ================= music =================
jingle(0.05, 0.06)
music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'A3', 'C4']], ls('g0') - 0.1, cutoff=1100, a=0.5, r=0.4), 0.1, 0.05)
music.add(riser(wt('l01', 'top') - wt('l01', 'only') + 0.2, 250, 2400), wt('l01', 'only'), 0.025)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.3, 3000), wt('l01', 'top'), 0.05)
fanfare(ls('g0') + 0.05, 0.05)
music.add(drone(midi(nm('C2')), 1.4, a=0.2, r=0.3), wt('g0', 'climb') - 0.1, 0.05)
sfx.add(beep(1320, 0.4), TGO, 0.07)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.3, 3000), TGO, 0.06)
game(TGO + 0.05, ls('l05') - 0.05, gain=0.08, bpm=150)
# floor 3: the theme, faster, in a minor key
game(ls('l05'), ls('l06') - 0.05, gain=0.08, bpm=168, prog='AFCG', ofs=8)
# floor 6: faster again
game(ls('l06'), T12 - 0.05, gain=0.08, bpm=176, prog='AFCG', ofs=0)
music.add(note(midi(nm('A3')), 0.6, 'sq'), TJUST, 0.05)
# floor 9: the theme back in C, then out at the press
game(T12, TPR, gain=0.075, bpm=150, ofs=16)
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'D4', 'F4']], ls('l08') - TPR + 0.4, cutoff=1000, a=0.2, r=0.4), TPR + 0.05, 0.05)
# the ducks everywhere: a slow music box
for i, n in enumerate(['E5', 'D5', 'C5', 'A4', 'G4']): music.add(music_box(midi(nm(n)), 1.6), ls('l08') + 0.1 + i * 0.48, 0.05)
music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'C4']], ls('l09') - ls('l08') + 0.3, cutoff=900, a=0.6, r=0.4), ls('l08'), 0.04)
# the bean on floor 7: a heartbeat, a clock; a low drone
music.add(drone(midi(nm('E2')), ls('l10') - ls('l09') + 0.5, a=0.3, r=0.3), ls('l09'), 0.05)
for t in (wt('l09', 'lil') + 0.05, wt('l09', 'two') + 0.05, wt('l09', 'and') + 0.05, wt('l09', 'under')): music.add(heartbeat(), t, 0.07)
for t in np.arange(wt('l09', 'water'), ls('l11'), 0.5): sfx.add(tick(), t, 0.03)
music.add(reverse_swell(0.7), TJD - 0.65, 0.035)
# You came back?: one soft chord
music.add(strings([midi(nm(x)) for x in ['C4', 'E4', 'G4']], 1.2, a=0.3, r=0.5), ls('b2') + 0.05, 0.03)
# 3-2-1-UP
for wd in ('three', 'two', 'one'): sfx.add(beep(660), wt('l11', wd), 0.055)
sfx.add(beep(1320, 0.35), TUP, 0.06)
music.add(stab(['D4', 'F#4', 'A4', 'D5'], 0.3, 3000), TUP, 0.06)
game(TUP + 0.35, ls('g1') - 0.1, gain=0.07, bpm=160, drums=True, ofs=24)
# the doors: a fanfare; the cheer
fanfare(TOPEN + 0.05, 0.08)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.4, 3000), wt('g1', 'two'), 0.07)
music.add(strings([midi(nm(x)) for x in ['C4', 'G4', 'C5', 'E5']], ls('l13') - wt('g1', 'two') + 0.3, a=0.1, r=0.4), wt('g1', 'two') + 0.05, 0.035)
# his name changed: a glitch, a shimmer
sfx.add(glitch(TCH - TNAME + 0.1), TNAME, 0.05); music.add(shimmer(1.6, 1760), TCH, 0.04)
music.add(stab(['A3', 'C4', 'E4', 'A4'], 0.35, 2600), TCH + 0.02, 0.04)
# the bean's words: a tender tune; the flash back
tender(ls('b3') + 0.1, ls('b4') - 0.1, gain=0.045)
sfx.add(rewind(0.55), TFB - 0.35, 0.03); sfx.add(ding(1568), TFB + 0.35, 0.03)
# Nobody. Until you.: a warm swell
music.add(strings([midi(nm(x)) for x in ['F3', 'C4', 'A4', 'C5']], TREADY - TUNTIL + 0.2, a=0.4, r=0.3), TUNTIL - 0.05, 0.045)
music.add(shimmer(1.4, 2093), TUNTIL + 0.1, 0.03)
# Round two: a snap, a whoosh, the start jingle and the theme
sfx.add(snap(), TRESET - 0.18, 0.12); sfx.add(whoosh(0.5), TRESET - 0.1, 0.05)
jingle(TRESET + 0.05, 0.055)
game(TRESET + 0.5, D - 0.1, gain=0.05, bpm=150, lead=False)

# ================= sfx =================
amb.add(waves(D), 0, 0.03)
amb.add(wind(D, 500), 0, 0.012)
# the line-up chatter; the water rising up to the lobby; GO: a cheer
sfx.add(_kidsl[:secs(1.2)], ls('g0') + 0.3, 0.02)
sfx.add(surge(1.6), wt('g0', 'climb'), 0.06)
sfx.add(_cheer[:secs(1.4)], TGO + 0.05, 0.025)
for k in range(8): sfx.add(step_sound(k, False), TGO + 0.1 + k * 0.12, 0.03)
# my hops up the lobby steps, and the bean's
for k in range(5): sfx.add(blip(), TGO + 0.9 + k * 0.3, 0.03)
TC7 = ls('l03') + 0.1
for k in range(5): sfx.add(blip(), TC7 + k * 0.3, 0.035)
for k in range(5): sfx.add(blip(520, 1200, 0.1), 14.6 + k * 0.42, 0.025)
# Noodle: a trip (thud) and a splash; POOF, a duck, QUACK
sfx.add(thud(1.0), TGO + 0.75, 0.06); sfx.add(splash(0.6, 1, 0.6), TGO + 0.8, 0.03)
sfx.add(surge(1.2), 8.6, 0.05)
sfx.add(pop(), TDUCK0, 0.07); sfx.add(quack(330, 1), TDUCK0 + 0.1, 0.09); sfx.add(quack(330, 2), TDUCK0 + 0.35, 0.08)
# the bean splashing through the water (tiny feet)
for t in np.arange(9.2, 14.6, 0.32): sfx.add(splash(0.3, int(t * 10), 0.3), t, 0.012)
# more ducks as the water rises (pops and quacks)
for i, t in enumerate(DPOP[1:], 1):
    sfx.add(pop(), t, 0.04 if t < ls('l06') else 0.05, ((i % 3) - 1) * 0.5); sfx.add(quack(300 + (i % 4) * 40, i + 5), t + 0.08, 0.05 if t < ls('l06') else 0.06, ((i % 3) - 1) * 0.5)
sfx.add(surge(2.6), ls('l06') + 0.2, 0.05)
sfx.add(pop(), TFOUR + 0.05, 0.05); sfx.add(quack(360, 31), TFOUR + 0.12, 0.06); sfx.add(quack(290, 32), TFOUR + 0.2, 0.06)
# floor 3: the jumps, and every step crumbles and falls into the sea
for k in range(1, 5): sfx.add(blip(), J10[k], 0.04)
sfx.add(blip(), J10[0], 0.035)
for k in range(1, 5):
    sfx.add(crumble(k), J10[k] + 0.2, 0.05); sfx.add(splash(0.9, k + 10, 0.9), J10[k] + 0.95, 0.035)
# floor 9: the last steps, a run; my button: a click and a bonk (1 of 2)
for k in range(2): sfx.add(blip(), T12 + k * 0.3, 0.035)
sfx.add(click(), TPR, 0.07); sfx.add(buzzer(0.3), TPR + 0.08, 0.04)
# the ducks: far quacks
for i, t in enumerate(np.arange(ls('l08') + 0.4, ls('l09'), 0.7)): sfx.add(quack(300 + (i % 3) * 50, 50 + i), t, 0.02, ((i % 3) - 1) * 0.7)
# the water right under the bean: lapping
amb.add(waves(ls('l11') - ls('l09')), ls('l09'), 0.04)
# I jump down: a whoosh and a landing
sfx.add(whoosh(0.5), TJD, 0.05); sfx.add(thud(1.3), TJD + 0.5, 0.1)
# Grab on: a scramble; UP: a whoosh, the surge, a big splash, a landing on floor 8
sfx.add(_kidsg if False else pop(), ls('l11') + 0.4, 0.02)
sfx.add(whoosh(0.6), TUP, 0.07); sfx.add(surge(1.3), TUP - 0.15, 0.08); sfx.add(splash(1.2, 77, 1.6), TUP + 0.05, 0.07)
sfx.add(thud(1.3), TUP + 0.5, 0.09)
# the two buttons: two clicks, a ding; the doors slide (a rumble), a pop of confetti, a cheer
sfx.add(click(), TSAME, 0.08, -0.4); sfx.add(click(), TSAME + 0.02, 0.08, 0.4); sfx.add(ding(2093), TSAME + 0.08, 0.04)
sfx.add(lp(noise(0.8), 700) * np.exp(-tvec(0.8) * 2) * 0.8, TOPEN, 0.05)
sfx.add(pop(), TOPEN + 0.4, 0.06); sfx.add(_cheer, TOPEN + 0.45, 0.035)
amb.add(clap_burst(2.5, 7), TOPEN + 0.7, 0.025)
# the flash back: the water at his feet
for t in np.arange(TFB + 0.1, wt('b3', 'i', 1) - 0.1, 0.5): sfx.add(splash(0.3, int(t * 10), 0.3), t, 0.015)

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
