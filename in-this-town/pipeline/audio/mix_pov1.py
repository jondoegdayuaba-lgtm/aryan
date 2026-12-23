"""Score + sound design for "POV #1: The Pause Remote" (new series).

Usage: venv/bin/python audio/mix_pov1.py render/ep/pov1/build
Writes <build>/mix.wav (48 kHz stereo).
An original sitcom theme, "Real Life" (C major, whistle and brass), opens and closes it. Chloe sings over a cheesy
karaoke beat. Every press of the remote is a real thing you hear: PAUSE is a VHS clunk, the beat dying on a tape
stop and then nothing but a thin frozen hum; I tiptoe round her to a sneaky pizzicato and the marker squeaks; PLAY
is a click and the tape spinning back up. Mom is a record scratch. MUTE cuts Chloe's yelling off mid-word with a
bloop. "Best. Day. Ever." gets the theme on a lazy whistle, popcorn and a cartoon on the TV. The pink remote is a
dun-DUN; her PAUSE freezes everything again, and the end card is a bright sting.
The instruments and sounds are the shared ones from the In This Town mixers (taken from mix_tooth.py).
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/pov1/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

_src = open(os.path.join(HERE, 'mix_tooth.py')).read()
_a = _src.index('# ---- voices for the little extras')
_b = _src.index("# ---- the picture's timeline")
exec(compile(_src[_a:_b], 'mix_tooth.py(shared)', 'exec'), globals())

# the picture's own timing (shots.js)
tPause = w('p04', 3) + 0.08
tPlay = w('p07', 3) + 0.08
tMute = w('p08', 4) + 0.08
tPink = ls('p11') + 0.12
tCome = tPink + 0.9
tEndCard = le('p11') + 1.55
tCap = w('p06', 4) + 0.1
tDraw, tDrawEnd = le('p06') + 0.15, ls('p07') - 0.2
tFind = w('p10', 4) - 0.1
tMom = ls('m01') - 0.15

# ---- "Real Life": C major, 126 bpm ----
RBEAT = 60 / 126
REAL = [('E5', .5), ('G5', .5), ('C6', 1), ('B5', .5), ('A5', .5), ('G5', 1),
        ('F5', .5), ('A5', .5), ('D6', 1), ('C6', .5), ('B5', .5), ('G5', 1),
        ('E5', .5), ('G5', .5), ('C6', .5), ('E6', .5), ('D6', .5), ('C6', .5), ('B5', .5), ('G5', .5),
        ('A5', .5), ('B5', .5), ('C6', 1), ('G5', .5), ('C6', 1.5)]
REAL_CH = ['C', 'G', 'F', 'G', 'C', 'G', 'F', 'C']

def real(t0, t1, **kw):
    kw.setdefault('lead', 'whistle')
    play2(REAL, REAL_CH, RBEAT, 2, t0, t1, **kw)

# Chloe's karaoke track: just a beat, a bass and chords (she does the singing)
KBEAT = 60 / 118
def karaoke(t0, t1, gain=0.06, start=0):
    play2([('C5', 4)], ['C', 'Am', 'F', 'G'], KBEAT, 4, t0, t1, gain=gain, lead='none', drums='full', start=start)

def freeze(d, base=1975.5):
    """the world on pause: a thin high tone that wavers, a little tape hiss, a low hum"""
    t = tvec(d)
    x = (np.sin(2 * np.pi * base * t) * 0.5 + np.sin(2 * np.pi * base * 1.335 * t) * 0.3) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.7 * t))
    x = x * 0.35 + hp(noise(d), 4000) * 0.06 + np.sin(2 * np.pi * 60 * t) * 0.12
    return fade(x, 0.25, 0.08)

def press(t, pan=0.25):
    """a remote's button: a soft plastic click"""
    sfx.add(click(3), t - 0.02, 0.05, pan)
    sfx.add(plastic(2), t - 0.01, 0.02, pan)

def pause_hit(t, t_end, pink=False):
    press(t)
    sfx.add(clunk(), t, 0.05)
    music.add(tape_stop(0.4), t - 0.02, 0.03)
    sfx.add(lp(noise(0.08), 2500) * np.exp(-tvec(0.08) * 40), t, 0.02)
    sfx.add(freeze(t_end - t, 2349.3 if pink else 1975.5), t + 0.05, 0.018)

# ================= 1-2: the remote =================
music.add(shimmer(1.6, 1760), 0.55, 0.012)                     # it glows under the cushion
sfx.add(cloth(0.5, 1), 0.2, 0.03, 0.2)                           # the cushion lifting
sfx.add(sparkle(), 0.75, 0.02, 0.15)
sfx.add(plastic(1), 1.7, 0.025, 0.2)                             # I pick it up
music.add(reverse_swell(0.9), ls('p02') - 0.6, 0.02)
music.add(stab(['C5', 'E5', 'G5', 'C6'], 0.3, 3000), w('p02', 5) - 0.02, 0.03)
sfx.add(glint(), w('p02', 5), 0.02, -0.1)
real(w('p02', 5) + 0.05, ls('p03') - 0.1, gain=0.06, lead='brass', drums='light')

# ================= 3-4: Chloe sings =================
karaoke(ls('p03') - 0.1, tPause, gain=0.06)
sfx.add(whine(0.7), 5.4, 0.012, -0.4)   # the dog's had enough
for i in range(3):                                                       # hour three
    music.add(bell(1046.5, 1.4), w('p03', 11) + i * 0.32, 0.018, 0.3)
music.add(crash(1.4), ls('c01') - 0.04, 0.012)
music.add(riser(w('c01', 3) - ls('c01'), 300, 2200), ls('c01'), 0.006)
sfx.add(boing(300, 0.35), w('c01', 3) + 0.25, 0.012, -0.2)               # she hops

# ================= 5-7: PAUSE =================
pause_hit(tPause, tPlay)
sneak(ls('p05') - 0.1, tCap - 0.25, gain=0.045, bass=True, comp=False)
for i, t in enumerate(np.arange(ls('p05') - 0.05, w('p05', 2) - 0.1, 0.36)):  # I get up and walk round her
    sfx.add(step_sound(i, soft=True), t, 0.03, -0.2 + 0.1 * (i % 2))
sfx.add(swish(0.22), w('p05', 2) - 0.05, 0.025, -0.3)                    # a hand waved in front of her face
sfx.add(swish(0.22), w('p05', 2) + 0.2, 0.02, -0.2)
music.add(slide_whistle(600, 1500, 0.4), w('p05', 3) + 0.05, 0.008)    # look down: her feet aren't touching anything
sfx.add(glint(), w('p06', 4) - 0.05, 0.02, 0.2)                          # a marker
sfx.add(pop(), tCap, 0.04, 0.25)                                         # the cap
sneak(tCap + 0.2, tDrawEnd + 0.1, gain=0.04, bass=True, comp=False, start=8)
sfx.add(marker(tDrawEnd - tDraw, 4), tDraw, 0.05, 0.15)                  # the mustache, stroke by stroke
music.add(stab(['G5', 'C6', 'E6'], 0.18, 3400), tDrawEnd + 0.02, 0.014)

# ================= 8-9: PLAY =================
press(tPlay)
x = tape_stop(0.35)[::-1]
music.add(x, tPlay + 0.01, 0.03)                                         # the tape spins back up
sfx.add(soft_kick(0.25, 90, 45), tPlay + 0.32, 0.05)                     # she lands
karaoke(tPlay + 0.05, tMom - 0.05, gain=0.065, start=4)
music.add(crash(1.2), ls('c02') + 0.02, 0.012)

# ================= 10: Mom =================
music.add(scratch(), tMom - 0.12, 0.04)
sfx.add(scratch(), tMom - 0.12, 0.012)
sfx.add(clink(2200), ls('m01') + 0.1, 0.012, -0.3)                       # her mug
music.add(slide_whistle(500, 950, 0.45), w('m01', 3) + 0.05, 0.008)     # Chloe touches her lip: ?

# ================= 11: MUTE =================
tStorm = ls('p08') - 0.12
yell = voice("Give me that remote right now, you little", 'af_bella', f0=320, formant=1.16, speed=1.25)
n = min(len(yell), secs(tMute - tStorm - 0.05))
yell = yell[:n].copy(); yell[-secs(0.01):] *= np.linspace(1, 0, secs(0.01))
sfx.add(yell, tStorm + 0.05, 0.045, -0.1)
for i, t in enumerate(np.arange(tStorm + 0.05, tMute + 0.6, 0.3)):
    sfx.add(big_step(i, 0.8), t, 0.035 if t < tMute else 0.02)
music.add(timp(55, 0.9), tStorm + 0.05, 0.02)
music.add(timp(58.3, 0.9), tStorm + 0.65, 0.02)
press(tMute)
sfx.add(bwoop(900, 220, 0.32), tMute + 0.02, 0.03)
sfx.add(minus_blip(), tMute + 0.05, 0.012)

# ================= 12: Best. Day. Ever. =================
real(tMute + 0.55, ls('p10') - 0.05, gain=0.055, lead='whistle', drums='light', tempo=0.92)
for k, (i, ch) in enumerate([(0, ['C5', 'E5', 'G5']), (1, ['F5', 'A5', 'C6']), (2, ['G5', 'C6', 'E6'])]):
    music.add(stab(ch, 0.2, 3000), w('p09', i) - 0.02, 0.016)
sfx.add(munch(0.7, 1), ls('p09') - 0.1, 0.018, 0.2)
sfx.add(munch(0.6, 2), w('p09', 2) + 0.45, 0.016, 0.2)
sfx.add(boing(380, 0.35), w('p09', 0) + 0.25, 0.008, -0.45)            # the cartoon on the TV
sfx.add(slide_whistle(1300, 500, 0.4), w('p09', 1) + 0.3, 0.006, -0.45)

# ================= 13-14: the other remote =================
music.add(womp(260, 0.5, 0.9), w('p10', 0) - 0.05, 0.02)
sfx.add(cloth(0.6, 3), w('p10', 1), 0.03, -0.2)                         # she feels under the cushion
music.add(stab(['C4', 'D#4', 'G4'], 0.3, 1800), tFind + 0.02, 0.035)    # dun-DUN
music.add(timp(65.4, 1.2), tFind + 0.02, 0.04)
music.add(shimmer(1.2, 2349.3), tFind, 0.012)
sfx.add(sparkle(), tFind + 0.05, 0.018, -0.2)
sneak(le('p10') + 0.05, tPink - 0.05, gain=0.04, bass=True, comp=False, octave=0.5, tempo=0.85, drums='tick')
for i, t in enumerate(np.arange(ls('c03') + 0.1, le('c03') - 0.3, 0.42)):
    sfx.add(step_sound(i + 5), t, 0.03, 0.05)

# ================= 15: she pauses ME =================
pause_hit(tPink, tEndCard, pink=True)
sfx.add(pop(), tCome - 0.1, 0.04, -0.05)                                 # her marker's cap
for i, t in enumerate(np.arange(tCome, tCome + 1.1, 0.33)):
    sfx.add(step_sound(i + 9, soft=True), t, 0.03, 0.0)
sfx.add(marker(0.45, 7), tEndCard - 0.42, 0.045)                         # ...on the camera
music.add(stab(['C5', 'E5', 'G5', 'C6'], 0.35, 3200), tEndCard, 0.04)
sfx.add(whoosh(0.5), tEndCard - 0.25, 0.035)
real(tEndCard + 0.05, D - 0.3, gain=0.07, lead='brass', drums='light', start=12)
real(tEndCard + 0.05, D - 0.3, gain=0.03, lead='glock', bass=False, comp=False, start=12)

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
bed = mus * 3.5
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
