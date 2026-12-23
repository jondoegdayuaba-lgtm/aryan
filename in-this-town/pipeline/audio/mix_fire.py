"""Score + sound design for "In This Town: Pants on Fire" (Part 23, comedy, then heartfelt).

Usage: venv/bin/python audio/mix_fire.py render/ep/fire/build
Writes <build>/mix.wav (48 kHz stereo).
Three original themes in F major / D minor: a cheeky brass-band "pants on fire" tune, a warm "Honest Ben" tune
(music box, piano, strings) and a tiptoeing pizzicato tune for keeping the secret.
Fire: a breathy FWOOSH with a soft whump, then crackle while the pants burn; the fire truck's wail; hoses, sizzle,
steam, kiddie-pool splashes; the town hiding in the dark, then SURPRISE, poppers and a party.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/fire/build'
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

LINES = ["Nice day, isn't it?", "Did you see that?", "I'll grab some bread.", "Is that a fire truck?",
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

# ---- fire ----
def crackle(d, seed=0, rate=55):
    """burning pants: a soft roar under dry little pops"""
    d = max(d, 0.35)   # the faster ElevenLabs timing can leave almost no gap
    r = np.random.default_rng(seed); n = secs(d)
    roar = lp(noise(d), 380) * 0.5 + bp(noise(d), 600, 2000) * 0.12
    x = np.zeros(n); t = r.uniform(0, 0.02)
    while t < d - 0.02:
        m = int(r.integers(80, 420))
        c = hp(r.normal(0, 1, m), 1500) * np.exp(-np.arange(m) / r.uniform(15, 60))
        s = secs(t); x[s:s + m] += c[:n - s] * r.uniform(0.2, 1.0)
        t += r.exponential(1 / rate)
    y = roar * (0.8 + 0.2 * np.sin(2 * np.pi * 1.3 * tvec(d))) + x * 0.6
    return fade(y / (np.abs(y).max() + 1e-9), 0.04, 0.2)

def fwoosh(seed=0):
    """pants catching fire: a breathy rush up, a soft whump, then the fire takes"""
    d = 1.2; n = secs(d); out = np.zeros(n)
    rd = 0.3; rush = sweep_noise(rd, 260, 2800, 1.6, seed) * np.sin(np.pi * tvec(rd) / rd) ** 1.2
    rush /= np.abs(rush).max() + 1e-9
    out[:len(rush)] += rush * 0.8
    wh = soft_kick(0.45, 100, 36); s = secs(0.1); out[s:s + len(wh)] += wh * 0.9
    t = tvec(d)
    body = lp(noise(d), 900) * np.exp(-np.maximum(0, t - 0.1) * 4.5) * (t > 0.1)
    out += body / (np.abs(body).max() + 1e-9) * 0.6
    out += crackle(d, seed + 3) * np.clip((t - 0.12) / 0.2, 0, 1) * np.exp(-np.maximum(0, t - 0.5) * 2.5) * 0.5
    return fade(out / (np.abs(out).max() + 1e-9), 0.003, 0.2)

def steam(d, seed=0):
    """a hot thing in cold water: a hiss that dies away, with little spits"""
    t = tvec(d)
    x = hp(noise(d), 2600) * 0.7 + bp(noise(d), 4500, 10000) * 0.4 + sizzle(d, seed) * 2.0
    return fade(x / (np.abs(x).max() + 1e-9) * np.exp(-t * 1.6 / d), 0.01, 0.2)

def wisp():
    """a little puff of smoke: fsss"""
    return fade(bp(noise(0.5), 1800, 6000) * np.sin(np.pi * tvec(0.5) / 0.5) ** 2, 0.01, 0.05)

# ---- water ----
def splash(seed=0, d=1.0):
    """sitting down hard in a kiddie pool: a slap, a wash of water, then drips"""
    r = np.random.default_rng(seed); t = tvec(d); n = secs(d)
    wash = lp(noise(d), 3200) * np.exp(-t * 6) * (1 - np.exp(-t * 260))
    slap = soft_kick(0.16, 170, 80)
    out = wash / (np.abs(wash).max() + 1e-9) * 0.9
    out[:len(slap)] += slap * 0.7
    for k in range(7):
        x = drip(900, int(r.integers(0, 999))); s = secs(r.uniform(0.18, d - 0.15)); out[s:s + len(x)] += x[:n - s] * r.uniform(0.15, 0.4)
    return fade(out / (np.abs(out).max() + 1e-9), 0.002, 0.15)

def paddle(seed=0):
    """a little kid slapping the water"""
    r = np.random.default_rng(seed); d = 0.35; t = tvec(d)
    x = lp(noise(d), 2600) * np.exp(-t * 14) * (1 - np.exp(-t * 500))
    out = x / (np.abs(x).max() + 1e-9)
    y = drip(700, seed + 1); s = secs(r.uniform(0.08, 0.2)); out[s:s + len(y)] += y[:len(out) - s] * 0.3
    return out

def hose(d, seed=0):
    """a fire hose at full blast"""
    t = tvec(d)
    x = bp(noise(d), 900, 7000) * (0.85 + 0.15 * np.sin(2 * np.pi * 9 * t)) + lp(noise(d), 380) * 0.35
    return fade(x / (np.abs(x).max() + 1e-9), min(0.06, d / 3), min(0.12, d / 3))

def sputter():
    """the hose running dry: a few gasping spurts, a gurgle, nothing"""
    out = np.zeros(secs(1.2))
    for at, ln, g in ((0.0, 0.17, 1.0), (0.24, 0.1, 0.75), (0.4, 0.12, 0.6), (0.6, 0.06, 0.45), (0.74, 0.05, 0.3)):
        x = hose(ln, int(at * 100)); s = secs(at); out[s:s + len(x)] += x * g
    for k, at in enumerate((0.2, 0.52, 0.85)):
        x = plop(k + 3); s = secs(at); out[s:s + len(x)] += x[:len(out) - s] * 0.5
    return out

def fountain_bed(d):
    t = tvec(d)
    x = bp(noise(d), 700, 5000) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.7 * t)) + lp(noise(d), 300) * 0.2
    return fade(x / (np.abs(x).max() + 1e-9), 0.3, 0.3)

# ---- the fire truck ----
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

# ---- the picture's timeline (matches ep/fire/shots.js) ----
S2 = w('l01', 9) - 0.1; TF2 = w('l01', 13) - 0.02
S3 = ls('k1') - 0.1; TFK = le('k1') + 0.08
S4B = w('l02', 3) - 0.05
S5A = ls('l03') - 0.1; TOUT1 = w('l03', 3) + 0.25; S5B = w('l03', 7) - 0.06; TOUT2 = w('l03', 9) + 0.1
S6 = ls('l04') - 0.1; TF6 = [w('l04', 1) - 0.02, w('l04', 3) + 0.05]
S7 = w('l04', 4) - 0.06; S8 = ls('l05') - 0.1; TNOT = w('l05', 9)
S9 = ls('m1') - 0.1; S10 = ls('b1') - 0.1; TDINO = w('b1', 3)
S11 = ls('l06') - 0.1; SURP = w('l06', 5); S12 = w('l06', 10) - 0.06; PROB = w('l06', 13)
S13 = ls('l07') - 0.1; LIE = w('l07', 8)
S14 = ls('m2') - 0.1; S15 = ls('d1') - 0.1; TFD = le('d1') + 0.08
S16 = ls('l08') - 0.06
S17 = ls('m3') - 0.1; S18 = ls('me1') - 0.1; TFME = le('me1') + 0.06
S19 = ls('l09') - 0.1; S20 = w('l09', 3) - 0.06
S21 = ls('l10') - 0.1; S22 = ls('bk') - 0.1; TFBK = le('bk') + 0.06
S23 = ls('l11') - 0.1; S24 = ls('my') - 0.1; TFMY = le('my') + 0.06
S25 = ls('l12') - 0.1; S26 = ls('fc') - 0.1; TFFC = le('fc') + 0.06
S27 = ls('l13') - 0.1; TDRY = w('l13', 4)
S28 = ls('l14') - 0.1; S29 = ls('m4') - 0.1; S30 = ls('l15') - 0.1; S31 = w('l15', 3) - 0.06
S32 = ls('l16') - 0.1; S33 = ls('b2') - 0.1; S34 = ls('l17') - 0.1; S35 = w('l17', 4) - 0.06
S36 = ls('l18') - 0.1; TJUMP = w('l18', 5) + 0.02; S38 = ls('sp') - 0.1
S39 = ls('m5') - 0.1; TFM = le('m5') + 0.05
S40 = ls('l19') - 0.1; TURN = w('l19', 2)
S41 = ls('d2') - 0.1; S42 = ls('m6') - 0.1; S43 = w('m6', 1) - 0.06
S44 = ls('l20') - 0.1; S45 = w('l20', 6) - 0.06; S46 = ls('l21') - 0.1; SPARK = w('l21', 3)
S47 = ls('b3') - 0.1; BDAY = le('b3') + 0.05

# ---- the pants-on-fire tune: F major, 132 bpm, a cheeky brass band ----
FBEAT = 60 / 132
FIRE = [('C5', .5), ('F5', .5), ('A5', .5), ('G#5', .5), ('A5', 1), ('F5', .5), ('C5', .5), ('D5', .5), ('F5', .5), ('E5', .5), ('D5', .5), ('C5', 2),
        ('C5', .5), ('E5', .5), ('G5', .5), ('F#5', .5), ('G5', 1), ('E5', .5), ('C5', .5), ('A#4', .5), ('D5', .5), ('C5', .5), ('E5', .5), ('F5', 2)]
FIRE_CH = ['F', 'F', 'Bb', 'C', 'C', 'C', 'C7', 'F']          # one chord every 2 beats
# ---- Honest Ben: F major, 80 bpm ----
HBEAT = 60 / 80
BEN = [('A4', 1), ('C5', 1), ('F5', 1.5), ('E5', .5), ('D5', 2), ('C5', 2), ('A#4', 1), ('D5', 1), ('G5', 1.5), ('F5', .5), ('E5', 4),
       ('A4', 1), ('C5', 1), ('F5', 1.5), ('E5', .5), ('D5', 1), ('F5', 1), ('A5', 2), ('G5', 1), ('E5', 1), ('C5', 1), ('E5', 1), ('F5', 4)]
BEN_CH = ['F', 'Dm', 'Gm', 'C', 'F', 'Dm', 'C', 'F']             # one chord a bar
# ---- keeping the secret: D minor, tiptoeing pizzicato, 100 bpm ----
SBEAT = 60 / 100
SNEAK = [('D4', .5), ('A3', .5), ('D4', .5), ('F4', .5), ('E4', .5), ('A3', .5), ('C#4', .5), ('E4', .5),
         ('D4', .5), ('A3', .5), ('D4', .5), ('F4', .5), ('A4', .5), ('G4', .5), ('F4', .5), ('E4', .5)]
SNEAK_CH = ['Dm', 'A', 'Dm', 'A7']

def fire(t0, t1, **kw):
    kw.setdefault('lead', 'brass')
    play(FIRE, FIRE_CH, FBEAT, 2, t0, t1, **kw)

def ben(t0, t1, **kw):
    kw.setdefault('lead', 'box'); kw.setdefault('comp', False)
    play(BEN, BEN_CH, HBEAT, 4, t0, t1, **kw)

def sneak(t0, t1, **kw):
    kw.setdefault('lead', 'pizz'); kw.setdefault('comp', False)
    play(SNEAK, SNEAK_CH, SBEAT, 2, t0, t1, **kw)

def hit(t, g=0.07, names=('F2', 'C3', 'F3', 'A3', 'C4', 'F4'), d=0.5):
    music.add(stab(list(names), d, 3200), t, g)

# ================= music =================
# the rule: a fire truck screams down the street; the band strikes up
hit(0.08, 0.06, d=0.25)
fire(0.1, S7 - 0.1, gain=0.15, drums='clap')
for t in (TF2, TFK, TF6[0]):
    music.add(stab(['C4', 'F4', 'A4'], 0.16, 3000), t + 0.12, 0.04)
# Except my little brother Ben: the band steps aside for a music box
ben(S7 - 0.04, S9, gain=0.13, strings_on=True)
ben(S9, S11 - 0.1, gain=0.085, strings_on=True, start=8)
music.add(sparkle(), TNOT + 0.02, 0.05)
music.add(marimba(midi(nm('F6')), 0.5), TDINO, 0.015); music.add(marimba(midi(nm('C6')), 0.5), TDINO + 0.12, 0.015)
# a surprise party: the tune again, giddy and light
fire(S11 + 0.05, PROB - 0.1, gain=0.15, lead='marimba', drums='light', tempo=0.95)
music.add(ov(shimmer(1.6, 1760) * 0.6, bell(midi(nm('F6')), 1.6) * 0.5), SURP, 0.04)
# one problem: it stops dead
music.add(womp(175, 0.55, 0.8), PROB + 0.05, 0.05)
# to keep a secret...: tiptoes
sneak(S13 + 0.1, S14, gain=0.16)
# Honey, why is there a giant cake in the garage?: everything holds still; a drumroll creeps in
held(['D2', 'A2', 'D3', 'F3'], S14 + 0.1, TFD, gain=0.04, cutoff=700, a=0.8)
music.add(drumroll(TFD - S15 - 0.05), S15 + 0.05, 0.025)
# FWOOSH: Dad's out
music.add(timp(87.3, 1.2), TFD, 0.08); hit(TFD + 0.01, 0.06, d=0.3)
music.add(womp(196, 0.3, 0.97), le('l08') + 0.02, 0.04); music.add(womp(175, 0.5, 0.8), le('l08') + 0.3, 0.04)
# me and Ben, tiptoeing off with balloons
sneak(S17 + 0.05, TFME - 0.05, gain=0.15)
hit(TFME + 0.01, 0.05, names=('D3', 'A3', 'D4', 'F4'), d=0.25)
# by lunch, the whole town had lied to Mom: the band marches
fire(S20 + 0.05, TDRY, gain=0.13, drums='full', strings_on=True)
for t in (TFBK, TFMY, TFFC):
    hit(t + 0.01, 0.045, d=0.22)
# the fire trucks ran out of water: so did the band
music.add(tape_stop(0.5), TDRY - 0.02, 0.05)
music.add(womp(147, 0.7, 0.75), le('l13') + 0.05, 0.04)
# Mom found Ben: the Honest Ben tune, on piano
ben(S28 + 0.05, S31, gain=0.15, lead='piano', strings_on=True)
# if he tells the truth, the surprise is ruined: strings tighten
held(['D3', 'A3', 'D4', 'F4'], S31, S32, gain=0.05, cutoff=1000, a=0.8)
music.add(riser(S32 - S31, 300, 1600), S31, 0.012)
# the whole town held its breath: one thin note and a clock
held(['A5'], S32 + 0.05, S34 - 0.05, gain=0.012, cutoff=3000, a=0.4)
# that's not a lie: everybody breathes out; the music box carries on
music.add(timp(87.3, 1.4), S34 + 0.05, 0.05)
held(['F2', 'C3', 'F3', 'A3', 'C4', 'F4'], S34 + 0.05, S35, gain=0.06, cutoff=1800, a=0.15)
music.add(sparkle(), w('l17', 9), 0.04)
ben(S35, S36 - 0.05, gain=0.15, strings_on=True, start=0)
# that night: quiet; low strings; crickets
held(['D2', 'A2', 'F3'], S36, TJUMP, gain=0.03, cutoff=600, a=0.5)
# SURPRISE: the band, everything
music.add(crash(1.8), TJUMP, 0.03); music.add(timp(87.3, 1.4), TJUMP, 0.06)
hit(TJUMP + 0.01, 0.05, d=0.6)
fire(le('l18') + 0.05, TFM - 0.08, gain=0.16, drums='full', strings_on=True)
# Mom: "I had no idea!": FWOOSH. The band skids to a stop
music.add(scratch(), TFM - 0.1, 0.06)
# Mom knew. The whole time.: a sly little chromatic slide down
for k, n_ in enumerate(('A5', 'G#5', 'G5', 'F#5', 'F5')):
    music.add(marimba(midi(nm(n_)), 0.5), TURN + 0.05 + k * 0.13, 0.05)
music.add(pluck(midi(nm('D2')), 0.8, 0.3), TURN + 0.05 + 5 * 0.13, 0.08)
sneak(S41 + 0.05, S43, gain=0.12, tempo=1.1)
# your pants did: the sad trombone
for k, (f_, d_) in enumerate(((196, 0.32), (185, 0.32), (175, 0.32), (165, 0.8))):
    music.add(womp(f_, d_, 0.97 if k < 3 else 0.75), w('m6', 3) + 0.25 + k * 0.33, 0.045)
# Ben's card: the Honest Ben tune, full
ben(S44 + 0.05, S47 + 0.2, gain=0.17, strings_on=True, lead='piano')
music.add(ov(shimmer(2.0, 1760) * 0.6, bell(midi(nm('F6')), 2.0) * 0.5), le('l20') - 0.2, 0.05)
music.add(sparkle(), SPARK, 0.05)
# Happy birthday, Mommy!: the whole band, to the end
held(['F2', 'C3', 'A3', 'C4', 'F4'], S47 + 0.2, BDAY, gain=0.04, cutoff=1400, a=0.4)
music.add(crash(1.8), BDAY, 0.05); music.add(timp(87.3, 1.4), BDAY, 0.09); hit(BDAY + 0.01, 0.08, d=0.5)
fire(BDAY + 0.2, D - 0.75, gain=0.2, drums='full', strings_on=True)
hit(D - 0.75, 0.08, d=0.7); music.add(crash(1.2), D - 0.75, 0.04)

# ================= sound effects =================
# the truck: an engine, the wail, a horn; it tears past at about 2.3 s
tp = 2.3
dop = np.interp(tvec(S2 + 1.2), [0, tp - 0.25, tp + 0.25, 30], [1.06, 1.06, 0.93, 0.93])
siren_x = siren(S2 + 1.2, dop=dop)
siren_x *= np.interp(tvec(S2 + 1.2), [0, tp, S2, S2 + 1.2], [0.5, 1.0, 0.55, 0.0])
sfx.add(siren_x, 0.0, 0.035, 0.25)
sfx.add(engine(S2 + 0.2) * np.interp(tvec(S2 + 0.2), [0, tp, S2 + 0.2], [0.4, 1.0, 0.3]), 0.0, 0.045, 0.2)
sfx.add(air_horn(0.55), 1.1, 0.03, 0.2)
amb.add(walla(S7 - 0.1, 3, 8), 0.0, 0.013)
amb.add(birds(S7, 2), 0.0, 0.01)
# FWOOSH: the man on the sidewalk; the lady gasps
sfx.add(fwoosh(1), TF2, 0.06)
sfx.add(crackle(S3 - TF2 + 0.15, 1), TF2 + 0.2, 0.03)
sfx.add(voice("Oh!", 'af_bella', 240, 1.1, speed=1.0), TF2 + 0.25, 0.025, -0.3)
# the kid with the cookie crumbs: FWOOSH; he burns all through the plaza
sfx.add(fwoosh(2), TFK, 0.08)
sfx.add(crackle(S5A - TFK, 2), TFK + 0.15, 0.028)
amb.add(fountain_bed(S5A - S3 + 0.2), S3, 0.02)
# it's just really embarrassing: the plaza points and laughs
crowd(LAUGH, S4B + 0.1, gain=0.024, spread=0.14)
crowd([("Ha ha ha!", 'am_michael', 140, 1.0), ("Look at him!", 'af_nicole', 250, 1.1)], S4B + 0.7, gain=0.022, spread=0.25)
# the fire station: the queue burns; the hose roars; hiss, hiss
amb.add(siren(S6 - S5A + 0.3, lo=600, hi=1000, period=1.3) * 0.6, S5A, 0.012)
sfx.add(crackle(S6 - S5A, 4), S5A, 0.026)
sfx.add(hose(S6 - S5A + 0.25, 5), S5A - 0.05, 0.04, -0.2)
sfx.add(steam(1.3, 6), TOUT1, 0.05, -0.15); sfx.add(steam(1.3, 7), TOUT2, 0.05, 0.1)
sfx.add(voice("Ahh.", 'am_liam', 200, 1.1, speed=1.0), TOUT2 + 0.3, 0.02, 0.1)
# everybody lies a little: from up high, two small FWOOSHes
for k, t in enumerate(TF6):
    sfx.add(fwoosh(10 + k), t, 0.04, (-0.3, 0.3)[k])
amb.add(walla(S7 - S6, 11, 6), S6, 0.012)
# Ben in the kiddie pool: splish splash, a giggle, the duck squeaks
for k in range(4):
    sfx.add(paddle(20 + k), ls('l04') + 1.0 + k * 0.45, 0.03, (-0.15, 0.15)[k % 2])
sfx.add(voice("Hee hee hee!", 'af_nova', 318, 1.19, speed=1.05), S7 + 0.4, 0.022, 0.1)
sfx.add(duck_squeak(), S7 + 1.4, 0.02, 0.2)
amb.add(birds(S9 - S7, 5), S7, 0.012)
# the living room: a little room tone; Ben's RAWR
amb.add(hum(S11 - S9, 60) * 0.3, S9, 0.004)
sfx.add(voice("Rawr!", 'af_nova', 330, 1.2, speed=1.0), le('b1') + 0.02, 0.032, -0.1)
# the garage: birds outside
amb.add(birds(S14 - S11, 7), S11, 0.01)
# sometimes you have to lie: Dad's pants let out a little puff
sfx.add(wisp(), LIE + 0.15, 0.03, 0.1)
# What cake?: FWOOSH. Dad, into the pool: splash; hiss
sfx.add(fwoosh(3), TFD, 0.085)
sfx.add(crackle(S16 - TFD, 3), TFD + 0.15, 0.03)
sfx.add(splash(4), S16, 0.07)
sfx.add(steam(S17 - S16, 8), S16 + 0.05, 0.035)
sfx.add(tally(1), TFD + 0.08, 0.025)
# me and Ben tiptoeing with balloons
for k in range(4):
    sfx.add(step_sound(70 + k, soft=True), S17 + 0.25 + k * 0.38, 0.02, -0.1)
sfx.add(balloon_rub(1), S17 + 0.6, 0.012, -0.2)
sfx.add(fwoosh(5), TFME, 0.08)
sfx.add(crackle(S19 - TFME, 5), TFME + 0.15, 0.03)
sfx.add(tally(2), TFME + 0.08, 0.025)
# so was I: splash; the two of us steam
sfx.add(splash(6), S19 + 0.02, 0.065)
sfx.add(steam(S20 - S19 + 0.3, 9), S19 + 0.1, 0.03)
# into town: chatter, a few people clapping, everybody smiling too hard
amb.add(walla(S27 - S20, 13, 10), S20, 0.011)
sfx.add(clap_burst(2.0, 3, 10), S20 + 0.2, 0.012, 0.2)
amb.add(birds(S27 - S20, 9), S20, 0.008)
# the baker, the mayor, the chief: FWOOSH, FWOOSH, FWOOSH
for k, (t, nxt) in enumerate(((TFBK, S23), (TFMY, S25), (TFFC, S27))):
    sfx.add(fwoosh(30 + k), t, 0.08)
    sfx.add(crackle(nxt - t, 30 + k), t + 0.15, 0.028)
    sfx.add(tally(3 + k), t + 0.08, 0.025)
sfx.add(balloon_rub(2), S24 + 0.5, 0.01, 0.2); sfx.add(balloon_rub(3), S24 + 1.1, 0.01, -0.2)
# the fire trucks ran out of water: the fountain; three sizzling liars; the hose gives up
amb.add(fountain_bed(S28 - S27 + 0.2), S27, 0.022)
sfx.add(steam(S28 - S27, 12), S27, 0.025, -0.1)
sfx.add(hose(TDRY - S27 + 0.05, 13), S27, 0.04, 0.25)
sfx.add(sputter(), TDRY, 0.05, 0.25)
sfx.add(engine(S28 - S27 + 0.2, 42), S27, 0.025, 0.3)
# home: room tone; Mom's footsteps; Ben's crayon
amb.add(hum(S36 - S28, 60) * 0.3, S28, 0.004)
for k in range(3):
    sfx.add(step_sound(90 + k, soft=True), S28 + 0.15 + k * 0.4, 0.02, -0.2)
sfx.add(scribble(1.4, 4), S28 + 0.05, 0.012, 0.15)
# the whole town held its breath: a clock; a heartbeat
for k in range(int((S34 - S32 - 0.2) / 0.5)):
    sfx.add(tick_clock(k), S32 + 0.25 + k * 0.5, 0.012, 0.3)
for k in range(int((S34 - S33) / 0.85)):
    sfx.add(heartbeat(), S33 + 0.1 + k * 0.85, 0.035)
# that's not a lie: a "phew" from the window, through the glass
phew = np.zeros(secs(1.2))
for k, (v_, f0, fm) in enumerate((('am_michael', 140, 1.0), ('am_onyx', 110, 1.0), ('af_sky', 260, 1.12), ('am_fenrir', 120, 1.0))):
    y = voice("Phew!", v_, f0, fm, speed=1.0); s = secs(k * 0.07); phew[s:s + len(y)] += y[:len(phew) - s]
sfx.add(lp(phew, 2200), S34 + 0.05, 0.03)
# night: crickets; the front door; Mom's steps on the porch
amb.add(crickets(TJUMP - S36 + 0.3, 4), S36, 0.02)
sfx.add(door_open(), S36 + 0.05, 0.03, 0.1)
for k in range(3):
    sfx.add(step_sound(110 + k, soft=True), S36 + 0.5 + k * 0.36, 0.02)
# the whole town jumped out: a rustle of a hundred people standing up at once; the lights clunk on
sfx.add(rustle(0.9, 7), TJUMP - 0.05, 0.04); sfx.add(rustle(0.9, 8), TJUMP, 0.035, 0.4); sfx.add(rustle(0.9, 9), TJUMP + 0.05, 0.035, -0.4)
sfx.add(ov(soft_kick(0.12, 200, 90), hp(noise(0.03), 2000) * 0.3), TJUMP, 0.03)
# SURPRISE!: everybody, poppers, horns, cheering
SURPRISE = [("Surprise!", v_, f0, fm) for v_, f0, fm in (('af_sky', 270, 1.12), ('am_puck', 240, 1.12), ('af_bella', 255, 1.1),
            ('am_liam', 215, 1.14), ('af_nicole', 250, 1.1), ('am_onyx', 110, 1.0), ('am_fenrir', 120, 1.0), ('af_sarah', 230, 1.05))]
crowd(SURPRISE, ls('sp') - 0.02, gain=0.03, spread=0.025)
for k in range(5):
    sfx.add(popper(40 + k), ls('sp') + 0.05 + k * 0.06, 0.04, (-0.6, 0.6, -0.2, 0.3, 0.0)[k])
for k in range(3):
    sfx.add(party_horn(50 + k), le('sp') + 0.05 + k * 0.2, 0.02, (-0.4, 0.4, 0.1)[k])
amb.add(big_cheer(3.0, 41), le('sp') - 0.1, 0.05)
amb.add(walla(TFM - le('sp'), 15, 10, PARTY), le('sp') + 0.5, 0.016)
# I had no idea!: FWOOSH. The crowd: oooh. Then they get it, and laugh
sfx.add(fwoosh(7), TFM, 0.09)
sfx.add(crackle(S42 - TFM, 7), TFM + 0.15, 0.028)
crowd(OOH, TFM + 0.2, gain=0.03, spread=0.08)
crowd(LAUGH, TURN + 0.1, gain=0.028, spread=0.13)
amb.add(walla(S44 - TURN, 17, 8, PARTY), TURN + 0.5, 0.012)
# Nobody.: Mom sits in the kiddie pool: splash; hiss
sfx.add(splash(8), S42 + 0.02, 0.065)
sfx.add(steam(S44 - S42, 14), S42 + 0.1, 0.03)
# your pants did: a row of smouldering pants
sfx.add(crackle(S44 - S43, 15) * 0.5, S43, 0.02)
# Ben's card: the party goes soft; aww
amb.add(crickets(S47 - S44, 6), S44, 0.008)
crowd(AWW, le('l20') + 0.05, gain=0.026, spread=0.12)
# Happy birthday, Mommy!: the whole town
CHEER2 = CHEER + [("Happy birthday!", 'af_bella', 255, 1.1), ("Woo!", 'am_fenrir', 120, 1.0)]
crowd(CHEER2, BDAY + 0.05, gain=0.028, spread=0.12)
amb.add(big_cheer(D - BDAY, 42), BDAY - 0.05, 0.05)
for k in range(6):
    sfx.add(popper(60 + k), BDAY + 0.3 + k * 0.15, 0.035, (-0.6, 0.6, -0.3, 0.3, 0.0, -0.5)[k])
for k in range(3):
    sfx.add(party_horn(70 + k), BDAY + 0.6 + k * 0.4, 0.016, (-0.4, 0.4, 0.1)[k])

# ================= assemble =================
# the opening line rides a little over the band
g = np.ones(music.buf.shape[0]); a_, b_ = secs(S3 - 0.3), secs(S3)
g[:a_] = 0.82; g[a_:b_] = np.linspace(0.82, 1, b_ - a_)
music.buf *= g[:, None]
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
