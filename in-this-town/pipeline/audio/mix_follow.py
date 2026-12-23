"""Score + sound design for "In This Town: The First Follower" (Part 20, comedy, then heartfelt).

Usage: venv/bin/python audio/mix_follow.py render/ep/follow/build
Writes <build>/mix.wav (48 kHz stereo).
Two original themes: a bouncy "follow" tune in C major (marimba, claps), and a gentle music-box tune for Leo.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/follow/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))
easeOut = lambda t: 1 - (1 - clamp(t)) ** 3

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- the picture's timeline (matches ep/follow/shots.js) ----
AERIAL = w('l01', 7) - 0.08
REAL, EVERY = ls('l02'), w('l02', 3) - 0.06
BELLA, MIL0, MIL1 = ls('l03'), ls('l03'), w('l03', 4) + 0.3
FLASH0 = w('l03', 5) - 0.08
PEE1 = ls('b1')
DAD, DENT = ls('l04'), w('l04', 4) - 0.08
CAT, CAT1 = ls('l05'), w('l05', 6) + 0.4
MOUSE, MOUSE_W = w('l05', 7), w('l05', 13)
ME, THREE, MOM_W, GMA_W, PIG_W = ls('l06'), w('l06', 4), w('l06', 6), w('l06', 8), w('l06', 11)
PIG_L, PIG_STOP = ls('l07'), w('l07', 5)
NEWKID, LEO_W = ls('l08'), w('l08', 6)
ZERO = ls('l09')
WALK = ls('l10')
LUNCH, LEOS_T = ls('l11'), w('l11', 6) - 0.08
NOTEVEN = ls('l12')
MORNING, FOLLOWED = ls('l13'), w('l13', 11)
TURN1, MAILBOX = ls('l14'), w('l14', 3) - 0.08
TURN2, TREE_W, GOODTREE = ls('l15'), w('l15', 4) - 0.08, w('l15', 10)
LO1, YEAH, LO2, BECAUSE = ls('lo1'), ls('l16'), ls('lo2'), ls('l17')
THING = ls('l18')
CHAIN = ls('l19')
BSAW, BSEE = ls('l20'), w('l20', 2)
RIDE = [w('l20', k) for k in (7, 10, 12, 14)]
TOO, MEANS, BIG0, BIG1 = ls('l21'), w('l21', 4) - 0.08, w('l21', 6), le('l21')
MOST = ls('l22')
PEE2 = ls('lo3')
STILL = ls('l23')
OUTOF, PAT = ls('l24'), w('l24', 12)
SIT = ls('l25')
PIGEON_END = ls('l26')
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

CHEER = [("Yay!", 'af_sky', 270, 1.12), ("Woo!", 'am_puck', 245, 1.12), ("Leo!", 'af_bella', 265, 1.1),
         ("Yeah!", 'am_liam', 230, 1.16), ("Woo hoo!", 'af_nicole', 255, 1.1), ("Whoa!", 'am_michael', 150, 1.0)]
AWW = [("Aww!", 'af_sky', 270, 1.12), ("Aww.", 'af_bella', 250, 1.1), ("Aww!", 'am_liam', 200, 1.1), ("Aww.", 'af_nicole', 240, 1.1)]
OOH = [("Ooh!", 'af_sky', 270, 1.12), ("Ooh!", 'am_puck', 230, 1.12), ("Whoa!", 'af_bella', 255, 1.1), ("Ooh.", 'am_michael', 150, 1.0)]
LAUGH = [("Ha ha ha!", 'af_sky', 275, 1.12), ("Hee hee!", 'af_bella', 265, 1.1), ("Ha ha!", 'am_puck', 240, 1.12), ("Ha ha ha!", 'am_liam', 220, 1.14)]

def pad_to(x, d, at=0.0):
    out = np.zeros(secs(max(d, at + len(x) / SR)))
    s = secs(at); out[s:s + len(x)] += x
    return out

def walla(d, seed=0, n=10):
    """cafeteria chatter: many kids talking at once, under a low murmur"""
    r = np.random.default_rng(seed)
    lines = ["Did you see that?", "No way, that's so cool.", "Can I have your chips?", "My mom made tacos.",
             "We have a test tomorrow.", "Who's got the ball?", "That's my seat!", "I'm so hungry.",
             "Look at this!", "Wait, really?", "Pass the ketchup.", "Ha, that's funny."]
    vs = [('af_sky', 270, 1.12), ('am_puck', 235, 1.12), ('af_bella', 255, 1.1), ('am_liam', 215, 1.14), ('af_nicole', 250, 1.1), ('am_michael', 190, 1.05)]
    out = np.zeros(secs(d))
    for i in range(n):
        v, f0, fm = vs[i % len(vs)]
        y = voice(lines[(i * 5 + seed) % len(lines)], v, f0=f0, formant=fm, speed=1.15) * r.uniform(0.5, 1.0)
        t = 0.0 + r.uniform(0, 0.5) + (i % 4) * d / 4.5
        while t < d - 0.3:
            s = secs(t); out[s:s + len(y)] += y[:len(out) - s]
            t += len(y) / SR + r.uniform(0.6, 2.2)
    out = lp(out, 2600) * 0.6 + lp(noise(d), 500) * 0.06
    return fade(out / (np.abs(out).max() + 1e-9), 0.3, 0.4)

def crowd_steps(d, rate=14, seed=0, soft=False):
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    t = r.uniform(0, 0.05)
    while t < d - 0.1:
        c = step_sound(int(r.integers(0, 999)), soft) * r.uniform(0.3, 1.0)
        s = secs(t); x[s:s + len(c)] += c[:n - s]
        t += r.exponential(1 / rate)
    return fade(x / (np.abs(x).max() + 1e-9), 0.2, 0.3)

def big_cheer(d=2.5, seed=0):
    """a whole street cheering: filtered noise swell with clapping in it"""
    t = tvec(d)
    x = bp(noise(d), 500, 3200) * (1 - np.exp(-t * 6)) * np.exp(-np.maximum(0, t - d * 0.5) * 2.0)
    x = x / (np.abs(x).max() + 1e-9)
    return ov(x * 0.7, clap_burst(d, seed, 40) * 0.6)

# ---- sound effects ----
def coo(seed=0, d=0.75):
    """a pigeon: a soft, throaty 'hoo-ROO-oo' with a burbling roll"""
    r = np.random.default_rng(seed)
    t = tvec(d); f0 = 300 * r.uniform(0.9, 1.1)
    u = t / d
    f = f0 * (0.82 + 0.38 * np.sin(np.pi * np.clip(u * 1.6, 0, 1)) - 0.18 * np.clip(u * 1.6 - 1, 0, 1))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    roll = 0.55 + 0.45 * np.sin(2 * np.pi * 26 * t) ** 2
    env = np.sin(np.pi * np.clip(u, 0, 1)) ** 0.6 * (0.6 + 0.4 * np.sin(np.pi * np.clip(u * 1.6 - 0.1, 0, 1)))
    x = lp(x * roll * env, 1400) + bp(noise(d), 200, 900) * env * 0.05
    return fade(x / (np.abs(x).max() + 1e-9), 0.02, 0.08)

def flap(d=0.6, seed=0, rate=14):
    r = np.random.default_rng(seed); t = tvec(d)
    x = bp(r.normal(0, 1, len(t)), 400, 2200) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * rate * t))) * (1 - 0.6 * t / d)
    return fade(x / np.abs(x).max(), 0.01, 0.06)

def peck_steps(d, seed=0, rate=7):
    """little bird feet on the pavement"""
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    t = 0.02
    while t < d - 0.05:
        c = hp(r.normal(0, 1, secs(0.012)), 3000) * np.exp(-tvec(0.012) * 400)
        s = secs(t); x[s:s + len(c)] += c[:n - s] * r.uniform(0.5, 1.0)
        t += 1 / rate * r.uniform(0.85, 1.15)
    return x / (np.abs(x).max() + 1e-9)

def squeak(f=1150, d=0.2):
    t = tvec(d)
    f_t = f * (1 + 0.35 * np.sin(np.pi * t / d))
    x = np.sin(2 * np.pi * np.cumsum(f_t) / SR) + 0.3 * np.sin(6 * np.pi * np.cumsum(f_t) / SR) + 0.15 * bp(noise(d), 2000, 5000)
    return fade(x / np.abs(x).max(), 0.01, 0.04)

def mouse_squeak(seed=0):
    r = np.random.default_rng(seed)
    return squeak(r.uniform(2600, 3200), r.uniform(0.06, 0.1))

def nibble(seed=0, n=5):
    r = np.random.default_rng(seed); out = np.zeros(secs(0.09 * n + 0.1))
    for i in range(n):
        c = bp(r.normal(0, 1, secs(0.02)), 2000, 6000) * np.exp(-tvec(0.02) * 200)
        s = secs(i * 0.09 + r.uniform(0, 0.02)); out[s:s + len(c)] += c
    return out / (np.abs(out).max() + 1e-9)

def meow(seed=0, d=0.7):
    r = np.random.default_rng(seed); t = tvec(d); u = t / d
    f = 520 * r.uniform(0.95, 1.05) * (0.9 + 0.35 * np.sin(np.pi * np.clip(u * 1.3, 0, 1)) - 0.25 * u)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = 2 * ((ph / (2 * np.pi)) % 1) - 1
    form = 700 + 1500 * np.sin(np.pi * np.clip(u * 1.2, 0, 1))     # "m-EE-ow": the mouth opens and closes
    y = np.zeros_like(x); hop = 1200
    for s in range(0, len(x), hop):
        seg = x[s:s + hop + 200]
        fc = form[min(s, len(form) - 1)]
        y[s:s + hop] = bp(seg, fc * 0.6, fc * 1.6)[:len(y[s:s + hop])]
    y *= np.sin(np.pi * np.clip(u, 0, 1)) ** 0.5
    return fade(y / (np.abs(y).max() + 1e-9), 0.02, 0.08)

def slide_whistle(f0=500, f1=1500, d=0.45):
    t = tvec(d)
    f = f0 * (f1 / f0) ** (t / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR + 0.003 * f * np.sin(2 * np.pi * 6 * t) / 6) + 0.05 * bp(noise(d), 1500, 5000)
    return fade(x, 0.02, 0.06)

def womp(f=233, d=0.45, fall=0.8):
    """a muted trombone 'wah' that sags at the end"""
    t = tvec(d); u = t / d
    ff = f * (1 - (1 - fall) * np.clip(u - 0.5, 0, 1) * 2) * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))
    ph = 2 * np.pi * np.cumsum(ff) / SR
    x = 2 * ((ph / (2 * np.pi)) % 1) - 1
    wah = 500 + 1100 * np.sin(np.pi * np.clip(u * 1.4, 0, 1))
    y = np.zeros_like(x); hop = 960
    for s in range(0, len(x), hop):
        y[s:s + hop] = lp(x[s:s + hop + 400], wah[min(s, len(wah) - 1)])[:len(y[s:s + hop])]
    return fade(y * env_adsr(len(y), 0.03, 0.1, 0.85, 0.1), 0.01, 0.05)

def boing(f=150, d=0.5):
    t = tvec(d)
    f_t = f * (1 + 0.9 * (1 - np.exp(-t * 9))) * (1 + 0.22 * np.sin(2 * np.pi * 17 * t) * np.exp(-t * 4))
    x = np.sin(2 * np.pi * np.cumsum(f_t) / SR) + 0.25 * np.sin(4 * np.pi * np.cumsum(f_t) / SR)
    return fade(x * np.exp(-t * 5.5) / 1.25, 0.003, 0.05)

def clank(seed=0):
    """a little tin mailbox flag snapping up"""
    return ov(bell(1240, 0.5, partials=((1, 1.0, 7), (2.3, 0.6, 9), (3.9, 0.4, 12))) * 0.6, glass_knock(seed) * 0.4, squeak(900, 0.12) * 0.25)

def drill(d=1.0):
    """the dentist's drill: a high, wobbly whine"""
    t = tvec(d); u = t / d
    f = 2900 * (1 + 0.15 * np.clip(t / 0.12, 0, 1)) * (1 + 0.01 * np.sin(2 * np.pi * 11 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3.01 * ph) + 0.08 * bp(noise(d), 3000, 9000)
    x *= np.clip(t / 0.08, 0, 1) * (1 - np.clip((u - 0.85) / 0.15, 0, 1)) * (0.85 + 0.15 * np.sin(2 * np.pi * 4 * t))
    return fade(x / (np.abs(x).max() + 1e-9), 0.01, 0.06)

def tap(seed=0):
    """a finger on a phone screen"""
    return ov(soft_kick(0.06, 220, 120) * 0.5, hp(noise(0.015), 2500) * fade(np.ones(secs(0.015)), 0.001, 0.012) * 0.6)

def notif(f=1568):
    """a bright 'new follower' ding"""
    return ov(bell(f, 0.9, partials=((1, 1.0, 3), (2.0, 0.4, 5), (3.0, 0.2, 7))),
              pad_to(bell(f * 1.5, 0.8, partials=((1, 1.0, 4), (2.0, 0.3, 6))) * 0.7, 0.9, 0.08))

def bonk():
    """a dull 'zero' thud"""
    return ov(soft_kick(0.3, 160, 70) * 0.8, bell(330, 0.3, partials=((1, 1.0, 12), (2.4, 0.3, 16))) * 0.3)

def tickc(f=2400):
    return ov(sine(f, 0.035, a=0.001, r=0.02) * 0.8, hp(noise(0.02), 4000) * fade(np.ones(secs(0.02)), 0.001, 0.015) * 0.2)

def twinkle(base=2093):
    return ov(shimmer(1.2, base) * 0.6, bell(base, 1.4) * 0.5, bell(base * 1.5, 1.2) * 0.3)

def cricket_chirp(seed=0):
    out = np.zeros(secs(0.9))
    for rep in range(2):
        for k in range(3):
            c = sine(4600, 0.028, a=0.004, r=0.01)
            s = secs(rep * 0.42 + k * 0.045); out[s:s + len(c)] += c
    return out

def tumble(d=3.0, seed=0):
    """a tumbleweed bouncing along: dry rustles in a rolling rhythm"""
    t = tvec(d)
    x = rustle(d, seed) * (0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 1.6 * t)) ** 3)
    return fade(x / (np.abs(x).max() + 1e-9), 0.2, 0.4)

def scratch():
    """a record scratch: everything stops"""
    d = 0.35; t = tvec(d)
    f = 900 * (0.35 + 0.65 * np.abs(np.sin(np.pi * t / d * 2)))
    x = bp(noise(d), 300, 3500) * (0.4 + 0.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) ** 2)
    return fade(x / np.abs(x).max() * np.exp(-t * 3), 0.004, 0.05)

def tape_stop(d=0.45):
    t = tvec(d)
    f = 220 * (30 / 220) ** (t / d)
    x = lp(2 * ((np.cumsum(f) / SR) % 1) - 1, 1600) * (1 - t / d)
    return fade(x, 0.003, 0.05)

def vinyl(d):
    r = np.random.default_rng(5); n = secs(d)
    x = lp(noise(d), 3000) * 0.08
    for _ in range(int(d * 14)):
        s = int(r.integers(0, n - 200)); x[s:s + 60] += r.uniform(-1, 1) * np.exp(-np.arange(60) / 8)
    return fade(x, 0.2, 0.3)

def clap_burst(d=1.5, seed=0, rate=28):
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    t = 0.0
    while t < d - 0.05:
        c = bp(r.normal(0, 1, secs(0.03)), 900, 5000) * np.exp(-tvec(0.03) * 120)
        s = secs(t); x[s:s + len(c)] += c[:n - s] * r.uniform(0.3, 1.0)
        t += r.exponential(1 / rate)
    return fade(x / (np.abs(x).max() + 1e-9), 0.08, 0.4)

def thump(seed=0):
    return ov(soft_kick(0.25, 110, 50) * 0.7, step_sound(seed) * 0.5)

def scuff(seed=0):
    """a sneaker skidding to a stop"""
    return ov(squeak(1500, 0.12) * 0.5, bp(noise(0.18), 800, 4000) * np.exp(-tvec(0.18) * 18) * 0.6)

# ---- instruments ----
def brass(f, d, bright=2200):
    x = saw(f, d) * 0.5 + saw(f * 1.004, d) * 0.35 + saw(f * 0.5, d) * 0.25
    return lp(x, bright) * env_adsr(secs(d), 0.03, 0.12, 0.75, 0.12)

def stab(names, d=0.22, bright=2600):
    return ov(*[brass(midi(nm(n)), d, bright) for n in names])

def glock(f, d=1.3):
    return ov(music_box(f, d) * 0.7, bell(f * 2, d * 0.6, partials=((1, 1.0, 3), (2.76, 0.3, 6))) * 0.25)

def marimba(f, d=0.5):
    t = tvec(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30) + 0.1 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t * 60)
    return fade(x * (1 - np.exp(-t * 900)), 0.001, 0.05)

def timp(f=65.4, d=1.2):
    t = tvec(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.5) + 0.4 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t * 5) + lp(noise(d), 300) * np.exp(-t * 25) * 0.6
    return fade(x / np.abs(x).max(), 0.002, 0.2)

def snare(d=0.18):
    t = tvec(d)
    x = bp(noise(d), 1500, 7000) * np.exp(-t * 22) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.6
    return x / np.abs(x).max()

def hclap(seed=0):
    r = np.random.default_rng(seed); out = np.zeros(secs(0.15))
    for k in range(3):
        c = bp(r.normal(0, 1, secs(0.012 if k < 2 else 0.1)), 900, 3500)
        c *= np.exp(-tvec(len(c) / SR) * (300 if k < 2 else 35))
        s = secs(k * 0.011); out[s:s + len(c)] += c[:len(out) - s]
    return out / (np.abs(out).max() + 1e-9)

def shaker():
    return hp(noise(0.05), 6000) * fade(np.ones(secs(0.05)), 0.003, 0.04)

def strings(freqs, d, a=0.6, r=0.8, cutoff=2400):
    n = secs(d); t = tvec(d); x = np.zeros(n)
    for f in freqs:
        for dt in (-0.004, 0.0, 0.005):
            ph = 2 * np.pi * np.cumsum(f * (1 + dt) * (1 + 0.003 * np.sin(2 * np.pi * 5.2 * t + f))) / SR
            x += 2 * ((ph / (2 * np.pi)) % 1) - 1
    x = lp(x / (3 * len(freqs)), cutoff)
    return x * env_adsr(n, a, 0.2, 0.9, r)

CH = {'C': ['C2', 'G2', 'E3', 'G3', 'C4'], 'Am': ['A1', 'E2', 'C3', 'E3', 'A3'], 'F': ['F1', 'C2', 'A2', 'C3', 'F3'],
      'G': ['G1', 'D2', 'B2', 'D3', 'G3'], 'Dm': ['D2', 'A2', 'F3', 'A3', 'D4'], 'Em': ['E2', 'B2', 'G3', 'B3', 'E4']}

# ---- the "follow" theme: C major, 120 bpm, marimba + claps ----
FBEAT = 60 / 120
FOL = [('C5', .5), ('E5', .5), ('G5', 1), ('A5', .5), ('G5', .5), ('E5', 1), ('F5', .5), ('E5', .5), ('D5', .5), ('C5', .5), ('D5', 2),
       ('C5', .5), ('E5', .5), ('G5', 1), ('A5', .5), ('G5', .5), ('C6', 1), ('B5', .5), ('G5', .5), ('A5', .5), ('B5', .5), ('C6', 2)]
FOL_CH = ['C', 'Am', 'F', 'G', 'C', 'Am', 'G', 'C']     # one chord every 2 beats

# ---- Leo's theme: A minor to C, 84 bpm, music box ----
LBEAT = 60 / 84
LEO = [('E5', 1), ('D5', .5), ('C5', .5), ('D5', 1), ('E5', 1), ('C5', 1.5), ('B4', .5), ('A4', 2),
       ('F4', 1), ('A4', 1), ('C5', 1), ('B4', 1), ('G4', 1.5), ('A4', .5), ('B4', 2),
       ('E5', 1), ('D5', .5), ('C5', .5), ('D5', 1), ('E5', 1), ('G5', 1.5), ('F5', .5), ('E5', 2),
       ('D5', 1), ('C5', 1), ('B4', 1), ('D5', 1), ('C5', 4)]
LEO_CH = ['Am', 'Am', 'F', 'G', 'F', 'C', 'G', 'C']     # one chord a bar (4 beats)

def play(mel, chs, beat, per, t0, t1, gain=0.2, start=0, tempo=1.0, lead='marimba', drums=None, bass=True, comp=True, strings_on=False, octave=1.0):
    bt = beat / tempo
    t, k = t0, start
    while t < t1 - 0.05:
        n, b = mel[k % len(mel)]
        f = midi(nm(n)) * octave; pan = 0.14 if k % 2 else -0.14
        d = b * bt
        if lead == 'marimba':
            music.add(marimba(f, 0.6), t, gain * 0.5, pan)
            music.add(marimba(f * 2, 0.3), t + 0.004, gain * 0.08, -pan)
        elif lead == 'pizz':
            music.add(pluck(f, 0.25, 0.45), t, gain * 0.5, pan)
        elif lead == 'box':
            music.add(ov(music_box(f, 2.0) * 0.8, pluck(f, 1.0, 0.3) * 0.3), t, gain * 0.5, pan)
        elif lead == 'piano':
            music.add(ov(pluck(f, 1.8, 0.4), music_box(f, 1.4) * 0.25, pluck(f / 2, 1.4, 0.25) * 0.15), t, gain * 0.6, pan)
        elif lead == 'whistle':
            dd = d * 0.95; tt = tvec(dd)
            x = np.sin(2 * np.pi * f * tt + 0.004 * f * np.sin(2 * np.pi * 5.5 * tt) / 5.5) + 0.05 * bp(noise(dd), f, f * 2)
            music.add(fade(x, 0.03, 0.06), t, gain * 0.16, pan)
        elif lead == 'brass':
            music.add(brass(f, min(d * 0.85, 0.7), 2800), t, gain * 0.28, pan)
            music.add(marimba(f, 0.5), t, gain * 0.25, -pan)
        k += 1; t += d
    beat0 = sum(b for _, b in mel[:start % len(mel)])
    nb = int((t1 - t0) / bt + 0.5)
    for i in range(nb):
        tt = t0 + i * bt
        if tt > t1 - 0.05: break
        ci = int((beat0 + i) // per) % len(chs)
        ch = CH[chs[ci]]
        new_chord = (beat0 + i) % per == 0 or i == 0
        if bass:
            music.add(pluck(midi(nm(ch[0 if i % 2 == 0 else 1])), 0.35, 0.3), tt, gain * 0.45)
        if comp and i % 2 == 1:
            for j, x in enumerate(ch[2:]):
                music.add(pluck(midi(nm(x)), 0.16, 0.55), tt + j * 0.008, gain * 0.1, 0.3)
        if strings_on and new_chord:
            dd = min(per * bt + 0.4, t1 - tt + 0.5)
            music.add(strings([midi(nm(x)) for x in ch[2:]], dd, a=0.6, r=0.7), tt, gain * 0.26)
        if drums == 'light':
            if i % 4 == 0: music.add(soft_kick(0.25, 95, 46), tt, gain * 0.3)
            music.add(shaker(), tt + bt / 2, gain * 0.05, -0.3)
        elif drums == 'clap':
            if i % 2 == 0: music.add(soft_kick(0.25, 100, 45), tt, gain * 0.4)
            else: music.add(hclap(i), tt, gain * 0.16, 0.15)
            for h in (0, 1): music.add(shaker(), tt + h * bt / 2, gain * 0.045, -0.3)
        elif drums == 'full':
            if i % 2 == 0: music.add(soft_kick(0.25, 100, 45), tt, gain * 0.5)
            else:
                music.add(snare(), tt, gain * 0.16, 0.1); music.add(hclap(i), tt, gain * 0.12, -0.15)
            for h in (0, 1): music.add(shaker(), tt + h * bt / 2, gain * 0.05, -0.3)

def follow(t0, t1, **kw):
    play(FOL, FOL_CH, FBEAT, 2, t0, t1, **kw)

def leo(t0, t1, **kw):
    kw.setdefault('lead', 'box'); kw.setdefault('comp', False)
    play(LEO, LEO_CH, LBEAT, 4, t0, t1, **kw)

def held(names, t0, t1, gain=0.06, cutoff=1000, a=0.4, r=0.4):
    music.add(pad([midi(nm(x)) for x in names], t1 - t0 + 0.2, cutoff=cutoff, a=a, r=r), t0, gain)

# ================= music =================
# the rule: the town follows Bella, bouncy and bright
music.add(stab(['C3', 'G3', 'C4', 'E4'], 0.18, 2600), 0.1, 0.07)
follow(0.12, PEE1 - 0.15, gain=0.2, start=0, drums='clap')
music.add(twinkle(2093), MIL1 - 0.05, 0.04)
# Guys! I just need to pee!: the music stops
music.add(tape_stop(0.5), PEE1 - 0.15, 0.06)
# Dad, nine: the theme, small and plucky
follow(DAD - 0.05, CAT - 0.1, gain=0.17, start=0, lead='pizz', drums=None, comp=False)
# Mr. Pickles: the marimba again, then the mouse: wah wah
follow(CAT - 0.05, MOUSE - 0.1, gain=0.2, start=11, drums='light')
music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'A3', 'C4']], ME - MOUSE, cutoff=900, a=0.2, r=0.3), MOUSE, 0.035)
music.add(womp(233, 0.32, 0.97), le('l05') + 0.02, 0.05)
music.add(womp(220, 0.5, 0.8), le('l05') + 0.36, 0.05)
# And me? I have three: a little whistle, tiny
follow(ME - 0.05, PIG_STOP - 0.02, gain=0.17, start=0, lead='whistle', drums=None, bass=True, comp=False, tempo=0.95)
music.add(glock(midi(nm('E6')), 0.8), MOM_W, 0.04); music.add(glock(midi(nm('G6')), 0.8), GMA_W, 0.04); music.add(glock(midi(nm('C7')), 0.8), PIG_W, 0.04)
# the pigeon stops; so does the music. One beat; then on
follow(PIG_STOP + 0.6, NEWKID - 0.2, gain=0.14, start=11, lead='pizz', drums=None, comp=False)
# a new kid: Leo's theme on a lonely music box
music.add(reverse_swell(0.7), NEWKID - 0.7, 0.025)
leo(NEWKID + 0.05, LUNCH - 0.15, gain=0.17, start=0, bass=False)
held(['A2', 'E3', 'A3', 'C4'], WALK, LUNCH - 0.1, gain=0.04, cutoff=800, a=1.0)
# lunch: the room is full; Leo's table is empty
follow(LUNCH - 0.05, LEOS_T - 0.05, gain=0.15, start=0, lead='pizz', drums='light')
leo(LEOS_T + 0.1, NOTEVEN - 0.05, gain=0.15, start=8, bass=False)
# Not even a pigeon: silence and a cricket (below)
# one morning: hope. The theme comes back, slow and plucky, building
follow(MORNING + 0.05, FOLLOWED - 0.05, gain=0.15, start=0, lead='pizz', drums=None, tempo=0.9)
music.add(riser(FOLLOWED - MORNING - 0.6, 300, 1800), MORNING + 0.6, 0.012)
# I followed him: ta-da
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.5, 3000), FOLLOWED + 0.02, 0.08)
follow(FOLLOWED + 0.4, TURN1 - 0.05, gain=0.18, start=0, drums='light')
# He turned around: record scratch. Tiptoe pizz while I'm a mailbox
music.add(scratch(), TURN1 - 0.02, 0.06)
follow(MAILBOX + 0.1, TURN2 - 0.05, gain=0.13, start=0, lead='pizz', drums=None, comp=False, tempo=0.85)
music.add(scratch(), TURN2 - 0.02, 0.05)
follow(TREE_W + 0.1, LO1 - 0.1, gain=0.13, start=11, lead='pizz', drums=None, comp=False, tempo=0.85)
# Are you following me? ... Yeah. ... Why?: a held, hopeful chord
held(['F2', 'C3', 'A3', 'C4'], LO1, BECAUSE - 0.1, gain=0.05, cutoff=900, a=0.6)
# Because nobody else was: Leo's theme turns warm (piano and strings)
leo(BECAUSE - 0.05, THING - 0.15, gain=0.17, start=16, lead='piano', strings_on=True, bass=True)
# But here's the thing: the follow theme, building
follow(THING - 0.05, BSAW - 0.05, gain=0.2, start=0, drums='light')
# Then Bella saw a pigeon: a hit; the line ride
music.add(stab(['A2', 'E3', 'A3', 'C4', 'E4'], 0.5, 2800), BSEE + 0.02, 0.07)
follow(w('l20', 5) - 0.1, TOO - 0.05, gain=0.16, start=0, drums='clap', tempo=1.05)
# Two million people did: the whole thing, brass and drums
music.add(timp(65.4, 1.2), MEANS - 0.02, 0.1)
follow(TOO - 0.02, PEE2 - 0.12, gain=0.2, start=11, lead='brass', drums='full', strings_on=True)
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.9, 3200), BIG1 + 0.02, 0.09)
music.add(tape_stop(0.5), PEE2 - 0.15, 0.06)
# He still can't go anywhere alone: the theme, one more time, light
follow(STILL - 0.05, OUTOF - 0.15, gain=0.17, start=0, lead='pizz', drums='light', comp=False)
# But at lunch...: Leo's theme on the piano
music.add(reverse_swell(0.7), OUTOF - 0.7, 0.025)
leo(OUTOF + 0.05, SIT - 0.1, gain=0.17, start=0, lead='piano', strings_on=True, bass=True, tempo=1.05)
# Me.: it blooms
music.add(twinkle(2637), SIT + 0.05, 0.04)
leo(SIT + 0.05, PIGEON_END - 0.05, gain=0.2, start=16, lead='box', strings_on=True, bass=True)
# And the pigeon.: the follow theme, everyone, to the end
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.18, 3000), PIGEON_END - 0.02, 0.08)
follow(PIGEON_END + 0.15, D - 0.25, gain=0.22, start=11, drums='full', strings_on=True)
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4', 'C5'], 1.0, 3200), D - 1.1, 0.08)

# ================= sfx =================
# ambience: a sunny town; a quiet morning
amb.add(birds(D, seed=1), 0, 0.025, 0.3)
amb.add(lp(noise(D), 600) * 0.02, 0, 1.0)
# the rule: a crowd walking behind Bella
amb.add(crowd_steps(REAL - 0.1, 18, 1), 0.0, 0.05)
amb.add(walla(MIL1 + 0.5, 3, 6) * 0.5, 0.1, 0.025)
sfx.add(whoosh(0.5), AERIAL, 0.06)
# In real life: they stop, and cheer
crowd(CHEER[:4], REAL + 0.25, 0.02, 0.14, mix=amb)
amb.add(clap_burst(1.4, 2), REAL + 0.2, 0.04)
sfx.add(whoosh(0.4), EVERY, 0.05)
# two million: the counter, a big cheer
tt, last = MIL0, -1
while tt < MIL1:
    n = int(easeOut((tt - MIL0) / (MIL1 - MIL0)) * 40)
    if n != last: sfx.add(tickc(2000 + 20 * n), tt, 0.025, 0.1); last = n
    tt += 0.001
sfx.add(notif(2093), MIL1, 0.05)
amb.add(big_cheer(2.0, 4), MIL0 + 0.3, 0.04)
# second grade: an old photo
amb.add(vinyl(PEE1 - FLASH0), FLASH0, 0.4)
sfx.add(ov(tick() * 0.6, hp(noise(0.08), 3000) * np.exp(-tvec(0.08) * 50)), FLASH0, 0.05)
# Guys! I just need to pee!: through the door; the hallway murmurs
amb.add(walla(DAD - PEE1 + 0.2, 7, 6) * 0.5, PEE1 - 0.1, 0.02)
crowd(AWW[:2], le('b1') + 0.1, 0.014, 0.2, mix=amb)
# Dad: nine people's footsteps; the dentist's drill
amb.add(crowd_steps(DENT - DAD + 0.1, 8, 3), DAD, 0.04)
sfx.add(drill(1.1), DENT + 0.35, 0.03, 0.15)
crowd(OOH[:3], DENT + 0.5, 0.01, 0.15, mix=amb)
# Mr. Pickles: the crowd coos; he meows; the counter
sfx.add(meow(1), CAT + 0.5, 0.04, 0.1)
crowd(AWW, CAT + 0.25, 0.016, 0.14, mix=amb)
tt, last = CAT, -1
while tt < CAT1:
    n = int(easeOut((tt - CAT) / (CAT1 - CAT)) * 24)
    if n != last: sfx.add(tickc(1900 + 25 * n), tt, 0.02, 0.1); last = n
    tt += 0.001
# the mouse: out, a nibble, back past his nose
for k in range(3): sfx.add(mouse_squeak(k), MOUSE + 0.1 + k * 0.6, 0.035, 0.2)
sfx.add(peck_steps(1.8, 2, 16) * 0.5, MOUSE, 0.03, 0.15)
sfx.add(nibble(3, 5), MOUSE + 0.9, 0.04, 0.1)
crowd([("Ooh.", 'am_michael', 140, 1.0)], MOUSE + 1.2, 0.01, mix=amb)
# me: three. My feet, and a pigeon's
for i in range(6): sfx.add(step_sound(10 + i, True), ME + 0.1 + i * 0.27, 0.03, (-0.2, 0.2)[i % 2])
sfx.add(coo(1), PIG_W + 0.25, 0.06, 0.15)
# the pigeon: little feet, it stops, I stop, it looks away
sfx.add(peck_steps(PIG_STOP - PIG_L, 4, 6), PIG_L, 0.05, -0.1)
sfx.add(scuff(2), PIG_STOP - 0.05, 0.04, 0.2)
sfx.add(coo(3, 0.6), PIG_STOP + 0.55, 0.05, -0.1)
# a new kid: boxes on the lawn
sfx.add(thump(4), NEWKID + 0.3, 0.05, -0.2)
sfx.add(cloth(0.4, 2), LEO_W + 0.1, 0.04)
# Zero followers: a tap, a bonk
sfx.add(tap(1), ZERO - 0.05, 0.06)
sfx.add(bonk(), w('l09', 0) + 0.05, 0.05)
# the emptiest sidewalk: wind, a tumbleweed
amb.add(wind(LUNCH - WALK + 0.5, 450), WALK - 0.1, 0.06)
sfx.add(tumble(LUNCH - WALK - 0.3, 3), WALK + 0.2, 0.05, -0.2)
for i in range(int((LUNCH - WALK) / 0.5)): sfx.add(step_sound(20 + i, True), WALK + 0.3 + i * 0.5, 0.02, 0.1)
# lunch: the cafeteria roars; Leo's table goes quiet
caf = walla(LEOS_T - LUNCH + 0.6, 11, 12)
amb.add(caf, LUNCH - 0.1, 0.05)
for k in range(6): sfx.add(glass_knock(k), LUNCH + 0.2 + k * 0.38, 0.012, (-0.4, 0.4)[k % 2])
amb.add(lp(walla(NOTEVEN - LEOS_T + 0.6, 13, 10), 700), LEOS_T - 0.05, 0.025)
# Not even a pigeon: one cricket
sfx.add(cricket_chirp(1), le('l12') + 0.08, 0.05, 0.3)
# one morning: footsteps, and following
for i in range(int((FOLLOWED - MORNING) / 0.45)): sfx.add(step_sound(40 + i, True), MORNING + 0.2 + i * 0.45, 0.025, (-0.2, 0.2)[i % 2])
sfx.add(tap(2), FOLLOWED - 0.03, 0.07)
sfx.add(notif(1760), FOLLOWED + 0.05, 0.06)
sfx.add(pop(), FOLLOWED + 0.05, 0.04)
# He turned around: a scuff; I am a mailbox (the flag goes up)
sfx.add(scuff(5), TURN1 + 0.05, 0.05, -0.2)
sfx.add(clank(1), MAILBOX + 0.25, 0.05, 0.1)
sfx.add(boing(180, 0.45), MAILBOX + 0.3, 0.035)
# again: a scuff; a tree (leaves rustle); a pigeon lands
sfx.add(scuff(7), TURN2 + 0.05, 0.05, -0.2)
sfx.add(rustle(0.7, 4), TREE_W + 0.2, 0.05, 0.1)
sfx.add(flap(0.75, 2), GOODTREE - 0.05, 0.06, 0.2)
sfx.add(thump(8) * 0.4, GOODTREE + 0.7, 0.03)
sfx.add(coo(5), GOODTREE + 0.95, 0.05)
# Yeah: branches down; the pigeon stays and coos
sfx.add(rustle(0.5, 6), YEAH + 0.05, 0.04)
sfx.add(coo(6, 0.55), YEAH + 0.6, 0.04, 0.1)
# My followers follow me: three pings, and their feet
for k, tt in enumerate([w('l19', 1), w('l19', 4), w('l19', 9)]):
    sfx.add(notif(1568 * 2 ** (k * 2 / 12)), tt + 0.02, 0.04, 0.1)
amb.add(crowd_steps(BSAW - CHAIN, 7, 6, True), CHAIN, 0.04)
sfx.add(coo(7, 0.6), w('l19', 9) + 0.3, 0.04, -0.2)
sfx.add(notif(1568), w('l18', 4) + 0.02, 0.03)
# Bella sees the pigeon: two million people gasp
crowd(OOH, BSEE + 0.15, 0.014, 0.1, mix=amb)
for k, tt in enumerate(RIDE): sfx.add(whoosh(0.3), tt - 0.2, 0.035, (-0.3, 0.3)[k % 2])
sfx.add(coo(9, 0.6), w('l20', 5) + 0.1, 0.035)
# So she followed too: a rumble of feet; the counter flies to two million
amb.add(crowd_steps(MOST - TOO + 1.0, 40, 9), TOO + 0.2, 0.045)
tt, last = BIG0, -1
while tt < BIG1:
    n = int(easeOut((tt - BIG0) / (BIG1 - BIG0)) * 50)
    if n != last: sfx.add(tickc(1800 + 30 * n), tt, 0.025, 0.1); last = n
    tt += 0.001
sfx.add(notif(2093), BIG1, 0.06)
amb.add(big_cheer(3.0, 10), BIG1 - 0.3, 0.07)
crowd(CHEER, BIG1, 0.02, 0.12, mix=amb)
# By lunch: a river of people through the door
amb.add(walla(PEE2 - MOST + 0.2, 15, 8) * 0.6, MOST, 0.02)
# Guys! I just need to pee!: the hallway
amb.add(walla(STILL - PEE2 + 0.2, 17, 8) * 0.6, PEE2 - 0.1, 0.025)
crowd(AWW[2:], le('lo3') + 0.08, 0.014, 0.2, mix=amb)
# the dentist, with a lot more than nine
sfx.add(drill(1.0), STILL + 0.3, 0.028, 0.15)
crowd(OOH, STILL + 0.4, 0.012, 0.12, mix=amb)
# But at lunch: the crowd hushes; he pats the bench; everybody leans in
amb.add(lp(walla(PAT - OUTOF + 0.3, 19, 10), 1200), OUTOF - 0.1, 0.03)
for k in range(2): sfx.add(thump(30 + k) * 0.6, PAT + 0.08 + k * 0.35, 0.04)
crowd([("Ooh?", 'af_sky', 270, 1.12), ("Me?", 'am_puck', 240, 1.12), ("Pick me!", 'af_bella', 265, 1.1)], PAT + 0.4, 0.012, 0.25, mix=amb)
# Me.: I sit; everybody goes "aww", then claps
sfx.add(cloth(0.4, 8), SIT - 0.05, 0.05)
sfx.add(thump(40) * 0.5, SIT + 0.25, 0.04)
crowd(AWW, SIT + 0.45, 0.02, 0.12, mix=amb)
amb.add(clap_burst(PIGEON_END - SIT, 11, 30), SIT + 0.5, 0.04)
# And the pigeon: it flaps onto the table; we laugh; everybody cheers
sfx.add(flap(0.6, 12), PIGEON_END - 0.05, 0.06, 0.2)
sfx.add(coo(12, 0.6), PIGEON_END + 0.75, 0.05)
crowd(LAUGH[:2], END_VO + 0.15, 0.02, 0.15)
amb.add(big_cheer(D - END_VO, 13), END_VO + 0.2, 0.05)
crowd(CHEER[:3], END_VO + 0.5, 0.016, 0.2, mix=amb)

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
