"""Score + sound design for "In This Town: The Hide-and-Seek Champion" (Part 19, comedy, then heartfelt).

Usage: venv/bin/python audio/mix_hide.py render/ep/hide/build
Writes <build>/mix.wav (48 kHz stereo).
Two original themes: a sneaky pizzicato "hide and seek" tune in D minor, and a warm theme for Grandpa in F major.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/hide/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))
easeOut = lambda t: 1 - (1 - clamp(t)) ** 3

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- the picture's timeline (matches ep/hide/shots.js) ----
HUSH, SLIP = w('l01', 15), w('l01', 19) + 0.35
TROPHY0, TROPHY1 = ls('l02'), le('l02') + 0.1
PLAYS, MAYOR_T, FIRE_T, DOGS_T = ls('l03'), w('l03', 2), w('l03', 4), w('l03', 6)
COUNT0, COUNT1, BELL1 = ls('l04'), w('l04', 6), w('l04', 14)
CRAZY = ls('l05')
CAKE_L, PEEK0, PEEK1 = ls('l06'), w('l06', 3), w('l06', 7) - 0.35
MAIL_L, CRACK = w('l06', 7), w('l06', 11)
ORTIZ_L, BIRD0 = ls('l07'), w('l07', 12) + 0.05
SEEKER, PICKED = ls('l08'), w('l08', 6)
G1 = ls('g1')
READY = ls('l09')
FIRST, POP = ls('l10'), ls('b1')
MAILBOX, OPEN = ls('l11'), w('l11', 2)
E1, SLAM = ls('e1'), w('e1', 2) + 0.1
TREE_L, O1 = ls('l12'), ls('o1')
DOG_L, FLIP = ls('l13'), w('l13', 7)
LUNCH, EXCEPT = ls('l14'), w('l14', 6)
BRIDGE_T, TOWER_T, DONUT_T = ls('l15'), w('l15', 5), w('l15', 10)
NOTHING = ls('l16')
SUNSET, IFBELL, FIFTY = ls('l17'), w('l17', 6), w('l17', 13)
BENCH_L, OLDMAN = ls('l18'), w('l18', 10)
PAST0, PAST1 = ls('l19'), le('l19') + 0.5
DOWN_L, DOWN0, DOWN1 = ls('l20'), w('l20', 3), le('l20') + 0.45
G2 = ls('g2')
REVEAL, EVERY, OPEN_T = ls('l21'), w('l21', 3), w('l21', 11)
G3 = ls('g3')
NEXTTO = ls('l22')
RING, FOUND_W = w('l23', 2) - 0.05, w('l23', 12)
DIDNT = ls('l24')
DUCKS_L, STARS = ls('l25'), w('l25', 8)
M1 = ls('m1')
WON, ALONE = ls('l26'), w('l26', 3)
NEXTYEAR, PAPERS, PEEKME = ls('l27'), w('l27', 11), le('l27') + 0.9
END_VO = le('l27')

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

CHEER = [("Yay!", 'af_sky', 270, 1.12), ("Woo!", 'am_puck', 245, 1.12), ("Grandpa!", 'af_bella', 265, 1.1),
         ("Yeah!", 'am_liam', 230, 1.16), ("Woo hoo!", 'af_nicole', 255, 1.1), ("Fifty!", 'am_michael', 150, 1.0)]
HIDE = [("Hide!", 'af_sky', 270, 1.12), ("Quick!", 'am_puck', 245, 1.12), ("Over here!", 'af_bella', 265, 1.1), ("Ha ha!", 'am_liam', 230, 1.16)]

def pad_to(x, d, at=0.0):
    out = np.zeros(secs(max(d, at + len(x) / SR)))
    s = secs(at); out[s:s + len(x)] += x
    return out

# ---- sound effects ----
def quack(seed=0, f=560):
    """a duck: a nasal, falling buzz through a mouth-like formant"""
    r = np.random.default_rng(seed)
    f *= r.uniform(0.85, 1.15)
    d = r.uniform(0.13, 0.19); t = tvec(d)
    ft = f * (1.08 - 0.3 * t / d)
    ph = 2 * np.pi * np.cumsum(ft) / SR
    x = 2 * ((ph / (2 * np.pi)) % 1) - 1
    x = bp(x, 900, 2600) * 1.2 + bp(x, 400, 800) * 0.5 + bp(r.normal(0, 1, len(t)), 1200, 3000) * 0.12
    x *= np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.5 * (1 - 0.4 * t / d)
    return fade(x / (np.abs(x).max() + 1e-9), 0.004, 0.03)

def quacks(t0, n=2, seed=0, gap=0.17):
    return [(quack(seed + i, 560 - 40 * i), t0 + i * gap) for i in range(n)]

def bark(seed=0, f=420, small=False):
    r = np.random.default_rng(seed)
    if small: f = 980
    d = 0.11 if small else 0.16; t = tvec(d)
    ft = f * r.uniform(0.9, 1.1) * (1.25 - 0.5 * t / d)
    ph = 2 * np.pi * np.cumsum(ft) / SR
    x = (2 * ((ph / (2 * np.pi)) % 1) - 1) * 0.7 + bp(r.normal(0, 1, len(t)), 600, 3200) * 0.5
    x = bp(x, 350 if not small else 800, 3200) * np.exp(-t * (14 if not small else 22)) * (1 - np.exp(-t * 400))
    return fade(x / (np.abs(x).max() + 1e-9), 0.002, 0.03)

def tweet(seed=0):
    r = np.random.default_rng(seed)
    out = np.zeros(secs(0.5))
    t0 = 0.0
    for i in range(r.integers(2, 4)):
        d = r.uniform(0.05, 0.09); f0 = r.uniform(3200, 3800); f1 = f0 * r.uniform(1.2, 1.45)
        c = glide(f0, f1, d) * np.sin(np.pi * tvec(d) / d)
        s = secs(t0); out[s:s + len(c)] += c[:len(out) - s]
        t0 += d + r.uniform(0.03, 0.07)
    return fade(out, 0.002, 0.02)

def flap(d=0.6, seed=0):
    r = np.random.default_rng(seed); t = tvec(d)
    x = bp(r.normal(0, 1, len(t)), 400, 2200) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 14 * t))) * (1 - t / d)
    return fade(x / np.abs(x).max(), 0.01, 0.06)

def slide_whistle(f0=500, f1=1500, d=0.45):
    t = tvec(d)
    f = f0 * (f1 / f0) ** (t / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR + 0.003 * f * np.sin(2 * np.pi * 6 * t) / 6) + 0.05 * bp(noise(d), 1500, 5000)
    return fade(x, 0.02, 0.06)

def boing(f=150, d=0.5):
    t = tvec(d)
    f_t = f * (1 + 0.9 * (1 - np.exp(-t * 9))) * (1 + 0.22 * np.sin(2 * np.pi * 17 * t) * np.exp(-t * 4))
    x = np.sin(2 * np.pi * np.cumsum(f_t) / SR) + 0.25 * np.sin(4 * np.pi * np.cumsum(f_t) / SR)
    return fade(x * np.exp(-t * 5.5) / 1.25, 0.003, 0.05)

def squeak(f=1150, d=0.2):
    t = tvec(d)
    f_t = f * (1 + 0.35 * np.sin(np.pi * t / d))
    x = np.sin(2 * np.pi * np.cumsum(f_t) / SR) + 0.3 * np.sin(6 * np.pi * np.cumsum(f_t) / SR) + 0.15 * bp(noise(d), 2000, 5000)
    return fade(x / np.abs(x).max(), 0.01, 0.04)

def poof(big=1.0):
    d = 0.5; t = tvec(d)
    x = bp(noise(d), 250, 2400) * np.exp(-t * 9) * (1 - np.exp(-t * 300))
    return ov(x / np.abs(x).max(), pop() * 0.6, soft_kick(0.3, 90 * big, 50) * 0.5)

def twinkle(base=2093):
    return ov(shimmer(1.2, base) * 0.6, bell(base, 1.4) * 0.5, bell(base * 1.5, 1.2) * 0.3)

def ding(f=1568):
    """a 'found!' counter ding"""
    return ov(bell(f, 0.9, partials=((1, 1.0, 3), (2.0, 0.4, 5), (3.0, 0.2, 7))), bell(f * 1.5, 0.7, partials=((1, 1.0, 4), (2.0, 0.3, 6))) * 0.5)

def tickc(f=2400):
    """a counter blip"""
    return ov(sine(f, 0.035, a=0.001, r=0.02) * 0.8, hp(noise(0.02), 4000) * fade(np.ones(secs(0.02)), 0.001, 0.015) * 0.2)

def tower_dong(f=196):
    return bell(f, 3.0, partials=((0.5, 0.6, 0.8), (1, 1.0, 1.0), (2.0, 0.5, 1.6), (2.76, 0.35, 2.2), (4.1, 0.2, 3.0)))

def page(seed=0, d=0.35):
    """a newspaper page: a crisp rustle and a little snap"""
    return ov(rustle(d, seed) * 0.8, pad_to(hp(noise(0.03), 1500) * fade(np.ones(secs(0.03)), 0.001, 0.02) * 0.6, d, d * 0.7))

def splash(seed=0):
    r = np.random.default_rng(seed); t = tvec(0.6)
    x = bp(r.normal(0, 1, len(t)), 500, 5000) * np.exp(-t * 7) * (1 - np.exp(-t * 200))
    return ov(x / np.abs(x).max() * 0.8, plop(seed) * 0.6)

def siren_blip():
    d = 0.6; t = tvec(d)
    f = np.where((t * 4) % 1 < 0.5, 760, 980)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.8 + 0.2 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return fade(lp(x, 3000), 0.01, 0.1)

def clap_burst(d=1.5, seed=0, rate=28):
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    t = 0.0
    while t < d - 0.05:
        c = bp(r.normal(0, 1, secs(0.03)), 900, 5000) * np.exp(-tvec(0.03) * 120)
        s = secs(t); x[s:s + len(c)] += c[:n - s] * r.uniform(0.3, 1.0)
        t += r.exponential(1 / rate)
    return fade(x / (np.abs(x).max() + 1e-9), 0.08, 0.4)

def heartbeat():
    return ov(soft_kick(0.18, 70, 38), pad_to(soft_kick(0.18, 62, 36) * 0.7, 0.4, 0.2))

def tape_stop(d=0.45):
    t = tvec(d)
    f = 220 * (30 / 220) ** (t / d)
    x = lp(2 * ((np.cumsum(f) / SR) % 1) - 1, 1600) * (1 - t / d)
    return fade(x, 0.003, 0.05)

def thump(seed=0):
    return ov(soft_kick(0.25, 110, 50) * 0.7, step_sound(seed) * 0.5)

# ---- instruments ----
def brass(f, d, bright=2200):
    x = saw(f, d) * 0.5 + saw(f * 1.004, d) * 0.35 + saw(f * 0.5, d) * 0.25
    return lp(x, bright) * env_adsr(secs(d), 0.03, 0.12, 0.75, 0.12)

def stab(names, d=0.22, bright=2600):
    return ov(*[brass(midi(nm(n)), d, bright) for n in names])

def glock(f, d=1.3):
    return ov(music_box(f, d) * 0.7, bell(f * 2, d * 0.6, partials=((1, 1.0, 3), (2.76, 0.3, 6))) * 0.25)

def timp(f=73.4, d=1.2):
    t = tvec(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.5) + 0.4 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t * 5) + lp(noise(d), 300) * np.exp(-t * 25) * 0.6
    return fade(x / np.abs(x).max(), 0.002, 0.2)

def snare(d=0.18):
    t = tvec(d)
    x = bp(noise(d), 1500, 7000) * np.exp(-t * 22) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.6
    return x / np.abs(x).max()

def shaker():
    return hp(noise(0.05), 6000) * fade(np.ones(secs(0.05)), 0.003, 0.04)

def strings(freqs, d, a=0.6, r=0.8, cutoff=2400):
    """a soft string section: detuned saws, slow attack, vibrato"""
    n = secs(d); t = tvec(d); x = np.zeros(n)
    for f in freqs:
        for dt in (-0.004, 0.0, 0.005):
            ph = 2 * np.pi * np.cumsum(f * (1 + dt) * (1 + 0.003 * np.sin(2 * np.pi * 5.2 * t + f))) / SR
            x += 2 * ((ph / (2 * np.pi)) % 1) - 1
    x = lp(x / (3 * len(freqs)), cutoff)
    return x * env_adsr(n, a, 0.2, 0.9, r)

def chords(t0, seq, dur, gain=0.1, cutoff=1500, a=0.3, r=0.6):
    for i, ch in enumerate(seq):
        music.add(pad([midi(nm(x)) for x in ch], dur + 0.4, cutoff=cutoff, a=a, r=r), t0 + i * dur, gain)

CH = {'Dm': ['D2', 'A2', 'F3', 'A3', 'D4'], 'Gm': ['G1', 'D2', 'A#2', 'D3', 'G3'], 'A': ['A1', 'E2', 'C#3', 'E3', 'A3'],
      'C': ['C2', 'G2', 'E3', 'G3', 'C4'], 'F': ['F1', 'C2', 'A2', 'C3', 'F3'], 'A#': ['A#1', 'F2', 'D3', 'F3', 'A#3'],
      'Am': ['A1', 'E2', 'C3', 'E3', 'A3']}

# ---- the sneaky "hide and seek" theme: D minor, 112 bpm, pizzicato ----
SBEAT = 60 / 112
SNEAK = [('D4', .5), ('F4', .5), ('A4', .5), ('G#4', .25), ('A4', .25), ('D5', .5), ('C5', .5), ('A4', .5), ('F4', .5),
         ('E4', .5), ('G4', .5), ('A#4', .5), ('A4', .25), ('G4', .25), ('F4', .5), ('E4', .5), ('D4', 1),
         ('D4', .5), ('F4', .5), ('A4', .5), ('D5', .5), ('F5', .5), ('E5', .25), ('D5', .25), ('C5', .5), ('A4', .5),
         ('A#4', .5), ('A4', .5), ('G4', .5), ('E4', .5), ('D4', .5), ('A3', .5), ('D4', 1)]
SN_CH = ['Dm', 'Dm', 'Gm', 'A', 'Dm', 'Dm', 'Gm', 'A', 'Dm', 'F', 'A#', 'C', 'Gm', 'A', 'Dm', 'Dm']

def sneak(t0, t1, gain=0.22, start=0, tempo=1.0, lead='pizz', drums='light', bass=True, glk=True):
    bt = SBEAT / tempo
    t, k = t0, start
    while t < t1 - 0.05:
        n, b = SNEAK[k % len(SNEAK)]
        f = midi(nm(n)); pan = 0.15 if k % 2 else -0.15
        if lead == 'pizz':
            music.add(pluck(f, 0.22, 0.45), t, gain * 0.55, pan)
            if glk and b >= 0.5: music.add(glock(f * 2, 0.6), t, gain * 0.08, -pan)
        elif lead == 'brass':
            music.add(brass(f, min(b * bt * 0.85, 0.6), 2600), t, gain * 0.3, pan)
            music.add(glock(f * 2, 0.7), t, gain * 0.07, -pan)
        elif lead == 'clarinet':
            d = min(b * bt * 0.95, 0.9)
            x = lp(np.sign(np.sin(2 * np.pi * f * tvec(d))) * 0.5 + np.sin(2 * np.pi * f * tvec(d)), 1800) * env_adsr(secs(d), 0.03, 0.1, 0.8, 0.08)
            music.add(x, t, gain * 0.22, pan)
        k += 1; t += b * bt
    beat0 = sum(b for _, b in SNEAK[:start % len(SNEAK)])
    nb = int((t1 - t0) / bt + 0.5)
    for i in range(nb):
        tt = t0 + i * bt
        if tt > t1 - 0.05: break
        ch = CH[SN_CH[int((beat0 + i) // 2) % len(SN_CH)]]
        if bass:
            music.add(pluck(midi(nm(ch[0 if i % 2 == 0 else 1])), 0.2, 0.3), tt, gain * 0.5)
        if i % 2 == 1:
            for j, x in enumerate(ch[2:]):
                music.add(pluck(midi(nm(x)), 0.16, 0.55), tt + bt / 2 + j * 0.01, gain * 0.1, 0.3)
        if drums == 'light':
            if i % 4 == 0: music.add(soft_kick(0.25, 95, 46), tt, gain * 0.3)
            music.add(shaker(), tt + bt / 2, gain * 0.05, -0.3)
        elif drums == 'full':
            if i % 2 == 0: music.add(soft_kick(0.25, 100, 45), tt, gain * 0.45)
            else: music.add(snare(), tt, gain * 0.18, 0.1)
            for h in (0, 1): music.add(shaker(), tt + h * bt / 2, gain * 0.05, -0.3)

# ---- Grandpa's theme: F major, 76 bpm ----
GBEAT = 60 / 76
GP = [('C5', 1), ('A4', .5), ('F4', .5), ('G4', 1), ('A4', 1),
      ('A#4', 1.5), ('A4', .5), ('G4', 2),
      ('A4', 1), ('F4', .5), ('D4', .5), ('C4', 1), ('F4', 1),
      ('G4', 1.5), ('A4', .5), ('F4', 2),
      ('F4', 1), ('A4', 1), ('C5', 1), ('F5', 1),
      ('E5', 1.5), ('D5', .5), ('C5', 2),
      ('A#4', 1), ('D5', 1), ('C5', 1), ('A4', 1),
      ('G4', 1), ('E4', 1), ('F4', 2)]
GP_CH = ['F', 'Gm', 'Dm', 'C', 'F', 'C', 'A#', 'F']

def grandpa(t0, t1, gain=0.2, start=0, tempo=1.0, inst='box', strings_on=False, bass=True):
    bt = GBEAT / tempo
    t, k = t0, start
    while t < t1 - 0.1:
        n, b = GP[k % len(GP)]
        f = midi(nm(n)); pan = 0.12 if k % 2 else -0.12
        if inst == 'box':
            music.add(ov(music_box(f, 2.0) * 0.8, pluck(f, 1.0, 0.3) * 0.35), t, gain * 0.5, pan)
        elif inst == 'piano':
            music.add(ov(pluck(f, 1.8, 0.4), music_box(f, 1.4) * 0.25, pluck(f / 2, 1.4, 0.25) * 0.15), t, gain * 0.6, pan)
        elif inst == 'whistle':
            d = b * bt * 0.95; tt = tvec(d)
            x = np.sin(2 * np.pi * f * 2 * tt + 0.004 * f * 2 * np.sin(2 * np.pi * 5.5 * tt) / 5.5) + 0.05 * bp(noise(d), f * 2, f * 4)
            music.add(fade(x, 0.03, 0.06), t, gain * 0.16, pan)
        k += 1; t += b * bt
    beat0 = sum(b for _, b in GP[:start % len(GP)])
    bar = 4 * bt; i = 0
    while t0 + i * bar < t1 - 0.2:
        ch = CH[GP_CH[int(beat0 / 4 + i) % len(GP_CH)]]
        dd = min(bar + 0.5, t1 - (t0 + i * bar) + 0.5)
        music.add(pad([midi(nm(x)) for x in ch[1:]], dd, cutoff=1200, a=0.5, r=0.6), t0 + i * bar, gain * 0.3)
        if strings_on:
            music.add(strings([midi(nm(x)) for x in ch[2:]], dd, a=0.7, r=0.8), t0 + i * bar, gain * 0.28)
        if bass:
            for j in range(4):
                if t0 + i * bar + j * bt > t1 - 0.1: break
                music.add(pluck(midi(nm(ch[0 if j % 2 == 0 else 1])), 0.5, 0.25), t0 + i * bar + j * bt, gain * 0.32)
        i += 1

# ================= music =================
# the rule: everybody scatters; the sneaky theme, light
music.add(stab(['D3', 'A3', 'D4', 'F4'], 0.18, 2400), 0.12, 0.06)
sneak(0.15, HUSH - 0.1, gain=0.22, start=0, drums='light')
# Grandpa: a sly wink; the theme tiptoes on the clarinet
music.add(glock(midi(nm('A5')), 1.0), HUSH + 0.05, 0.06)
sneak(SLIP + 0.1, TROPHY0 - 0.1, gain=0.18, start=9, lead='clarinet', drums=None, bass=True)
# 49 years: a rising arpeggio on the counter, ta-da at 49
for i, n in enumerate(['F4', 'A4', 'C5', 'F5', 'A5', 'C6']):
    music.add(glock(midi(nm(n)), 1.0), TROPHY0 + 0.05 + i * (TROPHY1 - TROPHY0 - 0.2) / 6, 0.06)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.5, 3000), TROPHY1 + 0.02, 0.08)
# everybody plays: full sneak with drums
sneak(PLAYS - 0.1, COUNT0 - 0.1, gain=0.24, start=0, drums='full')
# the count: a held suspense chord, then the bell
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'D4', 'E4']], BELL1 - COUNT0 + 0.2, cutoff=1100, a=0.4, r=0.4), COUNT0, 0.06)
music.add(timp(73.4, 1.2), BELL1 - 0.02, 0.07)
# crazy places: the theme again, bouncier
sneak(CRAZY - 0.05, SEEKER - 0.2, gain=0.22, start=0, drums='light', tempo=1.05)
# the seeker: fanfare
music.add(stab(['D3', 'A3', 'D4', 'F#4', 'A4'], 0.18, 3000), PICKED - 0.02, 0.09)
music.add(stab(['D3', 'A3', 'D4', 'F#4', 'A4'], 0.7, 3000), PICKED + 0.2, 0.09)
# good luck, kiddo: one bar of Grandpa's theme
grandpa(G1 - 0.15, READY - 0.15, gain=0.16, start=0, inst='box', bass=False)
# ready or not: hit, roll, and the hunt begins
music.add(timp(73.4, 1.0), READY - 0.02, 0.1)
music.add(stab(['D3', 'A3', 'D4', 'F4', 'A4'], 0.35, 3000), READY - 0.02, 0.09)
sneak(FIRST - 0.1, LUNCH - 0.15, gain=0.2, start=0, drums='light', tempo=1.0)
# by lunch: the found parade, brass
sneak(LUNCH - 0.05, EXCEPT - 0.05, gain=0.27, start=17, lead='brass', drums='full', tempo=1.1)
music.add(tape_stop(0.5), EXCEPT - 0.02, 0.06)
music.add(pad([midi(nm(x)) for x in ['D3', 'F3', 'A3', 'C4']], BRIDGE_T - EXCEPT + 0.2, cutoff=900, a=0.3, r=0.4), EXCEPT + 0.2, 0.06)
# the search: urgent, clarinet over pizz
sneak(BRIDGE_T - 0.05, NOTHING - 0.1, gain=0.22, start=0, lead='clarinet', drums='light', tempo=1.2)
# nothing.
music.add(pluck(midi(nm('D2')), 1.4, 0.2), NOTHING + 0.05, 0.1)
# sunset: Grandpa's theme on a lonely music box, the strings come in under it
music.add(reverse_swell(0.8), SUNSET - 0.8, 0.03)
grandpa(SUNSET + 0.1, BENCH_L - 0.15, gain=0.16, start=0, inst='box', strings_on=True, bass=False, tempo=0.95)
grandpa(BENCH_L - 0.05, PAST0 - 0.2, gain=0.15, start=8, inst='piano', bass=False, tempo=0.95)
# eleven times: a cheeky pizz version, fast
sneak(PAST0 - 0.05, DOWN_L - 0.25, gain=0.17, start=0, drums=None, tempo=1.25, glk=False)
# the newspaper comes down: a held note, a heartbeat
music.add(pad([midi(nm(x)) for x in ['A2', 'E3', 'A3', 'C4']], G2 - DOWN_L + 0.2, cutoff=900, a=0.6, r=0.3), DOWN_L, 0.07)
for i in range(3): music.add(heartbeat(), DOWN0 + 0.1 + i * 0.6, 0.08)
# Took you long enough: a little sting; then warm
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.16, 2800), REVEAL - 0.02, 0.08)
music.add(stab(['F3', 'A3', 'C4', 'F4', 'A4'], 0.6, 2800), REVEAL + 0.16, 0.08)
grandpa(EVERY - 0.1, NEXTTO - 0.2, gain=0.15, start=0, inst='piano', bass=True)
# nobody had ever sat next to him: strings
grandpa(NEXTTO - 0.05, RING - 0.1, gain=0.18, start=16, inst='piano', strings_on=True, bass=True, tempo=0.92)
# the bell: everything holds; heartbeats under "found you"
music.add(strings([midi(nm(x)) for x in ['F3', 'C4', 'F4', 'A4']], DIDNT - RING + 0.4, a=0.8, r=0.6), RING, 0.06)
for i in range(4): music.add(heartbeat(), RING + 1.2 + i * 0.62, 0.07)
# I didn't: a breath of silence, then the theme blooms
music.add(reverse_swell(0.7), DIDNT + 0.35, 0.03)
grandpa(DIDNT + 0.95, M1 - 0.15, gain=0.2, start=0, inst='box', strings_on=True, bass=True, tempo=0.9)
music.add(twinkle(2794), STARS + 0.1, 0.04)
# fifty in a row: the brass, the crowd
music.add(timp(87.3, 1.0), M1 - 0.02, 0.1)
music.add(stab(['F3', 'A3', 'C4', 'F4', 'A4'], 0.5, 3000), M1 - 0.02, 0.1)
grandpa(WON - 0.1, NEXTYEAR - 0.15, gain=0.2, start=16, inst='piano', strings_on=True, bass=True)
# next year: the sneaky theme is back, and a ta-da
sneak(NEXTYEAR - 0.05, PAPERS - 0.05, gain=0.22, start=0, drums='light')
music.add(stab(['D3', 'F3', 'A3', 'D4'], 0.14, 3000), PAPERS + 0.02, 0.09)
music.add(stab(['F3', 'A3', 'C4', 'F4', 'A4'], 1.1, 3000), PAPERS + 0.2, 0.09)
music.add(twinkle(3136), PEEKME, 0.05)

# ================= sfx =================
# ambience: a busy town in the morning, a park in the evening, crickets at night
amb.add(birds(SUNSET + 1, seed=1), 0, 0.03, 0.3)
amb.add(lp(noise(D), 600) * 0.02, 0, 1.0)
amb.add(birds(DUCKS_L - SUNSET + 2, seed=4), SUNSET, 0.02, -0.3)
amb.add(crickets(D - DUCKS_L, seed=2), DUCKS_L + 1.5, 0.03)
crowd(HIDE, 0.6, 0.022, 0.32, mix=amb)
for i in range(10): sfx.add(step_sound(i, True), 0.5 + i * 0.13, 0.035, (-0.4, 0.4)[i % 2])
# Grandpa: shh ... and gone
sfx.add(voice("Shh.", 'am_michael', f0=110, formant=0.95, speed=0.9), HUSH + 0.05, 0.05, -0.1)
sfx.add(slide_whistle(600, 1600, 0.35), SLIP, 0.06, 0.2)
sfx.add(whoosh(0.4), SLIP + 0.05, 0.06)
# 49 trophies: a blip on every number
dt = 0.001; last = 1; tt = TROPHY0
while tt < TROPHY1:
    n = round(1 + 48 * easeOut((tt - TROPHY0) / (TROPHY1 - TROPHY0)))
    if n != last:
        sfx.add(tickc(1800 + 18 * n), tt, 0.035, 0.1); last = n
    tt += dt
sfx.add(ding(2093), TROPHY1, 0.06)
# everybody plays: feet, a top hat, a siren blip, dogs
for i in range(8): sfx.add(step_sound(20 + i), PLAYS + 0.1 + i * 0.11, 0.04, (-0.3, 0.3)[i % 2])
sfx.add(voice("Hmm hmm!", 'am_fenrir', f0=120, formant=1.0, speed=1.0), MAYOR_T + 0.2, 0.03, 0.2)
sfx.add(siren_blip(), FIRE_T + 0.05, 0.035, -0.2)
sfx.add(bark(1), DOGS_T + 0.25, 0.05, -0.2); sfx.add(bark(2, small=True), DOGS_T + 0.55, 0.04, 0.2); sfx.add(bark(3), DOGS_T + 0.85, 0.045, 0.0)
# the count: a kid counting, fading under the narration
sfx.add(voice("One, two, three, four, five, six, seven, eight", 'af_sky', f0=280, formant=1.15, speed=1.25), COUNT0 + 0.2, 0.018, 0.25)
for i in range(3): sfx.add(tower_dong(196), BELL1 + i * 0.6, 0.045, 0.0)
# the cake: a creak as the top tier lifts; mailbox door
sfx.add(squeak(900, 0.25), PEEK0 + 0.05, 0.04, 0.1)
sfx.add(squeak(700, 0.2), PEEK1, 0.03, 0.1)
sfx.add(creak(0.5, 3), CRACK - 0.05, 0.05, -0.2)
sfx.add(knock(False, 2), le('l06') + 0.15, 0.06, -0.2)
# Mr. Ortiz: leaves; the bird lands
sfx.add(rustle(0.8, 3), ORTIZ_L + 0.4, 0.03, 0.2)
sfx.add(flap(0.6, 1), BIRD0, 0.05, 0.3)
sfx.add(tweet(2), BIRD0 + 0.8, 0.05, 0.1)
sfx.add(tweet(3), BIRD0 + 1.4, 0.04, 0.1)
# the seeker: applause
amb.add(clap_burst(2.0, 1), PICKED - 0.2, 0.05)
crowd([("Yay!", 'af_sky', 270, 1.12), ("Go!", 'am_puck', 245, 1.12)], PICKED + 0.1, 0.02, 0.2, mix=amb)
# ready or not: the spin
sfx.add(whoosh(0.35), READY + 0.02, 0.08)
# found #1: the cake
for i in range(3): sfx.add(step_sound(30 + i, True), FIRST + 0.2 + i * 0.3, 0.04)
sfx.add(poof(1.0), POP - 0.06, 0.14)
sfx.add(boing(160, 0.5), POP + 0.05, 0.08)
sfx.add(ding(1568), POP + 0.1, 0.05)
crowd([("Ha!", 'am_liam', 230, 1.16)], POP + 0.9, 0.015)
# found #2: the mailbox
sfx.add(creak(0.6, 5), OPEN, 0.06, 0.2)
sfx.add(ding(1760), E1 + 0.05, 0.05)
sfx.add(ov(knock(True, 6), thump(6) * 0.6), SLAM, 0.12, -0.1)
# found #3: the tree whispers
sfx.add(rustle(0.6, 7), TREE_L + 0.2, 0.03)
sfx.add(ding(1976), O1 + 0.05, 0.045)
sfx.add(tweet(5), O1 + 0.9, 0.035, 0.3)
# found #4: the costume head flips
sfx.add(bark(7), DOG_L + 0.5, 0.05, 0.1)
sfx.add(boing(200, 0.4), FLIP - 0.02, 0.07)
sfx.add(bark(8, small=True), FLIP + 0.25, 0.06, 0.1); sfx.add(bark(9, small=True), FLIP + 0.5, 0.05, 0.1)
sfx.add(ding(2093), FLIP + 0.05, 0.045)
# by lunch: the counter runs to 213, footsteps of a whole town
last = 4; tt = LUNCH
while tt < EXCEPT:
    n = round(4 + 209 * easeOut((tt - LUNCH) / (EXCEPT - LUNCH)))
    if n != last and n % 3 == 0:
        sfx.add(tickc(2000 + 4 * n), tt, 0.025, 0.1)
    last = n; tt += 0.001
for i in range(int((EXCEPT - LUNCH) / 0.2)): sfx.add(step_sound(40 + i), LUNCH + 0.1 + i * 0.2, 0.03, (-0.3, 0.3)[i % 2])
sfx.add(squeak(500, 0.25), EXCEPT + 0.05, 0.03)
# the search
sfx.add(splash(1), BRIDGE_T + 0.15, 0.08, 0.1)
amb.add(wind(TOWER_T - BRIDGE_T + 1.0 + DONUT_T - TOWER_T), TOWER_T, 0.03)
sfx.add(tower_dong(196) * 0.4, TOWER_T + 0.4, 0.02)
sfx.add(boing(130, 0.4), DONUT_T + 0.2, 0.05)
# nothing: just wind
amb.add(wind(SUNSET - NOTHING + 0.5, 400), NOTHING, 0.04)
# sunset: the town clock ticks
for i in range(int((IFBELL - SUNSET) / 0.5)): sfx.add(tick(), SUNSET + 0.1 + i * 0.5, 0.05, 0.1)
# the duck pond
for k, (x, tt) in enumerate(quacks(BENCH_L + 0.8, 2, 1) + quacks(OLDMAN + 0.6, 1, 4) + quacks(PAST1 + 0.3, 2, 6)):
    sfx.add(x, tt, 0.05, (-0.3, 0.3)[k % 2])
sfx.add(cloth(0.5, 3), BENCH_L + 1.0, 0.05)
sfx.add(page(1, 0.35), OLDMAN + 1.6, 0.05, 0.25)
sfx.add(page(2, 0.35), OLDMAN + 2.8, 0.05, 0.25)
# eleven times past him: whoosh, whoosh, whoosh; a blip on the counter
per = (PAST1 - PAST0) / 11
for i in range(11):
    sfx.add(whoosh(0.3), PAST0 + i * per + per * 0.25, 0.045, (-0.4, 0.4)[i % 2])
    sfx.add(tickc(1800 + 60 * i), PAST0 + i * per, 0.03, 0.1)
# the newspaper comes down
sfx.add(rustle(DOWN1 - DOWN0 + 0.2, 9), DOWN0, 0.06, 0.15)
# It was Grandpa
sfx.add(squeak(1300, 0.15), REVEAL + 0.02, 0.03)
sfx.add(page(4, 0.4), REVEAL + 0.3, 0.05, 0.2)
for k, (x, tt) in enumerate(quacks(G3 + 1.6, 2, 10) + quacks(NEXTTO + 2.0, 1, 12)):
    sfx.add(x, tt, 0.04, (-0.3, 0.3)[k % 2])
sfx.add(cloth(0.4, 5), NEXTTO + 0.15, 0.05)
# the sunset bell
for i in range(6): sfx.add(tower_dong(196), RING + i * 0.85, 0.05 * (1 - 0.1 * i), 0.0)
# feeding the ducks
for k in range(8):
    x, tt = quacks(DUCKS_L + 0.6 + k * 0.48, 1 + k % 2, 20 + k)[0]
    sfx.add(x, tt, 0.04, (-0.35, 0.35, 0.0)[k % 3])
for k in range(5): sfx.add(plop(30 + k) * 0.5, DUCKS_L + 0.4 + k * 0.6, 0.03, (-0.2, 0.2)[k % 2])
# fifty in a row: cheers, applause
amb.add(clap_burst(3.5, 3, 34), M1 - 0.2, 0.06)
crowd(CHEER, M1 + 0.3, 0.025, 0.18, mix=amb)
sfx.add(ding(2093), M1 + 0.05, 0.05)
crowd(CHEER[:3], WON + 0.3, 0.016, 0.22, mix=amb)
# next year: everybody runs, the papers go up in sync, a wink
crowd(HIDE[:3], NEXTYEAR + 0.3, 0.02, 0.3, mix=amb)
for i in range(6): sfx.add(step_sound(60 + i, True), NEXTYEAR + 0.2 + i * 0.14, 0.03, (-0.3, 0.3)[i % 2])
sfx.add(ov(page(11, 0.4), page(12, 0.4)), PAPERS, 0.08, 0.0)
sfx.add(page(13, 0.3), PEEKME - 0.1, 0.04, -0.2)

# ================= assemble =================
v24, vsr = sf.read(f'{B}/narration.wav')
if v24.ndim > 1: v24 = v24.mean(1)
v48 = sps.resample_poly(v24, SR // vsr, 1) if vsr != SR else v24
n = secs(D) + SR // 2
vo = np.zeros(n); vo[:min(n, len(v48))] = v48[:n]
# lift Grandpa's quiet last line a little
g3s, g3e = secs(ls('g3')), secs(le('g3') + 0.1)
vo[g3s:g3e] *= 1.5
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
