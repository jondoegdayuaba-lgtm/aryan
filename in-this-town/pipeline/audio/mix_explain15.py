"""Score + sound design for "Explained #15: Why does your voice sound weird in recordings?".

Usage: venv/bin/python audio/mix_explain15.py render/ep/explain15/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own (the instruments and many sounds are shared with #9, read from its mix): the hook (the
giant head talks: airy whooshes for the sound rings, a low bony hum) and a record-scratch sting as Max hears himself; a
bright creator groove for "his very first video", the REC beeps; the playback: Max's own line, out of a phone speaker
(thinner, a little higher, the way a recording sounds to the person who spoke), then an awkward silence; "That's NOT what
I sound like!" a stab and a boing; "Yes it is." one deadpan pluck; a riser and a whoosh into the head; inside: the curious
groove, airy swirls for the air route, a low rumble as the voice shakes the skull, a twinkle at the inner ear, a deep
brass for "the deep, low sounds", a pop as the microphone appears; back in the kitchen: three stabs for "Every. Single.
Day.", a sad wah-wah for "So I've ALWAYS sounded like this?", a glock "Yep!"; the deep-voice attempt: "dun dun" and a
dramatic low hit on each word; Lily cracks up; the sting.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain15/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# the instruments and sounds of #9 (marimba, glock, brass, stab, pz, strings, groove, chip, the sound effects)
_src = open(os.path.join(HERE, 'mix_explain9.py')).read()
exec(_src[_src.index('# ---- instruments (the series\' own) ----'):_src.index('# ================= the score =================')])
from elsfx import el_sfx

# ---- key moments (the same formulas as the shot list) ----
tCut = w('n01', 7) - 0.1
tPlay = le('n03') + 0.25
tPush, tIn = w('n04', 1), w('n04', 4) + 0.15
tIE = w('n06', 20) - 0.1
tMic = w('n08', 2) - 0.15
tEvery = w('n09', 9) - 0.1
END = le('l3') + 0.25

# ---- the playback: Max's own line, as a phone speaker plays it back (thinner, a touch higher) ----
_v, _vsr = sf.read(f'{B}/narration.wav')
if _v.ndim > 1: _v = _v.mean(1)
_v = sps.resample_poly(_v, SR, _vsr) if _vsr != SR else _v
_m1 = _v[int((ls('m1') - 0.05) * SR):int((le('m1') + 0.1) * SR)]
_m1 = sps.resample_poly(_m1, 16, 17)                      # about a semitone higher (and a touch quicker)
_b, _a = sps.butter(4, [480 / (SR / 2), 4200 / (SR / 2)], 'band')
_m1 = sps.lfilter(_b, _a, _m1)
_m1 = np.tanh(_m1 * 2.2) / 2.2                            # a tiny phone-speaker crunch
_m1 = fade(_m1 / (np.abs(_m1).max() + 1e-9) * 0.55, 0.01, 0.06)
PB = np.zeros(secs(D) + SR); _i = secs(tPlay); PB[_i:_i + len(_m1)] = _m1[:len(PB) - _i]
tPlayEnd = tPlay + len(_m1) / SR

# ---- sounds for #15 ----
EL = lambda text, d, tag: el_sfx(text, d, tag=tag)
_scratch = fade(EL('a vinyl record scratch stop, short comedic, no music', 0.7, 'scratch14')[:secs(0.6)], 0.003, 0.1)
_crick = fade(EL('crickets chirping in an awkward comedic silence, no music', 2.0, 'crickets14'), 0.2, 0.5)
_recbeep = fade(EL('a phone camera starting to record, a short double beep, no music', 0.5, 'recbeep15')[:secs(0.45)], 0.003, 0.08)
_tap = fade(EL('a finger tapping a phone screen once, soft click, no music', 0.5, 'tap15')[:secs(0.25)], 0.002, 0.05)

def hum(d, f=70):
    """the voice shaking the skull: a low, pulsing, bony hum"""
    t = tvec(d)
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2 * t) + 0.25 * np.sin(2 * np.pi * f * 3 * t)
    return fade(s * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * t)) * 0.4, 0.15, 0.3)

def airy(d=0.9, seed=0):
    """the sound rings swirling through the air"""
    return fade(bp(noise(d), 1200, 5200) * np.sin(np.pi * tvec(d) / d) ** 2, 0.05, 0.2)

# ================= the score =================
# 1. the hook: the giant head talks (airy rings, a bony hum); then Max hears himself: a record scratch and a stab
mystery(0.0, tCut, 0.026)
for k in range(3): sfx.add(airy(0.9, k), 0.25 + k * 0.9, 0.012, 0.3 * (-1) ** k)
sfx.add(hum(tCut - 0.2), 0.1, 0.012)
sfx.add(_scratch, tCut - 0.12, 0.04)
music.add(stab(['C3', 'G3', 'C4', 'D#4', 'G4'], 0.35, 3000), tCut, 0.04)
# 2. "Max was making his very first video": a bright creator groove; the REC beeps; "What's up everybody... it's MAX!"
groove(ls('n02') - 0.2, le('m1') + 0.2, 0.026, CH_MAJ, 'marimba', bpm=118)
sfx.add(_recbeep, ls('m1') - 0.35, 0.03, -0.3)
for k, n_ in enumerate(['C5', 'E5', 'G5']): music.add(glock(midi(nm(n_)), 0.9), w('m1', 4) + 0.1 + k * 0.08, 0.016)
# 3. "Then he played it back.": a tap; the playback (in the voice track); an awkward silence with crickets
sfx.add(_tap, w('n03', 2) + 0.1, 0.03, -0.3)
sfx.add(_crick[:secs(ls('m2') - tPlayEnd + 0.1)], tPlayEnd - 0.05, 0.022)
# 4. "That's NOT what I sound like!": a stab and a boing; "Yes it is.": one deadpan pluck
music.add(stab(['C4', 'D#4', 'F#4', 'A4'], 0.3, 3000), w('m2', 1), 0.034)
sfx.add(boing(170, 0.45), w('m2', 1) + 0.1, 0.014, 0.3)
music.add(pz(midi(nm('C3')), 0.6, 0.5), w('l1', 2) + 0.35, 0.034)
# 5. "Here's why.": a riser and a whoosh into the head
sfx.add(riser(tIn - tPush + 0.2, 300, 3000), tPush - 0.2, 0.016)
sfx.add(whoosh(0.8), tIn - 0.35, 0.03)
# 6. inside the head: the curious groove
groove(tIn, ls('n09') - 0.15, 0.028, CH_MIN, 'marimba', bpm=98)
#    the air route: airy swirls; the bone route: a low rumble, a twinkle at the inner ear
for k in range(3): sfx.add(airy(1.0, 10 + k), w('n05', 3) - 0.1 + k * 0.85, 0.016, 0.35)
sfx.add(hum(ls('n07') - w('n06', 9) + 0.3, 62), w('n06', 9) - 0.1, 0.03)
sfx.add(ov(bell(2349, 1.0), sparkle(1.0, 5, 14) * 0.6), tIE, 0.018, 0.3)
#    "the deep, low sounds": a deep brass; "deeper": a lower one still
music.add(brass(midi(nm('C2')), 0.9, 700), w('n07', 5), 0.04)
music.add(brass(midi(nm('G1')), 1.0, 600), w('n07', 14), 0.04)
#    "a microphone": a pop and a shimmer
sfx.add(pop(), tMic + 0.05, 0.04, 0.35)
sfx.add(shimmer(1.2, 1760), tMic + 0.1, 0.008, 0.35)
for k in range(3): sfx.add(airy(0.9, 20 + k), tMic + 0.3 + k * 0.8, 0.012, 0.4)
# 7. back in the kitchen: "Every. Single. Day.": three stabs
groove(ls('n09') - 0.15, tEvery - 0.1, 0.022, CH_MAJ, 'marimba', drums=False, bpm=98)
for k, nn in enumerate([['C4', 'E4', 'G4'], ['D4', 'F4', 'A4'], ['E4', 'G4', 'B4', 'E5']]):
    music.add(stab(nn, 0.25, 2800), w('n09', 9 + k), 0.03)
# 8. "So I've ALWAYS sounded like this?": a sad wah-wah; "Yep!": a cheerful glock
for k, n_ in enumerate(['G3', 'F#3', 'F3', 'E3']):
    music.add(brass(midi(nm(n_)), 0.42 if k < 3 else 0.9, 1300), le('m3') + 0.05 + k * 0.32, 0.026)
music.add(glock(midi(nm('C6')), 0.9), w('l2', 0) + 0.15, 0.024)
# 9. "So Max tried a deeper voice.": "dun dun"; "Hello. I... am... Max.": a dramatic low hit on each word
for k, n_ in enumerate(['C2', 'G1']): music.add(brass(midi(nm(n_)), 0.35, 800), w('n10', 4) + 0.35 + k * 0.32, 0.034)
for k in range(4):
    music.add(soft_kick(0.6, 90, 40), w('m4', k) - 0.02, 0.05)
music.add(cymbal(1.2, 6), w('m4', 3) - 0.02, 0.008)
# 10. "Ha ha! Do it again!": bouncy pizzicato; the sting
for k, n_ in enumerate(['C4', 'E4', 'G4', 'E4', 'C5', 'G4']):
    music.add(pz(midi(nm(n_)), 0.3, 0.6), ls('l3') + 0.05 + k * 0.2, 0.03, 0.2 * (-1) ** k)
sfx.add(laugh(1.0, 7), ls('l3') + 0.1, 0.01, 0.3)
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.5, 2800), END - 0.05, 0.04)
music.add(cymbal(1.6, 2), END - 0.05, 0.012)
for k, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), END + 0.2 + k * 0.12, 0.02, 0.2 * (-1) ** k)
sfx.add(whoosh(0.5), END - 0.2, 0.015)

# ================= assemble (the playback rides in the voice track, so it ducks the bed like a voice) =================
_asm = _src[_src.index('# ================= assemble ================='):]
_key = "vo = np.zeros(n); vo[:min(n, len(v48))] = v48[:n]"
assert _key in _asm
_asm = _asm.replace(_key, _key + "\nvo[:min(n, len(PB))] += PB[:n] * np.abs(v48).max()")
exec(_asm)
