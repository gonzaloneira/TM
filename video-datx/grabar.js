// Genera el video completo con audio: node grabar.js [salida.mp4] [fps]
// Requiere: Playwright (Chromium), ffmpeg y python3 con numpy.
const {chromium} = require('playwright');
const {spawn, execFileSync} = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
(async () => {
  const salida = process.argv[2] || 'datx-de-prompt-a-bloque.mp4';
  const fps = +(process.argv[3] || 30);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'datx-video-'));
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 1920, height: 1080}});
  await p.goto('file://' + path.join(__dirname, 'escena.html'));
  await p.evaluate(() => document.fonts.ready);
  const ev = await p.evaluate(() => window.EVENTOS);
  fs.writeFileSync(path.join(tmp, 'eventos.json'), JSON.stringify(ev));

  // 1) imagen, cuadro por cuadro
  const mudo = path.join(tmp, 'mudo.mp4');
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(fps), mudo],
    {stdio: ['pipe', 'ignore', 'inherit']});
  const total = Math.round(ev.DUR * fps);
  for (let i = 0; i < total; i++) {
    await p.evaluate(t => render(t), i / fps);
    const buf = await p.screenshot({type: 'jpeg', quality: 95});
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 300 === 0) console.log(`cuadro ${i}/${total}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await b.close();

  // 2) audio: música + efectos, mezcla y normalización para YouTube
  const musica = path.join(tmp, 'musica.wav'), efectos = path.join(tmp, 'efectos.wav');
  execFileSync('python3', [path.join(__dirname, 'audio.py'), path.join(tmp, 'eventos.json'), musica, efectos], {stdio: 'inherit'});

  // 3) unir imagen y sonido
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', mudo, '-i', musica, '-i', efectos, '-filter_complex',
    '[1]aecho=0.8:0.7:60|180:0.25|0.15,volume=0.55[m];[2]aecho=0.8:0.5:40:0.12[e];[m][e]amix=inputs=2:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=11[a]',
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', salida], {stdio: 'inherit'});
  fs.rmSync(tmp, {recursive: true, force: true});
  console.log('listo:', salida);
})();
