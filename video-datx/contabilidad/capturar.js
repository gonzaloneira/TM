// Graba el tablero real "Estado de Resultados" (tablero.html + datos de ejemplo) paso a paso:
// una imagen por estado y las coordenadas de cada clic, para armar el video en remotion/src/contabilidad.
// Uso: node capturar.js   (necesita playwright y ffmpeg)
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const D = __dirname, OUT = path.join(D, '../remotion/public/eerr'), TMP = fs.mkdtempSync('/tmp/eerr-');
const W = 1440, H = 810, K = 1920 / W;
const leer = (n) => fs.readFileSync(path.join(D, n), 'utf8').replace(/^\ufeff/, '');
const csv = (n) => {
  const [h, ...ls] = leer(`datos/${n}.csv`).trim().split(/\r?\n/).map((l) => {
    const r = []; let c = '', q = false;
    for (const x of l) { if (x === '"') q = !q; else if (x === ',' && !q) { r.push(c); c = ''; } else c += x; }
    return [...r, c];
  });
  return ls.map((l) => Object.fromEntries(h.map((k, i) => [k, l[i]])));
};
const m = JSON.parse(leer('manifest.json'));
const adj = Object.fromEntries(m.adjuntos.map((a) => [a.nombre, {columnas: [], filas: csv(a.nombre), truncado: false}]));
const boot = {token: 'x', marca: {}, textos: m.textos, adjuntos: m.adjuntos, preferencias: {}, consultas: {}, acciones: {}, correos: {}, api: '/api'};
const js = (s) => s.replace(/<\/script/g, '<\\/script');
const html = `<!doctype html><html lang="es" data-tema="claro"><head><meta charset="utf-8"><style>${leer('runtime/lib/tom-select.min.css')}</style><style>${leer('runtime/lib/vanilla-calendar.min.css')}</style><style>${leer('runtime/datx.css')}</style>
<style>:root{--dx-primario:#0f766e;--dx-fuente:Inter,sans-serif}*{caret-color:transparent}
/* El tablero usa un gris muy claro en el buscador y las fechas (12 %): en video se pierde contra el blanco, así que se refuerza. */
.herr .dx-input{background-color:#D9DEE5!important}.herr .dx-input:not(:focus){box-shadow:inset 0 0 0 1px #B9C2CE!important}.herr .dx-input::placeholder{color:#55637A!important}::-webkit-scrollbar{width:0;height:0}</style>
<script>window.__DATX__=${js(JSON.stringify(boot))};window.fetch=async(u,o)=>{const b=JSON.parse(o&&o.body||'{}');const r=/adjunto/.test(u)?window.__ADJ__[b.nombre]:{ok:true};return new Response(JSON.stringify(r),{status:200,headers:{'content-type':'application/json'}})};window.__ADJ__=${js(JSON.stringify(adj))}</script>
<script>${js(leer('runtime/lib/tom-select.min.js'))}</script><script>${js(leer('runtime/lib/vanilla-calendar.min.js'))}</script><script>${js(leer('runtime/datx.js'))}</script></head><body>${leer('tablero.html')}</body></html>`;

(async () => {
  const br = await chromium.launch();
  const pg = await br.newPage({viewport: {width: W, height: H}, deviceScaleFactor: 3840 / W});
  pg.on('pageerror', (e) => console.log('ERROR', e.message));
  await pg.setContent(html);
  await pg.waitForSelector('.mz .imp');
  const puntos = {}, estados = [];
  const foto = async (n) => {
    await pg.waitForTimeout(350);
    await pg.screenshot({path: `${TMP}/${n}.png`});
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `${TMP}/${n}.png`, '-q:v', '2', '-pix_fmt', 'yuvj444p', path.join(OUT, n + '.jpg')]);
    estados.push(n);
  };
  const punto = async (n, loc, dx = 0.5) => {
    const b = await loc.boundingBox();
    puntos[n] = [Math.round((b.x + b.width * dx) * K), Math.round((b.y + b.height / 2) * K)];
  };
  // Pasa el mouse por encima (foto con el resaltado) y hace clic.
  const clic = async (n, loc, dx) => { await punto(n, loc, dx); await loc.hover(); await foto(n + '-hover'); await loc.click(); };
  await pg.mouse.move(2, 2);
  await foto('00-anual');
  // Página entera, para bajar hasta el resultado final.
  await pg.screenshot({path: `${TMP}/larga.png`, fullPage: true});
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `${TMP}/larga.png`, '-q:v', '2', '-pix_fmt', 'yuvj444p', path.join(OUT, '00-larga.jpg')]);
  puntos.alto = [0, Math.round((await pg.evaluate(() => document.documentElement.scrollHeight)) * K)];
  await clic('periodo', pg.locator('.per'));
  await foto('01-meses');
  await clic('ninguno', pg.locator('.pop [data-q="0"]'));
  await foto('02-ninguno');
  for (const [i, x] of [['abr', 'abr-26'], ['may', 'may-26'], ['jun', 'jun-26']]) {
    const l = pg.locator('.ops[data-v=m] label', {hasText: x});
    await punto(i, l, 0.15); await l.hover(); await l.click(); await foto('03-' + i);
  }
  await pg.mouse.move(2, 400); await pg.mouse.down(); await pg.mouse.up();
  await foto('04-trimestre');
  await clic('usd', pg.locator('#f_moneda [data-m=USD]'));
  await foto('05-usd');
  await clic('ars', pg.locator('#f_moneda [data-m=ARS]'));
  await pg.mouse.move(2, 400);
  await foto('06-ars');
  await clic('importe', pg.locator('.mz .imp').first(), 0.8);
  await pg.mouse.move(2, 400);
  await foto('07-mayor');
  await punto('agrupar', pg.locator('.agr .ts-control'));
  await pg.locator('.agr .ts-control').click();
  await foto('08-menu');
  const op = pg.locator('.agr [role=option]', {hasText: 'Tercero'});
  await punto('tercero', op, 0.3); await op.hover(); await foto('08-tercero-hover'); await op.click();
  await pg.mouse.move(2, 400);
  await foto('09-agrupado');
  await punto('buscar', pg.locator('.bus input'), 0.3);
  await pg.locator('.bus input').click(); await foto('10-buscar-0');
  for (let i = 1; i <= 5; i++) { await pg.locator('.bus input').fill('gamma'.slice(0, i)); await foto('10-buscar-' + i); }
  console.log(await pg.locator('.mv tbody').innerText().then((x) => x.slice(0, 700)), await pg.locator('.mv tfoot').innerText());
  await clic('asiento', pg.locator('.mv .as').first());
  await pg.mouse.move(2, 400);
  await foto('11-asiento');
  console.log(await pg.locator('.vent').last().innerText());
  fs.writeFileSync(path.join(D, '../remotion/src/contabilidad/puntos.json'), JSON.stringify(puntos, null, 1));
  console.log(puntos, estados.length);
  await br.close();
})();
