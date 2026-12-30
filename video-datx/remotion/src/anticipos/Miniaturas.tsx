import React from 'react';
import {AbsoluteFill} from 'remotion';
import {LOGO_DEFS} from '../logo';
import {C} from '../presentacion/Laminas';
import {Celular} from '../pedidos/Celular';
import '../pedidos/pedidos.css';

/** Miniaturas de YouTube (1280×720), en serie con presentacion/Miniatura.tsx. Abajo a la derecha queda libre: ahí va la duración. */
const Base: React.FC<{lineas: string[]; tam?: number; children: React.ReactNode}> = ({lineas, tam = 132, children}) => (
  <AbsoluteFill style={{background: 'radial-gradient(900px 620px at 85% 40%, rgba(32,212,154,.30), transparent 70%), #082121'}}>
    <div dangerouslySetInnerHTML={{__html: LOGO_DEFS}} />
    <svg viewBox="0 0 1280 720" width={1280} height={720} style={{position: 'absolute', fontFamily: 'Figtree, sans-serif'}}>
      {children}
      <g fontSize={tam} fontWeight={800} letterSpacing="-0.04em">
        {lineas.map((l, i) => <text key={l} x={56} y={(lineas.length === 2 ? 236 : 184) + i * 134} fill={i === lineas.length - 1 ? C.menta : '#ECF4F3'}>{l}</text>)}
      </g>
      <svg x={56} y={556} width={270} height={94.5}><use href="#dxl0" /></svg>
    </svg>
  </AbsoluteFill>
);

const BARRAS: [number, number][] = [[120, 158], [150, 196], [184, 240]];

export const MiniaturaTablero: React.FC = () => (
  <Base lineas={['Pedí tu', 'tablero']}>
    <g transform="translate(640 218) rotate(2 290 200)">
      <rect x={8} y={14} width={580} height={400} rx={18} fill="#000" opacity={0.3} />
      <rect width={580} height={400} rx={18} fill="#fff" />
      <text x={36} y={92} fontSize={48} fontWeight={800} letterSpacing="-0.02em" fill={C.tinta}>Ventas</text>
      <rect x={392} y={48} width={152} height={58} rx={29} fill="#DDF8EC" />
      <text x={468} y={90} fontSize={36} fontWeight={800} fill="#13836C" textAnchor="middle">+30 %</text>
      {BARRAS.map(([ant, act], i) => {
        const x = 44 + i * 176;
        const e = 0.88;
        return (
          <g key={i}>
            <rect x={x} y={364 - ant * e} width={62} height={ant * e} rx={6} fill="#CBD5E1" />
            <rect x={x + 70} y={364 - act * e} width={70} height={act * e} rx={6} fill="#20D49A" />
          </g>
        );
      })}
      <path d="M32 366 H548" stroke={C.linea} strokeWidth={4} />
    </g>
    <g transform="translate(600 62) rotate(-2.5 310 62)">
      <rect x={6} y={12} width={620} height={122} rx={22} fill="#000" opacity={0.35} />
      <rect width={620} height={122} rx={22} fill="#fff" stroke={C.menta} strokeWidth={8} />
      <text x={34} y={79} fontSize={49} fontWeight={700} letterSpacing="-0.02em" fill={C.tinta}>Armame un tablero…</text>
      <rect x={518} y={22} width={78} height={78} rx={16} fill="#13A97C" />
      <path d="M557 82 V42 M540 58 L557 41 L574 58" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </Base>
);

const MENSAJES: [string, number, number, boolean][] = [
  ['¿Ya está armado?', 612, 64, false], ['¿Lo despacharon?', 684, 204, true], ['¿Quién lo tiene?', 612, 344, false], ['¿Salió o no salió?', 640, 484, true],
];
/** Opción A: los mensajes que van y vienen por un pedido. */
export const MiniaturaPedidosA: React.FC = () => (
  <Base lineas={['¿Y el', 'pedido?']}>
    {MENSAJES.map(([m, x, y, der]) => {
      const w = 90 + m.length * 27;
      return (
        <g key={m} transform={`translate(${x} ${y})`}>
          <rect x={6} y={10} width={w} height={112} rx={30} fill="#000" opacity={0.3} />
          <path d={der ? `M${w - 50} 60 L${w + 24} 112 L${w - 60} 112 Z` : 'M50 60 L-24 112 L60 112 Z'} fill={der ? C.menta : '#fff'} />
          <rect width={w} height={112} rx={30} fill={der ? C.menta : '#fff'} />
          <text x={w / 2} y={75} fontSize={54} fontWeight={800} letterSpacing="-0.025em" fill={C.tinta} textAnchor="middle">{m}</text>
        </g>
      );
    })}
  </Base>
);

const ESTADOS = ['Cargado', 'Armado', 'Despachado'];
/** Opción B: el recorrido del pedido, a la vista. */
export const MiniaturaPedidosB: React.FC = () => (
  <Base lineas={['Seguí', 'cada', 'pedido']}>
    <g transform="translate(640 74)">
      <rect x={8} y={14} width={572} height={530} rx={22} fill="#000" opacity={0.3} />
      <rect width={572} height={530} rx={22} fill="#fff" />
      <text x={44} y={88} fontSize={52} fontWeight={800} letterSpacing="-0.025em" fill={C.tinta}>Pedido 1048</text>
      <path d="M0 126 H572" stroke={C.linea} strokeWidth={4} />
      <path d="M88 200 V452" stroke={C.menta} strokeWidth={12} />
      {ESTADOS.map((e, i) => (
        <g key={e} transform={`translate(88 ${200 + i * 126})`}>
          <circle r={42} fill={C.menta} />
          <path d="M-19 1 L-5 16 L20 -14" fill="none" stroke="#062B24" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
          <text x={72} y={20} fontSize={60} fontWeight={800} letterSpacing="-0.025em" fill={C.tinta}>{e}</text>
        </g>
      ))}
    </g>
  </Base>
);

/** Opción C: la aplicación real, tal como se ve en el video. */
export const MiniaturaPedidosC: React.FC = () => (
  <AbsoluteFill>
    <Base lineas={['Del celular', 'al depósito']} tam={112}><g /></Base>
    <div className="pd-tel" style={{position: 'absolute', left: 730, top: 46, transformOrigin: '0 0', scale: '1.12', rotate: '3deg'}}>
      <Celular t={22} />
    </div>
  </AbsoluteFill>
);
