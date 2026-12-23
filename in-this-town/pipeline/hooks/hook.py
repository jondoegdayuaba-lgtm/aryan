"""Put a flash-forward hook on the front of a finished Short.

The first second decides whether people swipe away (TikTok's retention for Parts 11-16: 23-49% of viewers gone after
1 s). So the video opens on its best moment (picture and sound) with a big two-line hook, rewinds in a blur with a tape
rewind sound, and then plays from the start as before.

Usage: python3 hooks/hook.py in.mp4 out.mp4 AT DUR "LINE ONE|LINE TWO" [YPOS]
  AT, DUR: the moment to open on, in seconds of in.mp4.
  YPOS: where the text starts, as a fraction of the height (default 0.17; 0.55 keeps a face at the top clear).
"""
import os, subprocess, sys, tempfile, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, '..', 'render', 'assets', 'Montserrat.ttf')
W, H, SR = 1080, 1920, 48000
REW = 0.42   # the rewind, seconds


def font(size):
    f = ImageFont.truetype(FONT, size)
    try:
        f.set_variation_by_name('Black')
    except Exception:
        pass
    return f


def text_png(lines, path, ypos=0.17):
    """two lines: white, then yellow; a thick black outline and a soft shadow (in the top third, unless a face is there)"""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    y = int(H * ypos)
    layers = []
    for i, line in enumerate(lines):
        size = 118
        while True:
            f = font(size)
            box = f.getbbox(line, stroke_width=14)
            if box[2] - box[0] <= W - 90 or size <= 60:
                break
            size -= 4
        layers.append((line, f, box, (255, 255, 255) if i == 0 else (255, 214, 64)))
    shadow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d, ds = ImageDraw.Draw(im), ImageDraw.Draw(shadow)
    for line, f, box, col in layers:
        x = (W - (box[2] - box[0])) // 2 - box[0]
        ds.text((x + 8, y + 12), line, font=f, fill=(0, 0, 0, 150), stroke_width=14, stroke_fill=(0, 0, 0, 150))
        d.text((x, y), line, font=f, fill=col + (255,), stroke_width=14, stroke_fill=(0, 0, 0, 255))
        y += (box[3] - box[1]) + 18
    shadow = shadow.filter(ImageFilter.GaussianBlur(10))
    Image.alpha_composite(shadow, im).save(path)


def rewind_wav(path, d=REW):
    """a tape rewind: a squealing chirp that sweeps up, over a fast flutter of noise"""
    n = int(d * SR); t = np.arange(n) / SR; u = t / d
    f = 300 + 2600 * u ** 1.5
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = 0.35 * np.sign(np.sin(ph)) * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * t))
    r = np.random.default_rng(1).standard_normal(n)
    k = np.ones(8) / 8
    x += 0.45 * np.convolve(r, k, 'same') * (0.5 + 0.5 * np.sin(2 * np.pi * 55 * t))
    env = np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.06)
    x = 0.32 * x * env / (np.abs(x).max() + 1e-9)
    st = np.stack([x, x], 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st, -1, 1) * 32767).astype('<i2').tobytes())


def main():
    src, out, at, dur, text = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
    ypos = float(sys.argv[6]) if len(sys.argv) > 6 else 0.17
    tmp = tempfile.mkdtemp()
    png, wav = os.path.join(tmp, 'hook.png'), os.path.join(tmp, 'rew.wav')
    text_png(text.split('|'), png, ypos)
    rewind_wav(wav)
    e = at + dur
    sp = dur / REW
    fc = (
        f"[3:v]trim=0:{dur},setpts=PTS-STARTPTS,split[h0][r0];"
        # the hook: the text pops in (scale 1.25 -> 1 over 0.12 s)
        f"[2:v]format=rgba,split[t0][t1];"
        f"[t0]scale=w='iw*(1+0.25*max(0,1-t/0.12))':h='ih*(1+0.25*max(0,1-t/0.12))':eval=frame[tp];"
        f"[h0][tp]overlay=x='(W-w)/2':y='(H-h)/2':shortest=1:eval=frame,format=yuv420p[h];"
        # the rewind: the same moment backwards, fast, blurred and washed out, the text fading away
        f"[r0]reverse,setpts=PTS/{sp:.4f},fps=30,boxblur=6:1,eq=saturation=0.5:brightness=0.06,"
        f"noise=alls=18:allf=t[rb];"
        f"[t1]fade=t=out:st=0:d={REW}:alpha=1[tf];"
        f"[rb][tf]overlay=0:0:shortest=1,format=yuv420p,trim=0:{REW},setpts=PTS-STARTPTS[r];"
        f"[0:v]setpts=PTS-STARTPTS,format=yuv420p[m];"
        f"[3:a]atrim=0:{dur},asetpts=PTS-STARTPTS,afade=t=out:st={dur - 0.08}:d=0.08[ha];"
        f"[1:a]aresample=48000,aformat=channel_layouts=stereo[ra];"
        f"[0:a]asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.03[ma];"
        f"[h][ha][r][ra][m][ma]concat=n=3:v=1:a=1[v][a]"
    )
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', src, '-i', wav, '-loop', '1', '-framerate', '30', '-t', str(dur + 1), '-i', png,
           # the hook moment as its own input, so ffmpeg never has to hold the whole video up to it in memory
           '-ss', f'{at:.3f}', '-t', f'{dur + 0.3:.3f}', '-i', src,
           '-filter_complex', fc, '-map', '[v]', '-map', '[a]', '-r', '30',
           '-c:v', 'libx264', '-preset', 'fast', '-crf', '17', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
           '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', out]
    subprocess.run(cmd, check=True)


if __name__ == '__main__':
    main()
