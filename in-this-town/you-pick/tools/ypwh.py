"""Assembler for "You Pick What Happens" episodes: Higgsfield clips + stills, ElevenLabs narration,
Zack D-style word captions, A/B vote cards, sound design. Output: 1080x1920 30 fps H.264 + AAC.

usage: ypwh.py spec.json
"""
import json, os, subprocess, sys

import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy.signal import resample_poly

sys.path.insert(0, "/home/user/aryan/in-this-town/pipeline/audio")
from elsfx import el_sfx  # noqa: E402

W, H, FPS, SR = 1080, 1920, 30, 48000
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(" ".join(cmd)[:300] + "\n" + r.stderr[-1500:])
    return r.stdout


# ---------------- video segments ----------------
def seg_video(s, out, d):
    """a piece of a clip, retimed to fill its slot, with an optional slow push-in"""
    src_d = s["out"] - s["in"]
    f = d / src_d
    z0, z1 = s.get("zoom", [1.0, 1.0])
    n = int(round(d * FPS))
    vf = (f"setpts=(PTS-STARTPTS)*{f:.5f},fps={FPS},scale={2 * W}:{2 * H}:flags=lanczos,"
          f"zoompan=z='{z0}+({z1}-{z0})*on/{max(1, n - 1)}':x='(iw-iw/zoom)*{s.get('px', 0.5)}':"
          f"y='(ih-ih/zoom)*{s.get('py', 0.5)}':d=1:s={W}x{H}:fps={FPS}")
    run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s['in']:.3f}", "-t", f"{src_d + 0.2:.3f}", "-i", s["src"],
         "-vf", vf, "-frames:v", str(n), "-an", "-c:v", "libx264", "-crf", "14", "-preset", "fast",
         "-pix_fmt", "yuv420p", out])


def seg_still(s, out, d):
    """Ken Burns on a still, with a slight handheld drift so the camera never stops"""
    src = s["src"]
    if s.get("freeze") is not None:   # a frame of a clip
        src = out.replace(".mp4", "_frame.png")
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s['freeze']:.3f}", "-i", s["src"], "-frames:v", "1", src])
    n = int(round(d * FPS))
    z0, z1 = s.get("zoom", [1.04, 1.14])
    px0, px1 = s.get("px", [0.5, 0.5])
    py0, py1 = s.get("py", [0.5, 0.5])
    N = max(1, n - 1)
    ease = f"(0.5-0.5*cos(PI*on/{N}))"
    vf = (f"scale={2 * W}:{2 * H}:force_original_aspect_ratio=increase:flags=lanczos,crop={2 * W}:{2 * H},"
          f"zoompan=z='{z0}+({z1}-{z0})*{ease}':"
          f"x='max(0,min(iw-iw/zoom,(iw-iw/zoom)*({px0}+({px1}-{px0})*{ease})+5*sin(on/11)))':"
          f"y='max(0,min(ih-ih/zoom,(ih-ih/zoom)*({py0}+({py1}-{py0})*{ease})+5*cos(on/13)))':"
          f"d=1:s={W}x{H}:fps={FPS}")
    run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-framerate", str(FPS), "-i", src, "-vf", vf,
         "-frames:v", str(n), "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-pix_fmt", "yuv420p", out])


# ---------------- captions ----------------
def ass_time(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def captions(words, hot, out, y=1530, size=96, hide=()):
    def clean(w):
        return w.replace("...", "").strip(",.;:\"").upper()
    chunks, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        txt = " ".join(clean(x["w"]) for x in cur)
        end_punct = w["w"].rstrip('"').endswith((".", ",", "!", "?", "...", ":"))
        nxt_line = i + 1 < len(words) and words[i + 1]["line"] != w["line"]
        nxt_short = i + 1 < len(words) and len(clean(words[i + 1]["w"]).strip("!?")) <= 2 and words[i + 1]["line"] == w["line"] \
            and (i + 2 >= len(words) or words[i + 2]["line"] != w["line"])
        if (len(cur) >= 3 or len(txt) >= 15 or end_punct or nxt_line or i == len(words) - 1) and not (nxt_short and not end_punct):
            chunks.append(cur); cur = []
    # a lone "A" or "B" is only an option label ("A:", "Comment A or B"), never the word "a" in "a bee"
    opt = set()
    for i, w in enumerate(words):
        cw = clean(w["w"]).strip("!?")
        if cw in ("A", "B"):
            nb = [clean(words[j]["w"]).strip("!?") for j in (i - 1, i + 1) if 0 <= j < len(words)]
            if w["w"].rstrip().endswith(":") or "OR" in nb:
                opt.add(id(w))
    ev = []
    for k, c in enumerate(chunks):
        t0 = c[0]["t"] - 0.04
        t1 = chunks[k + 1][0]["t"] - 0.04 if k + 1 < len(chunks) else c[-1]["t"] + 0.9
        t1 = min(t1, c[-1]["t"] + 1.1)
        if any(a <= t0 < b for a, b in hide):
            continue
        parts = []
        for x in c:
            wd = clean(x["w"])
            if not wd:
                continue
            key = wd.strip("!?")
            is_hot = (id(x) in opt) if key in ("A", "B") else key in hot
            col = r"{\c&H0030E8FF&}" if is_hot else r"{\c&H00FFFFFF&}"
            parts.append(col + wd)
        ev.append(f"Dialogue: 0,{ass_time(t0)},{ass_time(t1)},Cap,,0,0,0,,"
                  r"{\fscx116\fscy116\t(0,90,\fscx100\fscy100)}" + " ".join(parts))
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter Display Black,{size},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,1,0,1,7,3,2,60,60,{H - y},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    open(out, "w").write(head + "\n".join(ev) + "\n")


# ---------------- cards ----------------
def rounded(draw, box, r, fill, outline=None, width=0):
    draw.rounded_rectangle(box, r, fill=fill, outline=outline, width=width)


def fit_font(text, maxw, size):
    while size > 30:
        f = ImageFont.truetype(FONT, size)
        if f.getlength(text) <= maxw:
            return f
        size -= 4
    return ImageFont.truetype(FONT, size)


def card(letter, text, color, out, w=960, h=190):
    """a vote card: a big letter badge and the choice, on a dark glass panel"""
    pad = 30
    im = Image.new("RGBA", (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((pad, pad + 10, pad + w, pad + h + 10), 40, fill=(0, 0, 0, 150))
    im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(14)))
    d = ImageDraw.Draw(im)
    rounded(d, (pad, pad, pad + w, pad + h), 40, (18, 20, 26, 225), outline=color + (255,), width=7)
    b = h - 40
    rounded(d, (pad + 20, pad + 20, pad + 20 + b, pad + 20 + b), 30, color + (255,))
    fl = ImageFont.truetype(FONT, 118)
    d.text((pad + 20 + b / 2, pad + 20 + b / 2 + 4), letter, font=fl, fill=(255, 255, 255, 255), anchor="mm")
    lines = text.split("\n")
    ft = fit_font(max(lines, key=len), w - b - 90, 62)
    y0 = pad + h / 2 - (len(lines) - 1) * ft.size * 0.58
    for i, ln in enumerate(lines):
        d.text((pad + 20 + b + 34, y0 + i * ft.size * 1.16), ln, font=ft, fill=(255, 255, 255, 255), anchor="lm")
    im.save(out)


def banner(text, out, color=(255, 214, 0), w=820, h=120):
    pad = 24
    im = Image.new("RGBA", (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    rounded(d, (pad, pad, pad + w, pad + h), h // 2, color + (255,))
    f = fit_font(text, w - 80, 66)
    d.text((pad + w / 2, pad + h / 2 + 3), text, font=f, fill=(15, 15, 15, 255), anchor="mm")
    im.save(out)


def pill(text, out):
    f = ImageFont.truetype(FONT, 40)
    tw = int(f.getlength(text))
    im = Image.new("RGBA", (tw + 64, 76), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    rounded(d, (0, 0, tw + 64, 76), 38, (0, 0, 0, 150))
    d.text((32 + tw / 2, 40), text, font=f, fill=(255, 255, 255, 255), anchor="mm")
    im.save(out)


# ---------------- audio ----------------
def load_mono(path, sr=SR):
    pcm = run_bytes(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"])
    return np.frombuffer(pcm, dtype=np.float32).copy()


def run_bytes(cmd):
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode:
        raise RuntimeError(r.stderr.decode()[-800:])
    return r.stdout


def fadeio(x, fi=0.02, fo=0.08):
    x = x.copy(); a = min(len(x), int(fi * SR)); b = min(len(x), int(fo * SR))
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x


def place(buf, x, t, g):
    i = int(t * SR)
    if i >= len(buf) or i + len(x) <= 0:
        return
    if i < 0:
        x = x[-i:]; i = 0
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += g * x[:n]


def loop_to(x, n, xf=1.0):
    """loop a sound to n samples with crossfades"""
    xf = max(1, min(int(xf * SR), len(x) // 3))
    out = np.zeros(n + len(x), np.float32)
    fin = np.linspace(0, 1, xf, dtype=np.float32)
    i, first = 0, True
    while i < n:
        seg = x.copy()
        if not first:
            seg[:xf] *= fin
        seg[-xf:] *= fin[::-1]
        out[i:i + len(seg)] += seg
        i += len(x) - xf; first = False
    return out[:n]


def mix(spec, B, D):
    n = int(D * SR) + SR
    narr = sf.read(os.path.join(B, "narr.wav"))[0].astype(np.float32)
    narr = resample_poly(narr, 2, 1).astype(np.float32)
    voice = np.zeros(n, np.float32); place(voice, narr, 0, 1.0)
    fx = np.zeros(n, np.float32); bed = np.zeros(n, np.float32)
    # the clip's own sound under its video slots
    for s in spec["segments"]:
        if s["type"] == "video" and s.get("clip_audio", 0) > 0:
            a = load_mono(s["src"])[int(s["in"] * SR):int(s["out"] * SR)]
            f = (s["end"] - s["start"]) / (s["out"] - s["in"])
            if abs(f - 1) > 0.02:
                a = resample_poly(a, int(round(f * 100)), 100).astype(np.float32)
            place(fx, fadeio(a, 0.05, 0.12), s["start"], s["clip_audio"])
    for c in spec.get("sfx", []):
        x = el_sfx(c["text"], c["dur"], tag=c.get("tag", ""))
        place(fx, fadeio(x, c.get("fi", 0.005), c.get("fo", 0.1)), c["t"], c["gain"])
    if spec.get("ambience"):
        a = spec["ambience"]
        x = el_sfx(a["text"], a.get("dur", 20), tag=a.get("tag", ""))
        place(bed, loop_to(x, n), 0, a["gain"])
    if spec.get("music"):
        m = spec["music"]
        x = el_sfx(m["text"], m.get("dur", 20), tag=m.get("tag", ""), influence=m.get("influence", 0.5))
        mus = loop_to(x, n)
        # duck under the voice
        env = np.convolve(np.abs(voice), np.ones(2400) / 2400, mode="same")
        duck = 1.0 - 0.45 * np.clip(env / (env.max() * 0.25 + 1e-9), 0, 1)
        mus *= duck
        for a_, b_ in m.get("drop", []):   # silence the music in these spans
            i, j = int(a_ * SR), int(b_ * SR)
            k = int(0.15 * SR)
            mus[i:j] *= 0
            if i - k > 0: mus[i - k:i] *= np.linspace(1, 0, k)
            if j + k < n: mus[j:j + k] *= np.linspace(0, 1, k)
        place(bed, mus, 0, m["gain"])
    out = 1.0 * voice + fx + bed
    out = out[: int(D * SR)]
    out[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
    peak = np.abs(out).max(); out = out / (peak + 1e-9) * 0.93
    st = np.stack([out, out], 1)
    sf.write(os.path.join(B, "mix.wav"), st, SR)


def build(spec_path):
    spec = json.load(open(spec_path))
    B = os.path.dirname(os.path.abspath(spec_path))
    os.chdir(B)
    os.makedirs("segs", exist_ok=True)
    words = json.load(open("words.json"))
    D = spec.get("duration", words["duration"])
    # video track
    lst = []
    for i, s in enumerate(spec["segments"]):
        d = s["end"] - s["start"]
        o = f"segs/s{i:02d}.mp4"
        (seg_video if s["type"] == "video" else seg_still)(s, o, d)
        lst.append(f"file '{os.path.basename(o)}'")
    open("segs/list.txt", "w").write("\n".join(lst) + "\n")
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "segs/list.txt", "-c", "copy", "segs/cat.mp4"])
    # overlays
    captions(words["words"], set(spec.get("hot", [])), "caps.ass", hide=[tuple(h) for h in spec.get("hide_caps", [])])
    ins = ["-i", "segs/cat.mp4"]
    fc, last = [], "[0:v]"
    for k, o in enumerate(spec.get("overlays", [])):
        if o["kind"] == "card":
            card(o["letter"], o["text"], tuple(o["color"]), f"ov{k}.png")
        elif o["kind"] == "banner":
            banner(o["text"], f"ov{k}.png", tuple(o.get("color", (255, 214, 0))))
        else:
            pill(o["text"], f"ov{k}.png")
        ins += ["-loop", "1", "-framerate", str(FPS), "-t", f"{D:.3f}", "-i", f"ov{k}.png"]
        t0, t1 = o["start"], o["end"]
        # pop in: scale from 70% with a fade, then hold; fade out at the end
        fc.append(f"[{k + 1}:v]format=rgba,fade=in:st={t0:.3f}:d=0.18:alpha=1,fade=out:st={t1 - 0.2:.3f}:d=0.2:alpha=1[o{k}]")
        x = o.get("x", "(W-w)/2")
        fc.append(f"{last}[o{k}]overlay=x='{x}':y={o['y']}:enable='between(t,{t0:.3f},{t1:.3f})'[v{k}]")
        last = f"[v{k}]"
    fc.append(f"{last}ass=caps.ass:fontsdir=/usr/share/fonts/opentype/inter,"
              f"eq=contrast=1.03:saturation=0.94,noise=alls=5:allf=t,vignette=PI/5[vout]")
    mix(spec, B, D)
    out = spec.get("out", "final.mp4")
    run(["ffmpeg", "-v", "error", "-y", *ins, "-i", "mix.wav", "-filter_complex", ";".join(fc),
         "-map", "[vout]", "-map", f"{len(spec.get('overlays', [])) + 1}:a", "-t", f"{D:.3f}",
         "-c:v", "libx264", "-crf", "21", "-maxrate", "9M", "-bufsize", "18M", "-preset", "slow", "-profile:v", "high", "-pix_fmt", "yuv420p",
         "-r", str(FPS), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out])
    print("wrote", os.path.join(B, out))


if __name__ == "__main__":
    build(sys.argv[1])
