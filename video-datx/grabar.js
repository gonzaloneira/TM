// Genera el video cuadro por cuadro: node grabar.js [salida.mp4] [fps]
const {chromium} = require('playwright');
const {spawn} = require('child_process');
const path = require('path');
(async () => {
  const salida = process.argv[2] || 'datx-de-prompt-a-bloque.mp4';
  const fps = +(process.argv[3] || 30);
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 1920, height: 1080}});
  await p.goto('file://' + path.join(__dirname, 'escena.html'));
  await p.evaluate(() => document.fonts.ready);
  const dur = await p.evaluate(() => window.DURACION);
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(fps), '-movflags', '+faststart', salida],
    {stdio: ['pipe', 'ignore', 'inherit']});
  const total = Math.round(dur * fps);
  for (let i = 0; i < total; i++) {
    await p.evaluate(t => render(t), i / fps);
    const buf = await p.screenshot({type: 'jpeg', quality: 95});
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`cuadro ${i}/${total}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await b.close();
  console.log('listo:', salida);
})();
