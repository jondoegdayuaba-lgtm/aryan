"""Score + sound design for "Pick Your Racer #1: Sky Obby".

Usage: venv/bin/python audio/mix_race1.py render/ep/race1/build
Writes <build>/mix.wav (48 kHz stereo).
Original music: a bouncy game-show groove for the lineup (claps, bass, bells), a ticking drone for the countdown with
three beeps and a GO horn, a driving sports theme in C major for the race (kick, snare, hats, a pumping bass, brass
stabs, a whistly lead), little "wah-wah" stings at each elimination, a held breath for the slow-motion jump, a drumroll
for the photo, and a victory fanfare for the crown.
Sounds: a crowd, running feet, the BONK, a falling whistle, crumbling tiles, the giant hammer, a launch into the sky
and a twinkle, trampoline boings, the slime splat, a camera shutter, confetti. The real-sounding layers are
ElevenLabs sound effects (cached in audio/.el_sfx); shared instruments come from mix_legend8.py and mix_legend10.py.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa
from elsfx import el_sfx

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/race1/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)
N = None
_src = open(os.path.join(HERE, 'mix_legend8.py')).read()
exec(_src[_src.index('# ---- instruments ----'):_src.index('# ---- the cuts')])
exec(_src[_src.index('# ---- winter sounds ----'):_src.index('# ---- the themes')])
_src10 = open(os.path.join(HERE, 'mix_legend10.py')).read()
exec(_src10[_src10.index('# ---- new instruments ----'):_src10.index('# ---- the legend theme')])

# ---- the timings (the same formulas as the shot list) ----
TG = w('c1', 3); TB = w('c4', 0); TP = w('c5', 6); TPJ = w('c5', 5); TH = w('c6', 2); TSP = w('c6', 6)
TT = w('c7', 2) - 0.05; TSL = w('c7', 9); TS8 = w('c8', 0); TJ = w('c9', 7) + 0.05; TF = w('c10', 3) + 0.4; TW = w('c11', 4)
TPOD = TW + 0.75; END = le('c12') + 0.3
SLOW = 0.42
OUTS = {'blaze': w('c4', 1), 'pickle': w('c5', 8), 'grape': w('c6', 6), 'tango': TSL + 0.05}
PADS = [(25.85, 0), (26.5, 1), (27.15, 2), (TT, 0), (TS8 + 0.45, 0), (TS8 + 1.15, 1), (TS8 + 1.75, 2)]   # pad landings
tiles_ahead = w('c5', 1) + 0.15

# ---- new instruments ----
def clap(seed=0):
    r = np.random.default_rng(seed); t = tvec(0.16); x = np.zeros(len(t))
    for k, dt in enumerate([0, 0.011, 0.022]):
        i = secs(dt); x[i:] += bp(r.normal(0, 1, len(t) - i), 900, 3200) * np.exp(-t[:len(t) - i] * (60 if k < 2 else 26))
    return x / np.abs(x).max()

def hat(open_=False, seed=0):
    r = np.random.default_rng(seed); d = 0.25 if open_ else 0.05; t = tvec(d)
    return hp(r.normal(0, 1, len(t)), 7000) * np.exp(-t * (14 if open_ else 90))

def kick():
    return soft_kick(0.3, 130, 42) * 1.2

def bass(f, d):
    x = saw(f, d) * 0.6 + np.sin(2 * np.pi * f * tvec(d)) * 0.8
    return lp(x, 900) * env_adsr(secs(d), 0.005, 0.08, 0.7, 0.05)

def lead(f, d, bright=3200):
    """a whistly square-ish synth lead"""
    t = tvec(d); ph = 2 * np.pi * np.cumsum(f * (1 + 0.005 * np.sin(2 * np.pi * 6 * t) * np.clip((t - 0.1) / 0.2, 0, 1))) / SR
    x = np.sin(ph) + 0.33 * np.sin(3 * ph) + 0.2 * np.sin(5 * ph) + 0.12 * np.sin(2 * ph)
    return lp(x, bright) * env_adsr(len(t), 0.01, 0.08, 0.75, 0.08)

def beep(f, d):
    t = tvec(d); x = np.sign(np.sin(2 * np.pi * f * t)) * 0.6 + np.sin(2 * np.pi * f * t) * 0.4
    return lp(x, 5000) * env_adsr(len(t), 0.004, 0.02, 0.9, 0.04)

def wahwah(t0, gain):
    """a little descending 'aww' sting for an elimination: two muted brass notes"""
    for k, (n_, d) in enumerate([('A#3', 0.22), ('A3', 0.5)]):
        x = brass(midi(nm(n_)), d, 1300) * (1 + 0.35 * np.sin(2 * np.pi * 7 * tvec(d)))
        music.add(x, t0 + k * 0.24, gain)

CH = {'C': ['C4', 'E4', 'G4'], 'G': ['B3', 'D4', 'G4'], 'Am': ['C4', 'E4', 'A4'], 'F': ['C4', 'F4', 'A4'], 'Dm': ['D4', 'F4', 'A4'], 'E': ['B3', 'E4', 'G#4']}
ROOT = {'C': 'C2', 'G': 'G1', 'Am': 'A1', 'F': 'F1', 'Dm': 'D2', 'E': 'E2'}

def groove(t0, t1, bpm, gain, prog, tune=None, drums=True, claps=False, bells=False, stabs=True, hats=True):
    """a 4/4 pop groove: kick, snare/claps, hats, a pumping 8th bass on the chord root, offbeat brass stabs, a lead tune
    tune: a list of (beat, note, beats) over a loop of len(prog) bars"""
    beat = 60 / bpm; k = 0; t = t0
    nb = 4 * len(prog)
    while t < t1 - 0.02:
        b = k // 2; bar = (b // 4) % len(prog); ch = prog[bar]; half = k % 2
        if drums:
            if half == 0 and b % 2 == 0: music.add(kick(), t, gain * 1.1)
            if half == 0 and b % 2 == 1: music.add(snare(0.16) if not claps else clap(k), t, gain * (0.55 if not claps else 0.5), 0.05)
            if half == 1 and b % 4 == 3: music.add(kick(), t, gain * 0.6)
        if hats: music.add(hat(half == 1 and b % 4 == 3, k), t, gain * 0.16, 0.3 if half else -0.3)
        music.add(bass(midi(nm(ROOT[ch])) * (2 if half else 1), beat * 0.45), t, gain * 0.55, -0.05)
        if stabs and half == 1 and b % 2 == 0: music.add(stab(CH[ch], beat * 0.3, 2600), t, gain * 0.16, 0.15)
        if bells and half == 0 and b % 4 == 0: music.add(glock(midi(nm(CH[ch][2])) * 2, 0.6), t, gain * 0.12, 0.3)
        t += beat / 2; k += 1
    if tune:
        loop = nb * beat; s = t0
        while s < t1 - 0.05:
            for (bt, n_, bl) in tune:
                tt = s + bt * beat
                if tt < t1 - 0.05: music.add(lead(midi(nm(n_)), min(bl * beat * 0.92, t1 - tt)), tt, gain * 0.32, 0.12)
            s += loop

# the race tune (two bars of C-G-Am-F over four bars)
RACE_TUNE = [(0, 'E5', 0.5), (0.5, 'G5', 0.5), (1, 'C6', 1), (2, 'B5', 0.5), (2.5, 'G5', 0.5), (3, 'D5', 1),
             (4, 'D5', 0.5), (4.5, 'G5', 0.5), (5, 'B5', 1), (6, 'A5', 0.5), (6.5, 'G5', 0.5), (7, 'D5', 1),
             (8, 'C5', 0.5), (8.5, 'E5', 0.5), (9, 'A5', 1), (10, 'G5', 0.5), (10.5, 'E5', 0.5), (11, 'C5', 1),
             (12, 'C5', 0.5), (12.5, 'F5', 0.5), (13, 'A5', 0.75), (13.75, 'G5', 0.25), (14, 'F5', 0.5), (14.5, 'E5', 0.5), (15, 'D5', 1)]
LINEUP_TUNE = [(0, 'G5', 0.5), (1, 'E5', 0.5), (1.5, 'G5', 0.5), (2.5, 'A5', 0.5), (3, 'G5', 1),
               (4, 'F5', 0.5), (5, 'D5', 0.5), (5.5, 'F5', 0.5), (6.5, 'G5', 0.5), (7, 'E5', 1)]

# ================= the score =================
# the lineup: a bouncy game-show groove with claps and bells (C - G - Am - F), a riser into the countdown
c1 = ls('c1')
groove(0.0, c1 - 0.2, 124, 0.05, ['C', 'G', 'Am', 'F'], LINEUP_TUNE, claps=True, bells=True, stabs=False)
music.add(fade(riser(1.4, 200, 2400), 0.05, 0.05), c1 - 1.45, 0.012)
music.add(cymbal(1.2), w('h2', 9) - 0.05, 0.01)
for k, n_ in enumerate(['C6', 'E6', 'G6', 'C7']): music.add(glock(midi(nm(n_)), 0.9), w('h2', 9) + k * 0.06, 0.016, 0.25)
music.add(shimmer(1.4, 2794), w('h2', 9), 0.012)
# the countdown: a ticking drone, three beeps and the GO horn
music.add(fade(drone(65.4, TG - c1 + 0.2), 0.2, 0.1), c1 - 0.1, 0.02)
for k in range(int((TG - c1) / 0.25)): music.add(tick(), c1 + k * 0.25, 0.008, 0.2)
for k in range(3): sfx.add(beep(660, 0.22), w('c1', k), 0.03)
sfx.add(beep(1320, 0.75), TG - 0.02, 0.034)
music.add(cymbal(1.6, 2), TG, 0.016)
# the race: the driving sports theme (150 bpm) from GO to the jump
groove(TG, TJ - 0.25, 150, 0.05, ['C', 'G', 'Am', 'F'], RACE_TUNE)
# elimination stings (wah-wah) and a brass hit on each OUT
for n_, t_ in OUTS.items():
    wahwah(t_ + 0.05, 0.035)
# the slow motion: the music drains away; a reverse swell, a heartbeat, a high held note
music.add(fade(reverse_swell(1.0), 0.02, 0.05), TJ - 0.9, 0.03)
music.add(fade(strings(['C4', 'G4', 'C5', 'E5'], TF - TJ + 0.6, 1300, 0.4, 0.5), 0.1, 0.4), TJ, 0.018)
heartbeat(TJ + 0.15, 3, 0.04, 0.6, mix=music)
music.add(shimmer(TF - TJ, 2093), TJ, 0.008)
# the photo: drumroll until "SUNNY!"
music.add(drumroll(TW - TF - 0.15), TF + 0.15, 0.09)
music.add(fade(timp(65.4, 1.0), 0.002, 0.2), TF + 0.1, 0.03)
# "SUNNY!": cymbal + the fanfare; the victory groove to the end
music.add(cymbal(2.4, 5), TW, 0.03)
for k, (n_, d) in enumerate([('G4', 0.18), ('C5', 0.18), ('E5', 0.18), ('G5', 0.7)]):
    music.add(stab([n_], d, 2800), TW + k * 0.16, 0.05)
music.add(stab(['C4', 'E4', 'G4', 'C5'], 1.4, 2600), TW + 0.64, 0.05)
WIN_TUNE = [(0, 'C6', 0.5), (0.5, 'G5', 0.5), (1, 'E5', 0.5), (1.5, 'G5', 0.5), (2, 'C6', 1), (3, 'D6', 1),
            (4, 'E6', 0.5), (4.5, 'D6', 0.5), (5, 'C6', 0.5), (5.5, 'B5', 0.5), (6, 'C6', 2)]
groove(TW + 1.3, END + 1.0, 128, 0.045, ['C', 'F', 'G', 'C'], WIN_TUNE, claps=True, bells=True)
music.add(fade(stab(['C4', 'E4', 'G4', 'C5'], 2.0, 2400), 0.01, 1.2), END + 0.6, 0.04)

# ================= sounds =================
E = {}
E['crowd'] = el_sfx('a big excited stadium crowd cheering and clapping at a fun kids obstacle race, outdoors, no music', 10, tag='crowd')
E['feet'] = el_sfx('several kids sprinting fast on a hollow plastic platform, quick light footsteps, no voices, no music', 4, tag='feet')
E['bonk'] = el_sfx('a cartoon BONK, a padded spinning bar smacking someone, hollow comedic hit with a boing, no music', 1.0, tag='bonk')
E['fall'] = el_sfx('a cartoon falling whistle, long descending slide whistle as someone falls far away, no music', 2.2, tag='fall')
E['tiles'] = el_sfx('plastic floor tiles cracking, rumbling and dropping away one after another, crumble, no music', 2.5, tag='tiles')
E['hammer'] = el_sfx('a giant swinging hammer, a heavy whoosh then a huge comedic THWACK, no music', 1.6, tag='hammer')
E['launch'] = el_sfx('a cartoon character launched into the sky, fast rising rocket whoosh fading away upward, no music', 1.8, tag='launch')
E['ding'] = el_sfx('a single bright twinkle star ding, magical sparkle chime, no music', 1.2, tag='ding')
E['boing'] = el_sfx('a big springy trampoline boing, cartoon bounce, no music', 0.8, tag='boing')
E['splat'] = el_sfx('a huge gooey slime splat, a body landing in a tub of thick slime, squelch and splash, no music', 1.4, tag='splat')
E['shutter'] = el_sfx('a loud camera shutter click with a photo flash charge whine, no music', 1.0, tag='shutter')
E['confetti'] = el_sfx('a confetti cannon party popper blast with paper confetti fluttering down, no music', 1.6, tag='confetti')
E['whoosh'] = el_sfx('a fast whoosh of someone running past very quickly, no music', 0.8, tag='whoosh')

def el(key, t0, d, gain, pan=0.0, fi=0.01, fo=0.15, mix=None, off=0.0):
    x = E[key][secs(off):secs(off + d)]
    (mix or sfx).add(fade(x, fi, fo), t0, gain, pan)

def crowd_bed(a, b, gain, off=0.0):
    t = a; k = 0
    while t < b - 0.1:
        d = min(b - t + 0.3, 9.5); el('crowd', t, d, gain, 0.0, 0.4, 0.5, mix=amb, off=(off + k * 2.3) % 0.5)
        if t + d >= b: break
        t += d - 0.5; k += 1

# a crowd all the way (lower under the countdown and the slow motion; a roar at GO and at the win)
crowd_bed(0.0, c1, 0.008)
crowd_bed(c1, TG, 0.004)
crowd_bed(TG, TJ, 0.007, 0.2)
crowd_bed(TJ, TW, 0.002, 0.1)
crowd_bed(TW, END + 1.0, 0.012, 0.3)
amb.add(fade(cheer(2.5, 4), 0.01, 0.6), TG + 0.05, 0.008)
amb.add(fade(cheer(3.0, 9), 0.01, 0.8), TW + 0.05, 0.012)
# the gate: the barrier swings up at GO; feet
sfx.add(whoosh(0.4), TG + 0.02, 0.01, -0.2)
el('feet', TG + 0.1, 3.8, 0.02, 0.0, 0.05, 0.6)
# Sunny tying her shoe (cloth), then she stands and zooms off
sfx.add(cloth(0.5, 3), w('c2', 5), 0.012, 0.1); sfx.add(cloth(0.4, 7), w('c2', 6) + 0.15, 0.01, 0.1)
el('whoosh', 11.7, 0.8, 0.02, 0.2)
# Blaze runs backwards: feet; the bar sweeping (whooshes)
el('feet', ls('c3'), 3.0, 0.014, -0.1, 0.1, 0.5, off=0.5)
for k in range(4): sfx.add(whoosh(0.35), w('c3', 7) + k * 0.6, 0.008, 0.3 - 0.2 * k)
# BONK! the star, the falling whistle
el('bonk', TB - 0.03, 1.0, 0.05, 0.0, 0.003, 0.2)
el('fall', TB + 0.35, 2.2, 0.02, -0.2, 0.05, 0.6)
amb.add(fade(ooh(1.6, 3), 0.05, 0.4), TB + 0.15, 0.01)
# the tiles: the first lane crumbles; Pickle's tile shakes and drops; his falling whistle
el('tiles', tiles_ahead - 0.1, 2.5, 0.03, -0.25, 0.02, 0.5)
for k in range(6): sfx.add(boing(300, 420, 0.18) * 0.5, ls('c5') + 0.35 + k * 0.6, 0.004, 0.1)
sfx.add(fade(bp(noise(1.1), 120, 900) * (1 + np.sin(2 * np.pi * 30 * tvec(1.1))), 0.05, 0.05), TP - 1.05, 0.01, 0.0)
el('tiles', TP - 0.05, 1.6, 0.03, 0.0, 0.01, 0.4, off=0.3)
el('fall', TP + 0.2, 2.0, 0.02, 0.1, 0.05, 0.6, off=0.1)
amb.add(fade(ooh(1.4, 6), 0.05, 0.4), TP + 0.2, 0.01)
# the hammer: whooshes as it swings; THWACK; Grape launched; the twinkle
for k in range(3): sfx.add(whoosh(0.6), TH - 1.5 * (3 - k) + 0.1, 0.01, 0.3 - 0.3 * k)
el('hammer', TH - 0.45, 1.6, 0.045, 0.0, 0.01, 0.3)
el('launch', TH + 0.08, 1.8, 0.03, 0.2, 0.02, 0.5)
el('ding', TSP - 0.08, 1.2, 0.03, 0.3, 0.003, 0.4)
amb.add(fade(laugh(1.0, 5, 150, 260), 0.05, 0.3), TSP + 0.2, 0.006)
# the bounce pads: a boing for every landing; Tango's big one; the long fall; SPLAT
for t_, k in PADS: el('boing', t_ - 0.02, 0.8, 0.028 if t_ != TT else 0.04, -0.3 + 0.3 * k, 0.003, 0.3)
sfx.add(fade(glide(300, 1400, TSL - TT - 1.2), 0.05, 0.2), TT + 0.1, 0.008, 0.1)
el('fall', TSL - 1.25, 1.3, 0.016, 0.0, 0.05, 0.2, off=0.6)
el('splat', TSL - 0.04, 1.4, 0.05, 0.0, 0.003, 0.3)
amb.add(fade(laugh(1.2, 9, 150, 260), 0.05, 0.3), TSL + 0.3, 0.008)
# Sunny flying up the course: whooshes; fast feet; Splash beside her
el('whoosh', TS8 + 2.25, 0.8, 0.022, -0.2)
el('feet', TS8 + 2.3, TJ - TS8 - 2.3, 0.02, 0.0, 0.05, 0.2, off=0.2)
el('whoosh', w('c8', 7) - 0.1, 0.8, 0.02, 0.2)
# the jump: a big whoosh into slow motion (muffled wind)
el('whoosh', TJ - 0.12, 0.8, 0.03, 0.0)
sfx.add(fade(lp(noise(TF - TJ), 500), 0.2, 0.05), TJ + 0.2, 0.012, 0.0)
# the photo: the shutter and flash
el('shutter', TF - 0.04, 1.0, 0.05, 0.0, 0.003, 0.3)
# the podium: the crown, confetti, Grape falling back down (a whistle and a thud)
el('confetti', TPOD + 0.85, 1.6, 0.04, 0.0, 0.003, 0.5)
for k, n_ in enumerate(['G6', 'C7', 'E7']): sfx.add(glock(midi(nm(n_)), 0.7), TPOD + 1.05 + k * 0.06, 0.012, 0.2)
tg = w('c12', 9) - 0.2
el('fall', tg - 0.3, 1.1, 0.014, -0.1, 0.05, 0.1, off=0.8)
sfx.add(fade(soft_kick(0.4, 90, 40), 0.002, 0.2), tg + 0.8, 0.04, 0.0)
el('ding', tg + 0.9, 1.0, 0.014, 0.2)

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
duck = 1 - 0.45 * hold
duck = np.repeat(duck, 48)[:n]
mus = reverb(music.buf[:n], wet=0.16, length=1.3, decay=3.4)[:n]
fx = reverb(sfx.buf[:n], wet=0.12, length=1.2, decay=3.4)[:n]
bed = mus * 3.0 + amb.buf[:n] * 2.0
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.6 + to_st(vo, 0) * 0.92
import protect as _pr
_vo = to_st(vo, 0) * 0.92
out = _vo + _pr.protect(out - _vo, _vo, SR)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
