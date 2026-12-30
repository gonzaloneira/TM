import React from 'react';
import {AbsoluteFill} from 'remotion';
import {LOGO_DEFS} from '../logo';
import {C} from './Laminas';

const HOJAS: [string, number, number, number][] = [
  ['FINAL.xlsx', 640, 66, -4], ['FINAL_v2.xlsx', 664, 204, 2.5], ['FINAL_ok.xlsx', 634, 344, -2.5], ['FINAL_esta_sí.xlsx', 652, 484, 3],
];
/** Miniatura de YouTube (1280×720). Abajo a la derecha queda libre: ahí YouTube pone la duración. */
export const Miniatura: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(900px 620px at 85% 40%, rgba(32,212,154,.30), transparent 70%), #082121', fontFamily: 'Figtree, sans-serif'}}>
    <div dangerouslySetInnerHTML={{__html: LOGO_DEFS}} />
    <svg viewBox="0 0 1280 720" width={1280} height={720} style={{position: 'absolute', fontFamily: 'Figtree, sans-serif'}}>
      {HOJAS.map(([n, x, y, r], i) => {
        const ult = i === 3;
        return (
          <g key={n} transform={`translate(${x} ${y}) rotate(${r} 285 62)`}>
            <rect x={8} y={12} width={570} height={124} fill="#000" opacity={0.3} />
            <rect width={570} height={124} fill="#fff" stroke={ult ? C.menta : C.linea} strokeWidth={ult ? 11 : 4} />
            <rect x={ult ? 5 : 2} y={ult ? 5 : 2} width={20} height={ult ? 114 : 120} fill={ult ? C.menta : C.linea} />
            <text x={44} y={82} fontSize={57} fontWeight={800} letterSpacing="-0.025em" fill={C.tinta}>{n}</text>
          </g>
        );
      })}
      <g fontSize={146} fontWeight={800} letterSpacing="-0.04em">
        <text x={56} y={190} fill="#ECF4F3">¿Cuál</text>
        <text x={56} y={328} fill="#ECF4F3">es la</text>
        <text x={56} y={466} fill={C.menta}>última?</text>
      </g>
      <svg x={56} y={556} width={270} height={94.5}><use href="#dxl0" /></svg>
    </svg>
  </AbsoluteFill>
);
