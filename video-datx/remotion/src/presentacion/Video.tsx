import React from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Easing, interpolateColors, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {LOGO_DEFS} from '../logo';
import {einout, eout, lerp, p} from '../tiempo';
import {C, MODS, MONO, onda, Persona, VERSIONES} from './Laminas';

/** "Todo empezó con una planilla": una sola toma de 79,5 s. Todos los tiempos, en segundos. */
export const DUR_PRESENTACION = 79.5 * 30;
const T = {
  tabla: 5.8, columnas: [0, 0, 13.0, 15.3, 17.1, 18.7], versiones: 22.2, vuelve: 29.8, borra: 32.7, lineas: 36.2,
  ordena: 43.1, barras: 50.0, cambia: 52.8, tarjetas: 55.4, junta: 60.4, permisos: 65.2, oscuro: 70.2, logo: 74.2,
};
const back = Easing.out(Easing.back(1.3));

/* ---------- Texto ---------- */

type Fr = {a: string; b?: string; t0: number; t1: number; tb?: number; color?: string; centro?: number; clara?: boolean; tiempos?: number[]};
const FRASES: Fr[] = [
  {a: 'Todo empezó con una planilla.', t0: 2.3, t1: 5.8, centro: 760},
  {a: 'Era simple.', b: 'Y funcionaba.', t0: 7.0, tb: 8.4, t1: 12.1},
  {a: 'Después le sumamos los pedidos.', b: 'Las aprobaciones. El presupuesto. Los clientes.', t0: 12.4, tb: 15.2, t1: 22.0, color: C.tinta, tiempos: [15.2, 15.3, 17.0, 17.1, 18.6, 18.7]},
  {a: 'Hoy hay siete versiones.', b: 'Y nadie sabe cuál es la última.', t0: 23.0, tb: 26.2, t1: 29.7, color: C.rojo},
  {a: 'Y todo depende de que nadie', b: 'borre una fila.', t0: 30.3, tb: 31.5, t1: 36.1, color: C.rojo},
  {a: 'No es culpa de la planilla.', b: 'Le pedimos el trabajo de un sistema.', t0: 37.0, tb: 39.3, t1: 42.9, color: C.tinta},
  {a: 'Con datx creás las herramientas', b: 'que tu empresa necesita.', t0: 43.5, tb: 44.4, t1: 47.1},
  {a: 'Con IA y sin programar.', t0: 47.4, t1: 49.9},
  {a: 'Tableros conectados a tu sistema de gestión,', b: 'siempre actualizados.', t0: 50.5, tb: 52.3, t1: 55.3},
  {a: 'Aplicaciones para los procesos', b: 'entre personas y áreas.', t0: 55.8, tb: 56.7, t1: 60.2},
  {a: 'Todo en un mismo lugar.', b: 'Cada herramienta que armás, se suma.', t0: 60.8, tb: 62.4, t1: 65.1},
  {a: 'Y cada uno ve y carga', b: 'solo lo que le corresponde.', t0: 65.6, tb: 66.7, t1: 70.1},
  {a: '¿Qué herramienta le falta', b: 'a tu empresa?', t0: 70.9, tb: 71.7, t1: 74.1, centro: 640, clara: true, color: C.menta},
];

const Linea: React.FC<{texto: string; t: number; t0: number; tiempos?: number[]}> = ({texto, t, t0, tiempos}) => (
  <>
    {texto.split(' ').map((w, i) => {
      const k = p(t, tiempos?.[i] ?? t0 + i * 0.075, (tiempos?.[i] ?? t0 + i * 0.075) + 0.55, eout);
      return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: k, translate: `0 ${30 * (1 - k)}px`}}>{w + ' '}</span>;
    })}
  </>
);
const Frases: React.FC<{t: number}> = ({t}) => (
  <>
    {FRASES.map((f) => {
      if (t < f.t0 || t > f.t1 + 0.4) return null;
      const k = 1 - p(t, f.t1, f.t1 + 0.35, einout);
      return (
        <div
          key={f.a}
          style={{
            position: 'absolute', left: f.centro ? 0 : 140, width: f.centro ? 1920 : 1780, top: f.centro ? f.centro - 88 : f.b ? 812 : 862, textAlign: f.centro ? 'center' : 'left',
            fontSize: f.centro ? 92 : 76, lineHeight: f.centro ? '106px' : '90px', fontWeight: 800, letterSpacing: '-0.03em', color: f.clara ? '#ECF4F3' : C.tinta, opacity: k, translate: `0 ${-16 * (1 - k)}px`, whiteSpace: 'nowrap',
          }}
        >
          <div><Linea texto={f.a} t={t} t0={f.t0} /></div>
          {f.b && <div style={{color: f.color ?? C.verde}}><Linea texto={f.b} t={t} t0={f.tb!} tiempos={f.tiempos} /></div>}
        </div>
      );
    })}
  </>
);

/* ---------- La planilla ---------- */

const [X0, Y0, W, H] = [140, 90, 273, 82];
const COLS = ['Zona', 'Importe', 'Pedido', 'Aprobado', 'Presupuesto', 'Cliente'];
const BORRADA = 3;
const FILAS = [
  ['Norte', '184.200', '1047', 'Sí', '190.000', 'Casa Ruiz'],
  ['Centro', '232.650', '1048', 'Sí', '220.000', 'Electro Sur'],
  ['Cuyo', '161.900', '1049', 'No', '175.000', 'Hogar Plus'],
  ['Litoral', '255.500', '1050', 'Sí', '260.000', 'Luz del Sur'],
  ['Pampa', '147.300', '1051', 'Sí', '150.000', 'Grupo Paz'],
  ['Sur', '302.950', '1052', 'No', '285.000', 'Insumos SA'],
  ['Total', '1.284.500', '', '', '1.280.000', ''],
];
/** Celdas que se rompen y cuántos segundos después de borrar la fila. */
const ROTAS: Record<string, number> = {'6-1': 0.35, '4-1': 0.6, '6-4': 0.75, '2-4': 0.9, '5-1': 1.0, '4-4': 1.15, '5-4': 1.3, '4-5': 1.45, '2-2': 1.55, '5-5': 1.65, '4-2': 1.75, '1-4': 1.85, '2-5': 1.95, '5-2': 2.05, '1-1': 2.15};

const TablaUI: React.FC<{t: number}> = ({t}) => {
  // Cada columna nueva se abre desde ancho 0; la columna 0 y la 1 son la planilla original.
  const kc = COLS.map((_, i) => (i < 2 ? 1 : p(t, T.columnas[i], T.columnas[i] + 0.75, eout)));
  const resto = p(t, T.tabla, T.tabla + 1.1, einout); // todo menos la primera celda
  const limpia = 1 - p(t, T.lineas, T.lineas + 0.8, einout); // se va el contenido y quedan las líneas
  const vibra = t > T.borra && t < T.borra + 0.35 ? Math.sin(t * 90) * 5 * (1 - (t - T.borra) / 0.35) : 0;
  let x = X0;
  const xs = kc.map((k) => { const r = x; x += W * k; return r; });
  const ancho = x - X0;
  const marca = p(t, T.borra - 0.75, T.borra - 0.55, eout);
  const kb = p(t, T.borra, T.borra + 0.25, einout);
  const escribe = Math.floor(p(t, 1.1, 1.9) * 9 + 0.001);
  return (
    <g transform={`translate(${vibra} 0)`}>
      <rect x={X0} y={Y0} width={ancho} height={H} fill={C.suave} opacity={resto * limpia} />
      {COLS.map((c, i) => kc[i] > 0 && (
        <g key={c} opacity={kc[i] * resto * limpia}>
          <text x={i ? xs[i] + W * kc[i] - 26 : xs[i] + 26} y={Y0 + 53} fontSize={32} fontWeight={700} fill={C.tinta} textAnchor={i ? 'end' : 'start'}>{c}</text>
        </g>
      ))}
      {FILAS.map((f, r) => f.map((v, c) => {
        if (kc[c] <= 0) return null;
        const primera = r === 6 && c === 1;
        const y = Y0 + (r + 1) * H;
        const roto = ROTAS[`${r}-${c}`];
        const kr = roto === undefined ? 0 : p(t, T.borra + roto, T.borra + roto + 0.15) * limpia;
        const borrada = r === BORRADA;
        const base = primera ? p(t, 0.3, 0.9, eout) : resto;
        return (
          <g key={r + '-' + c} opacity={base}>
            <rect x={xs[c]} y={y} width={W * kc[c]} height={H} fill={borrada ? interpolateColors(marca, [0, 1], ['#ffffff', C.rosa]) : '#fff'} opacity={borrada ? (1 - kb) * limpia : limpia} />
            {kr > 0 && <rect x={xs[c]} y={y} width={W} height={H} fill={C.rosa} opacity={kr} />}
            <text
              x={c ? xs[c] + W * kc[c] - 26 : xs[c] + 26} y={y + 53 - (borrada ? 14 * kb : 0)} fontSize={c === 5 ? 30 : 32} fontFamily={c && c < 5 ? MONO : undefined} fontWeight={r === 6 ? 800 : c && c < 5 ? 500 : 600}
              fill={kr > 0.5 ? C.rojo : C.tinta} textAnchor={c ? 'end' : 'start'} opacity={p(kc[c], 0.5, 1) * limpia * (borrada ? 1 - kb : 1)}
            >
              {kr > 0.5 ? '#¡REF!' : primera && t < 2 ? v.slice(0, escribe) : v}
            </text>
          </g>
        );
      }))}
      <g stroke={C.linea} strokeWidth={3} opacity={resto}>
        {Array.from({length: 9}, (_, i) => <path key={i} d={`M${X0} ${Y0 + i * H} h${ancho}`} />)}
        {xs.map((v, i) => kc[i] > 0 && <path key={i} d={`M${v} ${Y0} v${8 * H}`} />)}
        <path d={`M${x} ${Y0} v${8 * H}`} />
      </g>
      {kb > 0 && limpia > 0 && <rect x={X0} y={Y0 + (BORRADA + 1) * H} width={ancho} height={H} fill={C.fondo} stroke={C.rojo} strokeWidth={5} strokeDasharray="16 14" opacity={kb * limpia} />}
      {/* Celda seleccionada: el motivo del video */}
      {(() => {
        const [cx, cy] = [X0 + W, Y0 + 7 * H];
        const dib = p(t, 0.2, 1.0, einout);
        const vis = 1 - p(t, T.columnas[2] - 0.6, T.columnas[2] - 0.2);
        return vis > 0 && (
          <g opacity={vis}>
            <rect x={cx} y={cy} width={W} height={H} fill="none" stroke={C.verde} strokeWidth={4.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - dib} />
            <rect x={cx + W - 6} y={cy + H - 6} width={12} height={12} fill={C.verde} stroke="#fff" strokeWidth={3} opacity={p(t, 1.0, 1.2)} />
          </g>
        );
      })()}
    </g>
  );
};

/** Cámara sobre la planilla: primera celda → tabla chica → tabla completa → una de las versiones → de vuelta. */
const Tabla: React.FC<{t: number}> = ({t}) => {
  if (t > T.lineas + 1.2 || (t > T.versiones + 0.9 && t < T.vuelve - 0.05)) return null;
  const aleja = p(t, T.tabla - 0.2, T.tabla + 1.5, einout);
  const abre = p(t, T.columnas[2], T.columnas[5] + 0.8, einout);
  let s = lerp(2.15, 1.0, aleja);
  let fx = lerp(X0 + 1.5 * W, X0 + W, aleja);
  const fy = lerp(Y0 + 7.5 * H, 418, aleja);
  fx = lerp(fx, 960 - 1, abre);
  let [cx, cy] = [960, lerp(430, 418, aleja)];
  let op = 1;
  // Hacia el primer archivo de la pila y, al volver, desde el último.
  const ida = p(t, T.versiones, T.versiones + 0.75, einout);
  const vta = 1 - p(t, T.vuelve, T.vuelve + 0.85, einout);
  const k = t < T.vuelve - 0.05 ? ida : vta;
  if (k > 0) {
    const i = t < T.vuelve - 0.05 ? 0 : 6;
    s = lerp(s, 890 / (6 * W), k);
    cx = lerp(cx, 510 + i * 62 + 445, k);
    cy = lerp(cy, i ? 560 : 44 + (656 * 890) / (6 * W) / 2, k);
    op = 1 - p(k, 0.72, 1);
  }
  return <g opacity={op} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-fx} ${-fy})`}><TablaUI t={t} /></g>;
};

/* ---------- Siete versiones ---------- */

export const tVersion = (i: number) => T.versiones + 0.5 + (i === 0 ? 0 : 0.55 + (i - 1) * 0.42 - (i - 1) * (i - 2) * 0.014);
const Versiones: React.FC<{t: number; fps: number; frame: number}> = ({t, fps, frame}) => {
  if (t < T.versiones || t > T.vuelve + 0.7) return null;
  const sale = p(t, T.vuelve, T.vuelve + 0.5, einout);
  return (
    <g>
      {VERSIONES.map(([n, v], i) => {
        const k = i === 0 ? p(t, tVersion(0), tVersion(0) + 0.3) : spring({frame: frame - tVersion(i) * fps, fps, config: {damping: 17, stiffness: 170}});
        if (k <= 0) return null;
        const ult = i === 6;
        const x = 510 + (i - (i ? 1 - k : 0)) * 62;
        const y = 44 + (i - (i ? 1 - k : 0)) * 89;
        const duda = p(t, 26.2, 26.6);
        return (
          <g key={n} opacity={Math.min(1, k * 1.6) * (1 - sale)} transform={`translate(${-60 * sale * (6 - i) * 0.3} 0)`}>
            <rect x={x} y={y} width={890} height={ult ? 184 : 260} fill="#fff" stroke={C.tinta} strokeWidth={4} />
            {ult && <rect x={x + 2} y={y + 2} width={886} height={88} fill="#E3F6EE" />}
            <text x={x + 32} y={y + 58} fontSize={36} fontWeight={700} fill={C.tinta}>{n}</text>
            <text x={x + 858} y={y + 59} fontSize={40} fontFamily={MONO} fontWeight={500} fill={interpolateColors(duda, [0, 1], [C.tinta, C.rojo])} textAnchor="end">{v}</text>
            <path d={`M${x} ${y + 92} h890`} stroke={C.linea} strokeWidth={3} />
            {ult && [1, 2, 3].map((j) => <path key={j} d={`M${x + j * 222} ${y + 92} v90`} stroke={C.linea} strokeWidth={3} />)}
            {ult && ['Norte', '412.300', 'Sur', '897.770'].map((s, j) => <text key={j} x={x + j * 222 + (j % 2 ? 196 : 26)} y={y + 149} fontSize={32} fontFamily={j % 2 ? MONO : undefined} fontWeight={j % 2 ? 500 : 600} fill={C.gris} textAnchor={j % 2 ? 'end' : 'start'}>{s}</text>)}
          </g>
        );
      })}
    </g>
  );
};

/* ---------- Las líneas: se aflojan y se ordenan ---------- */

const Lineas: React.FC<{t: number}> = ({t}) => {
  if (t < T.lineas || t > T.tarjetas + 0.6) return null;
  const amp = p(t, T.lineas + 0.4, T.lineas + 3.2, einout);
  const frente = lerp(-300, 2700, p(t, T.ordena, T.ordena + 3.3, Easing.inOut(Easing.quad)));
  const ext = p(t, T.lineas + 0.2, T.lineas + 1.6, einout) * (1 - p(t, T.barras - 0.5, T.barras + 0.4, einout));
  const medias = p(t, T.lineas + 0.3, T.lineas + 1.8);
  const vert = 1 - p(t, T.barras - 0.5, T.barras + 0.2);
  const apaga = p(t, T.barras - 0.5, T.barras + 0.3);
  const sale = 1 - p(t, T.tarjetas - 0.2, T.tarjetas + 0.3);
  const flojo = (x: number) => amp * (1 - einout(Math.min(1, Math.max(0, (frente - x) / 620))));
  const vaiven = (i: number) => 1 + 0.18 * Math.sin(t * 1.1 + i);
  const camino = (pts: [number, number][]) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
  const [xa, xb] = [lerp(X0, -10, ext), lerp(X0 + 6 * W, 1930, ext)];
  const verde = interpolateColors(apaga, [0, 1], [C.menta, C.linea]);
  const g = (v: number) => Math.min(1, Math.max(0, v / 1920));
  // Mientras se lee "Con IA y sin programar", una ola enciende las celdas: la grilla ya funciona.
  const celdas = t > T.ordena + 3 && t < T.barras + 0.2 ? Array.from({length: 14 * 8}, (_, n) => {
    const [cx, cy] = [n % 14, Math.floor(n / 14)];
    const u = t - (T.ordena + 3.2) - cx * 0.13 - cy * 0.09;
    const o = u > 0 && u < 1.1 ? Math.sin((Math.PI * u) / 1.1) * (0.12 + 0.5 * random('c' + n) ** 2) : 0;
    return o > 0 ? <rect key={n} x={X0 + (cx - 1) * (W / 2)} y={Y0 + cy * H} width={W / 2} height={H} fill={n % 5 === 0 ? C.lima : C.menta} stroke="none" opacity={o} /> : null;
  }) : null;
  return (
    <g fill="none" strokeWidth={lerp(3, 5.5, p(t, T.lineas, T.lineas + 1.5) * (1 - apaga))} strokeLinejoin="round" stroke="url(#frente)" opacity={sale}>
      <defs>
        <linearGradient id="frente" gradientUnits="userSpaceOnUse" x1={0} x2={1920} y1={0} y2={0}>
          <stop offset={g(frente - 500)} stopColor={frente > 0 ? verde : C.linea} />
          <stop offset={g(frente)} stopColor={frente > 2420 ? verde : C.linea} />
        </linearGradient>
      </defs>
      {celdas}
      {Array.from({length: 9}, (_, i) => (
        <path key={i} d={camino(Array.from({length: 61}, (_, k) => { const x = lerp(xa, xb, k / 60); return [x, Y0 + i * H + onda(i, x, 'h') * flojo(x) * vaiven(i)]; }))} />
      ))}
      {Array.from({length: 13}, (_, j) => {
        const x = X0 + (j * W) / 2;
        return <path key={'v' + j} opacity={(j % 2 ? medias : 1) * vert} d={camino(Array.from({length: 33}, (_, k) => { const y = Y0 + (k / 32) * 8 * H; return [x + onda(j + 20, y * 1.3, 'v') * flojo(x) * vaiven(j), y]; }))} />;
      })}
    </g>
  );
};

/* ---------- Tablero: los números se vuelven barras ---------- */

const ALT = [[250, 330], [340, 365], [300, 430], [430, 455], [390, 520], [545, 615]];
const Barras: React.FC<{t: number}> = ({t}) => {
  if (t < T.barras - 0.3 || t > T.tarjetas + 0.6) return null;
  const base = Y0 + 8 * H;
  const sale = p(t, T.tarjetas - 0.15, T.tarjetas + 0.4, einout);
  return (
    <g>
      {ALT.map(([a, b], i) => {
        const cx = X0 + (i + 0.5) * W;
        const sube = p(t, T.barras + 0.6 + i * 0.1, T.barras + 1.6 + i * 0.1, eout);
        const cambia = p(t, T.cambia + i * 0.07, T.cambia + 0.9 + i * 0.07, einout);
        const h = lerp(a, b, cambia) * sube * (1 - sale);
        return (
          <g key={i}>
            {FILAS.map((_, r) => {
              const y = Y0 + (r + 1) * H + 53;
              const kn = p(t, T.barras - 0.2 + r * 0.04 + i * 0.03, T.barras + 0.2 + r * 0.04 + i * 0.03) * (1 - p(t, T.barras + 0.65 + i * 0.1, T.barras + 1.15 + i * 0.1));
              return kn > 0 && <text key={r} x={cx} y={y - 40 * p(t, T.barras + 0.5, T.barras + 1.2, einout)} fontSize={32} fontFamily={MONO} fontWeight={500} fill={C.verde} opacity={kn} textAnchor="middle">{`${100 + ((i * 97 + r * 61) % 240)}.${String((i * 370 + r * 230) % 1000).padStart(3, '0')}`}</text>;
            })}
            <rect x={cx - 86} y={base - h} width={172} height={Math.max(0, h)} fill={i === 5 ? C.menta : C.verde} opacity={i === 5 ? 1 : 0.4 + i * 0.1} />
            {cambia > 0 && cambia < 1 && <path d={`M${cx - 86} ${base - h} h172`} stroke={C.lima} strokeWidth={9} opacity={Math.sin(Math.PI * cambia)} />}
          </g>
        );
      })}
      <path d={`M${X0} ${base} h${6 * W}`} stroke={C.tinta} strokeWidth={5} opacity={p(t, T.barras + 0.4, T.barras + 0.9) * (1 - sale)} />
    </g>
  );
};

/* ---------- Aplicación: tarjetas que pasan de un área a otra ---------- */

const CARR = [{n: 'Ventas', e: 'Cargado', f: C.menta}, {n: 'Gerencia', e: 'Aprobado', f: '#A8EADF'}, {n: 'Depósito', e: 'Despachado', f: C.lima}];
/** [pedido, cliente, aparece, pasa a la 2.ª, pasa a la 3.ª] */
const TARJ: [string, string, number, number, number][] = [['Pedido 1050', 'Luz del Sur', 0.5, 1.2, 2.4], ['Pedido 1051', 'Grupo Paz', 0.8, 2.0, 3.4], ['Pedido 1052', 'Insumos SA', 1.1, 3.0, 99]];
const Tarjetas: React.FC<{t: number}> = ({t}) => {
  const u = t - T.tarjetas;
  if (u < 0 || t > T.junta + 0.82) return null;
  const k = p(t, T.junta, T.junta + 0.8, einout);
  const AC = 6 * W / 3;
  return (
    <g transform={`translate(${lerp(0, 690 - X0 * 0.33, k)} ${lerp(0, 90 - Y0 * 0.33, k)}) scale(${lerp(1, 0.33, k)})`}>
      {CARR.map((c, i) => {
        const e = p(u, 0.1 + i * 0.12, 0.7 + i * 0.12, eout);
        return (
          <g key={c.n} opacity={e} transform={`translate(${X0 + i * AC} ${Y0 + 24 * (1 - e)})`}>
            <rect x={8} width={AC - 16} height={8 * H} fill="#fff" stroke={C.linea} strokeWidth={4} />
            <Persona x={64} y={62} f={c.f} l={c.n[0]} />
            <text x={108} y={77} fontSize={42} fontWeight={800} fill={C.tinta} letterSpacing="-0.02em">{c.n}</text>
            <path d={`M8 122 h${AC - 16}`} stroke={C.linea} strokeWidth={4} />
          </g>
        );
      })}
      {TARJ.map(([n, cl, a, b, c], i) => {
        const e = p(u, a, a + 0.4, back);
        const m1 = p(u, b, b + 0.6, einout);
        const m2 = p(u, c, c + 0.6, einout);
        const est = CARR[m2 > 0.5 ? 2 : m1 > 0.5 ? 1 : 0];
        const alza = Math.sin(Math.PI * m1) + Math.sin(Math.PI * m2);
        return (
          <g key={n} opacity={Math.min(1, e)} transform={`translate(${X0 + 36 + (m1 + m2) * AC} ${Y0 + 156 + i * 162 - 10 * alza}) scale(${0.94 + 0.06 * e})`}>
            <rect x={6} y={8 + 10 * alza} width={AC - 72} height={134} fill={C.tinta} opacity={0.07 + 0.06 * alza} />
            <rect width={AC - 72} height={134} fill="#fff" stroke={C.tinta} strokeWidth={4} />
            <rect width={12} height={134} fill={est.f} />
            <text x={38} y={56} fontSize={34} fontWeight={800} fill={C.tinta}>{n}</text>
            <text x={38} y={102} fontSize={29} fontWeight={600} fill={C.gris}>{cl}</text>
            <rect x={AC - 72 - 212} y={42} width={190} height={50} rx={25} fill={est.f} />
            <text x={AC - 72 - 117} y={76} fontSize={26} fontWeight={700} fill={C.oscuro} textAnchor="middle">{est.e}</text>
          </g>
        );
      })}
    </g>
  );
};

/* ---------- Todo junto, y cada uno lo suyo ---------- */

const Mod: React.FC<{i: number; on: number}> = ({i, on}) => (
  <g>
    <rect width={540} height={310} fill="#fff" stroke={C.linea} strokeWidth={4} />
    <text x={40} y={66} fontSize={36} fontWeight={800} fill={C.tinta} letterSpacing="-0.01em">{MODS[i].n}</text>
    {MODS[i].dib}
    {on < 1 && <rect x={2} y={2} width={536} height={306} fill="#E9EFEC" opacity={1 - on} />}
  </g>
);
const Junto: React.FC<{t: number}> = ({t}) => {
  if (t < T.junta || t > T.permisos + 0.7) return null;
  const sale = p(t, T.permisos, T.permisos + 0.5, einout);
  const s = lerp(1, 0.9, sale) * lerp(1.06, 1, p(t, T.junta, T.junta + 2.6, eout));
  return (
    <g opacity={1 - sale} transform={`translate(960 400) scale(${s}) translate(-960 -400)`}>
      <g transform="translate(150 90)">
        {[1, 0, 2, 4, 3, 5].map((i, o) => {
          const a = T.junta + (o === 0 ? 0.45 : 0.7 + o * 0.2);
          const k = p(t, a, a + (o === 0 ? 0.3 : 0.55), o === 0 ? einout : eout);
          const [dx, dy] = [((i % 3) - 1) * 70 * (1 - k), (i < 3 ? -1 : 1) * 50 * (1 - k)];
          return k > 0 && <g key={i} opacity={k} transform={`translate(${(i % 3) * 540 + dx} ${Math.floor(i / 3) * 310 + (o ? dy : 0)})`}><Mod i={i} on={1} /></g>;
        })}
        <rect width={1620} height={620} fill="none" stroke={C.verde} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p(t, T.junta + 1.9, T.junta + 3.0, einout)} />
      </g>
    </g>
  );
};
const VISTAS: [string, string, number[]][] = [['Ventas', C.menta, [0, 1, 5]], ['Depósito', C.lima, [1, 4]], ['Gerencia', '#A8EADF', [0, 2, 3]]];
const Permisos: React.FC<{t: number}> = ({t}) => {
  if (t < T.permisos || t > T.oscuro + 0.8) return null;
  return (
    <g>
      {VISTAS.map(([n, f, a], i) => {
        const e = p(t, T.permisos + 0.24 + i * 0.12, T.permisos + 0.85 + i * 0.12, eout);
        const apaga = p(t, T.permisos + 1.6 + i * 0.35, T.permisos + 2.1 + i * 0.35, einout);
        return (
          <g key={n} opacity={e} transform={`translate(${140 + i * 571} ${100 + 40 * (1 - e)})`}>
            <Persona x={27} y={27} f={f} l={n[0]} /><text x={74} y={41} fontSize={42} fontWeight={800} fill={C.tinta} letterSpacing="-0.02em">{n}</text>
            <g transform="translate(0 88) scale(.462)">
              {MODS.map((_, m) => <g key={m} transform={`translate(${(m % 2) * 540} ${Math.floor(m / 2) * 310})`}><Mod i={m} on={a.includes(m) ? 1 : 1 - apaga} /></g>)}
              <rect width={1080} height={930} fill="none" stroke={C.verde} strokeWidth={14} />
            </g>
          </g>
        );
      })}
    </g>
  );
};

/* ---------- Cierre ---------- */

const Cierre: React.FC<{t: number; frame: number; fps: number}> = ({t, frame, fps}) => {
  if (t < T.oscuro) return null;
  // Lo oscuro sale de una celda que crece hasta cubrir el cuadro.
  const k = p(t, T.oscuro, T.oscuro + 0.75, Easing.inOut(Easing.cubic));
  const dib = p(t, T.oscuro + 0.55, T.oscuro + 1.25, einout);
  const m = p(t, T.logo, T.logo + 0.45, einout);
  const l = spring({frame: frame - (T.logo + 0.3) * fps, fps, config: {damping: 16, mass: 0.8}});
  const sitio = p(t, T.logo + 0.9, T.logo + 1.5, eout);
  const [w, h] = [lerp(560, 660, m), lerp(170, 231, m)];
  const cy = lerp(325, 470, m);
  const cursor = t > T.oscuro + 1.1 && Math.floor((t - T.oscuro - 1.1) * 2) % 2 === 0;
  return (
    <g>
      <rect x={lerp(680, -10, k)} y={lerp(240, -10, k)} width={lerp(560, 1940, k)} height={lerp(170, 1100, k)} fill={C.oscuro} opacity={p(t, T.oscuro, T.oscuro + 0.2)} />
      <g opacity={1 - p(t, T.logo + 0.25, T.logo + 0.6)}>
        <rect x={960 - w / 2} y={cy - h / 2} width={w} height={h} fill="none" stroke={C.menta} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - dib} />
        <rect x={960 + w / 2 - 11} y={cy + h / 2 - 11} width={22} height={22} fill={C.menta} stroke={C.oscuro} strokeWidth={5} opacity={p(dib, 0.95, 1)} />
        {cursor && m === 0 && <rect x={722} y={278} width={7} height={94} fill="#ECF4F3" />}
      </g>
      {l > 0 && t > T.logo + 0.3 && (
        <g opacity={Math.min(1, l * 1.4)} transform={`translate(960 470) scale(${0.88 + 0.12 * l})`}><svg x={-330} y={-115.5} width={660} height={231}><use href="#dxl0" /></svg></g>
      )}
      <text x={960} y={700 + 20 * (1 - sitio)} fontSize={60} fontWeight={600} fill="#A8EADF" textAnchor="middle" opacity={sitio}>datx.com.ar</text>
    </g>
  );
};

/* ---------- Sonido ---------- */

const S: React.FC<{s: number; a: string; v?: number}> = ({s, a, v = 0.6}) => <Sequence name={a} from={Math.round(s * 30)} layout="none"><Audio src={staticFile(`audio/${a}.wav`)} volume={v} /></Sequence>;
const Sonidos: React.FC = () => (
  <>
    <Audio name="Música" src={staticFile('audio/musica-presentacion.wav')} volume={0.6} />
    <S s={1.1} a="tecleo-celda" v={0.8} />
    {[T.tabla - 0.1, T.versiones - 0.1, T.vuelve - 0.1, T.ordena, T.tarjetas - 0.2, T.junta - 0.1, T.permisos - 0.1, T.oscuro - 0.1].map((s) => <S key={s} s={s} a="aire" v={0.4} />)}
    {T.columnas.slice(2).map((s) => <S key={s} s={s + 0.05} a="pop" v={0.45} />)}
    {VERSIONES.slice(1).map((_, i) => <S key={i} s={tVersion(i + 1)} a="pop" v={0.4} />)}
    <S s={T.borra - 0.75} a="clic" v={0.9} />
    <S s={T.borra} a="error" v={0.9} />
    <S s={T.ordena + 2.9} a="campana" v={0.4} />
    {TARJ.flatMap(([, , , b, c]) => [b, c]).filter((x) => x < 10).map((x) => <S key={x} s={T.tarjetas + x + 0.45} a="pop" v={0.4} />)}
    <S s={T.logo + 0.35} a="campana" v={0.6} />
  </>
);

export const Presentacion: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{background: C.fondo, fontFamily: 'Figtree, sans-serif'}}>
      <div dangerouslySetInnerHTML={{__html: LOGO_DEFS}} />
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', fontFamily: 'Figtree, sans-serif'}}>
        <Tabla t={t} />
        <Versiones t={t} frame={frame} fps={fps} />
        <Lineas t={t} />
        <Barras t={t} />
        <Tarjetas t={t} />
        <Junto t={t} />
        <Permisos t={t} />
        <Cierre t={t} frame={frame} fps={fps} />
      </svg>
      <Frases t={t} />
      <AbsoluteFill style={{background: '#000', opacity: p(t, 78.6, 79.5)}} />
      <Sonidos />
    </AbsoluteFill>
  );
};
