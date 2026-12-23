"""Score + sound design for "In This Town: The Worst Joke" (Part 22, comedy, then heartfelt).

Usage: venv/bin/python audio/mix_coins.py render/ep/coins/build
Writes <build>/mix.wav (48 kHz stereo).
Two original themes in G major: a bouncy vaudeville "coin" tune (pizzicato, marimba, brass, claps) and a warm
"Dad and Lily" tune (piano, music box, strings), plus a grumpy low tune for Mister Stone.
Coin sounds: a bright inharmonic clink with a little spin; glass plinks for the jar; a roaring storm of them at the end.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/coins/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))
easeOut = lambda t: 1 - (1 - clamp(t)) ** 3

music = Mix(D); sfx = Mix(D); amb = Mix(D)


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


def held(names, t0, t1, gain=0.06, cutoff=1000, a=0.4, r=0.4):
    music.add(pad([midi(nm(x)) for x in names], t1 - t0 + 0.2, cutoff=cutoff, a=a, r=r), t0, gain)

CH.update({'Gm': ['G1', 'D2', 'A#2', 'D3', 'G3'], 'Bb': ['A#1', 'F2', 'D3', 'F3', 'A#3']})

def fwump():
    t = tvec(0.6)
    return ov(soft_kick(0.5, 80, 38) * 0.8, lp(noise(0.6), 500) * np.exp(-t * 9) * 0.6)

def drumroll(d):
    out = np.zeros(secs(d)); t = 0.0; k = 0
    while t < d - 0.05:
        x = snare(0.08) * (0.35 + 0.65 * (t / d)) * (0.8 if k % 2 else 1.0)
        s = secs(t); out[s:s + len(x)] += x[:len(out) - s]
        t += 0.045; k += 1
    return out

def tick_clock(seed=0):
    return ov(tick() * 0.8, hp(noise(0.02), 3000) * np.exp(-tvec(0.02) * 200) * 0.3)

def cascade(mix, t0, d, n, gain, seed=0, fn=None, pan=0.5):
    r = np.random.default_rng(seed)
    for i in range(n):
        mix.add(fn(int(r.integers(0, 9999))), t0 + r.uniform(0, d), gain * r.uniform(0.4, 1.0), r.uniform(-pan, pan))


CH.update({'D': ['D2', 'A2', 'F#3', 'A3', 'D4'], 'D7': ['D2', 'A2', 'F#3', 'C4', 'D4'], 'B7': ['B1', 'F#2', 'D#3', 'A3', 'B3']})

GASP = [("Huh?", 'af_sky', 270, 1.12), ("What?", 'am_liam', 215, 1.12), ("Whoa.", 'af_nicole', 250, 1.1)]

# ---- coin sounds ----
def clink(seed=0, f0=3000, d=0.45):
    """a gold coin: bright inharmonic partials, a hard tick at the front"""
    r = np.random.default_rng(seed); f0 *= r.uniform(0.85, 1.18); t = tvec(d)
    x = np.zeros_like(t)
    for k, (m, a, dec) in enumerate(((1.0, 1.0, 9), (1.48, 0.6, 12), (2.27, 0.45, 15), (2.95, 0.3, 20), (3.71, 0.22, 26), (5.1, 0.12, 34))):
        x += a * np.sin(2 * np.pi * f0 * m * r.uniform(0.995, 1.005) * t + r.uniform(0, 6)) * np.exp(-t * dec)
    tick = hp(noise(d), 4000) * np.exp(-t * 260) * 0.8
    return fade(ov(x / 3.0, tick), 0.0005, 0.05)

def coin_land(seed=0, f0=3000, spin=True):
    """a coin landing: the clink, a smaller bounce, then a short spinning rattle"""
    r = np.random.default_rng(seed + 11)
    out = np.zeros(secs(0.9))
    def put(x, at, g):
        s = secs(at); out[s:s + len(x)] += x[:len(out) - s] * g
    put(clink(seed, f0), 0, 1.0)
    put(clink(seed + 1, f0 * 1.03, 0.3), r.uniform(0.07, 0.1), 0.45)
    if spin:
        t = 0.16; gap = 0.06
        while t < 0.75 and gap > 0.008:
            put(clink(seed + int(t * 997), f0 * 1.1, 0.06), t, 0.18 * (1 - t / 0.8)); t += gap; gap *= 0.82
    return out

def jar_plink(seed=0):
    """a coin dropping into a glass jar: the clink, a ring of glass, a soft settle"""
    return ov(coin_land(seed, 3300, spin=False), bell(midi(nm('E7')), 0.6) * 0.14, bell(midi(nm('A7')), 0.4) * 0.07)

def kaching():
    return ov(bell(midi(nm('E7')), 1.2) * 0.6, bell(midi(nm('B7')), 0.9) * 0.4, clink(5, 2600) * 0.6)

def coin_bed(d, density=60, seed=0, f0=2800):
    """a pour of coins: a metallic hiss under hundreds of clinks"""
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    t = 0.0
    while t < d - 0.05:
        c = clink(int(r.integers(0, 99999)), f0 * r.uniform(0.7, 1.3), 0.25)
        s = secs(t); x[s:s + len(c)] += c[:n - s] * r.uniform(0.2, 1.0)
        t += r.exponential(1 / density)
    hiss = bp(noise(d), 3000, 9000) * 0.25
    return fade((x / (np.abs(x).max() + 1e-9)) * 0.8 + hiss, 0.15, 0.5)

def rimshot():
    """ba-dum-tss"""
    out = np.zeros(secs(1.6))
    def put(x, at, g):
        s = secs(at); out[s:s + len(x)] += x[:len(out) - s] * g
    tom = lambda f: ov(soft_kick(0.3, f * 1.6, f), bp(noise(0.08), 300, 2500) * np.exp(-tvec(0.08) * 60) * 0.3)
    put(tom(130), 0.0, 0.8); put(tom(165), 0.2, 0.8)
    tt = tvec(1.2); cym = hp(noise(1.2), 5000) * np.exp(-tt * 3.2) + bp(noise(1.2), 3000, 8000) * np.exp(-tt * 6) * 0.5
    put(cym, 0.42, 0.55); put(soft_kick(0.25, 110, 50), 0.42, 0.6)
    return out

def splat():
    d = 0.6; t = tvec(d)
    wet = lp(noise(d), 900) * np.exp(-t * 9) * (1 - np.exp(-t * 400))
    sq = np.sin(2 * np.pi * np.cumsum(420 * np.exp(-t * 4) + 80) / SR) * np.exp(-t * 14) * 0.4
    return fade(ov(wet * 1.4, sq, soft_kick(0.2, 120, 60) * 0.5), 0.001, 0.1)

def pfft(d=1.0):
    """milk out of a nose: a wet spray that trails off"""
    t = tvec(d)
    x = bp(noise(d), 900, 5200) * np.exp(-t * 3.5) * (1 - np.exp(-t * 120))
    return fade(ov(x, lp(noise(d), 400) * np.exp(-t * 6) * 0.5), 0.003, 0.2)

def feedback(d=0.9):
    t = tvec(d); f = 2350 * (1 + 0.004 * np.sin(2 * np.pi * 7 * t))
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(t / (d * 0.7), 0, 1) ** 2, 0.01, 0.12)

def mic_thump():
    return ov(soft_kick(0.25, 90, 40), lp(noise(0.12), 600) * np.exp(-tvec(0.12) * 30) * 0.5)

def ball_roll(d=1.0):
    t = tvec(d)
    x = lp(noise(d), 260) * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * t)) * np.exp(-t * 0.8)
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.25)

def rumble(d=2.5):
    t = tvec(d)
    x = lp(noise(d), 120) * (1 - np.exp(-t * 3)) * np.exp(-t * 1.2)
    return fade(x / (np.abs(x).max() + 1e-9), 0.1, 0.6)

def toss(seed=0):
    """a juggling ball landing in a hand"""
    r = np.random.default_rng(seed)
    return ov(soft_kick(0.08, r.uniform(200, 260), 120) * 0.6, lp(noise(0.05), 1500) * np.exp(-tvec(0.05) * 90) * 0.5)

def cough(seed=0):
    t = tvec(0.25)
    x = bp(noise(0.25), 300, 1800) * np.exp(-t * 14) * (1 - np.exp(-t * 300))
    return fade(x, 0.002, 0.05)

def gong_clink():
    """the last coin, landing on top of a million: deep and long"""
    return ov(clink(77, 1500, 1.6) * 0.8, bell(midi(nm('G5')), 2.2) * 0.35, bell(midi(nm('D7')), 1.4) * 0.2)

# ---- the picture's timeline (matches ep/coins/shots.js) ----
TC1, TC2 = w('l01', 12) - 0.05, w('l01', 15)
FUNNY = ls('l02') - 0.1; CLOWN = w('l02', 5) - 0.06; DIVE = w('l02', 9) + 0.15
DAD0 = ls('l03') - 0.1; J1 = ls('d1'); P1 = le('d1') + 0.05
NOTHING = ls('l04'); TUMBLE = w('l04', 4)
ALMOST = ls('l05'); TL1 = ls('ly1') + 0.55
LILY = ls('l06') - 0.1; DINNER = w('l06', 7) - 0.06
J2 = ls('d2'); P2 = le('d2') + 0.02; TL2 = ls('ly2') + 0.45
JAR1 = w('l07', 4) + 0.1; HERS = w('l07', 8) - 0.08
PROB = ls('l08') - 0.1; STONE = w('l08', 7) - 0.06; GRUMP = ls('l09') - 0.1; FORTY = w('l09', 5) - 0.06
DEAL = ls('l10') - 0.1; WHOEVER = w('l10', 6) - 0.06; MILL = w('l10', 12) - 0.06
TRIED = ls('l11') - 0.1; JUGG = w('l11', 2) - 0.06; PIE0 = w('l11', 5) - 0.06; PIE = w('l11', 7) + 0.05; DOG = w('l11', 8) - 0.06
NO1 = ls('st1') - 0.08; UP = ls('l12') - 0.08; DADNO = ls('l13') - 0.08
J3 = ls('d3') - 0.06; P3 = le('d3') + 0.05
SIL = ls('l14') - 0.1; WORST = w('l14', 1) - 0.06
MILK0 = ls('l15') - 0.1; MILK = w('l15', 5) - 0.02; LAUGH3 = ls('ly3')
STONE2 = ls('l16') - 0.08; HEH = ls('st2'); ROAR = w('st2', 3) - 0.05
FIRST = ls('l17') - 0.1; NOTDAD = w('l17', 8) - 0.06; ATLILY = w('l17', 12) - 0.06
MCOINS = ls('l18') - 0.1; FALL = w('l18', 4) - 0.25; FEND = le('l18') + 0.2
KNOW = ls('l19') - 0.1; DROP0 = w('l19', 9); OVER = DROP0 + 1.5
WELL = ls('l20') - 0.1; NEWJAR = w('l20', 1) - 0.06
SUNSET = ls('l21') - 0.1; RICH = w('l21', 8) - 0.08
J4 = ls('d4') - 0.1; P4 = le('d4') + 0.02
STILL = ls('l22') - 0.1; LAST = w('l22', 5)
END = ls('ly4') - 0.06

# ---- the coin theme: G major, 120 bpm, vaudeville ----
CBEAT = 60 / 120
COIN = [('D5', .5), ('G5', .5), ('B5', .5), ('D6', .5), ('B5', 1), ('G5', .5), ('A5', .5), ('B5', .5), ('A5', .5), ('G5', .5), ('E5', .5), ('D5', 2),
        ('D5', .5), ('F#5', .5), ('A5', .5), ('C6', .5), ('B5', 1), ('A5', .5), ('G5', .5), ('F#5', .5), ('G5', .5), ('A5', .5), ('F#5', .5), ('G5', 2)]
COIN_CH = ['G', 'G', 'Em', 'D', 'D7', 'G', 'D', 'G']          # one chord every 2 beats
# ---- Dad and Lily: G major, 76 bpm ----
HBEAT = 60 / 76
HEART = [('B4', 1), ('D5', 1), ('G5', 1.5), ('F#5', .5), ('E5', 2), ('D5', 2), ('C5', 1), ('E5', 1), ('A5', 1.5), ('G5', .5), ('F#5', 4),
         ('B4', 1), ('D5', 1), ('G5', 1.5), ('F#5', .5), ('E5', 1), ('G5', 1), ('B5', 2), ('A5', 1), ('F#5', 1), ('D5', 1), ('F#5', 1), ('G5', 4)]
HEART_CH = ['G', 'Em', 'Am', 'D', 'G', 'Em', 'D', 'G']         # one chord a bar
# ---- Mister Stone: E minor, slow and low ----
GBEAT = 60 / 66
GRUMPY = [('E4', 1), ('G4', 1), ('F#4', 1), ('D#4', 1), ('E4', 2), ('B3', 2), ('C4', 1), ('E4', 1), ('D#4', 1), ('B3', 1), ('E4', 4)]
GRUMPY_CH = ['Em', 'Em', 'Am', 'B7']

def coin(t0, t1, **kw):
    play(COIN, COIN_CH, CBEAT, 2, t0, t1, **kw)

def heart(t0, t1, **kw):
    kw.setdefault('lead', 'piano'); kw.setdefault('comp', False)
    play(HEART, HEART_CH, HBEAT, 4, t0, t1, **kw)

def grumpy(t0, t1, **kw):
    kw.setdefault('lead', 'brass'); kw.setdefault('octave', 0.5); kw.setdefault('comp', False)
    play(GRUMPY, GRUMPY_CH, GBEAT, 4, t0, t1, **kw)

# ================= music =================
# the rule: coins out of a blue sky
music.add(stab(['G3', 'D4', 'G4', 'B4'], 0.18, 2600), 0.1, 0.07)
coin(0.12, DAD0 - 0.1, gain=0.2, drums='clap')
music.add(twinkle(2349), TC1, 0.03); music.add(twinkle(2637), TC2, 0.03)
# the class clown's pool: a brass hit on the splash
music.add(stab(['G2', 'D3', 'G3', 'B3', 'D4'], 0.4, 3200), DIVE + 0.55, 0.06)
# and then there's my dad: the tune goes plucky and hopeful
coin(DAD0, J1 - 0.08, gain=0.15, lead='pizz', drums=None, comp=False)
held(['G2', 'D3', 'B3'], J1, P1 - 0.1, gain=0.025, cutoff=700, a=0.3)
# Nothing. Not one coin.: a sad trombone
music.add(womp(196, 0.35, 0.97), w('l04', 1) + 0.05, 0.045)
music.add(womp(185, 0.4, 0.97), w('l04', 2) + 0.02, 0.045)
music.add(womp(175, 0.7, 0.8), w('l04', 3) + 0.0, 0.045)
# Well. Almost nothing.: a music box peeks in
music.add(music_box(midi(nm('B5')), 1.2), ALMOST + 0.35, 0.03)
music.add(music_box(midi(nm('D6')), 1.2), ALMOST + 0.7, 0.03)
# Lily: the Dad-and-Lily tune
heart(LILY, J2 - 0.1, gain=0.17, lead='box', strings_on=True)
held(['G2', 'D3', 'B3'], J2, P2 - 0.05, gain=0.025, cutoff=700, a=0.3)
heart(TL2 - 0.1, PROB - 0.15, gain=0.17, start=0, lead='piano', strings_on=True)
# the whole town got a problem: a low rumble; Mister Stone's tune
music.add(timp(82.4, 1.6), PROB + 0.05, 0.08)
grumpy(PROB + 0.2, DEAL - 0.12, gain=0.18, drums=None, bass=True)
held(['E2', 'B2', 'G3'], PROB + 0.2, DEAL - 0.1, gain=0.03, cutoff=500, a=0.8)
# the mayor's deal: a fanfare
music.add(stab(['G3', 'D4', 'G4', 'B4'], 0.25, 3000), DEAL + 0.05, 0.07)
coin(DEAL + 0.3, MILL - 0.05, gain=0.16, lead='brass', drums='light', comp=True, tempo=0.9)
music.add(timp(98, 1.0), MILL, 0.1)
music.add(stab(['G2', 'D3', 'G3', 'B3', 'D4', 'G4'], 0.7, 3400), MILL + 0.02, 0.08)
music.add(ov(shimmer(1.6, 1760) * 0.6, bell(midi(nm('G6')), 1.6) * 0.5), MILL + 0.05, 0.05)
# everybody tried: the coin tune as a circus march
coin(TRIED, NO1 - 0.1, gain=0.19, lead='brass', drums='full', tempo=1.15)
# No.: a record scratch, and nothing
music.add(scratch(), NO1 - 0.12, 0.06)
# Then my dad stepped up: a hopeful little vamp; Dad, no.
coin(UP + 0.1, J3 - 0.12, gain=0.14, lead='pizz', drums=None, comp=False, tempo=0.95)
# the scarecrow joke: a drumroll under it, then nothing at all
music.add(drumroll(P3 - 0.1 - J3), J3, 0.03)
# the worst silence in history: a single held, very quiet, wobbling note
held(['G3'], WORST, MILK0 - 0.2, gain=0.015, cutoff=600, a=1.0)
# Lily: the music box, then her laugh; Mister Stone...: strings hold their breath
music.add(reverse_swell(0.6), MILK - 0.5, 0.02)
held(['E3', 'B3', 'E4', 'G4'], STONE2 + 0.1, ROAR - 0.05, gain=0.035, cutoff=1100, a=1.4)
music.add(riser(ROAR - HEH + 0.1, 300, 2400), HEH, 0.012)
# he roars: everything at once: the coin tune, big
music.add(timp(98, 1.4), ROAR, 0.08)
music.add(stab(['G2', 'D3', 'G3', 'B3', 'D4', 'G4'], 0.6, 3400), ROAR + 0.01, 0.05)
held(['G2', 'D3', 'G3', 'B3', 'D4'], ROAR + 0.1, le('st2') - 0.1, gain=0.03, cutoff=1400, a=0.2)
coin(le('st2') - 0.1, NOTDAD - 0.08, gain=0.2, lead='brass', drums='full', strings_on=True, tempo=1.1)
# not at Dad's joke: the band stops for a beat; At Lily: the music box
music.add(womp(196, 0.5, 0.85), NOTDAD + 0.1, 0.035)
music.add(music_box(midi(nm('G6')), 1.4), ATLILY + 0.05, 0.04)
# the million coins: a swell and a hit; the coin tune on everything
music.add(riser(FALL - MCOINS + 0.3, 400, 3000), MCOINS, 0.01)
music.add(timp(98, 1.6), FALL, 0.09)
music.add(stab(['G2', 'D3', 'G3', 'B3', 'D4', 'G4'], 0.9, 3600), FALL + 0.01, 0.06)
coin(FALL + 0.1, KNOW - 0.05, gain=0.17, lead='brass', drums='full', strings_on=True, tempo=1.15)
# what she did with them: a soft piano, then the jar fills and overflows
heart(KNOW + 0.05, WELL - 0.05, gain=0.15, lead='piano', strings_on=True, tempo=1.05)
# Dad's new jar: the reveal
music.add(timp(98, 1.4), NEWJAR, 0.1)
music.add(ov(shimmer(2.0, 1760) * 0.6, bell(midi(nm('G6')), 2.0) * 0.5), NEWJAR + 0.02, 0.06)
held(['G2', 'D3', 'B3', 'D4', 'G4'], NEWJAR, SUNSET, gain=0.05, cutoff=1600, a=0.3)
# sunset: the coin tune, laid back
coin(SUNSET + 0.05, J4 - 0.1, gain=0.15, lead='marimba', drums='light', tempo=0.85)
held(['G2', 'D3', 'B3'], J4, P4 - 0.05, gain=0.025, cutoff=700, a=0.3)
# and Lily still laughs: the Dad-and-Lily tune, full, to the end
heart(STILL, D - 0.4, gain=0.19, lead='piano', strings_on=True, start=0)
music.add(ov(music_box(midi(nm('G6')), 2.4), music_box(midi(nm('D6')), 2.4) * 0.6), D - 2.4, 0.04)
held(['G2', 'D3', 'G3', 'B3', 'D4'], END, D, gain=0.05, cutoff=1800, a=0.3)

# ================= sound effects =================
# a kid tells a joke, his friend laughs, clink; clink
sfx.add(voice("Ha ha!", 'am_puck', 250, 1.14, speed=1.0), TC1 - 0.75, 0.05, 0.2)
sfx.add(coin_land(1), TC1, 0.07, 0.1); sfx.add(coin_land(2), TC2, 0.07, 0.1)
# the street comedian: a crowd in stitches; coins pouring down round him
crowd(LAUGH, FUNNY + 0.05, gain=0.035, spread=0.12)
amb.add(coin_bed(2.0, 45, 3), FUNNY + 0.25, 0.035)
# the pool: footsteps on the board, a boing, the dive, a coin splash
for i in range(3): sfx.add(step_sound(30 + i), DIVE - 0.9 + i * 0.26, 0.035)
sfx.add(boing(150, 0.5), DIVE - 0.12, 0.04)
sfx.add(whoosh(0.5), DIVE + 0.05, 0.04)
amb.add(coin_bed(1.4, 140, 4, 2400), DIVE + 0.5, 0.06)
sfx.add(fwump(), DIVE + 0.55, 0.05)
# street life
amb.add(birds(ls('l04') - 0.2, 3), 0.2, 0.012)
# the cookie joke: ba-dum-tss; then crickets; a tumbleweed
sfx.add(rimshot(), P1, 0.06)
sfx.add(cricket_chirp(1), NOTHING + 0.15, 0.025, -0.3)
sfx.add(cricket_chirp(2), NOTHING + 1.0, 0.02, 0.3)
sfx.add(tumble(2.6, 4), TUMBLE - 0.1, 0.05)
amb.add(wind(2.8, 600), TUMBLE - 0.3, 0.03)
# Lily's laugh: clink, into Dad's hand
sfx.add(coin_land(5), TL1, 0.075, 0.05); sfx.add(kaching(), TL1 + 0.02, 0.02)
# dinner: a kitchen at night, forks on plates
amb.add(hum(J2 - DINNER + 1.0), DINNER, 0.006)
for i, tt in enumerate((DINNER + 0.4, DINNER + 1.3, DINNER + 2.1)): sfx.add(clink(40 + i, 3800, 0.2), tt, 0.012, (-0.3, 0.2, 0.4)[i])
sfx.add(rimshot(), P2, 0.055)
sfx.add(coin_land(6), TL2, 0.07, 0.15)
# the jar on the shelf: plink
sfx.add(jar_plink(7), JAR1, 0.07, 0.1)
# the grey house: wind; the door creaks open
amb.add(wind(DEAL - PROB, 400), PROB, 0.04)
sfx.add(rumble(2.5), PROB + 0.1, 0.05)
sfx.add(creak(0.9), STONE - 0.2, 0.05, 0.1)
# the ball rolls up to him; the kids back away
sfx.add(ball_roll(0.9), GRUMP, 0.05, 0.2)
sfx.add(voice("Eep!", 'af_sky', 300, 1.15, speed=1.0), GRUMP + 0.95, 0.03, 0.3)
# the square: a crowd; the deal
amb.add(walla(WHOEVER - DEAL + 0.5, 21, 10), DEAL, 0.03)
sfx.add(voice("Ahem!", 'am_onyx', 120, 1.0, speed=1.0), DEAL + 0.05, 0.02, -0.1)
crowd(OOH, MILL + 0.15, gain=0.04, spread=0.1)
amb.add(walla(NO1 - TRIED, 22, 10), TRIED, 0.022)
# the clown juggles; the pie: whoosh, SPLAT; the dog yips
for i in range(6): sfx.add(toss(i), JUGG + 0.15 + i * 0.22, 0.03, (-0.2, 0.2)[i % 2])
sfx.add(whoosh(0.5), PIE - 0.5, 0.04, 0.4)
sfx.add(splat(), PIE, 0.09)
crowd([("Ooh!", 'af_sky', 270, 1.12), ("Ha ha!", 'am_puck', 230, 1.12)], PIE + 0.2, gain=0.02)
sfx.add(voice("Arf! Arf!", 'af_bella', 520, 1.35, speed=1.25), DOG + 0.1, 0.035, -0.2)
# Dad climbs the steps; the mic squeals; tap tap
for i in range(3): sfx.add(step_sound(60 + i), UP + 0.3 + i * 0.3, 0.04)
sfx.add(feedback(0.8), UP + 1.05, 0.012)
sfx.add(mic_thump(), DADNO - 0.35, 0.05); sfx.add(mic_thump(), DADNO - 0.1, 0.04)
# the scarecrow joke: ba-dum-tss; then the silence: wind, a tumbleweed across the stage, one cricket, one cough
sfx.add(rimshot(), P3, 0.06)
amb.add(wind(MILK0 - SIL + 0.4, 500), SIL, 0.035)
sfx.add(tumble(1.4, 7), SIL, 0.05)
sfx.add(cricket_chirp(3), WORST + 0.2, 0.03, 0.2)
sfx.add(cough(4), WORST + 1.3, 0.025, -0.4)
# milk out of her nose: pfffft; the crowd gasps
sfx.add(pfft(1.2), MILK, 0.06, 0.1)
crowd([("Ew!", 'af_sky', 280, 1.12), ("Whoa!", 'am_liam', 220, 1.12), ("Ugh!", 'af_nicole', 250, 1.1)], MILK + 0.35, gain=0.025)
# he roars: the whole square cheers
amb.add(big_cheer(4.0, 31), le('st2') - 0.25, 0.045)
crowd(CHEER, le('st2') - 0.1, gain=0.03, spread=0.15)
crowd(GASP, ROAR + 0.15, gain=0.012, spread=0.08)
# the million coins: a roar of coins, wave after wave
amb.add(coin_bed(KNOW - MCOINS + 0.6, 220, 41, 2600), MCOINS + 0.3, 0.045)
amb.add(rumble(3.0), FALL, 0.06)
for k in range(6): sfx.add(coin_land(50 + k, 2600 + k * 120), FALL + 0.1 + k * 0.33, 0.03, (-0.4, 0.4)[k % 2])
crowd(CHEER, le('l18') - 0.2, gain=0.03, spread=0.18)
# into Dad's jar: handfuls of plinks; it fills; it overflows
for i in range(14): sfx.add(jar_plink(60 + i), DROP0 + 0.1 + i * 0.1, 0.03 * (0.6 + 0.4 * (i % 3 == 0)), (-0.2, 0.1, 0.25)[i % 3])
amb.add(coin_bed(1.6, 160, 70, 3000), OVER, 0.055)
sfx.add(voice("Whoa!", 'am_eric', 125, 1.0, speed=1.0), OVER + 0.3, 0.03, -0.15)
# sunset: footsteps of the passer-by
for i in range(6): sfx.add(step_sound(80 + i), SUNSET + 0.6 + i * 0.42, 0.02, 0.3)
# the skeleton joke: ba-dum-tss
sfx.add(rimshot(), P4, 0.05)
# the last coin drops into the giant jar
sfx.add(whoosh(0.8), LAST - 0.8, 0.03)
sfx.add(gong_clink(), LAST, 0.07)
# ha ha ha: Dad laughs along
sfx.add(voice("Ha ha ha ha!", 'am_eric', 125, 1.0, speed=1.0), END + 0.35, 0.035, 0.15)
amb.add(birds(D - SUNSET, 9) * 0.5, SUNSET, 0.008)

# ================= assemble =================
v24, vsr = sf.read(f'{B}/narration.wav')
if v24.ndim > 1: v24 = v24.mean(1)
v48 = sps.resample_poly(v24, SR // vsr, 1) if vsr != SR else v24
n = secs(D) + SR // 2
vo = np.zeros(n); vo[:min(n, len(v48))] = v48[:n]
# Mister Stone's laugh, a touch louder: it is the turn of the story
a, b = secs(ls('st2') - 0.05), secs(le('st2') + 0.1)
vo[a:b] *= fade(np.ones(b - a), 0.02, 0.05) * 0.33 + 1.0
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
bed = mus * 1.35 + am * 1.0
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
