"""Score + sound design for "Would You Rather...? #10" (Christmas Eve edition).

Usage: venv/bin/python audio/mix_wyr10.py render/ep/wyr10/build
Writes <build>/mix.wav (48 kHz stereo).
The series' own "Pick One!" game-show theme under each question, with sleigh bells for Christmas Eve; it drops out for
the 3-2-1 (a ticking clock, a note up on each number, a riser), then a brass GO! stab and a whoosh into the answers.
The answers get the snowy "Winter" tune from Part 38 with sleigh bells, and the sounds of each scene: snowy footsteps,
the bakery's shop bell and the baker's yelp, a hop up onto the bus stop and the whole town going "ooh"; a sparkle for
warm hands, a womp for odd mittens and an "aww"; "I love you!" (hearts) and the class laughing at the teddy bear;
a ZOOM, four big chomps and a shivery brain freeze; the clock ticking at midnight, a yawn, a sting and three crunches
in the snow; the alarm at five, boots, Dad snoring awake, running feet and a magic shimmer. At the end the theme comes
back big with sleigh bells and a cheer.
The instruments and sounds are the shared ones from the In This Town mixers (taken from mix_tooth.py).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/wyr10/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# the shared instruments and sounds (everything between the tooth mixer's imports and its own timeline)
_src = open(os.path.join(HERE, 'mix_tooth.py')).read()
_a = _src.index('# ---- voices for the little extras')
_b = _src.index("# ---- the picture's timeline")
exec(compile(_src[_a:_b], 'mix_tooth.py(shared)', 'exec'), globals())



# ---- "Pick One!": G major, 128 bpm, a chord every two beats ----
PBEAT = 60 / 128
PICK = [('D5', .5), ('G5', .5), ('B5', .5), ('G5', .5), ('A5', 1), ('F#5', 1),
        ('G5', .5), ('E5', .5), ('C5', .5), ('E5', .5), ('D5', 1), ('B4', 1),
        ('D5', .5), ('G5', .5), ('B5', .5), ('D6', .5), ('C6', .5), ('B5', .5), ('A5', .5), ('F#5', .5),
        ('G5', 1), ('D5', 1), ('G5', 2)]
PICK_CH = ['G', 'D', 'C', 'G', 'G', 'D', 'C', 'G']
CH.setdefault('G', ['G1', 'D2', 'B2', 'D3', 'G3'])

def pick(t0, t1, **kw):
    kw.setdefault('lead', 'glock')
    play2(PICK, PICK_CH, PBEAT, 2, t0, t1, **kw)

Q = [('q1a', 'q1b', 'q1c', 'q1d', 'q1e'), ('q2a', 'q2b', 'q2c', 'q2d', 'q2e'), ('q3a', 'q3b', 'q3c', 'q3d', 'q3e')]
tEnd = ls('end') - 0.12

for k, (qa, qb, qc, qd, qe) in enumerate(Q):
    t0 = 0.0 if k == 0 else ls(qa) - 0.12
    tc = ls(qc) - 0.05
    tA = ls(qd) - 0.08
    tB = ls(qe) - 0.08
    t1 = ls(Q[k + 1][0]) - 0.12 if k + 1 < len(Q) else tEnd
    # the question: the header pops, the tune, each label pops as it's read
    sfx.add(whoosh(0.5), max(0, t0 - 0.2), 0.03)
    sfx.add(pop(), t0 + 0.02, 0.025)
    pick(t0 + 0.05, tc, gain=0.07, lead='glock', drums='light', start=0 if k == 0 else 8 * k % 23)
    pick(t0 + 0.05, tc, gain=0.03, lead='pizz', bass=False, comp=False)
    music.add(sleigh(tc - t0, 2 / PBEAT, 3 + k), t0 + 0.05, 0.010, -0.3)
    music.add(bwip(300, 1200, 0.22), ls(qa) - 0.15, 0.02, -0.2)
    music.add(bwip(260, 1000, 0.22), ls(qb) - 0.15, 0.02, 0.2)
    # 3-2-1: the tune stops; a clock, a note up on each number, a riser; GO!
    music.add(tape_stop(0.3), tc - 0.28, 0.01)
    ws = [x['s'] for x in L[qc]['words']]
    e = le(qc)
    tt = tc
    while tt < e + 0.05:
        sfx.add(tick_clock(int(tt * 10)), tt, 0.03, 0.15 if int(tt * 4) % 2 else -0.15)
        tt += 0.25
    for i, s in enumerate(ws[:3]):
        music.add(marimba(midi(nm(['G5', 'B5', 'D6'][i])), 0.6), s - 0.05, 0.05)
        music.add(timp(65.4 * (1, 1.26, 1.5)[i], 0.7), s - 0.05, 0.03)
    music.add(riser(e - tc + 0.1, 250, 2600), tc, 0.012)
    music.add(stab(['G4', 'B4', 'D5', 'G5'], 0.35, 3200), e + 0.05, 0.045)
    music.add(crash(1.4), e + 0.05, 0.02)
    sfx.add(whoosh(0.6), tA - 0.3, 0.04, -0.2)
    # the answers: the goofy tune, a whoosh between A and B
    winter(tA + 0.05, tB - 0.05, bells=0.012, gain=0.05, lead='glock', bass=True, comp=False, tempo=1.0)
    music.add(stab(['C5', 'E5', 'G5'], 0.2, 3000), tA + 0.02, 0.018)
    sfx.add(whoosh(0.5), tB - 0.25, 0.04, 0.2)
    music.add(stab(['D5', 'F#5', 'A5'], 0.2, 3000), tB + 0.02, 0.018)
    winter(tB + 0.05, t1 - 0.05, bells=0.012, gain=0.05, lead='pizz', bass=True, comp=False, tempo=1.0, start=8)

# ---- the sounds of each answer ----
# Q1 A: snowy footsteps up to the bakery; the shop bell, the baker's yelp; a hop onto the bus stop; the whole town: "ooh"
for k in range(5): sfx.add(snow_step(k), ls('q1d') + 0.15 + k * 0.24, 0.02, (-0.2, 0.2)[k % 2])
sfx.add(ding(2093), w('q1d', 9) - 0.05, 0.012, 0.25)
sfx.add(bwoop(900, 420, 0.25), w('q1d', 9) + 0.35, 0.012, 0.2)
sfx.add(boing(220, 0.45), w('q1d', 10), 0.025, -0.1)
crowd(OOH, w('q1d', 17) + 0.1, gain=0.02, spread=0.08)
# Q1 B: warm hands (a sparkle); "they never match" (a womp); "love them anyway" (an aww and a little ta-da)
sfx.add(sparkle(), w('q1e', 7), 0.02, 0.15)
music.add(womp(220, 0.45, 0.85), w('q1e', 12) - 0.05, 0.012)
crowd(AWW, w('q1e', 15), gain=0.018, spread=0.08)
tada(le('q1e') - 0.05, 0.4)
# Q2 A: "I love you!" (a heart pop and a ding); the whole class laughs at the teddy bear
sfx.add(big_pop(), w('q2d', 6) - 0.05, 0.02)
music.add(ding(1760), w('q2d', 7), 0.012, 0.2)
music.add(slide_whistle(500, 1300, 0.35), w('q2d', 11), 0.008)
crowd(LAUGH, w('q2d', 20) + 0.15, gain=0.024, spread=0.07)
# Q2 B: ZOOM past the other kids; four ice creams (chomps); brain freeze (a shivering wobble and an icy jingle)
sfx.add(zoom(1.0), w('q2e', 6) - 0.2, 0.03, 0.1)
for k in range(4): sfx.add(chomp(k), w('q2e', 11) + k * 0.24, 0.022, (-0.2, 0.2)[k % 2])
sfx.add(shiver(1.3, 2), w('q2e', 17), 0.022)
ice_jingle(w('q2e', 17), w('q2e', 17) + 1.2, g=0.05)
sfx.add(wobble(0.6, 180), w('q2e', 18), 0.012)
# Q3 A: the clock ticking at midnight; "just snow" (a yawn); "then you hear it" (a sting); crunch, crunch, crunch
for k in range(int((w('q3d', 12) - ls('q3d')) / 0.5)): sfx.add(tick_clock(k), ls('q3d') + 0.1 + k * 0.5, 0.016, (-0.2, 0.2)[k % 2])
yawn_slide(w('q3d', 10) + 0.05, 0.6)
music.add(stab(['C4', 'D#4', 'F#4', 'A4'], 0.35, 2400), w('q3d', 13) - 0.05, 0.03)
for k in range(3): sfx.add(ov(snow_step(10 + k), crunch(20 + k) * 0.6), w('q3d', 16 + k) - 0.03, 0.05, (-0.15, 0.0, 0.15)[k])
# Q3 B: the alarm at five; boots on (two thumps); Dad snores and wakes; running feet in the snow; the glow (a shimmer)
def alarm_bell(d=0.9):
    """a wind-up alarm clock: a fast little bell trill"""
    out = np.zeros(secs(d)); b = bell(2637, 0.12, partials=((1, 1.0, 20), (2.4, 0.4, 30)))
    for k in range(int(d / 0.06)): i = secs(k * 0.06); out[i:i + len(b)] += b[:len(out) - i] * (0.7 + 0.3 * (k % 2))
    return fade(out, 0.005, 0.1)
sfx.add(alarm_bell(0.9), ls('q3e') - 0.35, 0.012, 0.25)
sfx.add(thump(), w('q3e', 8) - 0.1, 0.02); sfx.add(thump(), w('q3e', 8) + 0.15, 0.02)
snores(w('q3e', 9) - 0.3, w('q3e', 11) + 0.1, g=0.012, pan=0.2, seed=4)
music.add(bwip(300, 1100, 0.22), w('q3e', 11) + 0.1, 0.012, 0.2)
for k in range(6): sfx.add(snow_step(30 + k), w('q3e', 13) - 0.05 + k * 0.16, 0.02, (-0.15, 0.15)[k % 2])
sfx.add(shine(), w('q3e', 16) - 0.1, 0.03)
harp_gliss(w('q3e', 14), ['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7'], 0.06, 0.015)

# ---- the end: the theme comes back big with sleigh bells; "Merry Christmas!"; the cheer ----
sfx.add(whoosh(0.6), tEnd - 0.3, 0.04)
pick(tEnd + 0.05, D - 0.4, gain=0.08, lead='glock', drums='light', start=0)
pick(tEnd + 0.05, D - 0.4, gain=0.035, lead='brass', bass=False, comp=False)
music.add(sleigh(D - 0.4 - tEnd, 2 / PBEAT, 9), tEnd + 0.05, 0.016, 0.3)
sfx.add(pop(), tEnd + 0.1, 0.03, -0.2)
sfx.add(pop(), tEnd + 0.3, 0.03, 0.2)
sfx.add(shine(), w('end', 9) - 0.05, 0.02)
sfx.add(big_cheer(2.4, 1), le('end') - 0.2, 0.03)
music.add(stab(['G4', 'B4', 'D5', 'G5'], 0.4, 3200), D - 0.75, 0.04)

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
duck = 1 - 0.55 * hold
duck = np.repeat(duck, 48)[:n]
mus = reverb(music.buf[:n], wet=0.16, length=1.2, decay=3.2)[:n]
fx = reverb(sfx.buf[:n], wet=0.12, length=1.0, decay=3.4)[:n]
bed = mus * 2.5
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 1.6 + to_st(vo, 0) * 0.92
import protect as _pr   # keep every word on top of the bed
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
