"""Score + sound design for "Town Legends #9: The Paper Stars".

Usage: venv/bin/python audio/mix_legend9.py render/ep/legend9/build
Writes <build>/mix.wav (48 kHz stereo).
Original music in F major: a new 3/4 lullaby for the paper stars (pizzicato oom-pah-pah, the tune on a music box,
celesta or glockenspiel, sleigh bells for the mornings); a pop and a twinkle whenever a star appears; the curious D-minor
tiptoe for "nobody has ever seen who"; a lonely celesta for Sam the new kid; a still high note for the longest night;
the town bell at midnight; a bouncy pizzicato "toy car" run; the lullaby on the music box for Lucy; an old-film glock
waltz for her view of the street (the baker hums the tune); a brass "SAAAM!"; a warm chord for "want to be friends?";
a cascade of twinkles for "hundreds of them"; the whole lullaby, big, for the end.
Sounds: snowy wind, a quiet town by day, birds, snow steps, a far town bell, the toy car's whiny little motor (coming,
passing, idling, zooming off, looping), its tyres in the snow, a star hopping onto a step, paper unfolding, front doors,
a curtain, a window opening, boots, running, a broom sweeping, a clock ticking, a crowd gasping and cheering.
Shared instruments and sounds come from mix_legend8.py (instruments, sounds, winter sounds, themes).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/legend9/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D); past = Mix(D)
N = None

# ---- the shared instruments, sounds and themes from Legend #8 ----
_src = open(os.path.join(HERE, 'mix_legend8.py')).read()
exec(_src[_src.index('# ---- instruments ----'):_src.index('# ---- the cuts')])
exec(_src[_src.index('# ---- winter sounds ----'):_src.index('# ================= the score =================')])

# ---- the paper stars' own lullaby (F major, 3/4): replaces the mitten waltz's chords and tune ----
W_CH = [('F2', ['A3', 'C4', 'F4']), ('D2', ['A3', 'D4', 'F4']), ('A#1', ['A#3', 'D4', 'F4']), ('C2', ['G3', 'C4', 'E4']),
        ('F2', ['A3', 'C4', 'F4']), ('A1', ['A3', 'C4', 'E4']), ('A#1', ['A#3', 'D4', 'F4']), ('C2', ['A#3', 'C4', 'E4'])]
W_MEL = [[(0, 'A5', 2), (2, 'C6', 1)], [(0, 'D6', 2), (2, 'A5', 1)], [(0, 'A#5', 1), (1, 'A5', 1), (2, 'G5', 1)], [(0, 'G5', 3)],
         [(0, 'A5', 2), (2, 'C6', 1)], [(0, 'E6', 2), (2, 'C6', 1)], [(0, 'D6', 1), (1, 'C6', 1), (2, 'A#5', 1)], [(0, 'A5', 3)]]
THEME = [n_ for bar in W_MEL for (_, n_, _) in bar]

# ---- new sounds ----
def rc_motor(d, f0=210, f1=None, seed=0, rough=0.35):
    """the toy car's whiny little electric motor, with gear chatter"""
    f1 = f1 or f0; t = tvec(d); f = f0 * (f1 / f0) ** (t / d) * (1 + 0.02 * np.sin(2 * np.pi * 31 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sign(np.sin(ph)) * 0.35 + np.sin(2 * ph) * 0.3 + np.sin(3 * ph) * 0.15
    x = lp(x, 3200) + bp(np.random.default_rng(seed).normal(0, 1, len(t)), 1500, 6000) * rough * 0.3
    return x * (0.75 + 0.25 * np.sin(2 * np.pi * 47 * t))

def tyres(d, seed=0):
    """little rubber tyres on packed snow"""
    r = np.random.default_rng(seed)
    return bp(r.normal(0, 1, secs(d)), 700, 4000) * (0.7 + 0.3 * np.sin(2 * np.pi * 13 * tvec(d)))

def car_pass(d, env, f0, f1, seed=0):
    x = rc_motor(d, f0, f1, seed) + tyres(d, seed + 1) * 0.25
    e = np.interp(np.linspace(0, 1, len(x)), np.linspace(0, 1, len(env)), env)
    return fade(x * e, 0.02, 0.06)

def paper(d=0.45, seed=0):
    """a folded paper note opening: a few crisp crinkles"""
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    for _ in range(int(d * 26)):
        i = int(r.integers(0, max(1, n - 900))); c = r.normal(0, 1, 900) * np.exp(-np.arange(900) / r.uniform(60, 220))
        x[i:i + 900] += hp(c, 2200) * r.uniform(0.3, 1.0)
    return fade(x / (np.abs(x).max() + 1e-9), 0.005, 0.05)

def twinkle(t0, gain=0.016, notes=('C6', 'F6', 'A6'), step=0.07, pan=0.25, mix=None):
    (mix or music).add(shimmer(1.0, 2794), t0 - 0.05, gain * 0.8)
    for k, n_ in enumerate(notes): (mix or music).add(glock(midi(nm(n_)), 0.9), t0 + k * step, gain, pan)

def star_pop(t0, gain=0.018, pan=0.0, hi=0):
    sfx.add(pop(), t0, gain, pan)
    music.add(glock(midi(nm(['A5', 'C6', 'F6', 'A6', 'C7'][hi % 5])), 0.9), t0 + 0.02, gain * 0.9, pan)

def sweep(d, seed=0, rate=1.27):
    """a broom swishing on snowy cobbles, back and forth"""
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    env = np.abs(np.sin(np.pi * rate * t)) ** 3
    return fade(bp(r.normal(0, 1, n), 1200, 7000) * env, 0.05, 0.1)

def hum(t0, notes, beat, gain, mix=None):
    """the baker humming the tune: a soft, closed-mouth reed"""
    for k, n_ in enumerate(notes): (mix or music).add(reed(midi(nm(n_)) / 2, beat * 0.95, 700, 4.5), t0 + k * beat, gain, -0.15)

def slide_up(d=0.45, f0=500, f1=1500):
    t = tvec(d); f = f0 * (f1 / f0) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_adsr(len(t), 0.02, 0.05, 0.9, 0.1) * (1 + 0.1 * np.sin(2 * np.pi * 7 * t))

# ---- the cuts (the same formulas as the shot list) ----
t2 = w('n01', 12); POP2 = t2 + 0.15; t3 = ls('n02') - 0.1; t4 = ls('n03') - 0.05; NOTE4 = w('n03', 2) + 0.05
t5 = w('n03', 8) - 0.05; NOTE5 = w('n03', 10) + 0.05; t6 = ls('n04') - 0.1; t7 = ls('n05') - 0.1; t8 = w('n05', 9) - 0.1
t9 = ls('n06') - 0.1; t10 = ls('n07') - 0.1; tMid = w('n07', 1); tLook = w('n07', 2); t11 = w('n07', 4) - 0.1
t12 = ls('n08') - 0.05; tStarW = w('n08', 6); t13 = ls('n09') - 0.05; t13b = w('n09', 6) - 0.1; HOP = w('n09', 8) - 0.1
tSpot = w('n09', 12) - 0.1; tGasp = w('n09', 15) - 0.05; t14 = w('n09', 16) - 0.1; tUntil = w('n04', 8)
ZX0, ZX1 = -30, 9; ZPOPS = [t13 + (dx - ZX0) / (ZX1 - ZX0) * (t13b - t13 + 0.1) for dx in (-24, -22, 5.6)]
t15 = ls('n10') - 0.1; t16 = w('n10', 5) - 0.1; t16b = w('n10', 12) - 0.1; t17 = ls('n11') - 0.1; t18 = w('n11', 5) - 0.1; t19 = w('n11', 15) - 0.1
t20 = ls('s1') - 0.1; t21 = ls('l1') - 0.1; t22 = ls('l2') - 0.1; t23 = w('l2', 6) - 0.1; t24 = w('l2', 12) - 0.1
t25 = ls('s2') - 0.1; t26 = ls('l3') - 0.1; t27 = ls('n12') - 0.1; GIVE = w('n12', 2) + 0.2; t28 = w('n12', 7) - 0.1
NOTE28 = w('n12', 8); tFriends = w('n12', 12); t29 = ls('n13') - 0.1; t30 = ls('n14') - 0.1; POP30 = w('n14', 6)
t31 = w('n14', 10) - 0.1; P31 = [w('n14', 11), w('n14', 13)]; t32 = w('n14', 14) - 0.1; WAVE = w('n14', 14) - 0.05
t33 = ls('n15') - 0.1; t34 = w('n15', 10) - 0.1; TWO = w('n15', 11)
END = le('n15') + 0.3

# ================= the score =================
# the legend: the lullaby on the music box over soft strings; the first star: a twinkle
music.add(strings(['F2', 'C3', 'F3', 'A3'], 2.6, 1400, 1.0, 0.8), 0.0, 0.02)
waltz(0.15, t6 - 0.05, gain=0.046, bpm=120, lead='box')
twinkle(POP2, 0.016)
# the notes, in the morning: the glock and sleigh bells join; each note opening: a little harp
waltz(t3, t6 - 0.05, gain=0.022, bpm=120, lead='glock', bells=True, mel=False, start=4)
for tt in (NOTE4, NOTE5): harp_gliss(tt, ['F4', 'A4', 'C5', 'F5'], 0.012, 0.05)
music.add(strings(['F3', 'A3', 'C4', 'F4'], 1.4, 1600, 0.3, 0.8), NOTE5 + 0.6, 0.016)
# "nobody has ever seen who leaves them": the mystery tiptoe
tiptoe(t6, tUntil - 0.1, gain=0.045, bpm=96)
# "Until this year.": a riser, a deep bell, a low held chord
music.add(riser(0.7, 200, 1800), tUntil - 0.7, 0.006)
music.add(dong(110.0, 3.0), tUntil, 0.024)
music.add(stab(['D2', 'A2', 'D3', 'F3'], 0.5, 1400), tUntil, 0.022)
music.add(strings(['D3', 'A3', 'D4'], t7 - tUntil + 0.2, 1000, 0.1, 0.5), tUntil + 0.05, 0.02)
# Sam, the new kid: a lonely celesta; "didn't think anyone knew his name": a falling line, very soft
music.add(strings(['D3', 'F3', 'A3'], t9 - t7 + 0.3, 1100, 0.6, 0.6), t7, 0.02)
for k, n_ in enumerate(['A5', 'C6', 'D6', 'A5', 'G5', 'F5']): music.add(celesta(midi(nm(n_)), 1.5), t7 + 0.25 + k * 0.42, 0.014, 0.15)
for k, n_ in enumerate(['A5', 'G5', 'F5', 'E5', 'D5']): music.add(celesta(midi(nm(n_)), 1.8), t8 + 0.3 + k * 0.5, 0.013, 0.15)
# the longest night: one still, high note over held strings; three music-box notes of the theme
music.add(sine(midi(nm('A5')), t10 - t9 + 0.3, 0.3, 0.6), t9, 0.006, 0.2)
music.add(strings(['F3', 'A3', 'C4', 'E4'], t10 - t9 + 0.4, 1000, 0.6, 0.5), t9, 0.02)
for k, n_ in enumerate(['A5', 'C6', 'D6']): music.add(music_box(midi(nm(n_)), 1.8), t9 + 0.4 + k * 0.5, 0.016, 0.2)
# midnight: the town bell, far off; held tension; "something": a curious reed
music.add(dong(164.8, 3.4), tMid - 0.05, 0.018, -0.3)
music.add(strings(['D3', 'A3', 'D4', 'F4'], t11 - t10 + 0.4, 900, 0.5, 0.4), t10, 0.018)
music.add(reed(midi(nm('A3')), 0.3, 1400), tLook + 0.05, 0.012, 0.1)
music.add(reed(midi(nm('D4')), 0.45, 1400), tLook + 0.36, 0.012, 0.1)
# the toy car: a bouncy pizzicato run; the hop onto the step: a boing; zooming off: faster, a riser
hurry(t11 + 0.3, t13 - 0.05, gain=0.04, bpm=144)
hurry(t13, tSpot - 0.05, gain=0.046, bpm=168)
# "Then it spotted Sam": the music cuts; a brass dun-DUN; a cymbal hit on Sam
music.add(stab(['D3', 'F3', 'A3'], 0.22, 2200), tSpot + 0.05, 0.03)
music.add(stab(['C#3', 'E3', 'G3', 'A#3'], 0.5, 2600), tSpot + 0.38, 0.036)
music.add(cymbal(1.2, 3) if 'cymbal' in globals() else riser(0.3, 3000, 6000), tGasp, 0.012)
music.add(boing(260, 400, 0.3), HOP + 0.05, 0.012, 0.0)
twinkle(HOP + 0.42, 0.012, ('F6', 'A6'))
hurry(t14, t17 - 0.05, gain=0.046, bpm=172)
music.add(riser(t15 - t14, 400, 2400), t14, 0.004)
# Lucy: a harp, warm strings, the lullaby slow on the music box
harp_gliss(t17 + 0.02, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5', 'A5'], 0.02, 0.04)
music.add(strings(['F2', 'C3', 'F3', 'A3', 'C4'], t19 - t17 + 0.3, 1500, 0.4, 0.5), t17 + 0.05, 0.022)
waltz(t17 + 0.4, t22 - 0.05, gain=0.036, bpm=100, lead='box', start=0)
# the table covered in stars: a twinkle
twinkle(w('n11', 21), 0.016, ('C6', 'F6', 'A6', 'C7'))
# her view of the street (old film): the waltz on the glock; the baker hums the tune; the lunch: a slide whistle
waltz(t22, t25 - 0.05, gain=0.042, bpm=132, lead='glock', mix=past)
hum(t23 + 0.15, THEME[:6], 60 / 132 * 1.5, 0.02, mix=past)
past.add(slide_up(0.4, 700, 1500), t24 + 0.3, 0.01, 0.0)
past.add(slide_down(0.5, 1500, 500), w('l2', 14) + 0.05, 0.01, 0.0)
# "How do you know that?!": a stab and a question
music.add(stab(['D4', 'F4', 'A4', 'D5'], 0.35, 2600), t25 + 0.05, 0.02)
# the yell: brass "SAAAM!", a boing when Mr. Gruber turns round
past.add(stab(['F3', 'A3', 'C4', 'F4'], 0.6, 2800), t26 + 0.12, 0.03)
past.add(stab(['F3', 'A3', 'C4', 'F4'], 0.3, 2800), t26 + 0.85, 0.022)
past.add(boing(220, 330, 0.3), t26 + 0.75, 0.012, 0.3)
waltz(t26 + 1.1, t27 - 0.05, gain=0.03, bpm=132, lead='glock', mix=past, start=4)
# the last star: the lullaby tender on the music box; "want to be friends?": a warm chord and a harp
music.add(strings(['F2', 'C3', 'F3', 'A3'], t29 - t27 + 0.3, 1300, 0.5, 0.6), t27, 0.022)
waltz(t27 + 0.1, t29 - 0.05, gain=0.034, bpm=96, lead='box', start=4, mel=True)
harp_gliss(GIVE + 0.4, ['C4', 'F4', 'A4', 'C5', 'F5'], 0.014, 0.06)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.6, 2400), tFriends - 0.02, 0.018)
twinkle(tFriends + 0.1, 0.014, ('F6', 'A6', 'C7'))
# the next morning: bright, sleigh bells, the tune on the celesta and glock
waltz(t29, t30 - 0.05, gain=0.05, bpm=140, lead='both', bells=True)
# that night: hushed strings; each new star a higher twinkle
music.add(strings(['F2', 'C3', 'F3', 'A3'], t32 - t30 + 0.3, 1200, 0.5, 0.5), t30, 0.022)
twinkle(POP30, 0.016, ('C6', 'F6'))
for k, tt in enumerate(P31): twinkle(tt, 0.016, (['F6', 'A6'], ['A6', 'C7'])[k])
# HUNDREDS: a big chord, a harp, a cascade of glock twinkles
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.8, 2800), WAVE, 0.034)
harp_gliss(WAVE + 0.02, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5', 'A5', 'C6', 'F6'], 0.024, 0.035)
music.add(strings(['F2', 'C3', 'F3', 'A3', 'C4', 'F4'], t33 - WAVE + 0.4, 1900, 0.3, 0.6), WAVE, 0.034)
music.add(shimmer(2.0, 2637), WAVE + 0.1, 0.02)
rr = np.random.default_rng(4)
for k in range(26): music.add(glock(midi(nm(['C6', 'F6', 'A6', 'C7', 'A6', 'F6'][k % 6])), 0.8), WAVE + k * 0.035 + rr.uniform(0, 0.02), 0.009, rr.uniform(-0.6, 0.6))
# now: the whole lullaby, big and warm, with sleigh bells and counter-strings
waltz(t33, END - 0.05, gain=0.054, bpm=120, lead='both', bells=True, counter=True)
# two kinds of handwriting: a neat celesta, then a wobbly slide
music.add(celesta(midi(nm('C6')), 1.0), TWO + 0.05, 0.014, -0.3)
music.add(celesta(midi(nm('F6')), 1.0), TWO + 0.2, 0.014, -0.3)
music.add(slide_up(0.35, 600, 1100), TWO + 0.4, 0.008, 0.3)
music.add(boing(300, 420, 0.25), TWO + 0.75, 0.01, 0.3)
# end card: the final chord, a harp, a last twinkle
music.add(strings(['F2', 'C3', 'F3', 'A3', 'C4'], D - END + 0.4, 2000, 0.3, 1.0), END - 0.2, 0.042)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.7, 2600), END + 0.02, 0.04)
harp_gliss(END + 0.05, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5', 'A5'], 0.024, 0.04)
twinkle(END + 0.4, 0.018, ('F6', 'A6', 'C7'))

# ================= sound design =================
# snowy nights: the wind; snowy days and mornings: wind, a quiet town, far birds
NIGHTS = [(0.0, t3), (t6, t7), (t9, t22), (t25, t26), (t27, t29), (t30, t34), (END, D)]
DAYS = [(t3, t6), (t7, t9), (t29, t30), (t34, END)]
for a, b in NIGHTS: amb.add(wind_snow(b - a + 0.2, int(a) + 11), a, 0.012)
for a, b in DAYS:
    amb.add(wind_snow(b - a + 0.2, int(a) + 3), a, 0.008)
    amb.add(fade(traffic(b - a + 0.2, int(a) + 5), 0.3, 0.3), a, 0.004)
    amb.add(fade(birds(b - a + 0.2, int(a * 10) + 7), 0.3, 0.3), a, 0.003)
past.add(fade(birds(t26 - t22, 71), 0.2, 0.2), t22, 0.004)
# 2: the star pops onto Mr. Gruber's step
star_pop(POP2, 0.018, -0.1, 2)
# 3-5: notes: a step, paper opening, a bakery door bell
sfx.add(paper(0.5, 1), t3 + 0.25, 0.016, 0.0)
sfx.add(paper(0.45, 2), NOTE4 - 0.1, 0.016, -0.1)
sfx.add(bell(2600, 0.6, partials=((1, 1.0, 5), (2.4, 0.4, 8))), t5 + 0.08, 0.008, 0.3)
sfx.add(paper(0.45, 3), NOTE5 - 0.1, 0.016, 0.1)
# 6: a curtain twitch
sfx.add(cloth(0.45, 5), t6 + 0.2, 0.012, -0.2)
# 7: the man's steps crunching past; the wave goes unnoticed
for k in range(int((t8 - t7) / 0.36)): sfx.add(snow_step(k + 3), t7 + 0.1 + k * 0.36, 0.008, 0.3 - k * 0.07)
sfx.add(cloth(0.3, 6), t7 + 0.45, 0.008, 0.0)
# 9-10: inside Sam's room: the clock ticking, slower and louder toward midnight
for k in range(int((t11 - t9) / 0.5)): sfx.add(tick() * 0.5, t9 + 0.1 + k * 0.5, 0.004 if k < 6 else 0.007, -0.3)
sfx.add(cloth(0.3, 7), tLook - 0.05, 0.01, 0.0)
# 11: the toy car buzzing closer down the snow (getting louder and higher), stopping close
sfx.add(car_pass(t12 - t11 + 0.1, [0.05, 0.25, 0.6, 1.0, 0.8], 180, 240, 1), t11, 0.02, -0.3)
# 12: tracking alongside it: a steady buzz; the tyres
sfx.add(car_pass(t13 - t12 + 0.05, [0.8, 0.8, 0.8], 230, 236, 2), t12, 0.016, 0.0)
# 13a: racing along the street: a higher whine; a whoosh and a pop at each door
sfx.add(car_pass(t13b - t13 + 0.05, [0.9, 1.0, 1.0, 0.9], 270, 300, 7), t13, 0.02, 0.0)
for k, tp in enumerate(ZPOPS): star_pop(tp, 0.014, [-0.3, -0.2, 0.25][k], k); sfx.add(whoosh(0.25), tp - 0.1, 0.006, 0.2)
# 13b: up the path, slowing, stopping; the star hops onto the step
sfx.add(car_pass(0.6, [0.9, 0.7, 0.3, 0.0], 230, 150, 3), t13b, 0.018, 0.1)
sfx.add(click(4), t13b + 0.55, 0.01, 0.1)
# 13c: the car whips round: a tyre skid in the snow, the motor revving; 13d: a flash on Sam
sfx.add(lp(hp(noise(0.45), 900), 5000) * np.sin(np.pi * tvec(0.45) / 0.45), tSpot + 0.02, 0.016, 0.1)
sfx.add(car_pass(tGasp - tSpot + 0.1, [0.4, 1.0, 0.6], 260, 340, 8), tSpot, 0.018, 0.1)
sfx.add(whoosh(0.3), tGasp - 0.05, 0.01, -0.1)
# real-sounding layers (ElevenLabs sound effects): the zip along the doors, the skid, the zoom away, the running boots
from elsfx import el_sfx
sfx.add(fade(el_sfx('tiny toy remote control car racing past fast, high electric motor whine, no music', 2.2, tag='rc1')[:secs(t13b - t13 + 0.2)], 0.05, 0.3), t13 - 0.05, 0.016, 0.0)
sfx.add(fade(el_sfx('small toy car tyres skidding sharply on snow, quick spin, no music', 0.9, tag='skid')[:secs(0.8)], 0.01, 0.2), tSpot, 0.02, 0.1)
sfx.add(fade(el_sfx('tiny toy remote control car zooming away into the distance, motor whine fading, no music', 2.0, tag='rc2')[:secs(t15 - t14 + 0.3)], 0.02, 0.4), t14, 0.018, 0.2)
sfx.add(fade(el_sfx('child running fast in snow boots, crunchy snow footsteps, no music', 4.0, tag='run')[:secs(t17 - t16 + 0.2)], 0.1, 0.4), t16, 0.014, 0.0)
sfx.add(whoosh(0.3), HOP, 0.008, 0.1)
star_pop(HOP + 0.4, 0.018, 0.2, 3)
# 14: zooming off: the whine climbs and fades away down the street
sfx.add(car_pass(t15 - t14 + 0.4, [0.7, 1.0, 0.7, 0.35, 0.1], 200, 330, 4), t14, 0.02, 0.0)
sfx.add(whoosh(0.5), t14 + 0.1, 0.008, 0.3)
# 15: the front door, hopping into a boot (thud thud), running into the snow
sfx.add(lp(slam(), 3000) * 0.6, t15 + 0.02, 0.014, 0.0)
for k, tt in enumerate([t15 + 0.2, t15 + 0.42, t15 + 0.64]): sfx.add(knock(False, k + 3) * 0.8, tt, 0.016, 0.0)
sfx.add(cloth(0.4, 9), t15 + 0.1, 0.012, 0.1)
for k in range(int((t17 - t15 - 0.85) / 0.13)): sfx.add(snow_step(k + 40), t15 + 0.85 + k * 0.13, 0.012 if t15 + 0.85 + k * 0.13 > t16 else 0.009, -0.1 + 0.2 * (k % 2))
# 17: slowing to a stop under her window; the car idling, its light ticking
for k in range(5): sfx.add(snow_step(k + 60), t17 + 0.05 + k * 0.22, 0.009 * (1 - k / 6), 0.0)
sfx.add(car_pass(1.6, [0.0, 0.2, 0.2, 0.0], 120, 120, 5), t17 + 0.1, 0.008, 0.3)
# 18-19: through the glass: a warm hum of the room
amb.add(fade(lp(noise(t20 - t18), 260), 0.3, 0.3), t18, 0.008)
# 20: the window opens: latch click, a creak
sfx.add(click(8), t20 + 0.02, 0.012, 0.0)
sfx.add(hp(creak(0.6, 7), 900) * 0.5, t20 + 0.08, 0.008, 0.0)
# 23: the broom sweeping
past.add(sweep(t24 - t23 + 0.1, 3), t23, 0.014, -0.1)
# 24: Sam's front door, running steps
past.add(lp(slam(), 3000) * 0.6, t24 + 0.02, 0.014, 0.0)
for k in range(int((t25 - t24 - 0.1) / 0.14)): past.add(snow_step(k + 120), t24 + 0.1 + k * 0.14, 0.01, 0.2)
# 27-28: the star handed over: paper; the note opening
sfx.add(paper(0.4, 8), GIVE + 0.6, 0.014, 0.0)
sfx.add(paper(0.5, 9), NOTE28 - 0.12, 0.016, 0.0)
# 29: the next morning: the neighbours gasp; kids
amb.add(fade(crowd(t30 - t29, 31, 1.0, laughs=False), 0.3, 0.4), t29, 0.014)
amb.add(ooh(1.4, 3, gasp=True), t29 + 1.0, 0.012)
# 30-31: each star pops in
star_pop(POP30, 0.02, 0.2, 1)
for k, tt in enumerate(P31): star_pop(tt, 0.02, (-0.3, 0.3)[k], 3 + k)
# 32: hundreds: a cascade of pops; the street goes "ooh", then cheers
for k in range(40): sfx.add(pop(), WAVE + k * 0.022 + rr.uniform(0, 0.015), 0.007, rr.uniform(-0.7, 0.7))
amb.add(ooh(1.8, 8), WAVE + 0.2, 0.016)
amb.add(cheer(2.2, 3), WAVE + 1.1, 0.014)
# 33: the car looping in the snow; Lucy laughing
sfx.add(car_pass(t34 - t33 + 0.2, [0.6, 0.9, 0.6, 0.9, 0.6, 0.9], 215, 235, 6), t33, 0.012, 0.0)
amb.add(giggle(0.9, 9), t33 + 1.5, 0.012)
# 34: paper
sfx.add(paper(0.5, 11), TWO - 0.1, 0.014, 0.0)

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
duck = 1 - 0.5 * hold
duck = np.repeat(duck, 48)[:n]
mus = reverb(music.buf[:n], wet=0.22, length=1.6, decay=3.0)[:n]
old = past.buf[:n]
old = sps.sosfilt(sps.butter(2, [250, 4200], 'band', fs=SR, output='sos'), old, axis=0)
old = reverb(old, wet=0.3, length=1.8, decay=2.8)[:n]
fx = reverb(sfx.buf[:n], wet=0.16, length=1.4, decay=3.2)[:n]
bed = mus * 2.5 + old * 2.5 + amb.buf[:n] * 2.0
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.6 + to_st(vo, 0) * 0.92
import protect as _pr
_vo = to_st(vo, 0) * 0.92
out = _vo + _pr.protect(out - _vo, _vo, SR)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
