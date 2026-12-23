"""Score + sound design for "In This Town: Sleepy Leo" (Part 27, comedy, then heartfelt).

Usage: venv/bin/python audio/mix_yawn.py render/ep/yawn/build
Writes <build>/mix.wav (48 kHz stereo).
Two original themes: a lazy F-major "yawn waltz" for the sleepy town (a bassoon-ish reed and an oom-pah; jittery
pizzicato for the coffee line; a music box for Leo) and a slow C-major lullaby for the night (piano, music box,
strings). Every yawn: the band yawns too (a slide down and a womp), a soft airy ring, then nods and snores.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/yawn/build'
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

def pour(d=1.0, seed=0):
    """a watering can: a light splashing trickle"""
    r = np.random.default_rng(seed); n = secs(d)
    x = bp(noise(d), 1200, 6000) * 0.4
    for _ in range(int(d * 40)):
        c = drip(r.uniform(1200, 2600), int(r.integers(0, 999))); s = int(r.integers(0, max(1, n - len(c))))
        x[s:s + len(c)] += c[:n - s] * r.uniform(0.1, 0.4)
    return fade(x / (np.abs(x).max() + 1e-9), 0.1, 0.2)

def dip(mix, t0, t1, g, ramp=0.15):
    """turn a stem down between t0 and t1"""
    n = mix.buf.shape[0]; e = np.ones(n)
    a, b, r = secs(t0), secs(t1), secs(ramp)
    e[max(0, a - r):a] = np.linspace(1, g, len(e[max(0, a - r):a])); e[a:b] = g; e[b:b + r] = np.linspace(g, 1, len(e[b:b + r]))
    mix.buf *= e[:, None]


# ================= Part 26: sneezes, teleports and the things you land in =================
CH.update({'C7': ['C2', 'G2', 'E3', 'A#3', 'E4'], 'G7': ['G1', 'D2', 'B2', 'F3', 'G3'], 'Fm': ['F1', 'C2', 'G#2', 'C3', 'F3'],
           'E7b': ['E2', 'B2', 'G#3', 'D4', 'E4']})

def inhale(d=0.6, seed=0):
    """the wind-up: a breathy 'ahh' sucked in, rising"""
    t = tvec(d); u = t / d
    x = sweep_noise(d, 500, 1800, q=2.5, seed=seed) * (u ** 1.3) + bp(noise(d), 300, 900) * 0.3 * u
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.02)

def choo_burst(seed=0, big=1.0):
    """the CHOO: a hard 'tch' of air and a body-thump"""
    d = 0.35; t = tvec(d)
    x = hp(noise(d), 1800) * np.exp(-t * (16 / big)) * 0.9 + bp(noise(d), 400, 1600) * np.exp(-t * 10) * 0.6
    x = ov(x, soft_kick(0.25, 140, 55) * 0.5 * big)
    return fade(x / (np.abs(x).max() + 1e-9), 0.002, 0.06)

def tele_out(t, g=1.0, pan=0.0, seed=0):
    """gone: a whoosh, a poof of smoke, a little spinning-up 'fwip'"""
    sfx.add(choo_burst(seed), t, 0.05 * g, pan)
    sfx.add(poof(seed), t + 0.02, 0.05 * g, pan)
    sfx.add(whoosh(0.35), t + 0.03, 0.03 * g, pan)
    sfx.add(bwip(400, 1900, 0.18), t + 0.04, 0.02 * g, pan)

def tele_in(t, g=1.0, pan=0.0, seed=0):
    """there: pop, poof, sparkle"""
    sfx.add(pop(), t, 0.04 * g, pan)
    sfx.add(poof(seed + 50), t + 0.01, 0.045 * g, pan)
    sfx.add(sparkle(), t + 0.02, 0.02 * g, pan)

def splash(d=1.2, seed=0, big=1.0):
    """into the pool: a smack and a wash of spray"""
    r = np.random.default_rng(seed); n = secs(d); t = tvec(d)
    x = bp(noise(d), 400, 6000) * np.exp(-t * (3.2 / big)) * 0.8 + lp(noise(d), 600) * np.exp(-t * 7) * 0.7
    for _ in range(int(d * 30)):
        c = drip(r.uniform(900, 2400), int(r.integers(0, 999))); s = int(r.integers(secs(0.05), max(secs(0.06), n - len(c))))
        x[s:s + len(c)] += c[:n - s] * r.uniform(0.1, 0.35)
    x = ov(x, soft_kick(0.3, 120, 50) * 0.6)
    return fade(x / (np.abs(x).max() + 1e-9), 0.002, 0.3)

def splat(seed=0, big=1.0):
    """into the cake / the spaghetti: a wet, heavy SPLAT"""
    d = 0.55; t = tvec(d)
    f = 110 * (1 + 1.4 * np.exp(-t * 26))
    x = lp(noise(d), 1400) * np.exp(-t * 9) * 0.9 + np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10) * 0.7
    x += bp(noise(d), 1500, 5000) * np.exp(-t * 18) * 0.35
    x = ov(x, pad_to(squish(seed) * 0.6, d, 0.07), pad_to(squish(seed + 1) * 0.4, d, 0.16))
    return fade(x / (np.abs(x).max() + 1e-9), 0.002, 0.08)

def mew(d=0.45, f0=720, seed=0):
    """a kitten: a little rising-falling 'mew'"""
    t = tvec(d); u = t / d
    f = f0 * (1 + 0.45 * np.sin(np.pi * np.clip(u * 1.2, 0, 1))) * (1 + 0.02 * np.sin(2 * np.pi * 11 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph) + 0.1 * np.sin(4 * ph)
    x = bp(x, 500, 5000) * np.sin(np.pi * np.clip(u, 0, 1)) ** 0.6
    return fade(x / (np.abs(x).max() + 1e-9), 0.02, 0.06)

def roar(d=1.0, seed=0, k=1.0):
    """a lion: a low, rattly growl that swells and falls"""
    t = tvec(d); u = t / d
    f = 85 * k * (1 + 0.25 * np.sin(np.pi * u))
    ph = np.cumsum(f) / SR
    x = (2 * (ph % 1) - 1) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 31 * t))) + lp(noise(d), 700) * 0.9
    x = lp(x, 1100) * np.sin(np.pi * np.clip(u, 0, 1)) ** 0.8
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.15)

def tummy(d=0.9, seed=0):
    """a hungry tummy: a gurgly rumble"""
    t = tvec(d)
    f = 70 + 40 * np.sin(2 * np.pi * 2.3 * t) + 25 * np.sin(2 * np.pi * 7 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 5 * t))) + lp(noise(d), 300) * 0.4
    return fade(x / (np.abs(x).max() + 1e-9), 0.1, 0.2)

def stamp(seed=0):
    """a big rubber stamp on the rules board: THUNK, and a 'no' buzzer"""
    t = tvec(0.3)
    bz = lp(np.sign(np.sin(2 * np.pi * 110 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 116 * t)) * 0.5, 1500) * env_adsr(len(t), 0.005, 0.05, 0.8, 0.08)
    return ov(soft_kick(0.25, 160, 70) * 0.8, knock(True, seed) * 0.6, pad_to(bz * 0.35, 0.4, 0.04))

def chair_spin(d=1.0, seed=0):
    """a swivel chair spinning down: squeaks, slowing"""
    n = secs(d); x = np.zeros(n); tt = 0.0; k = 0
    while tt < d - 0.12:
        c = squeak(1300 - 30 * k, 0.09) * 0.5
        s = secs(tt); x[s:s + len(c)] += c[:n - s]
        tt += 0.07 * (1.25 ** k); k += 1
    x += whoosh(d)[:n] * 0.4
    return fade(x / (np.abs(x).max() + 1e-9), 0.01, 0.1)

def sniff(seed=0):
    """a little teary sniff"""
    d = 0.22; t = tvec(d); u = t / d
    x = sweep_noise(d, 900, 2600, q=3.0, seed=seed) * np.sin(np.pi * u) ** 1.5
    return fade(x / (np.abs(x).max() + 1e-9), 0.01, 0.03)

def neon(d):
    t = tvec(d)
    x = np.sin(2 * np.pi * 120 * t) * 0.5 + np.sign(np.sin(2 * np.pi * 120 * t)) * 0.15 + hp(noise(d), 4000) * 0.05
    return fade(lp(x, 2500), 0.2, 0.3)

def ice_jingle(t0, t1, g=0.1):
    """the ice cream truck's tinny loop on a little bell"""
    mel = ['C6', 'E6', 'G6', 'E6', 'F6', 'A6', 'G6', 'E6', 'D6', 'F6', 'E6', 'C6']
    t, k = t0, 0
    while t < t1 - 0.1:
        music.add(ov(music_box(midi(nm(mel[k % len(mel)])), 1.0) * 0.6, bell(midi(nm(mel[k % len(mel)])), 0.6) * 0.3), t, g)
        t += 0.24; k += 1

# ---- the gesundheit polka: C major, 138 bpm, two beats a chord ----
PBEAT = 60 / 138
POLKA = [('G4', .5), ('C5', .5), ('E5', .5), ('G5', .5), ('A5', .5), ('G5', .5), ('E5', 1),
         ('F5', .5), ('E5', .5), ('D5', .5), ('C5', .5), ('D5', 1), ('G4', 1),
         ('G4', .5), ('C5', .5), ('E5', .5), ('G5', .5), ('C6', .5), ('B5', .5), ('A5', 1),
         ('G5', .5), ('F5', .5), ('E5', .5), ('D5', .5), ('C5', 2)]
POLKA_CH = ['C', 'C', 'Dm', 'G', 'C', 'Am', 'G', 'C']
# the same tune, sneaking about in A minor (the zoo)
SNEAK = [('E4', .5), ('A4', .5), ('C5', .5), ('E5', .5), ('F5', .5), ('E5', .5), ('C5', 1),
         ('D5', .5), ('C5', .5), ('B4', .5), ('A4', .5), ('B4', 1), ('E4', 1),
         ('E4', .5), ('A4', .5), ('C5', .5), ('E5', .5), ('A5', .5), ('G#5', .5), ('F5', 1),
         ('E5', .5), ('D5', .5), ('C5', .5), ('B4', .5), ('A4', 2)]
SNEAK_CH = ['Am', 'Am', 'Dm', 'E', 'Am', 'F', 'E', 'Am']
# ---- a thousand miles: F major, 76 bpm, a chord a bar ----
MBEAT = 60 / 76
MILES = [('A4', 1), ('C5', 1), ('F5', 1.5), ('E5', .5), ('D5', 1), ('C5', 1), ('A4', 2),
         ('A#4', 1), ('D5', 1), ('F5', 1.5), ('E5', .5), ('D5', 1), ('C5', 1), ('C5', 2),
         ('A4', 1), ('C5', 1), ('F5', 1.5), ('G5', .5), ('A5', 1), ('G5', 1), ('F5', 2),
         ('D5', 1), ('F5', 1), ('E5', 1.5), ('D5', .5), ('C5', 1), ('E5', 1), ('F5', 2)]
MILES_CH = ['F', 'Dm', 'Bb', 'C', 'F', 'Dm', 'Bb', 'F']

def polka(t0, t1, **kw):
    kw.setdefault('lead', 'glock')
    play2(POLKA, POLKA_CH, PBEAT, 2, t0, t1, **kw)

def sneak(t0, t1, **kw):
    kw.setdefault('lead', 'pizz')
    play2(SNEAK, SNEAK_CH, PBEAT, 2, t0, t1, **kw)

def miles(t0, t1, **kw):
    kw.setdefault('lead', 'piano'); kw.setdefault('comp', False)
    play2(MILES, MILES_CH, MBEAT, 4, t0, t1, **kw)

def chit(t, g=0.06, d=0.3):
    music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], d, 3000), t, g)

def fhit(t, g=0.07, d=0.6):
    music.add(stab(['F2', 'C3', 'F3', 'A3', 'C4', 'F4'], d, 3200), t, g)

def windup(t0, t1, g=1.0):
    """the music holds its breath: a slide whistle up and a snare roll"""
    music.add(slide_whistle(500, 1300, max(0.2, t1 - t0)), t0, 0.014 * g)
    music.add(drumroll(max(0.2, t1 - t0)), t0, 0.012 * g)

def kaboom(t, g=1.0):
    """the CHOO in the band: a stab and a cymbal"""
    chit(t, 0.05 * g, 0.25)
    music.add(crash(1.2), t, 0.012 * g)


# ================= Part 27: yawns, snores and the things that go with them =================
def sleep_spell(d=1.4, seed=0, f0=520):
    """the yawn ring: a soft airy whoomp that drifts down, with a hint of a sigh"""
    t = tvec(d); u = t / d
    f = f0 * 0.42 ** u * (1 + 0.012 * np.sin(2 * np.pi * 5 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.exp(-u * 2.2) * np.minimum(1, t / 0.06)
    air = sweep_noise(d, 2400, 500, q=1.8, seed=seed) * np.sin(np.pi * u) ** 1.5 * 0.6
    x = tone * 0.7 + air
    return fade(x / (np.abs(x).max() + 1e-9), 0.02, 0.2)

def ring_fx(t, g=1.0, pan=0.0, seed=0, big=1.0):
    sfx.add(sleep_spell(1.4 * big, seed, 520 / big ** 0.3), t, 0.03 * g, pan)
    sfx.add(sparkle(), t + 0.05, 0.01 * g, pan)
    sfx.add(whoosh(0.7 * big), t, 0.01 * g, pan)

def snore(d=2.4, f0=38, seed=0, whistle=0.0, small=False):
    """one snore: a rattly inhale, then a soft breathy exhale (sometimes with a little whistle)"""
    n = secs(d); x = np.zeros(n)
    a = 0.45 * d; ti = tvec(a); ui = ti / a
    flutter = (np.sign(np.sin(2 * np.pi * f0 * ti + 0.6 * np.sin(2 * np.pi * 3 * ti))) + 1) * 0.5
    src = bp(noise(a), 120, 900 if not small else 1800) * (0.35 + 0.9 * flutter)
    xi = lp(src, 1400 if not small else 2600) * np.sin(np.pi * ui) ** 1.2
    x[:len(xi)] += xi
    b = 0.4 * d; s0 = secs(a + 0.08); tb = tvec(b); ub = tb / b
    xe = bp(noise(b), 300, 2500) * 0.35 * np.sin(np.pi * ub) ** 2
    if whistle > 0:
        f = (1300 if not small else 1900) * (1 - 0.25 * ub)
        xe = xe + np.sin(2 * np.pi * np.cumsum(f) / SR) * whistle * 0.25 * np.sin(np.pi * ub) ** 2
    m = min(len(xe), n - s0); x[s0:s0 + m] += xe[:m]
    return fade(x / (np.abs(x).max() + 1e-9), 0.02, 0.05)

def snores(t0, t1, g=0.02, pan=0.0, f0=38, period=2.6, seed=0, whistle=0.0, small=False, mix=None):
    r = np.random.default_rng(seed); t = t0
    while t < t1 - 0.4:
        p = period * r.uniform(0.9, 1.1)
        (mix or sfx).add(snore(min(p * 0.95, t1 - t), f0 * r.uniform(0.92, 1.08), int(r.integers(0, 999)), whistle, small), t, g, pan)
        t += p

def nod(t, g=1.0, pan=0.0, k=0):
    """someone nodding off: a soft rubbery droop"""
    sfx.add(bwoop(720 - 40 * (k % 5), 260, 0.32), t, 0.012 * g, pan)

def baby_cry(d=1.1, seed=0, f0=430):
    """WAAAH: a baby's cry, a buzzy voice through an 'aah' mouth that wobbles and breaks"""
    r = np.random.default_rng(seed)
    t = tvec(d); u = t / d
    f = f0 * r.uniform(0.95, 1.06) * (1 + 0.22 * np.sin(np.pi * np.minimum(1, u * 1.35)) - 0.2 * u) * (1 + 0.03 * np.sin(2 * np.pi * 7 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k for k in range(1, 10))
    x = bp(src, 850, 1500) + 0.55 * bp(src, 2500, 3600) + 0.3 * bp(src, 380, 700) + 0.12 * bp(noise(d), 1500, 5000)
    env = np.minimum(1, t / 0.07) * np.minimum(1, (d - t) / 0.18) * (1 - 0.35 * (np.sin(2 * np.pi * 11 * t) > 0.92))
    return fade(x * env / (np.abs(x * env).max() + 1e-9), 0.01, 0.05)

def crying(t0, t1, g=0.02, pan=0.0, seed=0, muffled=False, mix=None):
    """a run of cries with little gasps in between"""
    r = np.random.default_rng(seed); t = t0
    while t < t1 - 0.3:
        d = min(r.uniform(0.75, 1.25), t1 - t)
        x = baby_cry(d, int(r.integers(0, 999)), r.uniform(400, 470))
        if muffled: x = lp(x, 700) * 1.6
        (mix or sfx).add(x, t, g, pan)
        gs = r.uniform(0.18, 0.3)
        (mix or sfx).add(inhale(gs, int(r.integers(0, 99))), t + d + 0.02, g * 0.25, pan)
        t += d + gs + 0.04

def ref_whistle(d=0.5):
    t = tvec(d)
    f = 2900 * (1 + 0.035 * np.sign(np.sin(2 * np.pi * 38 * t)))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.25 * bp(noise(d), 2500, 4000)
    return fade(x / (np.abs(x).max() + 1e-9), 0.01, 0.05)

def organ(freqs, d):
    t = tvec(d); x = np.zeros(len(t))
    for f in freqs:
        for h, a in ((1, 1.0), (2, 0.5), (3, 0.2), (4, 0.25), (8, 0.06)):
            x += a * np.sin(2 * np.pi * f * h * t + h)
    x *= 1 + 0.05 * np.sin(2 * np.pi * 5.8 * t)
    return fade(lp(x, 3200) / (np.abs(x).max() + 1e-9), 0.1, 0.3)

def gulp(seed=0):
    return ov(bwoop(330, 170, 0.14), plop(seed) * 0.4)

def click(seed=0):
    """a light switch / a window going dark"""
    return ov(tick() * 0.7, lp(knock(True, seed), 2500) * 0.25)

def coo(f0=560, d=0.45):
    """a baby's curious little 'ooh?'"""
    t = tvec(d); u = t / d
    f = f0 * (1 + 0.25 * u ** 2)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    return fade(lp(x, 2400) * np.sin(np.pi * u) ** 0.6, 0.02, 0.08)

def harp_gliss(t0, notes, dt=0.06, g=0.02):
    for i, n_ in enumerate(notes):
        music.add(pluck(midi(nm(n_)), 1.4, 0.35), t0 + i * dt, g, 0.4 * np.sin(i))

def yawn_v(text="Haaaah... mmm.", v='am_liam', f0=240, fm=1.14, speed=0.62):
    return voice(text, v, f0=f0, formant=fm, speed=speed)

# ---- two original themes ----
# the yawn waltz: a lazy F-major waltz for a bassoon-ish reed and an oom-pah
WBEAT = 60 / 126
WALTZ = [('C5', 1), ('A4', 1), ('F4', 1), ('G4', 2), ('A4', 1), ('A#4', 1), ('A4', 1), ('G4', 1), ('F4', 2), ('C4', 1),
         ('A4', 1), ('C5', 1), ('F5', 1), ('E5', 2), ('D5', 1), ('C5', 1), ('A#4', 1), ('G4', 1), ('F4', 3)]
WALTZ_CH = ['F', 'C', 'C7', 'F', 'F', 'C', 'C7', 'F']
# the lullaby: a slow C-major tune for a music box, piano and strings
LBEAT = 60 / 72
LULL = [('E5', 1), ('G5', 1), ('C6', 2), ('B5', 1), ('G5', 1), ('A5', 2), ('F5', 1), ('A5', 1), ('G5', 1), ('E5', 1), ('D5', 4),
        ('E5', 1), ('G5', 1), ('C6', 2), ('B5', 1), ('D6', 1), ('C6', 2), ('A5', 1), ('F5', 1), ('E5', 1), ('D5', 1), ('C5', 4)]
LULL_CH = ['C', 'Am', 'F', 'G', 'C', 'G', 'Dm', 'C']

def waltz(t0, t1, **kw):
    kw.setdefault('lead', 'reed'); kw.setdefault('waltz', True)
    play2(WALTZ, WALTZ_CH, WBEAT, 3, t0, t1, **kw)

def lull(t0, t1, **kw):
    kw.setdefault('lead', 'box'); kw.setdefault('comp', False)
    play2(LULL, LULL_CH, LBEAT, 4, t0, t1, **kw)

def yawn_slide(t, g=1.0):
    """the band yawns too: a slide down and a sleepy womp"""
    music.add(slide_whistle(1100, 380, 0.55), t, 0.012 * g)
    music.add(womp(175, 0.6, 0.75), t + 0.45, 0.022 * g)

# ---- the picture's timeline (matches ep/yawn/shots.js) ----
tY = w('l01', 6) - 0.14; tY1 = tY + 1.0; tR = tY + 0.3
tB = w('l02', 1) - 0.1; tBR = tB + 0.3; tHonk = w('l02', 13) + 0.1
tW = w('l03', 1) - 0.12; tWR = tW + 0.3; tI = w('l03', 14); tFall = w('l03', 15) + 0.22
tGulp = w('l04', 8)
tPlop = w('l05', 8) + 0.05
tC = ls('y1') + 0.02; tCR = tC + 0.3; tTeach = w('l07', 5) - 0.1
tS = w('l08', 1) - 0.06; tSR = tS + 0.7; tTweet = w('l08', 10) + 0.15
tD = w('l09', 1) - 0.1; tDR = tD + 0.3; tDs = tDR + 0.12
tFlee = w('l10', 3) - 0.05
tWah = w('l12', 6) - 0.1
tPour = ls('l14') + 0.2
tTip = ls('l16') - 0.15
tBig = ls('y2') + 0.05; tBigR = tBig + 0.3
tSt = ls('l19') - 0.15; tTn = w('l19', 6) - 0.2
tTuck = ls('l20') + 0.5
tEight = w('l21', 8); tTower = w('l21', 9) - 0.08
tTiny = le('le2') + 0.05; tDJ = tTiny + 0.35
tEnd = le('l22') + 0.25; tEnd1 = tEnd + 1.7
BUS0 = ls('l02') - 0.1; WED0 = ls('l03') - 0.25; COF0 = ls('l04') - 0.2; KIT0 = ls('l05') - 0.1; CLS0 = ls('l06') - 0.12
SOC0 = ls('l08') - 0.1; DEN0 = ls('l09') - 0.08; CAF0 = ls('l10') - 0.12; NGT0 = ls('l12') - 0.15; KN0 = ls('l14') - 0.12
HAL0 = ls('l15') - 0.15; ST0 = ls('l19') - 0.15; TUCK0 = ls('l20') - 0.1; RAD0 = ls('l21') - 0.15; STU0 = ls('le2') - 0.12

# ================= music =================
# the rule: the yawn waltz, lazy, on the reed; the band yawns along with every yawn
waltz(0.1, KIT0 - 0.1, gain=0.11, tempo=1.0)
music.add(glock(midi(nm('F5')), 1.2), 0.05, 0.03)
for t in (tY, tB, tW):
    yawn_slide(t + 0.1, 0.9)
# the wedding: an organ under the waltz
for k, ch_ in enumerate((['F3', 'A3', 'C4', 'F4'], ['C3', 'G3', 'C4', 'E4'], ['A#2', 'F3', 'A#3', 'D4'], ['C3', 'G3', 'C4', 'E4'])):
    music.add(organ([midi(nm(x)) for x in ch_], 1.2), WED0 + k * 1.05, 0.014)
music.add(timp(87.3, 1.0), tFall + 0.02, 0.03)
# coffee: the waltz gets jittery: faster, pizzicato
music.add(tape_stop(0.3), COF0 - 0.25, 0.0)
waltz(COF0 + 0.05, KIT0 - 0.1, gain=0.1, lead='pizz', tempo=1.45, waltz=False, drums='light', start=10)
music.add(slide_whistle(700, 1900, 0.3), tGulp + 0.1, 0.012)
# my little brother Leo: the waltz on a music box, slow
waltz(KIT0 + 0.05, SOC0 - 0.1, gain=0.09, lead='box', tempo=0.8, waltz=True)
music.add(womp(196, 0.5, 0.8), tPlop + 0.05, 0.02)
yawn_slide(tC + 0.1, 1.0)
# soccer + dentist: the waltz on the glock with light drums
waltz(SOC0 + 0.05, CAF0 - 0.1, gain=0.1, lead='glock', tempo=1.05, drums='light', start=3)
yawn_slide(tS + 0.05, 0.9); yawn_slide(tD + 0.05, 0.8)
# nobody wanted to be near Leo: the sneaky A-minor tune, pizzicato, sad and slow
sneak(CAF0 + 0.1, NGT0 - 0.2, gain=0.09, tempo=0.72, drums=None, bass=True, comp=False)
held(['A2', 'E3', 'A3', 'C4'], ls('l11') - 0.05, le('l11') + 0.2, gain=0.02, cutoff=1300, a=0.2)
music.add(drumroll(le('l11') - ls('l11') + 0.1), ls('l11'), 0.007)
# home, the bigger problem: the lullaby, slow and tired, on piano
music.add(timp(55, 1.4), NGT0 + 0.05, 0.03)
lull(NGT0 + 0.2, ls('le1') - 0.1, gain=0.095, lead='piano', tempo=0.85, bass=True, strings_on=True)
# Hey, Rosie. Watch this.: hush; a held chord
held(['C3', 'G3', 'E4'], ls('le1') - 0.05, ls('l17') + 0.1, gain=0.02, cutoff=1100, a=0.3)
# the biggest yawn of his life: the breath in (a riser), the yawn (a swell, a harp falling down)
music.add(riser(ls('y2') - ls('l17') + 0.1, 220, 1800), ls('l17'), 0.014)
music.add(reverse_swell(1.0), tBig - 0.9, 0.02)
music.add(strings([midi(nm(x)) for x in ('C4', 'E4', 'G4', 'C5')], 3.2, a=0.4, r=1.4), tBigR, 0.05)
music.add(shimmer(2.6, 1046.5), tBigR, 0.02)
harp_gliss(tBigR + 0.3, ['C7', 'G6', 'E6', 'C6', 'G5', 'E5', 'C5', 'G4', 'E4', 'C4'], 0.08, 0.025)
# Rosie... Mom... Dad... the dog: a glock note down for each
for t, n_ in ((w('l18', 0), 'C6'), (w('l18', 4), 'G5'), (w('l18', 6), 'E5'), (w('l18', 9), 'C5')):
    music.add(glock(midi(nm(n_)), 1.2), t + 0.02, 0.03)
lull(ls('l18') - 0.1, ST0 - 0.1, gain=0.06, lead='box', tempo=0.95, bass=False, start=12)
# the whole street, the whole town: harp down, a low swell
harp_gliss(tSt + 0.05, ['C7', 'A6', 'F6', 'D6', 'C6', 'A5', 'F5', 'D5'], 0.06, 0.018)
harp_gliss(tTn + 0.05, ['G6', 'E6', 'C6', 'G5', 'E5', 'C5', 'G4', 'E4', 'C4', 'G3'], 0.07, 0.022)
music.add(pad([midi(nm(x)) for x in ('C3', 'G3', 'E4')], 2.4, cutoff=900, a=0.6, r=1.0), tTn, 0.04)
# everybody slept: the lullaby, warm, strings in
lull(TUCK0 + 0.1, RAD0 - 0.1, gain=0.1, lead='box', tempo=0.9, strings_on=True, bass=True, start=0)
# the radio job: the waltz on brass, a jingle, light drums
waltz(RAD0 + 0.25, tTower - 0.1, gain=0.1, lead='brass', tempo=1.15, waltz=True, drums=None)
for i, n_ in enumerate(('C5', 'E5', 'G5', 'C6')):
    music.add(glock(midi(nm(n_)), 0.9), RAD0 + 0.02 + i * 0.09, 0.025)
# eight o'clock: the bell
music.add(bell(midi(nm('C4')), 2.4), tEight + 0.02, 0.03)
music.add(bell(midi(nm('C5')), 1.6), tEight + 0.03, 0.012)
# on the radio: the tower hums; the lullaby on the music box, far away
lull(tTower, STU0 + 2.0, gain=0.06, lead='box', tempo=0.95, bass=False, start=16)
# goodnight: the tiny yawn
music.add(slide_whistle(900, 420, 0.4), tTiny + 0.05, 0.01)
# wait... are you yawning right now?: the music stops; then the last yawn and the last note
music.add(tape_stop(0.4), ls('l22') - 0.35, 0.02)
held(['F2', 'C3', 'A3'], ls('l22'), tEnd + 0.2, gain=0.016, cutoff=900, a=0.2)
yawn_slide(tEnd + 0.15, 1.0)
music.add(pad([midi(nm(x)) for x in ('C3', 'G3', 'E4', 'C5')], D - tEnd - 0.4, cutoff=1100, a=0.8, r=1.2), tEnd + 0.4, 0.035)
music.add(music_box(midi(nm('C6')), 2.0), tEnd1 + 0.3, 0.05)
music.add(music_box(midi(nm('G5')), 1.6), tEnd1 + 0.62, 0.035)

# ================= sound effects =================
# the street, day: birds, chatter, steps
amb.add(birds(KIT0, 2), 0.0, 0.01)
amb.add(walla(tR + 0.4, 3, 8), 0.0, 0.008)
amb.add(crowd_steps(tR + 0.6, 9, 1), 0.0, 0.009)
# the man yawns; the ring; the street droops and snores
sfx.add(yawn_v("Haaaah... ahh.", 'am_michael', 140, 1.0, 0.7), tY, 0.03, 0.1)
ring_fx(tR, 1.0, 0.0, 1)
for k, dt in enumerate((0.2, 0.32, 0.45, 0.6, 0.75)):
    nod(tR + dt, 0.8, (-0.5, 0.4, -0.2, 0.3, 0.0)[k], k)
snores(tR + 0.6, BUS0, 0.012, -0.3, 34, 2.3, 1)
snores(tR + 0.9, BUS0, 0.01, 0.35, 44, 2.6, 2, 0.4)
# the bus: the engine; the kid yawns; the whole bus snores; the driver: HONK
amb.add(engine(WED0 - BUS0, 46), BUS0, 0.014)
sfx.add(yawn_v("Haaah.", 'af_sky', 300, 1.12, 0.75), tB, 0.026)
ring_fx(tBR, 0.8, 0.0, 2)
snores(tBR + 0.5, WED0, 0.012, -0.3, 36, 2.0, 3)
snores(tBR + 0.8, WED0, 0.012, 0.3, 46, 2.4, 4, 0.5)
snores(w('l02', 11), WED0, 0.014, 0.0, 30, 1.6, 5)
sfx.add(bus_horn(0.7), tHonk, 0.05)
# the wedding: birds, a breeze; the uncle yawns; the guests nod off; "I d-" ... thump
amb.add(birds(COF0 - WED0, 5), WED0, 0.009)
sfx.add(yawn_v("Haaaah.", 'am_onyx', 120, 0.95, 0.7), tW, 0.03, -0.2)
ring_fx(tWR, 0.9, 0.0, 3)
for k in range(5): nod(tWR + 0.2 + k * 0.13, 0.7, (-0.4, 0.3, -0.1, 0.5, 0.1)[k], k + 2)
snores(tWR + 0.6, COF0, 0.011, -0.4, 40, 2.2, 6)
snores(tWR + 0.9, COF0, 0.01, 0.4, 34, 2.5, 7, 0.3)
sfx.add(thump(), tFall + 0.05, 0.03)
sfx.add(cloth(0.5, 2), tFall, 0.02)
# coffee: the espresso machine, cups, the line chatting; the jogger gulps
amb.add(walla(KIT0 - COF0, 6, 8, ["Large, please!", "Extra shot!", "Coffee, coffee!", "Two more!", "Make it a triple.", "Thanks!"]), COF0, 0.009)
sfx.add(hiss(1.2), COF0 + 0.3, 0.012, 0.3)
for k in range(4): sfx.add(clink(2400 + 300 * k), COF0 + 0.5 + k * 0.6, 0.012, (-0.3, 0.2, -0.1, 0.4)[k])
for k in range(3): sfx.add(gulp(k), tGulp + 0.05 + k * 0.22, 0.03)
sfx.add(boing(220, 0.4), tGulp + 0.75, 0.02)
# the kitchen: a spoon; Leo shuffles in; SPLOOSH into the cereal; a bubbly snore
amb.add(hum(CLS0 - KIT0, 60) * 0.2, KIT0, 0.006)
sfx.add(clink(2900), KIT0 + 0.4, 0.012, 0.3)
for k in range(5): sfx.add(step_sound(k, True), KIT0 + 0.3 + k * 0.42, 0.012, -0.2)
sfx.add(splat(3, 0.5), tPlop + 0.16, 0.04)
snores(tPlop + 0.5, CLS0, 0.016, 0.0, 40, 1.6, 8, 0.0, True)
# math class: chalk; the yawn; the ring; the class nods off; the teacher's chalk screech
sfx.add(scribble(1.4, 1), CLS0 + 0.1, 0.012, -0.2)
ring_fx(tCR, 0.9, 0.0, 4)
for k in range(5): nod(tCR + 0.2 + k * 0.1, 0.7, (-0.4, 0.3, -0.1, 0.5, 0.1)[k], k)
snores(tCR + 0.6, SOC0, 0.012, -0.3, 44, 2.0, 9, 0.0, True)
snores(tCR + 0.9, SOC0, 0.011, 0.3, 52, 2.3, 10, 0.4, True)
sfx.add(screech(), tTeach + 0.1, 0.01, -0.1)
snores(tTeach + 0.6, SOC0, 0.016, -0.1, 34, 1.5, 11)
# soccer: the crowd roars; Leo yawns; silence spreads; snores; the ref's whistle snore: TWEET
amb.add(big_cheer(tSR - SOC0 + 0.5, 2), SOC0, 0.011)
amb.add(walla(tSR - SOC0 + 0.4, 9, 10), SOC0, 0.008)
dip(amb, tSR + 0.2, DEN0, 0.0, 0.5)
sfx.add(yawn_v("Haaah.", 'am_liam', 255, 1.16, 0.7), tS, 0.026)
ring_fx(tSR, 1.0, 0.0, 5, 1.3)
for k in range(6): nod(tSR + 0.25 + k * 0.12, 0.6, (-0.6, 0.5, -0.2, 0.3, 0.6, -0.4)[k], k)
snores(tSR + 0.6, DEN0, 0.013, -0.5, 36, 2.1, 12)
snores(tSR + 0.8, DEN0, 0.012, 0.5, 48, 2.5, 13, 0.4)
sfx.add(ref_whistle(0.45), tTweet, 0.014, 0.1)
# the dentist: the drill buzzing; Leo yawns; the drill winds down; she's out
sfx.add(drill(tDs - DEN0), DEN0, 0.012, 0.2)
sfx.add(glide(900, 180, 0.5, 'saw') * 0.5, tDs, 0.01, 0.2)
sfx.add(yawn_v("Haaah.", 'am_liam', 255, 1.16, 0.7), tD, 0.024)
ring_fx(tDR, 0.8, 0.0, 6)
snores(tDs + 0.4, CAF0, 0.016, 0.2, 40, 1.8, 14, 0.5)
# the cafeteria: chatter, trays; AAAH! they run; then quiet
amb.add(walla(tFlee - CAF0, 11, 10, ["Pass the ketchup!", "Did you see that?", "Pizza day!", "Ha ha!", "Mine!", "No way!"]), CAF0, 0.01)
for k in range(3): sfx.add(clank(k), CAF0 + 0.4 + k * 0.5, 0.01, (-0.3, 0.3, 0.0)[k])
crowd([("Aaah!", 'af_sky', 300, 1.12), ("Run!", 'am_puck', 250, 1.12), ("Aaah!", 'af_bella', 280, 1.1), ("Noo!", 'am_liam', 235, 1.15)], tFlee + 0.02, gain=0.014, spread=0.07)
sfx.add(crowd_steps(1.3, 20, 4), tFlee + 0.15, 0.022)
for k in range(2): sfx.add(clank(k + 4), tFlee + 0.1 + k * 0.15, 0.02, (-0.2, 0.3)[k])
amb.add(walla(NGT0 - tFlee - 1.0, 12, 4) * 0.6, tFlee + 1.0, 0.006)
sfx.add(balloon_rub(1), ls('l11') + 0.9, 0.012)
# night: crickets; the house; WAAAH
amb.add(crickets(RAD0 - NGT0, 3), NGT0, 0.012)
dip(amb, KN0, HAL0, 0.35)
crying(tWah, ls('mo1') + 0.2, 0.024, 0.1, 1)
crying(ls('mo1') + 0.2, KN0, 0.015, 0.1, 2)
for k in range(16): sfx.add(tick_clock(k), w('l13', 4) + k * 0.09, 0.012, 0.3 if k % 2 else -0.3)
# the kitchen at night: the fridge; coffee pours into the cereal
amb.add(hum(HAL0 - KN0, 55) * 0.25, KN0, 0.008)
sfx.add(pour(1.2, 4), tPour, 0.022, 0.2)
# the hallway: crying behind the door; Mom's sniffle
crying(HAL0, ls('le1') + 0.4, 0.01, -0.2, 3, muffled=True)
for k, t in enumerate((w('l15', 5) + 0.05, w('l15', 5) + 0.7, ls('l16') + 0.4)): sfx.add(sniff(k), t, 0.012, -0.1)
# tiptoe: creaks
for k in range(4): sfx.add(creak(0.35, 6 + k), tTip + 0.25 + k * 0.5, 0.006, -0.2 + 0.1 * k)
# hey Rosie: she stops crying: a curious 'ooh?'
sfx.add(coo(560, 0.45), w('le1', 2) + 0.3, 0.014)
# the deep breath in
sfx.add(inhale(1.6, 5), ls('l17') + 0.25, 0.02)
# the yawn: two rings; a twinkle; out the window
ring_fx(tBigR, 1.4, 0.0, 7, 1.6)
ring_fx(tBigR + 0.45, 1.0, 0.0, 8, 1.4)
sfx.add(whoosh(1.2), ls('y2') + 1.5, 0.016)
# Rosie, Mom, Dad, the dog: snores (a tiny one, a tired one, a whistly one with a toothbrush, a doggy one)
snores(w('l18', 0) + 0.1, ST0, 0.012, -0.2, 70, 1.6, 15, 0.3, True)
snores(w('l18', 4) + 0.1, ST0, 0.014, 0.2, 36, 2.0, 16)
snores(w('l18', 6) + 0.1, ST0, 0.014, 0.0, 30, 1.8, 17, 0.8)
snores(w('l18', 9) + 0.05, ST0 + 0.3, 0.014, 0.1, 60, 1.4, 18, 0.9, True)
# the street, the town: windows click off one by one; a deep whoomp
for k in range(9):
    sfx.add(click(k), tSt + 0.08 + 0.95 * (1 - (1 - k / 9) ** 1.6), 0.012, 0.6 * np.sin(k * 1.7))
ring_fx(tSt, 0.7, 0.0, 9, 1.2)
sfx.add(sleep_spell(2.2, 10, 260), tTn, 0.04)
sfx.add(wind(2.0, 600), tTn, 0.012)
# everybody slept: the blanket; soft snores all round
sfx.add(cloth(0.7, 5), tTuck - 0.1, 0.025)
snores(TUCK0, RAD0, 0.01, 0.3, 34, 2.2, 19)
snores(TUCK0 + 0.8, RAD0, 0.008, -0.3, 60, 1.8, 20, 0.3, True)
# the radio studio: room tone; the clock ticks to eight; ON AIR buzzes on
amb.add(hum(tTower - RAD0, 50) * 0.18, RAD0, 0.008)
for k in range(5): sfx.add(tick_clock(k), tEight - 1.6 + k * 0.4, 0.012, -0.3)
sfx.add(neon(0.8), tEight + 0.05, 0.012, -0.3)
sfx.add(click(3), tEight + 0.04, 0.014, -0.3)
# the tower: radio static and beeps; the rings go out over the town
amb.add(crackle(STU0 - tTower + 0.2, 6, 30), tTower, 0.006)
for k in range(4):
    sfx.add(sine(1000, 0.12, 0.005, 0.03), tTower + k * 0.45, 0.006, 0.0)
    ring_fx(tTower - 0.2 + k * 0.45, 0.5, 0.0, 11 + k)
# goodnight: the tiny yawn; the DJ goes down on the desk; snores
amb.add(hum(D - STU0, 50) * 0.18, STU0, 0.008)
sfx.add(yawn_v("Haah.", 'am_liam', 258, 1.16, 0.8), tTiny, 0.016)
sfx.add(thump(), tDJ + 0.3, 0.03, 0.3)
snores(tDJ + 0.7, D, 0.012, 0.35, 36, 2.0, 21)
# wait... are you yawning right now? the last yawn, right at you; your eyes close; a little snore
sfx.add(yawn_v("Haaaaah... mmm.", 'am_liam', 240, 1.14, 0.62), tEnd, 0.035)
ring_fx(tEnd + 0.25, 1.2, 0.0, 12, 1.2)
sfx.add(lp(noise(0.5), 300) * np.exp(-tvec(0.5) * 6), tEnd1 + 0.25, 0.03)
sfx.add(snore(2.0, 38, 22), tEnd1 + 0.7, 0.012)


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
