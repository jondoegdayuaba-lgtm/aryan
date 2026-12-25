"""Pull late first-word timings back to where the voice really starts (run after the TTS build, before rendering).

The aligner put a few first words up to 0.8 s late (worst: "Delicious." and "Ruthie."), so their captions and mouths
came in after the word. This moves each line's first word to the voice onset in narration.wav.
Usage: ../../../venv/bin/python fix_words.py   (from this folder)
"""
import json
import numpy as np
import soundfile as sf

p = 'build/timeline.json'
v, sr = sf.read('build/narration.wav')
if v.ndim > 1:
    v = v.mean(1)
T = json.load(open(p))
env = np.array([np.sqrt(np.mean(v[i:i + sr // 100] ** 2)) for i in range(0, len(v) - sr // 100, sr // 100)])
SKIP = {'n10', 'g14', 'n62', 'gm15', 'n65', 'n66'}   # these start with a laugh or a chuckle: the voice onset is not the word
for l in T['lines']:
    if l['id'] in SKIP:
        continue
    a, b = int(l['s'] * 100), int(l['e'] * 100)
    on = next((i for i in range(a, b) if env[i] > 0.01), None)
    w0 = l['words'][0]
    if on is not None and w0['s'] - on / 100 > 0.25:
        print(l['id'], w0['w'], w0['s'], '->', round(on / 100 - 0.02, 3))
        w0['s'] = round(on / 100 - 0.02, 3)
open(p, 'w').write(json.dumps(T))

# Grandpa's slow count (g10): the aligner spaced its words evenly; these are the onsets in the voice (from its gaps)
FIX = {'g10': {1: 124.3, 2: 125.0, 3: 125.15, 4: 125.7, 5: 126.88, 6: 127.2, 7: 127.88, 8: 128.22, 9: 128.4}}
T = json.load(open(p))
for l in T['lines']:
    for k, s in FIX.get(l['id'], {}).items():
        print(l['id'], l['words'][k]['w'], l['words'][k]['s'], '->', s); l['words'][k]['s'] = s
open(p, 'w').write(json.dumps(T))
