"""ElevenLabs sound effects for the mixes, cached on disk (generated once per prompt, then reused).

el_sfx(text, dur, seed_tag='', influence=0.5) -> mono float32 numpy array at sfxlib.SR, peak-normalised to 1.0.
The cache lives in audio/.el_sfx (not committed); the API key is added by the session's proxy.
"""
import hashlib, io, json, os, subprocess
import numpy as np
from sfxlib import SR

CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.el_sfx')


def el_sfx(text, dur, tag='', influence=0.5):
    os.makedirs(CACHE, exist_ok=True)
    key = hashlib.sha1(json.dumps([text, round(dur, 2), tag, influence]).encode()).hexdigest()[:16]
    mp3 = os.path.join(CACHE, key + '.mp3')
    if not os.path.exists(mp3):
        body = json.dumps({'text': text, 'duration_seconds': round(dur, 2), 'prompt_influence': influence})
        r = subprocess.run(['curl', '-s', '-o', mp3, '-w', '%{http_code}', '-X', 'POST', 'https://api.elevenlabs.io/v1/sound-generation',
                            '-H', 'xi-api-key: dummy', '-H', 'Content-Type: application/json', '-d', body], capture_output=True, text=True)
        if r.stdout.strip() != '200':
            if os.path.exists(mp3): os.remove(mp3)
            raise RuntimeError(f'ElevenLabs sound-generation failed ({r.stdout.strip()}) for {text!r}')
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    x = np.frombuffer(pcm, dtype=np.float32).copy()
    x -= x.mean() if len(x) else 0
    return x / (np.abs(x).max() + 1e-9)
