"""Score + sound design for "In This Town: The Grey Door". Writes build/mix.wav (48 kHz stereo)."""
import json, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
sys.path.insert(0, sys.path[0])
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']
knocks = [e for e in TL['events'] if e['type'] == 'knock']
SLAM = w('l19', 8) + 0.1
FINAL_KNOCK = D - 1.6
DOOR_OPEN = (le('k02') + 0.2, w('l14', 4) + 0.6)
NIGHT0 = ls('l08')            # night begins
REVEAL = w('l15', 4)          # "me"
KITCHEN0 = ls('l20') - 0.3
VOID0 = ls('l22') - 0.2
STREET2 = ls('l23') - 0.2

music = Mix(D)
sfx = Mix(D)
amb = Mix(D)

# ---------- 1. playful-mysterious intro (A minor pizzicato, 100 bpm) ----------
beat = 0.6
prog = [('A2', ['A3', 'C4', 'E4', 'C4']), ('F2', ['F3', 'A3', 'C4', 'A3']), ('D2', ['D3', 'F3', 'A3', 'F3']), ('E2', ['E3', 'G#3', 'B3', 'G#3'])]
mel = ['E5', None, 'C5', 'D5', 'E5', None, 'A4', None, 'F5', None, 'E5', 'D5', 'C5', None, 'A4', None,
       'D5', None, 'F5', 'E5', 'D5', None, 'A4', None, 'B4', None, 'G#4', 'B4', 'E5', None, None, None]
t = 0.0
bar = 0
while t < NIGHT0 - 0.3:
    bass, arp = prog[bar % 4]
    music.add(pluck(midi(nm(bass)), 1.0, 0.25), t, 0.55, -0.1)
    music.add(pluck(midi(nm(bass)), 0.8, 0.25), t + 2 * beat, 0.4, -0.1)
    for k in range(8):
        tt = t + k * beat / 2
        if tt >= NIGHT0 - 0.3: break
        music.add(pluck(midi(nm(arp[k % 4]) + (12 if k >= 4 and bar % 2 else 0)), 0.45, 0.55), tt, 0.22, 0.25 if k % 2 else -0.25)
    for k in range(8):
        note = mel[(bar % 4) * 8 + k]
        tt = t + k * beat / 2
        if note and tt < NIGHT0 - 0.6:
            music.add(ov(bell(midi(nm(note)), 1.2) * 0.5, pluck(midi(nm(note)), 0.5, 0.8) * 0.5), tt, 0.16, 0.1)
    # light "tick-tock" percussion
    for k in range(4):
        tt = t + k * beat
        if tt < NIGHT0 - 0.3:
            music.add(tick() * 0.6, tt, 0.05 if k % 2 else 0.08, 0.3 if k % 2 else -0.3)
    t += 4 * beat
    bar += 1
# soft pad under it
music.add(pad([midi(nm('A3')), midi(nm('E4'))], NIGHT0 + 0.5, 1200, 1.5, 1.0), 0, 0.10)
# a little "hm?" on "no handle" and the rule
music.add(pluck(midi(nm('G#4')), 0.5, 0.8), w('l03', 9) + 0.1, 0.2, 0.2)
music.add(soft_kick() * 0.7, w('l06', 0), 0.35)          # "Never" accent
music.add(sting(57)[:secs(1.2)] * 0.25, w('l06', 5), 0.25)   # "grey door" small stab

# ---------- 2. night: tension bed ----------
music.add(drone(55, DOOR_OPEN[0] - NIGHT0 + 1.0, 1.5, 1.2), NIGHT0 - 0.1, 0.5)
music.add(pad([midi(nm('A2')), midi(nm('C3')), midi(nm('D#3'))], 9.0, 700, 3.0, 2.0), NIGHT0, 0.26)
music.add(pad([midi(nm('A2')), midi(nm('C3')), midi(nm('F3'))], 8.0, 600, 2.0, 2.5), ls('l11') - 0.4, 0.28)
# eerie high whistle
hi = sine(midi(nm('E6')), 6.0, 2.5, 2.5) * (1 + 0.004 * np.sin(2 * np.pi * 5 * tvec(6.0)))
music.add(hi, ls('l10') - 0.5, 0.06, 0.4)
# heartbeat while she creeps / decides
hb = ls('l11') + 0.3
while hb < DOOR_OPEN[0] - 0.6:
    music.add(soft_kick(0.3, 90, 40), hb, 0.4)
    music.add(soft_kick(0.3, 80, 38), hb + 0.22, 0.25)
    hb += 0.95 if hb < ls('l12') else 0.75
# clock
for k in range(5):
    sfx.add(tick(), w('l08', 4) + k * 0.5, 0.22, 0.2)
amb.add(crickets(DOOR_OPEN[0] - NIGHT0 + 1.0), NIGHT0, 0.035)

# knocks from inside the grey door: heavy, with a hit in the music
for i, e in enumerate(knocks):
    k = knock(not e['soft'], seed=i)
    if e['soft']:
        sfx.add(k, e['t'], 0.55, 0.15)
    else:
        sfx.add(k, e['t'], 1.0, 0.1)
        music.add(soft_kick(0.5, 70, 30), e['t'], 0.5)
music.add(reverse_swell(1.0), knocks[0]['t'] - 1.0, 0.12)

# ---------- 3. the door opens ----------
sfx.add(creak(DOOR_OPEN[1] - DOOR_OPEN[0] + 0.4), DOOR_OPEN[0], 0.45, 0.1)
music.add(riser(DOOR_OPEN[1] - DOOR_OPEN[0] + 0.3, 120, 900), DOOR_OPEN[0], 0.06)
music.add(wind(REVEAL - DOOR_OPEN[0] + 0.5, 900), DOOR_OPEN[0], 0.08)
music.add(reverse_swell(1.1), REVEAL - 1.1, 0.25)
music.add(sting(57), REVEAL, 0.85)
# uneasy sustain under the "same hair / hoodie / face" beats
music.add(drone(55, SLAM - REVEAL + 0.4, 1.0, 0.05, beat=0.4), REVEAL + 0.3, 0.45)
music.add(pad([midi(nm('A3')), midi(nm('A#3')), midi(nm('E4'))], SLAM - REVEAL, 900, 1.5, 0.05), REVEAL + 0.4, 0.2)
for k, ww in enumerate([w('l16', 1), w('l16', 3), w('l16', 5)]):
    music.add(bell(midi(nm(['E5', 'D#5', 'D5'][k])), 1.4), ww, 0.12, [-0.3, 0.3, 0][k])
music.add(shimmer(2.2), w('l17', 2) - 0.1, 0.12, 0.0)
music.add(music_box(midi(nm('A5')), 1.0) , w('l18', 4), 0.08, -0.2)   # the "thanks"
music.add(riser(SLAM - w('l19', 0), 150, 3000), w('l19', 0), 0.16)
sfx.add(whoosh(0.5), w('l19', 4) - 0.15, 0.35, -0.2)                  # yanked inside
sfx.add(slam(), SLAM, 1.0)
music.add(soft_kick(0.8, 60, 25), SLAM, 0.8)

# ---------- 4. breakfast: creepy music box ----------
mb = ['A5', 'C6', 'E6', 'D6', 'C6', 'B5', 'C6', 'A5', 'G#5', 'B5', 'E5', None, 'A5', 'C6', 'B5', 'G#5']
step = 0.33
for k, n in enumerate(mb):
    tt = KITCHEN0 + 0.25 + k * step
    if n and tt < VOID0 - 0.4:
        music.add(music_box(midi(nm(n)), 1.6, 0.006), tt, 0.16, 0.2 * np.sin(k))
music.add(pad([midi(nm('A3')), midi(nm('E4'))], VOID0 - KITCHEN0, 1500, 0.8, 0.6), KITCHEN0, 0.05)
amb.add(birds(VOID0 - KITCHEN0), KITCHEN0, 0.03, 0.3)
sfx.add(pop(), ls('l20') + 1.65, 0.12)                                 # plate set down
sfx.add(shimmer(1.2, 2637), ls('l21') + (L['l21']['e'] - ls('l21')) * 0.62, 0.07, 0.2)  # eye flash

# ---------- 5. the void ----------
music.add(drone(41.2, STREET2 - VOID0 + 0.8, 0.6, 0.8, beat=0.25), VOID0, 0.55)
amb.add(wind(STREET2 - VOID0 + 0.6, 350), VOID0, 0.12)
kt = VOID0 + 0.2 + 0.125
while kt < w('l22', 2) + 0.4:
    sfx.add(muffled_knock(int(kt * 10)), kt, 0.5, 0.0)
    kt += 0.5

# ---------- 6. ending ----------
music.add(drone(55, D - STREET2 + 0.2, 1.0, 2.0), STREET2, 0.5)
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('C4'))], D - STREET2, 800, 2.0, 2.5), STREET2, 0.22)
amb.add(crickets(FINAL_KNOCK - STREET2, seed=5), STREET2, 0.03)
music.add(bell(midi(nm('A4')), 2.5), w('l24', 0), 0.12)
music.add(reverse_swell(0.8), FINAL_KNOCK - 0.8, 0.15)
fk = reverb(to_st(knock(True, 99)), wet=0.45, length=2.5, decay=2.2)
sfx.add(fk, FINAL_KNOCK, 1.0)
music.add(soft_kick(1.0, 60, 24), FINAL_KNOCK, 0.7)

# ---------- assemble ----------
v, vsr = sf.read(f'{B}/narration.wav')
if v.ndim > 1: v = v.mean(1)
v = sps.resample_poly(v, SR // vsr, 1) if vsr != SR else v
n = secs(D) + SR // 2
voice = np.zeros(n); voice[:min(n, len(v))] = v[:n]
# ducking curve (computed on a 1 kHz control signal)
ctrl = np.abs(voice[::48])
k = 120
e = np.convolve(ctrl, np.ones(k) / k, mode='same')
e = np.clip(e / (np.percentile(e[e > 1e-4], 50) + 1e-9), 0, 1)
hold = np.array([e[max(0, i - 250):i + 1].max() for i in range(len(e))])
duck = 1 - 0.68 * hold
duck = np.repeat(duck, 48)[:n]

mus = reverb(music.buf[:n], wet=0.28, length=2.2, decay=2.6)[:n]
fx = reverb(sfx.buf[:n], wet=0.22, length=1.4, decay=4.0)[:n]
am = amb.buf[:n]
out = mus * duck[:, None] * 0.42 + fx * 0.8 + am * duck[:, None] * 0.6 + to_st(voice, 0) * 0.92
# silence right after the slam (let it ring) — dip music only
import os
if os.environ.get('STEMS'):
    np.save(f'{B}/stem_bed.npy', (mus * duck[:, None] * 0.42 + am * duck[:, None] * 0.6).mean(1)[::4])
    np.save(f'{B}/stem_fx.npy', fx.mean(1)[::4] * 0.8); np.save(f'{B}/stem_voice.npy', voice[::4] * 0.92)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
