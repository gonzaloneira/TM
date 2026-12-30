import React from 'react';
import {AbsoluteFill} from 'remotion';
import {LOGO_DEFS} from '../logo';
import {C} from '../presentacion/Laminas';

/** Miniaturas de YouTube (1280×720), en serie con presentacion/Miniatura.tsx. Abajo a la derecha queda libre: ahí va la duración. */
const Base: React.FC<{lineas: string[]; children: React.ReactNode}> = ({lineas, children}) => (
  <AbsoluteFill style={{background: 'radial-gradient(900px 620px at 85% 40%, rgba(32,212,154,.30), transparent 70%), #082121'}}>
    <div dangerouslySetInnerHTML={{__html: LOGO_DEFS}} />
    <svg viewBox="0 0 1280 720" width={1280} height={720} style={{position: 'absolute', fontFamily: 'Figtree, sans-serif'}}>
      {children}
      <g fontSize={132} fontWeight={800} letterSpacing="-0.04em">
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

export const MiniaturaPedidos: React.FC = () => (
  <Base lineas={['Cero', 'llamadas']}>
    <g transform="translate(660 66) rotate(-4 125 250)">
      <rect x={8} y={14} width={250} height={500} rx={42} fill="#000" opacity={0.35} />
      <rect width={250} height={500} rx={42} fill="#0B0F14" />
      <rect x={13} y={13} width={224} height={474} rx={31} fill="#fff" />
      <rect x={82} y={24} width={86} height={22} rx={11} fill="#0B0F14" />
      <text x={125} y={112} fontSize={46} fontWeight={800} letterSpacing="-0.02em" fill={C.tinta} textAnchor="middle">Ventas</text>
      {[146, 216, 286].map((y, i) => (
        <g key={y}>
          <rect x={32} y={y} width={186} height={54} rx={10} fill="#EEF2F6" />
          <rect x={48} y={y + 20} width={[118, 92, 134][i]} height={14} rx={7} fill="#94A3B8" />
        </g>
      ))}
      <rect x={32} y={376} width={186} height={74} rx={16} fill="#20D49A" />
      <text x={125} y={426} fontSize={36} fontWeight={800} fill="#062B24" textAnchor="middle">Pedido</text>
    </g>
    <g transform="translate(948 188) rotate(3 140 170)">
      <rect x={8} y={14} width={284} height={336} rx={18} fill="#000" opacity={0.3} />
      <rect width={284} height={336} rx={18} fill="#fff" stroke={C.menta} strokeWidth={8} />
      <text x={142} y={70} fontSize={46} fontWeight={800} letterSpacing="-0.02em" fill={C.tinta} textAnchor="middle">Depósito</text>
      <circle cx={142} cy={166} r={62} fill="#20D49A" />
      <path d="M112 168 L134 190 L174 144" fill="none" stroke="#062B24" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
      <text x={142} y={292} fontSize={42} fontWeight={800} fill="#13836C" textAnchor="middle">Armado</text>
    </g>
    <path d="M934 146 C 968 84, 1050 74, 1088 146" fill="none" stroke={C.menta} strokeWidth={11} strokeLinecap="round" />
    <path d="M1062 132 L1091 154 L1106 120" fill="none" stroke={C.menta} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
  </Base>
);
