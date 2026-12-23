"""Score + sound design for "In This Town: Grandpa's Best Friend" (Part 36, comedy, then heartfelt).

Usage: venv/bin/python audio/mix_grandpa.py render/ep/grandpa/build
Writes <build>/mix.wav (48 kHz stereo).
Three original themes. "Kid Again": a skipping G-major tune (glockenspiel, claps, a shaker) for the park on KID AGAIN
DAY, the next morning, the race, the kickflip and the ice creams. "Shanty": an A-minor tin-whistle jig for the pirate
ship. "Best Friend": a slow D-major tune for piano and music box that sits under the porch (small and lonely), comes
back for the paper hat, and carries the hill at sunset, the lunch box, the marble, the note and the dusk, with strings
on "for my best friend" and a harp when the marble glows. Sounds: poofs (old to ten), a cane clattering away, the
swing and the slide, the rocking chair creaking, a cricket's CHIRP in the long quiet, knock knock, the door, a glint,
sneakers, a skateboard rolling and the kickflip clack, the ice cream truck's tune, licks and chomps, brain freeze,
the ship's wheel, the plank, FWUMP into the sand, digging, the lunch box CLUNK, the lid, the note, a soft poof back to
old at sundown, crickets and fireflies, and next year, one more POOF and a cheer.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/grandpa/build'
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


# ================= Part 28: scares, poofs, the storm, and coming back =================
def ghost_woo(d=0.55, f0=820, f1=430):
    """the little ghostly 'wooo' that rides on every poof"""
    t = tvec(d); u = t / d
    f = (f0 * (f1 / f0) ** u) * (1 + 0.03 * np.sin(2 * np.pi * 6.5 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.05 * bp(noise(d), 600, 3000)
    return fade(x * np.sin(np.pi * u) ** 0.8, 0.02, 0.08)

def poof_fx(t, g=1.0, pan=0.0, seed=0, woo=True):
    """someone just turned invisible: a puff, a wooo, a twinkle"""
    sfx.add(poof(seed), t, 0.04 * g, pan)
    sfx.add(lp(noise(0.35), 900) * np.exp(-tvec(0.35) * 10), t, 0.02 * g, pan)
    if woo: sfx.add(ghost_woo(0.55, 760 + 60 * (seed % 4), 400), t + 0.04, 0.009 * g, pan)
    sfx.add(sparkle(), t + 0.06, 0.008 * g, pan)

def appear_fx(t, notes=('C6', 'E6', 'G6'), g=1.0, pan=0.0):
    """a part of him comes back: a little rising glock and a shimmer"""
    for i, n_ in enumerate(notes):
        music.add(glock(midi(nm(n_)), 1.0), t + i * 0.07, 0.028 * g, pan)
    music.add(shimmer(0.9, midi(nm(notes[-1]))), t, 0.012 * g)

def zip_thread(d=1.0, up=False):
    """the spider's thread paying out: a thin whistly glide"""
    t = tvec(d); u = t / d
    f = 2600 * (0.55 if up else 1.0) * (1 + (0.6 if up else -0.4) * u)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * 0.4 + bp(noise(d), 2500, 6000) * 0.6
    return fade(x * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)), 0.05, 0.1)

def creep(t0, n=6, dt=0.11, base='D5', g=0.03):
    """a chromatic pizzicato creep (the spider)"""
    m0 = nm(base)
    for i in range(n):
        music.add(pluck(midi(m0 + (i % 3) - (i // 3)), 0.25, 0.5), t0 + i * dt, g, 0.2 if i % 2 else -0.2)

def yip(seed=0):
    x = bark(seed)
    return sps.resample(x, int(len(x) * 0.6))

def owl(d=1.1):
    """hoo... hoo-hoo"""
    out = np.zeros(secs(d))
    for t0, dd in ((0.0, 0.32), (0.45, 0.18), (0.66, 0.36)):
        t = tvec(dd); f = 390 * (1 + 0.04 * np.sin(np.pi * t / dd))
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.08 * bp(noise(dd), 300, 1200)
        x = fade(x * np.sin(np.pi * t / dd) ** 0.6, 0.03, 0.06)
        s = secs(t0); out[s:s + len(x)] += x[:len(out) - s]
    return out

def whine(d=0.7, f0=980, seed=0):
    """a dog's whimper"""
    t = tvec(d); u = t / d
    f = f0 * (1 + 0.08 * np.sin(np.pi * u)) * (1 - 0.18 * u) * (1 + 0.025 * np.sin(2 * np.pi * 7 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.1 * bp(noise(d), 1500, 4000)
    return fade(lp(x, 3200) * np.sin(np.pi * u) ** 0.7, 0.03, 0.08)

def creek(d, seed=0):
    r = np.random.default_rng(seed); t = tvec(d)
    m = 0.6 + 0.25 * np.sin(2 * np.pi * 0.7 * t + r.uniform(0, 6)) + 0.15 * np.sin(2 * np.pi * 2.3 * t)
    x = bp(noise(d), 350, 2600) * m + hp(noise(d), 4000) * 0.15
    return fade(x / (np.abs(x).max() + 1e-9), 0.3, 0.4)

def flash_whine(d=0.6):
    t = tvec(d); u = t / d
    f = 1800 * (7000 / 1800) ** u
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.3 + 0.7 * u), 0.05, 0.02)

def shutter(seed=0):
    d = 0.18; t = tvec(d)
    x = hp(noise(d), 1500) * (np.exp(-t * 80) + 0.6 * np.exp(-np.maximum(0, t - 0.07) * 90) * (t > 0.07))
    return fade(ov(x, click(seed) * 0.6), 0.001, 0.03)

def snip(seed=0):
    d = 0.12; t = tvec(d)
    x = hp(noise(d), 3000) * np.exp(-t * 70) + np.sin(2 * np.pi * 4200 * t) * np.exp(-t * 55) * 0.5
    return fade(x / (np.abs(x).max() + 1e-9), 0.001, 0.03)

def twig(seed=0):
    d = 0.25; t = tvec(d)
    x = hp(noise(d), 1200) * np.exp(-t * 55) + lp(noise(d), 500) * np.exp(-t * 30) * 0.5
    return fade(x / (np.abs(x).max() + 1e-9), 0.001, 0.05)

def bang(seed=0):
    d = 0.7; t = tvec(d)
    x = ov(thump(), lp(noise(d), 260) * np.exp(-t * 9) * 0.8, hp(noise(d), 2000) * np.exp(-t * 40) * 0.2)
    return fade(x / (np.abs(x).max() + 1e-9), 0.001, 0.1)

def pops(t0, d, n, g=0.012, seed=0, mix=None):
    """popcorn flying everywhere"""
    mix = mix or sfx; r = np.random.default_rng(seed)
    for _ in range(n):
        tt = t0 + d * r.random() ** 1.6
        x = hp(noise(0.03), 1800) * np.exp(-tvec(0.03) * 120)
        mix.add(x, tt, g * r.uniform(0.5, 1.0), r.uniform(-0.6, 0.6))

def leaves(t0, t1, rate=2.6, g=0.012, seed=0, pan=0.0):
    """footsteps in wet leaves"""
    t, k = t0, 0
    while t < t1:
        sfx.add(crunch(seed + k), t, g * (0.8 + 0.2 * (k % 2)), pan); t += 1 / rate; k += 1

def dmhit(t, g=0.06, d=0.3):
    music.add(stab(['D3', 'A3', 'D4', 'F4', 'A4'], d, 2800), t, g)

def boohit(t, g=1.0):
    """a jump-scare in the band: a stab, a crash, a slide up"""
    dmhit(t, 0.05 * g, 0.28)
    music.add(crash(1.0), t, 0.01 * g)

# ---- two original themes ----
# 1. "Spooky hop": D minor, 112 bpm, two beats a chord; pizzicato and glock, a little Halloween-ish but cute
SBEAT = 60 / 112
SPOOK = [('D5', .5), ('F5', .5), ('A5', .5), ('G#5', .5), ('A5', 1), ('D5', 1),
         ('E5', .5), ('F5', .5), ('G5', .5), ('F5', .5), ('E5', 1), ('A4', 1),
         ('D5', .5), ('F5', .5), ('A5', .5), ('C6', .5), ('A#5', 1), ('A5', 1),
         ('G5', .5), ('E5', .5), ('C#5', .5), ('E5', .5), ('D5', 2)]
SPOOK_CH = ['Dm', 'Dm', 'Gm', 'A', 'Dm', 'Bb', 'A', 'Dm']
# 2. "Brave": C major, 84 bpm, a chord a bar; small on a music box at first, then brass and strings
BBEAT = 60 / 84
BRAVE = [('G4', 1), ('C5', 1), ('E5', 1.5), ('D5', .5), ('D5', 1), ('G5', 2), ('F5', .5), ('E5', .5),
         ('E5', 1), ('A5', 1), ('G5', 1.5), ('E5', .5), ('F5', 2), ('E5', 1), ('D5', 1),
         ('G4', 1), ('C5', 1), ('E5', 1.5), ('G5', .5), ('G5', 1), ('B5', 1.5), ('A5', .5), ('G5', 1),
         ('A5', 1), ('F5', 1), ('D5', 1), ('G5', 1), ('C6', 2), ('G5', 1), ('E5', 1)]
BRAVE_CH = ['C', 'G', 'Am', 'F', 'C', 'Em', 'F', 'C']

def spook(t0, t1, **kw):
    kw.setdefault('lead', 'pizz')
    play2(SPOOK, SPOOK_CH, SBEAT, 2, t0, t1, **kw)

def brave(t0, t1, **kw):
    kw.setdefault('lead', 'box'); kw.setdefault('comp', False)
    play2(BRAVE, BRAVE_CH, BBEAT, 4, t0, t1, **kw)


# ---- Mr. Grumble's Garden: the flower pops, the mower, the party, a hundred people singing (badly) ----
def pop_fx(t, g=1.0, pan=0.0, note=None, sparkle_on=True):
    """somebody said thank you: a cork-pop, a leafy swish, and (sometimes) a little glock note"""
    sfx.add(pop(), t, 0.05 * g, pan)
    sfx.add(bp(noise(0.12), 1500, 5000) * np.exp(-tvec(0.12) * 30), t + 0.01, 0.012 * g, pan)
    if sparkle_on: sfx.add(sparkle(), t + 0.04, 0.006 * g, pan)
    if note: music.add(glock(midi(nm(note)), 0.9), t + 0.005, 0.03 * g, pan)

def pop_run(t0, n, dt, notes, g=1.0, seed=0, spread=0.6):
    r = np.random.default_rng(seed)
    for k in range(n):
        pop_fx(t0 + k * dt + r.uniform(-0.01, 0.01), g * r.uniform(0.7, 1.0), r.uniform(-spread, spread), notes[k % len(notes)], k % 3 == 0)

def mower_fx(d):
    """a little push mower: a buzzy two-stroke and grass (well, flowers) spraying"""
    t = tvec(d)
    f = 38 * (1 + 0.04 * np.sin(2 * np.pi * 1.3 * t))
    ph = np.cumsum(f) / SR
    x = np.sign(np.sin(2 * np.pi * ph)) * 0.5 + (2 * (ph * 2 % 1) - 1) * 0.3
    x = lp(x, 900) + bp(noise(d), 1800, 6000) * 0.25 * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))
    return fade(x / (np.abs(x).max() + 1e-9), 0.15, 0.25)

def hiss(d=0.6):
    t = tvec(d)
    return fade(bp(noise(d), 2500, 8000) * np.exp(-t * 4), 0.005, 0.1)

def swish(d=0.22):
    t = tvec(d); u = t / d
    return fade(bp(noise(d), 1200, 5000) * np.sin(np.pi * u) ** 2, 0.005, 0.03)

def clunk():
    """the big party lights switching on"""
    d = 0.4; t = tvec(d)
    x = ov(lp(noise(d), 300) * np.exp(-t * 25), np.sin(2 * np.pi * 70 * t) * np.exp(-t * 18) * 0.8, hp(noise(d), 3000) * np.exp(-t * 60) * 0.3)
    return fade(x / (np.abs(x).max() + 1e-9), 0.001, 0.05)

def blow(d=0.7):
    t = tvec(d); u = t / d
    return fade(bp(noise(d), 300, 2400) * np.sin(np.pi * u ** 0.6) ** 1.5, 0.02, 0.1)

def sniff():
    d = 0.35; t = tvec(d); u = t / d
    return fade(bp(noise(d), 1500, 6000) * np.sin(np.pi * u) ** 3, 0.01, 0.04)

def howl(d=1.4, f0=520):
    """the dog joins in: AWOOOO"""
    t = tvec(d); u = t / d
    f = f0 * (1 + 0.55 * np.sin(np.pi * np.clip(u * 1.3, 0, 1)) ** 0.7 - 0.25 * u) * (1 + 0.012 * np.sin(2 * np.pi * 5.8 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph) + 0.08 * bp(noise(d), 800, 3000)
    return fade(x * np.sin(np.pi * u) ** 0.5, 0.08, 0.25)

def sung(f, d, seed=0, vowel=(700, 1150)):
    """one note, sung on 'ah', by one not-very-good singer"""
    r = np.random.default_rng(seed)
    t = tvec(d)
    vib = 1 + 0.012 * np.sin(2 * np.pi * r.uniform(4.5, 6.2) * t + r.uniform(0, 6))
    scoop = 1 - 0.04 * np.exp(-t * 14)             # they slide up into it
    ph = 2 * np.pi * np.cumsum(f * vib * scoop) / SR
    x = sum(np.sin(h * ph) / h ** 1.1 for h in range(1, 9))
    x = bp(x, vowel[0] * 0.7, vowel[0] * 1.4) * 1.0 + bp(x, vowel[1] * 0.8, vowel[1] * 1.3) * 0.6 + lp(x, 400) * 0.4
    x += bp(noise(d), 900, 3500) * 0.04
    return fade(x * env_adsr(len(t), 0.06, 0.1, 0.85, 0.12), 0.02, 0.08)

HB = [('G4', .75), ('G4', .25), ('A4', 1), ('G4', 1), ('C5', 1), ('B4', 2),
      ('G4', .75), ('G4', .25), ('A4', 1), ('G4', 1), ('D5', 1), ('C5', 2)]
def bad_choir(t0, t1, beat=0.36, n=7, seed=3, mix=None):
    """a hundred neighbours singing Happy Birthday: out of tune, out of time, one of them very loud"""
    mix = mix or sfx; r = np.random.default_rng(seed)
    for s in range(n):
        cents = r.normal(0, 45) + (90 if s == 0 else 0)            # the loud one is a semitone sharp
        late = r.uniform(-0.05, 0.12); oct_ = 0.5 if s % 3 == 2 else 1.0
        vowel = [(700, 1150), (600, 1000), (750, 1250)][s % 3]
        t, k = t0 + late, 0
        while t < t1 - 0.1:
            n_, b = HB[k % len(HB)]
            d = b * beat * r.uniform(0.92, 1.1)
            f = midi(nm(n_)) * oct_ * 2 ** ((cents + r.normal(0, 25)) / 1200)
            mix.add(sung(f, min(d * 1.05, 1.2), seed * 100 + s * 13 + k, vowel), t, (0.016 if s else 0.024) * r.uniform(0.7, 1.0), r.uniform(-0.6, 0.6))
            t += d; k += 1

def kid_scream():
    return ov(voice("Aaah!", 'af_sky', 330, 1.18, 1.1) * 0.8, pad_to(voice("Run!", 'am_puck', 300, 1.18, 1.1) * 0.7, 0.9, 0.25))

def mail_whistle(t0, t1, g=1.0):
    """the mailman whistling the garden tune, walking up the path"""
    t, k = t0, 0
    while t < t1 - 0.05:
        n_, b = GARDEN[k % len(GARDEN)]
        d = b * GBEAT * 1.05; dd = d * 0.92; tt = tvec(dd); f = midi(nm(n_))
        x = np.sin(2 * np.pi * f * tt + 0.004 * f * np.sin(2 * np.pi * 5.5 * tt) / 5.5) + 0.12 * bp(noise(dd), f, f * 2.2)
        sfx.add(fade(x, 0.03, 0.05), t, 0.012 * g, 0.2)
        t += d; k += 1

# ---- three original themes ----
# 1. "Garden": G major, 116 bpm, a chord a bar; bouncy, for the town where everyone says thank you
GBEAT = 60 / 116
GARDEN = [('D5', .5), ('B4', .5), ('G4', .5), ('B4', .5), ('D5', 1), ('G5', 1),
          ('E5', .5), ('G5', .5), ('E5', .5), ('C5', .5), ('D5', 2),
          ('C5', .5), ('D5', .5), ('E5', .5), ('F#5', .5), ('A5', 1), ('F#5', 1),
          ('G5', 1), ('D5', 1), ('B4', 2),
          ('B4', .5), ('E5', .5), ('G5', .5), ('E5', .5), ('B5', 1), ('G5', 1),
          ('A5', .5), ('G5', .5), ('E5', .5), ('C5', .5), ('E5', 1), ('G5', 1),
          ('F#5', .5), ('E5', .5), ('D5', .5), ('C5', .5), ('A4', 1), ('F#5', 1),
          ('G5', 2), ('G4', 2)]
GARDEN_CH = ['G', 'C', 'D7', 'G', 'Em', 'C', 'D7', 'G']
# 2. "Grump": D minor, 92 bpm, a waddling bassoon for Mr. Grumble
UBEAT = 60 / 92
GRUMP = [('D4', 1), ('A3', 1), ('D4', 1), ('F4', 1), ('E4', 1.5), ('D4', .5), ('C#4', 2),
         ('D4', 1), ('F4', 1), ('A4', 1), ('G4', .5), ('F4', .5), ('E4', 1), ('C#4', 1), ('D4', 2)]
GRUMP_CH = ['Dm', 'Gm', 'Dm', 'A7']
# 3. "Harold": F major, 72 bpm; the tender one (music box, then piano and strings)
HBEAT = 60 / 72
HAROLD = [('A4', 1), ('C5', 1), ('F5', 1.5), ('E5', .5), ('D5', 1), ('F5', 1), ('A5', 2),
          ('G5', 1), ('F5', 1), ('D5', 1.5), ('C5', .5), ('C5', 1), ('E5', 1), ('G5', 2),
          ('A5', 1), ('G5', 1), ('F5', 1.5), ('C5', .5), ('E5', 1), ('A5', 1), ('C6', 2),
          ('A#5', 1), ('A5', 1), ('G5', 1), ('F5', .5), ('D5', .5), ('C5', 1), ('E5', 1), ('F5', 2)]
HAROLD_CH = ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb', 'C']

def garden(t0, t1, **kw):
    kw.setdefault('lead', 'glock')
    play2(GARDEN, GARDEN_CH, GBEAT, 4, t0, t1, **kw)

def grump(t0, t1, **kw):
    kw.setdefault('lead', 'reed'); kw.setdefault('comp', False)
    play2(GRUMP, GRUMP_CH, UBEAT, 4, t0, t1, **kw)

def harold(t0, t1, **kw):
    kw.setdefault('lead', 'box'); kw.setdefault('comp', False)
    play2(HAROLD, HAROLD_CH, HBEAT, 4, t0, t1, **kw)

def grumphit(t, g=1.0):
    """a grumpy low brass 'bwomp' (Hmph.)"""
    music.add(stab(['D2', 'A2', 'D3', 'F3'], 0.32, 1400), t, 0.05 * g)
    music.add(womp(73.4, 0.5, 0.85), t + 0.02, 0.03 * g)

# ================= Part 31: Ruby's Drawings =================
# 1. "Crayon": C major, 116 bpm, bouncy; the town where every drawing comes to life
CBEAT = 60 / 116
CRAYON = [('E5', .5), ('G5', .5), ('C6', 1), ('B5', .5), ('A5', .5), ('G5', 1),
          ('E5', .5), ('F5', .5), ('G5', .5), ('E5', .5), ('D5', 2),
          ('D5', .5), ('F5', .5), ('B5', 1), ('A5', .5), ('G5', .5), ('F5', 1),
          ('D5', .5), ('E5', .5), ('F5', .5), ('D5', .5), ('C5', 2),
          ('A5', .5), ('A5', .5), ('A5', .5), ('G5', .5), ('F5', 1), ('A5', 1),
          ('G5', .5), ('G5', .5), ('G5', .5), ('F5', .5), ('E5', 1), ('G5', 1),
          ('F5', .5), ('E5', .5), ('D5', .5), ('E5', .5), ('F5', .5), ('A5', .5), ('G5', 1),
          ('C6', 1), ('G5', 1), ('C5', 2)]
CRAYON_CH = ['C', 'G', 'G', 'C', 'F', 'C', 'G', 'C']
# 2. "Rampage": D minor, 138 bpm, a stomping brass march for the T-rex
RBEAT = 60 / 138
RAMPAGE = [('D4', 1), ('D4', .5), ('F4', .5), ('A4', 1), ('D4', 1),
           ('C#4', 1), ('C#4', .5), ('E4', .5), ('A4', 1), ('C#4', 1),
           ('D4', 1), ('F4', .5), ('A4', .5), ('D5', 1), ('C5', .5), ('A#4', .5),
           ('A4', 1), ('G4', .5), ('E4', .5), ('D4', 2)]
RAMPAGE_CH = ['Dm', 'A7', 'Gm', 'A7']
# 3. "Lullaby": F major, 76 bpm, the tender one (music box, then piano and strings)
LBEAT = 60 / 76
LULL = [('C5', 1), ('F5', 1), ('A5', 1), ('G5', .5), ('F5', .5), ('G5', 2), ('C5', 2),
        ('D5', 1), ('G5', 1), ('A#5', 1), ('A5', .5), ('G5', .5), ('A5', 2), ('F5', 2),
        ('F5', 1), ('A5', 1), ('C6', 1.5), ('A#5', .5), ('A5', 1), ('G5', 1), ('F5', 1), ('D5', 1),
        ('C5', 1), ('E5', 1), ('G5', 1), ('A#5', 1), ('A5', 2), ('F5', 2)]
LULL_CH = ['F', 'C', 'Gm', 'F', 'F', 'Dm', 'C7', 'F']

def crayon(t0, t1, **kw):
    kw.setdefault('lead', 'glock')
    play2(CRAYON, CRAYON_CH, CBEAT, 4, t0, t1, **kw)

def rampage(t0, t1, **kw):
    kw.setdefault('lead', 'brass'); kw.setdefault('comp', False)
    play2(RAMPAGE, RAMPAGE_CH, RBEAT, 4, t0, t1, **kw)

def lull(t0, t1, **kw):
    kw.setdefault('lead', 'box'); kw.setdefault('comp', False)
    play2(LULL, LULL_CH, LBEAT, 4, t0, t1, **kw)

# ---- paper and crayons ----
def peel(seed=0, k=1.0):
    """a drawing peeling up off its paper: a papery rip-swish"""
    return ov(rustle(0.55, seed) * 0.8, sweep_noise(0.45, 700 * k, 3200 * k, 3.0, seed) * 0.45)

def flutter_paper(d=1.6, seed=0, n=14):
    """sheets of paper falling: lots of little flaps"""
    r = np.random.default_rng(seed); out = np.zeros(secs(d))
    for i in range(n):
        x = rustle(r.uniform(0.18, 0.4), int(r.integers(0, 999))) * r.uniform(0.3, 1.0)
        s = secs(r.uniform(0, d - 0.45)); out[s:s + len(x)] += x[:len(out) - s]
    return fade(out / (np.abs(out).max() + 1e-9), 0.05, 0.3)

def marker(d, seed=0):
    """a fat marker squeaking across paper"""
    r = np.random.default_rng(seed); out = np.zeros(secs(d)); t = 0.0
    while t < d - 0.15:
        dd = r.uniform(0.1, 0.22); x = squeak(r.uniform(1300, 2100), dd) * 0.5 + scribble(dd, int(r.integers(0, 99))) * 0.5
        s = secs(t); out[s:s + len(x)] += x[:len(out) - s]; t += dd + r.uniform(0.0, 0.05)
    return fade(out / (np.abs(out).max() + 1e-9), 0.02, 0.05)

def pencil_scratch(d, seed=0):
    """a pencil, fast and sure"""
    return hp(scribble(d, seed), 2500)

def tada(t, g=1.0):
    for i, nn in enumerate(['C6', 'E6', 'G6', 'C7']): music.add(glock(midi(nm(nn)), 1.0), t + i * 0.06, 0.03 * g, -0.3 + 0.2 * i)

def zoom(d=1.2):
    """a rocket skateboard: a fizzing burn with a whoosh"""
    t = tvec(d)
    x = bp(noise(d), 500, 4000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 29 * t))) * (1 - np.exp(-t * 20)) * np.exp(-t * 1.2)
    return ov(fade(x / (np.abs(x).max() + 1e-9), 0.01, 0.2), whoosh(0.6) * 0.6, engine(d, 62) * 0.35)

def fly_buzz(d=0.5, f0=210):
    """a scribble of a bird, buzzing like a fly"""
    t = tvec(d)
    f = f0 * (1 + 0.08 * np.sin(2 * np.pi * 7 * t)) * (1 + 0.15 * np.sin(2 * np.pi * 1.3 * t))
    ph = np.cumsum(f) / SR
    x = bp((2 * (ph % 1) - 1) + 0.3 * np.sign(np.sin(2 * np.pi * 2 * ph)), 300, 3000)
    return fade(x / (np.abs(x).max() + 1e-9) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)), 0.03, 0.08)

def tweet(seed=0):
    return ov(glide(2300, 3400, 0.09) * 0.7, pad_to(glide(2500, 3600, 0.08) * 0.6, 0.25, 0.12))

def roll(d=1.0):
    """a paper cat rolling like a wheel: a soft rumbly patter"""
    t = tvec(d)
    x = lp(noise(d), 600) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 6 * t))) + rustle(d, 3) * 0.3
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.1)

def trex_roar(d=1.4, seed=0):
    """a cartoon T-rex: a big low growl, a higher bellow on top, a rumble under it"""
    return ov(roar(d, seed, 0.6), roar(d * 0.9, seed + 1, 1.5) * 0.45, lp(noise(d), 120) * np.exp(-tvec(d) * 2) * 0.5)

def stomp_fx(t, g=1.0, seed=0):
    sfx.add(big_step(seed, 0.8), t, 0.055 * g)
    music.add(timp(49, 0.8), t, 0.03 * g)

def chomp(seed=0):
    """CHOMP: a snap of big paper teeth"""
    d = 0.18; t = tvec(d)
    return ov(soft_kick(0.16, 320, 110) * 0.8, hp(noise(d), 1200) * np.exp(-t * 45) * 0.6, knock(True, seed) * 0.35)

def munch(d=0.9, seed=0):
    r = np.random.default_rng(seed); out = np.zeros(secs(d)); t = 0.0
    while t < d - 0.1:
        x = ov(crunch(int(r.integers(0, 99))) * 0.5, chomp(int(r.integers(0, 99))) * 0.4)
        s = secs(t); out[s:s + len(x)] += x[:len(out) - s]; t += r.uniform(0.11, 0.17)
    return fade(out / (np.abs(out).max() + 1e-9), 0.01, 0.1)

def big_pop():
    d = 0.4; t = tvec(d)
    return ov(soft_kick(0.3, 240, 60), hp(noise(d), 700) * np.exp(-t * 30) * 0.9)

def deflate(d=1.4):
    """a bouncy castle sighing flat"""
    t = tvec(d)
    return ov(hiss(d) * 0.6, slide_whistle(700, 220, d) * 0.35 * np.exp(-t * 0.8))

def car_crunch(seed=0):
    d = 0.9; t = tvec(d)
    metal = bp(noise(d), 400, 3500) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 13 * t))) * np.exp(-t * 4)
    return ov(soft_kick(0.5, 90, 38), metal / (np.abs(metal).max() + 1e-9) * 0.8, clank(seed) * 0.4)

def glass_tinkle(d=0.9, seed=0):
    r = np.random.default_rng(seed); out = np.zeros(secs(d))
    for i in range(10):
        x = glass_knock(int(r.integers(0, 99))) * r.uniform(0.3, 1.0)
        s = secs(r.uniform(0, d - 0.2)); out[s:s + len(x)] += x[:len(out) - s]
    return out / (np.abs(out).max() + 1e-9)

def car_alarm(d=1.6):
    t = tvec(d); f = 900 + 500 * (np.sin(2 * np.pi * 3.2 * t) > 0)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5
    return fade(lp(x, 2500), 0.01, 0.1)

def clang(f=180):
    return ov(bell(f, 1.3, partials=((1, 1.0, 2.5), (2.32, 0.7, 3.5), (3.7, 0.5, 5), (5.1, 0.3, 7))) * 0.7, knock(True, 2) * 0.5, soft_kick(0.25, 110, 50) * 0.5)

def fall_whistle(d=0.9, f0=1800, f1=600):
    return slide_whistle(f0, f1, d) * 0.8

def ptoo():
    return ov(blow(0.18) * 0.8, pad_to(plop(3) * 0.6, 0.25, 0.05))

def stretch(d=1.8):
    """noodle arms going on... and on: a long rubbery slide up"""
    t = tvec(d); f = 220 * (4.0 ** (t / d)) * (1 + 0.03 * np.sin(2 * np.pi * 7 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph)
    return fade(x / 1.45, 0.05, 0.15)

def wobble(d=0.6, f=180):
    """noodle arms wiggling"""
    t = tvec(d); ff = f * (1 + 0.35 * np.sin(2 * np.pi * 8 * t))
    x = np.sin(2 * np.pi * np.cumsum(ff) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(ff) / SR)
    return fade(x * np.exp(-t * 2.2) / 1.3, 0.01, 0.06)

def rumble_purr(d):
    """a big happy T-rex, purring like a cat"""
    t = tvec(d)
    x = lp(noise(d), 160) * (0.55 + 0.45 * np.sin(2 * np.pi * 24 * t)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.6 * t))
    return fade(x / (np.abs(x).max() + 1e-9), 0.3, 0.4)

SCREAMS = [("Aaah!", 'af_sky', 330, 1.18), ("Run!", 'am_puck', 290, 1.18), ("Help!", 'af_bella', 280, 1.12), ("Aaah!", 'am_liam', 240, 1.14),
           ("It's alive!", 'af_nicole', 260, 1.1), ("Aaah!", 'am_michael', 170, 1.0)]
FAIR = ["Look at that one!", "So pretty!", "Who drew this?", "Ooh, a dragon!", "I want cotton candy!", "Mom, look!",
        "That's amazing!", "Can we ride the wheel?", "Ha, that's funny.", "Nice colors!"]

# ---- new sounds for this one ----
def hat(open_=False):
    d = 0.2 if open_ else 0.05
    return hp(noise(d), 7000) * np.exp(-tvec(d) * (13 if open_ else 70))

def synth(f, d):
    t = tvec(d)
    x = 0.45 * saw(f, d) + 0.45 * saw(f, d, 0.007) + 0.35 * np.sin(2 * np.pi * f / 2 * t)
    x = lp(x, 2800, 2)
    return x * env_adsr(len(x), 0.008, 0.12, 0.65, 0.06)

def guitar(names, d=0.8, seed=0):
    x = np.zeros(secs(d + 0.12))
    for j, n in enumerate(names):
        s = secs(0.011 * j); p = pluck(midi(nm(n)), d, 0.85, seed=seed + j)
        m = min(len(p), len(x) - s); x[s:s + m] += p[:m]
    return lp(np.tanh(x * 5) * 0.6, 3400)

def servo(d=0.16, f0=380, f1=620):
    t = tvec(d); f = f0 + (f1 - f0) * t / d
    x = 0.3 * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) + 0.4 * bp(noise(d), 900, 2600)
    return fade(lp(x, 3200), 0.004, 0.04)

def feedback(d=0.7, f=2650):
    t = tvec(d)
    return np.sin(2 * np.pi * f * t) * np.minimum(1, t / (d * 0.6)) * np.exp(-np.maximum(0, t - d * 0.6) * 14)

def muffled(text, v='af_sarah', f0=330, seed=0):
    """a scream into a pillow: the voice, squashed and low-passed, a little grit"""
    x = voice(text, v, f0=f0, formant=1.05, speed=0.95)
    x = lp(np.tanh(x * 3.0), 650, 2)
    return x / (np.abs(x).max() + 1e-9)

def flop(seed=0):
    return lp(noise(0.12), 500 + 80 * seed) * np.exp(-tvec(0.12) * 30)

def spot_thunk():
    x = np.zeros(secs(1.6))
    k = clunk(); x[:len(k)] += k * 1.2
    b = bang(3); x[:len(b)] += b * 0.6
    t = tvec(1.6); x += 0.12 * np.sin(2 * np.pi * 100 * t) * np.exp(-t * 1.5) + 0.05 * np.sin(2 * np.pi * 200 * t) * np.exp(-t * 2.5)
    return x

# ---- new sounds for this one ----
def blub_talk(d, seed=0):
    """a goldfish ranting: bubbly little vowels, wobbling"""
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n); t = 0.0
    while t < d - 0.12:
        dd = r.uniform(0.07, 0.16); tt = tvec(dd); f0 = r.uniform(380, 620)
        f = f0 * (1 + 0.35 * np.sin(np.pi * tt / dd))
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / dd) ** 1.5
        s = bp(s + 0.15 * noise(dd), 250, 2600)
        a = secs(t); x[a:a + len(s)] += s[:n - a] * r.uniform(0.5, 1.0)
        t += dd + r.uniform(0.01, 0.06)
    return fade(x / (np.abs(x).max() + 1e-9), 0.01, 0.05)

def blub():
    """one big bubble: BLUB"""
    d = 0.3; t = tvec(d)
    f = 180 * (1 + 2.2 * (t / d) ** 1.4)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.6
    return fade(x, 0.005, 0.05)

def chime(n=12, f=1318.5, gap=0.42):
    """the kitchen clock striking midnight (just the first strokes; the shot cuts)"""
    x = np.zeros(secs(gap * n + 2.0))
    for i in range(n):
        b = bell(f if i % 2 == 0 else f * 0.84, 1.6) * 0.6; s = secs(i * gap); x[s:s + len(b)] += b[:len(x) - s]
    return x

def tail_thumps(d, rate=4.5, seed=0):
    """a tail going thump-thump-thump on a bed"""
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n); t = 0.0
    while t < d - 0.1:
        c = ov(soft_kick(0.12, 120, 60) * 0.7, lp(noise(0.06), 900) * np.exp(-tvec(0.06) * 60) * 0.4) * r.uniform(0.6, 1.0)
        s = secs(t); x[s:s + len(c)] += c[:n - s]
        t += 1 / rate * r.uniform(0.85, 1.15)
    return x

def steam(d=1.4):
    """steam out of my ears: a kettle hiss that rises to a little whistle"""
    t = tvec(d); u = t / d
    x = hp(noise(d), 2500) * (0.3 + 0.7 * u) * 0.6
    f = 1800 + 900 * u
    x += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip((u - 0.45) * 2, 0, 1) * 0.35
    return fade(x, 0.1, 0.15)

def bed_creak(seed=0):
    return creak(0.45, seed) * 0.8

def scrabble(d, seed=0):
    """claws scrabbling on a wooden floor"""
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n); t = 0.0
    while t < d - 0.03:
        c = hp(noise(0.018), 2500) * np.exp(-tvec(0.018) * 220) * r.uniform(0.3, 1.0)
        s = secs(t); x[s:s + len(c)] += c[:n - s]
        t += r.uniform(0.025, 0.07)
    return x


# ================= Part 36: new sounds =================
def chirp(seed=0):
    """one lonely cricket in the long quiet"""
    r = np.random.default_rng(seed); out = np.zeros(secs(0.5))
    for k in range(3):
        d = 0.05; t = tvec(d); f = 4300 + r.uniform(-80, 80)
        x = np.sin(2 * np.pi * f * t) * np.abs(np.sin(2 * np.pi * 60 * t)) * np.exp(-t * 30)
        i = secs(k * 0.075); out[i:i + len(x)] += x
    return fade(out, 0.002, 0.05)

def rock_creak(seed=0):
    """the rocking chair on the porch boards"""
    return ov(creak(0.45, seed) * 0.7, lp(noise(0.45), 400) * np.exp(-tvec(0.45) * 8) * 0.25)

def sip(seed=0):
    d = 0.55; t = tvec(d)
    x = bp(noise(d), 700, 3200) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 7 * t))) * np.exp(-t * 3)
    return fade(x / (np.abs(x).max() + 1e-9), 0.03, 0.1)

def clatter(seed=0):
    """a wooden cane bouncing on the path"""
    out = np.zeros(secs(0.9)); r = np.random.default_rng(seed); t0 = 0.0
    for k in range(5):
        x = knock(True, int(r.integers(0, 99))) * (0.8 ** k)
        i = secs(t0); out[i:i + len(x)] += x[:len(out) - i]
        t0 += 0.16 * (0.75 ** k)
    return out

def swing_squeak(seed=0):
    d = 0.4; t = tvec(d); f = 1250 + 250 * np.sin(np.pi * t / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2
    return fade(x * 0.6 + bp(noise(d), 1000, 3000) * 0.1, 0.02, 0.06)

def board_roll(d, seed=0):
    """skateboard wheels on the concrete: a gritty rumble with the joints clicking past"""
    t = tvec(d)
    x = lp(noise(d), 900) * 0.7 + bp(noise(d), 1500, 4000) * 0.12
    for k in range(int(d * 3)):
        i = secs(k / 3 + 0.1)
        if i < len(x) - 400: x[i:i + 400] += knock(False, k)[:400] * 0.4
    return fade(x / (np.abs(x).max() + 1e-9), 0.08, 0.12)

def clack(seed=0):
    """the board's tail on the ramp / the board flipping"""
    return ov(knock(True, seed) * 0.8, hp(noise(0.05), 2000) * np.exp(-tvec(0.05) * 80) * 0.5)

def shovel(seed=0):
    """a trowel into dry dirt, then the dirt going"""
    r = np.random.default_rng(seed)
    a = bp(noise(0.12), 300, 2400) * np.exp(-tvec(0.12) * 30)
    b = rustle(0.35, int(r.integers(0, 99))) * 0.6
    return ov(a, pad_to(b, 0.5, 0.1), crunch(seed) * 0.5)

def lid_creak():
    return ov(creak(0.6, 7) * 0.6, pad_to(knock(False, 5) * 0.3, 0.7, 0.55))

def shiver(d=1.3, seed=0):
    """brrrr: teeth chattering"""
    out = np.zeros(secs(d)); t = 0.0; k = 0
    while t < d - 0.05:
        x = knock(False, seed + k)[:secs(0.03)] * 0.6
        i = secs(t); out[i:i + len(x)] += x; t += 0.055; k += 1
    return fade(out, 0.02, 0.1)

# ---- three original themes ----
# 1. "Kid Again": G major, 132 bpm, a chord every two beats
KBEAT = 60 / 132
KID = [('D5', .5), ('G5', .5), ('B5', .5), ('G5', .5), ('A5', 1), ('F#5', 1),
       ('E5', .5), ('G5', .5), ('C6', .5), ('B5', .5), ('A5', 1), ('D5', 1),
       ('B4', .5), ('D5', .5), ('G5', .5), ('F#5', .5), ('E5', .5), ('D5', .5), ('C5', .5), ('B4', .5),
       ('A4', .5), ('B4', .5), ('C5', .5), ('D5', .5), ('G5', 2)]
KID_CH = ['G', 'D', 'C', 'D7', 'G', 'C', 'D7', 'G']
# 2. "Shanty": A minor, 120 bpm, a chord every two beats; a tin whistle jig for the ship
SHBEAT = 60 / 120
SHANTY = [('E5', .5), ('A5', .5), ('A5', .5), ('B5', .5), ('C6', 1), ('A5', 1),
          ('G5', .5), ('E5', .5), ('G5', .5), ('A5', .5), ('B5', 1), ('G5', 1),
          ('E5', .5), ('A5', .5), ('A5', .5), ('B5', .5), ('C6', .5), ('D6', .5), ('E6', 1),
          ('D6', .5), ('C6', .5), ('B5', .5), ('G5', .5), ('A5', 2)]
SHANTY_CH = ['Am', 'Am', 'G', 'G', 'Am', 'C', 'G', 'Am']
# 3. "Best Friend": D major, 74 bpm, a chord a bar
FBEAT = 60 / 74
FRIEND = [('F#5', 1), ('A5', 1), ('D6', 1.5), ('C#6', .5), ('B5', 2), ('A5', 2),
          ('G5', 1), ('B5', 1), ('A5', 1.5), ('F#5', .5), ('E5', 4),
          ('F#5', 1), ('A5', 1), ('D6', 1.5), ('E6', .5), ('F#6', 2), ('E6', 1), ('D6', 1),
          ('B5', 1), ('C#6', 1), ('E6', 1.5), ('C#6', .5), ('D6', 4)]
FRIEND_CH = ['D', 'Bm', 'G', 'A', 'D', 'Bm', 'A', 'D']

def kid(t0, t1, **kw):
    kw.setdefault('lead', 'glock')
    play2(KID, KID_CH, KBEAT, 2, t0, t1, **kw)

def shanty(t0, t1, **kw):
    kw.setdefault('lead', 'whistle')
    play2(SHANTY, SHANTY_CH, SHBEAT, 2, t0, t1, **kw)

def friend(t0, t1, **kw):
    kw.setdefault('lead', 'piano'); kw.setdefault('comp', False)
    play2(FRIEND, FRIEND_CH, FBEAT, 4, t0, t1, **kw)

KV = ('am_fenrir', 236, 1.13, 1.1)       # kid Grandpa's little extras
def kidpa(text, t, g=0.014, pan=0.0):
    sfx.add(voice(text, KV[0], KV[1], KV[2], KV[3]), t, g, pan)

# ---- the picture's timeline (matches ep/grandpa/shots.js) ----
tP1 = w('l01', 11); tP2 = w('l01', 13); PLAY0 = w('l01', 15) - 0.1
PORCH0 = ls('l02') - 0.12; NOT0 = w('l02', 5) - 0.1
G0 = ls('g0') - 0.12; ASK0 = ls('l03') - 0.12; M0 = ls('m0') - 0.1
QUIET0 = ls('l04') - 0.15; tChirp = w('l04', 5)
G1 = ls('g1') - 0.15; tHat = w('g1', 4)
MORN0 = ls('l05') - 0.15; tOpen = w('l05', 3) + 0.05; GLASS0 = w('l05', 8) - 0.1; tGlint = w('l05', 11)
J0 = ls('j0') - 0.1; tLeap = J0 + 0.55
RUN0 = ls('l06') - 0.1
SK0 = w('l06', 6) + 0.2; tLip = w('l07', 3) - 0.15; tLand = tLip + 0.7; tWow = w('l07', 6)
ICE0 = ls('l08') - 0.1; tYum = w('l08', 2); tChomp = w('l08', 6)
FRZ0 = ls('j1') - 0.1
SHIP0 = ls('l09') - 0.12; WHEEL0 = w('l09', 5) - 0.1; tArr = w('l09', 8)
J2 = ls('j2') - 0.1; tJump = ls('j2') + 1.0
SUN0 = ls('l10') - 0.15; UP0 = w('l10', 2) - 0.1; OAK0 = w('l10', 8) - 0.1
DIG0 = ls('l11'); tClunk = w('l11', 7)
J3 = ls('j3') - 0.1; tFriend = w('j3', 9); NEVER0 = w('j3', 11) - 0.05
LID0 = ls('l12') - 0.12; tLid = LID0 + 0.25; NOTE0 = w('l12', 5) - 0.1
L13 = ls('l13') - 0.15
DOWN0 = ls('l14') - 0.15; tOld = w('l14', 4)
G2 = ls('g2') - 0.15
L15 = ls('l15') - 0.15; tPocket = w('l15', 6)
NEXT0 = w('l15', 7) - 0.1; tP3 = w('l15', 9); CAP0 = w('l15', 10) - 0.1

# ================= music =================
# KID AGAIN DAY: "Kid Again" on glock with claps; a stab on each POOF; bigger for the swing and the slide
music.add(reverse_swell(0.8), 0.05, 0.01)
kid(0.05, PORCH0, gain=0.08, lead='glock', drums='clap')
kid(0.05, PORCH0, gain=0.035, lead='pizz', bass=False, comp=False)
for t in (tP1, tP2): music.add(stab(['G4', 'B4', 'D5', 'G5'], 0.25, 3400), t + 0.02, 0.028)
kid(PLAY0 + 0.05, PORCH0, gain=0.03, lead='brass', bass=False, comp=False, start=8)
# the porch: "Best Friend", very small, on music box (he never did it); a low held chord under "What's the point?"
music.add(tape_stop(0.35), PORCH0 - 0.05, 0.02)
friend(PORCH0 + 0.25, ASK0, gain=0.045, lead='box', bass=False, tempo=0.9)
held(['D3', 'A3', 'F#4'], G0, ASK0 + 0.3, gain=0.012, cutoff=650, a=0.8)
# "So this year, I asked him.": the piano takes it; then the long quiet (a held note and nothing)
friend(ASK0 + 0.05, QUIET0 + 0.2, gain=0.055, lead='piano', bass=False, start=8, tempo=0.95)
dip(music, QUIET0 + 0.1, G1, 0.0, 0.3)
held(['A3', 'E4'], QUIET0 + 0.3, G1 + 0.2, gain=0.006, cutoff=500, a=1.0)
# "Can I be... the pirate captain?": a swell, then the shanty bursts in (one bar), then the morning
music.add(riser(tHat - G1, 300, 2400), G1, 0.008)
music.add(stab(['A3', 'E4', 'A4', 'C5'], 0.35, 3000), tHat + 0.02, 0.04); music.add(timp(110, 0.8), tHat + 0.02, 0.035)
shanty(tHat + 0.1, MORN0, gain=0.07, lead='whistle', drums='clap')
# the next morning: "Kid Again" small; TA-DA; the glint
kid(MORN0 + 0.05, tOpen, gain=0.05, lead='glock', drums='light', bass=False)
tada(tOpen + 0.1, 1.2)
music.add(stab(['G4', 'B4', 'D5', 'G5'], 0.3, 3400), tOpen + 0.08, 0.035)
kid(tOpen + 0.5, J0, gain=0.06, lead='glock', drums='light', start=8)
# the race: "Kid Again", fast and full; the kickflip: a riser, a cut, a stab on the landing
kid(J0 + 0.05, tLip - 0.1, gain=0.085, lead='glock', drums='full', tempo=1.12)
kid(J0 + 0.05, tLip - 0.1, gain=0.035, lead='brass', bass=False, comp=False, tempo=1.12)
music.add(riser(tLip - SK0, 300, 2600), SK0, 0.008)
dip(music, tLip - 0.1, tLand, 0.0, 0.05)
music.add(stab(['G4', 'B4', 'D5', 'G5'], 0.35, 3600), tLand + 0.02, 0.045); music.add(timp(98, 0.8), tLand + 0.02, 0.04)
kid(tLand + 0.1, ICE0, gain=0.08, lead='glock', drums='clap', start=8)
# the ice cream truck: its tinny tune, with the theme on pizzicato; brain freeze: a wobble and the theme too fast
ice_jingle(ICE0 + 0.05, FRZ0, 0.022)
kid(ICE0 + 0.05, FRZ0, gain=0.045, lead='pizz', drums='light', comp=False)
music.add(slide_whistle(1400, 500, 0.45), FRZ0 + 0.05, 0.012)
kid(FRZ0 + 0.4, SHIP0, gain=0.05, lead='glock', tempo=1.3, comp=False)
# the pirate ship: "Shanty" on the tin whistle, full
music.add(stab(['A3', 'E4', 'A4', 'C5'], 0.3, 3000), SHIP0 + 0.02, 0.035)
shanty(SHIP0 + 0.05, tJump, gain=0.085, lead='whistle', drums='full')
shanty(SHIP0 + 0.05, tJump, gain=0.035, lead='pizz', bass=False, comp=False)
music.add(slide_whistle(1600, 400, 0.6), tJump, 0.015)
shanty(tJump + 0.5, SUN0, gain=0.06, lead='whistle', drums='clap', start=8)
# sunset: "Best Friend" on piano and strings; the oak: a harp; the digging: it walks along
music.add(reverse_swell(0.7), SUN0 - 0.4, 0.012)
friend(SUN0 + 0.1, J3, gain=0.07, lead='piano', strings_on=True, tempo=1.0)
harp_gliss(OAK0 + 0.1, ['D5', 'F#5', 'A5', 'D6', 'F#6', 'A6'], 0.07, 0.012)
music.add(stab(['D3', 'A3', 'D4'], 0.4, 1200), tClunk + 0.02, 0.03)
# "I buried this when I was ten. For my best friend.": music box alone, then strings on "best friend";
# "I just never found one.": everything drops away but a held note
friend(J3 + 0.05, tFriend, gain=0.06, lead='box', bass=False, start=16)
held(['B2', 'F#3', 'D4'], tFriend - 0.1, NEVER0 + 0.2, gain=0.016, cutoff=900, a=0.6)
dip(music, NEVER0, LID0, 0.25, 0.3)
held(['G2', 'D3', 'B3'], NEVER0, LID0 + 0.2, gain=0.012, cutoff=700, a=0.6)
# the lid: the marble glows (a shimmer and a harp); the note; "To my best friend, whoever you are.": full strings
music.add(shimmer(2.0, 1760), tLid + 0.2, 0.012)
harp_gliss(tLid + 0.3, ['A5', 'D6', 'F#6', 'A6', 'D7'], 0.06, 0.012)
friend(LID0 + 0.1, DOWN0, gain=0.07, lead='piano', strings_on=True, start=24, tempo=0.95)
friend(L13 + 0.05, DOWN0, gain=0.03, lead='box', bass=False, start=0, tempo=0.95)
# the sun goes down: a shimmer falling; he's old again (softly); "Guess I found you.": piano alone; the marble: box
dip(music, DOWN0 + 0.1, G2, 0.2, 0.4)
music.add(shimmer(2.4, 1046), tOld + 0.05, 0.012)
friend(G2 + 0.05, NEXT0, gain=0.07, lead='piano', strings_on=True, start=0, tempo=0.9)
music.add(glock(midi(nm('A6')), 1.2), tPocket + 0.2, 0.02)
# next year: a riser; POOF; "Kid Again" with brass, full, to the end
music.add(riser(tP3 - NEXT0, 300, 2800), NEXT0, 0.01)
dip(music, tP3 - 0.05, tP3 + 0.1, 0.0, 0.05)
music.add(stab(['G4', 'B4', 'D5', 'G5'], 0.4, 3600), tP3 + 0.05, 0.05); music.add(timp(98, 1.0), tP3 + 0.05, 0.045)
kid(tP3 + 0.15, D + 0.5, gain=0.09, lead='glock', drums='full')
kid(tP3 + 0.15, D + 0.5, gain=0.04, lead='brass', bass=False, comp=False)
shanty(CAP0 + 0.6, D + 0.5, gain=0.03, lead='whistle', bass=False, comp=False, start=0, tempo=1.1)
music.add(stab(['G4', 'B4', 'D5', 'G5'], 0.6, 3600), D - 0.9, 0.04); music.add(timp(98, 1.2), D - 0.9, 0.04)

# ================= ambience =================
amb.add(walla(PORCH0, 3, 10), 0.0, 0.01)
amb.add(birds(PORCH0, 2), 0.0, 0.012)
amb.add(birds(MORN0 - PORCH0, 4), PORCH0, 0.012)
amb.add(birds(J0 - MORN0, 5), MORN0, 0.016)
amb.add(birds(SUN0 - J0, 6), J0, 0.01)
amb.add(walla(SUN0 - RUN0, 7, 10), RUN0, 0.008)
amb.add(wind(DOWN0 - SUN0 + 0.5, 420), SUN0, 0.01)
amb.add(birds(DOWN0 - SUN0, 8), SUN0, 0.006)
amb.add(crickets(NEXT0 - DOWN0 + 0.3, 9), DOWN0, 0.008)
amb.add(walla(D - NEXT0, 11, 10), NEXT0, 0.01)
amb.add(birds(D - NEXT0, 12), NEXT0, 0.01)

# ================= sound effects =================
# 1-3. KID AGAIN DAY: kids at the gate; POOF (her cane goes flying), POOF; the kids cheer
crowd([("Yay!", 'af_sky', 300, 1.14), ("Woo!", 'am_puck', 250, 1.14)], 0.6, 0.005, 0.2)
poof_fx(tP1, 1.0, -0.2, 1, woo=False); sfx.add(clatter(1), tP1 + 0.3, 0.02, -0.3)
poof_fx(tP2, 1.0, 0.2, 2, woo=False)
crowd([("Whoa!", 'af_bella', 265, 1.12), ("Yay!", 'am_liam', 225, 1.14)], tP2 + 0.5, 0.007, 0.1)
# 4. the swing (squeak, squeak) and the slide (whoosh); she whoops
for k in range(3): sfx.add(swing_squeak(k), PLAY0 + 0.2 + k * 0.8, 0.01, 0.3)
sfx.add(whoosh(0.6), PLAY0 + 0.5, 0.014, -0.2)
sfx.add(voice("Wheee!", 'af_sky', 330, 1.15, 1.1), PLAY0 + 0.3, 0.01, 0.3)
# 5-6. the porch: the chair creaking; two kid-grandparents race past, laughing; his slow sip
for k in range(int((ASK0 - PORCH0) / 1.3)): sfx.add(rock_creak(k), PORCH0 + 0.2 + k * 1.3, 0.008, 0.2)
for k in range(8): sfx.add(step_sound(20 + k, True), PORCH0 + 0.3 + k * 0.14, 0.01, -0.4 + k * 0.1)
crowd([("Ha ha!", 'af_sky', 300, 1.14), ("Wait for me!", 'am_puck', 250, 1.14)], PORCH0 + 0.4, 0.005, 0.2)
sfx.add(sip(1), NOT0 + 0.5, 0.01)
# 9-10. I get up (a scuff); the paper hat (a rustle)
sfx.add(cloth(0.4, 3), ASK0 + 0.2, 0.012)
sfx.add(rustle(0.4, 5), M0 + 0.35, 0.012)
# 11. the long quiet: one cricket
sfx.add(chirp(1), tChirp, 0.012, 0.4); sfx.add(chirp(2), tChirp + 0.9, 0.008, 0.4)
# 13. the hat goes on; I cheer
sfx.add(rustle(0.3, 7), tHat - 0.1, 0.012)
sfx.add(voice("Yes!", 'am_puck', 300, 1.16, 1.1), tHat + 0.5, 0.012, -0.2)
# 14-16. knock knock; the door flies open; TA-DA!; the glint
for k in range(2): sfx.add(knock(True, k), MORN0 + 0.3 + k * 0.22, 0.03, 0.1)
for k in range(2): sfx.add(knock(True, k + 4), MORN0 + 0.9 + k * 0.22, 0.03, 0.1)
sfx.add(door_open(), tOpen - 0.02, 0.025, -0.1); sfx.add(slam(), tOpen + 0.2, 0.01, -0.1)
kidpa("Ta-da!", tOpen + 0.15, 0.016)
sfx.add(glint(), tGlint, 0.02, 0.2)
# 17-18. he leaps off the porch (whoosh); I spin; ZOOM down the sidewalk, sneakers slapping; the kids spin round
sfx.add(whoosh(0.5), tLeap, 0.02); sfx.add(thump(), tLeap + 0.45, 0.02)
sfx.add(bwip(300, 1200, 0.3), tLeap + 0.3, 0.008)
for k in range(int((RUN0 - tLeap) * 6)): sfx.add(step_sound(40 + k, False), tLeap + 0.5 + k / 6, 0.012, 0.2)
sfx.add(whoosh(0.7), w('j0', 7) - 0.1, 0.018)
for k in range(int((SK0 - RUN0) * 7)): sfx.add(step_sound(70 + k, False), RUN0 + 0.1 + k / 7, 0.014, (-0.2, 0.2)[k % 2])
sfx.add(whoosh(0.6), ls('l06') + 0.4, 0.018, 0.3)
crowd([("Whoa!", 'af_sky', 290, 1.14), ("Hey!", 'am_puck', 255, 1.14), ("Whoa!", 'af_bella', 265, 1.12)], ls('l06') + 0.6, 0.007, 0.12)
# 19-20. the skateboard: rolling, the clack off the lip, the flip, the landing, rolling away; WOW
sfx.add(board_roll(tLip - SK0, 1), SK0, 0.02)
sfx.add(clack(1), tLip, 0.03); sfx.add(whoosh(0.5), tLip + 0.05, 0.016)
sfx.add(clack(3), tLip + 0.25, 0.012)
sfx.add(clack(5), tLand, 0.035); sfx.add(thump(), tLand, 0.02)
sfx.add(board_roll(1.2, 2), tLand + 0.05, 0.016)
crowd([("Whoa!", 'af_sky', 290, 1.14), ("No way!", 'am_puck', 255, 1.14), ("Wow!", 'af_bella', 265, 1.12), ("Yeah!", 'am_liam', 225, 1.14)], tWow - 0.1, 0.009, 0.08)
sfx.add(big_cheer(1.6, 3), tWow, 0.008)
# 21-22. four ice creams: licks, YUM, CHOMP
for k in range(4): sfx.add(lick(), ICE0 + 0.4 + k * 0.42, 0.012, (-0.2, 0.2)[k % 2])
kidpa("Mmm!", tYum + 0.1, 0.012)
for k in range(2): sfx.add(chomp(k), tChomp + k * 0.3, 0.03)
# 23. brain freeze: chattering teeth; he yells; I laugh
sfx.add(shiver(1.4, 2), FRZ0 + 0.3, 0.02)
sfx.add(wobble(0.6, 220), FRZ0 + 0.2, 0.01)
sfx.add(voice("Ha ha ha!", 'am_puck', 300, 1.16, 1.12), FRZ0 + 1.2, 0.009, -0.3)
# 24-25. the ship: the kids aboard; the wheel creaking round; ARR!
crowd([("Arr!", 'am_puck', 250, 1.14), ("Ahoy!", 'af_sky', 300, 1.14), ("Arr!", 'af_bella', 265, 1.12)], SHIP0 + 0.4, 0.008, 0.12)
for k in range(3): sfx.add(rock_creak(10 + k), WHEEL0 + 0.1 + k * 0.6, 0.012)
crowd([("Arr!", 'am_liam', 225, 1.14), ("Arr!", 'af_sky', 300, 1.14)], tArr + 0.05, 0.007, 0.08)
# 26. walk the plank: the plank bends (creak); I jump; FWUMP into the sand; the kids laugh
sfx.add(creak(0.8, 3), J2 + 0.4, 0.012)
sfx.add(whoosh(0.45), tJump, 0.018)
sfx.add(fwump(), tJump + 0.42, 0.04); sfx.add(rustle(0.5, 11), tJump + 0.45, 0.02)
crowd([("Ha ha ha!", 'am_puck', 250, 1.14), ("Ha ha!", 'af_sky', 290, 1.14), ("Ha ha!", 'af_bella', 270, 1.12)], tJump + 0.6, 0.008, 0.08)
# 28-29. up the hill: steps in the grass
for k in range(int((DIG0 - UP0) * 2.4)): sfx.add(step_sound(110 + k, True), UP0 + 0.1 + k / 2.4, 0.01, (-0.2, 0.2)[k % 2])
# 30-31. digging; CLUNK; the dirt falls off the box
for q in range(4): sfx.add(shovel(q), DIG0 + q * 0.45, 0.024, 0.1)
sfx.add(clunk(), tClunk, 0.03); sfx.add(clank(2), tClunk + 0.03, 0.012)
sfx.add(rustle(0.6, 13), tClunk + 0.2, 0.014)
# 35. the lid creaks open; the marble
sfx.add(lid_creak(), tLid - 0.1, 0.018)
sfx.add(sparkle(), tLid + 0.35, 0.01)
# 36. the note unfolding
sfx.add(flutter_paper(0.5, 5, 4), NOTE0 + 0.2, 0.012)
# 38. sundown: a soft poof back to old
poof_fx(tOld, 0.45, 0.0, 3, woo=False)
# 39-40. dusk: the marble pressed into my hand; into my pocket
sfx.add(cloth(0.4, 9), G2 + 0.6, 0.01)
sfx.add(cloth(0.5, 10), tPocket + 0.1, 0.012)
# 41-42. next year: POOF on deck; the kids cheer; a popper; confetti; ARR!
poof_fx(tP3, 1.1, 0.0, 4, woo=False)
crowd([("Yay!", 'af_sky', 300, 1.14), ("Woo!", 'am_puck', 250, 1.14), ("Yeah!", 'af_bella', 265, 1.12), ("Arr!", 'am_liam', 225, 1.14)], tP3 + 0.5, 0.009, 0.08)
sfx.add(popper(2), CAP0 + 0.1, 0.02, -0.3); sfx.add(popper(5), CAP0 + 0.35, 0.02, 0.3)
sfx.add(big_cheer(2.2, 5), CAP0 + 0.2, 0.01)
for k in range(3): sfx.add(rock_creak(20 + k), CAP0 + 0.5 + k * 0.6, 0.01)
kidpa("Arr!", D - 1.6, 0.012, 0.2)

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
mus = reverb(music.buf[:n], wet=0.18, length=1.4, decay=3.2)[:n]
fx = reverb(sfx.buf[:n], wet=0.14, length=1.2, decay=3.4)[:n]
am = amb.buf[:n]
bed = mus * 1.85 + am * 1.2
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.8 + to_st(vo, 0) * 0.92
if os.environ.get('STEMS'):
    sf.write(f"{B}/stem_bed.wav", (bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.8).astype(np.float32), SR)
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
