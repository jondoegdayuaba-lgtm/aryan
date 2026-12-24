"""Score + sound design for "Explained #2: Why ice cream gives you brain freeze".

Usage: venv/bin/python audio/mix_explain2.py render/ep/explain2/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own: the curious A-minor "explainer" groove (pizzicato bass, marimba, soft kick, shaker) for
the bet; a frantic, faster version with a ticking stopwatch for the ten seconds; a brass "ta-da" when he finishes; a
frosty stab and silence for the brain freeze; the low science pulse inside the mouth; a hopeful C-major lift
(glockenspiel) for the fix; the groove again for the twist and a bright sting. Sounds: the park (birds, kids far off),
the truck's chime, chomps and crunches, the stopwatch, the freeze crackle and shimmer, the record-stop pause, the zoom
into the mouth, the scoop's bloop, the squeeze, the swell, the nerve's zap, the confused boing, the tongue's squish, the
warm hum, a slurp, the cash-register cha-ching.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain2/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- key moments (the same formulas as the shot list) ----
T_GO, T_DONE = w('g1', 2), w('n04', 2)
tHit = w('n05', 3)
tFreeze, tZoom, tLab1 = ls('n06') - 0.1, w('n06', 6) - 0.05, w('n06', 9) + 0.05
tScoop, tTouch, tSqueeze = ls('n08'), w('n08', 4), w('n08', 7)
tSwell, tNerve, tUp = w('n09', 5), w('n09', 13), w('n09', 15) - 0.1
tBack1 = ls('n10') - 0.1
tFore = w('n10', 5)
tPress, tFlat = w('n11', 4), w('n11', 13)
tGone = w('n12', 9) - 0.1
tSip = w('n13', 1)
tGive, tGot = w('n14', 3), w('n14', 6)
tWhip = ls('n15') - 0.1
tPay = w('g2', 2) + 0.15
END = max(le('g2') + 0.25, D - 1.9)

# ---- instruments (the series' own) ----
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

_pl = {}
def pz(f, d=0.7, b=0.35):
    k = (round(f, 2), d, b)
    if k not in _pl: _pl[k] = pluck(f, d, b)
    return _pl[k]

CH_MIN = [('A2', ['A3', 'C4', 'E4', 'A4']), ('F2', ['F3', 'A3', 'C4', 'F4']), ('C3', ['C4', 'E4', 'G4', 'C5']), ('G2', ['G3', 'B3', 'D4', 'G4'])]
CH_MAJ = [('C3', ['C4', 'E4', 'G4', 'C5']), ('G2', ['G3', 'B3', 'D4', 'G4']), ('A2', ['A3', 'C4', 'E4', 'A4']), ('F2', ['F3', 'A3', 'C4', 'F4'])]

def groove(t0, t1, gain=0.06, chords=CH_MIN, lead='marimba', drums=True, bass=True, arp=True, bpm=100):
    beat = 60 / bpm; bar = 4 * beat; k = 0; t = t0
    while t < t1 - 0.05:
        root, notes = chords[k % len(chords)]
        for b in range(8):
            tt = t + b * beat / 2
            if tt >= t1: break
            if bass and b in (0, 4): music.add(pz(midi(nm(root)), 0.7, 0.35), tt, gain * 1.4, -0.1)
            if bass and b == 6: music.add(pz(midi(nm(root)) * 1.5, 0.4, 0.35), tt, gain * 0.9, -0.1)
            if arp:
                f = midi(nm(notes[[0, 1, 2, 3, 2, 1, 2, 3][b]]))
                if lead == 'marimba': music.add(marimba(f * 2, 0.4), tt, gain * 0.55, 0.25 if b % 2 else -0.25)
                else: music.add(glock(f * 2, 0.9), tt, gain * 0.28, 0.25 if b % 2 else -0.25)
            if drums:
                if b in (0, 4): music.add(soft_kick(0.3, 100, 45), tt, gain * 1.2)
                if b in (2, 6): music.add(hp(noise(0.08), 2500) * np.exp(-tvec(0.08) * 40), tt, gain * 0.35)
                music.add(shaker(), tt, gain * 0.25, 0.3)
        t += bar; k += 1

def pulse(t0, t1, gain=0.05, bpm=100):
    beat = 60 / bpm
    music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('B3')), midi(nm('C4'))], t1 - t0 + 0.6, cutoff=900, a=0.6, r=0.8), t0, gain * 1.5)
    t = t0; k = 0
    mel = ['E5', 'C5', 'B4', 'A4', 'E5', 'D5', 'C5', 'B4']
    while t < t1 - 0.05:
        music.add(tick(), t, gain * 0.5, 0.35 if k % 2 else -0.35)
        if k % 4 == 0: music.add(soft_kick(0.4, 70, 38), t, gain * 1.2)
        if k % 2 == 0: music.add(marimba(midi(nm(mel[(k // 2) % len(mel)])), 0.5), t + beat * 0.5, gain * 0.45, 0.2)
        t += beat; k += 1

# ---- sounds ----
def chomp(seed=0):
    r = np.random.default_rng(seed)
    crunch = bp(r.normal(0, 1, secs(0.09)), 700, 4200) * np.exp(-tvec(0.09) * 40)
    return ov(crunch * 0.8, soft_kick(0.12, 140, 70) * 0.5)

def crackle(d=1.2, seed=0, rate=90):
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    t = 0.0
    while t < d - 0.02:
        c = hp(r.normal(0, 1, secs(0.006)), 3000) * np.exp(-tvec(0.006) * 600)
        s = secs(t); x[s:s + len(c)] += c[:n - s] * r.uniform(0.2, 1.0)
        t += r.exponential(1 / (rate * (0.4 + 0.6 * t / d)))
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.2)

def rush(d=1.2, f0=300, f1=2400):
    return sweep_noise(d, f0, f1, 3.0) * np.sin(np.pi * tvec(d) / d) ** 1.2

def tape_stop(d=0.5):
    t = tvec(d); f = 300 * (1 - t / d) ** 2 + 30
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = lp(np.sign(np.sin(ph)) * 0.4 + np.sin(ph) * 0.6, 1200) * (1 - t / d)
    return fade(x, 0.005, 0.05)

def bloop(f0=200, f1=520, d=0.3):
    return glide(f0, f1, d) * np.exp(-tvec(d) * 6)

def squeak(f0=900, f1=600, d=0.25):
    t = tvec(d); f = f0 * (f1 / f0) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.03 * np.sin(2 * np.pi * 30 * t))) / SR) * np.sin(np.pi * t / d)

def balloon(d=0.5):
    t = tvec(d); f = 120 * (2.2 ** (t / d))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + bp(noise(d), 300, 1500) * 0.4
    return fade(x * (t / d) ** 0.5, 0.01, 0.06)

def zap(d=1.0, seed=0):
    r = np.random.default_rng(seed); t = tvec(d)
    buzz = np.sign(np.sin(2 * np.pi * 60 * t + 3 * np.sin(2 * np.pi * 7 * t))) * 0.3 + bp(r.normal(0, 1, secs(d)), 2000, 8000) * (r.random(secs(d)) < 0.08) * 1.0
    return fade(lp(buzz, 5000), 0.02, 0.2)

def boing(f0=180, d=0.45):
    t = tvec(d); f = f0 * (1 + 0.6 * np.sin(2 * np.pi * 11 * t) * np.exp(-t * 6))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5)

def squish(d=0.35, seed=0):
    r = np.random.default_rng(seed)
    return ov(lp(r.normal(0, 1, secs(d)), 900) * np.sin(np.pi * tvec(d) / d) * 0.7, glide(260, 140, d) * 0.4 * np.exp(-tvec(d) * 5))

def slurp(d=0.6, seed=0):
    r = np.random.default_rng(seed); t = tvec(d)
    x = bp(r.normal(0, 1, secs(d)), 600, 2500) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t)) * np.sin(np.pi * t / d)
    return x / (np.abs(x).max() + 1e-9)

def kaching():
    drawer = ov(knock(True, 3) * 0.6, lp(noise(0.25), 1800) * np.exp(-tvec(0.25) * 12) * 0.4)
    return ov(drawer, np.concatenate([np.zeros(secs(0.12)), bell(2093, 1.2, partials=((1, 1.0, 2.5), (2.0, 0.6, 3.5), (3.0, 0.3, 5)))]) * 0.9)

def truck_chime(t0, gain=0.012):
    for k, n_ in enumerate(['C6', 'E6', 'G6', 'E6', 'C6', 'D6', 'G5']):
        amb.add(music_box(midi(nm(n_)), 0.9), t0 + k * 0.22, gain, -0.5)

# ================= the score =================
# the bet: the series groove
groove(0.0, T_GO - 0.05, gain=0.055)
music.add(stab(['A4', 'C5', 'E5'], 0.22, 3000), w('n02', 7), 0.025)
# the ten seconds: faster, frantic, and a stopwatch tick each "second" of the countdown
groove(T_GO, T_DONE - 0.02, gain=0.055, bpm=150)
for k in range(10):
    t = T_GO + k * (T_DONE - T_GO) / 9
    if t < T_DONE + 0.01: sfx.add(tick(), t, 0.03 if k < 7 else 0.045, 0.3)
music.add(riser(T_DONE - T_GO, 300, 2600), T_GO, 0.018)
# DONE: ta-da!
music.add(stab(['C5', 'E5', 'G5', 'C6'], 0.5, 3400), T_DONE, 0.05)
music.add(glock(midi(nm('C6')), 1.4), T_DONE + 0.05, 0.025)
groove(ls('k1') + 0.2, tHit - 0.1, gain=0.04, chords=CH_MAJ, lead='glock', drums=True)
# it hits him: a frosty stab, then the music is gone; a shivery tremolo while he hops
music.add(stab(['A#4', 'E5', 'A5'], 0.6, 3200), tHit, 0.04)
music.add(shimmer(2.0, 2349), tHit, 0.02)
t = tvec(tFreeze - tHit + 0.3)
music.add(pad([midi(nm('A#3')), midi(nm('E4')), midi(nm('A4'))], len(t) / SR, cutoff=2200, a=0.2, r=0.3)[:len(t)] * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)), tHit + 0.3, 0.03)
# "Relax.": the tape stops; a held breath; then the zoom
sfx.add(tape_stop(0.45), tFreeze - 0.05, 0.04)
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('C4'))], tLab1 - tFreeze + 0.4, cutoff=700, a=0.5, r=0.4), tFreeze + 0.3, 0.035)
# inside the mouth: the science pulse
pulse(tLab1 - 0.1, tBack1, gain=0.05)
# the trick the brain plays: a confused, wobbly lick
for k, n_ in enumerate(['E5', 'D#5', 'D5', 'C#5']): music.add(marimba(midi(nm(n_)), 0.5), ls('n10') + 0.15 + k * 0.28, 0.035, 0.2)
# the fix: hopeful, major
groove(ls('n11') - 0.1, ls('n14') - 0.15, gain=0.05, chords=CH_MAJ, lead='glock', drums=True)
music.add(stab(['C5', 'E5', 'G5'], 0.3, 3200), tGone + 0.1, 0.03)
# the twist: the groove again; the cha-ching; the end sting
groove(ls('n14') - 0.1, END - 0.05, gain=0.055, chords=CH_MIN)
music.add(stab(['C5', 'E5', 'G5', 'C6'], 0.35, 3200), tPay + 0.5, 0.04)
music.add(stab(['A4', 'C5', 'E5', 'A5'], 0.5, 3200), END + 0.1, 0.04)
music.add(glock(midi(nm('A5')), 1.6), END + 0.15, 0.025)
music.add(glock(midi(nm('E6')), 1.6), END + 0.4, 0.02)

# ================= sound design =================
# the park: birds, the truck's chime at the start
for t0, t1 in [(0, tLab1), (tBack1, tPress - 0.1), (tGone, D)]:
    if t1 - t0 > 0.3: amb.add(fade(birds(t1 - t0, int(t0) + 3), 0.3, 0.3), t0, 0.018)
truck_chime(0.1)
# footsteps as they walk over
for k in range(12):
    t = 0.1 + k * 0.2
    if t < 2.6: sfx.add(step_sound(k, True), t, 0.018, -0.2 if k % 2 else 0.1)
# the lick: a little slurp
sfx.add(slurp(0.4, 1), w('n01', 8) + 0.6, 0.015, 0.1)
# the dollar: a paper flick
sfx.add(hp(noise(0.12), 2500) * np.exp(-tvec(0.12) * 30), w('n02', 4), 0.02, 0.2)
# GO!: a whistle
sfx.add(glide(2400, 2600, 0.3) * np.sin(np.pi * tvec(0.3) / 0.3) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 40 * tvec(0.3)))), T_GO, 0.02)
# the chomps
t = T_GO + 0.1; k = 0
while t < T_DONE:
    sfx.add(chomp(k), t, 0.03, (k % 3 - 1) * 0.2)
    t += 0.13 + 0.04 * ((k * 7) % 3); k += 1
sfx.add(glide(320, 160, 0.2), T_DONE - 0.05, 0.02)   # the last gulp
# Pay up!: a tiny cheer
sfx.add(bp(noise(0.8), 600, 3000) * np.exp(-tvec(0.8) * 3), T_DONE + 0.1, 0.008)
# it hits him: crackle and a whoosh of cold
sfx.add(crackle(1.0, 2, 140), tHit - 0.05, 0.04)
sfx.add(rush(0.6, 3000, 500), tHit - 0.1, 0.03)
# hopping: thumps in the grass
for k in range(int((tFreeze - ls('k2')) * 8.5 / np.pi)):
    sfx.add(ov(soft_kick(0.15, 90, 50), step_sound(k + 20, True) * 0.5), ls('k2') + 0.05 + k * np.pi / 8.5, 0.02, (-1) ** k * 0.2)
# the zoom into his mouth
sfx.add(rush(tLab1 - tZoom + 0.2, 300, 3200), tZoom - 0.1, 0.035)
sfx.add(whoosh(0.7), tLab1 - 0.35, 0.05)
# inside: the blood flowing (a soft heartbeat whoosh)
for k in range(int((tBack1 - tLab1) / 0.75)):
    sfx.add(lp(noise(0.3), 400) * np.sin(np.pi * tvec(0.3) / 0.3), tLab1 + k * 0.75, 0.02)
# the scoop: bloop up, touch, freeze crackle
sfx.add(bloop(160, 420, 0.4), tScoop + 0.1, 0.03)
sfx.add(ov(soft_kick(0.25, 110, 60), knock(False, 2) * 0.4), tTouch, 0.035)
sfx.add(crackle(1.4, 3, 110), tTouch, 0.035)
music.add(shimmer(1.6, 2093), tTouch, 0.012)
# SQUEEZE: a rubbery squeak down
sfx.add(squeak(900, 380, 0.35), tSqueeze, 0.03)
# the swell: a balloon whomp and the rush of blood
sfx.add(balloon(0.4), tSwell - 0.2, 0.035)
sfx.add(ov(soft_kick(0.35, 80, 40), rush(1.0, 200, 1400) * 0.6), tSwell + 0.15, 0.04)
# the nerve: a zap that hums and races up
sfx.add(zap(le('n09') + 0.3 - tNerve, 1), tNerve, 0.025)
sfx.add(rush(1.2, 400, 3600), tUp - 0.1, 0.03)
sfx.add(whoosh(0.6), tBack1 - 0.3, 0.045)
# confused: boing and three question-mark blips; then the throb
sfx.add(boing(170, 0.5), ls('n10') + 0.05, 0.03)
for k in range(3): sfx.add(bell(1760 + k * 220, 0.3, partials=((1, 1.0, 6),)), ls('n10') + 0.4 + k * 0.25, 0.012, -0.3 + k * 0.3)
for k in range(int((ls('n11') + 2.0 - tFore) / 0.4)): sfx.add(soft_kick(0.25, 70, 40), tFore + k * 0.4, 0.035)
# the tongue presses: squish; warmth
sfx.add(whoosh(0.5), tPress - 0.3, 0.04)
sfx.add(squish(0.4, 1), tFlat - 0.15, 0.045)
sfx.add(fade(sine(140, ls('n12') + 2.5 - tFlat, 0.3, 0.3) * 0.5 + lp(noise(ls('n12') + 2.5 - tFlat), 600) * 0.3, 0.3, 0.3), tFlat, 0.02)
sfx.add(crackle(1.2, 4, 60) * np.linspace(1, 0, secs(1.2)), w('n12', 3), 0.012)
# freeze gone: whoosh out, a sparkly "ahh"
sfx.add(whoosh(0.5), tGone - 0.25, 0.04)
music.add(shimmer(1.6, 1760), tGone + 0.05, 0.015)
# the sip
sfx.add(slurp(0.6, 2), tSip + 0.15, 0.025)
# the handover: paper
sfx.add(hp(noise(0.15), 2500) * np.exp(-tvec(0.15) * 25), tGot, 0.02)
# the whip pan to Mom
sfx.add(whoosh(0.45), tWhip - 0.1, 0.05)
# Pay up, Mom!: cha-ching
sfx.add(kaching(), tPay + 0.45, 0.04)
sfx.add(whoosh(0.6), END - 0.3, 0.035)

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
