"""Score + sound design for "In This Town: The Balloon Brother" (Part 21, comedy, then heartfelt).

Usage: venv/bin/python audio/mix_balloon.py render/ep/balloon/build
Writes <build>/mix.wav (48 kHz stereo).
Two original themes in F major: a bouncy "balloon" tune (marimba, glock, claps) and a warm "brothers" tune (piano, strings,
music box). Balloon sounds: a rubbery bloop when one appears, a sharp pop when one goes.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/balloon/build'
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

# ---- the picture's timeline (matches ep/balloon/shots.js) ----
W1A = le('w1') - 0.05                     # "Nice shoes!": a balloon
POP1 = w('l02', 5) + 0.05                 # the mean kid: pop
MAYOR = w('l03', 5) - 0.06; BOOTS = w('l03', 9) - 0.06
GMA = ls('l04') - 0.1; COOK = [w('l04', 7), w('l04', 9), le('l04') - 0.1]
ME1 = ls('l05') - 0.12; FLASH = w('l05', 5) - 0.08; MOM_A = le('l05') - 0.05
MAX = ls('l06') - 0.12; FIVE = w('l06', 6) - 0.06; CUTE = w('l06', 9) - 0.06
W2A = le('w2') - 0.05; W3A = le('w3') - 0.05; B3 = [w('l07', k) for k in range(3)]
LUNCH = ls('l08') - 0.1; KITE = ls('l09') - 0.1; ROCKS = [w('l09', 9), w('l09', 11), w('l09', 12) + 0.25]; MAILB = w('l09', 13) - 0.08
MX1 = ls('mx1') - 0.1; L10 = ls('l10') - 0.1
PDAY = ls('l11') - 0.12; CHEESE = ls('ph1') - 0.1; SMILE = w('l12', 1); WENT = w('l12', 2) - 0.06; AWW = ls('c1') - 0.06
TBIG = w('l13', 0) - 0.05; ROCKET = ls('l14') + 0.1
MEAN = ls('l15') - 0.1; NOBODY = w('l15', 10); MY1 = ls('my1') - 0.1; L16A = ls('l16') + 0.1
CLIMB = ls('l17') - 0.1; ROOF = w('l17', 5) - 0.06; TOWER = w('l17', 7) - 0.06; GRAB = w('l17', 12)
MX2 = ls('mx2') - 0.1; L18 = ls('l18') - 0.1
GOLD = ls('l19') + 0.05; FLY = w('l19', 1)
L20 = ls('l20') - 0.1; STINK = ls('l21') - 0.08; POPS = [w('l22', k) for k in range(4)]; EXCEPT = w('l22', 6); FALL = w('l22', 7) + 0.45
L23 = ls('l23') - 0.1; LAND = w('l23', 4); SOFT = w('l23', 6) - 0.08
NIGHT = ls('l24') - 0.12; SMILE2 = w('l24', 8) + 0.05; TIE0, TIE1 = w('l24', 13), w('l24', 17)
MX3 = ls('mx3') - 0.1; LASTPOP = ls('l25') + 0.02

# ---- balloon sounds ----
def bloop(seed=0, f0=420):
    """a balloon appearing: a rubbery upward squeak with a soft 'pomp'"""
    r = np.random.default_rng(seed); f0 *= r.uniform(0.85, 1.2)
    d = 0.2; t = tvec(d)
    g = glide(f0, f0 * 2.1, d) * np.exp(-t * 13) * (1 - np.exp(-t * 300))
    sq = bp(noise(d), 1800, 4200) * np.exp(-t * 30) * 0.12
    return fade(ov(g * 0.8, sq, soft_kick(0.12, 170, 90) * 0.3), 0.001, 0.03)

def bpop(seed=0, big=1.0):
    """a balloon popping: a bright crack, a papery body and a little thud"""
    r = np.random.default_rng(seed)
    d = 0.24; t = tvec(d)
    crack = hp(noise(d), 1400) * np.exp(-t * r.uniform(55, 85))
    body = bp(noise(d), 300, 2400) * np.exp(-t * 32) * 0.6
    thud = np.sin(2 * np.pi * r.uniform(80, 110) * t) * np.exp(-t * 26) * 0.35 * big
    x = crack + body + thud
    return fade(x / (np.abs(x).max() + 1e-9), 0.0005, 0.04)

def shutter():
    a = hp(noise(0.02), 2500) * np.exp(-tvec(0.02) * 200)
    b = bp(noise(0.05), 1500, 6000) * np.exp(-tvec(0.05) * 90)
    out = np.zeros(secs(0.14)); out[:len(a)] += a; s = secs(0.07); out[s:s + len(b)] += b * 0.8
    return out / np.abs(out).max()

def flash_whine(d=0.6):
    t = tvec(d)
    return fade(glide(1800, 7200, d) * np.exp(-t * 3), 0.005, 0.1)

def clack(seed=0):
    """a rock dropping into a pocket"""
    r = np.random.default_rng(seed); t = tvec(0.12)
    x = bp(noise(0.12), 500, 2600) * np.exp(-t * r.uniform(50, 70)) + np.sin(2 * np.pi * r.uniform(300, 420) * t) * np.exp(-t * 60) * 0.4
    return x / np.abs(x).max()

def iron_step(seed=0, heavy=True):
    """an iron boot hitting the sidewalk"""
    r = np.random.default_rng(seed); t = tvec(0.5)
    ring = bell(r.uniform(260, 300), 0.5, partials=((1, 1.0, 6), (2.4, 0.5, 9), (4.1, 0.3, 14)))
    return ov(soft_kick(0.3, 90, 40) * (0.9 if heavy else 0.5), ring * 0.35, step_sound(int(r.integers(0, 99))) * 0.4)

def rung(seed=0):
    """a sneaker on a steel ladder rung"""
    r = np.random.default_rng(seed)
    return ov(bell(r.uniform(560, 700), 0.35, partials=((1, 1.0, 9), (2.7, 0.4, 14))) * 0.5, step_sound(int(r.integers(0, 99)), True) * 0.5)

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

def cascade(mix, t0, d, n, gain, seed=0, fn=bloop, pan=0.5):
    r = np.random.default_rng(seed)
    for i in range(n):
        mix.add(fn(int(r.integers(0, 9999))), t0 + r.uniform(0, d), gain * r.uniform(0.4, 1.0), r.uniform(-pan, pan))

# ---- the balloon theme: F major, 112 bpm ----
BBEAT = 60 / 112
BAL = [('C5', .5), ('F5', .5), ('A5', .5), ('C6', .5), ('A5', 1), ('F5', 1), ('G5', .5), ('A5', .5), ('A#5', .5), ('A5', .5), ('G5', 2),
       ('C5', .5), ('E5', .5), ('G5', .5), ('A#5', .5), ('A5', 1), ('G5', 1), ('F5', .5), ('G5', .5), ('A5', .5), ('G5', .5), ('F5', 2)]
BAL_CH = ['F', 'F', 'Gm', 'C', 'C', 'C', 'F', 'F']       # one chord every 2 beats

# ---- the brothers' theme: F major, 72 bpm ----
RBEAT = 60 / 72
BRO = [('A4', 1), ('C5', 1), ('F5', 1.5), ('E5', .5), ('D5', 2), ('C5', 2), ('A#4', 1), ('D5', 1), ('G5', 1.5), ('F5', .5), ('E5', 4),
       ('A4', 1), ('C5', 1), ('F5', 1.5), ('E5', .5), ('D5', 1), ('F5', 1), ('A5', 2), ('G5', 1), ('E5', 1), ('C5', 1), ('E5', 1), ('F5', 4)]
BRO_CH = ['F', 'Dm', 'Gm', 'C', 'F', 'Dm', 'C', 'F']     # one chord a bar

def bal(t0, t1, **kw):
    play(BAL, BAL_CH, BBEAT, 2, t0, t1, **kw)

def bro(t0, t1, **kw):
    kw.setdefault('lead', 'piano'); kw.setdefault('comp', False)
    play(BRO, BRO_CH, RBEAT, 4, t0, t1, **kw)

# ================= music =================
# the rule: a sunny street full of balloons
music.add(stab(['F3', 'C4', 'F4', 'A4'], 0.18, 2600), 0.1, 0.07)
bal(0.12, POP1 - 0.08, gain=0.2, start=0, drums='clap')
music.add(twinkle(2093), W1A, 0.035)
# say something mean: the music hiccups, wah-wah
music.add(womp(233, 0.3, 0.97), POP1 + 0.12, 0.05)
music.add(womp(220, 0.5, 0.8), POP1 + 0.44, 0.05)
bal(ls('l03') - 0.05, MAYOR - 0.05, gain=0.16, start=0, lead='pizz', drums=None, comp=False)
# the mayor: pompous and slow, low brass
bal(MAYOR, GMA - 0.12, gain=0.17, start=0, lead='brass', octave=0.5, tempo=0.72, drums=None, comp=False)
# Grandma: the theme on a music box, sweet, with strings
bal(GMA, ME1 - 0.1, gain=0.17, start=0, lead='box', tempo=0.9, strings_on=True, comp=False)
for tt in COOK: music.add(glock(midi(nm('C6')) * 2 ** ((COOK.index(tt) * 2) / 12), 0.7), tt, 0.035)
# me: one. A small whistle, then the flashback: just a clock, until Mom decides
bal(ME1, FLASH - 0.05, gain=0.15, start=0, lead='whistle', drums=None, comp=False, tempo=0.9)
music.add(glock(midi(nm('F6')), 1.0), MOM_A, 0.05)
# Max: the cutest kid in town
music.add(reverse_swell(0.6), MAX - 0.55, 0.02)
bal(MAX, LUNCH - 0.12, gain=0.19, start=0, lead='box', drums='light', comp=True)
music.add(twinkle(2637), CUTE + 0.05, 0.04)
# lunch, the kite, the rocks, the mailbox: plucky and silly
bal(LUNCH, MX1 - 0.12, gain=0.17, start=11, lead='pizz', drums='light', tempo=1.05)
# Bro! You never say anything nice to me!: a stop; Because you'd float away: boing
music.add(tape_stop(0.45), MX1 - 0.12, 0.05)
held(['F2', 'C3', 'A3', 'C4'], MX1 + 0.2, le('l10'), gain=0.035, cutoff=800, a=0.5)
music.add(boing(170, 0.45), le('l10') + 0.05, 0.035)
# picture day: the theme, then a drumroll for "say cheese"
bal(PDAY, CHEESE - 0.05, gain=0.18, start=0, drums='light')
music.add(drumroll(SMILE - CHEESE), CHEESE, 0.05)
music.add(ov(shimmer(1.6, 1760) * 0.6, bell(midi(nm('F6')), 1.6) * 0.5), SMILE - 0.02, 0.05)
held(['F2', 'C3', 'A3', 'C4', 'F4'], WENT, TBIG - 0.1, gain=0.05, cutoff=1400, a=0.8)
# three hundred balloons: a hit and a riser; up like a rocket; everybody shouts
music.add(timp(87.3, 1.2), TBIG, 0.1)
music.add(stab(['F2', 'C3', 'F3', 'A3', 'C4', 'F4'], 0.6, 3200), TBIG, 0.08)
music.add(riser(ROCKET - TBIG + 0.6, 300, 2400), TBIG + 0.2, 0.014)
bal(ROCKET + 0.05, MY1 - 0.08, gain=0.19, start=0, lead='brass', drums='full', strings_on=True, tempo=1.1)
# the mayor tries: everything holds its breath; Balloon.
held(['C3', 'G3', 'C4', 'E4'], MY1, L16A, gain=0.04, cutoff=900, a=0.3)
music.add(stab(['F3', 'C4', 'F4', 'A4'], 0.2, 2800), L16A, 0.06)
music.add(womp(220, 0.5, 0.8), L16A + 0.3, 0.03)
# the climb: fast pizz and claps, building to the grab
bal(CLIMB, GRAB - 0.05, gain=0.18, start=0, lead='pizz', drums='clap', tempo=1.2)
music.add(riser(GRAB - TOWER + 0.2, 400, 2600), TOWER, 0.014)
music.add(stab(['F3', 'C4', 'F4', 'A4', 'C5'], 0.5, 3200), GRAB + 0.02, 0.07)
# Say it. Just once.: a held chord
held(['D3', 'A3', 'D4', 'F4'], MX2, L18 + 0.4, gain=0.05, cutoff=1000, a=0.6)
# So I did: the brothers' theme on piano; the gold balloon; then it blooms, and we fly
bro(L18, GOLD - 0.05, gain=0.17, start=0, strings_on=True, bass=True)
music.add(ov(shimmer(2.0, 2093) * 0.7, bell(midi(nm('C6')), 2.0) * 0.5, bell(midi(nm('F6')), 2.0) * 0.4), GOLD, 0.06)
bro(GOLD + 0.1, STINK - 0.1, gain=0.21, start=0, lead='box', strings_on=True, bass=True, tempo=1.05)
held(['F2', 'C3', 'F3', 'A3', 'C4'], FLY, STINK - 0.1, gain=0.04, cutoff=1600, a=1.2)
# Your feet stink.: the music stops dead. Then the pops (sfx). Except one: one gold note. Then the fall
music.add(womp(196, 0.6, 0.75), le('l21') + 0.05, 0.04)
music.add(glock(midi(nm('F6')), 1.4), EXCEPT + 0.05, 0.06)
music.add(bell(midi(nm('C7')), 1.2), EXCEPT + 0.35, 0.02)
# Grandma's chair: we land; the balloon theme comes home, happy
bal(LAND + 0.3, NIGHT - 0.3, gain=0.18, start=0, lead='marimba', drums='light', strings_on=True, tempo=0.95)
# that night: the brothers' theme on a music box
bro(NIGHT, MX3 - 0.1, gain=0.16, start=0, lead='box', strings_on=True, bass=True, tempo=0.98)
music.add(twinkle(2637), SMILE2, 0.03)
# Your feet stink too. Pop.: the last button, everyone laughing
held(['F2', 'C3', 'A3', 'C4'], MX3, LASTPOP, gain=0.04, cutoff=900, a=0.3)
bal(LASTPOP + 0.45, D - 0.3, gain=0.2, start=11, lead='marimba', drums='clap', comp=True)
music.add(stab(['F3', 'C4', 'F4', 'A4', 'C5'], 1.0, 3200), D - 1.1, 0.08)

# ================= sfx =================
# ambience: a sunny town
amb.add(birds(D, seed=4), 0, 0.022, 0.3)
amb.add(lp(noise(D), 600) * 0.02, 0, 1.0)
amb.add(walla(MAYOR + 0.3, 5, 6) * 0.5, 0.1, 0.02)
amb.add(crowd_steps(MAYOR, 10, 2, True), 0.0, 0.03)
sfx.add(whoosh(0.6), 0.2, 0.04)
# Nice shoes!: bloop; mean: pop
sfx.add(bloop(1), W1A, 0.06, 0.1)
sfx.add(bpop(2), POP1, 0.07, 0.15)
# a few each: bloops along the street
for k in range(5): sfx.add(bloop(10 + k), ls('l03') + 0.2 + k * 0.42, 0.025, (-0.5, 0.4, -0.2, 0.5, 0)[k])
# the mayor: iron boots
t = np.pi / 3 * np.ceil(MAYOR / (np.pi / 3)); k = 0
while t < GMA - 0.15:
    sfx.add(iron_step(k, k % 2 == 0), t, 0.07 if k % 2 == 0 else 0.035, (-0.15, 0.15)[k % 2]); k += 1; t += np.pi / 6
# Grandma: a creaky floating rocking chair; a bloop for every cookie
amb.add(creak(1.2) * 0.6, GMA + 0.3, 0.03)
for i, tt in enumerate(COOK): sfx.add(bloop(20 + i, 520), tt, 0.05, 0.2)
crowd([("Thank you!", 'af_sky', 290, 1.15), ("Thanks, Grandma!", 'am_puck', 250, 1.14), ("Yum!", 'af_bella', 280, 1.12)], COOK[0] - 0.25, 0.012, 0.55, mix=amb)
# the flashback: a clock while Mom thinks; then one bloop
amb.add(vinyl(MOM_A - FLASH + 0.6), FLASH, 0.35)
for k in range(int((MOM_A - FLASH) / 0.5) + 1): sfx.add(tick_clock(k), FLASH + 0.15 + k * 0.5, 0.04, 0.1)
sfx.add(bloop(30, 380), MOM_A, 0.05)
# Max: hops out of the door; sparkles
for i in range(3): sfx.add(step_sound(40 + i, True), MAX + 0.25 + i * 0.3, 0.03)
sfx.add(bloop(41, 600), W2A, 0.06, 0.1); sfx.add(bloop(42, 640), W3A, 0.06, -0.1)
crowd([("Aww!", 'af_nicole', 250, 1.1)], W2A - 0.5, 0.008, mix=amb)
for i, tt in enumerate(B3): sfx.add(bloop(50 + i, 480 * 2 ** (i * 3 / 12)), tt, 0.06, (-0.2, 0.2, 0)[i])
# lunch: chewing; the kite: rope creaks; rocks: clack clack clack; the mailbox: a knot
for k in range(3): sfx.add(lp(noise(0.12), 1200) * np.exp(-tvec(0.12) * 25), LUNCH + 0.6 + k * 0.45, 0.02)
amb.add(creak(1.4) * 0.6, KITE + 0.4, 0.025)
amb.add(wind(2.5, 700), KITE + 0.2, 0.025)
for i, tt in enumerate(ROCKS): sfx.add(clack(60 + i), tt, 0.06, 0.1)
sfx.add(cloth(0.5, 3), MAILB + 0.4, 0.04); sfx.add(creak(0.6), MAILB + 1.0, 0.025)
# picture day: school chatter; the shutter and flash
amb.add(walla(CHEESE - PDAY + 0.3, 11, 10) * 0.6, PDAY, 0.025)
sfx.add(shutter(), SMILE + 0.02, 0.06); sfx.add(flash_whine(0.5), SMILE + 0.05, 0.012)
# Awwwww: the whole school, under the narrator's aww
crowd([("Aww!", 'af_sky', 280, 1.14), ("Awww!", 'af_bella', 265, 1.12), ("Aww!", 'am_puck', 245, 1.12), ("Awww!", 'af_nicole', 255, 1.1),
       ("Aww!", 'am_liam', 225, 1.14), ("Awww!", 'af_sky', 300, 1.16)], AWW - 0.05, 0.03, 0.07, mix=amb)
# three hundred: a cascade of bloops, the counter whizzing
cascade(sfx, TBIG, 0.6, 70, 0.022, seed=3)
amb.add(lp(noise(0.9), 900) * np.exp(-tvec(0.9) * 3), TBIG, 0.06)
tt, last = TBIG, -1
while tt < TBIG + 0.55:
    n = int((tt - TBIG) / 0.55 * 30)
    if n != last: sfx.add(tickc(1900 + 30 * n), tt, 0.02, 0.1); last = n
    tt += 0.001
crowd([("Whoa!", 'am_puck', 240, 1.12), ("Ooh!", 'af_sky', 280, 1.14), ("Whoa!", 'af_bella', 265, 1.1)], TBIG + 0.6, 0.012, 0.12, mix=amb)
# up like a rocket
sfx.add(ov(whoosh(1.3), riser(1.3, 200, 900) * 0.3), ROCKET - 0.1, 0.07)
crowd([("Max!", 'af_nicole', 250, 1.1), ("Whoa!", 'am_liam', 225, 1.14)], ROCKET + 0.7, 0.012, 0.3, mix=amb)
# everybody tries to be mean, and can't
amb.add(walla(MY1 - MEAN, 21, 8) * 0.5, MEAN, 0.02)
crowd([("Boo!", 'am_michael', 150, 1.0), ("Your hat is silly!", 'af_nicole', 245, 1.1), ("You're... um...", 'am_liam', 215, 1.12)], MEAN + 0.4, 0.012, 1.1, mix=amb)
crowd([("Aww.", 'af_sky', 270, 1.12), ("I can't.", 'am_puck', 235, 1.12)], NOBODY + 0.3, 0.012, 0.4, mix=amb)
amb.add(wind(MY1 - MEAN + 3, 650), MEAN, 0.03)
# the mayor's megaphone: a squeal at the start (the voice itself is filtered below)
sfx.add(sine(2900, 0.25, a=0.02, r=0.15) * 0.5, MY1 - 0.05, 0.01)
sfx.add(bloop(70), L16A, 0.06)
# the climb: leaves, roof shingles, ladder rungs, a grab
sfx.add(rustle(1.2, 4), CLIMB + 0.4, 0.05, 0.1)
for i in range(5): sfx.add(step_sound(80 + i), ROOF + 0.1 + i * 0.28, 0.035, (-0.2, 0.2)[i % 2])
for i in range(6): sfx.add(rung(90 + i), TOWER + 0.15 + i * 0.27, 0.04, (-0.1, 0.1)[i % 2])
sfx.add(whoosh(0.4), GRAB - 0.25, 0.05); sfx.add(cloth(0.3, 9), GRAB + 0.05, 0.05)
amb.add(wind(L23 - GRAB, 800), GRAB - 0.5, 0.045)
# the gold balloon, and lift-off
sfx.add(bloop(99, 360), GOLD, 0.06)
sfx.add(whoosh(1.0), FLY - 0.1, 0.05)
# Your feet stink: one second of wind. Then pop pop pop, every single one
for k, p0 in enumerate(POPS):
    sfx.add(bpop(200 + k, 1.4), p0 + 0.01, 0.08, 0)
    cascade(sfx, p0 + 0.03, 0.35 if k < 3 else 1.0, 14 if k < 3 else 40, 0.045 if k < 3 else 0.035, seed=300 + k, fn=bpop, pan=0.7)
# Except one: then down we go
sfx.add(slide_whistle(1600, 260, 1.1), FALL - 0.1, 0.04)
sfx.add(whoosh(1.0), FALL, 0.06)
sfx.add(voice("Aaaaah!", 'af_nova', 340, 1.2, speed=0.9), FALL + 0.05, 0.035, -0.15)
sfx.add(voice("Aaaaaah!", 'am_puck', 250, 1.12, speed=0.9), FALL + 0.12, 0.035, 0.15)
# into Grandma's chair: fwump; the chair creaks; Grandma laughs
sfx.add(fwump(), LAND + 0.02, 0.08)
sfx.add(creak(0.9), LAND + 0.15, 0.04)
sfx.add(voice("Ho ho! Got you!", 'af_sarah', 210, 1.05), LAND + 0.4, 0.02, 0.1)
amb.add(creak(2.0) * 0.5, SOFT + 0.4, 0.025)
# that night: crickets through the window, a soft bloop on the ceiling, the knot
amb.add(crickets(D - NIGHT + 0.3, 5), NIGHT, 0.02, -0.3)
sfx.add(bloop(120, 520), SMILE2, 0.045)
sfx.add(cloth(0.6, 12), TIE0 + 0.2, 0.035); sfx.add(creak(0.5), TIE1 - 0.1, 0.02)
# Pop. Then both of us laughing
sfx.add(bpop(400, 1.2), LASTPOP, 0.08)
sfx.add(voice("Hee hee hee hee!", 'af_nova', 330, 1.2, speed=1.0), LASTPOP + 0.35, 0.05, -0.15)
sfx.add(voice("Ha ha ha ha!", 'am_puck', 235, 1.12, speed=1.0), LASTPOP + 0.45, 0.045, 0.15)

# ================= assemble =================
v24, vsr = sf.read(f'{B}/narration.wav')
if v24.ndim > 1: v24 = v24.mean(1)
v48 = sps.resample_poly(v24, SR // vsr, 1) if vsr != SR else v24
n = secs(D) + SR // 2
vo = np.zeros(n); vo[:min(n, len(v48))] = v48[:n]
# the mayor's line, through a megaphone
a, b = secs(ls('my1') - 0.03), secs(le('my1') + 0.2)
seg = vo[a:b].copy(); r0 = np.sqrt(np.mean(seg ** 2)) + 1e-9
m = np.tanh(bp(seg, 500, 3600) * 6) ; m = bp(m, 450, 4200)
m *= r0 / (np.sqrt(np.mean(m ** 2)) + 1e-9) * 1.05
x = fade(np.ones(b - a), 0.01, 0.05)
vo[a:b] = m * x + seg * (1 - x)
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
