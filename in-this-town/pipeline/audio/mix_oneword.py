"""Score + sound design for "In This Town: One Word" (Part 15, a comedy).

Usage: venv/bin/python audio/mix_oneword.py render/ep/oneword/build
Writes <build>/mix.wav (48 kHz stereo).
"""
import json, os, sys, math
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/oneword/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- the picture's timeline (matches ep/oneword/shots.js) ----
DIET, DIET_E = w('c1', 0), le('c1')
FORK_LAND = DIET_E - 0.2 + 0.25 + 0.37
HAM, WHEEE = ls('l04'), w('c2', 0)
GLUB, GLUB_E = w('c5', 0), le('c5')
MEANS = ls('l04c')
SPEECH, LIVE = ls('l05'), w('l05', 10)
BORING, BORING_E = w('c3', 0), le('c3')
PICKLES, NINE, NOTONE = ls('l06'), w('l06', 4), w('l06', 7)
BET = ls('l07')
BALL, FOOD, SQUIRREL = w('l08a', 0), w('l08b', 0), w('l08c', 0)
SLAP = w('l08', 6)
KIDS, VAN, REPORTER = ls('l09'), w('l09', 5), ls('l09b')
OPENED, SILENT, YAWN = w('l10', 4), w('l10', 7), w('l11', 1)
CAKE, FAIR, POUNDS, CREAK = ls('l12'), w('l12', 10), w('l12', 14), w('l12', 16)
MORNING, GONE = ls('l13'), w('l13', 6)
TRAIL, DOOR = ls('l14'), w('l14', 15)
FACE = ls('l15')
DONUT, FLASH, BACK = ls('l16'), w('l16', 3) - 0.05, ls('l17')
BANNED, FOREVER = w('l17', 3), w('l17', 12)
STOOD0, STOOD = ls('l18'), w('l18', 2)
CAMS, QUIET, NINEY = ls('l19'), w('l19', 3), w('l19', 7)
WALK, LOOKED, ANDSAID = ls('l20'), w('l20', 7), w('l20', 12)
DELICIOUS, DELICIOUS_E = w('c4', 0), le('c4')
BURP, BIG = w('l21', 2), w('l21', 3)
NOBODY, EXCEPT, GRANDMA = ls('l22'), w('l22', 5), w('l22', 8)
WON = ls('l23')
WEIRD, SLIPPERS, CHOC = ls('l24'), w('l24', 7), w('l24', 10)
WINK1, WINK2 = w('l25', 2), w('l25', 6)
END_VO = le('l25')

# ---- crowd voices (Kokoro, pitched for kids or grown-ups) ----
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

LAUGHS = [("Ha ha ha ha!", 'am_michael', 120, 1.0), ("Hahaha!", 'af_nicole', 210, 1.0), ("Ha ha ha!", 'am_puck', 240, 1.12),
          ("Ha! Ha ha!", 'af_sky', 260, 1.12), ("Hee hee hee!", 'af_bella', 230, 1.05), ("Ho ho ho!", 'am_onyx', 100, 1.0)]
GASPS = [("Ooh!", 'af_nicole', 210, 1.0), ("Whoa!", 'am_michael', 125, 1.0), ("Oh!", 'af_sky', 255, 1.12), ("Ooh!", 'am_puck', 235, 1.12)]

# ---- instruments / effects ----
def brass(f, d, bright=2200):
    x = saw(f, d) * 0.5 + saw(f * 1.004, d) * 0.35 + saw(f * 0.5, d) * 0.25
    return lp(x, bright) * env_adsr(secs(d), 0.03, 0.12, 0.75, 0.12)

def stab(names, d=0.22, bright=2600):
    return ov(*[brass(midi(nm(n)), d, bright) for n in names])

def ka_ching():
    n = secs(0.12)
    clunk = lp(noise(0.12), 1800) * np.exp(-np.arange(n) / SR * 40)
    ch = ov(bell(2637, 1.2, partials=((1, 1.0, 2.5), (2.76, 0.5, 4), (5.4, 0.3, 6))), bell(3951, 1.0, partials=((1, 0.7, 3), (2.4, 0.3, 5))))
    out = np.zeros(secs(1.4)); out[:n] += clunk / np.abs(clunk).max() * 0.8
    out[secs(0.1):secs(0.1) + len(ch)] += ch[:len(out) - secs(0.1)] * 0.9
    return out / np.abs(out).max()

def record_scratch(d=0.45):
    t = tvec(d)
    f = 900 * np.exp(-((t - d * 0.45) / (d * 0.28)) ** 2) + 180
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sps.sawtooth(ph) * 0.5 + bp(noise(d), 600, 4000) * 0.7
    x = bp(x, 250, 5000) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.5
    return fade(x / np.abs(x).max(), 0.003, 0.05)

def burp(d=1.15, seed=2):
    r = np.random.default_rng(seed)
    n = secs(d); t = np.arange(n) / SR
    f0 = 68 - 14 * t / d + 6 * lp(r.normal(0, 1, n), 20) * 3
    ph = 2 * np.pi * np.cumsum(np.clip(f0, 35, 120)) / SR
    src = sps.sawtooth(ph, 0.1) + 0.35 * r.normal(0, 1, n)
    rough = 0.6 + 0.4 * np.abs(lp(r.normal(0, 1, n), 35)) * 5
    x = bp(src, 300, 700) * 1.0 + bp(src, 800, 1300) * 0.6 + lp(src, 200) * 0.7
    env = np.minimum(1, t / 0.06) * np.exp(-np.maximum(0, t - d * 0.6) * 5)
    x = x * rough * env
    return fade(x / np.abs(x).max(), 0.01, 0.15)

def dog_yawn(d=1.3):
    t = tvec(d)
    f = 520 + 420 * np.sin(np.pi * np.clip(t / (d * 0.55), 0, 1)) - 250 * np.clip((t - d * 0.55) / (d * 0.45), 0, 1)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * 0.6 + np.sin(2 * ph) * 0.25 + bp(noise(d), 500, 2500) * 0.35
    x = x * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7
    snap = np.zeros_like(x); k = secs(d - 0.12); c = lp(noise(0.05), 2500) * np.exp(-np.arange(secs(0.05)) / SR * 80)
    snap[k:k + len(c)] = c[:len(snap) - k]
    return fade((x + snap * 1.5) / np.abs(x + snap * 1.5).max(), 0.02, 0.05)

def slide_whistle(f0, f1, d):
    t = tvec(d)
    f = f0 * (f1 / f0) ** (t / d) * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.08 * bp(noise(d), 1500, 6000)
    return fade(x / np.abs(x).max(), 0.02, 0.08)

def squeak(seed=0):
    r = np.random.default_rng(seed)
    d = 0.07; t = tvec(d)
    f = r.uniform(1700, 2300) * (1 + 0.15 * t / d)
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d), 0.003, 0.01)

def kiss():
    d = 0.18; t = tvec(d)
    f = 700 + 1800 * t / d
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18)
    return fade(x / np.abs(x).max(), 0.002, 0.05)

def party_horn(d=0.7):
    t = tvec(d)
    f = 420 * (1 + 0.04 * np.sin(2 * np.pi * 9 * t)) * (1 + 0.15 * np.minimum(1, t / 0.15))
    x = sps.square(2 * np.pi * np.cumsum(f) / SR, 0.3) * 0.6 + sps.sawtooth(2 * np.pi * np.cumsum(f * 2.01) / SR) * 0.3
    x = bp(x, 400, 3500) * env_adsr(secs(d), 0.02, 0.1, 0.8, 0.15)
    return x / np.abs(x).max()

def clink(seed=0):
    r = np.random.default_rng(seed)
    return bell(r.uniform(3000, 4200), 0.25, partials=((1, 1.0, 14), (2.3, 0.6, 18), (3.9, 0.4, 24)))

def engine(d):
    t = tvec(d)
    x = lp(saw(42, d) * 0.6 + noise(d) * 0.5, 300) * (0.8 + 0.2 * np.sin(2 * np.pi * 7 * t))
    return fade(x / np.abs(x).max(), 0.4, 0.5)

def brake(d=0.6):
    t = tvec(d)
    x = np.sin(2 * np.pi * np.cumsum(2900 * (1 + 0.01 * np.sin(2 * np.pi * 30 * t))) / SR) * np.sin(np.pi * t / d) ** 2
    return fade(x, 0.02, 0.1)

def servo(d=0.5):
    t = tvec(d)
    f = 260 + 140 * np.sin(np.pi * t / d)
    x = lp(sps.sawtooth(2 * np.pi * np.cumsum(f) / SR), 1200) * np.sin(np.pi * t / d)
    return x / np.abs(x).max()

def heartbeat():
    out = np.zeros(secs(0.6))
    a = soft_kick(0.25, 70, 38); out[:len(a)] += a
    b = soft_kick(0.25, 60, 34); out[secs(0.22):secs(0.22) + len(b)] += b * 0.7
    return out

def twinkle(base=2093):
    return ov(shimmer(1.2, base) * 0.6, bell(base, 1.4) * 0.5, bell(base * 1.5, 1.2) * 0.3)

def dun_dun(t0, gain=0.24):
    for i, (n, d) in enumerate([('D3', 0.2), ('D3', 0.2), ('A#2', 1.3)]):
        music.add(ov(brass(midi(nm(n)), d + 0.1, 1500), brass(midi(nm(n)) * 2, d + 0.1, 1500) * 0.5), t0 + (0, 0.26, 0.52)[i], gain)
    music.add(soft_kick(1.0, 55, 28), t0 + 0.52, gain * 1.6)

def sad_trombone(t0, gain=0.2):
    t = t0
    for n, dur in [('A3', 0.32), ('G#3', 0.32), ('G3', 0.32), ('F#3', 1.0)]:
        f = midi(nm(n)); d = dur + 0.05; tt = tvec(d)
        vib = 1 + (0.012 * np.sin(2 * np.pi * 5.5 * tt) if dur > 0.5 else 0 * tt)
        x = lp(saw(f, d) * 0.6 + saw(f * 1.003, d) * 0.4, 1400) * env_adsr(secs(d), 0.03, 0.1, 0.8, 0.08) * vib
        music.add(x, t, gain, 0.1)
        t += dur

def fanfare(t0, gain=0.2):
    for i, n in enumerate(['C4', 'F4', 'A4']):
        music.add(stab([n], 0.16), t0 + i * 0.15, gain)
    music.add(stab(['F3', 'C4', 'F4', 'A4', 'C5'], 1.1), t0 + 0.45, gain * 1.1)
    music.add(soft_kick(0.6, 70, 35), t0 + 0.45, gain * 1.5)

# ---- original bouncy theme in F major, 112 bpm ----
BEAT = 60 / 112
THEME = [('C5', .5), ('A4', .5), ('C5', .5), ('F5', .5), ('E5', 1), ('C5', 1),
         ('D5', .5), ('E5', .5), ('F5', .5), ('D5', .5), ('C5', 2),
         ('A4', .5), ('A#4', .5), ('C5', .5), ('D5', .5), ('C5', 1), ('A4', 1),
         ('G4', .5), ('A4', .5), ('A#4', .5), ('G4', .5), ('F4', 2),
         ('C5', .5), ('A4', .5), ('C5', .5), ('F5', .5), ('G5', 1), ('F5', 1),
         ('E5', .5), ('D5', .5), ('C5', .5), ('D5', .5), ('E5', 2),
         ('F5', .5), ('E5', .5), ('D5', .5), ('C5', .5), ('A#4', 1), ('G4', 1),
         ('C5', 1), ('E5', 1), ('F5', 2)]
CHORDS = [['F2', 'C3', 'A3', 'C4', 'F4'], ['A#1', 'F2', 'A#3', 'D4', 'F4'], ['F2', 'C3', 'A3', 'C4', 'F4'], ['C2', 'G2', 'A#3', 'E4', 'G4'],
          ['F2', 'C3', 'A3', 'C4', 'F4'], ['C2', 'G2', 'G3', 'C4', 'E4'], ['A#1', 'F2', 'A#3', 'D4', 'F4'], ['C2', 'G2', 'A#3', 'E4', 'G4']]

def whistle(f, d):
    t = tvec(d)
    vib = 1 + 0.008 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.2)
    x = np.sin(2 * np.pi * np.cumsum(f * vib) / SR) + 0.04 * bp(noise(d), f, f * 2.2)
    return x * env_adsr(secs(d), 0.03, 0.05, 0.85, 0.06)

def theme(t0, t1, gain=0.3, start=0, lead='bells', drums=True, bass=True, strum=True):
    t, k = t0, start
    while t < t1 - 0.05:
        n, b = THEME[k % len(THEME)]
        f = midi(nm(n)); d = min(b * BEAT, t1 - t)
        if lead == 'bells': music.add(ov(music_box(f, 1.2) * 0.8, pluck(f, 0.5, 0.7) * 0.5), t, gain * 0.5, 0.2 if k % 2 else -0.2)
        elif lead == 'whistle': music.add(whistle(f, d * 0.92), t, gain * 0.34, 0.1)
        elif lead == 'pluck': music.add(pluck(f, 0.4, 0.6), t, gain * 0.55, 0.15)
        k += 1; t += b * BEAT
    nb = int((t1 - t0) / BEAT + 0.5)
    bar0 = sum(b for _, b in THEME[:start % len(THEME)]) / 4
    for i in range(nb):
        tt = t0 + i * BEAT
        if tt > t1 - 0.05: break
        ch = CHORDS[int(bar0 + i // 4) % len(CHORDS)]
        if bass:   # oom-pah: root, fifth
            music.add(pluck(midi(nm(ch[0 if i % 2 == 0 else 1])), 0.45, 0.35), tt, gain * 0.55)
        if strum and i % 2 == 1:
            for j, x in enumerate(ch[2:]):
                music.add(pluck(midi(nm(x)), 0.22, 0.75), tt + j * 0.012, gain * 0.16, -0.35)
        if drums:
            if i % 2 == 0: music.add(soft_kick(0.25, 100, 48), tt, gain * 0.5)
            else: music.add(hp(noise(0.1), 1800) * fade(np.ones(secs(0.1)), 0.002, 0.09), tt, gain * 0.2, 0.15)
            for h in (0, 0.5):
                music.add(hp(noise(0.035), 7500) * fade(np.ones(secs(0.035)), 0.001, 0.03), tt + h * BEAT, gain * 0.07, -0.3)

def sneaky(t0, t1, gain=0.26):
    line = ['D3', 'F3', 'A3', 'F3', 'E3', 'G3', 'A#3', 'G3', 'D3', 'F3', 'A3', 'C#4', 'D4', 'A3', 'F3', 'D3']
    i, t = 0, t0
    while t < t1:
        music.add(pluck(midi(nm(line[i % len(line)])), 0.18, 0.45), t, gain, 0.2 if i % 2 else -0.2)
        if i % 4 == 0: music.add(pluck(midi(nm(line[i % len(line)])) * 4, 0.12, 0.8), t + BEAT / 4, gain * 0.35, 0.5)
        i += 1; t += BEAT / 2

# ================= music =================
music.add(twinkle(1760), 0.0, 0.06)
theme(0.12, DIET - 0.35, gain=0.3)                          # hook + the cat waiting
music.add(record_scratch(0.4), DIET - 0.42, 0.12)           # stop dead: silence for "Diet."
music.add(stab(['C4', 'E4', 'G4'], 0.14), DIET_E + 0.05, 0.1)
music.add(stab(['B3', 'D#4', 'F#4'], 0.4, 1600), DIET_E + 0.22, 0.1)   # wah-wah
theme(HAM - 0.05, WHEEE - 0.25, gain=0.24, start=6, drums=False)
music.add(slide_whistle(500, 1900, 0.8), WHEEE - 0.05, 0.12)
theme(WHEEE + 0.9, GLUB - 0.3, gain=0.22, start=11, lead='pluck', drums=False)
for i, n in enumerate(['C4', 'B3', 'A#3']):                  # "we still don't know": confused bwomp
    music.add(pluck(midi(nm(n)), 0.5, 0.3), GLUB_E + 0.35 + i * 0.32, 0.18)
music.add(lp(saw(midi(nm('A3')), 0.9), 900) * env_adsr(secs(0.9), 0.05, 0.2, 0.6, 0.3), GLUB_E + 1.3, 0.06)
# the mayor's speech: pompous
fanfare(SPEECH + 0.1, 0.13)
theme(SPEECH + 1.2, BORING - 0.4, gain=0.2, start=0, lead='whistle', strum=False)
music.add(record_scratch(0.45), BORING - 0.5, 0.13)
# but my dog Pickles: warm theme, birthday, crickets
theme(PICKLES + 0.05, NOTONE - 0.05, gain=0.26, start=24, lead='bells', drums=False)
music.add(party_horn(0.7), NINE + 0.05, 0.1, 0.3)
# betting: full band
theme(BET - 0.05, OPENED - 0.15, gain=0.28, start=0, lead='whistle')
for tt in (BALL, FOOD, SQUIRREL): music.add(stab(['F4', 'A4', 'C5'], 0.12), tt, 0.06)
music.add(twinkle(2349), SLAP + 0.05, 0.1)
# the whole street silent, then a yawn
music.add(stab(['C4', 'G4'], 0.18), YAWN + 1.1, 0.06)
music.add(lp(glide(300, 120, 0.7, 'saw'), 800), YAWN + 1.2, 0.06)
# the cake: fanfare + theme (fair)
fanfare(CAKE + 0.05, 0.16)
theme(CAKE + 0.65, GONE - 0.25, gain=0.27, start=24, lead='bells')
dun_dun(GONE - 0.05, 0.22)
# the trail: sneaky detective pizzicato
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'F4']], DOOR - TRAIL + 0.3, cutoff=900, a=0.4, r=0.4), TRAIL, 0.05)
sneaky(TRAIL + 0.05, DOOR + 0.2, 0.24)
music.add(stab(['D4', 'F4', 'G#4'], 0.6, 1600), DOOR + 0.3, 0.1)  # uh-oh
# from a donut! flashback music box
for i, n in enumerate(['F5', 'A5', 'C6', 'A5', 'G5', 'E5', 'F5']):
    music.add(music_box(midi(nm(n)), 1.2), FLASH + 0.05 + i * 0.27, 0.11, 0.2)
# banned forever: sad trombone
music.add(pad([midi(nm(x)) for x in ['D3', 'F3', 'A3']], FOREVER - BANNED, cutoff=900, a=0.3, r=0.3), BANNED, 0.06)
sad_trombone(FOREVER + 0.55, 0.2)
# Pickles stands up: heroic build
music.add(pad([midi(nm(x)) for x in ['F2', 'C3', 'F3', 'A3']], CAMS - STOOD0, cutoff=1300, a=0.6, r=0.3), STOOD0, 0.12)
music.add(stab(['F3', 'C4', 'F4', 'A4'], 0.5, 2000), STOOD, 0.12)
music.add(soft_kick(0.8, 60, 30), STOOD, 0.35)
music.add(drone(43.65, ANDSAID - CAMS, 0.8, 0.2, beat=0.3), CAMS, 0.12)
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'D4', 'F4']], ANDSAID - QUIET, cutoff=1100, a=2.0, r=0.1), QUIET, 0.07)
t = NINEY
while t < ANDSAID - 0.3:
    music.add(heartbeat(), t, 0.3); t += 0.82
music.add(riser(ANDSAID - LOOKED, 200, 2600), LOOKED, 0.06)
# DELICIOUS: silence ... then sparkle and a triumphant chord
music.add(twinkle(1568), DELICIOUS_E - 0.1, 0.1)
music.add(stab(['F3', 'C4', 'F4', 'A4', 'C5'], 0.9, 2400), DELICIOUS_E + 0.05, 0.1)
# after the burp: the band comes back for the laugh
theme(BIG + 0.5, CHOC - 0.6, gain=0.27, start=0, lead='whistle')
# the twist: mysterious pizzicato under the slippers
music.add(pad([midi(nm(x)) for x in ['D3', 'G#3', 'C4']], WINK1 - CHOC, cutoff=1000, a=0.3, r=0.5), CHOC + 0.1, 0.07)
dun_dun(CHOC + 0.1, 0.16)
music.add(twinkle(2637), WINK1 - 0.05, 0.12)
music.add(twinkle(3136), WINK2 - 0.02, 0.12)
theme(WINK2 + 0.5, D - 0.3, gain=0.24, start=36, lead='bells')
music.add(stab(['F3', 'C4', 'F4', 'A4'], 1.4, 2400), min(D - 1.6, END_VO + 1.6), 0.12)

# ================= sfx =================
amb.add(birds(D, seed=7), 0, 0.045, 0.3)
amb.add(lp(noise(D), 700) * 0.03, 0, 1.0)
# hook: dogs bark softly in the street
sfx.add(bp(noise(0.12), 500, 1800) * np.exp(-np.arange(secs(0.12)) / SR * 30), 1.2, 0.08, -0.4)
sfx.add(pop(), w('l01', 9), 0.12, 0.3)                       # 1 WORD ONLY bubble pops
# dining room: chewing, then the fork drops
for i in range(8): sfx.add(lp(noise(0.08), 700) * fade(np.ones(secs(0.08)), 0.01, 0.06), ls('l03') + 0.2 + i * 0.4, 0.05, 0.1)
for i, dt in enumerate((0, 0.13, 0.22, 0.29)): sfx.add(clink(i), FORK_LAND + dt, 0.22 / (1 + i * 0.6), 0.1)
# hamster wheel squeaking
t = HAM + 0.1
while t < ls('l04b') - 0.1:
    sp = 0.33 if t < WHEEE - 0.15 else 0.11
    sfx.add(squeak(int(t * 100)), t, 0.06, 0.25); t += sp
# goldfish bubbles
for i in range(9): sfx.add(plop(i), ls('l04b') + 0.1 + i * 0.35, 0.05, 0.2)
sfx.add(plop(11), GLUB + 0.02, 0.12, 0.0)
# classroom murmur
crowd([("Huh?", 'am_puck', 240, 1.12), ("What?", 'af_sky', 265, 1.12), ("Glub?", 'af_bella', 240, 1.1)], MEANS + 0.5, 0.045, 0.3)
# the mayor's speech: crowd murmur + applause patter
crowd([("Yay!", 'af_nicole', 210, 1.0), ("Woo!", 'am_michael', 130, 1.0), ("Go mayor!", 'af_sky', 250, 1.1)], SPEECH + 0.3, 0.035, 0.2)
crowd(LAUGHS, BORING_E - 0.05, 0.06, 0.13)
crowd(LAUGHS[::-1][:4], BORING_E + 0.7, 0.04, 0.17)
# Pickles' birthday: kids cheer, then crickets
crowd([("Yay!", 'af_sky', 270, 1.12), ("Happy birthday!", 'af_bella', 245, 1.1)], NINE + 0.25, 0.045, 0.3)
amb.add(crickets(2.0, seed=4), NOTONE + 0.2, 0.08)
# betting: ka-ching for each bet, a crowd buzz
for tt in (BALL, FOOD, SQUIRREL): sfx.add(ka_ching(), tt + 0.02, 0.13, 0.25)
crowd([("Ball!", 'am_michael', 125, 1.0), ("Food!", 'af_nicole', 215, 1.0), ("Squirrel!", 'am_puck', 240, 1.12), ("Bacon!", 'af_sky', 260, 1.12)], BET + 0.4, 0.03, 0.42)
sfx.add(lp(noise(0.1), 900) * np.exp(-np.arange(secs(0.1)) / SR * 40), SLAP - 0.02, 0.25)   # slap
sfx.add(kiss(), SLAP + 0.18, 0.14, 0.2)
# kids following Pickles to school
for i in range(10): sfx.add(step_sound(i, True), KIDS + 0.05 + i * 0.17, 0.06, (-0.3, 0.3)[i % 2])
crowd([("Pickles!", 'af_sky', 270, 1.12), ("Say something!", 'am_puck', 245, 1.12)], KIDS + 0.4, 0.045, 0.35)
# the news van arrives
sfx.add(engine(1.6), VAN - 0.3, 0.12, 0.4)
sfx.add(brake(0.55), VAN + 0.9, 0.04, 0.4)
sfx.add(lp(noise(0.12), 600), VAN + 1.35, 0.1, 0.3)    # door
for i in range(8): sfx.add(step_sound(i + 3, False), REPORTER + 0.05 + i * 0.3, 0.035, -0.1)
sfx.add(soft_kick(0.1, 200, 120), REPORTER + 1.9, 0.05)    # mic bump
# every time he opened his mouth: a hush, an 'ooh', then dead silence ... yawn ... groan
crowd(GASPS, OPENED - 0.1, 0.035, 0.1)
amb.add(wind(1.8, 400), SILENT + 0.1, 0.04)
sfx.add(dog_yawn(1.25), YAWN - 0.05, 0.22)
crowd([("Awww!", 'am_michael', 120, 1.0), ("Awww!", 'af_nicole', 205, 1.0), ("Come on!", 'am_puck', 235, 1.12), ("Ugh!", 'af_sky', 255, 1.12)], YAWN + 1.0, 0.05, 0.12)
# the fair: cheering, the table creaks
crowd([("Woo!", 'af_sky', 265, 1.12), ("Yeah!", 'am_michael', 130, 1.0), ("Cake!", 'am_puck', 240, 1.12), ("Wow!", 'af_nicole', 210, 1.0)], CAKE + 0.3, 0.04, 0.2)
sfx.add(creak(0.9, 3), CREAK - 0.05, 0.12, 0.1)
# gone: the mayor's gasp
sfx.add(voice("Noooo!", 'am_onyx', f0=140, formant=1.0, speed=0.9), GONE + 0.15, 0.05)
# trail: tiptoes along the crumbs
for i in range(7): sfx.add(step_sound(i + 9, True), TRAIL + 0.15 + i * 0.29, 0.05, (-0.2, 0.2)[i % 2])
sfx.add(creak(1.0, 6), DOOR - 0.25, 0.1, -0.1)                # our front door opens
crowd(GASPS, FACE + 0.25, 0.045, 0.12)
# flashback in and out
sfx.add(whoosh(0.5), FLASH - 0.2, 0.2)
for i in range(4): sfx.add(lp(noise(0.07), 900) * fade(np.ones(secs(0.07)), 0.01, 0.05), FLASH + 0.2 + i * 0.32, 0.06)  # munch
sfx.add(whoosh(0.45), BACK - 0.25, 0.18)
crowd([("Boo!", 'am_michael', 120, 1.0), ("Liar!", 'af_nicole', 205, 1.0), ("Boo!", 'am_puck', 230, 1.12), ("Cake thief!", 'af_sky', 255, 1.12)], BACK + 0.1, 0.04, 0.22)
sfx.add(record_scratch(0.35), FOREVER + 0.42, 0.08)
# Pickles stands: collar jingle, the cameras turn, a hush
for i in range(3): sfx.add(bell(3500 + i * 400, 0.3), STOOD + 0.05 + i * 0.07, 0.05, 0.2)
sfx.add(servo(0.55), CAMS + 0.05, 0.08, 0.4); sfx.add(servo(0.5), CAMS + 0.15, 0.06, -0.4)
sfx.add(whoosh(0.5), CAMS + 0.05, 0.12)
amb.add(wind(ANDSAID - QUIET, 380), QUIET, 0.03)
t = NINEY + 0.1; i = 0
while t < ANDSAID - 0.4:
    sfx.add(step_sound(20 + i, True), t, 0.06, 0.0); t += 0.42; i += 1
# the burp, the crowd loses it
sfx.add(burp(1.2), BURP - 0.02, 0.14, 0.0)
sfx.add(lp(noise(0.4), 500) * fade(np.ones(secs(0.4)), 0.02, 0.3), BURP + 0.05, 0.08)
crowd(LAUGHS, le('l21') - 0.2, 0.05, 0.12)
crowd(LAUGHS[2:], le('l21') + 0.5, 0.04, 0.18)
# grandma: ticket sparkle, ka-ching, money rain, cheering
sfx.add(twinkle(2093), GRANDMA + 0.05, 0.08)
sfx.add(ka_ching(), WON + 0.1, 0.18, 0.0)
for i in range(14): sfx.add(lp(rustle(0.3, i), 3000), WON + 0.3 + i * 0.12, 0.05, (-0.5, 0.5)[i % 2])
crowd([("Woo!", 'af_sky', 265, 1.12), ("Grandma!", 'am_puck', 240, 1.12), ("Yeah!", 'am_michael', 130, 1.0), ("Wow!", 'af_nicole', 210, 1.0)], WON + 0.25, 0.045, 0.2)
# winks
sfx.add(bell(3136, 0.5), WINK1 - 0.02, 0.06, -0.2)
sfx.add(bell(3520, 0.5), WINK2 + 0.02, 0.06, 0.2)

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
bed = mus * 0.45 + am * 0.5
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 0.78 + to_st(vo, 0) * 0.92
if os.environ.get('STEMS'):
    sf.write(f"{B}/stem_bed.wav", (bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 0.78).astype(np.float32), SR)
    sf.write(f'{B}/stem_vo.wav', (to_st(vo, 0) * 0.92).astype(np.float32), SR)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
