import React from 'react';
import {AbsoluteFill} from 'remotion';
import {LOGO_DEFS} from '../logo';
import {C} from '../presentacion/Laminas';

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

/** Pareja de MiniaturaTablero. El pedido arriba y las dos aplicaciones abajo. */
export const MiniaturaPedidos: React.FC = () => (
  <Base lineas={['Pedí tu', 'aplicación']} tam={114}>
    {[
      {n: 'Ventas', b: 'Cargar', x: 664, y: 226, r: -2, ico: 'M-44 -34 H-28 L-12 22 H34 L46 -16 H-22', ruedas: true},
      {n: 'Depósito', b: 'Despachar', x: 952, y: 240, r: 2.5, ico: 'M0 -44 L42 -22 V24 L0 46 L-42 24 V-22 Z M-42 -22 L0 0 L42 -22 M0 0 V46', ruedas: false},
    ].map((a) => (
      <g key={a.n} transform={`translate(${a.x} ${a.y}) rotate(${a.r} 134 190)`}>
        <rect x={8} y={14} width={268} height={380} rx={34} fill="#000" opacity={0.3} />
        <rect width={268} height={380} rx={34} fill="#fff" />
        <rect x={69} y={36} width={130} height={130} rx={30} fill="#20D49A" />
        <g transform="translate(134 101)" fill="none" stroke="#062B24" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
          <path d={a.ico} />
          {a.ruedas && <><circle cx={-6} cy={42} r={5} /><circle cx={28} cy={42} r={5} /></>}
        </g>
        <text x={134} y={232} fontSize={50} fontWeight={800} letterSpacing="-0.025em" fill={C.tinta} textAnchor="middle">{a.n}</text>
        <rect x={24} y={276} width={220} height={74} rx={16} fill="#DDF8EC" />
        <text x={134} y={325} fontSize={36} fontWeight={800} fill="#13836C" textAnchor="middle">{a.b}</text>
      </g>
    ))}
    <g transform="translate(626 62) rotate(-2.5 305 62)">
      <rect x={6} y={12} width={610} height={122} rx={22} fill="#000" opacity={0.35} />
      <rect width={610} height={122} rx={22} fill="#fff" stroke={C.menta} strokeWidth={8} />
      <text x={30} y={76} fontSize={41} fontWeight={700} letterSpacing="-0.03em" fill={C.tinta}>Armame una aplicación…</text>
      <rect x={514} y={22} width={78} height={78} rx={16} fill="#13A97C" />
      <path d="M553 82 V42 M536 58 L553 41 L570 58" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </Base>
);

const VIEJAS = ['010426 000450 410101 749500.00', '010426 000450 410102 1556300.00', '010426 000452 410101 986700.00', '010426 000452 410102 198400.00', '060426 000461 410101 1252800.00'];
const EERR: [string, string, boolean][] = [['Ventas', '338.215', true], ['Costo de ventas', '(197.984)', false], ['Resultado bruto', '140.231', true]];

/** Sistema contable: el listado viejo atrás y el estado de resultados en datx adelante. */
export const MiniaturaContabilidad: React.FC = () => (
  <Base lineas={['Rearmá tu', 'contabilidad']} tam={98}>
    <g transform="translate(664 50) rotate(-3 280 130)">
      <rect x={8} y={12} width={556} height={290} fill="#000" opacity={0.35} />
      <rect width={556} height={290} fill="#C3C1BA" stroke="#F6F5F1" strokeWidth={4} />
      <rect x={6} y={6} width={544} height={46} fill="#1B2A5E" />
      <text x={20} y={39} fontSize={28} fontWeight={700} fill="#fff" fontFamily="Liberation Sans, Arial, sans-serif">LISTADO DE MAYORES</text>
      <path d="M514 18 L536 40 M536 18 L514 40" stroke="#fff" strokeWidth={5} />
      <rect x={14} y={64} width={528} height={212} fill="#FBFAF4" />
      <g fontFamily="Liberation Mono, Courier New, monospace" fontSize={27} fontWeight={700} fill="#333">
        {VIEJAS.map((l, i) => <text key={i} x={24} y={98 + i * 40}>{l}</text>)}
      </g>
    </g>
    <g transform="translate(622 262) rotate(2 300 170)">
      <rect x={8} y={14} width={610} height={348} rx={22} fill="#000" opacity={0.35} />
      <rect width={610} height={348} rx={22} fill="#fff" stroke={C.menta} strokeWidth={8} />
      <path d="M4 26 Q4 4 26 4 H584 Q606 4 606 26 V96 H4 Z" fill="#0F172A" />
      <text x={32} y={66} fontSize={40} fontWeight={800} letterSpacing="-0.02em" fill="#fff">Resultados</text>
      <rect x={386} y={22} width={196} height={58} rx={14} fill="#24454A" />
      <rect x={390} y={26} width={96} height={50} rx={11} fill="#CDEDE4" />
      <text x={438} y={62} fontSize={31} fontWeight={800} fill="#0F2C2A" textAnchor="middle">ARS</text>
      <text x={534} y={62} fontSize={31} fontWeight={700} fill="#fff" textAnchor="middle">USD</text>
      {EERR.map(([n, v, f], i) => (
        <g key={n} fontSize={42} fontWeight={f ? 800 : 600} letterSpacing="-0.02em">
          {f && <rect x={18} y={112 + i * 76} width={574} height={68} rx={10} fill="#DDF8EC" />}
          <text x={34} y={161 + i * 76} fill={C.tinta}>{n}</text>
          <text x={576} y={161 + i * 76} fill={f ? C.tinta : C.rojo} textAnchor="end">{v}</text>
        </g>
      ))}
    </g>
  </Base>
);
