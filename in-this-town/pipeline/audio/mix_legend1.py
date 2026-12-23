"""Score + sound design for "Town Legends #1: The Umbrella Man".

Usage: venv/bin/python audio/mix_legend1.py render/ep/legend1/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, a storybook mystery: a tiptoeing D-minor theme (pizzicato bass, celesta, a clarinet line) for the legend;
a grumpy bassoon for Mr. Bramble and a lonely music box in his empty shop; a low tremolo drone, a ticking clock and a
creeping pizzicato for the stormy night; a sting when he jumps out; a warm swell for the reveal; a bright TV-weather
jingle; a sad "womp" for the rain; a tender music-box theme for the secret kindness; a happy waltz for the morning; and
the jingle again with a bright final sting. Sounds: rain (outside, muffled inside, a downpour), thunder, the clock
striking three, the creaking cart and its rattling umbrellas, wet footsteps, the newspaper, the shop bell, pencil
tallies, the light-bulb ding, birds and a happy crowd, the umbrella opening.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/legend1/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- the cuts (the same formulas as the shot list) ----
tPaper, tPaperOut, tStamp = ls('n03') - 0.1, ls('n04') - 0.1, w('n03', 5)
tGrab = w('n04', 12)
tBramble, tShop, tBoard = ls('n05') - 0.1, ls('n06') - 0.1, w('n06', 4) - 0.1
tStorm = ls('n07') - 0.1
tClock = ls('n08') - 0.1
tCart0 = w('n08', 5) - 0.1
tJumpShot, tJump = ls('n09') - 0.1, w('n09', 2)
tWho = ls('b1') - 0.1
tHatShot, tHat = ls('n10') - 0.1, w('n10', 4)
tReveal = ls('n11') - 0.1
tTV = w('n11', 3) - 0.05
tRained = w('n12', 8) - 0.1
tBench = w('n12', 11) - 0.1
tBook, tBookHit = ls('w1') - 0.1, w('w1', 1)
tShrug = w('w1', 4) - 0.1
tLook, tTurn, tIdea = ls('n13') - 0.1, w('n13', 6) - 0.1, w('n13', 10)
tMorning = ls('n14') - 0.1
tTV2 = ls('n15') - 0.1
tUmb, tOpen = ls('w2') - 0.05, w('w2', 1)
END = min(D - 1.2, le('w2') + 0.35)
BOLTS = [w('n07', 2), w('n07', 2) + 0.9, ls('n08') + 0.5, w('n08', 10), tJump + 0.05]

# ---- instruments ----
_pl = {}
def pz(f, d=0.5, bright=0.35):
    k = (round(f, 2), d, bright)
    if k not in _pl: _pl[k] = pluck(f, d, bright)
    return _pl[k]

def celesta(f, d=1.2):
    return ov(music_box(f, d) * 0.8, bell(f * 2, d * 0.5, partials=((1, 1.0, 4), (3.0, 0.2, 8))) * 0.15)

def reed(f, d, bright=1800, vib=5.0, dark=False):
    """a clarinet / bassoon-ish reed: odd harmonics with a little vibrato"""
    t = tvec(d)
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.004 * np.sin(2 * np.pi * vib * t) * np.clip(t / 0.25, 0, 1))) / SR
    x = np.sin(ph) + 0.45 * np.sin(3 * ph) + 0.22 * np.sin(5 * ph) + 0.1 * np.sin(7 * ph)
    if dark: x = x + 0.4 * np.sin(2 * ph)
    return lp(x, bright) * env_adsr(secs(d), 0.04, 0.1, 0.8, 0.12)

def brass(f, d, bright=2200):
    x = saw(f, d) * 0.5 + saw(f * 1.004, d) * 0.35 + saw(f * 0.5, d) * 0.25
    return lp(x, bright) * env_adsr(secs(d), 0.03, 0.12, 0.75, 0.12)

def stab(names, d=0.25, bright=2600):
    return ov(*[brass(midi(nm(n)), d, bright) for n in names])

def tuba(f0, f1, d=0.6):
    t = tvec(d); f = f0 * (f1 / f0) ** (t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * 0.7 + 0.5 * np.sign(np.sin(ph)) * 0.25 + 0.3 * np.sin(2 * ph)
    return lp(x, 900) * env_adsr(secs(d), 0.03, 0.1, 0.8, 0.15)

def tremolo_pad(names, d, rate=7.5, cutoff=1100):
    x = pad([midi(nm(n)) for n in names], d, cutoff=cutoff, a=0.8, r=1.0)
    t = tvec(len(x) / SR)
    return x * (0.65 + 0.35 * np.sin(2 * np.pi * rate * t))[:len(x)]

def woodblock(seed=0):
    t = tvec(0.08)
    return (np.sin(2 * np.pi * 1250 * t) * 0.8 + np.sin(2 * np.pi * 2600 * t) * 0.3) * np.exp(-t * 70)

def shaker():
    return hp(noise(0.05), 6000) * fade(np.ones(secs(0.05)), 0.003, 0.04)

# ---- the themes ----
BPM = 96; BEAT = 60 / BPM; BAR = 4 * BEAT
N = None
# the legend: Dm - Bb - Gm - A, a tiptoeing melody
LEG_CH = [('D2', 'A2'), ('A#1', 'F2'), ('G1', 'D2'), ('A1', 'E2')]
LEG_MEL = [['D5', N, 'F5', 'A5', 'G5', 'F5', 'E5', N], ['D5', N, 'F5', 'A#5', 'A5', 'G5', 'F5', N],
           ['A#4', N, 'D5', 'G5', 'F5', 'E5', 'D5', N], ['C#5', N, 'E5', 'G5', 'F5', 'E5', 'D5', 'C#5']]
LEG_PAD = [['D3', 'F3', 'A3'], ['A#2', 'D3', 'F3'], ['G2', 'A#2', 'D3'], ['A2', 'C#3', 'E3']]

def theme(t0, t1, gain=0.05, chords=LEG_CH, mel=LEG_MEL, pads=LEG_PAD, lead='celesta', counter=True, perc=True, bpm=BPM, octave=1.0, bass_on=(0, 2, 4, 6)):
    beat = 60 / bpm; bar = 4 * beat; k = 0; t = t0
    while t < t1 - 0.05:
        root, fifth = chords[k % len(chords)]
        if pads: music.add(pad([midi(nm(n)) for n in pads[k % len(pads)]], min(bar, t1 - t) + 0.4, cutoff=1000, a=0.3, r=0.5), t, gain * 0.55)
        for b in range(8):
            tt = t + b * beat / 2
            if tt >= t1 - 0.02: break
            if b in bass_on: music.add(pz(midi(nm(root if b in (0, 4) else fifth)), 0.5), tt, gain * 1.3, -0.15)
            n_ = mel[k % len(mel)][b]
            if n_:
                f = midi(nm(n_)) * octave
                if lead == 'celesta': music.add(celesta(f, 0.9), tt, gain * 0.5, 0.2)
                elif lead == 'box': music.add(music_box(f, 1.4), tt, gain * 0.55, 0.15)
                elif lead == 'glock': music.add(ov(music_box(f, 1.0) * 0.7, bell(f * 2, 0.6, partials=((1, 1.0, 3), (2.76, 0.3, 6))) * 0.25), tt, gain * 0.4, 0.2)
                if counter and k % 4 >= 2 and b in (0, 3): music.add(reed(f / 2, beat * 1.3, 1500), tt, gain * 0.32, -0.25)
            if perc:
                if b % 2 == 1: music.add(woodblock(), tt, gain * 0.16, 0.35)
                if b in (0, 4): music.add(soft_kick(0.3, 90, 45), tt, gain * 0.7)
        t += bar; k += 1

def jingle(t0, gain=0.05):
    """the TV weather jingle: a bright run and a brass stab"""
    for k, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(ov(music_box(midi(nm(n_)), 1.2) * 0.7, bell(midi(nm(n_)) * 2, 0.7) * 0.2), t0 + k * 0.1, gain * 0.6, -0.3 + k * 0.2)
    music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.45, 3200), t0 + 0.42, gain * 0.9)
    music.add(shimmer(1.4, 2093), t0 + 0.42, gain * 0.15)

TV_CH = [('C2', 'G2'), ('F2', 'C3'), ('G2', 'D3'), ('C2', 'G2')]
TV_MEL = [['E5', N, 'G5', N, 'C6', N, 'G5', N], ['F5', N, 'A5', N, 'C6', N, 'A5', N], ['G5', N, 'B5', N, 'D6', N, 'B5', N], ['C6', N, 'G5', N, 'E5', N, 'C5', N]]
KIND_CH = [('D2', 'A2'), ('G1', 'D2'), ('B1', 'F#2'), ('A1', 'E2')]
KIND_MEL = [['F#5', N, N, 'A5', N, N, 'D6', N], ['B5', N, N, 'A5', N, N, 'G5', N], ['F#5', N, N, 'D5', N, N, 'F#5', N], ['E5', N, N, N, 'A4', N, N, N]]
KIND_PAD = [['D3', 'F#3', 'A3'], ['G2', 'B2', 'D3'], ['B2', 'D3', 'F#3'], ['A2', 'C#3', 'E3']]
MORN_CH = [('D2', 'A2'), ('G2', 'D3'), ('A2', 'E3'), ('D2', 'A2')]
MORN_MEL = [['A5', 'F#5', 'A5', 'D6', 'C#6', 'B5', 'A5', N], ['B5', 'G5', 'B5', 'D6', 'E6', 'D6', 'B5', N], ['C#6', 'A5', 'C#6', 'E6', 'D6', 'C#6', 'B5', 'A5'], ['F#5', 'A5', 'D6', N, 'D6', N, N, N]]
MORN_PAD = [['D3', 'F#3', 'A3'], ['G3', 'B3', 'D4'], ['A3', 'C#4', 'E4'], ['D3', 'F#3', 'A3']]

# ---- sounds ----
def rain_tex(d, heavy=1.0, seed=0, muffled=False):
    r = np.random.default_rng(seed); n = secs(d)
    x = bp(r.normal(0, 1, n), 400, 7000) * 0.55 + lp(r.normal(0, 1, n), 900) * 0.35 * heavy
    drops = np.zeros(n)
    for _ in range(int(d * 40 * heavy)):
        s = r.integers(0, n - secs(0.02)); c = hp(r.normal(0, 1, secs(0.012)), 2500) * np.exp(-tvec(0.012) * 300)
        drops[s:s + len(c)] += c * r.uniform(0.2, 1.0)
    x = x + drops * 0.5
    t = tvec(d); x *= 0.85 + 0.15 * np.sin(2 * np.pi * 0.13 * t + seed)
    if muffled: x = lp(x, 700)
    return x / (np.abs(x).max() + 1e-9)

def rain_st(t0, t1, gain, heavy=1.0, seed=0, muffled=False):
    d = t1 - t0
    if d < 0.1: return
    a = fade(rain_tex(d, heavy, seed, muffled), 0.08, 0.12); b = fade(rain_tex(d, heavy, seed + 50, muffled), 0.08, 0.12)
    amb.add(np.stack([a, b], 1), t0, gain)

def thunder(t, gain=0.05, close=True, seed=0):
    r = np.random.default_rng(seed); d = 3.2
    tt = tvec(d)
    rum = lp(r.normal(0, 1, secs(d)), 160) * (np.exp(-tt * 1.1) * (1 - np.exp(-tt * 6))) * (0.7 + 0.3 * np.sin(2 * np.pi * 2.3 * tt))
    x = rum / (np.abs(rum).max() + 1e-9)
    if close:
        crack = hp(r.normal(0, 1, secs(0.35)), 1200) * np.exp(-tvec(0.35) * 14)
        x[:len(crack)] += crack / (np.abs(crack).max() + 1e-9) * 0.6
    sfx.add(x, t + 0.05, gain, r.uniform(-0.3, 0.3))

def clock_bong(t, gain=0.05):
    sfx.add(ov(bell(196, 4.0, partials=((1, 1.0, 0.8), (2.0, 0.5, 1.2), (2.76, 0.35, 1.6), (5.4, 0.15, 3.0), (0.5, 0.4, 0.6))),
               soft_kick(0.3, 80, 40) * 0.3), t, gain, 0.25)

def wet_step(seed=0):
    r = np.random.default_rng(seed)
    return ov(step_sound(seed, True) * 0.6, bp(r.normal(0, 1, secs(0.12)), 1200, 6000) * np.exp(-tvec(0.12) * 30) * 0.5)

def cart_rattle(t0, t1, gain=0.02, seed=0):
    r = np.random.default_rng(seed); t = t0; k = 0
    while t < t1:
        sfx.add(knock(False, int(r.integers(0, 50))) * r.uniform(0.3, 0.8), t, gain * 0.5, r.uniform(-0.3, 0.3))
        if k % 3 == 0: sfx.add(glide(220 + r.uniform(-20, 20), 180, 0.25, 'saw') * 0.2, t, gain * 0.25, 0.1)
        t += r.uniform(0.12, 0.22); k += 1
    sfx.add(fade(creak(min(2.3, t1 - t0), 4), 0.1, 0.3), t0, gain * 0.6, 0.0)

def paper(seed=0):
    r = np.random.default_rng(seed); d = 0.5
    x = bp(r.normal(0, 1, secs(d)), 1500, 8000) * (np.abs(np.sin(2 * np.pi * 9 * tvec(d))) ** 2) * np.exp(-tvec(d) * 3)
    return x / (np.abs(x).max() + 1e-9)

def pencil(seed=0):
    r = np.random.default_rng(seed); d = 0.07
    return bp(r.normal(0, 1, secs(d)), 2500, 7000) * np.sin(np.pi * tvec(d) / d)

def crowd(d, seed=0):
    r = np.random.default_rng(seed); t = tvec(d)
    x = bp(r.normal(0, 1, secs(d)), 300, 1800) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.7 * t) * np.sin(2 * np.pi * 0.6 * t + 1))
    return fade(x / (np.abs(x).max() + 1e-9), 0.4, 0.5)

def shop_bell(t, gain=0.02):
    for k in range(3): sfx.add(bell(2637 - k * 40, 0.9, partials=((1, 1.0, 3), (2.4, 0.4, 5))), t + k * 0.07, gain * (1 - k * 0.2), 0.2)

def umbrella_open():
    return ov(whoosh(0.25) * 0.7, pad_to(pop() * 0.9, 0.4, 0.2), pad_to(cloth(0.25, 3) * 0.6, 0.45, 0.18))

def pad_to(x, d, at=0.0):
    out = np.zeros(secs(max(d, at + len(x) / SR)))
    s = secs(at); out[s:s + len(x)] += x
    return out

# ================= the score =================
# the legend: the tiptoe theme
theme(0.05, tBramble, gain=0.05)
music.add(stab(['D4', 'F4', 'A4'], 0.3, 2400), tStamp, 0.03)          # the headline stamp
# Mr. Bramble: the grumpy bassoon over the pizzicato
theme(tBramble, tShop - 0.05, gain=0.045, lead=None, counter=False, pads=LEG_PAD)
for k, (n_, d_) in enumerate([('D3', 0.35), ('A2', 0.35), ('A#2', 0.3), ('A2', 0.7)]):
    music.add(reed(midi(nm(n_)), d_, 900, 4.0, dark=True), w('n05', 7) + 0.05 + [0, 0.38, 0.76, 1.08][k], 0.045, -0.1)
# his empty shop: a lonely music box, slower, and the drip of rain inside
for k, n_ in enumerate(['A5', 'F5', 'D5', 'E5', 'C#5', 'A4', 'D5']):
    music.add(music_box(midi(nm(n_)), 1.8), tShop + 0.2 + k * 0.48, 0.03, 0.15)
music.add(pad([midi(nm('D3')), midi(nm('F3')), midi(nm('A3'))], tStorm - tShop + 0.6, cutoff=800, a=0.6, r=0.6), tShop, 0.04)
# the stormy night: a low tremolo drone, a heartbeat, the clock ticking
music.add(tremolo_pad(['D2', 'A2', 'D3', 'F3'], tWho - tStorm + 0.8, 7.5, 900), tStorm, 0.07)
t = tStorm; k = 0
while t < tWho:
    music.add(tick(), t, 0.012, 0.4 if k % 2 else -0.4)
    if k % 2 == 0: music.add(soft_kick(0.4, 70, 36), t, 0.04)
    t += 0.5; k += 1
# the cart: a creeping pizzicato that builds to the jump
t = tCart0; k = 0
seq = ['D2', 'D2', 'D#2', 'D2', 'F2', 'D2', 'D#2', 'C#2']
while t < tJump - 0.05:
    music.add(pz(midi(nm(seq[k % 8])), 0.35), t, 0.05 + 0.02 * min(1, (t - tCart0) / 5), -0.15)
    t += BEAT / 2; k += 1
music.add(riser(tJump - tJumpShot, 200, 2200), tJumpShot, 0.03)
# JUMPED OUT: the sting
music.add(sting(50), tJump, 0.06)
sfx.add(slam(), tJump + 0.02, 0.03)
# "Who are you?!": the music holds its breath (only the storm). Then the reveal: a warm swell
music.add(pad([midi(nm('A#2')), midi(nm('D3')), midi(nm('F3')), midi(nm('A3'))], tReveal - tHatShot + 0.6, cutoff=1100, a=1.0, r=0.6), tHatShot, 0.05)
for k, n_ in enumerate(['A#3', 'D4', 'F4', 'A4', 'D5']): music.add(pz(midi(nm(n_)), 0.9, 0.5), tHatShot + 0.3 + k * 0.32, 0.03, -0.2 + k * 0.1)
music.add(pad([midi(nm('C3')), midi(nm('E3')), midi(nm('G3')), midi(nm('C4'))], tTV - tReveal + 0.3, cutoff=1400, a=0.4, r=0.3), tReveal, 0.05)
music.add(celesta(midi(nm('E6')), 1.6), w('n11', 3) - 0.3, 0.03)
# the TV: the weather jingle, then a bouncy groove under "sunny"
jingle(tTV, 0.05)
theme(tTV + 0.9, tRained, gain=0.04, chords=TV_CH, mel=TV_MEL, pads=None, lead='glock', counter=False, perc=True, bpm=112)
# "...and it rained": womp womp womp
for k, (f0, f1, d_) in enumerate([(98, 96, 0.4), (92.5, 90.5, 0.4), (87.3, 80, 0.9)]):
    music.add(tuba(f0, f1, d_), tRained + 0.1 + k * 0.42, 0.06)
# the secret kindness: the tender music-box theme in D major (through the notebook)
theme(tBench, tShrug - 0.05, gain=0.045, chords=KIND_CH, mel=KIND_MEL, pads=KIND_PAD, lead='box', counter=False, perc=False, bpm=84, bass_on=(0, 4))
music.add(stab(['D4', 'F#4', 'A4', 'D5'], 0.45, 3000), tBookHit, 0.035)   # 12,000!
# "I'm wrong a lot.": a sheepish bassoon
for k, (n_, d_) in enumerate([('A2', 0.3), ('G2', 0.3), ('E2', 0.6)]):
    music.add(reed(midi(nm(n_)), d_, 900, 4.0, dark=True), w('w1', 5) + 0.1 + k * 0.33, 0.045, -0.1)
# Bramble looks at the cart, at his empty shop... a harp-like rise to the idea
music.add(pad([midi(nm('G2')), midi(nm('B2')), midi(nm('D3')), midi(nm('F#3'))], tMorning - tLook + 0.4, cutoff=1000, a=0.6, r=0.4), tLook, 0.045)
for k, n_ in enumerate(['G3', 'B3', 'D4', 'F#4', 'A4', 'B4', 'D5', 'F#5', 'A5']): music.add(pz(midi(nm(n_)), 0.8, 0.55), tIdea - 0.75 + k * 0.08, 0.025, -0.3 + k * 0.07)
sfx.add(bell(3136, 1.0, partials=((1, 1.0, 3), (2.0, 0.4, 5), (3.0, 0.2, 7))), tIdea + 0.02, 0.035, 0.1)
music.add(shimmer(1.6, 1760), tIdea, 0.015)
# the next morning: the happy waltz
theme(tMorning, tTV2 - 0.05, gain=0.05, chords=MORN_CH, mel=MORN_MEL, pads=MORN_PAD, lead='glock', counter=True, perc=True, bpm=112)
# the forecast: the jingle again
jingle(tTV2, 0.05)
music.add(pad([midi(nm('C3')), midi(nm('E3')), midi(nm('G3'))], tUmb - tTV2 + 0.2, cutoff=1300, a=0.4, r=0.3), tTV2 + 0.6, 0.035)
# "Sunny. Bring an umbrella.": the umbrella opens; the final sting
music.add(stab(['D4', 'F#4', 'A4', 'D5'], 0.4, 3200), tOpen + 0.18, 0.045)
for k, n_ in enumerate(['D5', 'F#5', 'A5', 'D6']): music.add(celesta(midi(nm(n_)), 1.2), tOpen + 0.2 + k * 0.08, 0.025, -0.3 + k * 0.2)
theme(tOpen + 0.6, D - 0.2, gain=0.04, chords=MORN_CH, mel=MORN_MEL, pads=MORN_PAD, lead='glock', counter=False, perc=True, bpm=112)
music.add(stab(['D4', 'F#4', 'A4', 'D5'], 0.6, 3200), END + 0.1, 0.04)
music.add(shimmer(1.8, 2349), END + 0.1, 0.015)

# ================= sound design =================
# rain: outside, muffled inside the shop, a storm at night, a downpour on "and it rained"
rain_st(0.0, tPaper + 0.05, 0.03, 0.9, 1)
rain_st(tPaper, tPaperOut + 0.05, 0.018, 0.7, 2)
rain_st(tPaperOut, tShop + 0.05, 0.03, 0.9, 3)
rain_st(tShop, tStorm + 0.05, 0.022, 0.8, 4, muffled=True)
rain_st(tStorm, tTV + 0.05, 0.04, 1.4, 5)
rain_st(tRained, tBench + 0.05, 0.05, 1.8, 6)
rain_st(tBench, tBook + 0.05, 0.035, 1.3, 7)
rain_st(tBook, tShrug + 0.05, 0.02, 1.0, 8)
rain_st(tShrug, tMorning + 0.05, 0.035, 1.3, 9)
amb.add(fade(wind(tTV - tStorm, 400), 0.3, 0.3), tStorm, 0.012)
# thunder after every flash
for k, tb in enumerate(BOLTS): thunder(tb, 0.05 if k != 2 else 0.035, close=(k != 2), seed=k)
thunder(tCart0 + 2.8, 0.02, close=False, seed=9)
thunder(tBench + 0.4, 0.02, close=False, seed=10)
# the opening: the bench umbrella drips
for k in range(4): sfx.add(drip(900 + k * 70, k), w('n01', 13) + 0.2 + k * 0.33, 0.012, 0.2)
# the newspaper
sfx.add(paper(1), tPaper - 0.02, 0.035, 0.1)
sfx.add(soft_kick(0.25, 120, 60), tStamp, 0.03)
# people hurrying past: wet footsteps
for k in range(14): sfx.add(wet_step(k), ls('n04') + 0.05 + k * 0.17, 0.016, -0.3 + (k % 3) * 0.3)
# she takes the bench umbrella and opens it
for k in range(5): sfx.add(wet_step(20 + k), w('n04', 4) + k * 0.26, 0.016, 0.1)
sfx.add(umbrella_open(), tGrab + 0.3, 0.035, 0.2)
# Bramble's grumble: a door creak... and inside the shop: the clock, a sad drip
for k in range(int((tStorm - tShop) / 0.5)): sfx.add(tick(), tShop + k * 0.5, 0.008, -0.3)
for k in range(3): sfx.add(drip(700, 30 + k), tShop + 0.6 + k * 1.1, 0.012, 0.3)
sfx.add(muffled_knock(2), tBoard + 0.2, 0.012)
# hiding behind the post box: a gulp, cloth
sfx.add(cloth(0.4, 2), w('n07', 4) + 0.1, 0.02)
sfx.add(glide(320, 170, 0.18), w('n07', 10) + 0.1, 0.012)
# 3 o'clock: the tower strikes three
for k in range(3): clock_bong(tClock + 0.25 + k * 1.05, 0.045)
# the cart: creaking wheels and rattling umbrellas, his heavy steps
cart_rattle(tCart0, tJump + 0.3, 0.03, 1)
for k in range(int((tJump - tCart0) / 0.36)): sfx.add(wet_step(40 + k), tCart0 + 0.1 + k * 0.36, 0.018, -0.1)
# the jump: a whoosh, the landing splash
sfx.add(whoosh(0.4), tJump - 0.1, 0.035)
sfx.add(ov(soft_kick(0.3, 100, 45), bp(noise(0.3), 800, 5000) * np.exp(-tvec(0.3) * 12)), tJump + 0.55, 0.04)
# the hat: cloth
sfx.add(cloth(0.45, 5), tHat - 0.1, 0.025)
# the TV studio: a channel-change click and a little crowd laugh of approval? (no): a TV hum
sfx.add(ov(hp(noise(0.08), 3000) * np.exp(-tvec(0.08) * 50), pop() * 0.5), tTV - 0.03, 0.03)
amb.add(fade(hum(tRained - tTV, 60) * 0.5 + hp(noise(tRained - tTV), 6000) * 0.05, 0.1, 0.1), tTV, 0.01)
amb.add(fade(hum(tUmb + 3.0 - tTV2, 60) * 0.5 + hp(noise(tUmb + 3.0 - tTV2), 6000) * 0.05, 0.1, 0.1), tTV2, 0.01)
sfx.add(ov(hp(noise(0.08), 3000) * np.exp(-tvec(0.08) * 50), pop() * 0.5), tTV2 - 0.03, 0.03)
# "...and it rained": a sudden downpour splash and grumbles
sfx.add(rain_tex(0.8, 2.0, 11) * np.linspace(1, 0, secs(0.8)), tRained, 0.04)
sfx.add(crowd(1.4, 2), tRained + 0.3, 0.012)
# the Phantom at work: he sets down the umbrella
sfx.add(knock(False, 7), tBench + 1.6, 0.02, 0.1)
for k in range(4): sfx.add(wet_step(60 + k), tBench + 0.1 + k * 0.3, 0.014, 0.2)
# the notebook: a page and pencil tallies, then the big number
sfx.add(paper(3), tBook - 0.02, 0.03)
for k in range(12): sfx.add(pencil(k), tBook + 0.12 + k * 0.075, 0.018, (k % 2 - 0.5) * 0.3)
sfx.add(pop(), tBookHit, 0.03)
# the idea: the light-bulb ding is in the score; the next morning: birds, the shop bell, a happy crowd
amb.add(fade(birds(tTV2 - tMorning, 3), 0.3, 0.3), tMorning, 0.02)
amb.add(fade(birds(D - END, 4), 0.3, 0.3), END, 0.02)
shop_bell(tMorning + 0.6, 0.025)
shop_bell(tMorning + 2.4, 0.02)
sfx.add(crowd(tTV2 - tMorning, 5), tMorning + 0.1, 0.014)
# the umbrella opens
sfx.add(umbrella_open(), tOpen - 0.12, 0.05, 0.1)
sfx.add(bell(2637, 0.7, partials=((1, 1.0, 3), (2.0, 0.3, 5))), tOpen + 0.55, 0.018, 0.3)   # the wink
# end card
sfx.add(whoosh(0.6), END - 0.3, 0.03)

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
mus = reverb(music.buf[:n], wet=0.2, length=1.5, decay=3.0)[:n]
fx = reverb(sfx.buf[:n], wet=0.14, length=1.2, decay=3.2)[:n]
bed = mus * 2.5 + amb.buf[:n] * 2.0
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.6 + to_st(vo, 0) * 0.92
import protect as _pr   # keep every word on top of the bed
_vo = to_st(vo, 0) * 0.92
out = _vo + _pr.protect(out - _vo, _vo, SR)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
