import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {LOGO_DEFS} from '../logo';

/** Diseño del video "Todo empezó con una planilla": cuadros quietos para aprobar antes de animar. */
export const C = {fondo: '#F4F7F5', tinta: '#0F2C2A', gris: '#8A9A96', linea: '#C6D2CE', suave: '#E6EDEA', verde: '#138A6A', menta: '#20D49A', lima: '#B0D86E', rojo: '#D6452D', rosa: '#FBE3DE', oscuro: '#082121'};
export const MONO = 'JetBrains Mono, monospace';

const Lienzo: React.FC<{fondo?: string; children: React.ReactNode}> = ({fondo = C.fondo, children}) => (
  <AbsoluteFill style={{background: fondo, fontFamily: 'Figtree, sans-serif'}}>
    <div dangerouslySetInnerHTML={{__html: LOGO_DEFS}} />
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', fontFamily: 'Figtree, sans-serif'}}>{children}</svg>
  </AbsoluteFill>
);

/** Frase del video: siempre en el mismo lugar, abajo a la izquierda. La segunda línea va en verde (o en rojo). */
const Frase: React.FC<{a: string; b?: string; color?: string}> = ({a, b, color = C.verde}) => (
  <g fontSize={76} fontWeight={800} letterSpacing="-0.03em">
    <text x={140} y={b ? 890 : 940} fill={C.tinta}>{a}</text>
    {b && <text x={140} y={980} fill={color}>{b}</text>}
  </g>
);

/** Celda seleccionada, el motivo del video. */
export const Celda: React.FC<{x: number; y: number; w: number; h: number; color?: string; fondo?: string; children?: React.ReactNode}> = ({x, y, w, h, color = C.verde, fondo = '#fff', children}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={fondo} stroke={color} strokeWidth={7} />
    <rect x={x + w - 11} y={y + h - 11} width={22} height={22} fill={color} stroke={fondo} strokeWidth={5} />
    {children}
  </g>
);

export const P1Celda: React.FC = () => (
  <Lienzo>
    <Celda x={680} y={330} w={560} h={170}>
      <text x={1196} y={440} fontSize={76} fontFamily={MONO} fontWeight={500} fill={C.tinta} textAnchor="end">1.284.500</text>
    </Celda>
    <text x={960} y={760} fontSize={92} fontWeight={800} letterSpacing="-0.03em" fill={C.tinta} textAnchor="middle">Todo empezó con una planilla.</text>
  </Lienzo>
);

export const VERSIONES: [string, string][] = [
  ['ventas.xlsx', '1.284.500'], ['ventas_v2.xlsx', '1.291.200'], ['ventas_v3.xlsx', '1.279.840'], ['ventas_FINAL.xlsx', '1.302.115'],
  ['ventas_FINAL_v2.xlsx', '1.284.900'], ['ventas_FINAL_ok.xlsx', '1.297.360'], ['ventas_FINAL_esta_sí.xlsx', '1.310.070'],
];
export const P2Versiones: React.FC = () => (
  <Lienzo>
    {VERSIONES.map(([n, v], i) => {
      const x = 510 + i * 62;
      const y = 44 + i * 89;
      const ult = i === VERSIONES.length - 1;
      return (
        <g key={n}>
          <rect x={x} y={y} width={890} height={ult ? 184 : 260} fill="#fff" stroke={C.tinta} strokeWidth={4} />
          <rect x={x + 2} y={y + 2} width={886} height={88} fill={ult ? '#E3F6EE' : '#fff'} />
          <text x={x + 32} y={y + 58} fontSize={36} fontWeight={700} fill={C.tinta}>{n}</text>
          <text x={x + 858} y={y + 59} fontSize={40} fontFamily={MONO} fontWeight={500} fill={C.rojo} textAnchor="end">{v}</text>
          <path d={`M${x} ${y + 92} h890`} stroke={C.linea} strokeWidth={3} />
          {ult && [1, 2, 3].map((k) => <path key={k} d={`M${x + k * 222} ${y + 92} v90`} stroke={C.linea} strokeWidth={3} />)}
          {ult && ['Norte', '412.300', 'Sur', '897.770'].map((t, k) => <text key={k} x={x + k * 222 + (k % 2 ? 196 : 26)} y={y + 149} fontSize={32} fontFamily={k % 2 ? MONO : undefined} fontWeight={k % 2 ? 500 : 600} fill={C.gris} textAnchor={k % 2 ? 'end' : 'start'}>{t}</text>)}
        </g>
      );
    })}
    <Frase a="Hoy hay siete versiones." b="Y nadie sabe cuál es la última." color={C.rojo} />
  </Lienzo>
);

const COLS = ['Cliente', 'Pedido', 'Importe', 'Aprobado', 'Presupuesto', 'Saldo'];
const FILAS = [
  ['Casa Ruiz', '1047', '84.200', 'Sí', '90.000', '5.800'], ['Electro Sur', '1048', '132.650', 'Sí', '120.000', '−12.650'],
  ['Hogar Plus', '1046', '61.900', 'No', '75.000', '13.100'], null, ['Grupo Paz', '1051', '47.300', 'Sí', '50.000', '2.700'],
  ['Norte Insumos', '1052', '98.450', 'No', '80.000', '−18.450'], ['Total', '', '424.500', '', '415.000', '−9.500'],
];
/** Celdas que se rompen al borrar la fila. */
const ROTAS = new Set(['4-2', '4-5', '5-2', '5-4', '5-5', '6-2', '6-4', '6-5', '2-5', '4-4']);
export const P3Error: React.FC = () => {
  const [x0, y0, w, h] = [140, 90, 273, 82];
  return (
    <Lienzo>
      <rect x={x0} y={y0} width={w * 6} height={h} fill={C.suave} />
      {COLS.map((c, i) => <text key={c} x={x0 + i * w + (i ? w - 26 : 26)} y={y0 + 53} fontSize={32} fontWeight={700} fill={C.tinta} textAnchor={i ? 'end' : 'start'}>{c}</text>)}
      {FILAS.map((f, r) => {
        const y = y0 + (r + 1) * h;
        if (!f) return <rect key={r} x={x0} y={y} width={w * 6} height={h} fill={C.fondo} stroke={C.rojo} strokeWidth={5} strokeDasharray="16 14" />;
        return f.map((v, c) => {
          const rota = ROTAS.has(`${r}-${c}`);
          return (
            <g key={r + '-' + c}>
              <rect x={x0 + c * w} y={y} width={w} height={h} fill={rota ? C.rosa : '#fff'} stroke={C.linea} strokeWidth={3} />
              <text x={x0 + c * w + (c ? w - 26 : 26)} y={y + 53} fontSize={32} fontFamily={c ? MONO : undefined} fontWeight={r === 6 ? 800 : c ? 500 : 600} fill={rota ? C.rojo : C.tinta} textAnchor={c ? 'end' : 'start'}>{rota ? '#¡REF!' : v}</text>
            </g>
          );
        });
      })}
      <rect x={x0} y={y0 + 4 * h} width={w * 6} height={h} fill="none" stroke={C.rojo} strokeWidth={5} strokeDasharray="16 14" />
      <Frase a="Y todo depende de que nadie" b="borre una fila." color={C.rojo} />
    </Lienzo>
  );
};

/** Ruido suave para las líneas torcidas. */
export const onda = (i: number, x: number, s: string) => Math.sin(x / (70 + 60 * random(s + i)) + random(s + 'f' + i) * 6) * 26 + Math.sin(x / 190 + i * 1.7) * 30;
export const P4Giro: React.FC = () => {
  const orden = (x: number) => Math.min(1, Math.max(0, (x - 420) / 760)) ** 0.8;
  const linea = (pts: [number, number][]) => 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' L');
  const punto = (x: number, y: number, i: number, j: number): [number, number] => {
    const k = 1 - orden(x);
    return [x + onda(j + 20, y * 1.3, 'v') * k, y + onda(i, x, 'h') * k];
  };
  const xs = Array.from({length: 15}, (_, j) => j * 137);
  const ys = Array.from({length: 8}, (_, i) => 60 + i * 92);
  return (
    <Lienzo>
      <defs><linearGradient id="orden" gradientUnits="userSpaceOnUse" x1={250} x2={1250} y1={0} y2={0}><stop offset="0" stopColor={C.linea} /><stop offset="1" stopColor={C.menta} /></linearGradient></defs>
      <g fill="none" stroke="url(#orden)" strokeWidth={6} strokeLinejoin="round">
        {ys.map((y, i) => <path key={i} d={linea(Array.from({length: 97}, (_, k) => punto(k * 20, y, i, 0)).map(([, yy], k) => [k * 20, yy]))} />)}
        {xs.map((x, j) => <path key={j} d={linea(Array.from({length: 47}, (_, k) => punto(x, 60 + k * 14, 0, j)).map(([xx], k) => [xx, 60 + k * 14]))} />)}
      </g>
      <Frase a="Con datx creás las herramientas" b="que tu empresa necesita." />
    </Lienzo>
  );
};

/* ---------- Las herramientas, sobre la misma grilla ---------- */

type Mod = {n: string; dib: React.ReactNode};
export const Persona: React.FC<{x: number; y: number; f: string; l: string}> = ({x, y, f, l}) => <g><circle cx={x} cy={y} r={27} fill={f} /><text x={x} y={y + 9} fontSize={25} fontWeight={800} fill={C.oscuro} textAnchor="middle">{l}</text></g>;
/** Módulos de 540×310. */
export const MODS: Mod[] = [
  {n: 'Ventas', dib: [70, 105, 88, 140, 122, 172].map((h, i) => <rect key={i} x={40 + i * 78} y={280 - h} width={54} height={h} fill={i === 5 ? C.menta : C.verde} opacity={i === 5 ? 1 : 0.35 + i * 0.1} />)},
  {n: 'Pedidos', dib: (
    <g>
      <path d="M96 190 H444" stroke={C.linea} strokeWidth={6} />
      <path d="M96 190 H270" stroke={C.menta} strokeWidth={6} />
      <Persona x={96} y={190} f={C.menta} l="V" /><Persona x={270} y={190} f="#A8EADF" l="G" />
      <circle cx={444} cy={190} r={27} fill="#fff" stroke={C.linea} strokeWidth={5} />
      {['Cargado', 'Aprobado', 'Despachado'].map((t, i) => <text key={t} x={96 + i * 174} y={258} fontSize={27} fontWeight={600} fill={i < 2 ? C.tinta : C.gris} textAnchor="middle">{t}</text>)}
    </g>
  )},
  {n: 'Aprobaciones', dib: [0, 1, 2].map((i) => (
    <g key={i} transform={`translate(40 ${112 + i * 60})`}>
      <rect width={42} height={42} fill={i < 2 ? C.verde : '#fff'} stroke={i < 2 ? C.verde : C.linea} strokeWidth={5} />
      {i < 2 && <path d="M10 22 l8 9 l15 -18" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
      <rect x={70} y={13} width={[350, 280, 320][i]} height={16} fill={i < 2 ? '#B9CBC5' : C.suave} />
    </g>
  ))},
  {n: 'Presupuesto', dib: [[0.86, C.verde], [0.62, C.menta], [0.4, C.lima]].map(([k, f], i) => (
    <g key={i} transform={`translate(40 ${122 + i * 56})`}><rect width={460} height={28} fill={C.suave} /><rect width={460 * (k as number)} height={28} fill={f as string} /></g>
  ))},
  {n: 'Stock', dib: Array.from({length: 24}, (_, i) => <rect key={i} x={40 + (i % 8) * 58} y={112 + Math.floor(i / 8) * 58} width={44} height={44} fill={i < 15 ? C.verde : i < 19 ? C.lima : C.suave} opacity={i < 15 ? 0.75 : 1} />)},
  {n: 'Clientes', dib: ['CR', 'ES', 'HP'].map((t, i) => (
    <g key={t} transform={`translate(40 ${106 + i * 60})`}><Persona x={27} y={27} f={[C.menta, C.lima, '#A8EADF'][i]} l={t[0]} /><rect x={76} y={20} width={[210, 260, 180][i]} height={16} fill="#B9CBC5" /><rect x={400} y={12} width={60} height={32} fill={C.suave} /></g>
  ))},
];
const Modulos: React.FC<{activos?: number[]; cols?: number}> = ({activos, cols = 3}) => (
  <g>
    {MODS.map((m, i) => {
      const on = !activos || activos.includes(i);
      return (
        <g key={m.n} transform={`translate(${(i % cols) * 540} ${Math.floor(i / cols) * 310})`}>
          <rect width={540} height={310} fill={on ? '#fff' : '#EDF2F0'} stroke={C.linea} strokeWidth={4} />
          {on ? <><text x={40} y={66} fontSize={36} fontWeight={800} fill={C.tinta} letterSpacing="-0.01em">{m.n}</text>{m.dib}</> : null}
        </g>
      );
    })}
  </g>
);
export const P5Lugar: React.FC = () => (
  <Lienzo>
    <g transform="translate(150 80)"><Modulos /><rect width={1620} height={620} fill="none" stroke={C.verde} strokeWidth={7} /></g>
    <Frase a="Todo en un mismo lugar." />
  </Lienzo>
);
export const P6Permisos: React.FC = () => (
  <Lienzo>
    {([['Ventas', C.menta, [0, 1, 5]], ['Depósito', C.lima, [1, 4]], ['Gerencia', '#A8EADF', [0, 2, 3]]] as [string, string, number[]][]).map(([n, f, a], i) => (
      <g key={n} transform={`translate(${140 + i * 571} 100)`}>
        <Persona x={27} y={27} f={f} l={n[0]} /><text x={74} y={41} fontSize={42} fontWeight={800} fill={C.tinta} letterSpacing="-0.02em">{n}</text>
        <g transform="translate(0 88) scale(.462)"><Modulos activos={a} cols={2} /><rect width={1080} height={930} fill="none" stroke={C.verde} strokeWidth={14} /></g>
      </g>
    ))}
    <Frase a="Y cada uno ve y carga" b="solo lo que le corresponde." />
  </Lienzo>
);

export const P7Cierre: React.FC = () => (
  <Lienzo fondo={C.oscuro}>
    <Celda x={680} y={210} w={560} h={170} color={C.menta} fondo={C.oscuro}><rect x={722} y={248} width={7} height={94} fill="#ECF4F3" /></Celda>
    <text x={960} y={590} fontSize={92} fontWeight={800} letterSpacing="-0.03em" fill="#ECF4F3" textAnchor="middle">¿Qué herramienta le falta</text>
    <text x={960} y={696} fontSize={92} fontWeight={800} letterSpacing="-0.03em" fill={C.menta} textAnchor="middle">a tu empresa?</text>
    <svg x={800} y={800} width={320} height={112}><use href="#dxl0" /></svg>
    <text x={960} y={980} fontSize={44} fontWeight={600} fill="#A8EADF" textAnchor="middle">datx.com.ar</text>
  </Lienzo>
);
export const LAMINAS_PRESENTACION = {P1Celda, P2Versiones, P3Error, P4Giro, P5Lugar, P6Permisos, P7Cierre};
