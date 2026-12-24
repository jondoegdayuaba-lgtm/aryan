"""Score + sound design for "Town Legends #10: The Lantern Sled".

Usage: venv/bin/python audio/mix_legend10.py render/ep/legend10/build
Writes <build>/mix.wav (48 kHz stereo).
Original music: a D-minor legend theme for the lantern sled (harp, low strings, the tune on a music box); a sad
little trombone for four years of losing; a bouncy F-major training montage with sleigh bells; a ticking clock for
ten seconds to midnight; a driving race (timpani, snare, a pizzicato ostinato, brass on every count) that stops dead
for the slow-motion jump; a held breath for the last second; a brass fanfare and fireworks at midnight; "Auld Lang
Syne" (traditional) on a music box for Grandma; the legend theme, now in D major, for the ending.
Sounds: night wind, a crowd on the hill, sled runners on snow, whooshes, the spin-out into a snowbank, wax rubbing,
a stopwatch, belly-flops, the lantern lighting, a mitten dragging in the snow, the ribbon, fireworks, cheering.
Shared instruments and sounds come from mix_legend8.py and mix_legend9.py; the real-sounding layers are ElevenLabs
sound effects (cached in audio/.el_sfx).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa
from elsfx import el_sfx

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/legend10/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D); past = Mix(D)
N = None

# ---- the shared instruments, sounds and themes (Legend #8), and the little helpers from Legend #9 ----
_src = open(os.path.join(HERE, 'mix_legend8.py')).read()
exec(_src[_src.index('# ---- instruments ----'):_src.index('# ---- the cuts')])
exec(_src[_src.index('# ---- winter sounds ----'):_src.index('# ================= the score =================')])
_src9 = open(os.path.join(HERE, 'mix_legend9.py')).read()
exec(_src9[_src9.index('# ---- new sounds ----'):_src9.index('# ---- the cuts (the same')])

# ---- new instruments ----
def cymbal(d=1.6, seed=0):
    r = np.random.default_rng(seed)
    return fade(hp(r.normal(0, 1, secs(d)), 4500) * np.exp(-tvec(d) * 2.6), 0.002, 0.3)

def timp(f=65.4, d=1.2):
    t = tvec(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.5) + 0.4 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t * 5) + lp(noise(d), 300) * np.exp(-t * 25) * 0.6
    return fade(x / np.abs(x).max(), 0.002, 0.2)

def snare(d=0.18):
    t = tvec(d)
    x = bp(noise(d), 1500, 7000) * np.exp(-t * 22) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.6
    return x / np.abs(x).max()

def drumroll(d):
    out = np.zeros(secs(d)); t = 0.0; k = 0
    while t < d - 0.05:
        x = snare(0.08) * (0.35 + 0.65 * (t / d)) * (0.8 if k % 2 else 1.0)
        s = secs(t); out[s:s + len(x)] += x[:len(out) - s]
        t += 0.045; k += 1
    return out

def heartbeat(t0, n=3, gain=0.03, gap=0.62, mix=None):
    for k in range(n):
        (mix or music).add(soft_kick(0.25, 70, 40), t0 + k * gap, gain)
        (mix or music).add(soft_kick(0.22, 62, 38), t0 + k * gap + 0.2, gain * 0.7)

def sad_trombone(t0, gain=0.04, mix=None):
    for k, (n_, dd) in enumerate([('G3', 0.38), ('F#3', 0.38), ('F3', 0.38), ('E3', 1.0)]):
        f = midi(nm(n_)); t = tvec(dd)
        x = lp(saw(f, dd) * 0.6 + saw(f * 1.003, dd) * 0.4, 1500) * env_adsr(secs(dd), 0.03, 0.08, 0.8, 0.12)
        if k == 3: x *= 1 + 0.25 * np.sin(2 * np.pi * 6 * t)
        (mix or music).add(x, t0 + k * 0.4, gain, 0.1)

# ---- the legend theme (D minor, 4/4): harp arpeggios, low strings, the tune on a music box ----
LG_CH = [('D2', ['D3', 'F3', 'A3']), ('A#1', ['A#2', 'D3', 'F3']), ('F2', ['F3', 'A3', 'C4']), ('C2', ['C3', 'E3', 'G3']),
         ('D2', ['D3', 'F3', 'A3']), ('A#1', ['A#2', 'D3', 'F3']), ('G1', ['G2', 'A#2', 'D3']), ('A1', ['A2', 'C#3', 'E3'])]
LG_MEL = [[(0, 'A4', 1.5), (1.5, 'D5', 0.5), (2, 'E5', 1), (3, 'F5', 1)], [(0, 'F5', 1.5), (1.5, 'E5', 0.5), (2, 'D5', 2)],
          [(0, 'C5', 1.5), (1.5, 'D5', 0.5), (2, 'C5', 1), (3, 'A4', 1)], [(0, 'G4', 3), (3, 'A4', 1)],
          [(0, 'A4', 1.5), (1.5, 'D5', 0.5), (2, 'E5', 1), (3, 'F5', 1)], [(0, 'A5', 1.5), (1.5, 'G5', 0.5), (2, 'F5', 2)],
          [(0, 'E5', 1), (1, 'D5', 1), (2, 'A#4', 1), (3, 'D5', 1)], [(0, 'C#5', 4)]]

LG_CH_MAJ = [('D2', ['D3', 'F#3', 'A3']), ('G1', ['G2', 'B2', 'D3']), ('D2', ['D3', 'F#3', 'A3']), ('A1', ['A2', 'C#3', 'E3']),
             ('D2', ['D3', 'F#3', 'A3']), ('G1', ['G2', 'B2', 'D3']), ('E2', ['E3', 'G3', 'B3']), ('A1', ['A2', 'C#3', 'G3'])]
MAJ = {'F': 'F#', 'C': 'C#', 'A#': 'B'}

def legend(t0, t1, gain=0.05, bpm=84, lead='box', start=0, tr=0, harp=True, mel=True, major=False, mix=None):
    m = mix or music; q = 2 ** (tr / 12); beat = 60 / bpm; t = t0; k = start
    while t < t1 - 0.05:
        root, ch = (LG_CH_MAJ if major else LG_CH)[k % 8]
        dur = min(4 * beat, t1 - t)
        m.add(strings([root] + ch, dur + 0.5, 1100, 0.4, 0.7, tr=tr), t, gain * 0.32)
        if harp:
            arp = ch + [ch[1].replace('3', '4').replace('2', '3'), ch[2].replace('3', '4').replace('2', '3')]
            for j in range(8):
                tt = t + j * beat / 2
                if tt >= t1 - 0.05: break
                m.add(pz(midi(nm(arp[[0, 1, 2, 3, 4, 3, 2, 1][j]])) * q, 0.8, 0.55), tt, gain * 0.22, -0.2 + 0.05 * j)
        if mel:
            for (b, n_, ln) in LG_MEL[k % 8]:
                tt = t + b * beat
                if tt >= t1 - 0.05: continue
                if major:
                    p_, o_ = (n_[:2], n_[2:]) if n_[1] == '#' else (n_[:1], n_[1:])
                    n_ = MAJ.get(p_, p_) + o_
                f = midi(nm(n_)) * q
                if lead == 'box': m.add(music_box(f, 2.0), tt, gain * 0.55, 0.15)
                elif lead == 'celesta': m.add(celesta(f, 1.6), tt, gain * 0.5, 0.15)
                else:
                    m.add(flute(f, min(ln * beat * 0.95, t1 - tt) + 0.1), tt, gain * 0.32, 0.1)
                    m.add(celesta(f, 1.6), tt, gain * 0.3, 0.2)
        t += 4 * beat; k += 1

# ---- the race: a driving 4/4 in D minor ----
def race_drive(t0, t1, gain=0.05, bpm=168, brass_on=True):
    beat = 60 / bpm; t = t0; k = 0
    ost = ['D3', 'D3', 'F3', 'D3', 'A3', 'D3', 'F3', 'D3']; roots = ['D2', 'A#1', 'C2', 'A1']
    chs = [['D3', 'F3', 'A3'], ['A#2', 'D3', 'F3'], ['C3', 'E3', 'G3'], ['A2', 'C#3', 'E3']]
    while t < t1 - 0.03:
        bar = (k // 8) % 4
        music.add(pz(midi(nm(ost[k % 8])), 0.22, 0.55), t, gain * 0.45, 0.15)
        if k % 8 == 0:
            music.add(strings(chs[bar], min(8 * beat / 2, t1 - t) + 0.3, 1700, 0.05, 0.3), t, gain * 0.35)
            music.add(pz(midi(nm(roots[bar])), 0.9, 0.35), t, gain * 1.1, -0.1)
        if k % 4 == 0: music.add(timp(73.4 if bar != 3 else 55.0, 0.6), t, gain * 0.7)
        if k % 4 == 2: music.add(snare(0.16), t, gain * 0.4, 0.1)
        music.add(shaker(k), t, gain * 0.12, 0.3)
        if brass_on and k % 16 == 14: music.add(stab(chs[bar], 0.18, 2400), t, gain * 0.3)
        t += beat / 2; k += 1

# ---- "Auld Lang Syne" (traditional), F major, 4/4: the first two phrases ----
AULD = [(-1, 'C4', 1), (0, 'F4', 1.5), (1.5, 'F4', 0.5), (2, 'F4', 1), (3, 'A4', 1), (4, 'G4', 1.5), (5.5, 'F4', 0.5), (6, 'G4', 1), (7, 'A4', 1),
        (8, 'F4', 1.5), (9.5, 'F4', 0.5), (10, 'A4', 1), (11, 'C5', 1), (12, 'D5', 3), (15, 'D5', 1),
        (16, 'C5', 1.5), (17.5, 'A4', 0.5), (18, 'A4', 1), (19, 'F4', 1), (20, 'G4', 1.5), (21.5, 'F4', 0.5), (22, 'G4', 1), (23, 'A4', 1),
        (24, 'F4', 1.5), (25.5, 'D4', 0.5), (26, 'D4', 1), (27, 'C4', 1), (28, 'F4', 4)]
AULD_CH = [['F2', 'A2', 'C3'], ['C2', 'G2', 'C3'], ['F2', 'A2', 'C3'], ['A#1', 'D2', 'F2'], ['F2', 'A2', 'C3'], ['C2', 'G2', 'C3'], ['D2', 'F2', 'A2'], ['F2', 'A2', 'C3']]

def auld(t0, t1, gain=0.05, bpm=72, lead='box', oct_=12, mix=None, start_beat=-1):
    m = mix or music; beat = 60 / bpm
    for (b, n_, ln) in AULD:
        if b < start_beat: continue
        tt = t0 + (b - start_beat) * beat
        if tt >= t1 - 0.05: break
        f = midi(nm(n_) + oct_)
        if lead == 'box': m.add(music_box(f, 2.2), tt, gain * 0.6, 0.15)
        elif lead == 'celesta': m.add(celesta(f, 1.8), tt, gain * 0.55, 0.15)
        else:
            m.add(flute(f, min(ln * beat * 0.95, t1 - tt) + 0.1), tt, gain * 0.34, 0.1)
            m.add(celesta(f, 1.8), tt, gain * 0.3, 0.2)
    for j, ch in enumerate(AULD_CH):
        if j * 4 < start_beat: continue
        tt = t0 + (j * 4 - start_beat) * beat
        if tt >= t1 - 0.05: break
        m.add(strings(ch, min(4 * beat, t1 - tt) + 0.6, 1300, 0.5, 0.8), tt, gain * 0.4)

# ---- the cuts (the same formulas as the shot list) ----
t2 = w('n01', 12) - 0.1; t3 = ls('n02') - 0.1; t4 = w('n02', 5) - 0.1; t5 = ls('n03') - 0.1; WISH = w('n03', 8)
t6 = ls('n04') - 0.1; t7 = w('n04', 9) - 0.1; POOF = w('n04', 10) + 0.15; t8 = w('n04', 11) - 0.1; t9 = ls('a1') - 0.1
t10 = ls('n05') - 0.1; t11 = w('n05', 5) - 0.1; SHINE = w('n05', 8) + 0.1; t12 = w('n05', 9) - 0.1; t13 = w('n05', 13) - 0.1; t14 = w('n05', 17) - 0.1
t15 = ls('n06') - 0.1; t16 = ls('n07') - 0.1; t17 = w('n07', 4) - 0.1; LIT = w('n07', 6) - 0.05; t18 = w('n07', 11) - 0.1
t19 = ls('n08') - 0.1; tPush = w('n08', 2) - 0.05; t20 = ls('n09') - 0.1; tPine = w('n09', 7); t21 = ls('n10') - 0.1; tAhead = w('n10', 4)
t22 = ls('a2') - 0.1; t23 = ls('n11') - 0.1; t24 = w('n11', 4) - 0.1; tBump = w('n11', 7); t25 = w('n11', 8) - 0.1
t26 = ls('n12') - 0.1; t27 = w('n12', 7) - 0.1; tSlow = w('n12', 10); SMILE = w('n12', 12); t28 = ls('n13') - 0.1; tLine = w('n13', 3)
t29 = w('n13', 5) - 0.1; t30 = ls('a3') - 0.1; t31 = ls('n14') - 0.1; PULL = w('n14', 5) + 0.1; t32 = ls('a4') - 0.1
t33 = ls('g1') - 0.1; t34 = w('g1', 7) - 0.1; GIVE = w('g1', 11) - 0.2; t35 = ls('a5') - 0.1; t36 = ls('g2') - 0.1; HUG = w('g2', 4)
t37 = ls('n15') - 0.1; tK = w('n15', 6) - 0.1; tKend = w('n15', 14) - 0.1; SWEET = w('n15', 17)
END = le('n15') + 0.3
# the count: a beat for every second of the clock between the narrator's numbers
CNT = [(w('n08', 0), 10), (w('n09', 0), 7), (w('n10', 0), 4), (w('n11', 0), 2), (w('n12', 0), 1), (tLine, 0)]
TICKS = []
for (ta, a), (tb, b) in zip(CNT, CNT[1:]):
    for j in range(a - b): TICKS.append((ta + j * (tb - ta) / (a - b), j == 0))

# ================= the score =================
# the legend: low strings and a deep bell, then the theme on the music box with harp
music.add(strings(['D2', 'A2', 'D3', 'F3'], 3.0, 1100, 1.2, 0.8), 0.0, 0.024)
music.add(dong(73.4, 3.6), 0.12, 0.016)
legend(0.15, t5 - 0.05, gain=0.048, bpm=84, lead='box')
# the lantern sled racing past: a riser; "nobody has ever beaten it": a low stab
music.add(riser(t2 - 1.0 if t2 > 1.0 else 0.5, 300, 1800), 1.0, 0.004)
music.add(stab(['D3', 'F3', 'A3'], 0.4, 1600), t4 + 0.1, 0.014)
# "one wish for the new year": a harp up, a shimmer, a twinkle as the star appears
harp_gliss(WISH - 0.25, ['D4', 'F4', 'A4', 'D5', 'F5', 'A5', 'D6'], 0.018, 0.04)
music.add(shimmer(2.2, 2349), WISH, 0.016)
twinkle(WISH + 0.15, 0.016, ('D6', 'F6', 'A6'))
music.add(strings(['A#2', 'D3', 'F3', 'A3'], t6 - t5 + 0.4, 1500, 0.4, 0.7), t5, 0.024)
# four years of losing (old film): a jaunty tiptoe; the spin-out: a slide down and a crash; the tally: a sad trombone
tiptoe(t6, POOF - 0.25, gain=0.034, bpm=112)
past.add(slide_down(0.45, 1400, 400), POOF - 0.42, 0.012, 0.0)
past.add(cymbal(0.8, 2), POOF, 0.01)
for k in range(4): past.add(woodblock(k % 2 == 0), t8 + 0.35 + k * 0.32, 0.016, -0.2 + 0.13 * k)
sad_trombone(min(t8 + 0.5, t9 - 2.3), 0.02, mix=past)
# "Not this year.": a riser, a timpani hit, low brass
music.add(riser(0.6, 200, 1600), t9 - 0.55, 0.006)
music.add(timp(73.4, 1.4), t9 + 0.05, 0.036)
music.add(stab(['D2', 'A2', 'D3', 'F3'], 0.7, 1300), t9 + 0.08, 0.022)
music.add(strings(['D3', 'A3', 'D4'], t10 - t9 + 0.2, 1200, 0.1, 0.4), t9 + 0.1, 0.02)
# the training montage: bright, bouncy, sleigh bells; the shine: a twinkle; the mittens: a boing
hurry(t10, t15 - 0.05, gain=0.046, bpm=152)
music.add(strings(['F2', 'C3', 'F3', 'A3'], t15 - t10 + 0.2, 1800, 0.2, 0.4), t10, 0.016)
twinkle(SHINE, 0.018, ('C6', 'F6', 'A6', 'C7'))
music.add(boing(300, 420, 0.25), t14 + 0.5, 0.01, 0.2)
music.add(boing(330, 460, 0.25), t14 + 0.95, 0.009, -0.2)
# New Year's Eve: the legend theme, big, with sleigh bells and harp
legend(t15, t16 - 0.05, gain=0.048, bpm=96, lead='both', start=4)
for k in range(int((t16 - t15) / 0.3)): music.add(sleigh(k + 40), t15 + k * 0.3, 0.004, 0.4)
# ten seconds to midnight: a ticking clock and held tension
for k in range(int((t17 - t16) / 0.5)): music.add(tick(), t16 + k * 0.5, 0.012, -0.2)
music.add(strings(['D3', 'A3', 'D4', 'E4'], t19 - t16 + 0.2, 1000, 0.5, 0.3), t16, 0.022)
music.add(drone(73.4, t19 - t16 + 0.2, 0.5, 0.3), t16, 0.012)
# the lantern flares on: a bell and a shimmer; "Right beside her.": dun-DUN
music.add(bell(1174.7, 2.0), LIT, 0.012, 0.3)
music.add(shimmer(1.6, 2093), LIT + 0.02, 0.014)
music.add(stab(['D3', 'F3', 'A3'], 0.22, 2200), t18 + 0.15, 0.026)
music.add(stab(['C#3', 'E3', 'G3', 'A#3'], 0.55, 2600), t18 + 0.5, 0.032)
for k in range(int((t19 - t18 - 0.9) / 0.5)): music.add(tick(), t18 + 0.95 + k * 0.5, 0.014, -0.2)
music.add(drumroll(0.9), t19 - 0.85, 0.016)
# the race: drums, ostinato, brass; a big hit on every count
race_drive(tPush, t25 - 0.02, gain=0.05, bpm=168)
for tt, big in TICKS:
    if tt > t25 - 0.05 and tt < t26: continue
    music.add(timp(55.0 if big else 73.4, 1.0), tt, 0.04 if big else 0.024)
    if big: music.add(stab(['D3', 'A3', 'D4', 'F4'], 0.32, 2600), tt + 0.01, 0.026); music.add(cymbal(0.9, int(tt)), tt, 0.006)
music.add(stab(['A2', 'C#3', 'E3', 'G3'], 0.5, 2400), tAhead, 0.02)   # the lantern pulls ahead
music.add(riser(t24 - t23 + 0.3, 300, 2600), t23, 0.005)               # leaning low, the bump ahead
# the jump: everything stops; slow motion: a held shimmer, a reverse swell, a heartbeat
music.add(reverse_swell(0.6), t25 - 0.58, 0.012)
music.add(strings(['D4', 'A4', 'D5', 'E5'], t26 - t25 + 0.3, 2400, 0.3, 0.5), t25, 0.026)
music.add(shimmer(t26 - t25 + 0.4, 2349), t25 + 0.05, 0.012)
heartbeat(t25 + 0.2, int((t26 - t25 - 0.2) / 0.62), 0.026)
# the landing: a huge hit and the drive again, faster
music.add(timp(55.0, 1.4), t26, 0.05); music.add(cymbal(1.4, 7), t26, 0.012)
race_drive(t26 + 0.02, tSlow - 0.3, gain=0.054, bpm=176)
# the last second: the music holds its breath; the lantern sled slows; up to her eyes: a little twinkle
music.add(strings(['A3', 'D4', 'E4', 'A4'], tLine - tSlow + 0.6, 1600, 0.2, 0.3), tSlow - 0.3, 0.026)
heartbeat(tSlow - 0.2, 3, 0.03, 0.5)
twinkle(SMILE + 0.05, 0.012, ('A5', 'D6'))
music.add(drumroll(tLine - (SMILE + 0.5)), SMILE + 0.5, 0.02)
# MIDNIGHT: the fanfare, cymbals, the theme in F major; the sky explodes
music.add(cymbal(2.4, 11), tLine, 0.02); music.add(timp(43.7, 1.6), tLine, 0.05)
for k, (dd, ch) in enumerate([(0.25, ['F3', 'A3', 'C4', 'F4']), (0.25, ['F3', 'A3', 'C4', 'F4']), (1.0, ['A#3', 'D4', 'F4', 'A#4'])]):
    music.add(stab(ch, dd, 2800), tLine + 0.02 + k * 0.22, 0.034)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 0.9, 2800), tLine + 1.0, 0.03)
waltz(tLine + 1.6, t30 - 0.05, gain=0.05, bpm=150, lead='both', bells=True, counter=True)
# "Wait. Who are you?": hushed; the scarf comes down: a harp up; "Grandma?!": a warm, surprised chord
music.add(strings(['D3', 'F3', 'A3', 'C4'], t31 - t30 + 0.4, 1000, 0.3, 0.6), t30, 0.022)
for k, n_ in enumerate(['A4', 'D5', 'E5', 'F5']): music.add(celesta(midi(nm(n_)), 1.6), t30 + 0.3 + k * 0.45, 0.012, 0.2)
music.add(strings(['A#2', 'D3', 'F3', 'A3'], t32 - t31 + 0.4, 1000, 0.6, 0.6), t31, 0.022)
harp_gliss(PULL - 0.35, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5'], 0.018, 0.05)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.6, 2600), t32 + 0.12, 0.022)
music.add(cymbal(1.0, 13), t32 + 0.1, 0.006)
# Grandma: "Auld Lang Syne" on a music box over warm strings; the old photo: a crackle
auld(t33 + 0.1, t35 - 0.05, gain=0.046, bpm=76, lead='box')
past.add(fade(crackle(t34 - t33 + 0.2, 5), 0.1, 0.2), t33, 0.006)
music.add(shimmer(1.6, 2093), GIVE, 0.012); harp_gliss(GIVE + 0.1, ['F4', 'A4', 'C5', 'F5', 'A5'], 0.014, 0.06)
# "So what did you wish for?" / "That somebody would finally beat me.": the tune goes on, the hug: a warm chord
auld(t35, t37 - 0.05, gain=0.04, bpm=76, lead='celesta', start_beat=16)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.8, 2000), HUG, 0.014)
# a year later: the legend theme in D major, bright, sleigh bells; the race to the line: the drive, quieter
legend(t37, tK - 0.05, gain=0.046, bpm=96, lead='both', major=True)
race_drive(tK, tKend - 0.2, gain=0.036, bpm=168, brass_on=False)
music.add(strings(['A3', 'D4', 'F#4', 'A4'], END - tKend + 0.5, 1700, 0.2, 0.5), tKend - 0.2, 0.026)
twinkle(SWEET + 0.05, 0.016, ('D6', 'F#6', 'A6'))
music.add(stab(['D3', 'F#3', 'A3', 'D4'], 0.5, 2600), tKend + 1.2, 0.02)
# end card: the final chord, a harp, a last twinkle
music.add(strings(['D2', 'A2', 'D3', 'F#3', 'A3'], D - END + 0.4, 2000, 0.3, 1.0), END - 0.2, 0.042)
music.add(stab(['D3', 'F#3', 'A3', 'D4'], 0.7, 2600), END + 0.02, 0.036)
harp_gliss(END + 0.05, ['D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5'], 0.024, 0.04)
twinkle(END + 0.4, 0.018, ('D6', 'F#6', 'A6'))

# ================= sound design =================
# the real-sounding layers (ElevenLabs sound effects, generated once and cached)
E = {}
E['crowd'] = el_sfx('big excited crowd outdoors at night on a snowy hill, chattering, laughing and cheering, no music', 12.0, tag='nyecrowd')
E['roar'] = el_sfx('huge crowd erupting in loud cheers, whistles and applause outdoors, celebration, no music', 6.0, tag='roar')
E['fw'] = el_sfx('fireworks bursting and crackling in the night sky, deep booms echoing over a town, no music', 14.0, tag='fireworks')
E['runner'] = el_sfx('wooden sled runners hissing fast down a snowy hill, close up, steady, no music', 10.0, tag='runner')
E['pass'] = el_sfx('a sled whooshing past fast on snow, close by, no music', 2.0, tag='pass')
E['poof'] = el_sfx('kid crashing a sled into a deep snowbank, soft whumpf of snow, no music', 1.2, tag='poof')
E['wax'] = el_sfx('rubbing a bar of wax along a wooden sled board, squeaky rubbing strokes, no music', 2.0, tag='wax')
E['lantern'] = el_sfx('an old oil lantern flame igniting with a soft whoosh and a flicker, no music', 1.5, tag='lantern')
E['drag'] = el_sfx('a mitten dragging through fresh snow, a soft hissing swish, no music', 1.5, tag='drag')
E['ribbon'] = el_sfx('a paper ribbon snapping as someone bursts through it, no music', 0.8, tag='ribbon')
E['land'] = el_sfx('a sled landing hard on packed snow after a jump, heavy thump and crunch, no music', 1.0, tag='land')
E['flop'] = el_sfx('a kid belly-flopping onto a plastic sled on snow, thump and a short slide, no music', 1.0, tag='flop')

def el(key, t0, d, gain, pan=0.0, fi=0.03, fo=0.2, mix=None, off=0.0):
    x = E[key][secs(off):secs(off + d)]
    (mix or sfx).add(fade(x, fi, fo), t0, gain, pan)

# night wind everywhere but the training days; birds and a far town by day
NIGHTS = [(0.0, t10), (t15, D)]
DAYS = [(t10, t15)]
for a, b in NIGHTS: amb.add(wind_snow(b - a + 0.2, int(a) + 11), a, 0.01)
for a, b in DAYS:
    amb.add(wind_snow(b - a + 0.2, int(a) + 3), a, 0.006)
    amb.add(fade(birds(b - a + 0.2, int(a * 10) + 7), 0.3, 0.3), a, 0.004)
# the crowd on the hill (the opening, New Year's Eve, the race, midnight, a year later)
def crowd_bed(a, b, gain, off=0.0):
    t = a; k = 0
    while t < b - 0.1:
        d = min(b - t + 0.3, 11.0); el('crowd', t, d, gain, 0.0, 0.4, 0.5, mix=amb, off=(off + k * 3.1) % 1.0)
        if t + d >= b: break
        t += d - 0.5; k += 1
crowd_bed(0.0, t6, 0.008)
crowd_bed(t15, t30, 0.009)
crowd_bed(t30, t37, 0.004)
crowd_bed(t37, END + 0.5, 0.008)
amb.add(fade(crowd(t6 - 0.0, 3, 0.7, laughs=False), 0.3, 0.4), 0.0, 0.004)
# 2: the lantern sled races past; 4: the kids at the finish, one spins out
el('pass', t2 + 0.15, 1.9, 0.02, -0.2)
el('runner', t2, t3 - t2 + 0.1, 0.008, 0.0, 0.1, 0.3)
el('runner', t4, t5 - t4, 0.008, 0.0, 0.1, 0.3, off=3.0)
sfx.add(whoosh(0.4), t4 + 0.4, 0.008, 0.2)
el('poof', t4 + 1.15, 1.1, 0.012, 0.3)
# 5: the wish: distant fireworks
el('fw', t5, t6 - t5 + 0.3, 0.008, 0.0, 0.1, 0.4, mix=amb, off=0.5)
# 6-8 (old film): the lantern sled whooshes past; Ava spins out into the snowbank: POOF; snow falling off her
el('pass', POOF - 0.75, 1.0, 0.016, 0.2, mix=past)
el('poof', POOF - 0.05, 1.1, 0.024, 0.0, mix=past)
sfx.add(cloth(0.4, 3), t8 + 0.1, 0.008, 0.0)
# 9: "Not this year.": she wipes the snow off; a far bell
sfx.add(cloth(0.35, 5), t9 + 0.3, 0.01, 0.0)
# 10: dragging the sled up: crunchy steps and the sled scraping
for k in range(int((t11 - t10) / 0.36)): sfx.add(snow_step(k + 3), t10 + 0.1 + k * 0.36, 0.008, -0.1 + 0.2 * (k % 2))
sfx.add(fade(bp(noise(t11 - t10), 500, 3000) * 0.5, 0.2, 0.2), t10, 0.004, 0.2)
# 11: the wax, rubbing; the shine
el('wax', t11 + 0.15, min(2.0, t12 - t11 - 0.1), 0.016, 0.0)
sfx.add(pop(), SHINE, 0.008, 0.2)
# 12: she zooms past the camera: whooshes; the stopwatch clicks
for k in range(4):
    tt = t12 + k * (t13 - t12) / 4
    sfx.add(click(k + 2), tt + 0.05, 0.014, 0.3); sfx.add(whoosh(0.35), tt + 0.12, 0.008, -0.3 + 0.2 * k)
# 13: run, run, belly-flop (again and again)
per = 0.62; k = 0
while t13 + k * per < t14 - 0.1:
    t0 = t13 + k * per
    for j in range(3): sfx.add(snow_step(k * 5 + j), t0 + 0.04 + j * 0.1, 0.008, 0.0)
    if t0 + 0.34 < t14 - 0.05: el('flop', t0 + 0.33, min(0.5, t14 - t0 - 0.34), 0.016, 0.0, 0.005, 0.1)
    k += 1
# 14: the mittens, the fingers wiggling
sfx.add(cloth(0.35, 9), t14 + 0.2, 0.008, 0.0)
# 15-18: New Year's Eve; the clock; the lantern lighting
el('lantern', LIT - 0.12, 1.4, 0.02, -0.1)
sfx.add(cloth(0.3, 11), t18 + 0.1, 0.008, 0.0)
# 19: the push-off: running steps, two thumps onto the sleds, the crowd erupts
for k in range(6): sfx.add(snow_step(k + 70), t19 + 0.1 + k * 0.12, 0.012, -0.2 + 0.08 * k)
sfx.add(soft_kick(0.2, 90, 50), tPush, 0.02); sfx.add(soft_kick(0.2, 85, 48), tPush + 0.07, 0.016, 0.2)
el('roar', tPush, 4.0, 0.016, 0.0, 0.05, 0.8, mix=amb)
# the race: sled runners all the way down (two layers), whooshes past the pine and the bump
el('runner', tPush + 0.05, min(10.0, t25 - tPush), 0.016, -0.1, 0.1, 0.2)
el('runner', tPush + 0.1, min(9.5, t25 - tPush), 0.01, 0.2, 0.1, 0.2, off=0.4)
el('pass', tPine - 0.5, 1.6, 0.02, 0.3)
sfx.add(whoosh(0.5), tAhead - 0.1, 0.01, -0.3)
el('pass', t22 + 0.2, 1.4, 0.012, -0.2)
sfx.add(soft_kick(0.25, 80, 45), tBump, 0.024)
sfx.add(whoosh(0.6), tBump, 0.012, 0.0)
# the jump (slow motion): only the wind, muffled
sfx.add(fade(lp(noise(t26 - t25), 600), 0.2, 0.1), t25, 0.01, 0.0)
# landing; the runners again to the line
el('land', t26 - 0.02, 0.9, 0.028, 0.0, 0.003, 0.2)
el('runner', t26 + 0.1, tLine - t26, 0.016, -0.1, 0.05, 0.1, off=2.0)
el('runner', t26 + 0.1, tLine - t26, 0.01, 0.2, 0.05, 0.1, off=5.0)
# the mitten in the snow
el('drag', tSlow - 0.25, 1.4, 0.022, -0.3)
# midnight: the ribbon, the crowd, the fireworks
el('ribbon', tLine - 0.03, 0.75, 0.026, 0.0, 0.003, 0.2)
el('roar', tLine + 0.05, 5.6, 0.022, 0.0, 0.02, 1.0, mix=amb)
el('fw', tLine + 0.4, min(13.5, t30 - tLine + 2.0), 0.02, 0.0, 0.05, 1.0, mix=amb)
amb.add(fade(cheer(3.0, 7), 0.01, 0.6), tLine + 0.1, 0.01)
# the reveal and Grandma: fireworks further off; footsteps up to the rider
el('fw', t30 + 1.5, min(14.0, t37 - t30 - 1.5), 0.008, 0.0, 0.5, 1.0, mix=amb, off=0.0)
for k in range(4): sfx.add(snow_step(k + 90), t30 + 0.05 + k * 0.3, 0.01, 0.0)
sfx.add(cloth(0.5, 13), PULL - 0.45, 0.012, 0.0)
el('lantern', GIVE + 0.1, 1.2, 0.01, 0.0)
sfx.add(cloth(0.5, 15), HUG - 0.05, 0.012, 0.0)
amb.add(fade(laugh(0.9, 21, 140, 230), 0.02, 0.2), HUG - 0.3, 0.006)
# a year later: the lantern; the race to the line; the kid through the ribbon; the cheer; fireworks
el('runner', tK, tKend - tK + 2.0, 0.014, 0.0, 0.1, 0.4, off=1.0)
el('drag', tKend + 0.15, 1.4, 0.02, -0.3)
el('ribbon', tKend + 1.45, 0.75, 0.02, 0.1, 0.003, 0.2)
el('roar', tKend + 1.5, min(5.5, D - tKend - 1.5), 0.016, 0.0, 0.05, 1.0, mix=amb)
el('fw', END - 0.4, D - END + 0.4, 0.012, 0.0, 0.1, 0.5, mix=amb, off=6.0)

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
old = past.buf[:n]
old = sps.sosfilt(sps.butter(2, [250, 4200], 'band', fs=SR, output='sos'), old, axis=0)
old = reverb(old, wet=0.3, length=1.8, decay=2.8)[:n]
fx = reverb(sfx.buf[:n], wet=0.16, length=1.4, decay=3.2)[:n]
bed = mus * 2.5 + old * 2.5 + amb.buf[:n] * 2.0
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.6 + to_st(vo, 0) * 0.92
import protect as _pr
_vo = to_st(vo, 0) * 0.92
out = _vo + _pr.protect(out - _vo, _vo, SR)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
