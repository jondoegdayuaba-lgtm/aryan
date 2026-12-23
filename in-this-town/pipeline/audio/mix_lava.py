"""Score + sound design for "In This Town: The Floor Is Lava" (Part 18, action comedy, then heartfelt).

Usage: venv/bin/python audio/mix_lava.py render/ep/lava/build
Writes <build>/mix.wav (48 kHz stereo).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/lava/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- the picture's timeline (matches ep/lava/shots.js) ----
TICK1, THREE = 0.95, 1.9
FLOOD, LAVA_W = w('l01', 9), w('l01', 11)
HOUR, DUCK_T = ls('l02'), ls('l03')
JOG, LAND = w('l03', 3) + 0.05, w('l03', 5) + 0.1
GNOME, UNTIL = w('l03', 7), w('l03', 13)
READY, POGO0 = ls('l04'), w('l04', 3)
SALUTE = w('l04', 9)
STICK = w('l05', 4)
ZIP0, ZIP1 = w('l06', 1) + 0.25, w('l06', 4) + 0.75
PT0, PSTEP, HANG = ls('l07') + 0.1, w('l07', 3) + 0.15, w('l07', 6)
RACE_L, GO = ls('l08'), w('l08', 8)
BENCHES, CARS, FENCES = w('l08', 10), w('l08', 13), w('l08', 16)
FIN = w('l09', 1)
BOUGHT, FORTY1, ROW1 = ls('l10'), w('l10', 6), w('l10', 11)
WINNING, NOWAY = ls('l11'), ls('m1')
CRY_L, CRYING = ls('l12'), w('l12', 5)
KID_L, PLAYGROUND = ls('l13'), w('l13', 12)
SAM1 = ls('s1')
HURDLE = w('l14', 3)
GO_M = w('m2', 4)
LOOKED, THEN_KID = ls('l15'), w('l15', 6)
STOOD = ls('l16')
R = [w('l16', 3) - 0.05, w('l16', 9) - 0.15, w('l16', 11) - 0.05, w('l16', 13), w('l16', 15) + 0.15]
LND = [w('l16', 6), w('l16', 9) + 0.3, w('l16', 11) + 0.4, w('l16', 15) + 0.05, w('l16', 15) + 0.6]
PATH, ALMOST, LEGS = ls('l17'), ls('l18'), ls('l19')
STEPPED, STEP = ls('l20'), w('l20', 3) + 0.2
SAMGO = w('l21', 2)
HOPS = [SAMGO + 0.36 * (i + 1) for i in range(6)]
WON, TW = ls('l22'), w('l22', 5) + 0.1
FOUR_L, FOUR, BACK = ls('l23'), w('l23', 3) + 0.05, w('l23', 6) + 0.1
DRAIN0, CONE = w('l23', 4), w('l23', 10)
BOUGHT_IT, TAKE = ls('l24'), w('l24', 4)
SAM_NAME, NF = ls('l25'), w('l25', 5)
GUESS, KACHING = ls('l26'), le('l26') + 0.05
END_VO = le('l26')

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

def crowd(lines, t0, gain=0.05, spread=0.16, mix=None):
    pans = (-0.6, 0.45, -0.2, 0.25, 0.6, -0.45, 0.05, 0.35)
    for i, (txt, v, f0, fm) in enumerate(lines):
        (mix or sfx).add(voice(txt, v, f0=f0, formant=fm, speed=1.1), t0 + i * spread, gain, pans[i % len(pans)])

CHEER = [("Yay!", 'af_sky', 270, 1.12), ("Woo!", 'am_puck', 245, 1.12), ("Go Maya!", 'af_bella', 265, 1.1),
         ("Yeah!", 'am_liam', 230, 1.16), ("Woo hoo!", 'af_nicole', 255, 1.1)]
KID_LAUGHS = [("Ha ha ha!", 'am_puck', 245, 1.12), ("Hahaha!", 'af_sky', 270, 1.12), ("Hee hee!", 'af_bella', 265, 1.1),
              ("Ha! Ha ha!", 'am_liam', 230, 1.16)]

# ---- sound effects ----
def poof(big=1.0):
    d = 0.5; t = tvec(d)
    x = bp(noise(d), 250, 2400) * np.exp(-t * 9) * (1 - np.exp(-t * 300))
    return ov(x / np.abs(x).max(), pop() * 0.6, soft_kick(0.3, 90 * big, 50) * 0.5)

def twinkle(base=2093):
    return ov(shimmer(1.2, base) * 0.6, bell(base, 1.4) * 0.5, bell(base * 1.5, 1.2) * 0.3)

def gnome_poof(seed=0):
    """touch the lava: sizzle, POOF, and a little porcelain 'ting'"""
    return ov(poof(1.0), pad_to(sizzle(0.5, seed) * 0.35, 0.5), pad_to(bell(2637, 0.9, partials=((1, 1.0, 4), (2.4, 0.4, 7))) * 0.25, 0.9, 0.12))

def pad_to(x, d, at=0.0):
    out = np.zeros(secs(max(d, at + len(x) / SR)))
    s = secs(at); out[s:s + len(x)] += x
    return out

def boing(f=150, d=0.5):
    t = tvec(d)
    f_t = f * (1 + 0.9 * (1 - np.exp(-t * 9))) * (1 + 0.22 * np.sin(2 * np.pi * 17 * t) * np.exp(-t * 4))
    x = np.sin(2 * np.pi * np.cumsum(f_t) / SR) + 0.25 * np.sin(4 * np.pi * np.cumsum(f_t) / SR)
    return fade(x * np.exp(-t * 5.5) / 1.25, 0.003, 0.05)

def squeak(f=1150, d=0.2):
    """a rubber duck / squeaky toy"""
    t = tvec(d)
    f_t = f * (1 + 0.35 * np.sin(np.pi * t / d))
    x = np.sin(2 * np.pi * np.cumsum(f_t) / SR) + 0.3 * np.sin(6 * np.pi * np.cumsum(f_t) / SR) + 0.15 * bp(noise(d), 2000, 5000)
    return fade(x / np.abs(x).max(), 0.01, 0.04)

def blorp(seed=0, f0=80, f1=260, d=0.09):
    """one fat lava bubble popping"""
    r = np.random.default_rng(seed)
    f0 *= r.uniform(0.8, 1.25); f1 *= r.uniform(0.8, 1.3)
    t = tvec(d)
    x = glide(f0, f1, d) * np.sin(np.pi * t / d) ** 0.6
    return fade(x, 0.003, 0.02)

def lava_bed(d, seed=0, rate=5.0, rumble=1.0):
    r = np.random.default_rng(seed)
    n = secs(d)
    x = lp(r.normal(0, 1, n), 140) * rumble
    x /= np.abs(x).max() + 1e-9
    x *= 0.5
    t = 0.0
    while t < d - 0.2:
        b = blorp(int(r.integers(0, 10 ** 6)))
        s = secs(t); x[s:s + len(b)] += b[:n - s] * r.uniform(0.3, 0.9)
        t += r.exponential(1 / rate)
    return fade(x / (np.abs(x).max() + 1e-9), 0.3, 0.4)

def lava_rise(d=1.2):
    t = tvec(d)
    rum = lp(noise(d), 160); rum /= np.abs(rum).max()
    x = rum * (t / d) ** 1.5 + riser(d, 120, 900) * 0.5
    return fade(x / np.abs(x).max(), 0.02, 0.1)

def drain(d=0.8, seed=3):
    """the lava gurgles away down the drains"""
    r = np.random.default_rng(seed)
    n = secs(d)
    x = sweep_noise(d, 700, 120, 2.0, seed) * 0.4
    t = 0.0
    while t < d - 0.1:
        k = t / d
        b = blorp(int(r.integers(0, 10 ** 6)), 300 * (1 - 0.6 * k), 90, 0.07)
        s = secs(t); x[s:s + len(b)] += b[:n - s]
        t += 0.05 + r.uniform(0, 0.04)
    return fade(x / np.abs(x).max(), 0.02, 0.2)

def splat(seed=0):
    """something lands in the lava: thick plop + sizzle"""
    return ov(plop(seed) * 0.9, pad_to(sizzle(0.7, seed) * 0.3, 0.7, 0.04))

def zip_whine(d):
    """the trolley on the zipline: a rising whine + wheel rumble"""
    t = tvec(d)
    f = 520 * (1.9 / 1.0) ** (t / d)
    tone = lp(np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(4 * np.pi * np.cumsum(f) / SR), 4000)
    wheel = bp(noise(d), 300, 1800) * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * t))
    x = tone * 0.5 + wheel / np.abs(wheel).max() * 0.6
    return fade(x * (0.3 + 0.7 * (t / d) ** 1.5), 0.05, 0.05)

def thud():
    return ov(soft_kick(0.3, 120, 45), step_sound(7) * 0.6)

def bonk(seed=0):
    """a sneaker on a car roof"""
    r = np.random.default_rng(seed)
    f = 330 * r.uniform(0.9, 1.1)
    m = bell(f, 0.3, partials=((1, 1.0, 14), (2.31, 0.5, 18), (3.9, 0.3, 24)))
    return ov(m * 0.5, step_sound(seed) * 0.8)

def thunk(seed=0):
    return ov(knock(False, seed) * 0.6, step_sound(seed + 3) * 0.5)

def tap(seed=0):
    return ov(knock(False, seed) * 0.35, step_sound(seed, True) * 0.4)

def ref_whistle(d=0.7):
    t = tvec(d)
    x = np.sin(2 * np.pi * 2750 * t + 0.6 * np.sin(2 * np.pi * 55 * t)) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 28 * t)))
    return fade(x + 0.1 * bp(noise(d), 2000, 5000), 0.01, 0.08)

def beep(f, d=0.22):
    return sine(f, d, a=0.004, r=0.03)

def kaching():
    drawer = ov(knock(True, 5) * 0.4, pad_to(sweep_noise(0.25, 900, 2400, 2.0, 2) * 0.4, 0.25))
    ring = ov(bell(2637, 1.0, partials=((1, 1.0, 3), (2.0, 0.5, 4), (3.0, 0.3, 6))), bell(3520, 0.9, partials=((1, 1.0, 3.5), (2.0, 0.4, 5))))
    coins = np.zeros(secs(0.5))
    r = np.random.default_rng(4)
    for i in range(6):
        c = bell(r.uniform(4200, 6200), 0.12, partials=((1, 1.0, 30), (2.7, 0.4, 40)))
        s = secs(i * 0.05 + r.uniform(0, 0.02)); coins[s:s + len(c)] += c[:len(coins) - s] * 0.3
    return ov(drawer, pad_to(ring * 0.7, 1.2, 0.09), pad_to(coins, 0.6, 0.1))

def chalk(d=0.35, seed=0):
    r = np.random.default_rng(seed); t = tvec(d)
    x = bp(r.normal(0, 1, len(t)), 2200, 6500) * (0.55 + 0.45 * np.sin(2 * np.pi * 14 * t) ** 2) * np.sin(np.pi * t / d)
    return fade(x / np.abs(x).max(), 0.01, 0.03)

def tower_dong(f=196):
    return bell(f, 3.0, partials=((0.5, 0.6, 0.8), (1, 1.0, 1.0), (2.0, 0.5, 1.6), (2.76, 0.35, 2.2), (4.1, 0.2, 3.0)))

def whistle_tune(notes, t0, step=0.17, gain=0.05):
    for i, n in enumerate(notes):
        f = midi(nm(n)); d = step * 1.3; t = tvec(d)
        x = np.sin(2 * np.pi * f * t + 0.004 * f * np.sin(2 * np.pi * 5.5 * t) / 5.5) + 0.06 * bp(noise(d), f, f * 2)
        sfx.add(fade(x, 0.02, 0.05), t0 + i * step, gain, -0.2)

def sigh(d=0.9):
    t = tvec(d)
    x = bp(noise(d), 350, 1800) * np.sin(np.pi * t / d) ** 1.5 * np.exp(-t * 0.8)
    return fade(x / np.abs(x).max(), 0.05, 0.1)

def sniff():
    d = 0.3; t = tvec(d)
    return fade(bp(noise(d), 1800, 6000) * (t / d) ** 1.5, 0.01, 0.03) * 2.5

def clink(f=3100):
    return bell(f, 0.4, partials=((1, 1.0, 9), (2.4, 0.4, 14)))

def tape_stop(d=0.45):
    t = tvec(d)
    f = 220 * (30 / 220) ** (t / d)
    x = lp(2 * ((np.cumsum(f) / SR) % 1) - 1, 1600) * (1 - t / d)
    return fade(x, 0.003, 0.05)

def heartbeat():
    return ov(soft_kick(0.18, 70, 38), pad_to(soft_kick(0.18, 62, 36) * 0.7, 0.4, 0.2))

# ---- instruments ----
def brass(f, d, bright=2200):
    x = saw(f, d) * 0.5 + saw(f * 1.004, d) * 0.35 + saw(f * 0.5, d) * 0.25
    return lp(x, bright) * env_adsr(secs(d), 0.03, 0.12, 0.75, 0.12)

def stab(names, d=0.22, bright=2600):
    return ov(*[brass(midi(nm(n)), d, bright) for n in names])

def tuba(f, d):
    return lp(saw(f, d) * 0.7 + saw(f * 1.003, d) * 0.5 + np.sin(2 * np.pi * f * tvec(d)) * 0.6, 700) * env_adsr(secs(d), 0.04, 0.1, 0.8, 0.1)

def bwomp(t0, gain=0.2, notes=('C3', 'B2', 'A#2', 'A2'), last=0.7):
    t = t0
    for i, n in enumerate(notes):
        dd = last if i == len(notes) - 1 else 0.17
        x = tuba(midi(nm(n)), dd + 0.04)
        if i == len(notes) - 1:
            tt = tvec(dd + 0.04); x = x * (1 + 0.015 * np.sin(2 * np.pi * 6 * tt))
        music.add(x, t, gain); t += dd

def glock(f, d=1.3):
    return ov(music_box(f, d) * 0.7, bell(f * 2, d * 0.6, partials=((1, 1.0, 3), (2.76, 0.3, 6))) * 0.25)

def arp_up(t0, notes, gain=0.12, step=0.08):
    for i, n in enumerate(notes):
        music.add(glock(midi(nm(n)), 1.4), t0 + i * step, gain, -0.3 + 0.6 * i / max(1, len(notes) - 1))

def timp(f=73.4, d=1.2):
    t = tvec(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.5) + 0.4 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t * 5) + lp(noise(d), 300) * np.exp(-t * 25) * 0.6
    return fade(x / np.abs(x).max(), 0.002, 0.2)

def snare(d=0.18):
    t = tvec(d)
    x = bp(noise(d), 1500, 7000) * np.exp(-t * 22) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.6
    return x / np.abs(x).max()

def roll(t0, d, gain=0.05, crescendo=True):
    n = int(d / 0.05)
    for i in range(n):
        g = gain * (0.25 + 0.75 * i / max(1, n - 1)) if crescendo else gain
        music.add(snare(0.08), t0 + i * 0.05, g, 0.1)

# ---- the race theme: original, G major, 132 bpm ----
BEAT = 60 / 132
RACE = [('G4', .5), ('B4', .5), ('D5', .5), ('B4', .5), ('C5', .5), ('E5', .5), ('D5', 1),
        ('B4', .5), ('D5', .5), ('G5', .5), ('F#5', .5), ('E5', .5), ('D5', .5), ('B4', 1),
        ('C5', .5), ('E5', .5), ('A5', .5), ('G5', .5), ('F#5', .5), ('E5', .5), ('D5', .5), ('C5', .5),
        ('B4', .5), ('A4', .5), ('B4', .5), ('D5', .5), ('G4', 2),
        ('E5', .5), ('D5', .5), ('E5', .5), ('G5', .5), ('F#5', 1), ('D5', 1),
        ('E5', .5), ('D5', .5), ('C5', .5), ('B4', .5), ('A4', 2),
        ('B4', .5), ('C5', .5), ('D5', .5), ('E5', .5), ('F#5', .5), ('G5', .5), ('A5', .5), ('F#5', .5),
        ('G5', 1), ('D5', .5), ('B4', .5), ('G4', 2)]
RCH = {'G': ['G2', 'D3', 'B3', 'D4', 'G4'], 'C': ['C2', 'G2', 'E3', 'G3', 'C4'], 'Em': ['E2', 'B2', 'G3', 'B3', 'E4'],
       'Am': ['A1', 'E2', 'C3', 'E3', 'A3'], 'D': ['D2', 'A2', 'F#3', 'A3', 'D4']}
RHALF = ['G', 'C', 'G', 'Em', 'Am', 'D', 'G', 'G', 'Em', 'D', 'C', 'D', 'G', 'D', 'G', 'G']

def race(t0, t1, gain=0.25, start=0, lead='brass', drums='full', tempo=1.0, bass=True, glk=True, strum=True):
    bt = BEAT / tempo
    t, k = t0, start
    while t < t1 - 0.05:
        n, b = RACE[k % len(RACE)]
        f = midi(nm(n)); pan = 0.15 if k % 2 else -0.15
        dd = min(b * bt * 0.92, 0.9)
        if lead == 'brass':
            music.add(brass(f, dd, 2600), t, gain * 0.32, pan)
            if glk: music.add(glock(f * 2, 0.8), t, gain * 0.07, -pan)
        elif lead == 'pizz':
            music.add(pluck(f, 0.25, 0.5), t, gain * 0.5, pan)
            if glk: music.add(glock(f * 2, 0.8), t, gain * 0.09, -pan)
        elif lead == 'glock':
            music.add(glock(f, 1.5), t, gain * 0.4, pan)
        elif lead == 'uke':
            music.add(pluck(f, 0.5, 0.68), t, gain * 0.5, pan)
            if glk: music.add(glock(f * 2, 0.9), t, gain * 0.1, -pan)
        k += 1; t += b * bt
    beat0 = sum(b for _, b in RACE[:start % len(RACE)])
    nb = int((t1 - t0) / bt + 0.5)
    for i in range(nb):
        tt = t0 + i * bt
        if tt > t1 - 0.05: break
        ch = RCH[RHALF[int((beat0 + i) // 2) % len(RHALF)]]
        if bass:
            for h in (0, 1):
                music.add(pluck(midi(nm(ch[0 if (i * 2 + h) % 4 != 2 else 1])), 0.22, 0.35), tt + h * bt / 2, gain * (0.42 if drums == 'full' else 0.32))
        if strum and i % 2 == 1:
            for j, x in enumerate(ch[2:]):
                music.add(pluck(midi(nm(x)), 0.3, 0.6), tt + j * 0.012, gain * 0.11, 0.35)
        if drums == 'full':
            if i % 2 == 0: music.add(soft_kick(0.25, 100, 45), tt, gain * 0.5)
            else: music.add(snare(), tt, gain * 0.2, 0.1)
            for h in (0, 1): music.add(hp(noise(0.05), 6000) * fade(np.ones(secs(0.05)), 0.003, 0.04), tt + h * bt / 2, gain * 0.05, -0.3)
        elif drums == 'light':
            if i % 4 == 0: music.add(soft_kick(0.25, 95, 46), tt, gain * 0.35)
            music.add(hp(noise(0.05), 6000) * fade(np.ones(secs(0.05)), 0.003, 0.04), tt + bt / 2, gain * 0.04, -0.3)

def warm_pad(t0, t1, gain=0.08, start=0, tempo=1.0):
    bt = BEAT / tempo
    beat0 = sum(b for _, b in RACE[:start % len(RACE)])
    i = 0
    while t0 + i * 2 * bt < t1 - 0.1:
        ch = RCH[RHALF[int(beat0 // 2 + i) % len(RHALF)]]
        dd = min(2 * bt + 0.6, t1 - (t0 + i * 2 * bt) + 0.6)
        music.add(pad([midi(nm(x)) for x in ch[1:]], dd, cutoff=1400, a=0.4, r=0.6), t0 + i * 2 * bt, gain)
        i += 1

# ---- the kid's theme: original, E minor, on a music box ----
KID = [('B4', 1.5), ('A4', .5), ('G4', 1), ('E4', 1),
       ('F#4', 1), ('G4', .5), ('A4', .5), ('B4', 2),
       ('C5', 1.5), ('B4', .5), ('A4', 1), ('F#4', 1),
       ('G4', 1), ('F#4', 1), ('E4', 2),
       ('E4', 1), ('G4', 1), ('B4', 1), ('E5', 1),
       ('D5', 1.5), ('C5', .5), ('B4', 2),
       ('A4', 1), ('C5', 1), ('E5', 1), ('D5', 1),
       ('B4', 4)]
KID_CH = [['E2', 'B2', 'G3', 'B3'], ['D2', 'A2', 'F#3', 'A3'], ['C2', 'G2', 'E3', 'G3'], ['B1', 'F#2', 'D#3', 'A3'],
          ['E2', 'B2', 'G3', 'B3'], ['G2', 'D3', 'B3', 'D4'], ['A1', 'E2', 'C3', 'E3'], ['B1', 'F#2', 'D#3', 'A3']]

def kid(t0, t1, gain=0.2, start=0, tempo=0.55, piano=False):
    bt = BEAT / tempo
    t, k = t0, start
    while t < t1 - 0.1:
        n, b = KID[k % len(KID)]
        f = midi(nm(n))
        x = ov(music_box(f, 2.2) * 0.8, pluck(f, 1.2, 0.3) * 0.4) if not piano else ov(pluck(f, 1.6, 0.35), music_box(f, 1.6) * 0.3)
        music.add(x, t, gain * 0.55, 0.15 if k % 2 else -0.15)
        k += 1; t += b * bt
    bar = 4 * bt; i = 0
    beat0 = sum(b for _, b in KID[:start % len(KID)])
    while t0 + i * bar < t1 - 0.2:
        ch = KID_CH[int(beat0 / 4 + i) % len(KID_CH)]
        dd = min(bar + 0.6, t1 - (t0 + i * bar) + 0.6)
        music.add(pad([midi(nm(x)) for x in ch], dd, cutoff=1000, a=0.5, r=0.6), t0 + i * bar, gain * 0.32)
        i += 1

def chords(t0, seq, dur, gain=0.1, cutoff=1500, a=0.3, r=0.6):
    for i, ch in enumerate(seq):
        music.add(pad([midi(nm(x)) for x in ch], dur + 0.4, cutoff=cutoff, a=a, r=r), t0 + i * dur, gain)

# ================= music =================
# the rule: a held chord under the ticking clock, then the bell, then the lava
music.add(pad([midi(nm(x)) for x in ['G2', 'D3', 'B3', 'D4']], FLOOD + 0.3, cutoff=900, a=0.6, r=0.4), 0.0, 0.06)
music.add(stab(['G2', 'D3', 'G3', 'B3', 'D4'], 0.6, 2000), LAVA_W - 0.02, 0.11)
music.add(timp(49.0, 1.4), LAVA_W - 0.02, 0.12)
race(LAVA_W + 0.4, DUCK_T - 0.05, gain=0.24, start=0, lead='pizz', drums='light', tempo=0.85)
music.add(stab(['D4', 'F#4', 'A4'], 0.16, 2400), DUCK_T - 0.02, 0.06)                       # not real lava
music.add(timp(55.0, 0.9), LAND, 0.08)                                                   # the jogger: POOF
race(GNOME - 0.1, READY - 0.1, gain=0.2, start=4, lead='glock', drums=None, tempo=0.85, bass=True, strum=False)
music.add(stab(['G3', 'B3', 'D4', 'G4'], 0.18), READY - 0.02, 0.07)
race(READY + 0.25, RACE_L - 0.3, gain=0.21, start=8, lead='pizz', drums='light', tempo=0.9)
# the race: a snare roll, three beeps, GO
roll(RACE_L + 0.4, GO - RACE_L - 0.45, 0.05)
music.add(pad([midi(nm(x)) for x in ['D2', 'A2', 'D3', 'F#3', 'A3']], GO - RACE_L, cutoff=1200, a=1.0, r=0.1), RACE_L, 0.07)
music.add(stab(['G2', 'D3', 'G3', 'B3', 'D4', 'G4'], 0.35, 3000), GO - 0.01, 0.12)
music.add(timp(49.0, 1.0), GO - 0.01, 0.12)
race(GO + 0.05, FIN + 0.05, gain=0.27, start=0, lead='brass', drums='full', tempo=1.0)
music.add(stab(['G3', 'B3', 'D4', 'G4'], 0.14, 3000), FIN + 0.08, 0.1); music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.6, 3000), FIN + 0.26, 0.1)
# 41 Fridays: the sad tuba
t = BOUGHT + 0.1
for n in ['G2', 'D2', 'G2', 'D2', 'E2', 'B1', 'C2', 'D2']:
    if t > ROW1 - 0.1: break
    music.add(tuba(midi(nm(n)), BEAT * 0.9), t, 0.065); t += BEAT * 1.2
bwomp(ROW1 + 0.25, 0.085, notes=('D3', 'C#3', 'C3', 'B2'), last=0.6)
# but last Friday...
roll(WINNING - 0.35, 0.35, 0.04)
race(WINNING + 0.02, NOWAY - 0.05, gain=0.27, start=16, lead='brass', drums='full', tempo=1.05)
music.add(stab(['A#2', 'F3', 'A#3', 'D4'], 0.45, 2600), NOWAY - 0.01, 0.11)
music.add(tape_stop(0.5), le('m1') + 0.12, 0.07)
# the crying kid
music.add(drone(41.2, KID_L - CRY_L + 0.6, 0.5, 0.6, beat=0.2), CRY_L + 0.1, 0.06)
music.add(pad([midi(nm(x)) for x in ['E3', 'B3', 'G4']], KID_L - CRY_L + 0.3, cutoff=900, a=0.6, r=0.4), CRY_L + 0.2, 0.06)
kid(KID_L - 0.15, HURDLE - 0.2, gain=0.2, start=0, tempo=0.55)
kid(HURDLE + 0.3, LOOKED - 0.2, gain=0.15, start=8, tempo=0.55, piano=True)
# the finish line ... or the kid
for i in range(5): music.add(heartbeat(), LOOKED + 0.1 + i * 0.52, 0.09)
music.add(drone(41.2, STOOD - LOOKED + 0.5, 0.4, 0.5, beat=0.35), LOOKED, 0.06)
music.add(pad([midi(nm(x)) for x in ['E3', 'B3', 'E4', 'G4']], STOOD - THEN_KID + 0.2, cutoff=1100, a=0.6, r=0.3), THEN_KID - 0.1, 0.07)
# the throws: the kid's tune turns brave; a timpani under every landing
chords(STOOD, [['E2', 'B2', 'E3', 'G3'], ['C2', 'G2', 'E3', 'G3'], ['D2', 'A2', 'F#3', 'A3'], ['G2', 'D3', 'B3', 'D4']], (PATH - STOOD) / 4, 0.085, cutoff=1600)
for k, n in enumerate(['E3', 'G3', 'B3', 'C4', 'D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'D5']):
    tt = STOOD + 0.15 + k * (PATH - STOOD - 0.3) / 11
    music.add(brass(midi(nm(n)), 0.32, 1800), tt, 0.035 + 0.003 * k, 0.1)
for i, tl in enumerate(LND): music.add(timp([41.2, 49.0, 55.0, 61.7, 73.4][i], 1.0), tl, 0.09)
# a path: shimmer and a G major glow
music.add(reverse_swell(0.8), PATH - 0.8, 0.04)
music.add(pad([midi(nm(x)) for x in ['G2', 'D3', 'B3', 'D4', 'G4']], ALMOST - PATH + 0.1, cutoff=1800, a=0.3, r=0.3), PATH, 0.09)
arp_up(PATH + 0.05, ['G5', 'B5', 'D6', 'G6'], 0.08)
# "Almost." everything stops, one held suspended note
music.add(pad([midi(nm(x)) for x in ['D3', 'G3', 'C4']], STEPPED - ALMOST + 0.3, cutoff=900, a=0.2, r=0.5), ALMOST + 0.05, 0.07)
for i in range(4): music.add(heartbeat(), LEGS + 0.2 + i * 0.62, 0.07)
# I stepped down: silence ... POOF ... and the race theme, slow and proud
music.add(pad([midi(nm(x)) for x in ['G2', 'D3', 'G3', 'B3', 'D4', 'G4']], WON - STEP, cutoff=1500, a=0.8, r=0.6), STEP + 0.3, 0.07)
race(SAMGO - 0.25, WON - 0.1, gain=0.25, start=0, lead='brass', drums=None, tempo=0.62, bass=True, strum=False)
music.add(timp(49.0, 1.2), SAMGO - 0.25, 0.1)
music.add(stab(['G3', 'B3', 'D4', 'G4'], 0.7, 2600), HOPS[-1] + 0.02, 0.07)
# Maya won, of course
race(WON + 0.05, FOUR_L - 0.15, gain=0.18, start=16, lead='pizz', drums='light', tempo=0.95)
# four o'clock: the tower bell; then warm, slow, on bells
chords(FOUR, [['C3', 'G3', 'E4'], ['G2', 'D3', 'B3', 'G4']], (CONE - FOUR) / 2, 0.06, cutoff=1400, a=0.5)
music.add(twinkle(2349), CONE + 0.05, 0.06)
race(CONE - 0.05, SAM_NAME - 0.1, gain=0.2, start=0, lead='glock', drums=None, tempo=0.62, bass=False, strum=False)
warm_pad(CONE - 0.05, SAM_NAME, 0.07, start=0, tempo=0.62)
music.add(twinkle(2794), TAKE + 0.05, 0.05)
# Sam: the whole band
race(SAM_NAME - 0.05, GUESS - 0.1, gain=0.27, start=0, lead='uke', drums='full', tempo=1.05)
music.add(stab(['G3', 'B3', 'D4', 'G4'], 0.3, 3000), NF - 0.01, 0.08)
# and guess who's still buying: tiptoe pizz, ka-ching, bwomp, ta-da
for i, n in enumerate(['G3', 'B3', 'D4', 'B3', 'C4', 'A3', 'F#3', 'D3']):
    if GUESS + i * BEAT > KACHING - 0.1: break
    music.add(pluck(midi(nm(n)), 0.2, 0.45), GUESS + 0.05 + i * BEAT, 0.17, 0.2 if i % 2 else -0.2)
bwomp(KACHING + 0.3, 0.12, notes=('C3', 'B2', 'A#2', 'A2'), last=0.55)
music.add(stab(['G3', 'B3', 'D4', 'G4'], 0.14, 3000), min(D - 1.4, KACHING + 1.25), 0.1)
music.add(stab(['G3', 'B3', 'D4', 'G4', 'B4'], 1.0, 3000), min(D - 1.2, KACHING + 1.42), 0.1)
music.add(twinkle(3136), min(D - 1.15, KACHING + 1.45), 0.05)

# ================= sfx =================
# ambience: birds before and after the lava; the lava's own bubbling in between
amb.add(birds(FLOOD + 0.4, seed=1), 0, 0.035, 0.3)
amb.add(birds(D - BACK, seed=2), BACK, 0.035, 0.3)
amb.add(lp(noise(D), 600) * 0.022, 0, 1.0)
for a, b, g, sd in [(FLOOD + 0.2, CRY_L, 0.06, 1), (CRY_L, STOOD, 0.045, 2), (STOOD, BACK, 0.06, 3)]:
    amb.add(lava_bed(b - a + 0.4, sd, rate=5), a, g, -0.3)
    amb.add(lava_bed(b - a + 0.4, sd + 20, rate=4), a, g * 0.8, 0.3)
crowd(KID_LAUGHS, 0.25, 0.018, 0.5, mix=amb)
# the clock, the bell, the flood
sfx.add(tick(), TICK1, 0.1, 0.1); sfx.add(tick(), THREE, 0.12, 0.1)
_t = tvec(1.3)
sfx.add(fade(bell(1320, 1.3, partials=((1, 1.0, 1.5), (2.7, 0.5, 2.5), (5.1, 0.25, 4))) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 18 * _t))), 0.002, 0.2), THREE + 0.05, 0.05, 0.2)
sfx.add(lava_rise(1.0), FLOOD - 0.15, 0.12)
crowd([("Lava!", 'af_sky', 270, 1.12), ("Woo!", 'am_puck', 245, 1.12), ("Jump!", 'am_liam', 230, 1.16)], FLOOD + 0.1, 0.035, 0.22)
for i, tt in enumerate((2.45, 2.6)): sfx.add(thunk(i), tt + 0.45, 0.1, 0.3)
# the duck
sfx.add(squeak(1250), DUCK_T + 0.25, 0.06, 0.2); sfx.add(squeak(1100), DUCK_T + 0.55, 0.05, 0.2)
# the jogger
sfx.add(whoosh(0.35), JOG, 0.08)
sfx.add(gnome_poof(1), LAND - 0.02, 0.17)
sfx.add(blorp(5, 60, 200, 0.2), LAND + 0.05, 0.12)
sfx.add(twinkle(2637), GNOME + 0.05, 0.035)
for i in range(2): sfx.add(tick(), UNTIL + 0.1 + i * 0.5, 0.06, -0.2)
# everybody's ready: a newspaper, a happy dog
sfx.add(rustle(0.5, 2), READY + 0.2, 0.06, 0.2)
# the mailman: boing, boing, boing
k = 1
while POGO0 + k / 1.55 < ls('l06') - 0.2:
    sfx.add(boing(140 + 10 * (k % 2)), POGO0 + k / 1.55, 0.09, -0.15 + 0.1 * (k % 3))
    k += 1
sfx.add(bell(3136, 0.5, partials=((1, 1.0, 6), (2.76, 0.4, 9))), SALUTE + 0.35, 0.04)   # the wink
sfx.add(knock(False, 3), STICK + 0.15, 0.07, -0.2)                                       # the mailbox lid
# the baker: zip!
sfx.add(voice("Wheee!", 'am_onyx', f0=150, formant=1.0, speed=1.0), ZIP0 + 0.05, 0.04, 0.2)
sfx.add(zip_whine(ZIP1 - ZIP0), ZIP0, 0.07)
sfx.add(thud(), ZIP1, 0.12)
sfx.add(bell(2349, 0.6, partials=((1, 1.0, 5), (2.76, 0.4, 8))), ZIP1 + 0.3, 0.04)
# Mr. Peterson: the door, a little whistle, one step, POOF; Mrs. Peterson sighs; the sign
sfx.add(creak(0.6, 3), PT0 - 0.1, 0.05, -0.2)
whistle_tune(['D6', 'B5', 'G5', 'A5', 'B5'], PT0 + 0.15, 0.16, 0.035)
sfx.add(gnome_poof(2), PSTEP - 0.02, 0.19)
sfx.add(sigh(1.0), PSTEP + 0.55, 0.06, 0.2)
sfx.add(knock(True, 4), HANG + 0.15, 0.06)
# the race
sfx.add(beep(880), GO - 1.2, 0.05); sfx.add(beep(880), GO - 0.6, 0.05); sfx.add(beep(1760, 0.45), GO, 0.06)
crowd([("Go go go!", 'af_sky', 270, 1.12), ("Go!", 'am_puck', 245, 1.12), ("Run!", 'am_liam', 230, 1.16)], GO + 0.05, 0.03, 0.2)
sfx.add(whoosh(0.4), GO + 0.25, 0.07)
for i in range(int((CARS - BENCHES) / 0.24)): sfx.add(thunk(10 + i), BENCHES + 0.05 + i * 0.24, 0.06, (-0.2, 0.2)[i % 2])
for i in range(int((FENCES - CARS) / 0.24)): sfx.add(bonk(20 + i), CARS + 0.05 + i * 0.24, 0.06, (-0.2, 0.2)[i % 2])
for i in range(int((le('l08') - FENCES) / 0.3)): sfx.add(tap(30 + i), FENCES + 0.05 + i * 0.3, 0.07, (-0.15, 0.15)[i % 2])
sfx.add(ref_whistle(0.6), FIN - 0.05, 0.04, 0.2)
crowd(CHEER, FIN + 0.1, 0.03, 0.14)
# 41 Fridays: ka-ching, chalk
sfx.add(kaching(), BOUGHT + 0.5, 0.04, -0.1)
sfx.add(chalk(0.3, 1), FORTY1 + 0.3, 0.025, 0.2)
# last Friday: car roofs
for i in range(int((NOWAY - WINNING) / 0.25)): sfx.add(bonk(40 + i), WINNING + 0.1 + i * 0.25, 0.05, (-0.2, 0.2)[i % 2])
# crying
sfx.add(voice("Waaah! Waaah!", 'am_puck', f0=330, formant=1.22, speed=0.9), CRYING + 0.55, 0.05, 0.3)
for i in range(3): sfx.add(sniff(), KID_L + 0.8 + i * 1.6, 0.03, 0.3)
amb.add(wind(KID_L - CRY_L + 4.0), CRY_L, 0.03)
# Maya hurdles over me
sfx.add(whoosh(0.5), HURDLE - 0.15, 0.09)
sfx.add(thunk(50), HURDLE + 0.45, 0.07, 0.3)
# the finish line, far away
crowd(CHEER[:3], LOOKED + 0.4, 0.012, 0.3)
# the throws
for i, (r_, l_) in enumerate(zip(R, LND)):
    sfx.add(whoosh(0.35), r_, 0.07, (-0.2, 0.0, 0.2, -0.1, 0.1)[i])
    sfx.add(splat(i), l_, 0.12, (-0.1, 0.1, 0.0, -0.15, 0.15)[i])
sfx.add(cloth(0.4, 9), STOOD + 0.2, 0.05)
# Almost: one bubble
sfx.add(blorp(9, 60, 180, 0.25), ALMOST + 0.4, 0.1)
for i in range(2): sfx.add(sniff(), LEGS + 0.6 + i * 1.1, 0.035, 0.2)
# I stepped down
for i in range(2): sfx.add(step_sound(60 + i, True), STEPPED + 0.15 + i * 0.25, 0.06)
sfx.add(gnome_poof(3), STEP - 0.02, 0.22)
# he hops across me: squeak, then hop, hop, hop, hop, and the bench
sfx.add(squeak(1050, 0.18), HOPS[0], 0.09)
for i, tt in enumerate(HOPS[1:-1]):
    sfx.add(blorp(70 + i, 300 + 60 * i, 700 + 80 * i, 0.08), tt, 0.06, (-0.1, 0.1)[i % 2])
    sfx.add(step_sound(70 + i, True), tt, 0.05)
sfx.add(thunk(80), HOPS[-1], 0.09)
crowd([("Yay!", 'am_puck', 320, 1.2)], HOPS[-1] + 0.2, 0.03)
# Maya won (far off), the chalk
crowd(CHEER, WON + 0.1, 0.02, 0.14)
sfx.add(chalk(0.3, 2), TW - 0.45, 0.04, 0.2); sfx.add(chalk(0.25, 3), TW - 0.1, 0.04, 0.2)
# four o'clock: the tower bell; the drain; POOF, I'm me
for i in range(4): sfx.add(tower_dong(196), FOUR + i * 0.55, 0.028, 0.0)
sfx.add(drain(BACK - DRAIN0 + 0.3), DRAIN0, 0.065)
sfx.add(poof(0.9), BACK - 0.02, 0.12)
sfx.add(twinkle(2637), BACK + 0.05, 0.04)
# the bench cone, the hand-over
sfx.add(clink(3300), TAKE + 0.05, 0.04)
# Sam races with us: kids laughing
crowd(KID_LAUGHS[:3], NF + 0.2, 0.028, 0.2)
for i in range(int((GUESS - NF - 0.2) / 0.25)): sfx.add(bonk(90 + i), NF + 0.15 + i * 0.25, 0.04, (-0.2, 0.2)[i % 2])
# the end: ka-ching ... an empty wallet
sfx.add(kaching(), KACHING, 0.11)
sfx.add(cloth(0.35, 12), KACHING + 0.3, 0.06)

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
    sf.write(f'{B}/stem_bed.wav', (bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.5).astype(np.float32), SR)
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
