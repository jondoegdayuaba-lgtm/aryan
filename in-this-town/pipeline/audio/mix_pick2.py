"""Score + sound design for "You Pick What Happens #2: A bee lands on Kai's arm" (the cartoon version).

Usage: venv/bin/python audio/mix_pick2.py render/ep/pick2/build
Writes <build>/mix.wav (48 kHz stereo).
Part 15's bright, bouncy theme opens it (Kai's jam sandwich); a little honeybee buzz follows the bee across the frame
(its pan and loudness follow her path) and stops when she lands. "Don't panic": the music tape-stops into a freeze whoosh
(a reverse swell, a shimmer, an icy crackle) and an icy held pad. The facts ride Part 19's curious pizzicato; every
cutaway gets a zoom whoosh; three plinks for the HOOKS; a rubbery tug for STUCK; a gentle sad trombone for the bee and a
twinkle for her halo. The swat: a rising whoosh, a cartoon slap, an angry buzz; the banana smell is a puff and a boing;
the hive's bees turn (dun dun) and "come help!" is a big funny swarm buzz on a snap zoom. Flowers bring the theme back;
sniffs and a twinkle for the heart eyes. Her walk up his arm: tiny tick footsteps and a heartbeat. The choice: drum rolls,
a whoosh and a pop for each card, a calm chime for B. The vote: a ding for the banner, the theme with drums, and one last
little buzz from the bee.
No new paid sound effects: everything is synthesized, or comes from the cache under the exact prompts used before.
"""
import ast, hashlib, json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/pick2/build'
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
_fly = fade(EL('a cartoon house fly buzzing around in circles, close, no music', 3.0, 'flyg1'), 0.2, 0.4)
_poof = fade(EL('a cartoon puff of smoke with leaves rustling, short, no music', 0.9, 'poof43'), 0.005, 0.2)
_flash = fade(EL('a soft dreamy magical whoosh with a shimmer, like going back in time to a memory, no music', 1.4, 'flash44'), 0.05, 0.4)
_star = fade(EL('a single bright twinkle star ding, magical sparkle chime, no music', 1.2, 'ding'), 0.003, 0.3)
_bigpop = fade(EL('one big round satisfying cartoon bubble pop, deep and bouncy, no music', 0.8, 'bigpop13'), 0.002, 0.2)
_kidsl = fade(EL('a few children laughing happily together, short, no music', 1.6, 'kidslaugh42'), 0.02, 0.3)
_sniff = fade(EL('a dog sniffing the ground eagerly, quick short sniffs, no music', 1.8, 'sniff43'), 0.02, 0.3)

def _n(s): return ''.join(ch for ch in s.lower() if ch.isalnum() or ch == "'")
def wt(i, word, n=0):
    for x in L[i]['words']:
        if _n(x['w']) == word:
            if n == 0: return x['s']
            n -= 1
    raise KeyError(f'{word} in {i}')

# ---------------- our own sounds ----------------
def bee(keys, f0=220, angry=0.0, seed=0, gain=0.04):
    """A honeybee's buzz along a path: keys = [(time, pan, loudness, pitch)]. Pan, loudness and pitch follow the bee."""
    ts = np.array([k[0] for k in keys]); t0, t1 = ts[0], ts[-1]
    d = t1 - t0; t = tvec(d); at = t0 + t
    pan = np.interp(at, ts, [k[1] for k in keys]); g = np.interp(at, ts, [k[2] for k in keys]); pm = np.interp(at, ts, [k[3] for k in keys])
    r = np.random.default_rng(seed)
    f = f0 * pm * (1 + 0.03 * np.sin(2 * np.pi * 5.3 * t + r.uniform(0, 6)) + 0.018 * np.sin(2 * np.pi * 11.7 * t + r.uniform(0, 6)) + 0.12 * angry * np.sin(2 * np.pi * 7.5 * t))
    ph = np.cumsum(f) / SR
    x = (2 * (ph % 1) - 1) + 0.45 * (2 * ((ph * 2 + 0.3) % 1) - 1) + 0.3 * np.sin(2 * np.pi * ph * 3)
    x = bp(x, 180, 3800 + 1500 * angry)
    x *= 0.8 + 0.2 * np.sin(2 * np.pi * (24 + 8 * angry) * t)
    x = fade(x / (np.abs(x).max() + 1e-9) * g, 0.04, 0.08)
    st = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.414
    sfx.add(st, t0, gain)

def swarm(t0, d, n=10, rise=1.0, gain=0.03, seed=3, swell=(0.4, 1.0)):
    r = np.random.default_rng(seed)
    for i in range(n):
        p = r.uniform(-0.8, 0.8); f = r.uniform(170, 310)
        bee([(t0, p, swell[0], 1.0), (t0 + d * 0.5, p * 0.8, (swell[0] + swell[1]) / 2, (1 + rise) / 2), (t0 + d, p * 0.6, swell[1], rise)],
            f0=f, angry=0.3, seed=seed * 31 + i, gain=gain / np.sqrt(n) * 1.6)

def slap():
    t = tvec(0.25)
    x = hp(noise(0.25), 900) * np.exp(-t * 45) * (1 - np.exp(-t * 900))
    return ov(x / np.abs(x).max(), soft_kick(0.2, 160, 60) * 0.7, pad_to(bp(noise(0.06), 2000, 6000) * np.exp(-tvec(0.06) * 60) * 0.4, 0.25, 0.02))

def ice(t0, d=0.7, n=22, gain=0.02, seed=5):
    r = np.random.default_rng(seed)
    for _ in range(n):
        c = hp(r.normal(0, 1, secs(0.012)), 4500) * np.exp(-tvec(0.012) * 300)
        sfx.add(c / (np.abs(c).max() + 1e-9), t0 + r.uniform(0, d), gain * r.uniform(0.3, 1.0), r.uniform(-0.7, 0.7))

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

def gulp():
    return ov(fade(glide(520, 230, 0.16, 'sine'), 0.005, 0.04), pad_to(soft_kick(0.12, 120, 70) * 0.5, 0.2, 0.08))

# ---- the picture's timeline (matches ep/pick2/shots.js) ----
BEE, LANDED, ON = wt('h01', 'bee'), wt('h01', 'landed') + 0.06, wt('h01', 'on')
PANIC, HERES = ls('l01'), wt('l01', "here's")
HONEY, NO, HER, STINGER, HOOKS = ls('l02'), wt('l02', "doesn't"), wt('l02', 'her'), wt('l02', 'stinger'), wt('l02', 'hooks')
SO, STUCK, AND2, SAD, DIES, LAST = wt('l02', 'so'), wt('l02', 'stuck'), wt('l02', 'and'), wt('l02', 'bee'), wt('l02', 'dies'), wt('l02', "it's")
SHE, ATT, WHEN, OUT, LIKE, BAN = ls('l03'), wt('l03', 'attacked'), wt('l03', 'and'), wt('l03', 'out'), wt('l03', 'like'), wt('l03', 'bananas')
THAT, BEES, COME = wt('l03', 'that'), wt('l03', 'bees'), wt('l03', 'come')
MOST, FLW, OR4, SMELLED, JAM = ls('l04'), wt('l04', 'flowers'), wt('l04', 'or'), wt('l04', 'smelled'), wt('l04', 'jam')
BUT, WALK = ls('l05'), wt('l05', 'walking')
SO6, A, Bw, FREEZE, CALM = ls('l06'), wt('l06', 'a'), wt('l06', 'b'), wt('l06', 'freeze'), wt('l06', 'calm')
VOTE, COMMENT = ls('l07'), wt('l07', 'comment')
END = le('l07') + 0.25
BUZZ = END + 0.9
HAND = ATT - 0.35

# ================= music =================
# the hook: Part 15's bouncy theme on bells, with drums
theme(0.05, PANIC - 0.08, gain=0.12, start=0, lead='bells', drums=True)
# the freeze: the tape stops; an icy held chord
music.add(tape_stop(0.4), PANIC - 0.1, 0.05)
music.add(pad([midi(nm(x)) for x in ('E5', 'G#5', 'B5', 'D#6')], HONEY - PANIC + 0.3, cutoff=2600, a=0.25, r=0.5), PANIC, 0.045)
music.add(drone(midi(nm('E3')), HONEY - PANIC + 0.2, a=0.3, r=0.4), PANIC, 0.03)
# the facts: the curious pizzicato
sneak(HONEY + 0.05, AND2 - 0.08, gain=0.085, start=0, lead='pizz', drums='light', bass=True, glk=False)
# the bee dies, gently: a sad trombone, a halo twinkle, then a soft music box for "her very last move"
sad_trombone(DIES - 0.02, gain=0.06)
for i, n in enumerate(['E5', 'C5', 'A4', 'G4', 'C5']):
    music.add(music_box(midi(nm(n)), 1.4), LAST + 0.05 + i * 0.24, 0.05, (-0.25, 0.25)[i % 2])
music.add(pad([midi(nm(x)) for x in ('C4', 'E4', 'G4')], SHE - LAST + 0.2, cutoff=1200, a=0.4, r=0.6), LAST, 0.04)
# fact 2: the pizzicato again, faster; it stops dead on the swat
sneak(SHE + 0.05, ATT - 0.12, gain=0.08, start=8, lead='pizz', drums='light', bass=True, glk=False, tempo=1.08)
# the alarm smell: the sneaky tune on brass, angrier
sneak(WHEN + 0.02, THAT - 0.1, gain=0.075, start=16, lead='brass', drums='light', bass=True, glk=False, tempo=1.12)
# the hive: a timpani rumble, dun dun as the bees turn round
music.add(timp(55, 1.6), THAT - 0.02, 0.05)
dun_dun(BEES - 0.05, gain=0.07)
# "come help!": a brass stab and a crash on the snap zoom
music.add(stab(['D4', 'F#4', 'A4', 'D5'], 0.3), COME - 0.02, 0.07)
sfx.add(crash(1.0), COME - 0.02, 0.03)
# most of the time: the theme again, light and happy
theme(MOST + 0.05, BUT - 0.1, gain=0.09, start=8, lead='whistle', drums=True)
# the tension: a low held note and a heartbeat
music.add(drone(midi(nm('A2')), SO6 - BUT + 0.1, a=0.3, r=0.3), BUT, 0.045)
music.add(pad([midi(nm(x)) for x in ('A3', 'C4', 'E4')], SO6 - BUT + 0.1, cutoff=900, a=0.5, r=0.3), BUT, 0.03)
for k, t in enumerate(np.arange(BUT + 0.3, SO6 - 0.05, 0.62)):
    sfx.add(heartbeat(), t, 0.05 + 0.012 * k)
# the choice: drum rolls under a thinking tune (bells, no drums)
theme(A + 0.35, VOTE - 0.1, gain=0.06, start=16, lead='bells', drums=False, strum=False)
# the vote: the theme with drums, bright
theme(VOTE + 0.05, D - 0.4, gain=0.12, start=0, lead='whistle', drums=True)

# ================= sound effects =================
# the hook: a bite, chewing; the chip pops in
sfx.add(ov(bp(noise(0.12), 600, 3500) * np.exp(-tvec(0.12) * 30), soft_kick(0.1, 140, 80) * 0.3), 0.2, 0.05)
for k in range(4): sfx.add(bp(noise(0.08), 400, 1800) * np.exp(-tvec(0.08) * 35), 0.55 + k * 0.38, 0.018)
sfx.add(pop(), 0.3, 0.035)
# the bee: in from the left, across Kai's face, down to his arm, lands
bee([(1.1, -0.8, 0.25, 1.0), (1.45, -0.45, 0.8, 1.04), (1.65, -0.1, 1.0, 1.0), (1.9, -0.35, 0.75, 0.97), (BEE - 0.05, -0.3, 0.7, 1.0),
     (LANDED - 0.15, -0.15, 0.85, 1.02), (LANDED, -0.1, 0.6, 0.9), (LANDED + 0.3, -0.1, 0.0, 0.6)], f0=230, seed=1, gain=0.05)
sfx.add(plop(2), LANDED, 0.03, -0.1)
# his eyes go huge: a shock sting and a little whoosh
sfx.add(whoosh(0.3), ON - 0.06, 0.05)
music.add(stab(['C4', 'F#4', 'A#4', 'C5'], 0.25), ON + 0.02, 0.06)
sfx.add(boing(320, 0.4), ON + 0.08, 0.03, 0.4)
# time freezes: a reverse swell into a frosty shimmer and an icy crackle
sfx.add(reverse_swell(0.55), PANIC - 0.55, 0.05)
sfx.add(_flash, PANIC - 0.1, 0.05)
music.add(shimmer(1.6, 2637), PANIC, 0.04)
ice(PANIC, 0.8, gain=0.025)
sfx.add(pop(), PANIC + 0.05, 0.03)            # the label
# unfreeze
sfx.add(whoosh(0.4), HONEY - 0.2, 0.05)
sfx.add(glide(400, 1200, 0.25, 'sine') * 0.3, HONEY - 0.12, 0.03)
# "doesn't want to": she shakes her head, two little squeaks
sfx.add(squeak(1500, 0.12), NO + 0.08, 0.02, -0.2); sfx.add(squeak(1350, 0.12), NO + 0.3, 0.02, 0.2)
# the push to her tail, the cutaway to the stinger
zoom(HER + 0.02, 0.8)
zoom(STINGER + 0.05, 1.2)
sfx.add(pop(), STINGER + 0.15, 0.03)          # ZOOM IN label
# HOOKS: three plinks (one per arrow) and the label
for k in range(3): music.add(glock(midi(nm(('E6', 'G6', 'B6')[k])), 0.8), HOOKS + 0.03 + k * 0.06, 0.05, (-0.3, 0, 0.3)[k])
sfx.add(_bigpop, HOOKS - 0.05, 0.04)
# the skin diagram; STUCK!: a rubbery tug, a thump
zoom(SO - 0.05, 0.7)
sfx.add(slide_whistle(700, 380, 0.25), STUCK + 0.02, 0.025)
sfx.add(thump(3), STUCK + 0.05, 0.08)
sfx.add(boing(110, 0.5), STUCK + 0.12, 0.04)
# the bee dies, gently: a soft whoosh to the flower, a halo twinkle
sfx.add(whoosh(0.35), AND2 - 0.1, 0.035)
sfx.add(twinkle(2349), DIES + 0.05, 0.035)
sfx.add(_star, DIES + 0.12, 0.03)
# her very last move
sfx.add(whoosh(0.35), LAST - 0.12, 0.03)
# fact 2: back on the flower; the giant hand swoops in: a rising whoosh, a cartoon swat; the bee jumps up, buzzing
sfx.add(whoosh(0.35), SHE - 0.12, 0.03)
sfx.add(sweep_noise(0.4, 500, 2400), HAND, 0.05, -0.5)
sfx.add(whoosh(0.5), HAND + 0.05, 0.08, -0.3)
sfx.add(slap(), ATT - 0.02, 0.1, -0.15)
music.add(stab(['C#4', 'G4', 'A#4'], 0.2), ATT, 0.05)
bee([(ATT - 0.05, 0.0, 0.0, 1.2), (ATT + 0.05, 0.05, 1.0, 1.3), (ATT + 0.4, 0.1, 0.8, 1.15), (WHEN, 0.1, 0.6, 1.1)], f0=240, angry=0.8, seed=2, gain=0.05)
sfx.add(pop(), ATT + 0.02, 0.025)             # ATTACKED label
# she hovers, angry; the smell puffs out of her tail; a banana pops up
bee([(WHEN - 0.04, 0.0, 0.6, 1.05), (OUT, 0.05, 0.75, 1.1), (LIKE, 0.0, 0.75, 1.08), (THAT - 0.02, -0.05, 0.6, 1.05)], f0=235, angry=0.5, seed=4, gain=0.045)
sfx.add(poof(0.8), OUT - 0.02, 0.05, 0.2)
sfx.add(_poof, OUT + 0.02, 0.04, 0.2)
sfx.add(wind(1.2, 900), OUT + 0.15, 0.025, 0.3)
sfx.add(boing(260, 0.45), LIKE - 0.02, 0.04, 0.35)
sfx.add(twinkle(2093), LIKE + 0.1, 0.025, 0.35)
sfx.add(pop(), BAN, 0.03)                     # the banana label
# the hive: the bees humming; the smell drifts in; they all turn round
swarm(THAT - 0.05, COME - THAT, n=8, rise=1.0, gain=0.022, seed=7, swell=(0.5, 0.7))
sfx.add(wind(1.1, 700), THAT + 0.1, 0.02, 0.5)
for k in range(5): sfx.add(tickc(2200 + 250 * k), BEES + 0.02 + k * 0.05, 0.015, (-0.6, -0.3, 0, 0.3, 0.6)[k])
# "come help!": the snap zoom and a big funny swarm buzz
sfx.add(whoosh(0.3), COME - 0.1, 0.07)
swarm(COME - 0.03, MOST - COME + 0.1, n=12, rise=1.3, gain=0.05, seed=9, swell=(0.8, 1.0))
# flowers: she hops from flower to flower (a buzz for each hop, a little plop when she lands)
t1 = MOST + 0.35; t2 = t1 + 0.3; t3 = t2 + 0.55; t4 = t3 + 0.45
for (a, b, p0, p1, s) in [(MOST - 0.06, t1, -0.5, 0.0, 11), (t2, t3, 0.0, 0.3, 12), (t4, OR4 + 0.1, 0.3, 0.1, 13)]:
    bee([(a, p0, 0.5, 1.0), ((a + b) / 2, (p0 + p1) / 2, 0.8, 1.05), (b, p1, 0.4, 0.92), (b + 0.15, p1, 0.0, 0.7)], f0=225, seed=s, gain=0.04)
for t in (t1, t3): sfx.add(plop(int(t * 10)), t, 0.02)
sfx.add(_sniff[:secs(0.5)], t1 + 0.05, 0.02)
sfx.add(pop(), FLW, 0.025)                    # the label
# Kai's jam sandwich: she flies in and hovers, sniffs... heart eyes (a twinkle, a little laugh)
bee([(OR4 - 0.05, 0.4, 0.4, 1.0), (SMELLED, 0.2, 0.8, 1.02), (JAM, 0.15, 0.55, 0.98), (BUT - 0.05, 0.15, 0.45, 1.0)], f0=228, seed=14, gain=0.04)
sfx.add(_sniff[:secs(0.9)], SMELLED + 0.1, 0.035, 0.15)
sfx.add(twinkle(2637), JAM - 0.02, 0.035, 0.15)
for i, n in enumerate(['C6', 'E6', 'G6', 'C7']): music.add(music_box(midi(nm(n)), 1.0), JAM + 0.02 + i * 0.06, 0.035, 0.2)
sfx.add(_kidsl[:secs(1.3)], JAM + 0.15, 0.025)
sfx.add(pop(), JAM + 0.05, 0.025)             # the label
# tension: a record stop; her tiny tick footsteps up his arm; Kai gulps
music.add(tape_stop(0.3), BUT - 0.1, 0.04)
for k, t in enumerate(np.arange(BUT + 0.1, SO6 - 0.1, 0.13)):
    sfx.add(tickc(3400 if k % 2 else 3000), t, 0.02 if t < WALK + 0.15 else 0.012, -0.35 + 0.05 * np.sin(k))
sfx.add(gulp(), SO6 - 0.42, 0.05)
# the choice: a drum roll into card A (a whoosh in, a pop), a swat whoosh as he raises his hand
roll(SO6 + 0.05, A - 0.04, 0.012, 0.05)
sfx.add(whoosh(0.35), A - 0.08, 0.06, -0.4)
sfx.add(_bigpop, A + 0.28, 0.05, -0.3)
sfx.add(crash(0.9), A - 0.02, 0.02)
sfx.add(whoosh(0.3), A + 0.3, 0.04, -0.5)
roll(Bw - 0.55, Bw - 0.04, 0.01, 0.04)
sfx.add(whoosh(0.35), Bw - 0.08, 0.06, 0.4)
sfx.add(_bigpop, Bw + 0.28, 0.05, 0.3)
sfx.add(pop(), Bw + 0.22, 0.03)               # the OR badge
# B: freeze & stay calm: a frosty shimmer, a calm chime
music.add(shimmer(1.4, 2349), FREEZE, 0.03)
ice(FREEZE, 0.5, gain=0.015, seed=8)
music.add(bell(midi(nm('E5')), 2.0), CALM + 0.05, 0.03, 0.4)
music.add(bell(midi(nm('B5')), 1.8), CALM + 0.25, 0.022, 0.4)
# the vote: a ding for the banner, a pop
sfx.add(ding(1568), COMMENT - 0.05, 0.05)
sfx.add(_star, COMMENT - 0.02, 0.03)
sfx.add(pop(), COMMENT - 0.04, 0.035)
sfx.add(pop(), END, 0.025)                    # the end text
# the bee buzzes once
bee([(BUZZ - 0.03, -0.2, 0.0, 0.9), (BUZZ + 0.08, -0.2, 1.0, 1.05), (BUZZ + 0.4, -0.15, 0.8, 1.0), (BUZZ + 0.6, -0.15, 0.0, 0.8)], f0=232, seed=21, gain=0.05)
# a park in summer: a light breeze, birds far away
amb.add(fade(wind(D, 400), 0.8, 1.0), 0, 0.012)
for k, t in enumerate([0.9, 12.6, 19.4, 30.5]):
    amb.add(birds(2.5, seed=k), t, 0.01) if 'birds' in globals() else None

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
