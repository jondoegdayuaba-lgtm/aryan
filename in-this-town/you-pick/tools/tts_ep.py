"""Narration for one You Pick What Happens episode with the approved ElevenLabs narrator role
(same voice, model and processing as the In This Town pipeline's "narrator" role).

usage: tts_ep.py lines.json outdir
lines.json: [{"id": "l1", "text": "[excited] spoken words...", "pause": 0.3}, ...]
writes outdir/narr.wav (24 kHz mono) and outdir/words.json [{"w": word, "t": start_s, "line": id}, ...]
"""
import base64, hashlib, json, os, re, sys, time, urllib.error, urllib.request

import numpy as np
import soundfile as sf

PIPE = "/home/user/aryan/in-this-town/pipeline"
SR = 24000
TAG = re.compile(r"\[[^\]]*\]")
cfg = json.load(open(os.path.join(PIPE, "el_voices.json")))
R = {**cfg["roles"]["default"], **cfg["roles"]["narrator"]}


def synth(text, cdir):
    body = {"text": text, "model_id": cfg.get("model", "eleven_v3"),
            "voice_settings": {"stability": R.get("stability", 0.5), "similarity_boost": R.get("similarity", 0.8),
                               "style": R.get("style", 0.4), "use_speaker_boost": True}}
    key = hashlib.sha1(json.dumps([R["voice_id"], body], sort_keys=True).encode()).hexdigest()[:20]
    cpath = os.path.join(cdir, key + ".json")
    if os.path.exists(cpath):
        d = json.load(open(cpath))
    else:
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{R['voice_id']}/with-timestamps?output_format=pcm_24000"
        req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST",
                                     headers={"Content-Type": "application/json", "xi-api-key": "proxy-injected"})
        for attempt in range(4):
            try:
                with urllib.request.urlopen(req, timeout=180) as resp:
                    d = json.loads(resp.read())
                break
            except urllib.error.HTTPError as e:
                if e.code in (429, 500, 502, 503) and attempt < 3:
                    time.sleep(5 * (attempt + 1)); continue
                raise RuntimeError(f"ElevenLabs {e.code}: {e.read()[:300]}")
        json.dump(d, open(cpath, "w"))
    pcm = np.frombuffer(base64.b64decode(d["audio_base64"]), dtype="<i2").astype(np.float32) / 32768.0
    al = d.get("alignment") or d.get("normalized_alignment")
    spoken = TAG.sub(lambda m: " " * len(m.group(0)), text)
    words = spoken.split()
    chars, st = al["characters"], al["character_start_times_seconds"]
    joined = "".join(chars)
    if len(joined) == len(text):
        starts = [float(st[m.start()]) for m in re.finditer(r"\S+", spoken)]
    else:
        starts, i = [], 0
        for w in words:
            j = joined.find(w, i)
            j = i if j < 0 else j
            starts.append(float(st[min(j, len(st) - 1)])); i = j + len(w)
    env = np.abs(pcm); nz = np.nonzero(env > env.max() * 0.02)[0]
    lead = max(0, int(nz[0]) - int(0.04 * SR)); tail = min(len(pcm), int(nz[-1]) + int(0.12 * SR))
    pcm = pcm[lead:tail]; starts = [max(0.0, s - lead / SR) for s in starts]
    import parselmouth
    from parselmouth.praat import call
    if R.get("tempo") and abs(R["tempo"] - 1) > 1e-3:
        snd = parselmouth.Sound(pcm.astype(np.float64), sampling_frequency=SR)
        pcm = call(snd, "Lengthen (overlap-add)", 75, 600, 1.0 / R["tempo"]).values[0].astype(np.float32)
        starts = [s / R["tempo"] for s in starts]
    if R.get("fx"):
        f_ = R["fx"]
        snd = parselmouth.Sound(pcm.astype(np.float64), sampling_frequency=SR)
        y = call(snd, "Change gender", 75, 600, f_.get("formant", 1.0), f_["median"], f_.get("range", 1.0), 1.0).values[0]
        pcm = y[: len(pcm)].astype(np.float32)
    pcm = pcm / (np.abs(pcm).max() + 1e-9) * 0.89
    return pcm, words, starts


def main():
    lines = json.load(open(sys.argv[1])); out = sys.argv[2]
    cdir = os.path.join(out, "el_cache"); os.makedirs(cdir, exist_ok=True)
    audio, words, t, spans = [], [], 0.0, []
    for ln in lines:
        gap = np.zeros(int(ln.get("pause", 0.25) * SR), np.float32)
        audio.append(gap); t += len(gap) / SR
        pcm, ws, ss = synth(ln["text"], cdir)
        spans.append({"line": ln["id"], "start": round(t, 3), "end": round(t + len(pcm) / SR, 3)})
        for w, s in zip(ws, ss):
            words.append({"w": w, "t": round(t + s, 3), "line": ln["id"]})
        audio.append(pcm); t += len(pcm) / SR
    audio.append(np.zeros(int(0.6 * SR), np.float32))
    sf.write(os.path.join(out, "narr.wav"), np.concatenate(audio), SR)
    json.dump({"words": words, "lines": spans, "duration": round(t + 0.6, 3)}, open(os.path.join(out, "words.json"), "w"), indent=1)
    print(json.dumps(spans, indent=1)); print("total", round(t, 2))


main()
