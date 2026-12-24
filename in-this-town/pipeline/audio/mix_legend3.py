"""Score + sound design for "Town Legends #3: The Mailbox on the Hill".

Usage: venv/bin/python audio/mix_legend3.py render/ep/legend3/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, an autumn storybook: a lilting D-major folk tune in 6/8 (fingerpicked guitar, wooden flute, glockenspiel)
for the legend of the mailbox, with a soft "ting" each time a letter comes back; a curious B-minor tiptoe for Maya; a
hushed music box and low strings for the night by the oak; a held drone and a high celesta for the little light coming up
the hill; a warm, plodding surprise for Mr. Pemberton; a woodblock and a pluck for his jump; the tender theme (music box
over strings) for his secret; the folk tune again, brighter, for the morning he finds a letter of his own; a held hush for
Maya's question; and a full, warm ending. Sounds: wind in the leaves, falling leaves, letters sliding into the slot, the
iron flap, footsteps in dry leaves, crickets and an owl at night, the flashlight tumbling, a zip, a front door, the flag
of his little mailbox, morning birds, unfolding paper, the old mailbox door.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/legend3/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- the cuts (the same formulas as the shot list) ----
tPlate, tSam, tMorn1, tKids, tKind = ls('n02') - 0.1, ls('n03') - 0.1, ls('n04') - 0.1, ls('n05') - 0.1, ls('n06') - 0.1
tPost = w('n03', 5); tPull = w('n04', 5) - 0.1
tMaya, tNight = ls('n07') - 0.1, ls('n08') - 0.1
tRun, tHid = w('n08', 7) - 0.1, w('n08', 12)
tPeek, tLight = ls('n09') - 0.1, w('n09', 3) - 0.1
tPem = ls('n10') - 0.1; tOpen = ls('n10') + 0.3
tM1 = ls('m1') - 0.1
tJ = ls('n11') - 0.1; tJump = w('n11', 1)
tP1 = ls('p1') - 0.1; tKept = w('p1', 13) - 0.1
tZip = ls('n12') - 0.1
tOut, tAtBox = ls('n13') - 0.1, w('n13', 10) - 0.1
tFirst = w('n13', 11) - 0.1
tQ, tM2 = ls('n14') - 0.1, ls('m2') - 0.1
tNow, tWide = ls('n15') - 0.1, w('n15', 11) - 0.1
END = le('n15') + 0.3

# ---- instruments ----
_pl = {}
def pz(f, d=0.5, bright=0.35):
    k = (round(f, 2), d, bright)
    if k not in _pl: _pl[k] = pluck(f, d, bright)
    return _pl[k]

def celesta(f, d=1.2):
    return ov(music_box(f, d) * 0.8, bell(f * 2, d * 0.5, partials=((1, 1.0, 4), (3.0, 0.2, 8))) * 0.15)

def glock(f, d=1.0):
    return ov(music_box(f, d) * 0.7, bell(f * 2, d * 0.6, partials=((1, 1.0, 3), (2.76, 0.3, 6))) * 0.25)

def reed(f, d, bright=1800, vib=5.0):
    t = tvec(d)
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.004 * np.sin(2 * np.pi * vib * t) * np.clip(t / 0.25, 0, 1))) / SR
    x = np.sin(ph) + 0.45 * np.sin(3 * ph) + 0.22 * np.sin(5 * ph) + 0.1 * np.sin(7 * ph) + 0.35 * np.sin(2 * ph)
    return lp(x, bright) * env_adsr(secs(d), 0.04, 0.1, 0.8, 0.12)

def strings(names, d, cutoff=1600, a=0.6, r=0.9):
    x = pad([midi(nm(n)) for n in names], d, cutoff=cutoff, a=a, r=r, detune=0.008, voices=4)
    t = tvec(len(x) / SR)
    return x * (0.85 + 0.15 * np.sin(2 * np.pi * 5.2 * t))[:len(x)]

def brass(f, d, bright=2200):
    x = saw(f, d) * 0.5 + saw(f * 1.004, d) * 0.35 + saw(f * 0.5, d) * 0.25
    return lp(x, bright) * env_adsr(secs(d), 0.04, 0.12, 0.75, 0.15)

def stab(names, d=0.3, bright=2400):
    return ov(*[brass(midi(nm(n)), d, bright) for n in names])

def harp_gliss(t0, notes, gain, step=0.05, pan=0.0):
    for k, n_ in enumerate(notes): music.add(pz(midi(nm(n_)), 1.2, 0.6), t0 + k * step, gain, pan + (k / max(1, len(notes) - 1) - 0.5) * 0.6)



def flute(f, d, vib=4.8, bright=2600):
    """a soft wooden flute: a pure tone, a little breath, a slow vibrato"""
    t = tvec(d)
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.005 * np.sin(2 * np.pi * vib * t) * np.clip(t / 0.3, 0, 1))) / SR
    x = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    x = x + bp(noise(d), f * 0.9, f * 3.0) * 0.12
    return lp(x, bright) * env_adsr(secs(d), 0.06, 0.12, 0.75, 0.18)

def guitar(f, d=0.9, bright=0.45):
    return pz(f, d, bright)

def owl(seed=0):
    """a tawny owl, far off: hoo ... hoo-hoo-hooo"""
    parts = [(0.0, 0.42, 1.0), (0.75, 0.16, 0.6), (0.98, 0.16, 0.65), (1.2, 0.55, 0.8)]
    x = np.zeros(secs(2.0))
    for t0, d, a in parts:
        g = glide(430, 395, d) + 0.15 * glide(860, 790, d)
        e = np.sin(np.pi * tvec(d) / d) ** 0.8
        y = lp(g * e + bp(noise(d), 300, 900) * e * 0.08, 1200) * a
        s = secs(t0); x[s:s + len(y)] += y[:len(x) - s]
    return x / (np.abs(x).max() + 1e-9)

def leaf_step(seed):
    """a footstep in dry leaves: a soft thump and a crackle"""
    r = np.random.default_rng(seed); n = secs(0.3); x = np.zeros(n)
    for k in range(26):
        s = int(r.uniform(0, 0.6) * n); c = bp(r.normal(0, 1, secs(0.01)), 1500, 7000) * np.exp(-tvec(0.01) * 320)
        x[s:s + len(c)] += c[:n - s] * r.uniform(0.2, 1)
    x = x / (np.abs(x).max() + 1e-9) * np.exp(-tvec(0.3) * 7)
    return ov(x, lp(noise(0.12), 250) * np.exp(-tvec(0.12) * 30) * 0.6)

def slot_drop(seed=0):
    """a letter slides in through the iron flap and lands inside"""
    slide = hp(rustle(0.32, seed), 1500) * 0.7
    flap = bell(820, 0.35, partials=((1, 1.0, 10), (2.4, 0.5, 14), (4.1, 0.25, 20))) * 0.5
    thud = soft_kick(0.18, 140, 70) * 0.35
    x = np.zeros(secs(0.9))
    for y, t0 in ((slide, 0.0), (flap, 0.26), (thud, 0.42)):
        s = secs(t0); x[s:s + len(y)] += y[:len(x) - s]
    return x

def zip_up(d=0.35):
    x = sweep_noise(d, 1800, 6500, 6.0, 3) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 70 * tvec(d))))
    return fade(x / (np.abs(x).max() + 1e-9), 0.02, 0.05)

N = None
# the legend: a D-major folk tune in 6/8 (two dotted-quarter beats a bar): D - Bm - G - A
F_CH = [('D3', ['A3', 'D4', 'F#4']), ('B2', ['F#3', 'B3', 'D4']), ('G2', ['D3', 'G3', 'B3']), ('A2', ['E3', 'A3', 'C#4'])]
F_MEL = [['F#5', 'A5'], ['B5', 'F#5'], ['G5', 'B5'], ['A5', 'E5'], ['F#5', 'D5'], ['B4', 'D5'], ['G5', 'E5'], ['D5', N]]

def folk(t0, t1, gain=0.05, bpm=168, lead='flute', glock_on=False, mel=F_MEL, chords=F_CH, bass=True):
    e8 = 60 / bpm; bar = 6 * e8; k = 0; t = t0
    while t < t1 - 0.05:
        root, ch = chords[k % len(chords)]
        arp = [root, ch[0], ch[1], ch[2], ch[1], ch[0]]
        for b in range(6):
            tt = t + b * e8
            if tt >= t1 - 0.02: break
            if b == 0 and bass: music.add(guitar(midi(nm(root)), 1.2, 0.35), tt, gain * 1.2, -0.15)
            elif b:
                music.add(guitar(midi(nm(arp[b])), 0.6, 0.5), tt, gain * 0.42, 0.05 + 0.05 * (b % 2))
            if b in (0, 3):
                n_ = mel[k % len(mel)][b // 3]
                if n_:
                    f = midi(nm(n_))
                    if lead == 'flute': music.add(flute(f, e8 * 2.8), tt, gain * 0.32, 0.2)
                    else: music.add(glock(f, 1.0), tt, gain * 0.4, 0.2)
                    if glock_on and b == 0: music.add(glock(f * 2, 0.8), tt, gain * 0.12, 0.3)
        t += bar; k += 1

def hush(t0, t1, gain=0.05, bpm=66, mel=None, chords=None, box=0.55):
    beat = 60 / bpm
    mel = mel or ['F#5', 'B5', 'D6', 'C#6', 'B5', 'F#5', 'G5', 'F#5', 'E5', 'F#5', N, N]
    chords = chords or [['B2', 'D3', 'F#3'], ['G2', 'B2', 'D3'], ['E2', 'G2', 'B2'], ['F#2', 'A#2', 'C#3']]
    t = t0; k = 0
    while t < t1 - 0.05:
        if k % 3 == 0: music.add(strings(chords[(k // 3) % 4], min(3 * beat, t1 - t) + 0.6, 1100, 0.5, 0.8), t, gain * 0.5)
        n_ = mel[k % len(mel)]
        if n_: music.add(music_box(midi(nm(n_)), 1.8), t, gain * box, 0.15)
        t += beat; k += 1

TENDER_MEL = ['A4', 'D5', 'F#5', 'E5', 'D5', 'A4', 'B4', 'A4', 'G4', 'A4', N, N]
TENDER_CH = [['D3', 'F#3', 'A3'], ['B2', 'D3', 'F#3'], ['G2', 'B2', 'D3'], ['A2', 'C#3', 'E3']]

# ================= the score =================
# the legend: the folk tune; a ting each time a letter comes back
folk(0.0, tMaya - 0.05, gain=0.05)
music.add(ov(glock(midi(nm('A6')), 1.4), glock(midi(nm('D6')), 1.4) * 0.6), w('n03', 8) + 0.05, 0.03, 0.3)
music.add(shimmer(1.6, 2349), w('n03', 8), 0.014)
music.add(glock(midi(nm('F#6')), 1.2), w('n04', 7) + 0.05, 0.026, 0.25)     # "blue ink"
music.add(ov(pz(midi(nm('A5')), 0.4, 0.6), pz(midi(nm('D6')), 0.4, 0.6)), w('n04', 9), 0.035)   # "never signed"
for k, i in enumerate((4, 6, 9)):                                             # homework / lost dogs / monsters
    music.add(glock(midi(nm(['D6', 'E6', 'F#6'][k])), 0.9), w('n05', i) + 0.02, 0.022, 0.3 - 0.3 * k)
# "and every answer was kind": a warm chord swell under the tune
music.add(strings(['D4', 'F#4', 'A4', 'D5'], tMaya - tKind + 0.6, 1800, 0.5, 0.9), tKind, 0.03)
harp_gliss(w('n06', 4) - 0.1, ['D5', 'F#5', 'A5', 'D6', 'F#6'], 0.022, 0.05)
# Maya wants to know: a curious B-minor tiptoe
beat = 60 / 104; t = tMaya; k = 0
walk = ['B2', 'D3', 'F#3', 'D3', 'E3', 'G3', 'F#3', 'A#2']
while t < tNight - 0.05:
    music.add(pz(midi(nm(walk[k % 8])), 0.35, 0.4), t, 0.065, -0.1)
    if k % 2 == 1: music.add(ov(sine(1250, 0.06) * np.exp(-tvec(0.06) * 60)), t, 0.006, 0.35)
    if k % 4 == 0: music.add(flute(midi(nm(['F#5', 'D5', 'E5', 'C#5'][(k // 4) % 4])), beat * 1.8), t, 0.016, 0.2)
    t += beat; k += 1
music.add(stab(['B3', 'D4', 'F#4'], 0.25, 2000), w('n07', 4), 0.018)
# that night: a hushed music box; the dash to the oak is a quick pizzicato scurry
hush(tNight, tLight - 0.1, gain=0.045)
for k in range(8): music.add(pz(midi(nm(['B4', 'C#5', 'D5', 'E5', 'F#5', 'G5', 'A5', 'B5'][k])), 0.2, 0.6), tRun + 0.08 + k * 0.09, 0.03, -0.3 + k * 0.08)
music.add(pz(midi(nm('B3')), 0.5, 0.4), tHid + 0.1, 0.05)
# the little light: a low drone and a slow high celesta, the footsteps getting closer
music.add(drone(midi(nm('B1')), tPem - tLight + 0.6, 0.6, 0.5), tLight, 0.04)
for k in range(int((tPem - tLight) / 0.62)): music.add(celesta(midi(nm(['F#6', 'G6', 'F#6', 'E6'][k % 4])), 1.0), tLight + 0.15 + k * 0.62, 0.012, 0.25)
music.add(riser(tPem - tLight, 200, 900), tLight, 0.005)
# the reveal: a warm, funny surprise, then a plodding pizzicato for Mr. Pemberton
harp_gliss(tPem + 0.05, ['A3', 'D4', 'F#4', 'A4', 'D5'], 0.03, 0.06)
beat = 60 / 92; t = tPem + 0.35; k = 0
plod = ['D3', 'A3', 'F#3', 'A3', 'G3', 'B3', 'A3', 'C#3']
while t < tM1 - 0.05:
    music.add(pz(midi(nm(plod[k % 8])), 0.5, 0.35), t, 0.065, -0.1)
    if k % 2 == 0: music.add(celesta(midi(nm(['F#5', 'E5', 'D5', 'A4', 'B4', 'C#5', 'D5', 'E5'][(k // 2) % 8])), 0.9), t + beat * 0.5, 0.022, 0.2)
    if k % 4 == 0: music.add(reed(midi(nm(['D3', 'G3', 'A3', 'D3'][(k // 4) % 4])), beat * 1.8, 1200), t, 0.016, -0.25)
    t += beat; k += 1
# "Mr. Pemberton?": a held breath; the jump: a woodblock and a pluck; then a warm chord
music.add(strings(['A3', 'D4', 'F#4'], tJ - tM1 + 0.4, 1300, 0.3, 0.5), tM1, 0.02)
music.add(ov(pz(midi(nm('D5')), 0.4, 0.6), pz(midi(nm('A5')), 0.4, 0.6)), tJump, 0.05)
music.add(ov(sine(1600, 0.05) * np.exp(-tvec(0.05) * 70)), tJump + 0.02, 0.02, 0.3)
for k in range(4): music.add(pz(midi(nm(['A5', 'F#5', 'D5', 'A4'][k])), 0.3, 0.6), w('n11', 5) + k * 0.12, 0.028, 0.2 - k * 0.12)
music.add(strings(['D3', 'F#3', 'A3', 'C#4'], tP1 - w('n11', 6) + 0.8, 1500, 0.5, 0.8), w('n11', 6), 0.022)
# his secret: the tender theme, music box over strings; "so I kept answering yours" lifts it
hush(tP1, tZip - 0.1, gain=0.048, bpm=72, mel=TENDER_MEL, chords=TENDER_CH)
harp_gliss(tKept + 0.1, ['D5', 'F#5', 'A5', 'D6'], 0.02, 0.06)
music.add(shimmer(1.8, 1760), tKept + 0.15, 0.016)
# the promise: a playful little figure, then the cue fades with the night
for k, n_ in enumerate(['A4', 'D5', 'F#5', 'A5']): music.add(pz(midi(nm(n_)), 0.35, 0.55), tZip + 0.2 + k * 0.2, 0.035, 0.1)
music.add(celesta(midi(nm('D6')), 1.3), w('n12', 5) + 0.05, 0.02, 0.2)
music.add(strings(['G3', 'B3', 'D4'], tOut - tZip + 0.3, 1200, 0.4, 0.6), tZip, 0.02)
# the next morning: the folk tune again, glockenspiel doubling; a ting at his mailbox; a swell for "the first one in years"
folk(tOut + 0.1, tQ - 0.1, gain=0.048, glock_on=True)
music.add(ov(glock(midi(nm('A6')), 1.6), glock(midi(nm('F#6')), 1.6) * 0.6), tAtBox + 0.6, 0.03, 0.3)
music.add(strings(['D4', 'F#4', 'A4', 'D5'], tQ - tFirst + 0.6, 1700, 0.6, 0.9), tFirst, 0.03)
# the question: the music thins to one music-box line, held on "who writes back to you?"
hush(tQ, tNow - 0.1, gain=0.04, bpm=66, mel=['A5', N, 'F#5', N, 'E5', N, 'D5', N, N, N], chords=TENDER_CH, box=0.6)
music.add(strings(['B3', 'D4', 'F#4', 'A4'], tNow - tM2 + 0.4, 1400, 0.6, 0.6), tM2, 0.02)
# now there are two letters: the full theme, warm; the end
folk(tNow, D - 0.4, gain=0.055, glock_on=True)
music.add(strings(['D3', 'A3', 'D4', 'F#4'], D - tWide, 2000, 0.8, 1.2), tWide, 0.03)
music.add(ov(glock(midi(nm('D6')), 1.4), glock(midi(nm('A6')), 1.4) * 0.6), w('n15', 5) + 0.05, 0.026, 0.3)   # "two"
music.add(stab(['D4', 'F#4', 'A4', 'D5'], 0.6, 2600), END + 0.05, 0.035)
harp_gliss(END + 0.05, ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6', 'F#6'], 0.025, 0.04)
music.add(shimmer(2.2, 2349), END + 0.1, 0.018)

# ================= sound design =================
# autumn air: wind in the leaves by day; crickets and an owl by night; birds in the morning
amb.add(fade(ov(wind(tNight, 650), birds(tNight, 4) * 0.25), 0.5, 0.5), 0, 0.012)
amb.add(fade(ov(wind(tOut - tNight, 420) * 0.8, crickets(tOut - tNight, 3) * 0.6), 0.4, 0.6), tNight, 0.012)
amb.add(fade(ov(wind(D - tOut, 600) * 0.7, birds(D - tOut, 9) * 0.55), 0.6, 0.6), tOut, 0.014)
for tt in (ls('n09') + 0.2, w('p1', 6), w('n12', 2)): sfx.add(owl(), tt, 0.008, -0.45)
# the leaves, every few seconds by day
for k, tt in enumerate(np.arange(1.0, tNight, 2.7)): sfx.add(rustle(0.9, k + 10) * 0.6, tt, 0.006, (-1) ** k * 0.4)
for k, tt in enumerate(np.arange(tOut + 0.5, D - 1, 3.1)): sfx.add(rustle(0.9, k + 40) * 0.6, tt, 0.006, (-1) ** k * 0.4)
# letters: Sam's, the reply pulled out, the kids' cards, Maya's at night
sfx.add(slot_drop(1), tPost - 0.3, 0.03, 0.1)
sfx.add(hp(rustle(0.45, 3), 1200), tPull + 0.15, 0.022, 0.1)
sfx.add(rustle(0.5, 5), tKids + 0.1, 0.016, -0.2)
sfx.add(rustle(0.4, 6), tKind + 0.25, 0.012, 0.2)
sfx.add(slot_drop(2), w('n08', 4) - 0.3, 0.028, 0.1)
# the dash to the oak: quick steps in the leaves, a rustle of the hiding place
t = tRun + 0.05; k = 0
while t < tHid - 0.05:
    sfx.add(leaf_step(k + 60), t, 0.02, -0.2 + 0.05 * k); t += 0.2; k += 1
sfx.add(rustle(0.6, 9), tHid + 0.05, 0.018, -0.3)
# his footsteps coming up the hill, closer and closer; the mailbox door creaks open
t = tLight + 0.2; k = 0
while t < tOpen - 0.3:
    a = 0.3 + 0.7 * (t - tLight) / (tOpen - tLight)
    sfx.add(lp(leaf_step(k + 80), 2500 + 3000 * a), t, 0.016 * a, 0.25); t += 0.55; k += 1
sfx.add(creak(0.8, 3) * 0.6, tOpen, 0.016, 0.1)
# Maya steps out
for k in range(2): sfx.add(leaf_step(100 + k), tM1 + 0.25 + k * 0.45, 0.016, -0.25)
# the jump: a whoosh, a thump, the flashlight tumbling in the leaves
sfx.add(whoosh(0.3), tJump - 0.05, 0.022)
sfx.add(ov(soft_kick(0.2, 90, 50), leaf_step(120) * 0.6), tJump + 0.42, 0.03)
for k in range(3): sfx.add(knock(False, 30 + k) * 0.5, w('n11', 6) + k * 0.16, 0.012 * (1 - 0.25 * k), 0.3)
sfx.add(hp(rustle(0.4, 12), 1000), w('n11', 6) + 0.1, 0.012, 0.3)
# the promise: a zip
sfx.add(zip_up(0.32), w('n12', 4) - 0.1, 0.014, 0.1)
# the next morning: his front door, steps down the path, the little mailbox, the flag, the letter
sfx.add(creak(0.6, 5) * 0.6, tOut + 0.2, 0.014, -0.2)
sfx.add(knock(True, 7) * 0.4, tOut + 0.9, 0.012, -0.2)
for k in range(5): sfx.add(lp(step_sound(k + 140, True), 1800), tOut + 1.1 + k * 0.5, 0.01, (-1) ** k * 0.1)
sfx.add(creak(0.35, 8) * 0.5, tAtBox + 0.1, 0.012, 0.2)
sfx.add(ov(knock(False, 9) * 0.6, bell(1400, 0.2, partials=((1, 1.0, 16),)) * 0.3), tAtBox + 0.85, 0.016, 0.2)
sfx.add(hp(rustle(0.45, 14), 1200), tAtBox + 0.35, 0.02, 0.1)
# unfolding the note; the note card
sfx.add(rustle(0.6, 15), tQ + 0.2, 0.026)
sfx.add(rustle(0.4, 16), tM2 + 0.05, 0.018)
# the old red mailbox opens on two letters
sfx.add(creak(0.7, 11) * 0.6, tNow + 0.05, 0.016, 0.1)
sfx.add(whoosh(0.4), END - 0.2, 0.02)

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
mus = reverb(music.buf[:n], wet=0.22, length=1.6, decay=3.0)[:n]
fx = reverb(sfx.buf[:n], wet=0.14, length=1.2, decay=3.2)[:n]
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
