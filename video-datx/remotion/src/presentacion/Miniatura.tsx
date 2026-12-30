import React from 'react';
import {AbsoluteFill} from 'remotion';
import {LOGO_DEFS} from '../logo';
import {C} from './Laminas';

/** Herramientas que se ven en el video, con su ícono (dibujado alrededor de 0,0). */
const HERRAMIENTAS: [string, string, number, number, number][] = [
  ['Tableros', 'M-36 36 V4 M-12 36 V-34 M12 36 V-12 M36 36 V-26', 640, 60, -2],
  ['Pedidos', 'M-42 -32 H-28 L-12 20 H32 L42 -16 H-23 M-6 38 V39 M26 38 V39', 938, 72, 2],
  ['Aprobaciones', 'M-40 2 L-12 30 L40 -28', 632, 342, 1.5],
  ['Presupuestos', 'M-30 -40 H30 V40 H-30 Z M-14 -18 H14 M-14 2 H14 M-14 22 H4', 930, 354, -2],
];

/** Miniatura de YouTube (1280×720). Abajo a la derecha queda libre: ahí YouTube pone la duración. */
export const Miniatura: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(900px 620px at 85% 40%, rgba(32,212,154,.30), transparent 70%), #082121'}}>
    <div dangerouslySetInnerHTML={{__html: LOGO_DEFS}} />
    <svg viewBox="0 0 1280 720" width={1280} height={720} style={{position: 'absolute', fontFamily: 'Figtree, sans-serif'}}>
      {HERRAMIENTAS.map(([n, ico, x, y, r]) => (
        <g key={n} transform={`translate(${x} ${y}) rotate(${r} 139 125)`}>
          <rect x={8} y={14} width={278} height={250} rx={30} fill="#000" opacity={0.3} />
          <rect width={278} height={250} rx={30} fill="#fff" />
          <rect x={74} y={30} width={130} height={130} rx={30} fill={C.menta} />
          <path d={ico} transform="translate(139 95)" fill="none" stroke="#062B24" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
          <text x={139} y={214} fontSize={37} fontWeight={800} letterSpacing="-0.03em" fill={C.tinta} textAnchor="middle">{n}</text>
        </g>
      ))}
      <text x={52} y={216} fontSize={140} fontWeight={800} letterSpacing="-0.04em" fill="#ECF4F3">¿Qué es</text>
      <svg x={56} y={272} width={440} height={154}><use href="#dxl0" /></svg>
      <text x={500} y={424} fontSize={172} fontWeight={800} fill={C.menta}>?</text>
      <g fontSize={50} fontWeight={700} letterSpacing="-0.02em" fill="#ECF4F3">
        <text x={58} y={560}>Las herramientas de tu</text>
        <text x={58} y={622}>empresa, <tspan fill={C.menta}>hechas con IA</tspan></text>
      </g>
    </svg>
  </AbsoluteFill>
);
