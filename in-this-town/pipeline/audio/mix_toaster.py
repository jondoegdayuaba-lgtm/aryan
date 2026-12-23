"""Score + sound design for "In This Town: The Toaster Robot" (Part 16, funny + heartfelt underdog).

Usage: venv/bin/python audio/mix_toaster.py render/ep/toaster/build
Writes <build>/mix.wav (48 kHz stereo).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/toaster/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- the picture's timeline (matches ep/toaster/shots.js) ----
BROKE, GRANDPA, GARAGE = ls('l05'), w('l05', 8), w('l05', 12)
REVEAL = ls('l06') + 0.15
MOPS, EYES, NAME, ONETHING = w('l06', 5), w('l06', 10), ls('l07'), w('l07', 4)
TOAST = [w('b1', 0), w('b2', 0), w('b3', 0), w('b4', 0)]
TOAST_E = [le('b1'), le('b2'), le('b3'), le('b4')]
ASK1, ASK2 = ls('l08'), ls('l09')
BIKE, STOMP, ROLL, SAID = ls('l10'), w('l10', 5), w('l10', 7), w('l10', 13)
LAUGH, JUNKBOT, STUCK = ls('l11'), w('l11', 5), w('l11', 9)
RACE, LAST, FORTY = ls('l12'), w('l12', 4), w('l12', 7)
NIGHT, WISH = ls('l13'), w('l13', 6)
MORNING, GONE, SORRY = ls('l14'), w('l14', 5), w('l14', 15)
SEARCH, JUNK = ls('l15'), w('l15', 5)
TAPE, FAN, UMB, HORN, TRYING, HOP, FORME = ls('l16'), w('l16', 2), w('l16', 4), w('l16', 8), w('l16', 11), w('l16', 13), w('l16', 17)
TOLD, WANTED = ls('l17'), w('l17', 9)
LOVE = w('l17', 10) + 0.25
CHAMP, THERE = ls('l18'), w('l18', 5)
GIANT, ARENA_IN, RED0, RED = ls('l19'), w('l19', 5), w('l19', 11), w('l19', 12)
SMASH1, SMASH2, HEADING = w('l20', 3) - 0.1, w('l20', 9) - 0.1, w('l20', 10)
JAKE, SWAT, EMMA, ERROR = ls('l21'), w('l21', 3), w('l21', 7), w('l21', 14)
SWITCH, FEET = ls('l22'), w('l22', 9)
FORWARD, DIAL0, DIAL1 = ls('l23'), w('l23', 5), w('l23', 14) + 0.2
SQUASH, POP = ls('l24'), w('l24', 1)
FLY, LAND = ls('l25'), w('l25', 13)
THUD = le('l25') + 0.05 + 0.7
CRAZY, WON, BRAD = ls('l26'), ls('l27'), w('l27', 4)
HUSH, NO, NO_E = ls('l28'), w('b5', 0), le('b5')
KIDS, LASTNIGHT, TEACH, MICRO, WALK = ls('l29'), w('l29', 7), w('l29', 16), w('l29', 18), w('l29', 20)
END_VO = le('l29')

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
CHEERS = [("Woo!", 'af_sky', 265, 1.12), ("Yeah!", 'am_michael', 130, 1.0), ("Go go go!", 'am_puck', 240, 1.12), ("Wooo!", 'af_nicole', 210, 1.0),
          ("Yay!", 'af_bella', 245, 1.1), ("Whoo!", 'am_onyx', 110, 1.0)]
SCREAMS = [("Aaaah!", 'af_sky', 300, 1.12), ("Run!", 'am_michael', 140, 1.0), ("Aaah!", 'af_nicole', 260, 1.0), ("Help!", 'am_puck', 250, 1.12),
           ("Aaaaah!", 'af_bella', 290, 1.1)]

def roar(d, cutoff=1800, seed=3):
    """a big stadium crowd bed"""
    r = np.random.default_rng(seed)
    x = bp(r.normal(0, 1, secs(d)), 300, cutoff) * (0.8 + 0.2 * lp(r.normal(0, 1, secs(d)), 3) * 6)
    return fade(x / np.abs(x).max(), 0.3, 0.8)

# ---- robot + slapstick effects ----
def bleep(f, d=0.12, duty=0.5):
    t = tvec(d)
    x = sps.square(2 * np.pi * f * t, duty) * 0.7 + np.sin(2 * np.pi * f * t) * 0.3
    return lp(x, 4200) * env_adsr(secs(d), 0.004, 0.04, 0.6, 0.03)

def beeps(seed=0, n=5, d=0.075):
    r = np.random.default_rng(seed)
    out = np.zeros(secs(n * d + 0.1))
    for i in range(n):
        b = bleep(r.choice([880, 1047, 1175, 1319, 1568, 1760]), d * 0.9)
        out[secs(i * d):secs(i * d) + len(b)] += b
    return out / np.abs(out).max()

def boing(f0=230, d=0.7):
    t = tvec(d)
    f = f0 * (1 + 0.55 * np.exp(-t * 7) * np.sin(2 * np.pi * 13 * t)) * (1 + 0.6 * np.exp(-t * 10))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.2)
    return fade(x, 0.002, 0.08)

def toaster_pop():
    """the clunk of the lever, a spring boing"""
    c = lp(noise(0.05), 3000) * np.exp(-np.arange(secs(0.05)) / SR * 90)
    out = np.zeros(secs(0.8)); out[:len(c)] += c / np.abs(c).max()
    b = boing(260, 0.7); out[secs(0.03):secs(0.03) + len(b)] += b[:len(out) - secs(0.03)] * 0.8
    return out / np.abs(out).max()

def ding(f=2349):
    return bell(f, 1.2, partials=((1, 1.0, 2.2), (2.76, 0.35, 4), (5.4, 0.15, 6)))

def bonk(f0=900):
    d = 0.22; t = tvec(d)
    f = f0 * np.exp(-t * 7)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 16) + lp(noise(d), 1500) * np.exp(-t * 60) * 0.6
    return fade(x / np.abs(x).max(), 0.001, 0.03)

def stomp(seed=0, big=1.0):
    r = np.random.default_rng(seed)
    k = soft_kick(0.7, 70 * big, 26)
    th = lp(r.normal(0, 1, secs(0.5)), 220) * np.exp(-np.arange(secs(0.5)) / SR * 9)
    rat = bp(r.normal(0, 1, secs(0.4)), 1500, 5000) * np.exp(-np.arange(secs(0.4)) / SR * 14) * 0.25
    out = np.zeros(secs(0.8)); out[:len(k)] += k
    out[:len(th)] += th / np.abs(th).max() * 0.8; out[secs(0.02):secs(0.02) + len(rat)] += rat
    return out / np.abs(out).max()

def crash(d=1.6, seed=0):
    """wood + metal breaking: a thump, splinters, clatter"""
    r = np.random.default_rng(seed)
    out = np.zeros(secs(d))
    k = soft_kick(0.5, 80, 30); out[:len(k)] += k
    sp = bp(r.normal(0, 1, secs(0.6)), 700, 6000) * np.exp(-np.arange(secs(0.6)) / SR * 6); out[:len(sp)] += sp / np.abs(sp).max() * 0.6
    for i in range(26):   # clatter: pieces landing
        t0 = 0.08 + r.uniform(0, d - 0.3)
        p = bp(r.normal(0, 1, secs(0.05)), r.uniform(800, 2500), r.uniform(3000, 7000)) * np.exp(-np.arange(secs(0.05)) / SR * 70)
        out[secs(t0):secs(t0) + len(p)] += p / np.abs(p).max() * r.uniform(0.15, 0.4) * (1 - t0 / d)
    return fade(out / np.abs(out).max(), 0.001, 0.2)

def swoosh_hit():
    out = np.zeros(secs(0.6))
    wsh = whoosh(0.3); out[:len(wsh)] += wsh * 0.6
    hit = bp(noise(0.08), 400, 3500) * np.exp(-np.arange(secs(0.08)) / SR * 50)
    k = soft_kick(0.25, 140, 60)
    out[secs(0.24):secs(0.24) + len(hit)] += hit / np.abs(hit).max(); out[secs(0.24):secs(0.24) + len(k)] += k * 0.8
    return out / np.abs(out).max()

def siren(d=1.6):
    t = tvec(d)
    f = np.where((t * 3.2) % 1 < 0.5, 740, 960)
    x = lp(sps.square(2 * np.pi * np.cumsum(f) / SR), 2200)
    return fade(x * 0.8, 0.02, 0.2)

def power_down(d=1.5):
    t = tvec(d)
    f = 620 * (40 / 620) ** (t / d)
    x = lp(sps.sawtooth(2 * np.pi * np.cumsum(f) / SR), 2400) * np.exp(-t * 0.8)
    return fade(x / np.abs(x).max(), 0.01, 0.3)

def power_up(d=0.8):
    t = tvec(d)
    f = 90 * (900 / 90) ** (t / d)
    x = lp(sps.sawtooth(2 * np.pi * np.cumsum(f) / SR), 3000) * np.minimum(1, t / 0.1)
    return fade(x / np.abs(x).max(), 0.01, 0.06)

def error_buzz():
    out = np.zeros(secs(0.75))
    for i in range(2):
        t = tvec(0.28); x = lp(sps.square(2 * np.pi * 116 * t) + 0.5 * sps.square(2 * np.pi * 233 * t), 1600)
        out[secs(i * 0.36):secs(i * 0.36) + len(x)] += fade(x, 0.005, 0.02)
    return out / np.abs(out).max()

def tape_rip(d=0.55, seed=0):
    r = np.random.default_rng(seed)
    n = secs(d); t = np.arange(n) / SR
    crackle = (r.random(n) < 0.06).astype(float) * r.uniform(0.3, 1, n)
    x = bp(r.normal(0, 1, n) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 34 * t))) + crackle * 2, 1200, 7000)
    return fade(x / np.abs(x).max() * np.minimum(1, (d - t) / 0.08 + 0.2), 0.01, 0.05)

def fan_whir(d, seed=0):
    t = tvec(d)
    x = lp(saw(38, d) * 0.4 + bp(noise(d), 300, 1400) * 0.6, 1600) * (0.75 + 0.25 * np.sin(2 * np.pi * 26 * t))
    return fade(x / np.abs(x).max(), 0.2, 0.3)

def car_horn(d=0.45):
    t = tvec(d)
    x = sps.square(2 * np.pi * 415 * t, 0.4) + sps.square(2 * np.pi * 523 * t, 0.4) * 0.8
    x = bp(x, 300, 3200) * env_adsr(secs(d), 0.01, 0.05, 0.9, 0.06)
    return x / np.abs(x).max()

def jet(d, seed=0):
    r = np.random.default_rng(seed)
    t = tvec(d)
    x = bp(r.normal(0, 1, secs(d)), 400, 3500) * 0.7 + lp(r.normal(0, 1, secs(d)), 160) * 0.6
    return fade(x / np.abs(x).max() * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.2, 0.05, 0.1)

def zoom_by(d=0.9, seed=0):
    """a racer passing: rising then falling pitch whine + air"""
    t = tvec(d)
    f = 520 * (1 + 0.35 * np.tanh((d / 2 - t) * 6))
    x = lp(sps.sawtooth(2 * np.pi * np.cumsum(f) / SR), 2500) * 0.4 + bp(noise(d), 600, 5000) * 0.6
    return fade(x / np.abs(x).max() * np.exp(-((t - d / 2) / (d / 3.2)) ** 2), 0.01, 0.05)

def ratchet(n, d, f0=1800):
    out = np.zeros(secs(d + 0.1))
    for i in range(n):
        f = f0 * (1 + 0.6 * i / max(1, n - 1))
        c = bell(f, 0.06, partials=((1, 1.0, 30), (2.3, 0.5, 40)))
        k = secs(i * d / n); out[k:k + len(c)] += c[:len(out) - k]
    return out / np.abs(out).max()

def squeak(seed=0):
    r = np.random.default_rng(seed)
    d = 0.07; t = tvec(d)
    f = r.uniform(1700, 2300) * (1 + 0.15 * t / d)
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d), 0.003, 0.01)

def clank(seed=0):
    r = np.random.default_rng(seed)
    return ov(bell(r.uniform(700, 900), 0.25, partials=((1, 1.0, 16), (2.6, 0.6, 22), (4.1, 0.3, 30))), lp(noise(0.03), 2500) * 0.4)

def micro_beep(n=3):
    out = np.zeros(secs(n * 0.22 + 0.1))
    for i in range(n):
        b = bleep(1960, 0.13, 0.5); out[secs(i * 0.22):secs(i * 0.22) + len(b)] += b
    return out / np.abs(out).max()

def sparks(d, seed=0):
    r = np.random.default_rng(seed)
    out = np.zeros(secs(d))
    t = 0.0
    while t < d - 0.1:
        n = secs(r.uniform(0.03, 0.12))
        x = hp(r.normal(0, 1, n), 3000) * (r.random(n) < 0.35) * np.exp(-np.arange(n) / SR * 20)
        out[secs(t):secs(t) + n] += x[:len(out) - secs(t)]
        t += r.uniform(0.05, 0.25)
    return out / (np.abs(out).max() + 1e-9)

def slide_whistle(f0, f1, d):
    t = tvec(d)
    f = f0 * (f1 / f0) ** (t / d) * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.08 * bp(noise(d), 1500, 6000)
    return fade(x / np.abs(x).max(), 0.02, 0.08)

def record_scratch(d=0.45):
    t = tvec(d)
    f = 900 * np.exp(-((t - d * 0.45) / (d * 0.28)) ** 2) + 180
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sps.sawtooth(ph) * 0.5 + bp(noise(d), 600, 4000) * 0.7
    x = bp(x, 250, 5000) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.5
    return fade(x / np.abs(x).max(), 0.003, 0.05)

def heartbeat():
    out = np.zeros(secs(0.6))
    a = soft_kick(0.25, 70, 38); out[:len(a)] += a
    b = soft_kick(0.25, 60, 34); out[secs(0.22):secs(0.22) + len(b)] += b * 0.7
    return out

def twinkle(base=2093):
    return ov(shimmer(1.2, base) * 0.6, bell(base, 1.4) * 0.5, bell(base * 1.5, 1.2) * 0.3)

def brass(f, d, bright=2200):
    x = saw(f, d) * 0.5 + saw(f * 1.004, d) * 0.35 + saw(f * 0.5, d) * 0.25
    return lp(x, bright) * env_adsr(secs(d), 0.03, 0.12, 0.75, 0.12)

def stab(names, d=0.22, bright=2600):
    return ov(*[brass(midi(nm(n)), d, bright) for n in names])

def fanfare(t0, gain=0.2):
    for i, n in enumerate(['D4', 'G4', 'B4']):
        music.add(stab([n], 0.16), t0 + i * 0.15, gain)
    music.add(stab(['G3', 'D4', 'G4', 'B4', 'D5'], 1.2), t0 + 0.45, gain * 1.1)
    music.add(soft_kick(0.6, 70, 35), t0 + 0.45, gain * 1.5)

def sad_trombone(t0, gain=0.2):
    t = t0
    for n, dur in [('A3', 0.3), ('G#3', 0.3), ('G3', 0.3), ('F#3', 0.9)]:
        f = midi(nm(n)); d = dur + 0.05; tt = tvec(d)
        vib = 1 + (0.012 * np.sin(2 * np.pi * 5.5 * tt) if dur > 0.5 else 0 * tt)
        music.add(lp(saw(f, d) * 0.6 + saw(f * 1.003, d) * 0.4, 1400) * env_adsr(secs(d), 0.03, 0.1, 0.8, 0.08) * vib, t, gain, 0.1)
        t += dur

# ---- original bleepy theme in G major, 122 bpm ----
BEAT = 60 / 122
THEME = [('G4', .5), ('B4', .5), ('D5', .5), ('B4', .5), ('C5', 1), ('A4', 1),
         ('B4', .5), ('D5', .5), ('G5', .5), ('F#5', .5), ('E5', 1), ('D5', 1),
         ('C5', .5), ('E5', .5), ('G5', .5), ('E5', .5), ('D5', 1), ('B4', 1),
         ('A4', .5), ('B4', .5), ('C5', .5), ('A4', .5), ('D5', 2),
         ('G4', .5), ('B4', .5), ('D5', .5), ('B4', .5), ('C5', 1), ('E5', 1),
         ('D5', .5), ('C5', .5), ('B4', .5), ('A4', .5), ('B4', 1), ('G4', 1),
         ('C5', .5), ('D5', .5), ('E5', .5), ('F#5', .5), ('G5', 1), ('E5', 1),
         ('D5', 1), ('F#5', 1), ('G5', 2)]
CHORDS = [['G2', 'D3', 'B3', 'D4', 'G4'], ['E2', 'B2', 'G3', 'B3', 'E4'], ['C2', 'G2', 'E3', 'G3', 'C4'], ['D2', 'A2', 'F#3', 'A3', 'D4'],
          ['G2', 'D3', 'B3', 'D4', 'G4'], ['E2', 'B2', 'G3', 'B3', 'E4'], ['C2', 'G2', 'E3', 'G3', 'C4'], ['D2', 'A2', 'F#3', 'A3', 'D4']]
# the same tune, slow and in E minor, for the sad part
SAD = [('E4', 1), ('G4', 1), ('B4', 1.5), ('A4', .5), ('G4', 1), ('F#4', 1), ('E4', 2),
       ('C5', 1), ('B4', 1), ('A4', 1.5), ('G4', .5), ('F#4', 1), ('G4', 1), ('B4', 2),
       ('E4', 1), ('G4', 1), ('B4', 1.5), ('A4', .5), ('G4', 1), ('A4', 1), ('B4', 2),
       ('C5', 1), ('B4', 1), ('A4', 1), ('F#4', 1), ('E4', 4)]
SAD_CH = [['E2', 'B2', 'G3', 'B3'], ['C2', 'G2', 'E3', 'G3'], ['A1', 'E2', 'C3', 'E3'], ['B1', 'F#2', 'D#3', 'F#3']]

def lead_bleep(f, d, gain, t, pan):
    dd = min(d * 0.9, 0.45)
    music.add(bleep(f, dd, 0.5) * 0.8 + bleep(f * 2, dd, 0.25) * 0.2, t, gain, pan)

def theme(t0, t1, gain=0.3, start=0, lead='bleep', drums=True, bass=True, strum=True, tempo=1.0):
    bt = BEAT / tempo
    t, k = t0, start
    while t < t1 - 0.05:
        n, b = THEME[k % len(THEME)]
        f = midi(nm(n)); d = min(b * bt, t1 - t)
        if lead == 'bleep': lead_bleep(f, d, gain * 0.32, t, 0.2 if k % 2 else -0.2)
        elif lead == 'bells': music.add(ov(music_box(f, 1.2) * 0.8, pluck(f, 0.5, 0.7) * 0.5), t, gain * 0.5, 0.2 if k % 2 else -0.2)
        elif lead == 'brass': music.add(brass(f, d * 0.95, 2600), t, gain * 0.28, 0.1)
        elif lead == 'pluck': music.add(pluck(f, 0.4, 0.6), t, gain * 0.55, 0.15)
        k += 1; t += b * bt
    nb = int((t1 - t0) / bt + 0.5)
    bar0 = sum(b for _, b in THEME[:start % len(THEME)]) / 4
    for i in range(nb):
        tt = t0 + i * bt
        if tt > t1 - 0.05: break
        ch = CHORDS[int(bar0 + i // 4) % len(CHORDS)]
        if bass:
            music.add(pluck(midi(nm(ch[0 if i % 2 == 0 else 1])), 0.4, 0.35), tt, gain * 0.55)
            music.add(bleep(midi(nm(ch[0])) * 2, 0.08, 0.25), tt + bt / 2, gain * 0.08, -0.4)
        if strum and i % 2 == 1:
            for j, x in enumerate(ch[2:]):
                music.add(pluck(midi(nm(x)), 0.22, 0.75), tt + j * 0.012, gain * 0.15, -0.35)
        if drums:
            if i % 2 == 0: music.add(soft_kick(0.25, 100, 48), tt, gain * 0.55)
            else: music.add(hp(noise(0.1), 1800) * fade(np.ones(secs(0.1)), 0.002, 0.09), tt, gain * 0.22, 0.15)
            for h in (0, 0.5):
                music.add(hp(noise(0.035), 7500) * fade(np.ones(secs(0.035)), 0.001, 0.03), tt + h * bt, gain * 0.07, -0.3)

def sad(t0, t1, gain=0.2, start=0, tempo=0.62):
    bt = BEAT / tempo
    t, k = t0, start
    while t < t1 - 0.1:
        n, b = SAD[k % len(SAD)]
        music.add(ov(music_box(midi(nm(n)), 2.2) * 0.8, pluck(midi(nm(n)), 1.2, 0.3) * 0.4), t, gain * 0.55, 0.15 if k % 2 else -0.15)
        k += 1; t += b * bt
    bar = 4 * bt; i = 0
    beat0 = sum(b for _, b in SAD[:start % len(SAD)])
    while t0 + i * bar < t1 - 0.2:
        ch = SAD_CH[int(beat0 / 4 + i) % len(SAD_CH)]
        dd = min(bar + 0.6, t1 - (t0 + i * bar) + 0.6)
        music.add(pad([midi(nm(x)) for x in ch], dd, cutoff=1000, a=0.5, r=0.6), t0 + i * bar, gain * 0.32)
        i += 1

def ostinato(t0, t1, gain=0.22, root='D2'):
    """driving action bass for the giant"""
    seq = [0, 0, 3, 0, 5, 0, 7, 5]
    t, i = t0, 0
    while t < t1 - 0.05:
        f = midi(nm(root) + seq[i % len(seq)])
        x = lp(saw(f, BEAT / 2 * 0.9) + saw(f * 1.006, BEAT / 2 * 0.9) * 0.6, 900) * env_adsr(secs(BEAT / 2 * 0.9), 0.005, 0.08, 0.6, 0.05)
        music.add(x, t, gain, -0.1)
        if i % 4 == 0: music.add(soft_kick(0.3, 90, 40), t, gain * 1.6)
        if i % 4 == 2: music.add(hp(noise(0.12), 1500) * fade(np.ones(secs(0.12)), 0.002, 0.1), t, gain * 0.5, 0.2)
        i += 1; t += BEAT / 2

def sneaky(t0, t1, gain=0.24):
    line = ['E3', 'G3', 'B3', 'G3', 'F#3', 'A3', 'C4', 'A3', 'E3', 'G3', 'B3', 'D#4', 'E4', 'B3', 'G3', 'E3']
    i, t = 0, t0
    while t < t1:
        music.add(pluck(midi(nm(line[i % len(line)])), 0.18, 0.45), t, gain, 0.2 if i % 2 else -0.2)
        i += 1; t += BEAT / 2

# ================= music =================
music.add(power_up(0.7), 0.0, 0.08)
theme(0.15, BROKE - 0.3, gain=0.3)                                    # hook: every kid gets a robot
music.add(stab(['D4', 'G4', 'B4'], 0.3), w('l04', 12) - 0.05, 0.09)    # "the size of a house"
music.add(soft_kick(0.8, 60, 28), w('l04', 12), 0.35)
# but my family's broke: the tune slows down on a music box
sad(BROKE + 0.05, REVEAL - 0.15, gain=0.2, start=0, tempo=0.8)
music.add(twinkle(2349), REVEAL - 0.05, 0.12)                          # ta-da
theme(REVEAL + 0.1, TOAST[0] - 0.35, gain=0.24, start=0, lead='bells', drums=False)
# Toast. x3: the band stops dead each time, then a little "ding"
for i in range(3):
    music.add(record_scratch(0.32), TOAST[i] - 0.38, 0.09)
theme(TOAST_E[0] + 0.35, TOAST[1] - 0.3, gain=0.22, start=8, lead='bleep', drums=False)
theme(TOAST_E[1] + 0.3, TOAST[2] - 0.3, gain=0.22, start=16, lead='bleep', drums=False)
# the bike: the giant's tension, then the tiny hero
music.add(drone(36.7, SAID - BIKE + 0.4, 0.4, 0.4, beat=0.2), BIKE, 0.12)
for i, n in enumerate(['G3', 'A3', 'B3', 'D4']):
    music.add(pluck(midi(nm(n)), 0.3, 0.6), ROLL + i * 0.3, 0.14)
music.add(record_scratch(0.3), TOAST[3] - 0.35, 0.08)
# everyone laughed: sad trombone
sad_trombone(LAUGH + 0.1, 0.16)
music.add(pad([midi(nm(x)) for x in ['E3', 'G3', 'B3']], STUCK - JUNKBOT + 0.6, cutoff=900, a=0.2, r=0.4), JUNKBOT, 0.06)
# the race: fast band, then last ... forty minutes
theme(RACE - 0.05, LAST - 0.05, gain=0.3, start=24, tempo=1.25)
music.add(slide_whistle(1600, 300, 0.9), LAST + 0.05, 0.1)
sad(FORTY + 0.4, NIGHT - 0.1, gain=0.12, start=21, tempo=0.9)
# the wish: sad, the next morning: alone
sad(NIGHT + 0.1, SEARCH - 0.2, gain=0.22, start=0)
music.add(twinkle(1760), SORRY - 0.05, 0.06)
# the search: sneaky pizzicato; the junkyard: the tune on plucks, hopeful
sneaky(SEARCH + 0.05, JUNK + 0.3, 0.2)
theme(JUNK + 0.4, FORME - 0.2, gain=0.17, start=0, lead='pluck', drums=False, strum=False)
# "For me." ... "I wanted him.": the warm swell
sad(FORME - 0.1, CHAMP - 0.25, gain=0.2, start=7, tempo=0.75)
music.add(pad([midi(nm(x)) for x in ['G2', 'D3', 'B3', 'D4', 'G4']], CHAMP - WANTED + 0.4, cutoff=1500, a=0.8, r=0.6), WANTED - 0.2, 0.13)
music.add(twinkle(2637), LOVE, 0.12)
# the championship: fanfare + full band
fanfare(CHAMP + 0.02, 0.17)
theme(CHAMP + 0.65, GIANT - 0.2, gain=0.3, start=0, lead='brass')
# the giant: stomps, a red alarm, the action ostinato
music.add(drone(36.7, RED0 - GIANT, 0.3, 0.3, beat=0.25), GIANT, 0.14)
music.add(stab(['D3', 'F3', 'G#3'], 1.4, 1400), RED, 0.14)
ostinato(RED + 0.3, SWITCH + 3.4, gain=0.2)
music.add(stab(['D3', 'F3', 'A3'], 0.5, 1800), SMASH1, 0.1)
music.add(stab(['C#3', 'E3', 'G#3'], 0.5, 1800), SMASH2, 0.1)
music.add(slide_whistle(1800, 260, 1.0), SWAT + 0.15, 0.09)
# Bolt rolls forward: everything drops away to a heartbeat
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'D4']], POP - FORWARD, cutoff=900, a=0.6, r=0.2), FORWARD, 0.08)
t = FORWARD + 0.2
while t < SQUASH - 0.2:
    music.add(heartbeat(), t, 0.3); t += 0.75
music.add(riser(POP - DIAL0, 180, 3000), DIAL0, 0.07)
# POP! he flies: the theme, big and slow, on brass
music.add(twinkle(1568), POP, 0.1)
music.add(stab(['G3', 'D4', 'G4', 'B4', 'D5'], 1.0, 3000), POP + 0.02, 0.12)
theme(FLY - 0.05, LAND - 0.15, gain=0.26, start=24, lead='brass', drums=False, tempo=0.85)
music.add(pad([midi(nm(x)) for x in ['G2', 'D3', 'G3', 'B3', 'D4']], LAND - FLY, cutoff=2000, a=1.0, r=0.4), FLY, 0.1)
# click. silence. then the whole town goes crazy
fanfare(CRAZY - 0.2, 0.18)
theme(CRAZY + 0.4, HUSH - 0.4, gain=0.3, start=0, lead='bleep')
# "a different word": the band hushes ... "No." ... a bwomp
music.add(pad([midi(nm(x)) for x in ['C3', 'G3', 'E4']], NO - HUSH, cutoff=1000, a=0.4, r=0.1), HUSH, 0.07)
music.add(stab(['C4', 'E4', 'G4'], 0.14), NO_E + 0.12, 0.1)
music.add(stab(['B3', 'D#4', 'F#4'], 0.45, 1600), NO_E + 0.3, 0.1)
# every kid wants a toaster: theme; last night: sneaky
theme(KIDS - 0.05, LASTNIGHT - 0.1, gain=0.26, start=32, lead='bleep')
sneaky(LASTNIGHT + 0.05, END_VO + 0.4, 0.2)
music.add(stab(['G3', 'D4', 'G4', 'B4'], 1.4, 2400), min(D - 1.6, END_VO + 0.7), 0.11)
music.add(twinkle(3136), min(D - 1.5, END_VO + 0.75), 0.08)

# ================= sfx =================
amb.add(birds(D, seed=9), 0, 0.04, 0.3)
amb.add(lp(noise(D), 700) * 0.03, 0, 1.0)
# hook: two robots jet over the street, a present opens, Jake's jet boots, the homework robot's scribbles
sfx.add(jet(2.4, 1), 0.2, 0.1, -0.3)
sfx.add(pop(), w('l01', 10), 0.16, 0.2); sfx.add(power_up(0.5), w('l01', 10) + 0.05, 0.06)
crowd([("Whoa!", 'am_puck', 250, 1.12)], w('l01', 11) + 0.1, 0.04)
sfx.add(jet(1.6, 2), ls('l02') - 0.05, 0.12, 0.3)
for i in range(10): sfx.add(lp(bp(noise(0.06), 2000, 6000), 6000) * fade(np.ones(secs(0.06)), 0.005, 0.04), ls('l03') + 0.1 + i * 0.17, 0.035, 0.3)
sfx.add(beeps(1, 4), ls('l03') + 0.2, 0.05, 0.3)
# Brad's robot: a giant footstep
sfx.add(stomp(1), w('l04', 12) + 0.05, 0.3)
# Grandpa's garage: hammering, welding sparks
for i in range(5): sfx.add(clank(i), GRANDPA + 0.6 + i * 0.36, 0.08, 0.2)
sfx.add(sparks(REVEAL - GARAGE - 0.3, 2), GARAGE, 0.07, -0.2)
sfx.add(cloth(0.5, 3), REVEAL - 0.1, 0.18)                    # the sheet whipped off
sfx.add(power_up(0.6), REVEAL + 0.5, 0.07)
for i in range(3): sfx.add(bleep(1568 + i * 220, 0.08), MOPS + i * 0.32, 0.04, 0.3)
sfx.add(boing(320, 0.6), EYES + 0.3, 0.12)                     # tennis ball eyes on springs
sfx.add(beeps(4, 3), NAME + 0.4, 0.05)
# the toast gags
for i, t in enumerate(TOAST):
    sfx.add(toaster_pop(), t - 0.02, 0.32, 0.0)
    sfx.add(ding(2349), t + 0.35, 0.08, 0.1)
sfx.add(bonk(950), TOAST[1] + 0.1 + 0.75, 0.2)                 # on my head
sfx.add(sizzle(0.9, 4), TOAST[2] + 0.7, 0.08)                   # burnt homework
sfx.add(bonk(600), TOAST[3] + 0.45, 0.2, 0.2)                   # off the giant's shin
# the bike: STOMP
sfx.add(stomp(2, 1.1), STOMP - 0.03, 0.42)
sfx.add(crash(0.9, 2), STOMP, 0.14)
sfx.add(squeak(5), STOMP + 0.2, 0.06)
t = ROLL + 0.05
while t < ROLL + 1.2: sfx.add(squeak(int(t * 50)), t, 0.035, 0.2); t += 0.16
crowd(LAUGHS, LAUGH + 0.1, 0.06, 0.13)
crowd([("Junkbot!", 'am_puck', 235, 1.12), ("Junkbot!", 'af_sky', 260, 1.12)], JUNKBOT + 0.45, 0.045, 0.3)
# the race: start gun, zoom-bys, the stands
sfx.add(soft_kick(0.2, 300, 120), RACE - 0.05, 0.12)
sfx.add(roar(LAST - RACE + 0.6, 2200, 1), RACE, 0.06)
for i in range(4): sfx.add(zoom_by(0.8, i), RACE + 0.3 + i * 0.22, 0.14, (-0.5, 0.5)[i % 2])
t = LAST + 0.1
while t < FORTY - 0.1: sfx.add(squeak(int(t * 40)), t, 0.03); t += 0.3
amb.add(crickets(NIGHT - FORTY, seed=6), FORTY + 0.1, 0.07)
crowd([("Yaaay...", 'am_puck', 235, 1.12)], FORTY + 0.5, 0.03)
# night
amb.add(crickets(MORNING - NIGHT, seed=7), NIGHT, 0.05)
sfx.add(power_down(0.9) * 0.5, w('l13', 13) + 0.3, 0.04)        # Bolt's little sad whir
# the search: running steps, "Bolt!"
for i in range(8): sfx.add(step_sound(i, False), SEARCH + 0.05 + i * 0.2, 0.07, (-0.2, 0.2)[i % 2])
sfx.add(voice("Bolt!", 'am_puck', f0=240, formant=1.12, speed=1.0), SEARCH + 1.0, 0.05, -0.2)
# the junkyard: tape, the fan, the umbrella, the horn
amb.add(wind(FORME - JUNK + 2, 600), JUNK, 0.03)
sfx.add(tape_rip(0.5, 1), TAPE + 0.05, 0.1, 0.1)
sfx.add(tape_rip(0.45, 2), FAN + 0.3, 0.09, -0.1)
sfx.add(fan_whir(TOLD - FAN, 1), FAN + 0.15, 0.05, 0.25)
sfx.add(whoosh(0.4), UMB + 0.05, 0.1)                           # umbrella pops open
sfx.add(car_horn(0.35), HORN + 0.05, 0.14, -0.2)
sfx.add(car_horn(0.25), HOP + 0.05, 0.12, -0.2)
sfx.add(boing(200, 0.5), HOP + 0.4, 0.1)
sfx.add(power_down(0.8) * 0.5, FORME + 0.2, 0.04)
sfx.add(twinkle(3136), LOVE + 0.05, 0.05)
# championship: the stands
sfx.add(roar(GIANT - CHAMP + 0.5, 2400, 2), CHAMP, 0.08)
crowd(CHEERS, CHAMP + 0.3, 0.045, 0.2)
for i in range(6): sfx.add(pop(), CHAMP + 0.4 + i * 0.35, 0.05, (-0.5, 0.5)[i % 2])     # confetti poppers
# the giant enters: stomps, eyes turn red, siren
for i in range(5): sfx.add(stomp(10 + i, 1.2), GIANT + 0.3 + i * 0.6, 0.32, 0.1)
crowd([("Ooh!", 'af_nicole', 210, 1.0), ("Whoa!", 'am_michael', 125, 1.0), ("Wow!", 'af_sky', 255, 1.12)], ARENA_IN, 0.035, 0.12)
sfx.add(power_up(0.6), RED0, 0.07); sfx.add(siren(SMASH1 - RED), RED + 0.1, 0.05, 0.2)
crowd([("Uh oh.", 'am_puck', 235, 1.12)], RED + 0.6, 0.04)
# smashes + screams
sfx.add(crash(1.8, 3), SMASH1, 0.4); sfx.add(stomp(20, 1.3), SMASH1, 0.28)
sfx.add(crash(1.6, 4), SMASH2, 0.38); sfx.add(stomp(21, 1.2), SMASH2, 0.26)
sfx.add(sizzle(0.6, 5), SMASH2 + 0.1, 0.05)
crowd(SCREAMS, HEADING - 0.1, 0.05, 0.14)
for i in range(3): sfx.add(stomp(30 + i, 1.2), HEADING + 0.2 + i * 0.65, 0.3, 0.05)
# Jake's robot: jet, SWAT, falling whistle; Emma's robot: bleeps then ERROR
sfx.add(jet(SWAT - JAKE + 0.2, 4), JAKE, 0.1, 0.4)
sfx.add(swoosh_hit(), SWAT - 0.24, 0.32)
sfx.add(beeps(7, 8, 0.07), EMMA + 0.6, 0.07, 0.1)
sfx.add(error_buzz(), ERROR + 0.02, 0.16)
sfx.add(crash(0.7, 6), ERROR + 0.3, 0.12)
# the off switch: wind up high
amb.add(wind(FORWARD - FEET + 0.3, 900), FEET - 0.2, 0.06)
# Bolt rolls forward, the dial clicks to 10
t = FORWARD + 0.05
while t < FORWARD + 0.9: sfx.add(squeak(int(t * 60)), t, 0.035); t += 0.15
sfx.add(ratchet(10, DIAL1 - DIAL0, 1500), DIAL0, 0.12, 0.1)
sfx.add(sizzle(POP - DIAL1, 7), DIAL1, 0.05)
# POP
sfx.add(toaster_pop(), POP - 0.02, 0.4)
sfx.add(stomp(40, 1.4), POP, 0.3)
sfx.add(whoosh(0.9), POP + 0.05, 0.28)
crowd([("Whoa!", 'am_michael', 125, 1.0), ("Ooh!", 'af_sky', 260, 1.12), ("Woah!", 'am_puck', 240, 1.12)], POP + 0.3, 0.04, 0.12)
amb.add(wind(LAND - FLY, 1400), FLY, 0.05)
# landing on the switch: CLICK, power down, THUD
sfx.add(whoosh(0.6), LAND - 0.6, 0.14)
sfx.add(bonk(500), LAND, 0.2)
sfx.add(bell(1800, 0.2, partials=((1, 1.0, 20), (2.4, 0.5, 30))), LAND + 0.02, 0.15)   # click
sfx.add(power_down(1.4), LAND + 0.15, 0.16)
sfx.add(stomp(50, 1.5), THUD, 0.45)
sfx.add(crash(1.2, 8), THUD + 0.02, 0.12)
# the town goes crazy
sfx.add(roar(HUSH - CRAZY, 2600, 4), CRAZY - 0.2, 0.09)
crowd(CHEERS, CRAZY, 0.05, 0.14)
crowd(CHEERS[::-1], CRAZY + 1.2, 0.04, 0.2)
for i in range(8): sfx.add(pop(), CRAZY + 0.2 + i * 0.25, 0.05, (-0.6, 0.6)[i % 2])
sfx.add(ding(2637), WON + 0.3, 0.06)
# "No." ... the crowd cracks up
crowd(LAUGHS, NO_E + 0.6, 0.05, 0.12)
# kids with toaster robots
for i in range(3): sfx.add(toaster_pop(), KIDS + 0.5 + i * 0.45, 0.1, (-0.4, 0.0, 0.4)[i])
# the kitchen: the microwave beeps, clank, clank
amb.add(crickets(D - LASTNIGHT, seed=11), LASTNIGHT, 0.04)
sfx.add(micro_beep(3), MICRO - 0.1, 0.07, 0.2)
t = TEACH + 0.3 + 0.31; i = 0
while t < D - 0.6:
    sfx.add(clank(60 + i), t, 0.07, 0.15); t += 0.63; i += 1
sfx.add(beeps(12, 3), WALK + 0.3, 0.05, -0.2)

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
bed = mus * 0.55 + am * 0.6
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 0.9 + to_st(vo, 0) * 0.92
if os.environ.get('STEMS'):
    sf.write(f"{B}/stem_bed.wav", (bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 0.9).astype(np.float32), SR)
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
