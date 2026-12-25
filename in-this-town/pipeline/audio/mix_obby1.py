"""Score + sound design for "Can You Beat It? #1: The Sky Obby" (a gaming Short: an original obby, one run).

Usage: venv/bin/python audio/mix_obby1.py render/ep/obby1/build
Writes <build>/mix.wav (48 kHz stereo).
A game sound: a start jingle (it also ends the video, so the loop lands on it), countdown beeps, a bouncy chiptune-style
game theme with drums, a blip on every jump and a thud on every landing. The spinning bar whooshes each time it passes;
"not yet" is a heartbeat and a ticking clock; the lava sizzles. Level 7 goes quiet and windy; every fall is a long
falling whistle; every fail a buzzer and every respawn a chime. "Look at the ground" drops to one note; the shadows get a
shimmer and the theme comes back, a rising note for every invisible block. The ice slides and squeaks. The WIN button:
a big hit, a fanfare, a crowd and confetti. "Hard Mode": a record scratch, a low drone, a trapdoor, a fall... and the
start jingle again.
"""
import ast, json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/obby1/build'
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

# ---- the picture's timeline (as in ep/obby1/shots.js) ----
TGO = wt('g0', 'go'); TNOW = wt('l03', 'now'); TBAR = TNOW + 0.23; TJ5 = wt('l04', 'jump'); LAVA_T0 = TJ5 + 0.25 - 3.0
TJ7 = wt('l07', 'jumped') - 0.02
TF2, TF5, TF12 = wt('l08', 'fail'), wt('l08', 'fail', 1), wt('l08', 'fail', 2)
NOTICED, LOOK = ls('l09'), wt('l09', 'look')
SHAD = ls('l10'); FOLLOW = ls('l11'); TMADE0 = wt('l11', 'followed') - 0.08
L9, TNO, TOK = ls('l12'), wt('l12', 'no'), wt('l12', "i'm")
L10, BUTTON = ls('l13'), wt('l13', 'button')
TPRESS = wt('l14', 'pressed') + 0.2
TCONG = ls('g1'); DID = ls('l15'); THARD = wt('g2', 'hard'); WAIT = ls('l16')
TDROP = wt('l16', 'mode') + 0.12; TLAND = TDROP + 0.95; AGAIN = ls('l17')
# my jumps (start, land), as in the shots' track
J = [(TGO + 0.45, TGO + 0.85), (TGO + 0.85, TGO + 1.25), (TGO + 1.25, TGO + 1.65), (TGO + 1.65, TGO + 2.05), (TGO + 2.05, TGO + 2.5),
     (TNOW, TNOW + 0.5), (TNOW + 1.1, TNOW + 1.45), (TJ5 - 0.05, TJ5 + 0.38)]
P0 = LAVA_T0 + 3.0 + 1.02
J += [(P0, P0 + 0.3), (P0 + 0.52, P0 + 0.82), (P0 + 0.82, P0 + 1.24)]
INVJ = []; t = TMADE0
for i in range(4):
    t0 = t + (0.08 if i else 0); INVJ.append((t0, t0 + 0.42)); t = t0 + 0.42
INVJ.append((t + 0.05, t + 0.45)); TMADE = t + 0.45

# ================= music =================
jingle(0.05, 0.06)
music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'A3', 'C4']], ls('g0') - 0.2, cutoff=1200, a=0.4, r=0.5), 0.1, 0.05)
music.add(riser(ls('g0') - wt('l01', 'today') + 0.1, 250, 2200), wt('l01', 'today') - 0.1, 0.025)
# Welcome to the Sky Obby: a fanfare; the countdown beeps; GO
fanfare(ls('g0') + 0.05, 0.05)
for wd in ('three', 'two', 'one'): sfx.add(beep(660), wt('g0', wd), 0.06)
sfx.add(beep(1320, 0.4), TGO, 0.07)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.3, 3000), TGO, 0.06)
game(TGO + 0.05, TNOW - 2.2, gain=0.085, bpm=150)
# Level 3, "not yet... not yet...": the beat drops out; a ticking clock and a heartbeat; NOW!
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'D4', 'F4']], TNOW - wt('l03', 'not') + 0.4, cutoff=1000, a=0.2, r=0.3), wt('l03', 'not') - 0.2, 0.05)
for t in np.arange(wt('l03', 'not') - 0.3, TNOW, 0.325): sfx.add(tick(), t, 0.025)
music.add(heartbeat(), wt('l03', 'not') + 0.05, 0.07); music.add(heartbeat(), wt('l03', 'not', 1) + 0.05, 0.08)
music.add(stab(['D4', 'F#4', 'A4', 'D5'], 0.25, 3000), TNOW, 0.06)
game(TNOW + 0.3, ls('l06') - 0.1, gain=0.085, bpm=156, ofs=16)
# Level 5's countdown: two beeps
for wd in ('three', 'two'): sfx.add(beep(740, 0.12), wt('l04', wd, 1 if wd == 'three' else 0), 0.05)
# Half the players are already gone: three falling whistles far off
for i, t in enumerate((ls('l05') + 0.1, ls('l05') + 0.35, ls('l05') + 0.6)): sfx.add(fallwhistle(1.2, 1500 - i * 150, 300), t, 0.025, (-0.5, 0.4, 0.0)[i])
# Level 7: the music goes quiet and low; wind
music.add(pad([midi(nm(x)) for x in ['E2', 'B2', 'E3', 'G3']], TJ7 - ls('l06') + 0.4, cutoff=900, a=0.6, r=0.4), ls('l06'), 0.06)
music.add(shimmer(1.4, 1320), wt('l06', "it's") + 0.05, 0.03)
music.add(reverse_swell(0.8), TJ7 - 0.75, 0.03)
# the fall: the long falling whistle; a sad note
sfx.add(fallwhistle(2.0, 1500, 220), TJ7 + 0.4, 0.05)
music.add(note(midi(nm('C3')), 0.8, 'sq'), wt('l07', 'down') + 0.1, 0.05)
# the fails: a buzzer each, a respawn chime, quick falls; the theme comes back, grumpier (in A minor), then stops
for t in (TF2, TF5, TF12): sfx.add(buzzer(), t - 0.1, 0.05); sfx.add(chime(784), t - 0.08, 0.04)
for t in (TF2 + 0.5, TF5 + 0.5): sfx.add(fallwhistle(0.9, 1300, 400), t, 0.035)
game(TF2 - 0.1, NOTICED - 0.1, gain=0.07, bpm=150, prog='AFCG', ofs=0)
# And then I noticed something: one note; Look at the ground: a reverse swell
music.add(music_box(midi(nm('E5')), 1.8), NOTICED + 0.6, 0.05)
music.add(pad([midi(nm(x)) for x in ['C3', 'G3', 'C4', 'E4']], SHAD - NOTICED, cutoff=900, a=0.6, r=0.2), NOTICED + 0.2, 0.04)
music.add(reverse_swell(0.9), SHAD - 0.85, 0.04)
# Shadows!: a shimmer, a stab, a ding; the theme comes back
music.add(shimmer(1.6, 2093), SHAD, 0.05)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.3, 3000), SHAD + 0.05, 0.07)
sfx.add(ding(2093), SHAD + 0.15, 0.03)
game(wt('l10', 'the') - 0.05, FOLLOW - 0.1, gain=0.06, bpm=150, drums=False, ofs=8)
# following the shadows: a rising note on every invisible block
for i, (a, b) in enumerate(INVJ[:4]): music.add(note(midi(nm(['C5', 'E5', 'G5', 'C6'][i])), 0.4, 'tri'), b, 0.07); sfx.add(blip(420 + i * 60, 1000 + i * 120), a, 0.035)
game(FOLLOW, TMADE - 0.05, gain=0.06, bpm=150, lead=False, ofs=0)
# ...and I made it!: a fanfare
fanfare(TMADE - 0.05, 0.06); jingle(TMADE + 0.05, 0.05)
# Level 9: ice: the theme, light; No no no!: it stops; a scramble; I'm okay: a relieved chord
game(L9 + 0.1, TNO - 0.1, gain=0.075, bpm=160, ofs=16)
music.add(strings([midi(nm(x)) for x in ['E4', 'B4', 'E5']], TOK - TNO + 0.2, a=0.1, r=0.1), TNO - 0.05, 0.03)
for k in range(6): music.add(note(midi(nm(['E5', 'D#5', 'E5', 'D#5', 'E5', 'F5'][k])), 0.12, 'sq'), TNO + k * 0.13, 0.03)
music.add(stab(['G3', 'C4', 'E4', 'G4'], 0.4, 3000), TOK + 0.05, 0.05)
game(TOK + 0.5, L10 - 0.05, gain=0.075, bpm=160, ofs=24)
# Level 10: a big chord; a heartbeat; I pressed it: a hit
music.add(strings([midi(nm(x)) for x in ['C3', 'G3', 'C4', 'E4', 'G4']], TPRESS - L10, a=0.6, r=0.2), L10, 0.05)
music.add(shimmer(1.8, 1760), L10 + 0.1, 0.035)
music.add(heartbeat(), BUTTON - 0.1, 0.07); music.add(heartbeat(), BUTTON + 0.6, 0.08)
music.add(timp(65.4, 1.2), TPRESS, 0.14)
# Congratulations!: the fanfare, the theme with full drums
fanfare(TCONG - 0.02, 0.08)
game(TCONG + 0.6, THARD - 0.6, gain=0.09, bpm=150, ofs=0)
# Now try... Hard Mode.: a record scratch, the music dies; a low drone; dun dun
music.add(record_scratch(0.35), THARD - 0.55, 0.05)
music.add(drone(midi(nm('C2')), TLAND - THARD + 0.4, a=0.2, r=0.3), THARD - 0.1, 0.06)
dun_dun(THARD + 0.05, 0.06)
# the trapdoor, the fall... Level one... again: the start jingle
sfx.add(creak(0.5, 3), TDROP - 0.1, 0.04); sfx.add(slam(), TDROP + 0.05, 0.05)
sfx.add(fallwhistle(0.9, 1600, 300), TDROP + 0.1, 0.05)
sfx.add(thud(1.4), TLAND, 0.14)
sad_trombone(AGAIN + 0.6, 0.035)
jingle(D - 1.35, 0.055)

# ================= sfx =================
amb.add(wind(D, 400), 0, 0.012)
amb.add(wind(TF12 + 2 - ls('l06'), 600), ls('l06') - 0.2, 0.02)
# the crowd of players at the start; a cheer on GO
sfx.add(_kidsl[:secs(1.2)], ls('g0') + 0.3, 0.02)
sfx.add(_cheer[:secs(1.6)], TGO + 0.05, 0.03)
for a, b in J: sfx.add(blip(), a, 0.04); sfx.add(thud(), b, 0.06)
for a, b in INVJ[4:]: sfx.add(blip(), a, 0.04); sfx.add(thud(), b, 0.06)
# the spinning bar: a whoosh every time it passes my spot
for t in np.arange(TBAR - 0.65 * 7, TBAR + 0.7, 0.65): sfx.add(whoosh(0.32), t - 0.12, 0.035)
# Jellybean gets swept off: a bonk, a boing, a whistle
sfx.add(boing(260, 0.4), 10.9, 0.04); sfx.add(fallwhistle(1.0, 1200, 300), 11.0, 0.03)
# the lava: on with a sizzle and a glow (every 3 s)
for t in (LAVA_T0, LAVA_T0 + 3.0):
    sfx.add(sizzle(1.0, int(t)), t, 0.04); amb.add(lp(noise(1.0), 200) * 0.4, t, 0.05)
# ZoomZoom goes POOF
sfx.add(pop(), LAVA_T0 + 3.08, 0.06); sfx.add(boing(180, 0.5), LAVA_T0 + 3.1, 0.035)
# Noodle tries the invisible bridge and falls
sfx.add(blip(), wt('l06', 'people') - 0.25, 0.03); sfx.add(fallwhistle(1.2, 1400, 300), wt('l06', 'people') + 0.15, 0.03)
# the fall through the clouds: a soft whoosh
sfx.add(whoosh(0.9), wt('l07', 'down') + 0.3, 0.05)
# the fails: jumps
for t in (TF2 + 0.12, TF5 + 0.12): sfx.add(blip(), t, 0.04)
# the made-it: confetti pop and the players cheering
sfx.add(pop(), TMADE, 0.04); sfx.add(_cheer[:secs(1.6)], TMADE + 0.05, 0.025)
# the ice: a long slide, a squeak and scrambling feet
amb.add(hp(noise(TNO - L9 - 0.4), 2500) * 0.25, L9 + 0.6, 0.03)
sfx.add(glide(1800, 2400, 0.25) * 0.3, TNO - 0.1, 0.025)
for k in range(10): sfx.add(step_sound(k, False), TNO + k * 0.09, 0.03)
# the button: a click; the confetti, a cheer, claps
sfx.add(knock() if 'knock' in globals() else thud(), TPRESS - 0.02, 0.05)
sfx.add(pop(), TCONG + 0.05, 0.05)
sfx.add(_cheer, TCONG + 0.1, 0.05)
amb.add(clap_burst(3.0, 5), TCONG + 0.4, 0.03)
sfx.add(_kidsl[:secs(1.2)], DID + 0.3, 0.03)
# Hard Mode: a gasp from the crowd
sfx.add(_kidsg, WAIT + 0.05, 0.03)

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
