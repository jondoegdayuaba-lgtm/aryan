"""Score + sound design for "In This Town: The Night-Light" (Part 14, bright Roblox style).

Usage: venv/bin/python audio/mix_glow.py render/ep/glow/build
Writes <build>/mix.wav (48 kHz stereo).
"""
import json, os, sys, math
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/glow/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# ---- the picture's timeline ----
POWER = w('l01', 13)
MAXGO = w('l03', 5)
WINGS = w('l04', 2)
LIFT = w('l05', 9)
TURN = ls('l06')
THROW, LAND = w('l07', 1), w('l07', 4)
GOLD = w('l07', 6)
GLOWING = w('l08', 3)
SAD = GLOWING + 0.6
LAUGH = ls('l10')
STORM0 = ls('l11')
BOLT1 = w('l11', 4)
OUT = w('l11', 5)
BLACK = w('l11', 13)
SKY = ls('l12')
CIRCLES = ls('l13')
PUNCH = w('l13', 5)
CLOSE = ls('l14')
MADE, GLOW = w('l14', 6), w('l14', 8)
ROOF, WIN, STREET = w('l15', 1), w('l15', 3), w('l15', 5)
HOME = ls('l16')
CHEER = ls('l17')
NEXT = ls('l18')
FGLOW = w('l18', 7)
NAME = w('l18', 9)
END_VO = le('l18')

# ---- kid voices for the crowd (Kokoro, pitched up to kid range) ----
_k = None
def kid(text, voice, f0=230, formant=1.15, speed=1.05):
    global _k
    import parselmouth
    from parselmouth.praat import call
    if _k is None:
        from kokoro_onnx import Kokoro
        P = os.path.join(HERE, '..', 'tts')
        _k = Kokoro(os.path.join(P, 'kokoro-v1.0.onnx'), os.path.join(P, 'voices-v1.0.bin'))
    a, sr = _k.create(text, voice=voice, speed=speed, lang='en-us')
    s = parselmouth.Sound(a.astype(np.float64), sampling_frequency=sr)
    y = call(s, 'Change gender', 75, 500, formant, f0, 1.2, 1.0).values[0]
    y = sps.resample_poly(y, SR // sr, 1)
    return fade(y / (np.abs(y).max() + 1e-9), 0.01, 0.08)

# ---- instruments / effects ----
def thunder(d=3.2, seed=0, crack=True):
    r = np.random.default_rng(seed)
    n = secs(d); t = np.arange(n) / SR
    rum = lp(r.normal(0, 1, n), 140, 2) * (np.exp(-t * 1.1) * (1 - np.exp(-t * 18)))
    rum *= 0.6 + 0.4 * np.abs(lp(r.normal(0, 1, n), 6, 1)) * 4
    x = rum / (np.abs(rum).max() + 1e-9)
    if crack:
        c = hp(r.normal(0, 1, secs(0.35)), 900) * np.exp(-np.arange(secs(0.35)) / SR * 14)
        x[:len(c)] += c / np.abs(c).max() * 0.7
    return fade(x / np.abs(x).max(), 0.002, 0.4)

def rain(d, seed=0):
    r = np.random.default_rng(seed)
    x = bp(r.normal(0, 1, secs(d)), 900, 7000) * 0.6 + lp(r.normal(0, 1, secs(d)), 400) * 0.4
    # random drops
    for _ in range(int(d * 40)):
        i = r.integers(0, secs(d) - 400)
        x[i:i + 400] += hp(r.normal(0, 1, 400), 2500) * np.exp(-np.arange(400) / 60) * r.uniform(0.5, 2)
    return fade(x / np.abs(x).max(), 0.6, 0.6)

def sparkle_hit(base=1568, seed=0):
    return ov(shimmer(1.6, base) * 0.6, bell(base / 2, 1.8) * 0.4)

def sad_trombone(t0, gain=0.22):
    notes = [('A3', 0.32), ('G#3', 0.32), ('G3', 0.32), ('F#3', 1.0)]
    t = t0
    for n, dur in notes:
        f = midi(nm(n)); d = dur + 0.05
        tt = tvec(d)
        vib = 1 + (0.012 * np.sin(2 * np.pi * 5.5 * tt) if dur > 0.5 else 0)
        x = lp(saw(f, d) * 0.6 + saw(f * 1.003, d) * 0.4, 1400) * env_adsr(secs(d), 0.03, 0.1, 0.8, 0.08)
        x = x * (vib if np.ndim(vib) else 1)
        music.add(x, t, gain, 0.1)
        t += dur

def car_creak():
    return ov(lp(creak(0.9, 2), 1800) * 0.7, soft_kick(0.5, 70, 35) * 0.5)

# original theme (D major): (note, beats)
THEME = [('F#5', 1), ('A5', 1), ('D6', 2), ('C#6', 1), ('B5', 1), ('A5', 2),
         ('G5', 1), ('B5', 1), ('A5', 1), ('F#5', 1), ('E5', 2), ('A5', 2),
         ('F#5', 1), ('A5', 1), ('D6', 2), ('E6', 1), ('D6', 1), ('B5', 2),
         ('A5', 1), ('G5', 1), ('E5', 1), ('C#5', 1), ('D5', 4)]
CHORDS = [['D3', 'A3', 'F#4'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C#4'], ['D3', 'A3', 'F#4'],
          ['B2', 'F#3', 'D4'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C#4'], ['D3', 'A3', 'F#4']]
BEAT = 0.3  # 100 bpm

def theme(t0, t1, gain=0.3, start=0, bells=True, drums=True, bass=True):
    t, k, beat = t0, start, 0
    while t < t1:
        n, b = THEME[k % len(THEME)]
        f = midi(nm(n))
        if bells: music.add(ov(music_box(f, 1.4) * 0.8, pluck(f, 0.5, 0.7) * 0.4), t, gain * 0.5, 0.25 if k % 2 else -0.25)
        k += 1; t += b * BEAT
    # chords, arpeggio, bass and soft drums on the beat grid
    nb = int((t1 - t0) / BEAT)
    for i in range(nb):
        tt = t0 + i * BEAT
        ch = CHORDS[((i // 8) + start // 6) % len(CHORDS)]
        if i % 8 == 0:
            music.add(pad([midi(nm(x)) for x in ch], min(8 * BEAT + 0.4, t1 - tt + 0.4), cutoff=1800, a=0.2, r=0.4), tt, gain * 0.22)
        arp = [ch[1], ch[2], ch[1], ch[2]][i % 4]
        music.add(pluck(midi(nm(arp)) * 2, 0.35, 0.6), tt + BEAT / 2, gain * 0.22, -0.4 if i % 2 else 0.4)
        if bass and i % 2 == 0: music.add(pluck(midi(nm(ch[0])), 0.6, 0.3), tt, gain * 0.5)
        if drums:
            if i % 4 in (0, 2): music.add(soft_kick(0.3, 95, 45), tt, gain * 0.5)
            if i % 4 in (1, 3): music.add(hp(noise(0.12), 2500) * fade(np.ones(secs(0.12)), 0.002, 0.1), tt, gain * 0.16, 0.2)
            music.add(hp(noise(0.04), 7000) * fade(np.ones(secs(0.04)), 0.001, 0.035), tt + BEAT / 2, gain * 0.08, -0.3)

# ================= music =================
music.add(shimmer(2.0, 1760), 0.0, 0.06)
theme(0.1, TURN - 0.1, gain=0.28)
music.add(sparkle_hit(1568), POWER, 0.12, 0.2)
# my turn: thinner, waiting
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'E4']], GOLD - TURN + 0.5, cutoff=1300, a=0.4, r=0.5), TURN, 0.08)
for i, n in enumerate(['A4', 'D5', 'E5', 'A5']):
    music.add(music_box(midi(nm(n)), 1.4), TURN + 0.1 + i * 0.36, 0.1, -0.2 + 0.13 * i)
music.add(riser(GOLD - THROW + 0.1, 300, 2400), THROW, 0.05)
music.add(sparkle_hit(1760), GOLD, 0.14, 0.0)
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'F#4', 'A4']], GLOWING - GOLD + 0.2, cutoff=2200, a=0.6, r=0.3), GOLD, 0.12)
music.add(reverse_swell(0.8), GLOWING - 0.75, 0.08)
music.add(sparkle_hit(2093), GLOWING, 0.13)
sad_trombone(SAD, 0.2)
# the laughing: a bouncy little pizzicato riff
for i, n in enumerate(['D4', 'F#4', 'A4', 'F#4', 'E4', 'G4', 'B4', 'G4', 'D4', 'F#4', 'A4', 'D5']):
    music.add(pluck(midi(nm(n)), 0.3, 0.5), LAUGH + 0.1 + i * 0.2, 0.14, 0.3 if i % 2 else -0.3)
# storm: low minor drone, pulse, Lily's lonely music box
music.add(drone(36.7, CLOSE - STORM0 + 0.5, 1.0, 1.0, beat=0.4), STORM0, 0.16)
music.add(pad([midi(nm(x)) for x in ['D3', 'F3', 'A3']], CLOSE - STORM0, cutoff=700, a=1.5, r=1.0), STORM0, 0.08)
t = OUT
while t < CLOSE:
    music.add(soft_kick(0.4, 60, 32), t, 0.2); t += 0.75
for i, n in enumerate(['A5', 'F5', 'E5', 'D5', 'E5', 'F5', 'D5']):
    music.add(music_box(midi(nm(n)), 1.6, wobble=0.01), SKY + 0.2 + i * 0.5, 0.1, 0.3)
# comic-tense for Max / Brock
for i in range(8):
    music.add(pluck(midi(nm(['D3', 'D#3'][i % 2])), 0.25, 0.4), CIRCLES + i * 0.19, 0.16)
# the glow: big build and bloom into D major
music.add(riser(GLOW - CLOSE, 150, 3000), CLOSE, 0.07)
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'D4', 'F#4']], GLOW - CLOSE, cutoff=900, a=2.0, r=0.2), CLOSE, 0.1)
music.add(reverse_swell(1.2), GLOW - 1.15, 0.12)
music.add(soft_kick(1.2, 60, 28), GLOW, 0.5)
music.add(sparkle_hit(1760), GLOW, 0.2)
music.add(pad([midi(nm(x)) for x in ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5']], CHEER - GLOW + 0.3, cutoff=2600, a=0.15, r=0.8, voices=4), GLOW, 0.2)
for i, (tt, n) in enumerate([(ROOF, 'A5'), (WIN, 'D6'), (STREET, 'F#6')]):
    music.add(ov(bell(midi(nm(n)), 2.2), shimmer(1.4, midi(nm(n)) * 2) * 0.3), tt, 0.13, (-0.3, 0.0, 0.3)[i])
theme(HOME, CHEER, gain=0.22, start=12, drums=False)
# morning: the theme again, full
theme(CHEER - 0.05, NEXT - 0.1, gain=0.3, start=0)
# next morning: mystery
music.add(pad([midi(nm(x)) for x in ['D3', 'G3', 'C4', 'F4']], D - NEXT, cutoff=1100, a=0.8, r=1.2), NEXT, 0.07)
music.add(shimmer(2.5, 1318), FGLOW, 0.08)
music.add(riser(1.2, 400, 1800), NAME - 1.0, 0.025)
music.add(ov(bell(midi(nm('D5')), 3.0), bell(midi(nm('G#5')), 3.0) * 0.6), END_VO + 0.1, 0.14)
music.add(drone(36.7, D - END_VO, 0.3, 1.5, beat=0.5), END_VO, 0.14)

# ================= sfx =================
amb.add(birds(STORM0 + 0.2, seed=3), 0, 0.05, -0.4)
amb.add(birds(D - CHEER, seed=4), CHEER, 0.05, 0.4)
amb.add(lp(noise(STORM0), 900) * 0.04, 0, 1.0)
# fountain water (day)
water = bp(noise(D), 500, 5000)
day_mask = np.ones(len(water)); day_mask[secs(STORM0):secs(CHEER)] = 0.15
amb.add(water * day_mask * 0.05, 0, 1.0, 0.1)
# crowd murmur at the ceremony
for i, (txt, v) in enumerate([("Ooh!", 'af_sky'), ("Whoa!", 'am_puck'), ("Wow!", 'af_nicole')]):
    sfx.add(kid(txt, v, f0=250 + i * 15), w('l02', 1) + 0.15 + i * 0.12, 0.05, (-0.4, 0.3, 0.0)[i])
# Max: whoosh away
sfx.add(whoosh(0.5), MAXGO - 0.1, 0.32, -0.6)
sfx.add(lp(noise(0.6), 400) * fade(np.ones(secs(0.6)), 0.01, 0.5), MAXGO, 0.1)
for i, (txt, v) in enumerate([("Whoa!", 'af_bella'), ("So fast!", 'am_echo')]):
    sfx.add(kid(txt, v, f0=240 + i * 20), MAXGO + 0.45 + i * 0.25, 0.05, (0.4, -0.3)[i])
# Lily: wing flaps
for i in range(4):
    sfx.add(lp(whoosh(0.35), 1500), WINGS + 0.05 + i * 0.32, 0.18 - i * 0.03, 0.1)
sfx.add(sparkle_hit(2349), WINGS, 0.07, 0.0)
# Brock: car groans up, crowd gasps
sfx.add(car_creak(), LIFT - 0.05, 0.3, -0.3)
sfx.add(soft_kick(0.6, 50, 30), LIFT, 0.4)
for i, (txt, v) in enumerate([("Whoa!", 'af_sky'), ("No way!", 'am_puck')]):
    sfx.add(kid(txt, v, f0=245 + i * 18), LIFT + 0.4 + i * 0.3, 0.06, (-0.4, 0.4)[i])
# footsteps to the fountain
for i in range(5): sfx.add(step_sound(i, True), TURN + 0.1 + i * 0.27, 0.1, -0.1)
# coin: flick, spin, plop
sfx.add(bell(2600, 0.3, partials=((1, 1.0, 6), (2.7, 0.4, 9))) * 0.6, THROW + 0.02, 0.1, 0.2)
sfx.add(plop(2), LAND, 0.4, 0.1)
sfx.add(sparkle_hit(1760), LAND + 0.05, 0.05)
# the glow wish: hum
sfx.add(sine(220, 1.4, 0.3, 0.6) * 0.5 + sine(330, 1.4, 0.3, 0.6) * 0.3, GLOWING, 0.07)
# laughter (kids), Brock's laugh is lower
laughs = [("Ha ha ha ha!", 'af_sky', 260, 0.0), ("Hahaha!", 'am_puck', 220, 0.25), ("Ha ha ha!", 'af_nicole', 270, 0.5),
          ("Ha! Ha ha!", 'am_echo', 200, 0.8), ("Hee hee hee!", 'af_bella', 280, 1.1)]
for i, (txt, v, f0, dt) in enumerate(laughs):
    sfx.add(kid(txt, v, f0=f0, speed=1.1), w('l10', 1) - 0.15 + dt, 0.06, (-0.5, 0.4, -0.2, 0.2, 0.5)[i])
sfx.add(kid("Ha ha ha!", 'am_michael', f0=150, formant=1.05), w('l10', 2) - 0.3, 0.06, 0.1)
# storm
amb.add(rain(CHEER - STORM0 + 0.5, 1), STORM0 - 0.2, 0.09)
amb.add(wind(CHEER - STORM0, 600), STORM0, 0.07, -0.2)
sfx.add(thunder(3.5, 1), BOLT1, 0.26, -0.2)
sfx.add(thunder(3.0, 2, crack=False), BLACK + 0.5, 0.18, 0.3)
sfx.add(thunder(2.5, 3, crack=False), SKY + 1.1, 0.28, -0.4)
sfx.add(thunder(2.8, 4), PUNCH + 0.4, 0.3, 0.3)
# power out: electric fizzle then a dead hum stopping
fz = hp(noise(0.5), 3000) * (np.abs(np.sin(np.linspace(0, 40, secs(0.5)))) > 0.5)
sfx.add(fz, OUT + 0.05, 0.08, 0.2)
sfx.add(hum(OUT - STORM0, 60) * np.linspace(1, 0.6, secs(OUT - STORM0)), STORM0, 0.03)
sfx.add(lp(glide(120, 30, 0.8, 'saw'), 600), OUT + 0.2, 0.15)
# Lily up in the sky: wings
for i in range(8): sfx.add(lp(whoosh(0.4), 1200), SKY + 0.1 + i * 0.48, 0.07, 0.3)
# Max running circles: repeating whooshes round the speakers
for i in range(7): sfx.add(whoosh(0.3), CIRCLES + 0.05 + i * 0.22, 0.14, -0.7 if i % 2 else 0.7)
# Brock punching the air
for i in range(6): sfx.add(lp(whoosh(0.18), 2500), PUNCH + 0.1 + i * 0.35, 0.18, -0.2 if i % 2 else 0.2)
sfx.add(kid("Hyah!", 'am_michael', f0=150, formant=1.05), PUNCH + 0.75, 0.05, 0.1)
# glow: power-up swell, burst, each part of town lighting with a 'whomp'
sfx.add(riser(GLOW - MADE + 0.3, 120, 1500), MADE - 0.3, 0.06)
sfx.add(soft_kick(1.4, 50, 25), GLOW, 0.35)
for tt in (ROOF, WIN, STREET):
    for j in range(4): sfx.add(ov(bell(1200 + 300 * j, 0.6) * 0.2, soft_kick(0.25, 80, 50) * 0.5), tt + j * 0.1, 0.08, -0.6 + 0.4 * j)
# Lily flies home, lands
for i in range(5): sfx.add(lp(whoosh(0.45), 1400), HOME + 0.1 + i * 0.45, 0.09, -0.2)
sfx.add(step_sound(7, True), w('l16', 7) + 0.25, 0.18)
# cheering
cheers = [("Yay!", 'af_sky', 270), ("Woo hoo!", 'am_puck', 230), ("Yeah!", 'af_nicole', 260), ("Eli! Eli!", 'am_echo', 220), ("Yay!", 'af_bella', 285)]
for i, (txt, v, f0) in enumerate(cheers):
    sfx.add(kid(txt, v, f0=f0), CHEER + 0.05 + i * 0.28, 0.06, (-0.5, 0.4, -0.2, 0.25, 0.5)[i])
# the fountain says my name: a whisper, close and wide, after the narration
wh = whisperize(kid("Eli...", 'af_heart', f0=200, formant=1.0, speed=0.7), seed=4)
wh = wh / np.abs(wh).max()
sfx.add(reverb(to_st(wh, 0.0), wet=0.5, length=2.4, decay=2.2), END_VO + 0.25, 0.32)
sfx.add(reverb(to_st(np.concatenate([np.zeros(secs(0.7)), wh * 0.6]), 0.0), wet=0.7, length=2.8, decay=2.0), END_VO + 0.25, 0.22)

# ================= assemble =================
v24, vsr = sf.read(f'{B}/narration.wav')
if v24.ndim > 1: v24 = v24.mean(1)
v48 = sps.resample_poly(v24, SR // vsr, 1) if vsr != SR else v24
n = secs(D) + SR // 2
voice = np.zeros(n); voice[:min(n, len(v48))] = v48[:n]
ctrl = np.abs(voice[::48])
k = 120
e = np.convolve(ctrl, np.ones(k) / k, mode='same')
e = np.clip(e / (np.percentile(e[e > 1e-4], 50) + 1e-9), 0, 1)
hold = np.array([e[max(0, i - 250):i + 1].max() for i in range(len(e))])
duck = 1 - 0.62 * hold
duck = np.repeat(duck, 48)[:n]
mus = reverb(music.buf[:n], wet=0.25, length=2.0, decay=2.8)[:n]
fx = reverb(sfx.buf[:n], wet=0.18, length=1.4, decay=3.2)[:n]
am = amb.buf[:n]
bed = mus * 0.55 + am * 0.6
out = bed * duck[:, None] + fx * duck[:, None] ** 0.5 * 0.85 + to_st(voice, 0) * 0.92
if os.environ.get('STEMS'):
    np.save(f'{B}/stem_bed.npy', (bed * duck[:, None]).mean(1)[::4])
    np.save(f'{B}/stem_fx.npy', (fx * 0.85).mean(1)[::4]); np.save(f'{B}/stem_voice.npy', voice[::4] * 0.92)
out = master(out, 0.97)
fo = secs(0.6)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(f'{B}/mix.wav', out.astype(np.float32), SR)
print('wrote', f'{B}/mix.wav', out.shape[0] / SR, 's')
