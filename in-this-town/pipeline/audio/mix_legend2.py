"""Score + sound design for "Town Legends #2: The Snowman Who Walked".

Usage: venv/bin/python audio/mix_legend2.py render/ep/legend2/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, a Christmas storybook: a G-major waltz (pizzicato bass, celesta, sleigh bells) for the legend of the
walking snowman, with a magic "ting" each time he turns up somewhere new; a tiptoeing E-minor detective figure for Tom;
a hushed music-box lullaby for Christmas Eve; silence and three crunches; a plodding, warm pizzicato for Mrs. Hollis
and her sledge; a tender theme (celesta over strings) for her secret; a lonely music box for Tom's dad; a hopeful
building pulse for the night Tom doesn't sleep; the waltz again, brighter, for Christmas morning; and a full, warm
ending with bells. Sounds: winter wind, sleigh bells, a midnight clock, creaking floorboards, footsteps crunching in
snow, the sledge's runners, a shh, the snowman's twinkle, a rolling snowball, morning birds, curtains, the paper note.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/legend2/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- the cuts (the same formulas as the shot list) ----
tBak, tFire, tBus = ls('n03') - 0.05, w('n03', 3) - 0.05, w('n03', 7) - 0.05
tMagic = ls('n04') - 0.1
tTom = ls('n05') - 0.1
tEve, tCreep, tMidnight, tWatch = ls('n06') - 0.1, w('n06', 3) - 0.1, w('n06', 9), w('n06', 10) - 0.1
tNothing = ls('n07') - 0.1
tHeard, tEyes = ls('n08') - 0.1, w('n08', 2)
CRUNCH = [w('n08', 4), w('n08', 5), w('n08', 6)]
tW0, tW1 = w('n08', 4) - 0.35, le('n09') + 0.2
tReveal, tSledge = ls('n09') - 0.1, w('n09', 6) - 0.1
tT1 = ls('t1') - 0.1
tJump, tSmile, tShh = w('n10', 1), w('n10', 2), w('n10', 6)
tH1, tWave = ls('h1') - 0.1, w('h1', 16)
tLeft = ls('n11') - 0.1
tDad = ls('n12') - 0.1
tBuild = ls('n13') - 0.1
tMorn = ls('n14') - 0.1
tCurt0, tCurt1 = w('n14', 6) - 0.2, w('n14', 8) + 0.3
tFound, tNew = w('n14', 9) - 0.1, w('n14', 11)
tWaving = w('n14', 15) - 0.1
NOTE0 = w('n15', 6) - 0.1
tWaveBack = w('t2', 4) - 0.1
END = le('t2') + 0.3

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

_sb = {}
def sleigh(seed=0, d=0.18):
    """a shake of sleigh bells: a cluster of tiny bright bells"""
    if seed in _sb: return _sb[seed]
    r = np.random.default_rng(seed + 50); x = np.zeros(secs(d + 0.25))
    for k in range(9):
        f = r.uniform(3800, 6800); t0 = r.uniform(0, d)
        b = bell(f, 0.22, partials=((1, 1.0, 14), (1.51, 0.5, 18))) * r.uniform(0.4, 1.0)
        s = secs(t0); x[s:s + len(b)] += b[:len(x) - s]
    x = x + hp(noise(d + 0.25), 7000) * np.exp(-tvec(d + 0.25) * 18) * 0.3
    _sb[seed] = x / (np.abs(x).max() + 1e-9)
    return _sb[seed]

def harp_gliss(t0, notes, gain, step=0.05, pan=0.0):
    for k, n_ in enumerate(notes): music.add(pz(midi(nm(n_)), 1.2, 0.6), t0 + k * step, gain, pan + (k / max(1, len(notes) - 1) - 0.5) * 0.6)

N = None
# the legend waltz, G major (3/4): G - Em - C - D
W_CH = [('G2', ['B3', 'D4', 'G4']), ('E2', ['G3', 'B3', 'E4']), ('C2', ['C4', 'E4', 'G4']), ('D2', ['A3', 'D4', 'F#4'])]
W_MEL = [['D5', 'G5', 'B5'], ['B5', 'A5', 'G5'], ['E5', 'G5', 'C6'], ['B5', 'A5', N],
         ['D5', 'G5', 'B5'], ['D6', 'C6', 'B5'], ['C6', 'B5', 'A5'], ['G5', N, N]]

def waltz(t0, t1, gain=0.05, bpm=138, lead='celesta', bells=True, mel=W_MEL, chords=W_CH, counter=False):
    beat = 60 / bpm; bar = 3 * beat; k = 0; t = t0
    while t < t1 - 0.05:
        root, ch = chords[k % len(chords)]
        for b in range(3):
            tt = t + b * beat
            if tt >= t1 - 0.02: break
            if b == 0: music.add(pz(midi(nm(root)), 0.7, 0.35), tt, gain * 1.4, -0.15)
            else:
                for j, n_ in enumerate(ch): music.add(pz(midi(nm(n_)), 0.35, 0.5), tt + j * 0.008, gain * 0.32, 0.1)
            n_ = mel[k % len(mel)][b]
            if n_:
                f = midi(nm(n_))
                if lead == 'celesta': music.add(celesta(f, 1.0), tt, gain * 0.5, 0.2)
                else: music.add(glock(f, 1.0), tt, gain * 0.42, 0.2)
                if counter and b == 0: music.add(reed(f / 2, bar * 0.9, 1500), tt, gain * 0.22, -0.3)
            if bells: sfx.add(sleigh(k * 3 + b, 0.12 if b else 0.2), tt, gain * (0.11 if b == 0 else 0.07), 0.35)
        t += bar; k += 1

def tiptoe(t0, t1, gain=0.05, bpm=104):
    """Tom the detective: a sneaky E-minor pizzicato walk with a bassoon"""
    beat = 60 / bpm; k = 0; t = t0
    line = ['E2', 'G2', 'B2', 'G2', 'A2', 'C3', 'B2', 'D#2']
    while t < t1 - 0.05:
        music.add(pz(midi(nm(line[k % 8])), 0.35, 0.4), t, gain * 1.3, -0.1)
        if k % 2 == 1: music.add(ov(sine(1250, 0.06) * np.exp(-tvec(0.06) * 60)), t, gain * 0.12, 0.35)
        if k % 4 == 0: music.add(reed(midi(nm(['E3', 'G3', 'F#3', 'B2'][(k // 4) % 4])), beat * 1.6, 1300), t, gain * 0.3, 0.2)
        t += beat / 2 * 2; k += 1

def lullaby(t0, t1, gain=0.05, bpm=70, minor=True):
    beat = 60 / bpm
    mel = ['B4', 'E5', 'G5', 'F#5', 'E5', 'B4', 'C5', 'B4', 'A4', 'B4', N, N] if minor else ['D5', 'G5', 'B5', 'A5', 'G5', 'D5', 'E5', 'D5', 'C5', 'D5', N, N]
    chords = [['E3', 'G3', 'B3'], ['C3', 'E3', 'G3'], ['A2', 'C3', 'E3'], ['B2', 'D#3', 'F#3']] if minor else [['G3', 'B3', 'D4'], ['E3', 'G3', 'B3'], ['C3', 'E3', 'G3'], ['D3', 'F#3', 'A3']]
    t = t0; k = 0
    while t < t1 - 0.05:
        if k % 3 == 0: music.add(strings(chords[(k // 3) % 4], min(3 * beat, t1 - t) + 0.6, 1200, 0.5, 0.8), t, gain * 0.5)
        n_ = mel[k % len(mel)]
        if n_: music.add(music_box(midi(nm(n_)), 1.8), t, gain * 0.55, 0.15)
        t += beat; k += 1

# ================= the score =================
# the legend: the waltz with sleigh bells
waltz(0.0, tTom - 0.05, gain=0.05)
for tt in (tBak, tFire, tBus):                       # he turns up somewhere new: a magic ting
    music.add(glock(midi(nm('B6')), 1.4), tt + 0.05, 0.03, 0.3)
    music.add(glock(midi(nm('G6')), 1.4), tt + 0.13, 0.022, -0.2)
# "magic": a harp glissando and shimmer
harp_gliss(tMagic + 0.35, ['G4', 'B4', 'D5', 'G5', 'B5', 'D6', 'G6'], 0.03, 0.045)
music.add(shimmer(2.0, 2349), w('n04', 4), 0.02)
# Tom decides to find out: tiptoe detective
tiptoe(tTom, tEve - 0.05, gain=0.05)
music.add(stab(['E4', 'G4', 'B4'], 0.3, 2200), w('n05', 6) + 0.1, 0.025)
# Christmas Eve: a hushed lullaby; the midnight clock; the ticking while he waits
lullaby(tEve, tHeard - 0.1, gain=0.05)
for k in range(3): sfx.add(bell(98 * 2, 3.2, partials=((1, 1.0, 1.2), (2.0, 0.5, 1.8), (3.0, 0.25, 2.5), (4.2, 0.12, 3.5))), tMidnight + k * 1.1, 0.03 * (1 - k * 0.2), -0.3)
for k in range(int((tHeard - tNothing) / 0.5)): sfx.add(tick(), tNothing + k * 0.5, 0.012 if k % 2 else 0.016, 0.4)
# "Then he heard it": the music stops; a low drone under the three crunches
music.add(drone(midi(nm('E2')), tReveal - tHeard + 0.8, 0.3, 0.6), tHeard, 0.035)
music.add(sine(midi(nm('B4')), 0.8, 0.02, 0.6), tEyes, 0.012)
# the reveal: a warm, funny surprise, then a plodding pizzicato for Mrs. Hollis and her sledge
harp_gliss(tReveal + 0.05, ['D4', 'G4', 'B4', 'D5', 'G5'], 0.03, 0.06)
beat = 60 / 92; t = tReveal + 0.35; k = 0
plod = ['G2', 'D3', 'B2', 'D3', 'C3', 'E3', 'D3', 'F#2']
while t < tT1 - 0.1:
    music.add(pz(midi(nm(plod[k % 8])), 0.5, 0.35), t, 0.07, -0.1)
    if k % 2 == 0: music.add(celesta(midi(nm(['B5', 'A5', 'G5', 'D5', 'E5', 'F#5', 'G5', 'A5'][(k // 2) % 8])), 0.9), t + beat * 0.5, 0.025, 0.2)
    if k % 4 == 0: music.add(reed(midi(nm(['G3', 'C3', 'D3', 'G3'][(k // 4) % 4])), beat * 1.8, 1200), t, 0.018, -0.25)
    t += beat; k += 1
# "Mrs. Hollis?": a held breath; "She jumped": a pluck and a woodblock; "Then she smiled": a warm chord
music.add(strings(['D4', 'G4', 'B4'], tSmile - tT1 + 0.3, 1400, 0.3, 0.5), tT1, 0.02)
music.add(ov(pz(midi(nm('D5')), 0.4, 0.6), pz(midi(nm('A5')), 0.4, 0.6)), tJump, 0.05)
music.add(strings(['G3', 'B3', 'D4', 'F#4'], tH1 - tSmile + 0.8, 1600, 0.5, 0.8), tSmile, 0.03)
music.add(celesta(midi(nm('D6')), 1.4), tSmile + 0.1, 0.025)
# her secret: the tender theme (celesta over strings), slower; the snowman's arm lifts with a twinkle
lullaby(tH1, tDad - 0.1, gain=0.05, bpm=78, minor=False)
music.add(shimmer(1.8, 1760), tWave - 0.15, 0.025)
harp_gliss(tWave - 0.2, ['G5', 'B5', 'D6', 'G6'], 0.02, 0.05)
# Tom's dad far away: a lonely music box, minor
for k, n_ in enumerate(['B4', 'G4', 'E4', N, 'F#4', 'D#4', 'B3', N]):
    if n_: music.add(music_box(midi(nm(n_)), 2.0), tDad + 0.2 + k * 0.42, 0.03, 0.15)
music.add(strings(['E3', 'G3', 'B3'], tBuild - tDad + 0.5, 1000, 0.6, 0.6), tDad, 0.025)
# the night he doesn't sleep: a hopeful pulse that builds, then fades with the picture
beat = 60 / 112; t = tBuild; k = 0
while t < le('n13') + 0.4:
    a = 0.6 + 0.4 * (t - tBuild) / (le('n13') + 0.4 - tBuild)
    music.add(pz(midi(nm(['G2', 'G2', 'C3', 'D3'][(k // 2) % 4])), 0.35, 0.4), t, 0.06 * a, -0.1)
    music.add(pz(midi(nm(['D4', 'G4', 'B4', 'G4', 'E4', 'G4', 'A4', 'F#4'][k % 8])), 0.3, 0.5), t + beat * 0.5, 0.03 * a, 0.2)
    if k % 2 == 0: music.add(soft_kick(0.3, 80, 45), t, 0.03 * a)
    t += beat; k += 1
music.add(riser(1.2, 300, 2000), le('n13') - 0.8, 0.01)
# Christmas morning: the waltz again, glockenspiel and bells, brighter
waltz(tMorn + 0.25, NOTE0 - 0.05, gain=0.05, lead='glock', counter=True)
music.add(ov(glock(midi(nm('G6')), 1.6), glock(midi(nm('D6')), 1.6)), tNew, 0.03)
music.add(shimmer(2.0, 2093), tNew, 0.02)
# the note: the music thins to the tender theme
lullaby(NOTE0, tWaveBack - 0.05, gain=0.045, bpm=78, minor=False)
# she waves back: the full theme, warm and bright; the end
waltz(tWaveBack, D - 0.4, gain=0.055, lead='glock', counter=True)
music.add(strings(['G3', 'B3', 'D4', 'G4'], D - tWaveBack, 2000, 0.8, 1.2), tWaveBack, 0.03)
music.add(stab(['G4', 'B4', 'D5', 'G5'], 0.6, 2600), END + 0.05, 0.035)
harp_gliss(END + 0.05, ['G4', 'B4', 'D5', 'G5', 'B5', 'D6', 'G6', 'B6'], 0.025, 0.04)
music.add(shimmer(2.2, 2637), END + 0.1, 0.02)
for k in range(4): sfx.add(sleigh(90 + k, 0.25), END + 0.05 + k * 0.22, 0.012, 0.3)

# ================= sound design =================
# winter air: a soft wind all day and night; morning birds
amb.add(fade(wind(tEve, 700), 0.5, 0.5), 0, 0.012)
amb.add(fade(wind(tMorn - tEve, 450), 0.5, 0.5), tEve, 0.01)
amb.add(fade(ov(wind(D - tMorn, 600) * 0.7, birds(D - tMorn, 9) * 0.5), 0.6, 0.6), tMorn, 0.014)
# the magic pops as he turns up somewhere new; the baker's door
for tt in (tBak, tFire, tBus): sfx.add(pop(), tt + 0.02, 0.012, 0.1)
sfx.add(creak(0.5, 2) * 0.5, tBak + 0.1, 0.01, -0.3)
# Tom creeps across his room: tiptoes and two creaky floorboards
for k in range(7): sfx.add(lp(step_sound(k + 30, True), 1600), tCreep + 0.3 + k * 0.55, 0.008, (-1) ** k * 0.1)
sfx.add(creak(0.7, 5), tCreep + 1.1, 0.012, -0.2)
sfx.add(creak(0.5, 7), tCreep + 2.4, 0.009, 0.2)
# the crunches (the three in the line, loud), then her steps and the sledge's runners
def crunch(seed, d=0.26):
    r = np.random.default_rng(seed); n = secs(d); x = np.zeros(n)
    for k in range(40):
        s = int(r.uniform(0, 0.75) * n); c = bp(r.normal(0, 1, secs(0.012)), 600, 4000) * np.exp(-tvec(0.012) * 300)
        x[s:s + len(c)] += c[:n - s] * r.uniform(0.3, 1)
    return x / (np.abs(x).max() + 1e-9) * np.exp(-tvec(d) * 5)
for k, tt in enumerate(CRUNCH): sfx.add(ov(crunch(k), lp(noise(0.2), 300) * np.exp(-tvec(0.2) * 12) * 0.5), tt + 0.02, 0.05, -0.2 + k * 0.2)
t = CRUNCH[-1] + 0.6; k = 3
while t < tW1:
    sfx.add(crunch(k), t, 0.022, (-1) ** k * 0.15); t += np.pi / 5.2; k += 1
runner = lp(sweep_noise(tW1 - tW0, 800, 1400, 1.5, 3), 1800) * 0.6 + lp(noise(tW1 - tW0), 500) * 0.4
sfx.add(fade(runner / (np.abs(runner).max() + 1e-9), 0.5, 0.4), tW0, 0.01, -0.2)
# she jumps: a little whoosh and a thump in the snow; a soft shh
sfx.add(whoosh(0.3), tJump - 0.05, 0.02)
sfx.add(ov(soft_kick(0.2, 90, 50), crunch(77) * 0.6), tJump + 0.42, 0.03)
shh = bp(noise(0.5), 2500, 7000) * np.sin(np.pi * tvec(0.5) / 0.5) ** 1.5
sfx.add(shh, le('n10') + 0.02, 0.008, 0.15)
# she leaves him: the snowman set down, the sledge pulled away
sfx.add(ov(soft_kick(0.3, 70, 40), crunch(88) * 0.5), tLeft + 0.15, 0.03)
for k in range(5): sfx.add(crunch(100 + k), w('n11', 2) + k * 0.6, 0.014 * (1 - k * 0.15), 0.3)
# inside at the photo: the clock ticking
for k in range(int((tBuild - tDad) / 0.5)): sfx.add(tick(), tDad + k * 0.5, 0.01, 0.4)
# the snowball rolling and growing
roll = lp(noise(le('n13') + 0.2 - tBuild), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.6 * tvec(le('n13') + 0.2 - tBuild)))
sfx.add(fade(roll, 0.3, 0.4), tBuild, 0.025, 0.1)
for k in range(3): sfx.add(crunch(120 + k), tBuild + 0.3 + k * 0.6, 0.016, 0.2)
# the curtains, the gasp sparkle, the waving arm
sfx.add(cloth(0.6, 3), tCurt0, 0.03, -0.2)
sfx.add(cloth(0.5, 4), tCurt0 + 0.35, 0.02, 0.2)
for k in range(3): sfx.add(whoosh(0.3) * 0.5, tWaving + 0.1 + k * 0.78, 0.008, 0.2)
# the note: paper
sfx.add(rustle(0.5, 2), NOTE0, 0.03)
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
