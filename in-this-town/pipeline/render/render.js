// Usage: node render.js stills t1,t2,...   |   node render.js video <startFrame> <endFrame> <out.mp4>
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const serve = require('./server.js');
(async () => {
  const argv = process.argv.slice(2);
  const epIdx = argv.indexOf('--ep');
  const EP = epIdx >= 0 ? argv.splice(epIdx, 2)[1] : null;
  const szIdx = argv.indexOf('--size');   // e.g. --size 2560x1440 (default: 1080x1920 Shorts)
  const SIZE = szIdx >= 0 ? argv.splice(szIdx, 2)[1].split('x').map(Number) : null;
  const [mode, a, b, outFile] = argv;
  const stillDir = EP ? `ep/${EP}/out/stills` : 'out/stills';
  fs.mkdirSync(stillDir, { recursive: true });
  // a random port; if another render or stills run already has it, try another
  let port, srv;
  for (let i = 0; ; i++) {
    port = 8800 + Math.floor(Math.random() * 400);
    try { srv = await serve(port); break; } catch (e) { if (e.code !== 'EADDRINUSE' || i > 30) throw e; }
  }
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text().slice(0, 300)); });
  await page.goto(`http://127.0.0.1:${port}/index.html?${EP ? `ep=${EP}` : ''}${SIZE ? `&w=${SIZE[0]}&h=${SIZE[1]}` : ''}${process.env.QS ? '&' + process.env.QS : ''}`);
  await page.waitForFunction('window.ready === true', null, { timeout: 60000 });
  const info = await page.evaluate(() => window.init());
  console.log('duration', info.duration, 'shots', info.shots.length);
  const grab = async (T) => {
    const url = await page.evaluate(([t, q]) => window.renderFrame(t, q), [T, mode === 'video' ? 0.95 : 0.9]);
    return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
  };
  if (mode === 'stills') {
    const times = a === 'shots' ? info.shots.map((s, i) => { const e = info.shots[i + 1] ?? info.duration; return +(s + (e - s) * 0.6).toFixed(3); }) : a.split(',').map(Number);
    for (const T of times) {
      const t0 = Date.now();
      fs.writeFileSync(`${stillDir}/s_${T.toFixed(2).padStart(6, '0')}.jpg`, await grab(T));
      console.log('still', T, Date.now() - t0, 'ms');
    }
  } else {
    const fps = info.fps, start = +a, end = Math.min(+b, Math.round(info.duration * fps));
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', String(fps), '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', outFile], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = start; f < end; f++) {
      const buf = await grab(f / fps);
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if ((f - start) % 60 === 0) console.log(`frame ${f}/${end}  ${((Date.now() - t0) / (f - start + 1)).toFixed(0)} ms/frame`);
    }
    ff.stdin.end();
    await new Promise((r) => ff.on('close', r));
    console.log('done', outFile, ((Date.now() - t0) / 1000).toFixed(0), 's');
  }
  await browser.close(); srv.close();
})();
