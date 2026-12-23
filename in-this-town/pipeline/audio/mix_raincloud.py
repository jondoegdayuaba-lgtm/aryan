"""Score + sound design for "In This Town: The Rain Cloud" (Part 17, funny then heartfelt).

Usage: venv/bin/python audio/mix_raincloud.py render/ep/raincloud/build
Writes <build>/mix.wav (48 kHz stereo).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/raincloud/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- the picture's timeline (matches ep/raincloud/shots.js) ----
POPS, COOKIE, SMALL, BIG, THUNDER = w('l01', 13), w('k1', 4), ls('l02'), w('l02', 5), w('l02', 9) + 0.1
DAD, MEATLOAF, SO, TUESDAY = ls('l03'), w('l03', 8), w('l03', 9), w('l03', 16)
WEATHER, SUNNY_W, EVERY, SNEEZE = ls('l04'), w('l04', 5) + 0.1, w('l04', 7), le('l04') + 0.02
MAYOR, SPEECH, TENT = ls('l05'), w('l05', 7), w('l05', 8)
GRANDMA, NOTONCE, TRUTH = ls('l06'), w('l06', 9), w('l06', 14)
DRAWING, POTATO, SUNNY1 = ls('l07'), w('g1', 4), ls('l08')
BEE, K, SUNNY2 = ls('l09'), w('g2', 5), ls('l10')
LEO, HIS, CLOUDY, ALL, EVEN = ls('l11'), w('l11', 8), ls('l12'), w('l12', 8), w('l12', 11)
SCHOOL, STORMBOY, EVERYONE = ls('l13'), w('l13', 7), w('l13', 8)
ASKED, WITHOUT, OURSELVES = ls('l14'), w('l14', 7), ls('g3')
WENT, SAT, AND_I = ls('l15'), w('l15', 5), w('l15', 15)
LOOKUP, NOBODY, NOBODY_E = ls('l16'), ls('k2'), le('k2')
TOLD, ILIKE = ls('l17'), w('l17', 3)
SUN, JUST = w('l18', 2), w('l18', 5)
LOOKED, THEN, SMALLER = ls('l19'), w('l19', 4), w('l19', 11)
SUMMER, FRIEND_AND, HIGHFIVE = ls('l20'), w('l20', 8), w('l20', 12)
HAIRCUT, BADONE, ASKME, I_Q = ls('l21'), w('l21', 5), w('l21', 9), w('l21', 13)
YES = w('l22', 2) + 0.15
LAST, WET = ls('l23'), w('l23', 5)
END_VO = le('l23')

# ---- voices for the little extras (Kokoro, pitched) ----
_k = None
def voice(text, v, f0=230, formant=1.15, speed=1.05):
    global _k
    import parselmouth
    from parselmouth.praat import call
    if _k is None:
        from kokoro_onnx import Kokoro
        P = os.path.join(HERE, '..', 'tts')
        _k = Kokoro(os.path.join(P, 'kokoro-v1.0.onnx'), os.path.join(P, 'voices-v1.0.bin'))
    a, sr = _k.create(text, voice=v, speed=speed, lang='en-us')
    s = parselmouth.Sound(a.astype(np.float64), sampling_frequency=sr)
    y = call(s, 'Change gender', 75, 500, formant, f0, 1.2, 1.0).values[0]
    y = sps.resample_poly(y, SR // sr, 1)
    return fade(y / (np.abs(y).max() + 1e-9), 0.01, 0.08)

def crowd(lines, t0, gain=0.05, spread=0.16):
    pans = (-0.6, 0.45, -0.2, 0.25, 0.6, -0.45, 0.05, 0.35)
    for i, (txt, v, f0, fm) in enumerate(lines):
        sfx.add(voice(txt, v, f0=f0, formant=fm, speed=1.1), t0 + i * spread, gain, pans[i % len(pans)])

KID_LAUGHS = [("Ha ha ha!", 'am_puck', 245, 1.12), ("Hahaha!", 'af_sky', 270, 1.12), ("Hee hee hee!", 'af_bella', 265, 1.1),
              ("Ha! Ha ha!", 'am_liam', 230, 1.16), ("Ha ha!", 'af_nicole', 255, 1.1)]
GROWNUPS = [("Ugh.", 'am_michael', 120, 1.0), ("Not again.", 'af_nicole', 200, 1.0), ("Here we go.", 'am_onyx', 105, 1.0),
            ("Oh, come on.", 'af_sarah', 210, 1.0)]

# ---- weather ----
def slow_mod(n, rate, seed):
    """a smooth random wobble 0..1, n samples"""
    r = np.random.default_rng(seed)
    k = max(4, int(n / SR * rate) + 2)
    return np.interp(np.arange(n), np.linspace(0, n, k), r.random(k))

def rain(d, amount=1.0, seed=0, plinks=0.0, low=1800, high=8000):
    r = np.random.default_rng(seed)
    n = secs(d)
    hiss = bp(r.normal(0, 1, n), low, high) * (0.75 + 0.25 * slow_mod(n, 3, seed))
    hiss /= np.abs(hiss).max()
    imp = np.zeros(n)
    k = int(d * (25 + 170 * amount))
    idx = r.integers(0, n, k); imp[idx] = r.uniform(0.2, 1.0, k) * np.where(r.random(k) < 0.5, 1, -1)
    ker = bp(r.normal(0, 1, secs(0.006)), 1800, 7000) * np.exp(-np.arange(secs(0.006)) / SR * 700)
    drops = sps.fftconvolve(imp, ker)[:n]
    drops /= np.abs(drops).max() + 1e-9
    x = hiss * (0.2 + 0.6 * amount) + drops * (0.9 - 0.35 * amount)
    t = 0.0
    while plinks > 0 and t < d - 0.2:
        dr = drip(r.uniform(700, 1500), int(r.integers(0, 10 ** 6)))
        s = secs(t); x[s:s + len(dr)] += dr[:n - s] * r.uniform(0.2, 0.5)
        t += r.exponential(1 / plinks)
    return fade(x / (np.abs(x).max() + 1e-9), 0.12, 0.25)

def patter(d, seed=0, rate=26):
    """rain on a stretched umbrella: soft taps on fabric"""
    r = np.random.default_rng(seed)
    n = secs(d)
    imp = np.zeros(n)
    k = int(d * rate)
    idx = r.integers(0, n, k); imp[idx] = r.uniform(0.3, 1.0, k)
    ker = bp(r.normal(0, 1, secs(0.02)), 500, 2600) * np.exp(-np.arange(secs(0.02)) / SR * 260)
    x = sps.fftconvolve(imp, ker)[:n]
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.15)

def stereo_rain(t0, d, gain, amount=1.0, seed=0, plinks=0.0, width=0.55):
    sfx.add(rain(d, amount, seed, plinks), t0, gain, -width)
    sfx.add(rain(d, amount, seed + 50, plinks), t0, gain, width)

def thunder(d=3.0, seed=0, crack=1.0):
    r = np.random.default_rng(seed)
    n = secs(d); t = np.arange(n) / SR
    rum = lp(r.normal(0, 1, n), 110); rum /= np.abs(rum).max()
    rolls = np.zeros(n)
    for i in range(5):
        c = r.uniform(0.05, d * 0.55)
        rolls += np.exp(-((t - c) / r.uniform(0.15, 0.4)) ** 2) * r.uniform(0.4, 1)
    rum *= np.exp(-t * 1.1) * (1 - np.exp(-t * 25)) + 0.5 * rolls * np.exp(-t * 0.8)
    cr = bp(r.normal(0, 1, n), 500, 5000) * np.exp(-t * 13) * crack
    x = rum + cr / (np.abs(cr).max() + 1e-9) * 0.5 * crack
    return fade(x / np.abs(x).max(), 0.002, 0.4)

def poof(big=1.0):
    """a cloud puffs into being"""
    d = 0.5; t = tvec(d)
    x = bp(noise(d), 250, 2400) * np.exp(-t * 9) * (1 - np.exp(-t * 300))
    return ov(x / np.abs(x).max(), pop() * 0.6, soft_kick(0.3, 90 * big, 50) * 0.5)

def plip(seed=0):
    return drip(1100, seed)

def deflate(d=1.1):
    t = tvec(d)
    f = 820 * (240 / 820) ** (t / d) * (1 + 0.02 * np.sin(2 * np.pi * 9 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.7 + bp(noise(d), 700, 3000) * 0.3
    return fade(x / np.abs(x).max() * (1 - t / d * 0.6), 0.03, 0.2)

def fwump():
    """an umbrella snapping open"""
    return ov(cloth(0.3, 7) * 0.8, pop() * 0.5, whoosh(0.22) * 0.5)

def buzzer(d=0.75):
    t = tvec(d)
    x = lp(sps.square(2 * np.pi * 110 * t) + 0.6 * sps.square(2 * np.pi * 166 * t), 1800)
    return fade(x / np.abs(x).max(), 0.005, 0.05)

def backup_beeps(n=3, gap=0.62):
    out = np.zeros(secs(n * gap + 0.1))
    for i in range(n):
        b = sine(1040, 0.34, a=0.005, r=0.02); s = secs(i * gap)
        out[s:s + len(b)] += b
    return out

def school_bell(d=1.1):
    t = tvec(d)
    x = bell(1320, d, partials=((1, 1.0, 1.5), (2.7, 0.5, 2.5), (5.1, 0.25, 4))) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 18 * t)))
    return fade(x, 0.002, 0.2)

def sprinkler(d, seed=0):
    r = np.random.default_rng(seed)
    n = secs(d); out = hp(r.normal(0, 1, n), 3000) * 0.15
    t = 0.0
    while t < d - 0.05:
        c = hp(r.normal(0, 1, secs(0.03)), 2500) * np.exp(-np.arange(secs(0.03)) / SR * 120)
        s = secs(t); out[s:s + len(c)] += c[:n - s] * 0.8
        t += 0.11
    return fade(out / np.abs(out).max(), 0.05, 0.1)

def slap():
    d = 0.2; t = tvec(d)
    x = bp(noise(d), 700, 6000) * np.exp(-t * 50)
    return ov(x / np.abs(x).max(), soft_kick(0.15, 240, 130) * 0.4)

def chew(d, seed=0):
    r = np.random.default_rng(seed); n = secs(d); t = np.arange(n) / SR
    x = lp(r.normal(0, 1, n), 900) * np.maximum(0, np.sin(2 * np.pi * 2.4 * t)) ** 3
    return fade(x / np.abs(x).max(), 0.02, 0.05)

def sniff():
    d = 0.3; t = tvec(d)
    return fade(bp(noise(d), 1800, 6000) * (t / d) ** 1.5, 0.01, 0.03) * 2.5

def slide_whistle(f0, f1, d):
    t = tvec(d)
    f = f0 * (f1 / f0) ** (t / d) * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.08 * bp(noise(d), 1500, 6000)
    return fade(x / np.abs(x).max(), 0.02, 0.08)

def twinkle(base=2093):
    return ov(shimmer(1.2, base) * 0.6, bell(base, 1.4) * 0.5, bell(base * 1.5, 1.2) * 0.3)

def clink(f=3100):
    return bell(f, 0.4, partials=((1, 1.0, 9), (2.4, 0.4, 14)))

# ---- instruments ----
def brass(f, d, bright=2200):
    x = saw(f, d) * 0.5 + saw(f * 1.004, d) * 0.35 + saw(f * 0.5, d) * 0.25
    return lp(x, bright) * env_adsr(secs(d), 0.03, 0.12, 0.75, 0.12)

def stab(names, d=0.22, bright=2600):
    return ov(*[brass(midi(nm(n)), d, bright) for n in names])

def tuba(f, d):
    return lp(saw(f, d) * 0.7 + saw(f * 1.003, d) * 0.5 + np.sin(2 * np.pi * f * tvec(d)) * 0.6, 700) * env_adsr(secs(d), 0.04, 0.1, 0.8, 0.1)

def bwomp(t0, gain=0.2, notes=('C3', 'B2', 'A#2', 'A2'), last=0.7):
    """the comic 'that was not great' slide down"""
    t = t0
    for i, n in enumerate(notes):
        dd = last if i == len(notes) - 1 else 0.17
        x = tuba(midi(nm(n)), dd + 0.04)
        if i == len(notes) - 1:
            tt = tvec(dd + 0.04); x = x * (1 + 0.015 * np.sin(2 * np.pi * 6 * tt))
        music.add(x, t, gain); t += dd

def glock(f, d=1.3):
    return ov(music_box(f, d) * 0.7, bell(f * 2, d * 0.6, partials=((1, 1.0, 3), (2.76, 0.3, 6))) * 0.25)

def uke(f, d=0.5):
    return pluck(f, d, 0.68)

def arp_up(t0, notes, gain=0.12, step=0.08):
    for i, n in enumerate(notes):
        music.add(glock(midi(nm(n)), 1.4), t0 + i * step, gain, -0.3 + 0.6 * i / max(1, len(notes) - 1))

# ---- the town tune: original, F major, 96 bpm ----
BEAT = 60 / 96
THEME = [('F4', .5), ('A4', .5), ('C5', 1), ('A4', .5), ('G4', .5), ('F4', 1),
         ('G4', .5), ('A4', .5), ('A#4', 1), ('A4', .5), ('G4', .5), ('E4', 1),
         ('F4', .5), ('A4', .5), ('C5', 1), ('D5', .5), ('C5', .5), ('A4', 1),
         ('G4', .5), ('A4', .5), ('G4', .5), ('E4', .5), ('F4', 2),
         ('A4', .5), ('C5', .5), ('F5', 1), ('E5', .5), ('D5', .5), ('C5', 1),
         ('A#4', .5), ('D5', .5), ('F5', 1), ('E5', .5), ('D5', .5), ('C5', 1),
         ('A4', .5), ('C5', .5), ('D5', .5), ('C5', .5), ('A4', 1), ('F4', 1),
         ('G4', .5), ('A4', .5), ('A#4', .5), ('G4', .5), ('F4', 2)]
CH = {'F': ['F2', 'C3', 'A3', 'C4', 'F4'], 'C': ['C2', 'G2', 'E3', 'A#3', 'C4'], 'Dm': ['D2', 'A2', 'F3', 'A3', 'D4'],
      'Bb': ['A#1', 'F2', 'D3', 'F3', 'A#3']}
HALF = ['F', 'F', 'C', 'C', 'F', 'Dm', 'C', 'F', 'F', 'F', 'Bb', 'Bb', 'F', 'Dm', 'C', 'F']   # one chord per half bar

def theme(t0, t1, gain=0.26, start=0, lead='uke', drums=True, bass=True, strum=True, tempo=1.0, glk=True):
    bt = BEAT / tempo
    t, k = t0, start
    while t < t1 - 0.05:
        n, b = THEME[k % len(THEME)]
        f = midi(nm(n)); pan = 0.18 if k % 2 else -0.18
        if lead == 'uke':
            music.add(uke(f, 0.5), t, gain * 0.5, pan)
            if glk: music.add(glock(f * 2, 0.9), t, gain * 0.12, -pan)
        elif lead == 'glock':
            music.add(glock(f, 1.5), t, gain * 0.42, pan)
        elif lead == 'pizz':
            music.add(pluck(f, 0.22, 0.5), t, gain * 0.5, pan)
        k += 1; t += b * bt
    beat0 = sum(b for _, b in THEME[:start % len(THEME)])
    nb = int((t1 - t0) / bt + 0.5)
    for i in range(nb):
        tt = t0 + i * bt
        if tt > t1 - 0.05: break
        ch = CH[HALF[int((beat0 + i) // 2) % len(HALF)]]
        if bass:
            music.add(pluck(midi(nm(ch[0 if i % 2 == 0 else 1])), 0.45, 0.3), tt, gain * 0.5)
        if strum and i % 2 == 1:
            for j, x in enumerate(ch[2:]):
                music.add(uke(midi(nm(x)), 0.3), tt + j * 0.014, gain * 0.13, 0.35)
        if drums:
            if i % 2 == 0: music.add(soft_kick(0.25, 95, 46), tt, gain * 0.4)
            else: music.add(lp(hp(noise(0.16), 900), 5000) * fade(np.ones(secs(0.16)), 0.01, 0.12), tt, gain * 0.13, 0.15)
            music.add(hp(noise(0.06), 5000) * fade(np.ones(secs(0.06)), 0.005, 0.05), tt + bt / 2, gain * 0.05, -0.3)

def warm_pad(t0, t1, gain=0.08, start=0, tempo=1.0):
    bt = BEAT / tempo
    beat0 = sum(b for _, b in THEME[:start % len(THEME)])
    i = 0
    while t0 + i * 2 * bt < t1 - 0.1:
        ch = CH[HALF[int(beat0 // 2 + i) % len(HALF)]]
        dd = min(2 * bt + 0.6, t1 - (t0 + i * 2 * bt) + 0.6)
        music.add(pad([midi(nm(x)) for x in ch[1:]], dd, cutoff=1400, a=0.4, r=0.6), t0 + i * 2 * bt, gain)
        i += 1

# Leo's tune: original, D minor, on a music box
SAD = [('A4', 1.5), ('G4', .5), ('F4', 1), ('D4', 1),
       ('E4', 1), ('F4', .5), ('G4', .5), ('A4', 2),
       ('A#4', 1.5), ('A4', .5), ('G4', 1), ('E4', 1),
       ('F4', 1), ('E4', 1), ('D4', 2),
       ('A4', 1.5), ('C5', .5), ('A#4', 1), ('A4', 1),
       ('G4', 1), ('A4', .5), ('A#4', .5), ('A4', 2),
       ('D5', 1.5), ('C5', .5), ('A#4', 1), ('G4', 1),
       ('A4', 1), ('E4', 1), ('D4', 2)]
SAD_CH = [['D2', 'A2', 'F3', 'A3'], ['A1', 'E2', 'C3', 'E3'], ['G1', 'D2', 'A#2', 'D3'], ['D2', 'A2', 'F3', 'A3'],
          ['F1', 'C2', 'A2', 'C3'], ['C2', 'G2', 'E3', 'G3'], ['A#1', 'F2', 'D3', 'F3'], ['A1', 'E2', 'C#3', 'E3']]

def sad(t0, t1, gain=0.2, start=0, tempo=0.72, piano=False):
    bt = BEAT / tempo
    t, k = t0, start
    while t < t1 - 0.1:
        n, b = SAD[k % len(SAD)]
        f = midi(nm(n))
        x = ov(music_box(f, 2.2) * 0.8, pluck(f, 1.2, 0.3) * 0.4) if not piano else ov(pluck(f, 1.6, 0.35), music_box(f, 1.6) * 0.3)
        music.add(x, t, gain * 0.55, 0.15 if k % 2 else -0.15)
        k += 1; t += b * bt
    bar = 4 * bt; i = 0
    beat0 = sum(b for _, b in SAD[:start % len(SAD)])
    while t0 + i * bar < t1 - 0.2:
        ch = SAD_CH[int(beat0 / 4 + i) % len(SAD_CH)]
        dd = min(bar + 0.6, t1 - (t0 + i * bar) + 0.6)
        music.add(pad([midi(nm(x)) for x in ch], dd, cutoff=1000, a=0.5, r=0.6), t0 + i * bar, gain * 0.32)
        i += 1

def tiptoe(t0, t1, gain=0.2, root='F3'):
    """pizzicato sneaking for the little liars"""
    seq = [0, 4, 7, 4, 2, 5, 9, 5, 0, 4, 7, 12, 11, 7, 5, 2]
    i, t = 0, t0
    while t < t1 - 0.05:
        music.add(pluck(midi(nm(root) + seq[i % len(seq)]), 0.18, 0.45), t, gain, 0.2 if i % 2 else -0.2)
        if i % 4 == 0: music.add(pluck(midi(nm(root) - 12 + (0 if i % 8 == 0 else 7)), 0.3, 0.3), t, gain * 0.8)
        i += 1; t += BEAT / 2

def march(t0, t1, gain=0.2):
    """the mayor's pompous oom-pah"""
    bass = ['F2', 'C2', 'F2', 'C2', 'A#1', 'F2', 'C2', 'C2']
    ch = [['A3', 'C4', 'F4'], ['G3', 'C4', 'E4'], ['A3', 'C4', 'F4'], ['G3', 'C4', 'E4'], ['A#3', 'D4', 'F4'], ['A3', 'C4', 'F4'], ['G3', 'A#3', 'E4'], ['G3', 'C4', 'E4']]
    bt = BEAT * 0.8; i = 0; t = t0
    while t < t1 - 0.05:
        music.add(tuba(midi(nm(bass[i % 8])), bt * 0.8), t, gain * 0.9)
        music.add(stab(ch[i % 8], bt * 0.45, 1800), t + bt, gain * 0.45, 0.15)
        if i % 2 == 0: music.add(soft_kick(0.3, 80, 40), t, gain * 0.7)
        music.add(hp(noise(0.08), 3000) * fade(np.ones(secs(0.08)), 0.002, 0.07), t + bt, gain * 0.2, -0.2)
        i += 1; t += 2 * bt

# ================= music =================
music.add(twinkle(2093), 0.05, 0.08)
theme(0.15, COOKIE - 0.25, gain=0.25)                                   # hook: the rule
tiptoe(COOKIE + 0.6, BIG - 0.2, gain=0.15)                              # small lies: drizzle
music.add(stab(['A#2', 'C#3', 'F3', 'A#3'], 0.7, 1500), BIG - 0.02, 0.1)  # big lies
music.add(drone(43.65, DAD - BIG, 0.2, 0.6, beat=0.3), BIG, 0.06)
# Dad and the meatloaf: the tune on plucks, light
theme(DAD + 0.05, TUESDAY - 0.1, gain=0.2, start=0, lead='pizz', drums=True, strum=False)
music.add(stab(['C4', 'E4', 'G4'], 0.15), TUESDAY + 0.25, 0.08); music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.5), TUESDAY + 0.42, 0.09)
# the weatherman: a little news sting, then the tune
for i, n in enumerate([['F4', 'A4', 'C5'], ['F4', 'A4', 'C5'], ['G4', 'C5', 'E5']]):
    music.add(stab(n, 0.13 if i < 2 else 0.5, 3000), WEATHER + i * 0.17, 0.09)
theme(WEATHER + 0.75, MAYOR - 0.2, gain=0.18, start=16, lead='uke', drums=False)
# the mayor: pomp in the pouring rain
march(MAYOR + 0.05, GRANDMA - 0.25, gain=0.12)
# Grandma: warm, slower, on bells
theme(GRANDMA + 0.1, POTATO - 0.25, gain=0.2, start=0, lead='glock', drums=False, strum=True, tempo=0.82)
warm_pad(GRANDMA + 0.1, POTATO - 0.2, 0.07, start=0, tempo=0.82)
music.add(twinkle(2637), NOTONCE + 0.1, 0.06)
bwomp(POTATO + 0.7, 0.14, notes=('C3', 'B2', 'A#2'), last=0.35)
arp_up(SUNNY1 + 0.02, ['F5', 'A5', 'C6', 'F6'], 0.1)
# the spelling bee
tiptoe(BEE + 0.05, K - 0.15, gain=0.12, root='D3')
music.add(slide_whistle(900, 280, 0.6), K + 0.18, 0.07)
arp_up(SUNNY2 + 0.02, ['F5', 'A5', 'C6', 'F6', 'A6'], 0.1)
# Leo: his own little tune, alone
sad(LEO + 0.15, ASKED - 0.2, gain=0.2, start=0, tempo=0.72)
# the evening porch and Grandma's answer
sad(ASKED + 0.1, WENT - 0.3, gain=0.15, start=16, tempo=0.6)
music.add(pad([midi(nm(x)) for x in ['A#2', 'F3', 'A3', 'D4']], WENT - OURSELVES + 0.4, cutoff=1300, a=0.8, r=0.8), OURSELVES - 0.1, 0.09)
# next door: a steady little heartbeat of plucks
t = WENT + 0.05; i = 0
while t < LOOKUP - 0.2:
    music.add(pluck(midi(nm(['D3', 'A3', 'F3', 'A3'][i % 4])), 0.5, 0.3), t, 0.1, -0.1); t += BEAT * 0.9; i += 1
sad(SAT + 0.3, LOOKUP - 0.1, gain=0.13, start=0, tempo=0.6, piano=True)
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'F4']], ILIKE - LOOKUP, cutoff=800, a=0.8, r=0.4), LOOKUP, 0.07)
# the sun comes out: shimmer, then the town tune, slow, on bells
music.add(reverse_swell(1.0), SUN - 1.0, 0.05)
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'A3', 'C4', 'F4']], SUMMER - SUN, cutoff=1800, a=1.2, r=0.8), SUN, 0.1)
theme(SUN + 0.2, SUMMER - 0.3, gain=0.18, start=0, lead='glock', drums=False, bass=False, strum=False, tempo=0.7)
music.add(twinkle(3136), SMALLER + 0.1, 0.07)
# summer: the whole band
theme(SUMMER - 0.05, BADONE - 0.1, gain=0.28, start=24, tempo=1.1)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.3, 3000), HIGHFIVE, 0.08)
# the haircut
bwomp(BADONE + 0.05, 0.11, notes=('D3', 'C#3', 'C3', 'B2'), last=0.8)
for i in range(3):
    music.add(glock(midi(nm('C6')), 0.9), ASKME + 0.4 + i * 0.6, 0.05)
# "I said yes." ... plip ... then the tune, warm, to the end
theme(LAST - 0.15, D - 0.8, gain=0.22, start=0, lead='uke', drums=False, tempo=0.95)
warm_pad(LAST - 0.15, D - 0.6, 0.06)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 1.4, 2400), min(D - 1.7, END_VO + 0.5), 0.09)
music.add(twinkle(2794), min(D - 1.6, END_VO + 0.55), 0.06)

# ================= sfx =================
# ambience: birds in the sun, a room at dinner, crickets in the evening
for a, b in [(0, BIG), (WEATHER, MAYOR), (GRANDMA, LEO), (LEO, ASKED), (SUN + 0.6, D)]:
    amb.add(birds(b - a, seed=int(a)), a, 0.035 if a != LEO else 0.02, 0.3)
amb.add(lp(noise(D), 600) * 0.025, 0, 1.0)
amb.add(crickets(SUN - ASKED + 0.5, seed=5), ASKED, 0.04)
# the rule: POP
sfx.add(poof(), POPS - 0.02, 0.22)
for i in range(4): sfx.add(plip(i), POPS + 0.5 + i * 0.33, 0.05, 0.2)
stereo_rain(POPS + 0.45, SMALL - POPS - 0.3, 0.022, 0.25, 1, plinks=3)
stereo_rain(COOKIE + 0.3, BIG - COOKIE - 0.2, 0.03, 0.5, 2, plinks=4)
sfx.add(thunder(1.6, 1, 0.0), COOKIE + 0.15, 0.06)
# big lies: a thunderstorm
stereo_rain(BIG - 0.1, le('l02') - BIG + 0.1, 0.014, 1.0, 3)
stereo_rain(le('l02'), DAD - le('l02') + 0.15, 0.045, 1.0, 33)
sfx.add(bp(noise(0.25), 900, 6000) * np.exp(-tvec(0.25) * 18), THUNDER, 0.12, 0.2)     # the flash: a crack
sfx.add(thunder(1.8, 2, 0.6), le('l02') + 0.02, 0.17)                                 # then the boom
# dinner: the meatloaf lie, the umbrella, chewing
sfx.add(poof(0.9), MEATLOAF - 0.02, 0.18)
sfx.add(plip(5), MEATLOAF + 0.5, 0.05)
stereo_rain(MEATLOAF + 0.4, SO - MEATLOAF - 0.3, 0.018, 0.3, 4, plinks=3)
sfx.add(fwump(), SO + 0.08, 0.2)
sfx.add(patter(WEATHER - SO - 0.2, 5), SO + 0.25, 0.06, -0.2)
sfx.add(chew(TUESDAY - SO - 0.3, 6), SO + 0.25, 0.04, 0.2)
for t in (SO + 0.5, SO + 1.2): sfx.add(clink(3100), t, 0.04, 0.3)
sfx.add(bell(2349, 0.8), TUESDAY + 0.3, 0.04)
# the weatherman: POP, rain on his suit, the sneeze
sfx.add(poof(), SUNNY_W - 0.02, 0.2)
stereo_rain(SUNNY_W + 0.3, EVERY - SUNNY_W, 0.025, 0.4, 6, plinks=3)
stereo_rain(EVERY, MAYOR - EVERY, 0.035, 0.6, 7, plinks=4)
sfx.add(voice("Ah... choo!", 'am_onyx', f0=125, formant=1.0, speed=1.1), SNEEZE - 0.05, 0.09, 0.1)
# the mayor: pouring rain on everyone's umbrellas, thunder, grumbles
stereo_rain(MAYOR - 0.05, GRANDMA - MAYOR + 0.05, 0.035, 1.0, 8)
sfx.add(patter(GRANDMA - MAYOR, 9, 60), MAYOR, 0.04, 0.3)
sfx.add(thunder(3.0, 4, 1.0), SPEECH, 0.15)
crowd(GROWNUPS, SPEECH + 0.6, 0.028, 0.35)
# Grandma: the rocking chair creaks, the sun
creaks = [(GRANDMA, BEE), (ASKED, WENT)]
for a, b in creaks:
    t = a + 0.5; i = 0
    while t < b - 0.4:
        sfx.add(creak(0.5, 20 + i), t, 0.025, -0.2); t += np.pi / 1.6; i += 1
sfx.add(twinkle(2349), GRANDMA + 0.2, 0.05)
sfx.add(rustle(0.6, 3), DRAWING + 0.3, 0.06, 0.2)                 # the drawing
sfx.add(rustle(0.4, 4), POTATO - 0.6, 0.05, -0.2)
sfx.add(twinkle(2794), SUNNY1 + 0.05, 0.06)
# the spelling bee: wrong-answer buzzer, the audience
sfx.add(buzzer(), BEE + 0.35, 0.08, 0.2)
crowd([("Ohhh...", 'af_nicole', 210, 1.0), ("Aww.", 'am_michael', 125, 1.0), ("Ooh.", 'af_sky', 255, 1.12)], BEE + 0.9, 0.025, 0.18)
sfx.add(twinkle(3136), SUNNY2 + 0.05, 0.06)
# Leo moves in: truck reversing, his rain
sfx.add(backup_beeps(3), LEO + 0.05, 0.04, 0.4)
sfx.add(lp(noise(ASKED - LEO), 180) * 0.6, LEO, 0.03)              # the truck's idle
stereo_rain(LEO + 0.2, ASKED - LEO - 0.2, 0.026, 0.4, 10, plinks=3)
for i in range(6): sfx.add(step_sound(i, True), HIS + 0.1 + i * 0.4, 0.05, (-0.15, 0.15)[i % 2])
# lunch, school, Storm Boy
crowd([("No way!", 'af_sky', 265, 1.12), ("Ha ha!", 'am_puck', 240, 1.12), ("Pass the chips!", 'af_bella', 255, 1.1)], EVEN + 0.2, 0.02, 0.5)
sfx.add(school_bell(1.0), SCHOOL + 0.02, 0.035, 0.3)
crowd(KID_LAUGHS, SCHOOL + 0.5, 0.03, 0.14)
crowd([("Storm Boy!", 'am_puck', 245, 1.12), ("Storm Boy!", 'af_sky', 270, 1.12)], STORMBOY + 0.55, 0.035, 0.35)
for i in range(7): sfx.add(step_sound(10 + i, True), EVERYONE + 0.15 + i * 0.42, 0.04)
# the evening: Leo's rain, next door
stereo_rain(WITHOUT - 0.1, WENT - WITHOUT + 0.3, 0.018, 0.4, 12, plinks=2, width=0.3)
for i in range(5): sfx.add(step_sound(20 + i, True), WENT + 0.1 + i * 0.27, 0.05)
stereo_rain(WENT + 0.2, SAT - WENT, 0.022, 0.45, 13, plinks=2)
sfx.add(cloth(0.4, 5), SAT + 0.35, 0.12)                             # I sit down, right in it
stereo_rain(SAT + 0.3, SUN - SAT + 0.3, 0.045, 0.55, 14, plinks=4, width=0.7)
sfx.add(sniff(), NOBODY_E + 0.12, 0.05, -0.1)
# the sun: shimmer, the rain thins, the cloud shrinks away
sfx.add(shimmer(2.2, 1760), SUN, 0.06)
stereo_rain(SUN + 0.5, SMALLER - SUN, 0.02, 0.15, 15, plinks=3)
sfx.add(deflate(1.2), SMALLER + 0.05, 0.07)
for i in range(3): sfx.add(plip(30 + i), SMALLER + 1.3 + i * 0.4, 0.035)
# summer: the sprinkler, laughing, a high five
sfx.add(sprinkler(FRIEND_AND - SUMMER + 0.3, 1), SUMMER, 0.05, -0.2)
sfx.add(voice("Ha ha ha!", 'am_puck', f0=245, formant=1.12), SUMMER + 0.3, 0.04, -0.3)
sfx.add(voice("Ha ha ha ha!", 'am_liam', f0=225, formant=1.16), SUMMER + 0.75, 0.04, 0.3)
sfx.add(slap(), HIGHFIVE, 0.22)
sfx.add(twinkle(2637), HIGHFIVE + 0.03, 0.05)
# the haircut
for i in range(4): sfx.add(step_sound(40 + i, True), HAIRCUT + 0.1 + i * 0.32, 0.05)
sfx.add(twinkle(3520), ASKME + 0.2, 0.03)                           # starry eyes
# "yes." POP. plip.
sfx.add(poof(0.7), YES - 0.02, 0.09)
for i in range(6): sfx.add(plip(50 + i), YES + 0.45 + i * 0.42, 0.04, (-0.1, 0.1)[i % 2])
stereo_rain(YES + 0.4, D - YES - 0.6, 0.012, 0.15, 16, plinks=2, width=0.25)
sfx.add(thunder(1.2, 6, 0.0), YES + 0.25, 0.04)
sfx.add(bell(3520, 0.5, partials=((1, 1.0, 6), (2.76, 0.4, 9))), WET + 0.25, 0.04, -0.3)   # Grandma's wink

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
bed = mus * 1.1 + am * 1.0
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.5 + to_st(vo, 0) * 0.92
if os.environ.get('STEMS'):
    sf.write(f"{B}/stem_bed.wav", (bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.5).astype(np.float32), SR)
    sf.write(f'{B}/stem_vo.wav', (to_st(vo, 0) * 0.92).astype(np.float32), SR)
import protect as _pr   # keep every word on top of the bed (narration is faster now)
_vo = to_st(vo, 0) * 0.92
out = _vo + _pr.protect(out - _vo, _vo, SR)
if os.environ.get('STEMS'):
    sf.write(f"{B}/stem_bed.wav", (out - _vo).astype(np.float32), SR)
    sf.write(f'{B}/stem_vo.wav', _vo.astype(np.float32), SR)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
