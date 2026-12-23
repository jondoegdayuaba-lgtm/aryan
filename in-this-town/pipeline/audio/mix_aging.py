"""Score + sound design for "In This Town: Screen Time" (Part 25, comedy, then heartfelt).

Usage: venv/bin/python audio/mix_aging.py render/ep/aging/build
Writes <build>/mix.wav (48 kHz stereo).
Two original themes: a bouncy A-minor "scroll" tune (glockenspiel and plucks, ticking like a clock; it slows into a
creaky old-timey reed waltz as Max gets old) and a warm, open D-major "look up" tune (piano and whistle, then strings,
then the whole band at sunset). Every phone check: a ding, a sagging BWOOP and a dusty puff. Every look up: a BWIP,
a sparkle and a chime.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/aging/build'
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

CHEER = [("Yay!", 'af_sky', 270, 1.12), ("Woo!", 'am_puck', 245, 1.12), ("Yeah!", 'af_bella', 265, 1.1),
         ("Yeah!", 'am_liam', 230, 1.16), ("Woo hoo!", 'af_nicole', 255, 1.1), ("Whoa!", 'am_michael', 150, 1.0)]
AWW = [("Aww!", 'af_sky', 270, 1.12), ("Aww.", 'af_bella', 250, 1.1), ("Aww!", 'am_liam', 200, 1.1), ("Aww.", 'af_nicole', 240, 1.1)]
OOH = [("Ooh!", 'af_sky', 270, 1.12), ("Ooh!", 'am_puck', 230, 1.12), ("Whoa!", 'af_bella', 255, 1.1), ("Ooh.", 'am_michael', 150, 1.0)]
LAUGH = [("Ha ha ha!", 'af_sky', 275, 1.12), ("Hee hee!", 'af_bella', 265, 1.1), ("Ha ha!", 'am_puck', 240, 1.12), ("Ha ha ha!", 'am_liam', 220, 1.14)]

def pad_to(x, d, at=0.0):
    out = np.zeros(secs(max(d, at + len(x) / SR)))
    s = secs(at); out[s:s + len(x)] += x
    return out

LINES = ["Nice day, isn't it?", "Did you see that?", "I'll grab some bread.", "Is that the bus?",
         "Wait, really?", "Morning!", "Look at this!", "See you later.", "Ha, that's funny.", "Where's the bus?",
         "Oh, hi there!", "I love this street."]
PARTY = ["Happy birthday!", "This cake is huge!", "Did you see her face?", "Ha ha, my pants!", "Great party!",
         "Who wants cake?", "That was amazing!", "She knew!", "Ha, that's funny.", "Look at the lights!"]

def walla(d, seed=0, n=10, lines=None):
    """a street's chatter: many people talking at once, under a low murmur"""
    r = np.random.default_rng(seed)
    lines = LINES if lines is None else lines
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

def clap_burst(d=1.5, seed=0, rate=28):
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    t = 0.0
    while t < d - 0.05:
        c = bp(r.normal(0, 1, secs(0.03)), 900, 5000) * np.exp(-tvec(0.03) * 120)
        s = secs(t); x[s:s + len(c)] += c[:n - s] * r.uniform(0.3, 1.0)
        t += r.exponential(1 / rate)
    return fade(x / (np.abs(x).max() + 1e-9), 0.08, 0.4)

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


def squeak(f=1150, d=0.2):
    t = tvec(d)
    f_t = f * (1 + 0.35 * np.sin(np.pi * t / d))
    x = np.sin(2 * np.pi * np.cumsum(f_t) / SR) + 0.3 * np.sin(6 * np.pi * np.cumsum(f_t) / SR) + 0.15 * bp(noise(d), 2000, 5000)
    return fade(x / np.abs(x).max(), 0.01, 0.04)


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



CH.update({'C7': ['C2', 'G2', 'E3', 'A#3', 'C4'], 'A': ['A1', 'E2', 'C#3', 'E3', 'A3'], 'A7': ['A1', 'E2', 'C#3', 'G3', 'A3']})

# ---- engines, horns, the party ----
def siren(d, lo=650, hi=1180, period=1.05, dop=None):
    """a wail, rising and falling; dop: a pitch curve (1 = still) for a truck going by"""
    t = tvec(d); u = (t % period) / period
    f = lo + (hi - lo) * np.sin(np.pi * u) ** 1.3
    if dop is not None: f = f * dop
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.18 * np.sin(3 * ph)
    return fade(x / 1.63, 0.05, 0.1)

def engine(d, f=48):
    t = tvec(d)
    ph = np.cumsum(f * (1 + 0.02 * np.sin(2 * np.pi * 3 * t))) / SR
    x = (2 * (ph % 1) - 1) * 0.6 + lp(noise(d), 260) * 0.8
    return fade(lp(x, 500) / 1.2, 0.1, 0.2)

def air_horn(d=0.7):
    """BWAAAMP"""
    x = ov(saw(233, d) * 0.5, saw(294, d) * 0.4, saw(349, d) * 0.3)
    return fade(lp(x, 1800) * env_adsr(secs(d), 0.02, 0.05, 0.9, 0.1), 0.005, 0.06)

# ---- party ----
def popper(seed=0):
    """a party popper: a crack and a flutter of paper"""
    r = np.random.default_rng(seed)
    crack = ov(hp(noise(0.05), 1200) * np.exp(-tvec(0.05) * 90), soft_kick(0.09, 420, 180) * 0.5)
    flutter = rustle(0.7, int(r.integers(0, 999))) * 1.4
    return ov(crack, pad_to(flutter, 0.75, 0.04))

def party_horn(seed=0):
    """a party blower: a buzzy reed that bends up and wobbles"""
    r = np.random.default_rng(seed); d = r.uniform(0.45, 0.7); t = tvec(d)
    f = 440 * r.uniform(0.9, 1.15) * (0.82 + 0.18 * np.clip(t / 0.08, 0, 1)) * (1 + 0.01 * np.sin(2 * np.pi * 7 * t))
    ph = np.cumsum(f) / SR
    x = np.sign(np.sin(2 * np.pi * ph)) * 0.6 + (2 * (ph % 1) - 1) * 0.4
    return fade(bp(x, 500, 3500) * env_adsr(secs(d), 0.02, 0.05, 0.85, 0.08), 0.005, 0.05)

def crash(d=1.6):
    t = tvec(d)
    return fade(hp(noise(d), 4500) * np.exp(-t * 2.6) + bp(noise(d), 2500, 7000) * np.exp(-t * 6) * 0.5, 0.001, 0.2)

def door_open():
    return ov(creak(0.7, 2) * 0.6, pad_to(knock(False, 3) * 0.3, 0.8, 0.0))

def scribble(d, seed=0):
    """crayon on paper"""
    r = np.random.default_rng(seed); t = tvec(d)
    x = bp(noise(d), 1500, 5000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 4.5 * t + r.uniform(0, 3))) ** 2)
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.1)

def heartbeat():
    return ov(soft_kick(0.18, 70, 40), pad_to(soft_kick(0.16, 64, 38) * 0.6, 0.4, 0.2))

def duck_squeak():
    return squeak(1000, 0.16)

def balloon_rub(seed=0):
    r = np.random.default_rng(seed)
    return squeak(r.uniform(480, 640), r.uniform(0.12, 0.2)) * 0.6

def tally(n):
    """the lie counter ticking up: a little coin-like blip, higher each time"""
    f = midi(nm(['C6', 'D6', 'E6', 'F6', 'G6', 'A6'][min(n, 5)]))
    return ov(marimba(f, 0.35) * 0.8, bell(f * 2, 0.4, partials=((1, 1.0, 6), (2.7, 0.3, 9))) * 0.2)

def sparkle():
    return ov(shimmer(1.3, 2093) * 0.6, bell(midi(nm('C7')), 1.4) * 0.5, bell(midi(nm('G7')), 1.2) * 0.3)


CH.update({'Cm': ['C2', 'G2', 'D#3', 'G3', 'C4'], 'Eb': ['D#2', 'A#2', 'G3', 'A#3', 'D#4']})

# ---- shrinking and growing ----
def bwoop(f0=880, f1=250, d=0.3):
    """the shrink: a quick rubbery pitch drop"""
    t = tvec(d); f = f0 * (f1 / f0) ** ((t / d) ** 0.6)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    return fade(x * np.exp(-t * 3.2) / 1.4, 0.004, 0.06)

def bwip(f0=280, f1=1150, d=0.26):
    """the grow: the same, going up"""
    t = tvec(d); f = f0 * (f1 / f0) ** ((t / d) ** 1.4)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.3 * np.sin(2 * ph)
    return fade(x * (0.6 + 0.4 * t / d) / 1.3, 0.004, 0.05)

def squish(seed=0):
    """a soft, rubbery squash"""
    d = 0.24; t = tvec(d)
    f = 150 * (1 + 0.9 * np.exp(-t * 30))
    x = lp(noise(d), 900) * np.exp(-t * 20) * 0.8 + np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 16) * 0.6
    return fade(x / (np.abs(x).max() + 1e-9), 0.002, 0.05)

def poof(seed=0):
    """a dusty little poof"""
    d = 0.5; t = tvec(d)
    x = bp(noise(d), 280, 2200) * (1 - np.exp(-t * 70)) * np.exp(-t * 8)
    return fade(x / (np.abs(x).max() + 1e-9), 0.003, 0.12)

def minus_blip():
    return ov(marimba(midi(nm('E5')), 0.3), pad_to(marimba(midi(nm('B4')), 0.4), 0.5, 0.09))

UPS = ['C6', 'D6', 'E6', 'F6', 'G6', 'A6', 'B6', 'C7', 'D7', 'E7']
def plus_blip(n=0):
    f = midi(nm(UPS[min(n, len(UPS) - 1)]))
    return ov(marimba(f * 0.75, 0.3) * 0.7, pad_to(ov(marimba(f, 0.45), bell(f * 2, 0.5, partials=((1, 1.0, 6), (2.7, 0.3, 9))) * 0.25), 0.6, 0.08))

def shrink_fx(t, g=1.0, pan=0.0, seed=0):
    sfx.add(bwoop(), t, 0.05 * g, pan)
    sfx.add(squish(seed), t + 0.01, 0.045 * g, pan)
    sfx.add(poof(seed), t + 0.04, 0.035 * g, pan)
    sfx.add(minus_blip(), t + 0.1, 0.03 * g, pan)

NUP = [0]
def grow_fx(t, g=1.0, pan=0.0):
    sfx.add(bwip(), t - 0.06, 0.04 * g, pan)
    sfx.add(sparkle(), t, 0.035 * g, pan)
    sfx.add(plus_blip(NUP[0]), t + 0.08, 0.035 * g, pan)
    NUP[0] += 1

def count_run(t0, d, n, up=False, g=0.018, lo='C5', hi='C7'):
    """time passing: a run of little blips, the counter spinning down (or up)"""
    a, b = nm(lo), nm(hi)
    for k in range(n):
        u = k / max(1, n - 1)
        m = (a + (b - a) * u) if up else (b - (b - a) * u)
        sfx.add(marimba(midi(int(round(m))), 0.2), t0 + d * (u ** (0.8 if up else 1.2)), g * (0.6 + 0.4 * (u if up else 1 - u)), 0.15 if k % 2 else -0.15)

# ---- the town ----
def honk(f=400, d=0.32, seed=0):
    """a little car horn: two detuned buzzy tones"""
    t = tvec(d)
    x = sum(np.sign(np.sin(2 * np.pi * ff * t)) * 0.5 + np.sin(2 * np.pi * ff * t) for ff in (f, f * 1.26))
    x = bp(x, 300, 2600) * (1 - np.exp(-t * 90))
    return fade(x / (np.abs(x).max() + 1e-9), 0.01, 0.04)

def cicadas(d, seed=0):
    """summer heat: a high, pulsing buzz"""
    r = np.random.default_rng(seed); t = tvec(d)
    x = bp(noise(d), 4200, 7000) * (0.55 + 0.45 * np.sin(2 * np.pi * 38 * t) ** 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t + r.uniform(0, 6)))
    return fade(x / (np.abs(x).max() + 1e-9), 0.3, 0.3)

def flap(seed=0):
    return whoosh(0.16) * 0.7

def tiny_steps(d, rate=16, seed=0):
    """a crowd of very small feet"""
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n); t = 0.0
    while t < d - 0.05:
        c = hp(step_sound(int(r.integers(0, 999)), True), 900) * r.uniform(0.3, 1.0)
        s = secs(t); x[s:s + len(c)] += c[:n - s]
        t += r.exponential(1 / rate)
    return fade(x / (np.abs(x).max() + 1e-9), 0.2, 0.3)

def big_step(seed=0, k=1.0):
    """a giant's footstep from down on the floor"""
    t = tvec(0.7)
    return ov(soft_kick(0.6, 70 * k, 32 * k), lp(noise(0.7), 300) * np.exp(-t * 10) * 0.5, step_sound(seed) * 0.3)

def crunch(seed=0):
    """soggy cereal: a wet little squelch"""
    r = np.random.default_rng(seed); d = 0.18; t = tvec(d)
    x = bp(noise(d), 500, 2500) * np.exp(-t * 18) * (0.6 + 0.4 * np.sin(2 * np.pi * r.uniform(30, 50) * t))
    return fade(x / (np.abs(x).max() + 1e-9), 0.002, 0.04)

def clink(f=2600):
    return bell(f, 0.5, partials=((1, 1.0, 6), (2.4, 0.4, 9), (4.1, 0.2, 14)))

def itch(d, seed=0):
    """fingernails on a scratchy shirt"""
    t = tvec(d)
    x = bp(noise(d), 2000, 7000) * np.abs(np.sin(2 * np.pi * 11 * t)) ** 3
    return fade(x / (np.abs(x).max() + 1e-9), 0.03, 0.08)

def purr(d):
    t = tvec(d)
    x = lp(noise(d), 260) * (0.5 + 0.5 * np.sin(2 * np.pi * 26 * t)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.6 * t))
    return fade(x / (np.abs(x).max() + 1e-9), 0.2, 0.3)

def pant(d, rate=4.2):
    t = tvec(d)
    x = bp(noise(d), 700, 3000) * np.maximum(0, np.sin(2 * np.pi * rate * t)) ** 2
    return fade(x / (np.abs(x).max() + 1e-9), 0.1, 0.2)

def paws(d, rate=6.0, seed=0):
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n); t = 0.0; k = 0
    while t < d - 0.05:
        c = ov(soft_kick(0.06, 260, 140) * 0.5, hp(noise(0.02), 2000) * np.exp(-tvec(0.02) * 150) * 0.3) * r.uniform(0.6, 1.0)
        s = secs(t); x[s:s + len(c)] += c[:n - s]
        t += (1 / rate) * (0.55 if k % 2 else 1.45); k += 1
    return x

def bark(seed=0):
    """a friendly 'boof'"""
    d = 0.2; t = tvec(d)
    f = 330 * (1 + 0.5 * np.exp(-t * 30)) * (1 - 0.25 * t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = (2 * ((ph / (2 * np.pi)) % 1) - 1) + 0.3 * noise(d)
    x = bp(x, 350, 2400) * (1 - np.exp(-t * 250)) * np.exp(-t * 12)
    return fade(x / (np.abs(x).max() + 1e-9), 0.002, 0.05)

def lick():
    d = 0.35; t = tvec(d)
    x = bp(noise(d), 900, 4000) * np.abs(np.sin(2 * np.pi * 9 * t)) * np.exp(-t * 4) + 0.3 * np.sin(2 * np.pi * np.cumsum(500 + 700 * t / d) / SR) * np.exp(-t * 8)
    return fade(x / (np.abs(x).max() + 1e-9), 0.01, 0.06)

def thump():
    return soft_kick(0.2, 90, 50)

def hum_tune(notes, beat=0.42, f0=1.0):
    """Grandpa humming to himself: a soft, nasal 'mm' tune"""
    out = []
    for n, b in notes:
        d = b * beat; t = tvec(d); f = midi(nm(n)) * f0 * (1 + 0.006 * np.sin(2 * np.pi * 5 * t))
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph) + 0.1 * np.sin(4 * ph)
        out.append(lp(x, 900) * env_adsr(len(x), 0.05, 0.1, 0.8, 0.12))
    return fade(np.concatenate(out), 0.05, 0.1)

def plastic(seed=0):
    """a toy brick under a shoe: crunch, click, squeak"""
    return ov(knock(True, seed) * 0.6, hp(noise(0.05), 2500) * np.exp(-tvec(0.05) * 90) * 0.7, squeak(1400, 0.12) * 0.35)

def hiss(d=0.8):
    """the bus's air brakes"""
    t = tvec(d)
    x = hp(noise(d), 2200) * (1 - np.exp(-t * 80)) * np.exp(-t * 3.2)
    return fade(x / (np.abs(x).max() + 1e-9), 0.003, 0.2)

def bus_horn(d=0.55):
    return honk(290, d) * 0.7 + pad_to(honk(345, d - 0.05) * 0.5, d, 0.0)

def door_fold():
    return ov(whoosh(0.35) * 0.6, pad_to(ov(soft_kick(0.1, 200, 100), knock(True, 3) * 0.4), 0.5, 0.28))

def shine():
    return ov(shimmer(1.0, 2637) * 0.6, bell(midi(nm('E7')), 0.9) * 0.4)

def glint():
    return ov(bell(midi(nm('B6')), 0.5, partials=((1, 1.0, 5), (2.0, 0.3, 8))), shimmer(0.6, 3136) * 0.3)

def rain_bed(d, seed=0):
    r = np.random.default_rng(seed); n = secs(d)
    x = lp(hp(noise(d), 900), 7000) * 0.5 + bp(noise(d), 300, 1200) * 0.2
    for _ in range(int(d * 14)):
        c = drip(r.uniform(900, 1800), int(r.integers(0, 999))); s = int(r.integers(0, max(1, n - len(c))))
        x[s:s + len(c)] += c[:n - s] * r.uniform(0.1, 0.35)
    return fade(x / (np.abs(x).max() + 1e-9), 0.3, 0.4)

def thunder(d=2.5, seed=0):
    t = tvec(d)
    x = lp(noise(d), 160) * (1 - np.exp(-t * 4)) * np.exp(-t * 1.6) + lp(noise(d), 600) * np.exp(-t * 6) * 0.3
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.4)

def pat():
    return ov(soft_kick(0.08, 200, 120) * 0.6, lp(noise(0.05), 1500) * np.exp(-tvec(0.05) * 60) * 0.3)

def lift():
    return whoosh(0.5) * 0.8

def screech():
    """everything freezes: a short, squeaky skid"""
    d = 0.3; t = tvec(d)
    f = 1700 * (1 - 0.3 * t / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 40 * t)) + 0.3 * bp(noise(d), 1500, 4000)
    return fade(x / (np.abs(x).max() + 1e-9) * np.exp(-t * 4), 0.003, 0.05)


# ================= Part 25: extra instruments and sounds =================
CH.update({'E': ['E2', 'B2', 'G#3', 'B3', 'E4'], 'E7': ['E2', 'B2', 'G#3', 'D4', 'E4'], 'Bm': ['B1', 'F#2', 'D3', 'F#3', 'B3'],
           'F#m': ['F#2', 'C#3', 'A3', 'C#4', 'F#4']})

def reed(f, d):
    """an old-timey reed (a squeezebox / clarinet): a hollow square, wobbly"""
    t = tvec(d)
    ph = np.cumsum(f * (1 + 0.007 * np.sin(2 * np.pi * 5.2 * t))) / SR
    x = np.sign(np.sin(2 * np.pi * ph)) * 0.55 + np.sin(2 * np.pi * ph) * 0.45 + 0.2 * np.sin(6 * np.pi * ph)
    return lp(x, 1900) * env_adsr(len(t), 0.04, 0.1, 0.8, 0.1)

def crackle(d, seed=0, rate=22):
    """an old record: hiss and pops"""
    r = np.random.default_rng(seed); n = secs(d)
    x = lp(hp(noise(d), 2000), 7000) * 0.12
    for _ in range(int(d * rate)):
        s = int(r.integers(0, max(1, n - 200))); k = r.uniform(0.2, 1.0)
        x[s:s + 60] += hp(r.normal(0, 1, 60), 1500)[:len(x[s:s + 60])] * k * np.exp(-np.arange(len(x[s:s + 60])) / 12)
    return fade(x / (np.abs(x).max() + 1e-9), 0.2, 0.3)

def play2(mel, chs, beat, per, t0, t1, gain=0.2, start=0, tempo=1.0, lead='glock', drums=None, bass=True, comp=True,
          strings_on=False, octave=1.0, waltz=False):
    """like play(), with a glockenspiel lead, the old reed, a whistle, and an oom-pah waltz accompaniment"""
    bt = beat / tempo
    t, k = t0, start
    while t < t1 - 0.05:
        n, b = mel[k % len(mel)]
        f = midi(nm(n)) * octave; pan = 0.14 if k % 2 else -0.14
        d = b * bt
        if lead == 'glock':
            music.add(glock(f, 1.0), t, gain * 0.42, pan)
            music.add(pluck(f / 2, 0.3, 0.5), t + 0.003, gain * 0.22, -pan)
        elif lead == 'reed':
            music.add(reed(f, min(d * 0.92, 1.2)), t, gain * 0.2, pan)
        elif lead == 'box':
            music.add(ov(music_box(f, 2.0) * 0.8, pluck(f, 1.0, 0.3) * 0.3), t, gain * 0.5, pan)
        elif lead == 'pizz':
            music.add(pluck(f, 0.25, 0.45), t, gain * 0.5, pan)
        elif lead == 'piano':
            music.add(ov(pluck(f, 1.8, 0.4), music_box(f, 1.4) * 0.25, pluck(f / 2, 1.4, 0.25) * 0.15), t, gain * 0.6, pan)
        elif lead == 'whistle':
            dd = d * 0.95; tt = tvec(dd)
            x = np.sin(2 * np.pi * f * tt + 0.004 * f * np.sin(2 * np.pi * 5.5 * tt) / 5.5) + 0.05 * bp(noise(dd), f, f * 2)
            music.add(fade(x, 0.03, 0.06), t, gain * 0.16, pan)
            music.add(pluck(f, 1.2, 0.4), t, gain * 0.12, -pan)
        elif lead == 'brass':
            music.add(brass(f, min(d * 0.85, 0.7), 2800), t, gain * 0.28, pan)
            music.add(glock(f, 0.8), t, gain * 0.16, -pan)
        k += 1; t += d
    beat0 = sum(b for _, b in mel[:start % len(mel)])
    nb = int((t1 - t0) / bt + 0.5)
    for i in range(nb):
        tt = t0 + i * bt
        if tt > t1 - 0.05: break
        ci = int((beat0 + i) // per) % len(chs)
        ch = CH[chs[ci]]
        new_chord = (beat0 + i) % per == 0 or i == 0
        if waltz:
            if i % 3 == 0: music.add(brass(midi(nm(ch[0])), 0.3, 900), tt, gain * 0.3)
            else:
                for j, x in enumerate(ch[2:4]): music.add(reed(midi(nm(x)), 0.18), tt + j * 0.006, gain * 0.07, 0.25)
            continue
        if bass:
            music.add(pluck(midi(nm(ch[0 if i % 2 == 0 else 1])), 0.35, 0.3), tt, gain * 0.45)
        if comp and i % 2 == 1:
            for j, x in enumerate(ch[2:]):
                music.add(pluck(midi(nm(x)), 0.16, 0.55), tt + j * 0.008, gain * 0.1, 0.3)
        if strings_on and new_chord:
            dd = min(per * bt + 0.4, t1 - tt + 0.5)
            music.add(strings([midi(nm(x)) for x in ch[2:]], dd, a=0.6, r=0.7), tt, gain * 0.26)
        if drums == 'tick':            # a clock: tick, tock
            music.add(tick_clock(i), tt, gain * 0.05, 0.35 if i % 2 else -0.35)
            if i % 4 == 0: music.add(soft_kick(0.25, 95, 46), tt, gain * 0.3)
        elif drums == 'light':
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

def ding(f=1760):
    """a phone notification: a quick two-note ping"""
    return ov(bell(f, 0.45, partials=((1, 1.0, 4), (2.0, 0.3, 7))), pad_to(bell(f * 1.335, 0.5, partials=((1, 1.0, 4), (2.0, 0.25, 7))) * 0.8, 0.55, 0.07))

def buzz(d=0.5, muffled=False):
    """a phone on vibrate"""
    t = tvec(d)
    x = np.sign(np.sin(2 * np.pi * 150 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)) + 0.4 * bp(noise(d), 300, 2000)
    x = lp(x, 500 if muffled else 1800)
    return fade(x / (np.abs(x).max() + 1e-9), 0.01, 0.03)

def sag(f0=640, f1=300, d=0.32):
    """getting older: a rubbery 'bwomp' that sags down"""
    t = tvec(d); f = f0 * (f1 / f0) ** ((t / d) ** 0.7) * (1 + 0.03 * np.sin(2 * np.pi * 9 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)
    return fade(x * np.exp(-t * 2.6) / 1.5, 0.004, 0.06)

NOLD = [0]
def older_fx(t, g=1.0, pan=0.0, seed=0, dingit=True):
    """a phone check: ding, then the sag and a dusty puff"""
    if dingit: sfx.add(ding(1760 * (1.0 + 0.06 * (seed % 3))), t - 0.16, 0.022 * g, pan)
    sfx.add(sag(660 - 10 * (NOLD[0] % 6), 300), t, 0.04 * g, pan)
    sfx.add(poof(seed), t + 0.03, 0.03 * g, pan)
    sfx.add(tick_clock(seed), t + 0.02, 0.02 * g, pan)
    NOLD[0] += 1

NUP2 = [0]
def younger_fx(t, g=1.0, pan=0.0):
    sfx.add(bwip(), t - 0.06, 0.035 * g, pan)
    sfx.add(sparkle(), t, 0.032 * g, pan)
    sfx.add(plus_blip(NUP2[0]), t + 0.08, 0.032 * g, pan)
    NUP2[0] += 1

def spin_run(t0, d, g=1.0, young=False, gap=0.3):
    """the age counter spinning: a fast stream of ticks and little dings (or sparkles going back)"""
    n = int(d / gap)
    for k in range(n):
        t = t0 + k * gap
        if young:
            sfx.add(plus_blip(min(k, 9)), t, 0.014 * g, 0.2 if k % 2 else -0.2)
            if k % 2 == 0: sfx.add(shine(), t, 0.008 * g)
        else:
            sfx.add(ding(1760 * (1 + 0.05 * (k % 4))), t, 0.012 * g, 0.3 if k % 2 else -0.3)
            sfx.add(sag(600, 330, 0.2), t + 0.05, 0.014 * g, 0.0)
    for k in range(int(d / 0.09)):
        sfx.add(tick_clock(k), t0 + k * 0.09, 0.012 * g, 0.4 if k % 2 else -0.4)

def snore(d=1.6, seed=0):
    """in, and a long rattly 'zzz' out with a little whistle"""
    t = tvec(d); u = t / d
    inh = lp(noise(d), 700) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 28 * t))) * np.sin(np.pi * np.clip(u / 0.45, 0, 1))
    ex = bp(noise(d), 300, 1500) * np.sin(np.pi * np.clip((u - 0.5) / 0.5, 0, 1)) * 0.5
    wh = np.sin(2 * np.pi * np.cumsum(1300 - 400 * u) / SR) * np.sin(np.pi * np.clip((u - 0.55) / 0.45, 0, 1)) * 0.15
    return fade((inh + ex + wh) / (np.abs(inh + ex + wh).max() + 1e-9), 0.05, 0.1)

def ref_whistle(d=0.5):
    """a coach's pea whistle"""
    t = tvec(d)
    x = np.sin(2 * np.pi * np.cumsum(2900 * (1 + 0.04 * np.sin(2 * np.pi * 38 * t))) / SR) + 0.2 * bp(noise(d), 2500, 5000)
    return fade(x * env_adsr(len(t), 0.01, 0.05, 0.9, 0.05) / 1.2, 0.005, 0.05)

def bounce(seed=0):
    return ov(soft_kick(0.18, 170, 90) * 0.7, hp(noise(0.03), 1500) * np.exp(-tvec(0.03) * 120) * 0.25)

def bonk2():
    """a ball off a head: thwonk, then a boing"""
    return ov(soft_kick(0.2, 240, 110) * 0.8, pad_to(boing(260, 0.45) * 0.6, 0.5, 0.03))

def dong(f=196.0, d=3.0):
    """the school's tower clock"""
    return bell(f, d, partials=((0.5, 0.5, 0.8), (1, 1.0, 1.0), (2.0, 0.55, 1.6), (2.76, 0.35, 2.2), (5.4, 0.15, 3.0)))

def pour(d=1.0, seed=0):
    """a watering can: a light splashing trickle"""
    r = np.random.default_rng(seed); n = secs(d)
    x = bp(noise(d), 1200, 6000) * 0.4
    for _ in range(int(d * 40)):
        c = drip(r.uniform(1200, 2600), int(r.integers(0, 999))); s = int(r.integers(0, max(1, n - len(c))))
        x[s:s + len(c)] += c[:n - s] * r.uniform(0.1, 0.4)
    return fade(x / (np.abs(x).max() + 1e-9), 0.1, 0.2)

def bike_bell():
    return ov(bell(2550, 0.6, partials=((1, 1.0, 5), (2.3, 0.5, 8), (3.9, 0.3, 11))), pad_to(bell(2550, 0.6, partials=((1, 1.0, 5), (2.3, 0.5, 8))) * 0.8, 0.8, 0.16))

def whirr(d=1.5):
    """bike tyres and a freewheel"""
    t = tvec(d)
    x = lp(noise(d), 900) * 0.6 + hp(noise(d), 3000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 26 * t))) * 0.2
    return fade(x / (np.abs(x).max() + 1e-9), 0.2, 0.3)

def flutter(d=1.0, seed=0):
    """a kite in the wind"""
    t = tvec(d)
    x = bp(noise(d), 300, 2500) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 9 * t + np.sin(2 * np.pi * 0.7 * t) * 3)))
    return fade(x / (np.abs(x).max() + 1e-9), 0.15, 0.25)

def suction():
    """a freezer door unsealing: a soft thwuck"""
    return ov(soft_kick(0.18, 180, 70) * 0.6, lp(noise(0.2), 1200) * np.exp(-tvec(0.2) * 25) * 0.5, pop() * 0.3)

def cold(d=1.2):
    """the freezer's cold breath"""
    t = tvec(d)
    x = hp(noise(d), 1800) * 0.4 + lp(noise(d), 400) * 0.6
    return fade(x * np.exp(-t * 1.2) / (np.abs(x).max() + 1e-9), 0.05, 0.3)

def clatter(seed=0):
    """a wooden cane landing on the path"""
    return ov(knock(True, seed) * 0.6, pad_to(knock(True, seed + 1) * 0.4, 0.3, 0.11), pad_to(knock(False, seed + 2) * 0.25, 0.4, 0.2))

def cane_tap(seed=0):
    return ov(knock(True, seed) * 0.5, hp(noise(0.02), 2500) * np.exp(-tvec(0.02) * 200) * 0.2)

def scrape(d=0.5):
    """a glass jar sliding across a table"""
    t = tvec(d)
    x = bp(noise(d), 700, 3500) * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t))
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.1)

def snatch():
    return ov(whoosh(0.22), pad_to(hp(noise(0.04), 2000) * np.exp(-tvec(0.04) * 80) * 0.5, 0.25, 0.16))

def emails(t0, d, n=12, g=0.016, seed=0):
    """an inbox avalanche: dings piling up, faster and faster"""
    r = np.random.default_rng(seed)
    for k in range(n):
        u = (k / max(1, n - 1)) ** 0.7
        sfx.add(ding(r.uniform(1500, 2300)), t0 + d * u, g * r.uniform(0.6, 1.0), r.uniform(-0.6, 0.6))

KIDS = ["Hey, give it back!", "Ha ha, no way!", "Pass the ball!", "Did you see that?", "I'm so hungry!", "Look at this!",
        "That's so cool!", "Over here!", "Wait for me!", "Lunch time!"]
OLDLAUGH = [("Heh heh heh!", 'am_onyx', 98, 0.93)]

# ---- the picture's timeline (matches ep/aging/shots.js) ----
S2 = w('l01', 5) - 0.04; TH = w('l01', 8) + 0.12; TN = w('l01', 13) - 0.05
S3 = ls('c1') - 0.17; TC1 = [w('c1', 1), w('c1', 2) + 0.05, w('c1', 3), le('c1') - 0.08]
S4 = ls('c2') - 0.16; TC2 = [w('c2', k) + 0.05 for k in (1, 2, 3)]
S5 = ls('c3') - 0.18; TBALD = w('c3', 5) + 0.32
S6 = ls('l02') - 0.12; TFO = w('l02', 0) + 0.05; TFP = w('l02', 6); TFC = w('l02', 9) + 0.5
S7 = ls('l03') - 0.14; S8 = ls('l04') - 0.05; T47 = w('l04', 3); S9 = T47 - 0.04; S10 = w('l04', 9) - 0.06
T62 = ls('l05') - 0.2
S11 = ls('l05') - 0.05; S12 = ls('m1') - 0.1; TJAR = w('m1', 2)
S13 = ls('l06') - 0.1; S14 = ls('k1') - 0.12; S15 = ls('m2') - 0.1
S16 = ls('l07') - 0.1; TL = [w('l07', k) + 0.06 for k in (5, 7, 9)]
S19 = ls('l08') - 0.05; TCLK = w('l08', 2); T89 = w('l08', 5)
S20 = w('l08', 3) - 0.1; S21 = w('l08', 6) - 0.08; TZZ = w('l08', 7); TBALL = w('l08', 10) + 0.15
S22 = ls('l09') - 0.05; TTOOK = w('l09', 2) + 0.05
S23 = ls('m3') - 0.1; S24 = ls('mo1') - 0.1; TPUT = w('mo1', 4)
S25 = ls('l10') - 0.1; S26 = ls('l11') - 0.06; T91 = w('l11', 8); S27 = w('l11', 9) - 0.12; TCW = w('l11', 14) - 0.15
S28 = ls('m4') - 0.1; S29 = ls('gr1') - 0.1; TLOOK = w('gr1', 2)
S30 = ls('l12') - 0.08; TUP = w('l12', 3); S31 = w('l12', 4) - 0.1
S32 = ls('l13') - 0.06; TBACK = w('l13', 5) + 0.03
S33 = ls('l14') - 0.05; TBIRD = w('l14', 5) + 0.06; S34 = w('l14', 6) - 0.06; TKITE = w('l14', 8) + 0.06
S35 = w('l14', 9) - 0.08; TW0 = w('l14', 9) + 0.15; TWHEEL = w('l14', 13) + 0.08
S36 = ls('l15') - 0.1; S37 = w('l15', 5) - 0.05; TTOSS = w('l15', 7) + 0.05
S38 = ls('l16') - 0.06; T15 = w('l16', 4)
S39 = ls('m5') - 0.06; S40 = ls('l17') - 0.06
S41 = ls('l18') - 0.08; TDOOR = w('l18', 2) - 0.1
S42 = ls('me1') - 0.12; S43 = ls('d1') - 0.1; TDAD = w('d1', 0) + 0.1
S44 = ls('l19') - 0.1; TTOSS2 = w('l19', 2); TLAND = w('l19', 4); TSLAM = le('l19') - 0.1
S45 = le('l19') + 0.2

# ---- the scroll tune: A minor, 126 bpm, ticking along ----
ABEAT = 60 / 126
SCROLL = [('A4', .5), ('C5', .5), ('E5', .5), ('A5', .5), ('G5', .5), ('E5', .5), ('D5', 1),
          ('C5', .5), ('D5', .5), ('E5', .5), ('G5', .5), ('E5', 1), ('A4', 1),
          ('A4', .5), ('C5', .5), ('E5', .5), ('A5', .5), ('B5', .5), ('A5', .5), ('G5', 1),
          ('E5', .5), ('D5', .5), ('C5', .5), ('B4', .5), ('A4', 2)]
SCROLL_CH = ['Am', 'F', 'C', 'G', 'Am', 'F', 'E', 'Am']       # a chord every 2 beats
# the same tune as an old man's waltz (3/4): long-short-short
OLDW = [('A4', 1), ('C5', 1), ('E5', 1), ('D5', 2), ('C5', 1), ('B4', 1), ('C5', 1), ('A4', 1), ('E4', 3),
        ('A4', 1), ('C5', 1), ('E5', 1), ('G5', 2), ('F5', 1), ('E5', 1), ('D5', 1), ('B4', 1), ('A4', 3)]
OLDW_CH = ['Am', 'Am', 'Dm', 'E', 'Am', 'Am', 'E', 'Am']       # a chord a bar of 3
WBEAT = 60 / 132
# ---- the look-up tune: D major, 84 bpm ----
UBEAT = 60 / 84
LOOK = [('A4', 1), ('D5', .5), ('E5', .5), ('F#5', 1.5), ('E5', .5), ('D5', 1), ('B4', 1), ('A4', 2),
        ('G4', 1), ('B4', .5), ('D5', .5), ('G5', 1.5), ('F#5', .5), ('E5', 1), ('D5', 1), ('E5', 2),
        ('A4', 1), ('D5', .5), ('E5', .5), ('F#5', 1.5), ('A5', .5), ('B5', 1), ('A5', 1), ('F#5', 2),
        ('G5', 1), ('F#5', .5), ('E5', .5), ('D5', 1), ('E5', 1), ('D5', 4)]
LOOK_CH = ['D', 'G', 'Bm', 'A', 'D', 'G', 'A', 'D']              # a chord a bar

def scroll(t0, t1, **kw):
    kw.setdefault('lead', 'glock')
    play2(SCROLL, SCROLL_CH, ABEAT, 2, t0, t1, **kw)

def oldw(t0, t1, **kw):
    kw.setdefault('lead', 'reed'); kw.setdefault('waltz', True)
    play2(OLDW, OLDW_CH, WBEAT, 3, t0, t1, **kw)

def look(t0, t1, **kw):
    kw.setdefault('lead', 'piano'); kw.setdefault('comp', False)
    play2(LOOK, LOOK_CH, UBEAT, 4, t0, t1, **kw)

def ahit(t, g=0.05, d=0.3):
    music.add(stab(['A2', 'E3', 'A3', 'C4'], d, 2000), t, g)

def dhit(t, g=0.07, d=0.5):
    music.add(stab(['D2', 'A2', 'D3', 'F#3', 'A3', 'D4'], d, 3200), t, g)

# ================= music =================
# the rule: the scroll tune, bright, ticking like a clock
ahit(0.05, 0.05, 0.25)
scroll(0.1, S6 - 0.05, gain=0.115, drums='tick')
# the freezer: a cold shimmer; the tune carries on, a little quieter
music.add(shimmer(1.6, 2093), TFO, 0.02)
scroll(S6, S7 - 0.05, gain=0.1, lead='box', octave=1.0, drums=None, bass=True, comp=False, start=12)
# Max, in bed in the dark: the tune on a soft music box
scroll(S7 + 0.05, S9 - 0.05, gain=0.09, lead='box', drums=None, bass=False, comp=False, tempo=0.8)
held(['A2', 'E3', 'C4'], S7, S9, gain=0.02, cutoff=700, a=0.5)
# 47 times before breakfast: it speeds up, a riser; then it sags into...
scroll(S9, T62 - 0.05, gain=0.12, lead='glock', drums='tick', tempo=1.45, start=8)
music.add(riser(T62 - S9, 300, 1800), S9, 0.018)
music.add(tape_stop(0.6), T62 - 0.05, 0.04)
# ...an old man's waltz, on a wheezy reed, with the crackle of an old record
oldw(S11 + 0.05, S14 - 0.05, gain=0.13)
amb.add(crackle(S19 - S11, 1), S11, 0.012)
# Are you the new principal?: a two-note question; I'm in the ninth grade!: an indignant trombone
music.add(marimba(midi(nm('E5')), 0.4), le('k1') - 0.3, 0.035); music.add(marimba(midi(nm('G5')), 0.5), le('k1') - 0.1, 0.035)
for k, (f_, d_) in enumerate(((165, 0.22), (175, 0.22), (196, 0.5))):
    music.add(womp(f_, d_, 1.0 if k < 2 else 0.9), w('m2', 1) + k * 0.24, 0.035)
oldw(S15 + 0.05, S16 - 0.05, gain=0.08, start=9)
# lunch: the scroll tune again, plucky; a hit on every "again"
scroll(S16, S19 - 0.05, gain=0.11, lead='pizz', drums='tick', tempo=0.9)
for t in TL:
    ahit(t, 0.035, 0.18)
# by three o'clock: the music holds for the tower clock; 89; the slowest, sleepiest waltz
held(['A2', 'E3', 'A3', 'C4'], S19, S21, gain=0.025, cutoff=900, a=0.3)
oldw(S21 + 0.1, S22 - 0.1, gain=0.07, lead='box', tempo=0.6, waltz=False, bass=False, comp=False)
# Mom took his phone: brisk and plucky
music.add(slide_whistle(600, 1500, 0.3), TTOOK - 0.2, 0.018)
scroll(S22 + 0.05, S25 - 0.1, gain=0.1, lead='pizz', drums='clap', tempo=1.0, start=16)
ahit(le('m3') + 0.02, 0.03, 0.18)
# Grandma Rose: the look-up tune, warm, on piano with strings
music.add(timp(73.4, 1.4), S25 + 0.05, 0.035)
look(S25 + 0.05, TCW - 0.25, gain=0.13, strings_on=True)
# the cartwheel: a slide whistle around and a little "ta-da"
music.add(slide_whistle(500, 1400, 0.5), TCW, 0.022); music.add(slide_whistle(1400, 700, 0.5), TCW + 0.5, 0.02)
dhit(TCW + 1.05, 0.05, 0.4)
look(TCW + 1.2, S30 - 0.1, gain=0.075, lead='box', strings_on=True, start=8)
# so he looked up: a held, airy chord; then one year back
held(['D3', 'A3', 'D4', 'F#4'], S30, TBACK, gain=0.03, cutoff=1800, a=0.6)
for k, n_ in enumerate(('D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6')):
    music.add(pluck(midi(nm(n_)), 0.9, 0.5), TBACK - 0.25 + k * 0.045, 0.03)
# the birds, the kites, the wheelie: the tune on a whistle, building
look(TBACK + 0.4, S38 - 0.05, gain=0.13, lead='whistle', strings_on=True, drums='light', tempo=1.15)
music.add(slide_whistle(600, 1600, 0.7), TTOSS - 0.3, 0.018)
# by sunset: the whole band; a big hit on "15"
music.add(crash(1.6), S38 + 0.05, 0.015)
look(S38 + 0.05, S40 - 0.1, gain=0.12, lead='brass', drums='full', strings_on=True, tempo=1.15, comp=True, start=16)
music.add(timp(73.4, 1.6), T15, 0.07); dhit(T15 + 0.01, 0.06, 0.6)
music.add(ov(shimmer(2.0, 1760) * 0.6, bell(midi(nm('D6')), 2.0) * 0.5), T15, 0.035)
# he didn't even miss his phone: soft music box
look(S40 + 0.05, S41 - 0.05, gain=0.09, lead='box', start=24, strings_on=False, bass=False)
# Dad came home: the music stops; a creaky, suspicious reed
held(['A2', 'D#3', 'A3'], S41 + 0.1, S43, gain=0.025, cutoff=700, a=0.3)
oldw(TDOOR + 0.6, S43 - 0.05, gain=0.08, tempo=0.75)
# Just a few.: the sad trombone
for k, (f_, d_) in enumerate(((196, 0.28), (185, 0.28), (175, 0.28), (165, 0.7))):
    music.add(womp(f_, d_, 0.97 if k < 3 else 0.75), le('d1') + 0.05 + k * 0.29, 0.04)
# into the freezer: a drumroll... SLAM, and the band kicks in
music.add(drumroll(TSLAM - TTOSS2), TTOSS2, 0.018)
music.add(crash(1.4), TSLAM, 0.03); dhit(TSLAM, 0.06, 0.4)
look(TSLAM + 0.15, D - 0.7, gain=0.15, lead='brass', drums='full', strings_on=True, tempo=1.15, comp=True, start=24)
dhit(D - 0.7, 0.07, 0.7); music.add(timp(73.4, 1.4), D - 0.7, 0.06)

# ================= sound effects =================
# the street: birds, chatter, phones going off everywhere; people age
amb.add(birds(S6, 2), 0.0, 0.011)
amb.add(walla(S6, 3, 8), 0.0, 0.009)
amb.add(crowd_steps(S2, 9, 1), 0.0, 0.012)
for k, t_ in enumerate((0.25, 0.55, 0.8, 1.05, 1.25, 1.4)):
    older_fx(t_, 0.45, (-0.6, 0.4, -0.2, 0.6, -0.4, 0.2)[k], k)
# the man with the phone: one white hair, sproing; he notices
older_fx(TH, 1.0, 0.0, 6)
sfx.add(boing(420, 0.35), TH + 0.02, 0.02)
sfx.add(voice("Huh?", 'am_michael', 140, 1.0, speed=1.0), TN + 0.15, 0.012, 0.2)
# the teenager on the bench: tap, tap; four checks
amb.add(birds(S5 - S3, 4), S3, 0.01)
for k, t_ in enumerate(TC1):
    sfx.add(tap(k), t_ - 0.3, 0.012); older_fx(t_, 0.85, 0.0, 10 + k)
# the lady: three likes
for k, t_ in enumerate(TC2):
    older_fx(t_, 0.8, 0.0, 20 + k)
sfx.add(pop(), TC2[1] + 0.05, 0.015)
# the sports fan: a crowd roar out of the tiny speaker; his hair goes poof
sfx.add(lp(hp(big_cheer(1.2, 3), 900), 3000), S5 + 0.2, 0.007, 0.1)
older_fx(TBALD, 1.0, 0.0, 30)
sfx.add(poof(31), TBALD + 0.02, 0.04); sfx.add(boing(300, 0.4), TBALD + 0.05, 0.015)
# the freezer: thwuck, cold air, a hum; Mom drops hers in; it shuts
amb.add(hum(S7 - S6, 120) * 0.3, S6, 0.006)
sfx.add(suction(), TFO, 0.035); sfx.add(cold(1.4), TFO + 0.05, 0.03)
sfx.add(knock(False, 3) * 0.6, TFP + 0.1, 0.02)
sfx.add(slam() * 0.5, TFC + 0.25, 0.02)
# Max's room, night: crickets, the glow of a phone: scrolling taps and tiny video sounds
amb.add(crickets(S9 - S7, 3), S7, 0.006)
for k in range(int((S9 - S7) / 0.55)):
    sfx.add(tap(k), S7 + 0.2 + k * 0.55, 0.008)
sfx.add(lp(voice("Ha ha ha!", 'af_sky', 270, 1.12, speed=1.2), 2200), S7 + 0.6, 0.006, 0.1)
# 47 times: the counter spins; morning birds come in as the window lights up
spin_run(T47, T62 - T47, 1.0)
amb.add(birds(S11 - S9 + 0.3, 6) * np.linspace(0, 1, secs(S11 - S9 + 0.3)), S9, 0.012)
# breakfast at 62: the kitchen hum, a spoon, the prunes jar slides over
amb.add(hum(S13 - S11, 60) * 0.3, S11, 0.004)
sfx.add(clink(2600), S11 + 0.4, 0.01, 0.2)
sfx.add(voice("Hm.", 'af_sarah', 220, 1.04, speed=1.0), w('l05', 4) + 0.35, 0.012, 0.3)
sfx.add(scrape(0.55), TJAR - 0.2, 0.02); sfx.add(knock(True, 4) * 0.5, TJAR + 0.35, 0.012)
# to school with a cane: tap, shuffle, tap
amb.add(birds(S16 - S13, 7), S13, 0.01)
for k in range(int((S14 - S13) / 0.45)):
    sfx.add(cane_tap(k), S13 + 0.2 + k * 0.45, 0.016)
    sfx.add(step_sound(40 + k, soft=True), S13 + 0.42 + k * 0.45, 0.01)
# the school door: kids in the distance; a bell
amb.add(walla(S16 - S14, 11, 8, KIDS) * 0.7, S14, 0.01)
sfx.add(ov(*[pad_to(bell(1900, 0.25, partials=((1, 1.0, 6), (2.4, 0.4, 9))), 0.3, 0.0)] * 1), S14 + 0.1, 0.006)
# lunch: the cafeteria; three dings, three years
amb.add(walla(S19 - S16, 12, 10, KIDS), S16, 0.014)
for k, t_ in enumerate(TL):
    older_fx(t_, 1.0, 0.0, 40 + k)
sfx.add(voice("Whoa.", 'am_liam', 235, 1.15, speed=1.0), TL[1] + 0.3, 0.012, 0.3)
# 3 o'clock: the tower clock: tick... DONG
for k in range(int((TCLK - S19) / 0.25)):
    sfx.add(tick_clock(k), S19 + k * 0.25, 0.02)
sfx.add(dong(196, 3.0), TCLK, 0.05)
sfx.add(dong(196, 2.5), TCLK + 0.9, 0.03)
spin_run(w('l08', 0), T89 - w('l08', 0), 0.8)
# gym: sneakers, a whistle, kids yelling; he dozes off: snores; the ball: bonk... he sleeps right through it
amb.add(walla(S22 - S20, 13, 6, KIDS) * 0.8, S20, 0.01)
sfx.add(ref_whistle(0.5), S20 + 0.15, 0.012, -0.3)
for k in range(5):
    sfx.add(squeak(1300 + 80 * k, 0.1) * 0.6, S20 + 0.3 + k * 0.33, 0.006, (-0.4, 0.3, 0.5, -0.2, 0.1)[k])
for k in range(2):
    sfx.add(snore(1.5, k), TZZ + 0.2 + k * 1.55, 0.03)
sfx.add(voice("Heads up!", 'am_liam', 240, 1.16, speed=1.1), TBALL - 0.85, 0.014, 0.3)
sfx.add(whoosh(0.5), TBALL - 0.5, 0.012, 0.2)
sfx.add(bonk2(), TBALL, 0.04)
for k in range(3):
    sfx.add(bounce(k), TBALL + 0.45 + k * 0.32 * (0.8 ** k), 0.02 * (0.7 ** k), 0.3)
# Mom takes his phone: a swipe
amb.add(hum(S25 - S22, 60) * 0.3, S22, 0.004)
sfx.add(step_sound(60, soft=True), S22 + 0.1, 0.01); sfx.add(step_sound(61, soft=True), S22 + 0.35, 0.01)
sfx.add(snatch(), TTOOK - 0.05, 0.03)
# Hey! I need that!: the armchair creaks
sfx.add(creak(0.6, 7), S23 + 0.1, 0.008, 0.3)
# What you need is a nap: the freezer again
sfx.add(suction(), S24 + 0.1, 0.03); sfx.add(cold(1.0), S24 + 0.15, 0.025)
sfx.add(knock(False, 5) * 0.6, TPUT + 0.1, 0.02)
sfx.add(slam() * 0.5, le('mo1') + 0.05, 0.02)
# Grandma Rose's: birds, wind chimes, the shuffle and tap of the cane
amb.add(birds(S30 - S25, 9), S25, 0.008)
for k in range(int((S26 - S25) / 0.5)):
    sfx.add(cane_tap(70 + k), S25 + 0.2 + k * 0.5, 0.014)
for k in range(6):
    sfx.add(bell(midi(nm(['A5', 'D6', 'F#6', 'E6', 'B5', 'A6'][k])), 1.5, partials=((1, 1.0, 2), (2.76, 0.3, 4))), S26 + 0.2 + k * 0.37, 0.006, 0.4)
sfx.add(pour(S27 - S26 + 0.1, 2), S26 + 0.2, 0.012, -0.1)
# the cartwheel: whoosh, whoosh, a soft landing; Max: "Whoa!"
sfx.add(whoosh(0.5), TCW + 0.05, 0.03, -0.3); sfx.add(whoosh(0.5), TCW + 0.5, 0.025, 0.3)
sfx.add(step_sound(80), TCW + 1.05, 0.02)
sfx.add(voice("Whoa!", 'am_onyx', 100, 0.93, speed=1.0), le('l11') + 0.02, 0.016, 0.2)
# looking up: a gentle wind; clouds; one year back
amb.add(wind(S38 - S30, 600), S30, 0.012)
younger_fx(TBACK, 1.0)
# the birds: a flock flaps over, chirping
amb.add(birds(S34 - S33 + 0.3, 12) * 1.0, S33, 0.02)
for k in range(8):
    sfx.add(whoosh(0.16) * 0.7, S33 + 0.3 + k * 0.14, 0.008, -0.5 + k * 0.13)
younger_fx(TBIRD, 1.0)
# the kites: fluttering in the wind
sfx.add(flutter(S35 - S34 + 0.2, 1), S34, 0.016)
younger_fx(TKITE, 1.0)
# me doing a wheelie: the bike whirrs, the bell, a wheee; Max laughs his old laugh
sfx.add(whirr(S36 - S35 + 0.2), S35, 0.018, -0.2)
sfx.add(bike_bell(), S35 + 0.15, 0.016, -0.3)
sfx.add(voice("Wheee!", 'am_puck', 280, 1.12, speed=1.0), TW0, 0.012, -0.3)
crowd(OLDLAUGH, TWHEEL - 0.2, gain=0.014)
younger_fx(TWHEEL, 1.0)
# every time he looked up: years flying back; he tosses the cane: clatter
spin_run(ls('l15') - 0.02, le('l15') - ls('l15') + 0.25, 0.8, young=True)
sfx.add(whoosh(0.4), TTOSS, 0.02, 0.3)
sfx.add(clatter(3), TTOSS + 0.75, 0.016, 0.4)
# by sunset: crickets start; the last years
amb.add(crickets(S40 - S38, 5), S38, 0.004)
spin_run(ls('l16'), T15 - ls('l16'), 0.6, young=True, gap=0.22)
sfx.add(sparkle(), T15, 0.04); sfx.add(bwip(300, 1500, 0.4), T15 - 0.1, 0.03)
# in the freezer: his phone, frozen in ice, buzzing away to nobody
amb.add(hum(S41 - S40, 120) * 0.3, S40, 0.008)
for k in range(int((S41 - S40) / 1.2)):
    sfx.add(buzz(0.5, True), S40 + 0.2 + k * 1.2, 0.02)
    sfx.add(buzz(0.4, True), S40 + 0.8 + k * 1.2, 0.016)
# Dad comes home: the door creaks; a slow shuffle; the porch at evening
amb.add(hum(D - S41, 60) * 0.3, S41, 0.004)
sfx.add(creak(1.2, 11), TDOOR, 0.02, -0.2)
amb.add(crickets(S43 - TDOOR, 8), TDOOR + 0.2, 0.004)
for k in range(4):
    sfx.add(step_sound(90 + k, soft=True), TDOOR + 0.5 + k * 0.45, 0.012)
# Just a few.: his inbox goes off: an avalanche of dings
emails(TDAD + 0.05, le('d1') - TDAD + 0.6, 16, 0.014, 5)
# we put Dad's phone in the freezer: whoosh, clunk, SLAM, frost; "Nooo!"
sfx.add(suction(), S44 + 0.1, 0.03); sfx.add(cold(1.2), S44 + 0.15, 0.025)
sfx.add(whoosh(0.35), TTOSS2, 0.03)
sfx.add(knock(True, 6) * 0.7, TLAND, 0.025)
sfx.add(slam(), TSLAM, 0.05)
sfx.add(poof(9), TSLAM + 0.08, 0.025)
sfx.add(voice("Nooo!", 'am_fenrir', 100, 0.94, speed=0.9), TSLAM + 0.1, 0.022, 0.25)
# dinner: everybody laughing (Dad's old ho ho ho), forks on plates
LAUGH2 = [("Ha ha ha!", 'af_sarah', 225, 1.04), ("Ha ha ha!", 'am_liam', 160, 1.04), ("Hee hee hee!", 'af_nicole', 210, 1.0),
          ("Ho ho ho!", 'am_onyx', 96, 0.95), ("Ha ha!", 'am_puck', 240, 1.12)]
crowd(LAUGH2, S45 + 0.05, gain=0.022, spread=0.16)
sfx.add(clink(2700), S45 + 0.5, 0.01, -0.3); sfx.add(clink(3100), S45 + 1.1, 0.008, 0.3)
def dip(mix, t0, t1, g, ramp=0.15):
    """turn a stem down between t0 and t1"""
    n = mix.buf.shape[0]; e = np.ones(n)
    a, b, r = secs(t0), secs(t1), secs(ramp)
    e[max(0, a - r):a] = np.linspace(1, g, len(e[max(0, a - r):a])); e[a:b] = g; e[b:b + r] = np.linspace(g, 1, len(e[b:b + r]))
    mix.buf *= e[:, None]

# the sports fan's line is a quiet one: the band steps back
dip(music, ls('c3') - 0.05, le('c3'), 0.55)
dip(amb, ls('c3') - 0.05, le('c3'), 0.6)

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
