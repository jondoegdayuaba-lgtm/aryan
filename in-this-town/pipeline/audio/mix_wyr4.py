"""Score + sound design for "Would You Rather...? #4".

Usage: venv/bin/python audio/mix_wyr1.py render/ep/wyr4/build
Writes <build>/mix.wav (48 kHz stereo).
One original theme, "Pick One!": a bouncy G-major game-show tune for glock, pizzicato and light drums under each question;
it drops out for the 3-2-1 (a ticking clock, a rising note on each number, a riser), then a brass GO! stab and a whoosh
into the answers. The answers get the goofy "Sparky" tune from Part 38 on pizzicato, and the sounds of each scene:
the wish sparkling up, a dragon's roar and a hamster-sized womp, HIC and FWOOSH; the dryer
tunnel, a THWUMP into a million socks and Sir Argyle's SPROING; fifteen years of ticks, "Diet", a record scratch and a
dropped fork; flowers popping, the bakery jungle and the lawnmower; the cake's creak and a bird on Mr. Ortiz; the
lava and two garden-gnome POOFs. At the end the theme comes back big with a cheer.
The instruments and sounds are the shared ones from the In This Town mixers (taken from mix_tooth.py).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/wyr4/build'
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

# the lava, from Part 18's mixer, and the gnome POOF from POV #2
_lv = open(os.path.join(HERE, 'mix_lava.py')).read()
for name in ('blorp', 'lava_bed', 'lava_rise'):
    i = _lv.index(f'def {name}('); j = _lv.index('\ndef ', i + 5)
    exec(compile(_lv[i:j], f'mix_lava.py({name})', 'exec'), globals())
_p2 = open(os.path.join(HERE, 'mix_pov2.py')).read()
i = _p2.index('def gnome_poof('); j = _p2.index('\n# ---- ', i)
exec(compile(_p2[i:j], 'mix_pov2.py(gnome_poof)', 'exec'), globals())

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

Q = [('q1a', 'q1b', 'q1c', 'q1d', 'q1f'), ('q2a', 'q2b', 'q2c', 'q2d', 'q2e'), ('q3a', 'q3b', 'q3c', 'q3d', 'q3e')]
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
    sparky(tA + 0.05, tB - 0.05, gain=0.05, lead='pizz', bass=True, comp=False, tempo=1.0)
    music.add(stab(['C5', 'E5', 'G5'], 0.2, 3000), tA + 0.02, 0.018)
    sfx.add(whoosh(0.5), tB - 0.25, 0.04, 0.2)
    music.add(stab(['D5', 'F#5', 'A5'], 0.2, 3000), tB + 0.02, 0.018)
    sparky(tB + 0.05, t1 - 0.05, gain=0.05, lead='pizz', bass=True, comp=False, tempo=1.0, start=12)

# ---- the sounds of each answer ----
# Q1 A: the wish sparkles up; the dragon I'm imagining roars; he's hamster-sized (womp); HIC! FWOOSH
music.add(shimmer(1.2, 1760), ls('q1d') + 0.1, 0.012)
sfx.add(roar(1.0, 1), w('q1e', 5), 0.03, 0.1)
music.add(womp(220, 0.5, 0.82), w('q1e', 13) + 0.05, 0.02)
sfx.add(hic(1, 1.0), w('q1e', 15) + 0.05, 0.04)
sfx.add(fwoosh(0.6, 0.6, 2), w('q1e', 15) + 0.25, 0.04, 0.15)
# Q1 B: head first into the dryer, WHOOSH down the tunnel; THWUMP into the socks; Sir Argyle pops out: SPROING, ta-da
sfx.add(whoosh(0.9), ls('q1f') + 0.1, 0.045)
music.add(riser(0.8, 300, 2400), ls('q1f') + 0.1, 0.008)
sfx.add(thump(), w('q1g', 1), 0.045)
sfx.add(flutter_paper(0.8, 4, 8), w('q1g', 1) + 0.05, 0.03)
sfx.add(boing(300, 0.4), w('q1g', 10) - 0.05, 0.035, 0.2)
tada(w('q1g', 17), 0.7)
# Q2 A: fifteen years of waiting (ticks); the cat looks at the dinner... and said... DIET. The fork drops.
for i in range(3):
    sfx.add(tick_clock(i), w('q2d', 8) + i * 0.4, 0.03, 0.2)
music.add(timp(65.4, 1.0), w('q2d', 15), 0.025)
music.add(scratch(), w('q2d', 17) + 0.32, 0.03)
sfx.add(clink(2600), w('q2d', 17) + 0.55, 0.03, -0.2)
# Q2 B: thank you, POP POP POP; the bakery jungle (birds); the bus driver's lawnmower
cascade(sfx, w('q2e', 3), 0.6, 6, 0.025, seed=2, fn=lambda s: pop())
sfx.add(birds(1.6, 3), w('q2e', 5), 0.02)
sfx.add(mower_fx(1.6), w('q2e', 15) - 0.1, 0.03, 0.15)
# Q3 A: "Ready or not!": the cake's top tier creaks up; a bird lands on Mr. Ortiz: tweet tweet
music.add(shimmer(0.8, 2093), ls('q3d') + 0.1, 0.01)
sfx.add(lid_creak(), w('q3d', 9), 0.03, 0.2)
sfx.add(tweet(1), w('q3d', 16), 0.025, 0.3)
sfx.add(tweet(2), w('q3d', 17) + 0.1, 0.022, 0.35)
# Q3 B: the lava rises; a jogger comes up short: POOF, a gnome; Mr. Peterson, off the porch: POOF (again)
music.add(lava_rise(1.0), ls('q3e') - 0.1, 0.03)
sfx.add(lava_bed(5.2, 3), ls('q3e'), 0.02)
sfx.add(gnome_poof(1), w('q3e', 10) - 0.05, 0.05)
sfx.add(gnome_poof(2), w('q3e', 15), 0.05, -0.15)
music.add(womp(196, 0.5, 0.85), w('q3e', 18) + 0.3, 0.018)

# ---- the end: the theme comes back big; the cheer ----
sfx.add(whoosh(0.6), tEnd - 0.3, 0.04)
pick(tEnd + 0.05, D - 0.4, gain=0.08, lead='glock', drums='light', start=0)
pick(tEnd + 0.05, D - 0.4, gain=0.035, lead='brass', bass=False, comp=False)
sfx.add(pop(), tEnd + 0.1, 0.03, -0.2)
sfx.add(pop(), tEnd + 0.3, 0.03, 0.2)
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
