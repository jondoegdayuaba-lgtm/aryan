"""Score + sound design for "In This Town: One Inch Shorter" (Part 24, comedy, then heartfelt).

Usage: venv/bin/python audio/mix_shrink.py render/ep/shrink/build
Writes <build>/mix.wav (48 kHz stereo).
Two original themes: a waddling, grumbling G-minor "complaint" tune (tuba and pizzicato; it climbs into a tiny music
box as Zoe shrinks) and a warm F-major "thank you" tune for Grandpa Joe (piano, strings, then the whole band).
Every complaint: a rubbery BWOOP down, a squish, a puff of dust, a little falling blip. Every thank-you: a BWIP up,
a sparkle, a chime that climbs a step higher each time.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/shrink/build'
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

# ---- the picture's timeline (matches ep/shrink/shots.js) ----
S2 = w('l01', 7) - 0.1; TP2 = w('l01', 8) + 0.05; TA = w('l01', 6) - 0.1; TB = w('l01', 6) + 0.35
S3 = ls('c1') - 0.1; TC1 = le('c1') + 0.04
S4 = ls('c2') - 0.1; TC2 = le('c2') + 0.04
S5 = ls('c3') - 0.1; TC3 = le('c3') + 0.04
S6 = ls('l02') - 0.1; S7 = ls('l03') - 0.1
S8 = ls('z1') - 0.1; TZ1 = le('z1') + 0.04
S9 = ls('z2') - 0.1; TZ2 = le('z2') + 0.04
S10 = ls('z3') - 0.1; TZ3 = le('z3') + 0.04
S11 = ls('l04') - 0.1; SP4 = ls('l04') + 0.2; SP4E = w('l04', 8) - 0.1
S12 = ls('l05') - 0.1; S13 = ls('l06') - 0.1; S14 = ls('l07') - 0.1
S15 = w('l07', 6) - 0.06; TSTEP = w('l07', 14) - 0.05
S16 = ls('g1') - 0.1; TFOUND = w('g1', 3) - 0.1
S17 = ls('l08') - 0.1; TUP = w('l08', 7) - 0.3
S18 = ls('l09') - 0.1; TBUS = ls('l09') - 0.3
S19 = ls('z4a') - 0.1; TZ4 = [le(i) + 0.03 for i in ('z4a', 'z4b', 'z4c')]
S20 = ls('z4b') - 0.1; S21 = ls('z4c') - 0.1
S22 = ls('l10') - 0.1; TFOOT = w('l10', 8) - 0.1
S23 = ls('z5') - 0.1; S24 = ls('l11') - 0.1; S25 = ls('l12') - 0.1
S26 = ls('z6') - 0.1; S27 = ls('g2') - 0.1; S28 = ls('z7') - 0.1; S29 = ls('g3') - 0.1; TWINK = w('g3', 1)
S30 = ls('l13') - 0.1; S31 = ls('z8') - 0.1; S32 = ls('l14') - 0.1; TGROW = w('l14', 2) + 0.05
S33 = ls('l15') - 0.1; TTALL = w('l15', 5)
S34 = ls('l16') - 0.1; TG16 = [ls('l16') + 0.35, ls('l16') + 0.85]
S35 = ls('z9') - 0.1; TZ9 = le('z9') + 0.02
S36 = ls('z10') - 0.1; TZ10 = le('z10') + 0.02
S37 = ls('z11') - 0.1; TZ11 = le('z11') + 0.02
S38 = ls('l17') - 0.1; S39 = ls('l18') - 0.1; S40 = ls('z12') - 0.1; TZ12 = le('z12') + 0.04
S41 = ls('l19') - 0.1; S42 = ls('me1') - 0.1; TME = le('me1') + 0.03
S43 = ls('l20') - 0.1

# ---- the complaint tune: G minor, 112 bpm, a grumbly waddle ----
GBEAT = 60 / 112
GRUMP = [('G4', .5), ('A#4', .5), ('A4', .5), ('G4', .5), ('F#4', 1), ('D4', 1),
         ('G4', .5), ('A#4', .5), ('D5', .5), ('C5', .5), ('A#4', 1), ('A4', 1),
         ('A#4', .5), ('A4', .5), ('G4', .5), ('F#4', .5), ('G4', .5), ('A4', .5), ('A#4', .5), ('C5', .5),
         ('D5', 1), ('D4', 1), ('G4', 2)]
GRUMP_CH = ['Gm', 'D', 'Gm', 'D', 'Gm', 'Cm', 'D', 'Gm']        # one chord every 2 beats
# ---- the thank-you tune: F major, 84 bpm ----
TBEAT = 60 / 84
THANKS = [('C5', 1), ('A4', .5), ('C5', .5), ('F5', 1.5), ('E5', .5), ('D5', 1), ('C5', 1), ('A#4', 2),
          ('A4', 1), ('C5', .5), ('F5', .5), ('A5', 1.5), ('G5', .5), ('F5', 1), ('E5', 1), ('G5', 2),
          ('C5', 1), ('A4', .5), ('C5', .5), ('F5', 1.5), ('E5', .5), ('D5', 1), ('F5', 1), ('A#5', 2),
          ('A5', 1), ('G5', .5), ('F5', .5), ('E5', 1), ('G5', 1), ('F5', 4)]
THANKS_CH = ['F', 'Bb', 'F', 'C', 'F', 'Bb', 'C', 'F']           # one chord a bar

def grump(t0, t1, **kw):
    kw.setdefault('lead', 'brass'); kw.setdefault('octave', 0.5)
    play(GRUMP, GRUMP_CH, GBEAT, 2, t0, t1, **kw)

def thanks(t0, t1, **kw):
    kw.setdefault('lead', 'piano'); kw.setdefault('comp', False)
    play(THANKS, THANKS_CH, TBEAT, 4, t0, t1, **kw)

def hit(t, g=0.07, names=('F2', 'C3', 'F3', 'A3', 'C4', 'F4'), d=0.5):
    music.add(stab(list(names), d, 3200), t, g)

def ghit(t, g=0.05, d=0.3):
    music.add(stab(['G2', 'D3', 'G3', 'A#3'], d, 1800), t, g)

# ================= music =================
# the rule: a grumbly tuba waddle down the street
ghit(0.05, 0.05, 0.25)
grump(0.1, S7 - 0.05, gain=0.15, drums='light')
# my big sister Zoe: the same tune, on marimba, stompier
grump(S7, S11 - 0.05, gain=0.13, lead='marimba', octave=1.0, drums='clap', start=8)
for t in (TZ1, TZ2, TZ3):
    ghit(t + 0.02, 0.035, 0.18)
# by spring, the size of a cat: the tune climbs into a little music box
music.add(slide_whistle(900, 420, SP4E - SP4), SP4, 0.02)
grump(S11 + 0.05, S13 - 0.1, gain=0.12, lead='box', octave=2.0, drums=None, bass=False, comp=False)
# and then there was Grandpa Joe: the thank-you tune, warm, on piano
music.add(timp(87.3, 1.4), S13 + 0.05, 0.04)
thanks(S13 + 0.05, TSTEP - 0.05, gain=0.14, strings_on=True)
# the brick: a boing; the band holds still through the "Ow!"
music.add(boing(110, 0.6), TSTEP + 0.02, 0.05)
held(['F3', 'A3', 'C4'], TSTEP + 0.1, TFOUND - 0.15, gain=0.025, cutoff=900, a=0.3)
# Well. At least I found it.: back on the music box
thanks(TFOUND - 0.1, S17 - 0.05, gain=0.12, lead='box', start=8, strings_on=True)
# the tallest man in town: the camera tilts up and up: a fanfare climbs with it
for k, ch_ in enumerate((['F3', 'A3', 'C4'], ['G3', 'A#3', 'D4'], ['A3', 'C4', 'F4'], ['C4', 'F4', 'A4'])):
    music.add(stab(ch_, 0.32, 2600), S17 + 0.2 + k * 0.5, 0.045)
music.add(slide_whistle(400, 1900, 1.1), TUP, 0.025)
hit(w('l08', 9) + 0.05, 0.06, d=0.45)
# but Zoe kept shrinking: the complaint tune again, pizzicato and stompy
grump(S18 + 0.05, S22 - 0.05, gain=0.13, lead='pizz', octave=1.0, drums='clap')
for t in TZ4:
    ghit(t + 0.02, 0.035, 0.18)
# one morning she was so small: the music box, tiny and slow; the foot: it all stops
music.add(slide_whistle(1100, 380, w('l10', 5) - S22), S22 + 0.05, 0.016)
grump(S22 + 0.05, TFOOT - 0.3, gain=0.1, lead='box', octave=2.0, tempo=0.85, drums=None, bass=False, comp=False)
held(['D4', 'A4'], TFOOT - 0.3, S23 + 0.2, gain=0.02, cutoff=2400, a=0.2)
# Hey! Watch it!
ghit(le('z5') + 0.03, 0.04, 0.2)
# Mom and the magnifying glass: the little tune, wondering
grump(S24 + 0.05, S25 - 0.1, gain=0.08, lead='box', octave=2.0, tempo=0.8, drums=None, bass=False, comp=False, start=12)
held(['G2', 'D3', 'A#3'], S24 + 0.05, S25 - 0.05, gain=0.025, cutoff=700, a=0.6)
# so Zoe went to Grandpa: the thank-you tune, soft, on the music box, with strings
thanks(S25 + 0.05, S28 - 0.05, gain=0.11, lead='box', strings_on=True)
# That's it?: a skeptical little two-note question
music.add(marimba(midi(nm('C5')), 0.4), le('z7') - 0.25, 0.04); music.add(marimba(midi(nm('D5')), 0.5), le('z7') - 0.05, 0.04)
# Try it. *wink*
music.add(glint(), TWINK + 0.15, 0.035)
held(['F3', 'C4', 'A4'], S28, S30, gain=0.035, cutoff=1400, a=0.3)
# the rain: soft, sad piano; then one hopeful chord when she says it
for k, ch_ in enumerate((['D3', 'A3', 'F4'], ['A#2', 'F3', 'D4'], ['D3', 'A3', 'F4'], ['A#2', 'F3', 'D4'], ['F3', 'C4', 'A4'], ['C3', 'G3', 'E4'])):
    t_ = S30 + 0.1 + k * 1.05
    if t_ > TGROW - 0.3: break
    for j, n_ in enumerate(ch_):
        music.add(pluck(midi(nm(n_)), 1.6, 0.35), t_ + j * 0.06, 0.07)
held(['F3', 'A3', 'C4', 'F4'], w('z8', 1), TGROW, gain=0.03, cutoff=1200, a=0.8)
# and she grew: sparkle and a harp sweep up
for k, n_ in enumerate(('F4', 'A4', 'C5', 'F5', 'A5', 'C6', 'F6')):
    music.add(pluck(midi(nm(n_)), 0.9, 0.5), TGROW - 0.25 + k * 0.045, 0.035)
music.add(ov(shimmer(1.6, 1760) * 0.6, bell(midi(nm('F6')), 1.6) * 0.5), TGROW, 0.04)
held(['F3', 'C4', 'F4', 'A4'], TGROW + 0.1, S33, gain=0.03, cutoff=1600, a=0.3)
# that's why Grandpa was so tall!: a big brass reveal; the tune
music.add(timp(87.3, 1.4), TTALL, 0.07); hit(TTALL + 0.01, 0.06, d=0.5); music.add(crash(1.4), TTALL, 0.025)
thanks(TTALL + 0.3, S34 - 0.05, gain=0.1, lead='piano', strings_on=True, start=8)
# so Zoe kept going: the thank-you tune, quick and bouncy, clapping along
thanks(S34 + 0.05, S38 - 0.05, gain=0.14, lead='marimba', drums='clap', tempo=1.3, comp=True)
# back to normal, then taller than me: the whole band
music.add(crash(1.4), S38 + 0.05, 0.03)
thanks(S38 + 0.05, S41 - 0.1, gain=0.16, lead='brass', drums='full', strings_on=True, tempo=1.3, comp=True, start=16)
music.add(slide_whistle(500, 1700, 0.9), w('l18', 4) - 0.6, 0.022)
# and I said the only thing I could think of: the band stops dead
music.add(scratch(), S41 + 0.02, 0.05)
held(['G2', 'D3', 'A#3'], S41 + 0.1, TME, gain=0.03, cutoff=700, a=0.4)
music.add(drumroll(TME - w('l19', 6) - 0.05), w('l19', 6), 0.02)
# That's not fair!: the sad trombone
for k, (f_, d_) in enumerate(((196, 0.3), (185, 0.3), (175, 0.3), (165, 0.75))):
    music.add(womp(f_, d_, 0.97 if k < 3 else 0.75), TME + 0.15 + k * 0.31, 0.045)
# Grandpa says I'll grow out of it: the thank-you tune, warm, to the end
thanks(S43 + 0.1, D - 0.7, gain=0.15, lead='piano', strings_on=True, start=24)
music.add(ov(shimmer(2.0, 1760) * 0.6, bell(midi(nm('F6')), 2.0) * 0.5), le('l20') + 0.05, 0.04)
hit(D - 0.7, 0.07, d=0.7); music.add(timp(87.3, 1.4), D - 0.7, 0.06)

# ================= sound effects =================
# the street: birds, a murmur, people grumbling; two of them shrink
amb.add(birds(S7, 2), 0.0, 0.011)
amb.add(walla(S6, 3, 8), 0.0, 0.012)
amb.add(crowd_steps(S2, 9, 1), 0.0, 0.012)
sfx.add(voice("Ugh!", 'af_nicole', 240, 1.1, speed=1.0), TA - 0.35, 0.02, -0.4)
shrink_fx(TA, 0.7, -0.4, 1)
sfx.add(voice("Hmph!", 'am_michael', 140, 1.0, speed=1.0), TB - 0.35, 0.02, 0.4)
shrink_fx(TB, 0.7, 0.4, 2)
# the postman at our mailbox: a soggy letter; he shrinks
sfx.add(clank(1), S2 + 0.15, 0.012, 0.2)
shrink_fx(TP2, 1.0, 0.0, 3)
# Ugh! This traffic!: honks, idling engines
for k, (t_, f_) in enumerate(((S3 + 0.1, 410), (S3 + 0.55, 360), (TC1 - 0.2, 450), (TC1 + 0.35, 380))):
    sfx.add(honk(f_, 0.28, k), t_, 0.016, (-0.5, 0.4, -0.2, 0.6)[k])
amb.add(engine(S4 - S3 + 0.2, 40), S3, 0.03, 0.1)
shrink_fx(TC1, 1.0, 0.0, 4)
# It's sooo hot!: cicadas; the fan flapping
amb.add(cicadas(S5 - S4 + 0.2, 1), S4, 0.008)
for k in range(int((TC2 - S4) / 0.12)):
    sfx.add(flap(k), S4 + 0.1 + k * 0.12, 0.008, 0.3)
shrink_fx(TC2, 1.0, 0.0, 5)
# Broccoli? Again?: the park; a fork on a plate
amb.add(birds(S6 - S5, 4), S5, 0.01)
sfx.add(clink(3100), S5 + 0.3, 0.012, 0.1)
shrink_fx(TC3, 0.9, 0.0, 6)
# on Mondays everybody is tiny: lots of very small feet; a cat
amb.add(tiny_steps(S7 - S6 + 0.1, 18, 7), S6, 0.02)
sfx.add(voice("Mrrow?", 'af_sky', 520, 1.28, speed=1.0), S6 + 1.1, 0.012, -0.2)
# breakfast: the kitchen hums; a spoon; soggy cereal
amb.add(hum(S12 - S7, 60) * 0.3, S7, 0.004)
sfx.add(clink(2600), S7 + 0.5, 0.012, 0.2); sfx.add(crunch(1), S7 + 0.9, 0.012, 0.2)
for k in range(3):
    sfx.add(crunch(10 + k), S8 + 0.15 + k * 0.25, 0.014)
shrink_fx(TZ1, 1.0, 0.0, 7)
sfx.add(itch(TZ2 - S9, 1), S9 + 0.05, 0.016)
shrink_fx(TZ2, 1.0, 0.0, 8)
for k in range(int((TZ3 - S10) / 0.18)):
    sfx.add(thump(), S10 + 0.1 + k * 0.18, 0.016)
shrink_fx(TZ3, 1.0, 0.0, 9)
# by spring, the size of a cat: the counter spins down, 47 to 22; the cat sniffs
count_run(SP4, SP4E - SP4, 14, up=False, g=0.016)
sfx.add(whoosh(0.8), SP4 - 0.1, 0.02)
sfx.add(purr(S12 - S11), S11 + 0.4, 0.012)
# she rode the dog to school: paws, panting, birds
amb.add(birds(S13 - S12, 5), S12, 0.011)
sfx.add(paws(S13 - S12, 6.5, 1), S12, 0.03)
sfx.add(pant(S13 - S12), S12, 0.01)
sfx.add(bark(1), S12 + 0.7, 0.02, 0.1)
# Grandpa Joe in through the door: it creaks; giant steps; he ducks
sfx.add(creak(1.2, 5), S13, 0.016, -0.3)
for k in range(3):
    sfx.add(big_step(20 + k, 1.1), S13 + 0.35 + k * 0.5, 0.03, -0.2 + k * 0.1)
# he strolls with his tea, humming; Biscuit trots alongside
sfx.add(hum_tune([('C4', 1), ('A3', .5), ('C4', .5), ('F4', 1.5), ('E4', .5), ('D4', 1), ('C4', 1)], 0.38), S14 + 0.4, 0.03, -0.1)
for k in range(int((S15 - S14) / 0.55)):
    sfx.add(big_step(30 + k), S14 + 0.2 + k * 0.55, 0.022)
sfx.add(paws(S15 - S14, 7, 3), S14, 0.02, 0.2)
sfx.add(clink(2200), S14 + 1.4, 0.008)
# not even when he stepped on a toy brick: the shoe comes down... crunch
sfx.add(whoosh(0.45), TSTEP - 0.45, 0.025)
sfx.add(plastic(4), TSTEP, 0.05)
sfx.add(big_step(40, 0.9), TSTEP, 0.035)
# Ow!: hop, hop, hop
for k in range(5):
    sfx.add(big_step(50 + k, 1.2), S16 + 0.25 + k * 0.35, 0.025)
sfx.add(glint(), TFOUND + 0.05, 0.02)
# the tallest man in town: the street again
amb.add(walla(S18 - S17, 5, 8), S17, 0.012); amb.add(birds(S18 - S17, 6), S17, 0.008)
for k in range(4):
    sfx.add(big_step(60 + k, 1.1), S17 + 0.2 + k * 0.6, 0.02)
sfx.add(voice("Whoa.", 'am_michael', 150, 1.0, speed=1.0), w('l08', 8), 0.016, 0.3)
# the bus stop: the bus pulls in: engine, air brakes, the door; it honks
amb.add(walla(S22 - S18, 9, 6), S18, 0.008); amb.add(birds(S22 - S18, 8), S18, 0.008)
amb.add(engine(S22 - TBUS, 44) * np.interp(tvec(S22 - TBUS), [0, 2.4, 3.0, S22 - TBUS], [0.6, 1.0, 0.55, 0.5]), TBUS, 0.035, -0.2)
sfx.add(hiss(0.9), TBUS + 2.3, 0.03, -0.2)
sfx.add(bus_horn(0.5), S19 + 0.1, 0.022, -0.3)
shrink_fx(TZ4[0], 1.0, 0.0, 10)
sfx.add(shine(), S20 + 0.1, 0.02)
shrink_fx(TZ4[1], 1.0, 0.0, 11)
for k in range(3):
    sfx.add(big_step(70 + k, 0.9), S21 + 0.15 + k * 0.42, 0.035, (-0.4, 0.3, 0.0)[k])
shrink_fx(TZ4[2], 1.0, 0.0, 12)
# one morning: the counter spins to 4 inches; my footsteps come in, the shoe swings... freezes
amb.add(hum(S25 - S22, 60) * 0.3, S22, 0.004)
count_run(S22, w('l10', 5) - S22, 12, up=False, g=0.014)
for k in range(int((TFOOT - S22 - 0.6) / 0.48)):
    sfx.add(big_step(80 + k), S22 + 0.6 + k * 0.48, 0.02 + k * 0.004)
sfx.add(whoosh(0.4), TFOOT - 0.3, 0.025)
sfx.add(screech(), le('z5') - 0.4, 0.012)
for k in range(3):
    sfx.add(heartbeat(), TFOOT + 0.2 + k * 0.6, 0.025)
# the magnifying glass: a glint
sfx.add(glint(), S24 + 0.4, 0.025)
# Grandpa's armchair: a creak; the big hand lifts her up
sfx.add(creak(0.9, 9), S25 + 0.4, 0.01, 0.3)
for k in range(int((S26 - S25) / 0.2)):
    sfx.add(step_sound(90 + k, soft=True) * 0.5, S25 + 0.1 + k * 0.2, 0.008)
sfx.add(lift(), S26 - 0.05, 0.02)
# the rain on the window; a far rumble
amb.add(rain_bed(S33 - S30 + 0.2, 3), S30, 0.05)
sfx.add(thunder(2.4, 1), S30 + 0.3, 0.025)
grow_fx(TGROW, 1.0)
# that's why Grandpa was so tall: a spoon clatters
sfx.add(clink(2900), S33 + 0.4, 0.016, -0.2); sfx.add(clink(2500), S33 + 0.55, 0.01, -0.2)
sfx.add(voice("Oh!", 'af_sarah', 230, 1.05, speed=1.0), S33 + 0.3, 0.014, -0.2)
# so Zoe kept going: purr; +1, +1; Mom; the bus driver; Biscuit
amb.add(hum(S36 - S34, 60) * 0.3, S34, 0.004)
sfx.add(purr(S35 - S34), S34, 0.016)
for t in TG16:
    grow_fx(t, 0.8)
grow_fx(TZ9, 1.0)
amb.add(engine(S37 - S36, 40) * 0.6, S36, 0.025, 0.2)
sfx.add(hiss(0.6), S36 + 0.05, 0.016, 0.2)
grow_fx(TZ10, 1.0)
sfx.add(pant(S38 - S37), S37, 0.012)
for k in range(int((S38 - S37) / 0.3)):
    sfx.add(thump(), S37 + 0.1 + k * 0.3, 0.012, 0.2)
sfx.add(lick(), TZ11 + 0.1, 0.025)
grow_fx(TZ11, 1.0)
# by lunch she was back to normal: the school cheers; the counter climbs
crowd(CHEER, S38 + 0.1, gain=0.022, spread=0.1)
amb.add(big_cheer(S39 - S38 + 0.4, 21), S38, 0.03)
count_run(S38 + 0.15, w('l17', 6) - S38, 18, up=True, g=0.014)
# by dinner, taller than me
count_run(S39 + 0.15, w('l18', 4) - S39 + 0.2, 8, up=True, g=0.014, lo='C6', hi='C7')
sfx.add(bwip(300, 1300, 0.5), w('l18', 4) - 0.1, 0.03)
amb.add(hum(S43 - S39, 60) * 0.3, S39, 0.004)
# thank you, little brother: pat, pat; +1
for k in range(3):
    sfx.add(pat(), S40 + 0.25 + k * 0.32, 0.03)
grow_fx(TZ12, 1.0)
# That's not fair!: stomp, stomp; I shrink
for k in range(int((TME - S42) / 0.2)):
    sfx.add(thump(), S42 + 0.05 + k * 0.2, 0.02)
shrink_fx(TME, 1.1, 0.0, 13)
# Grandpa says I'll grow out of it: everyone laughs; Grandpa's ho ho ho; Biscuit barks; plates
LAUGH2 = LAUGH + [("Ho ho ho!", 'am_onyx', 95, 0.96)]
crowd(LAUGH2, w('l20', 4) + 0.1, gain=0.022, spread=0.14)
crowd([("Ha ha ha!", 'af_sarah', 235, 1.05), ("Hee hee hee!", 'af_bella', 255, 1.12)], le('l20') + 0.3, gain=0.022, spread=0.2)
for k in range(3):
    sfx.add(pat(), S43 + 0.3 + k * 0.28, 0.02)
sfx.add(bark(2), le('l20') + 0.6, 0.022, 0.3); sfx.add(bark(3), le('l20') + 0.85, 0.018, 0.3)
sfx.add(clink(2700), S43 + 0.9, 0.01, -0.3)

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
