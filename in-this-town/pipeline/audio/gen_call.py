"""Mom's distant call from inside the tube (a separate voice from the narrator)."""
import os, sys
import soundfile as sf
from kokoro_onnx import Kokoro
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
k = Kokoro(os.path.join(HERE, "tts/kokoro-v1.0.onnx"), os.path.join(HERE, "tts/voices-v1.0.bin"))
out = sys.argv[1]
KID = sys.argv[2] if len(sys.argv) > 2 else "Eli"   # the narrator's name (a boy since the remakes)
for name, text, voice, speed in [("call1", f"{KID}?", "af_sarah", 0.85), ("call2", f"{KID}! Where are you?", "af_sarah", 0.9)]:
    a, sr = k.create(text, voice=voice, speed=speed, lang="en-us")
    sf.write(f"{out}/{name}.wav", a, sr)
    print(name, len(a) / sr, sr)
