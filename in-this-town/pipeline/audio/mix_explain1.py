"""Score + sound design for "Explained #1: Why you should never lick a frozen pole".

Usage: venv/bin/python audio/mix_explain1.py render/ep/explain1/build
Writes <build>/mix.wav (48 kHz stereo).
Original music: a curious A-minor "explainer" groove (pizzicato bass, marimba, soft kick, shaker) for the dare; a low
mysterious pulse (pad, ticking, sparse marimba) under the science; a hopeful C-major lift (glockenspiel) for the fix and
the bonus fact; the groove again for the ending and a bright sting. Sounds: winter wind, snow footsteps, breath, the
TINK of the tongue on the pole, a comic BONK on "stuck", the zoom-in whoosh, the heat hum and its rush, the freeze
crackle and ice tinkles, a record scratch, the pour and the steam, the melt, the POP, the slide whistle and a cheer,
the wood knock, the end sting.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain1/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- key moments (the same formulas as the shot list) ----
tLab1, tBack1 = w('n05', 4) - 0.08, w('n08', 12) - 0.1
tLab2, tBack2 = ls('n11') - 0.1, w('n11', 4) - 0.08
tLab3, tBack3 = w('n12', 10) - 0.08, ls('n13') - 0.1
tTouch = w('n03', 2) + 0.05
tFreeze = w('n07', 17)
tFree = w('n11', 6)
tEnd = D - 1.7

# ---- instruments ----
def marimba(f, d=0.5):
    t = tvec(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30) + 0.1 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t * 60)
    return fade(x * (1 - np.exp(-t * 900)), 0.001, 0.05)

def glock(f, d=1.3):
    return ov(music_box(f, d) * 0.7, bell(f * 2, d * 0.6, partials=((1, 1.0, 3), (2.76, 0.3, 6))) * 0.25)

def shaker():
    return hp(noise(0.05), 6000) * fade(np.ones(secs(0.05)), 0.003, 0.04)

def brass(f, d, bright=2200):
    x = saw(f, d) * 0.5 + saw(f * 1.004, d) * 0.35 + saw(f * 0.5, d) * 0.25
    return lp(x, bright) * env_adsr(secs(d), 0.03, 0.12, 0.75, 0.12)

def stab(names, d=0.22, bright=2600):
    return ov(*[brass(midi(nm(n)), d, bright) for n in names])

def tuba(f, d=0.5):
    x = saw(f, d) * 0.6 + np.sin(2 * np.pi * f * tvec(d)) * 0.6
    return lp(x, 700) * env_adsr(secs(d), 0.02, 0.1, 0.8, 0.15)

BPM = 100; BEAT = 60 / BPM
CH_MIN = [('A2', ['A3', 'C4', 'E4', 'A4']), ('F2', ['F3', 'A3', 'C4', 'F4']), ('C3', ['C4', 'E4', 'G4', 'C5']), ('G2', ['G3', 'B3', 'D4', 'G4'])]
CH_MAJ = [('C3', ['C4', 'E4', 'G4', 'C5']), ('G2', ['G3', 'B3', 'D4', 'G4']), ('A2', ['A3', 'C4', 'E4', 'A4']), ('F2', ['F3', 'A3', 'C4', 'F4'])]

def groove(t0, t1, gain=0.06, chords=CH_MIN, lead='marimba', drums=True, bass=True, arp=True):
    """bar-by-bar: pizzicato bass on 1 and 3, an eighth-note arpeggio, kick + shaker"""
    bar = 4 * BEAT; k = 0; t = t0
    while t < t1 - 0.05:
        root, notes = chords[k % len(chords)]
        for b in range(8):
            tt = t + b * BEAT / 2
            if tt >= t1: break
            if bass and b in (0, 4): music.add(pluck(midi(nm(root)), 0.7, 0.35), tt, gain * 1.4, -0.1)
            if bass and b == 6: music.add(pluck(midi(nm(root)) * 1.5, 0.4, 0.35), tt, gain * 0.9, -0.1)
            if arp:
                f = midi(nm(notes[[0, 1, 2, 3, 2, 1, 2, 3][b]]))
                if lead == 'marimba': music.add(marimba(f * 2, 0.4), tt, gain * 0.55, 0.25 if b % 2 else -0.25)
                else: music.add(glock(f * 2, 0.9), tt, gain * 0.28, 0.25 if b % 2 else -0.25)
            if drums:
                if b in (0, 4): music.add(soft_kick(0.3, 100, 45), tt, gain * 1.2)
                if b in (2, 6): music.add(hp(noise(0.08), 2500) * np.exp(-tvec(0.08) * 40), tt, gain * 0.35)
                music.add(shaker(), tt, gain * 0.25, 0.3)
        t += bar; k += 1

def pulse(t0, t1, gain=0.05):
    """the science: a low pad, a ticking pulse and a sparse, curious marimba"""
    music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('B3')), midi(nm('C4'))], t1 - t0 + 0.6, cutoff=900, a=0.6, r=0.8), t0, gain * 1.5)
    t = t0; k = 0
    mel = ['E5', 'C5', 'B4', 'A4', 'E5', 'D5', 'C5', 'B4']
    while t < t1 - 0.05:
        music.add(tick() if 'tick' in globals() else hp(noise(0.02), 3000), t, gain * 0.5, 0.35 if k % 2 else -0.35)
        if k % 4 == 0: music.add(soft_kick(0.4, 70, 38), t, gain * 1.2)
        if k % 2 == 0: music.add(marimba(midi(nm(mel[(k // 2) % len(mel)])), 0.5), t + BEAT * 0.5, gain * 0.45, 0.2)
        t += BEAT; k += 1

# ---- sounds ----
def tink():
    return ov(bell(2350, 1.3, partials=((1, 1.0, 2.0), (2.41, 0.5, 3.0), (4.1, 0.3, 4.5), (6.7, 0.15, 6))) * 0.8,
              glass_knock(3) * 0.5)

def bonk():
    return ov(soft_kick(0.3, 160, 70) * 0.8, bell(330, 0.3, partials=((1, 1.0, 12), (2.4, 0.3, 16))) * 0.3)

def crackle(d=1.2, seed=0, rate=90):
    """ice forming: a crackle of tiny clicks"""
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    t = 0.0
    while t < d - 0.02:
        c = hp(r.normal(0, 1, secs(0.006)), 3000) * np.exp(-tvec(0.006) * 600)
        s = secs(t); x[s:s + len(c)] += c[:n - s] * r.uniform(0.2, 1.0)
        t += r.exponential(1 / (rate * (0.4 + 0.6 * t / d)))
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.2)

def tinkles(t0, d, gain=0.012, seed=0):
    r = np.random.default_rng(seed)
    for k in range(int(d * 7)):
        f = r.choice([2637, 3136, 3520, 3951, 4186])
        sfx.add(bell(f, 0.6, partials=((1, 1.0, 3), (2.7, 0.3, 6))), t0 + r.uniform(0, d), gain * r.uniform(0.5, 1.0), r.uniform(-0.6, 0.6))

def heat_hum(d):
    t = tvec(d)
    x = sine(110, d, 0.3, 0.3) * 0.5 + sine(220, d, 0.3, 0.3) * 0.25 + lp(noise(d), 700) * 0.25
    return x * (0.85 + 0.15 * np.sin(2 * np.pi * 5 * t))

def rush(d=1.2, f0=300, f1=2400):
    return sweep_noise(d, f0, f1, 3.0) * np.sin(np.pi * tvec(d) / d) ** 1.2

def scratch():
    return ov(sweep_noise(0.12, 2600, 500, 6.0, 1) * 0.8, pad_to(sweep_noise(0.1, 600, 2400, 6.0, 2) * 0.6, 0.25, 0.12))

def pad_to(x, d, at=0.0):
    out = np.zeros(secs(max(d, at + len(x) / SR)))
    s = secs(at); out[s:s + len(x)] += x
    return out

def pour(d=1.6, seed=0):
    r = np.random.default_rng(seed); t = tvec(d)
    x = bp(noise(d), 500, 3000) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * t)) * np.clip(t / 0.15, 0, 1)
    for k in range(int(d * 14)):
        s = secs(r.uniform(0, d - 0.1)); y = drip(r.uniform(500, 1100), k) * 0.6
        x[s:s + len(y)] += y[:len(x) - s]
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.3)

def steam(d=1.5):
    return fade(hp(noise(d), 3500) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.3 * tvec(d))), 0.3, 0.4)

def snow_step(seed=0):
    r = np.random.default_rng(seed)
    return ov(bp(r.normal(0, 1, secs(0.09)), 900, 5000) * np.exp(-tvec(0.09) * 35) * 0.8, step_sound(seed, True) * 0.4)

def slide_whistle(f0=500, f1=1500, d=0.45):
    t = tvec(d)
    f = f0 * (f1 / f0) ** (t / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR + 0.003 * f * np.sin(2 * np.pi * 6 * t) / 6) + 0.05 * bp(noise(d), 1500, 5000)
    return fade(x, 0.02, 0.06)

def cheer(d=1.6, seed=0):
    t = tvec(d)
    x = bp(noise(d), 600, 3400) * (1 - np.exp(-t * 8)) * np.exp(-np.maximum(0, t - d * 0.4) * 2.5)
    return x / (np.abs(x).max() + 1e-9)

def wood_knock(seed=0):
    return ov(knock(True, seed) * 0.8, bell(420, 0.25, partials=((1, 1.0, 10), (2.3, 0.4, 14))) * 0.3)

# ================= the score =================
# the dare: the groove
groove(0.0, tTouch - 0.05, gain=0.055)
# TINK!... and the music stops; "And now... he's stuck." BONK + a sad tuba
music.add(stab(['A4', 'C5', 'E5'], 0.25, 3000), tTouch, 0.03)
music.add(tuba(midi(nm('E2')), 0.45), w('n04', 2), 0.05)
music.add(tuba(midi(nm('D#2')), 0.45), w('n04', 2) + 0.42, 0.05)
music.add(tuba(midi(nm('D2')), 0.9), w('n04', 2) + 0.84, 0.05)
groove(ls('k1') - 0.05, tLab1 - 0.2, gain=0.04, drums=True, arp=True)
# the science: the pulse
pulse(tLab1 - 0.2, ls('n09') - 0.1, gain=0.05)
# "If he yanks it off...": a riser that stops dead on a scratch
music.add(riser(ls('n10') - ls('n09') + 0.1, 200, 1800), ls('n09') - 0.1, 0.03)
sfx.add(scratch(), ls('n10') - 0.18, 0.05)
# the fix and the bonus fact: hopeful, major
groove(w('n10', 3) - 0.1, tBack3 - 0.3, gain=0.05, chords=CH_MAJ, lead='glock', drums=True)
# the ending: the groove again, then a bright sting
groove(tBack3 - 0.1, tEnd - 0.05, gain=0.055, chords=CH_MIN)
music.add(stab(['C5', 'E5', 'G5', 'C6'], 0.32, 3200), w('n14', 2), 0.04)
music.add(glock(midi(nm('C6')), 1.4), w('n14', 2) + 0.05, 0.02)
music.add(stab(['A4', 'C5', 'E5', 'A5'], 0.5, 3200), tEnd + 0.1, 0.04)
music.add(glock(midi(nm('A5')), 1.6), tEnd + 0.15, 0.025)
music.add(glock(midi(nm('E6')), 1.6), tEnd + 0.4, 0.02)

# ================= sound design =================
# winter: wind in the park (not inside the diorama)
for t0, t1 in [(0, tLab1), (tBack1, tLab2), (tBack2, tLab3), (tBack3, D)]:
    if t1 - t0 > 0.3: amb.add(fade(wind(t1 - t0, 700), 0.3, 0.3), t0, 0.018)
# footsteps in the snow as they walk up
for k in range(10):
    t = 0.1 + k * 0.17
    if t < 1.75: sfx.add(snow_step(k), t, 0.022 * (1 - k / 14), -0.3 if k % 2 else -0.1)
# breath puffs while he leans in
for k in range(3): sfx.add(fade(lp(noise(0.35), 1800), 0.08, 0.2), w('n01', 7) + 0.3 + k * 0.55, 0.008, 0.2)
# the frost glints on "frozen metal pole"
for k, f in enumerate([3136, 3951, 4699]): sfx.add(bell(f, 0.7, partials=((1, 1.0, 3), (2.7, 0.3, 6))), w('n02', 8) + 0.1 + k * 0.22, 0.012, 0.3)
# the dare: a cheeky slide whistle
sfx.add(slide_whistle(700, 1300, 0.3), ls('f1') + 0.1, 0.01, -0.3)
# TINK
sfx.add(tink(), tTouch, 0.06, 0.1)
sfx.add(crackle(0.5, 1, 140), tTouch + 0.02, 0.02)
# stuck: the comic BONK; the tug squeaks
sfx.add(bonk(), w('n04', 2) - 0.05, 0.04)
for k in range(3): sfx.add(squeak(700 + k * 60, 0.12) if 'squeak' in globals() else glide(700, 900, 0.12), ls('n04') + 0.5 + k * 0.2, 0.01, 0.1)
# "Hewp!": flailing whooshes
for k in range(3): sfx.add(whoosh(0.25), ls('k1') + k * 0.4, 0.012, (-1) ** k * 0.4)
# zoom in: the rush in on the tongue, the whoosh into the diorama
sfx.add(rush(tLab1 - ls('n05') + 0.1, 300, 3000), ls('n05') - 0.1, 0.03)
sfx.add(whoosh(0.7), tLab1 - 0.35, 0.05)
# the metal block comes down: a heavy THUNK
sfx.add(ov(soft_kick(0.5, 90, 35), knock(True, 4) * 0.3), w('n06', 2) + 0.15, 0.05)
# the heat: a warm hum that rushes up
sfx.add(fade(heat_hum(tFreeze - w('n06', 5)), 0.3, 0.3), w('n06', 5), 0.02)
sfx.add(rush(1.6, 200, 1500), w('n07', 9) - 0.2, 0.025)
# the freeze: crackle + tinkles; a frosty shimmer
sfx.add(crackle(1.6, 2, 110), tFreeze - 0.2, 0.03)
tinkles(tFreeze, 1.6, 0.012, 3)
music.add(shimmer(2.0, 2093), tFreeze - 0.1, 0.012)
# "STUCK TO THE POLE / STUCK TO THE TONGUE": two clunks
sfx.add(knock(True, 1), w('n08', 5), 0.02, -0.2)
sfx.add(knock(True, 2), w('n08', 9), 0.02, 0.2)
sfx.add(whoosh(0.6), tBack1 - 0.3, 0.04)
# the yank: straining squeaks and a stretchy creak
for k in range(5): sfx.add(glide(500 + k * 80, 800 + k * 80, 0.18), ls('n09') + 0.3 + k * 0.3, 0.008, 0.15)
# DON'T PULL: a stop thud
sfx.add(soft_kick(0.35, 120, 50), w('n10', 1), 0.04)
# the pour and the steam
sfx.add(steam(2.4), w('n10', 3), 0.012, 0.3)
sfx.add(pour(1.8, 1), w('n10', 3) + 0.6, 0.03, 0.2)
# WARM ✅ (a ding) / HOT ❌ (a buzz)
sfx.add(bell(1568, 0.6, partials=((1, 1.0, 3), (2.0, 0.4, 5))), w('n10', 8), 0.02, -0.3)
sfx.add(lp(saw(110, 0.3) + saw(116, 0.3), 1200) * env_adsr(secs(0.3), 0.01, 0.05, 0.8, 0.05), w('n10', 10), 0.02, 0.3)
# the melt (in the diorama): a swish of water and drips
sfx.add(whoosh(0.5), tLab2 - 0.25, 0.04)
sfx.add(pour(1.4, 2), tLab2 + 0.1, 0.022)
for k in range(5): sfx.add(drip(800 + k * 90, k), tLab2 + 0.4 + k * 0.25, 0.015, (-1) ** k * 0.3)
sfx.add(whoosh(0.5), tBack2 - 0.25, 0.04)
# POP! the slide whistle down, the thump in the snow, the cheer
sfx.add(pop(), tFree, 0.06)
sfx.add(slide_whistle(1400, 500, 0.35), tFree + 0.05, 0.012)
sfx.add(ov(soft_kick(0.3, 90, 45), lp(noise(0.25), 900) * np.exp(-tvec(0.25) * 14)), tFree + 0.42, 0.04)
sfx.add(cheer(1.4, 1), tFree + 0.3, 0.014)
# the bench: pat pat pat on the wood
for k in range(4): sfx.add(wood_knock(k), ls('n12') + 0.4 + k * 0.35, 0.012, 0.1)
# the wood diorama: a hollow knock as the block lands; a slow, sleepy hum
sfx.add(whoosh(0.6), tLab3 - 0.3, 0.04)
sfx.add(wood_knock(9), w('n12', 11) + 0.15, 0.04)
sfx.add(whoosh(0.5), tBack3 - 0.25, 0.035)
# "dare them first": a gulp and a wink ding
sfx.add(glide(300, 160, 0.18), w('n14', 0) + 0.25, 0.02)
sfx.add(bell(2637, 0.6, partials=((1, 1.0, 3), (2.0, 0.3, 5))), w('n14', 2) + 0.4, 0.018, 0.3)
sfx.add(whoosh(0.6), tEnd - 0.3, 0.035)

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
duck = 1 - 0.5 * hold
duck = np.repeat(duck, 48)[:n]
mus = reverb(music.buf[:n], wet=0.16, length=1.2, decay=3.2)[:n]
fx = reverb(sfx.buf[:n], wet=0.12, length=1.0, decay=3.4)[:n]
bed = mus * 2.5 + amb.buf[:n] * 2.0
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.6 + to_st(vo, 0) * 0.92
import protect as _pr   # keep every word on top of the bed
_vo = to_st(vo, 0) * 0.92
out = _vo + _pr.protect(out - _vo, _vo, SR)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
