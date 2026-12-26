"""Score + sound design for "You Pick What Happens #3: A jellyfish stings Kai" (the cartoon version).

Usage: venv/bin/python audio/mix_pick3.py render/ep/pick3/build
Writes <build>/mix.wav (48 kHz stereo).
A sunny beach under everything (gentle waves, far gulls). Part 15's bright theme opens it while Kai splashes; the
first ZAP stops it dead (an electric zap, a crackle, a stab) and the music tape-stops into the close-up ZAP and the
OW. The jellyfish reveal: a music-box twinkle, a little sad-trombone shrug for "it didn't even mean to". The facts
ride Part 19's curious pizzicato: a hollow bonk for NO BRAIN, a whoosh down the tentacles, a zoom into the lab, three
plinks for the TINY HARPOONS, a spring boing for COILED, a slide down as the skin comes in, a snap and a crash for
FIRE and a rattle of tiny snaps as the whole row fires; a stopwatch tick for the speed chip. The sneaky part: the
sneaky tune, a magnifier whoosh, glints, a ratchet for LOADED. Good news: the theme on a whistle, bobbing plops for the
happy jellies, a twinkle as the red mark fades. "But right now": a tape stop, a held low chord, a heartbeat. The
choice: drum rolls, a whoosh and a pop for each card, a pour for A, a scoop for B. The vote: a ding for the banner,
the theme with drums, a last little bloop from the jellyfish.
No new paid sound effects: everything is synthesized, or comes from the cache under the exact prompts used before.
"""
import ast, hashlib, json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/pick3/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# Part 19's sound effects, instruments and its themes (sneak)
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
theme, dun_dun, sad_trombone = _ns['theme'], _ns['dun_dun'], _ns['sad_trombone']

# cached sound effects only (the exact prompts used before); nothing new is generated
from elsfx import el_sfx, CACHE
def EL(text, d, tag):
    key = hashlib.sha1(json.dumps([text, round(d, 2), tag, 0.5]).encode()).hexdigest()[:16]
    if not os.path.exists(os.path.join(CACHE, key + '.mp3')):
        raise SystemExit(f'not cached, refusing to generate: {tag}')
    return el_sfx(text, d, tag=tag)
_zap = fade(EL('a short sharp electric zap sting, no music', 0.6, 'ypwh_zap'), 0.002, 0.08)
_beach = EL('gentle sea waves on a sandy beach with distant seagulls, outdoor ambience, no music', 20, 'ypwh_beach')
_star = fade(EL('a single bright twinkle star ding, magical sparkle chime, no music', 1.2, 'ding'), 0.003, 0.3)
_bigpop = fade(EL('one big round satisfying cartoon bubble pop, deep and bouncy, no music', 0.8, 'bigpop13'), 0.002, 0.2)
_splash = fade(EL('a big cartoon water splash, a bucket of water hitting someone, no music', 1.0, 'splashg2'), 0.003, 0.2)
_pour = fade(EL('water pouring from a watering can onto leaves, splashing gently, no music', 1.8, 'watermv'), 0.05, 0.4)
_flash = fade(EL('a soft dreamy magical whoosh with a shimmer, like going back in time to a memory, no music', 1.4, 'flash44'), 0.05, 0.4)

def _n(s): return ''.join(ch for ch in s.lower() if ch.isalnum() or ch == "'")
def wt(i, word, n=0):
    for x in L[i]['words']:
        if _n(x['w']) == word:
            if n == 0: return x['s']
            n -= 1
    raise KeyError(f'{word} in {i}')

# ---------------- our own sounds ----------------
def crackle(t0, d=0.5, n=26, gain=0.03, seed=5, lo=1800, hi=7000, pan=0.0):
    """Electric crackle: a spray of tiny sparks."""
    r = np.random.default_rng(seed)
    for _ in range(n):
        L_ = r.uniform(0.004, 0.016)
        c = bp(r.normal(0, 1, secs(L_)), lo, hi) * np.exp(-tvec(L_) * r.uniform(200, 500))
        sfx.add(c / (np.abs(c).max() + 1e-9), t0 + r.uniform(0, d), gain * r.uniform(0.3, 1.0), clamp(pan + r.uniform(-0.4, 0.4), -1, 1))

def buzz(d=0.4, f=110, seed=0):
    """A cartoon electric buzz (a jittery square-ish hum)."""
    r = np.random.default_rng(seed); t = tvec(d)
    ph = np.cumsum(f * (1 + 0.04 * r.normal(0, 1, len(t)).cumsum() / np.sqrt(np.arange(1, len(t) + 1)))) / SR
    x = np.tanh(3 * np.sin(2 * np.pi * ph)) + 0.4 * np.sin(2 * np.pi * ph * 3.01)
    x *= 0.6 + 0.4 * (r.random(len(t)) > 0.35).astype(float)
    x = bp(x, 150, 5000) * np.exp(-t * 2.0)
    return fade(x / (np.abs(x).max() + 1e-9), 0.003, 0.08)

def zap(t, big=1.0, pan=0.0):
    sfx.add(_zap, t - 0.01, 0.07 * big, pan)
    sfx.add(buzz(0.25 + 0.25 * big, 95 + 30 * big, seed=int(t * 10)), t, 0.035 * big, pan)
    crackle(t, 0.3 + 0.3 * big, n=int(14 + 16 * big), gain=0.022 * big, seed=int(t * 7), pan=pan)

def snap():
    """A sharp little snap (a harpoon firing)."""
    t = tvec(0.06)
    x = hp(noise(0.06), 2500) * np.exp(-t * 120) * (1 - np.exp(-t * 3000))
    return ov(x / np.abs(x).max(), pad_to(glide(2600, 900, 0.05, 'sine') * 0.4, 0.06))

def roll(t0, t1, g0=0.02, g1=0.06, rate=0.055):
    """A snare drum roll that swells."""
    t = t0
    while t < t1:
        sfx.add(snare(0.09), t, g0 + (g1 - g0) * clamp((t - t0) / max(0.01, t1 - t0)), 0.1 * np.sin(t * 9))
        t += rate

def zoom(t, big=1.0, pan=0.0):
    """A cutaway: the whoosh and a shimmer."""
    sfx.add(whoosh(0.45 + 0.25 * big), t - 0.12, 0.07 * (0.8 + 0.3 * big), pan)
    music.add(shimmer(0.9 + 0.5 * big, 1760 + 440 * big), t, 0.03 * big)

def crash(d=1.2):
    t = tvec(d)
    x = hp(noise(d), 3000) * np.exp(-t * 3.2) * (1 - np.exp(-t * 400))
    return x / np.abs(x).max()

def bonk():
    """A hollow cartoon bonk (an empty head)."""
    t = tvec(0.5)
    x = np.sin(2 * np.pi * (300 * t + 80 * (1 - np.exp(-t * 20)) / 20)) * np.exp(-t * 9) + 0.5 * np.sin(2 * np.pi * 760 * t) * np.exp(-t * 14)
    return ov(fade(x, 0.002, 0.1), pad_to(bp(noise(0.03), 800, 3000) * np.exp(-tvec(0.03) * 120) * 0.5, 0.5))

def ratchet(n=5, f=2600, gap=0.05):
    return ov(*[pad_to(tickc(f + 120 * k), 0.06 + gap * n, gap * k) for k in range(n)])

def bloop(f0=380, f1=760, d=0.18):
    return fade(glide(f0, f1, d, 'sine') * np.exp(-tvec(d) * 6), 0.004, 0.05)

# ---- the picture's timeline (matches ep/pick3/shots.js) ----
ZAP0 = 0.55
WHEN, ZAPPED, OW = wt('h01', 'when'), wt('h01', 'zapped'), wt('h01', 'ow')
THAT, JELLY, AND1, MEAN = ls('l01'), wt('l01', 'jellyfish'), wt('l01', 'and'), wt('l01', 'mean')
J2, BRAINS, THEIR, TENT, THOUSANDS = ls('l02'), wt('l02', 'brains'), wt('l02', 'their'), wt('l02', 'tentacles'), wt('l02', 'thousands')
HARP, COILED, SPRINGS, TOUCH, ONE = wt('l02', 'harpoons'), wt('l02', 'coiled'), wt('l02', 'springs'), wt('l02', 'touch'), wt('l02', 'one')
FIRE, IN2, LESS, SECOND = wt('l02', 'fire'), wt('l02', 'in', 1), wt('l02', 'less'), wt('l02', 'second')
LAB = THOUSANDS - 0.1
ANDS, SNEAKY, LOTS, STILL, STUCK = ls('l03'), wt('l03', 'sneaky'), wt('l03', 'lots'), wt('l03', 'still'), wt('l03', 'stuck')
LOADED, READY = wt('l03', 'loaded'), wt('l03', 'ready')
GOOD, MOST, MILD, IT, STINGS, RED, FADES = ls('l04'), wt('l04', 'most'), wt('l04', 'mild'), wt('l04', 'it'), wt('l04', 'stings'), wt('l04', 'red'), wt('l04', 'fades')
BUT, R1, R2 = ls('l05'), wt('l05', 'really'), wt('l05', 'really', 1)
SO6, A, Bw = ls('l06'), wt('l06', 'a'), wt('l06', 'b')
VOTE, COMMENT = ls('l07'), wt('l07', 'comment')
END = le('l07') + 0.25
BLOOP = END + 0.9

# ================= music =================
# the hook: Part 15's bouncy theme on bells, with drums, while Kai splashes; the first zap stops it dead
theme(0.03, ZAP0 + 0.02, gain=0.12, start=0, lead='bells', drums=True)
music.add(stab(['C4', 'F#4', 'A#4', 'C5'], 0.3), ZAP0 + 0.01, 0.07)
# "when something zapped his leg": a nervous held chord, a timp; the big zap; OW
music.add(pad([midi(nm(x)) for x in ('D4', 'G#4', 'C5')], OW - ZAP0, cutoff=1800, a=0.15, r=0.3), ZAP0 + 0.1, 0.035)
music.add(timp(55, 1.0), ZAPPED - 0.02, 0.05)
music.add(stab(['D4', 'G#4', 'B4', 'D5'], 0.25), ZAPPED + 0.01, 0.07)
music.add(stab(['C#4', 'G4', 'A#4'], 0.3), OW + 0.01, 0.065)
# the reveal: a music-box twinkle up; "it didn't even mean to": a gentle sad trombone
for i, n in enumerate(['C6', 'E6', 'G6', 'C7']): music.add(music_box(midi(nm(n)), 1.2), JELLY - 0.03 + i * 0.07, 0.04, (-0.2, 0.2)[i % 2])
music.add(pad([midi(nm(x)) for x in ('F4', 'A4', 'C5', 'E5')], AND1 - THAT + 0.2, cutoff=2200, a=0.2, r=0.4), THAT, 0.035)
sad_trombone(MEAN - 0.05, gain=0.05)
# the facts: the curious pizzicato, through the lab
sneak(J2 + 0.05, ANDS - 0.1, gain=0.085, start=0, lead='pizz', drums='light', bass=True, glk=False)
# FIRE: a brass stab and a crash
music.add(stab(['E4', 'G#4', 'B4', 'E5'], 0.25), FIRE - 0.01, 0.06)
# the sneaky part: the sneaky tune, a touch faster; LOADED: a timp and dun dun
sneak(ANDS + 0.05, GOOD - 0.12, gain=0.08, start=8, lead='pizz', drums='light', bass=True, glk=True, tempo=1.06)
music.add(timp(55, 1.4), LOADED - 0.02, 0.04)
dun_dun(READY - 0.05, gain=0.055)
# good news: the theme again, on a whistle, happy
theme(GOOD + 0.05, BUT - 0.1, gain=0.09, start=8, lead='whistle', drums=True)
# but right now: a tape stop, a low held chord, a heartbeat
music.add(tape_stop(0.3), BUT - 0.1, 0.04)
music.add(drone(midi(nm('A2')), SO6 - BUT + 0.1, a=0.3, r=0.3), BUT, 0.045)
music.add(pad([midi(nm(x)) for x in ('A3', 'C4', 'E4')], SO6 - BUT + 0.1, cutoff=900, a=0.5, r=0.3), BUT, 0.03)
for k, t in enumerate(np.arange(BUT + 0.3, SO6 - 0.05, 0.62)):
    sfx.add(heartbeat(), t, 0.05 + 0.012 * k)
# the choice: a thinking tune (bells, no drums) under the drum rolls
theme(A + 0.35, VOTE - 0.1, gain=0.06, start=16, lead='bells', drums=False, strum=False)
# the vote: the theme with drums, bright
theme(VOTE + 0.05, D - 0.4, gain=0.12, start=0, lead='whistle', drums=True)

# ================= sound effects =================
# the hook: Kai splashing (his hands slap the water), the chip pops in
for k, t in enumerate([0.06, 0.3, 0.52]):
    sfx.add(splash(k + 1), t, 0.05, (-0.3, 0.3)[k % 2])
sfx.add(_splash, 0.04, 0.035)
sfx.add(pop(), 0.3, 0.03)
# ZAP: the first sting on his leg
zap(ZAP0, 0.9, 0.15)
sfx.add(_splash, ZAP0 + 0.05, 0.03, 0.1)
# the close-up: a nervous little fizz, then the big ZAP
crackle(WHEN + 0.05, ZAPPED - WHEN - 0.1, n=18, gain=0.012, seed=11)
sfx.add(whoosh(0.3), WHEN - 0.1, 0.04)
zap(ZAPPED, 1.3)
sfx.add(pop(), ZAPPED + 0.03, 0.03)
# OW: he hops (splashes), a boing
sfx.add(whoosh(0.3), OW - 0.12, 0.045)
sfx.add(boing(300, 0.45), OW + 0.03, 0.04, 0.3)
for k, t in enumerate(np.arange(OW + 0.35, AND1, 0.37)):
    sfx.add(splash(10 + k), t, 0.03 if t < THAT else 0.014, -0.25)
# the reveal: the label, a little bloop as it waves; the shrug: a boing, two question-mark squeaks
sfx.add(whoosh(0.3), THAT - 0.1, 0.04)
sfx.add(pop(), JELLY - 0.05, 0.03)
sfx.add(bloop(), JELLY + 0.15, 0.03, 0.1)
sfx.add(pop(), AND1 + 0.05, 0.03)
sfx.add(squeak(1500, 0.12), MEAN - 0.05, 0.018, -0.2); sfx.add(squeak(1350, 0.12), MEAN + 0.15, 0.018, 0.2)
# NO BRAIN: a hollow bonk and the chip
sfx.add(bonk(), BRAINS - 0.15, 0.05)
sfx.add(_bigpop, BRAINS - 0.18, 0.035)
# down the tentacles: a whoosh, the zoom lines rush
sfx.add(whoosh(0.5), THEIR - 0.1, 0.05)
sfx.add(sweep_noise(0.5, 600, 3000), THOUSANDS - 0.45, 0.03)
sfx.add(pop(), TENT, 0.025)
# into the lab: the iris zoom; ZOOM IN; TINY HARPOONS: three plinks and the tag
zoom(LAB, 1.2)
sfx.add(pop(), LAB + 0.12, 0.03)
for k in range(3): music.add(glock(midi(nm(('E6', 'G6', 'B6')[k])), 0.8), HARP + 0.0 + k * 0.06, 0.05, (-0.3, 0, 0.3)[k])
sfx.add(_bigpop, HARP - 0.05, 0.04)
# COILED: one capsule, big; the spring boings
zoom(COILED - 0.05, 0.7)
sfx.add(pop(), COILED + 0.05, 0.025)
sfx.add(boing(170, 0.6), SPRINGS - 0.05, 0.05)
sfx.add(boing(260, 0.4), SPRINGS + 0.2, 0.025)
# TOUCH ONE: the skin comes down (a slide), touches the trigger (a tick), the capsule trembles
sfx.add(whoosh(0.3), TOUCH - 0.12, 0.04)
sfx.add(slide_whistle(900, 450, ONE - TOUCH + 0.1), TOUCH, 0.022)
sfx.add(tickc(3200), ONE + 0.02, 0.03)
crackle(ONE + 0.05, FIRE - ONE - 0.1, n=10, gain=0.01, seed=13, lo=2500, hi=8000)
# FIRE: a snap, a crash, a zap
sfx.add(snap(), FIRE - 0.01, 0.1)
sfx.add(crash(0.9), FIRE, 0.03)
sfx.add(_zap, FIRE, 0.04)
sfx.add(pop(), FIRE + 0.01, 0.03)
# the whole row fires: a rattle of tiny snaps, left to right; the speed chip: a stopwatch click and a ding
sfx.add(whoosh(0.35), IN2 - 0.1, 0.04)
for k in range(30):
    t = IN2 + 0.08 + (-15 + k * 1.03 + 15) * 0.025
    sfx.add(snap(), t, 0.04 * (0.6 + 0.4 * ((k * 7) % 3) / 2), -0.7 + 1.4 * k / 29)
sfx.add(tickc(2400), LESS - 0.12, 0.04); sfx.add(tickc(2700), LESS - 0.02, 0.03)
sfx.add(_bigpop, LESS - 0.1, 0.04)
sfx.add(ding(2093), SECOND, 0.03)
# back on the beach: the sneaky part (a whoosh, the label)
sfx.add(whoosh(0.4), ANDS - 0.12, 0.05)
music.add(_flash, ANDS - 0.15, 0.03)
sfx.add(pop(), SNEAKY - 0.05, 0.03)
# the magnifier on his shin; the harpoons glint
zoom(LOTS - 0.05, 0.9)
for k in range(4): sfx.add(twinkle(2349 + 200 * k), STILL + 0.05 + k * 0.28, 0.018, (-0.3, 0.2, -0.1, 0.3)[k])
sfx.add(pop(), STUCK - 0.05, 0.03)
# LOADED: a ratchet, the tag; ready to fire again: they twitch (crackles)
sfx.add(ratchet(5), LOADED - 0.04, 0.035)
sfx.add(_bigpop, LOADED - 0.02, 0.035)
for k in range(5): sfx.add(twinkle(2637), LOADED + 0.15 + k * 0.17, 0.012, (-0.3, 0.3)[k % 2])
crackle(READY + 0.02, GOOD - READY - 0.15, n=16, gain=0.012, seed=17, lo=2500, hi=8000)
sfx.add(pop(), READY - 0.05, 0.03)
# good news: a bright ding, the label
sfx.add(whoosh(0.3), GOOD - 0.1, 0.04)
sfx.add(ding(1760), GOOD + 0.02, 0.035)
sfx.add(pop(), GOOD + 0.05, 0.025)
# most are mild: the happy jellies bob (plops), the green card
sfx.add(whoosh(0.35), MOST - 0.12, 0.04)
for k, t in enumerate([MOST + 0.1, MOST + 0.4, MOST + 0.75, MOST + 1.0]):
    sfx.add(bloop(330 + 60 * k, 660 + 90 * k, 0.15), t, 0.022, (-0.4, 0.4, -0.2, 0.3)[k])
sfx.add(_bigpop, MILD - 0.22, 0.04)
sfx.add(_star, MILD - 0.1, 0.03)
# it stings (a little zap), goes red (a rising bwomp), then fades (a twinkle down)
sfx.add(whoosh(0.3), IT - 0.12, 0.035)
sfx.add(_zap, STINGS, 0.04)
crackle(STINGS, 0.3, n=12, gain=0.012, seed=19)
sfx.add(pop(), STINGS - 0.02, 0.025)
sfx.add(fade(glide(180, 420, 0.4, 'sine') * 0.8, 0.02, 0.1), RED - 0.02, 0.035)
sfx.add(pop(), RED - 0.02, 0.025)
music.add(shimmer(1.2, 2637), FADES, 0.035)
sfx.add(twinkle(2093), FADES + 0.1, 0.025)
sfx.add(pop(), FADES - 0.02, 0.025)
# but right now it really hurts: OUCH, OUCH (two thumps)
sfx.add(thump(2), R1 + 0.02, 0.05); sfx.add(squeak(900, 0.15), R1 + 0.05, 0.015)
sfx.add(thump(4), R2 + 0.02, 0.06); sfx.add(squeak(820, 0.18), R2 + 0.05, 0.018)
# the choice: he looks from his bottle to the sea (two hmm squeaks), drum roll into card A
sfx.add(whoosh(0.3), SO6 - 0.1, 0.035)
sfx.add(squeak(1300, 0.14), SO6 + 0.08, 0.016, -0.3); sfx.add(squeak(1150, 0.14), SO6 + 0.6, 0.016, 0.3)
roll(SO6 + 0.5, A - 0.04, 0.012, 0.05)
sfx.add(whoosh(0.35), A - 0.08, 0.06, -0.4)
sfx.add(_bigpop, A + 0.28, 0.05, -0.3)
sfx.add(crash(0.9), A - 0.02, 0.02)
# A: he lifts his bottle (a whoosh), the cap pops off, a pour
sfx.add(whoosh(0.3), A + 0.1, 0.035, -0.3)
sfx.add(pop(), A + 0.68, 0.03, -0.2)
sfx.add(_pour[:secs(Bw - A - 0.85)], A + 0.75, 0.03, -0.2)
roll(Bw - 0.5, Bw - 0.04, 0.01, 0.04)
sfx.add(whoosh(0.35), Bw - 0.08, 0.06, 0.4)
sfx.add(_bigpop, Bw + 0.28, 0.05, 0.3)
sfx.add(pop(), Bw + 0.22, 0.03)               # the OR badge
# B: he scoops sea water up in his hands: a splash, little drips
sfx.add(splash(31), Bw + 0.12, 0.04, 0.3)
for k in range(6): sfx.add(drip(900 + 80 * k, seed=k), Bw + 0.6 + k * 0.17, 0.016, 0.3)
# the vote: a ding for the banner, a pop
sfx.add(whoosh(0.35), VOTE - 0.1, 0.04)
sfx.add(ding(1568), COMMENT - 0.05, 0.05)
sfx.add(_star, COMMENT - 0.02, 0.03)
sfx.add(pop(), COMMENT - 0.04, 0.035)
sfx.add(pop(), END, 0.025)                    # the end text
# the jellyfish waves bye: a bloop and a twinkle
sfx.add(bloop(420, 880, 0.2), BLOOP, 0.035, 0.4)
sfx.add(twinkle(2637), BLOOP + 0.12, 0.02, 0.4)

# a sunny beach: gentle waves and far gulls (two passes of the cached ambience, crossfaded); quieter in the lab
bch = _beach if _beach.ndim == 1 else _beach.mean(1)
seg = fade(bch, 1.0, 1.5)
amb.add(seg, 0.0, 0.05)
amb.add(seg, len(seg) / SR - 2.0, 0.05)
ab = amb.buf
lab_g = np.ones(len(ab))
i0, i1 = secs(LAB - 0.2), secs(ANDS - 0.1)
lab_g[i0:i1] = 0.25
r = secs(0.3); lab_g[i0:i0 + r] = np.linspace(1, 0.25, r); lab_g[i1 - r:i1] = np.linspace(0.25, 1, r)
amb.buf = ab * lab_g[:, None] if ab.ndim == 2 else ab * lab_g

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
