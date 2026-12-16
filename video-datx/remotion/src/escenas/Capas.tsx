import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TARJETA_NUEVA} from './Portal';
import {T, einout, eout, lerp, p, useT, ventana} from '../tiempo';

// ---------- Rótulos de cada paso ----------
const ROT: [number, number, number, string][] = [
  [5.4, 13.9, 1, 'Pedís lo que necesitás, en tus palabras.'],
  [14.2, 19.0, 2, 'Usa la definición de tu empresa y tus datos reales.'],
  [19.9, 24.2, 3, 'Aparece en datx, junto a tus otros bloques.'],
  [26.0, 40.8, 4, 'Listo para usar y compartir.'],
];

export const Rotulos: React.FC = () => {
  const t = useT(0);
  const r = ROT.find(([a, b]) => t >= a - 0.01 && t < b);
  if (!r) return null;
  const k = ventana(t, r[0], r[1], 0.4);
  return (
    <div className="rotulo" style={{opacity: k, transform: `translateX(-50%) translateY(${16 * (1 - k)}px)`}}>
      <div className="num">{r[2]}</div>
      <span>{r[3]}</span>
    </div>
  );
};

// ---------- Cursor ----------
type Pt = [number, number];
const centro = (x: number, y: number, w: number, h: number, dx = 0, dy = 0): Pt => [x + w / 2 + dx, y + h / 2 + dy];
const ENVIAR = centro(1516, 862, 58, 58, 4, 6);
const TARJ = centro(TARJETA_NUEVA.x, TARJETA_NUEVA.y, TARJETA_NUEVA.w, TARJETA_NUEVA.h, 40, 0);
const SEL = centro(196, 168, 260, 50, 40, 8);
const OP08 = centro(203, 282, 246, 44, 20, 4);
const BARRA_ASIA: Pt = [254, 711];

/** Recorrido del cursor: [segundo, posición]. */
const RUTA: [number, Pt][] = [
  [11.6, [1250, 640]], [12.6, ENVIAR], [13.7, ENVIAR],
  [21.4, [1300, 880]], [22.2, [1300, 880]], [23.2, TARJ], [24.0, TARJ],
  [26.6, [1300, 700]], [28.0, SEL], [28.9, SEL], [29.6, OP08], [30.4, OP08],
  [32.4, OP08], [33.8, BARRA_ASIA], [38.2, BARRA_ASIA], [39.6, [1500, 760]],
];
export const CLICS = [T.enviar, T.clic, T.selClic, T.opClic];
const VISIBLE: [number, number][] = [[11.6, 13.9], [21.4, 24.1], [26.6, 39.8]];

const posicion = (t: number): Pt => {
  if (t <= RUTA[0][0]) return RUTA[0][1];
  for (let i = 0; i < RUTA.length - 1; i++) {
    const [a, A] = RUTA[i];
    const [b, B] = RUTA[i + 1];
    if (t >= a && t <= b) {
      const k = p(t, a, b, einout);
      return [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];
    }
  }
  return RUTA[RUTA.length - 1][1];
};

export const Cursor: React.FC = () => {
  const t = useT(0);
  const vis = Math.max(...VISIBLE.map(([a, b]) => ventana(t, a, b, 0.3)));
  if (vis <= 0) return null;
  const [x, y] = posicion(t);
  const c = CLICS.find((c) => t >= c - 0.08 && t < c + 0.5);
  const sc = c !== undefined && t < c + 0.18 ? 1 - 0.15 * Math.sin(Math.PI * p(t, c - 0.08, c + 0.18)) : 1;
  const ko = c !== undefined && t >= c ? p(t, c, c + 0.5) : 0;
  return (
    <>
      {ko > 0 && (
        <div className="onda" style={{opacity: (1 - ko) * vis, transform: `translate(${x - 10}px,${y - 10}px) scale(${1 + 2.6 * eout(ko)})`}} />
      )}
      <svg id="cursor" viewBox="0 0 36 44" style={{opacity: vis, transform: `translate(${x - 4}px,${y - 4}px) scale(${sc})`}}>
        <path d="M4 3 L4 35 L12.5 27.5 L18 40 L24 37.5 L18.5 25 L30 25 Z" fill="#fff" stroke="#082121" strokeWidth={2.4} strokeLinejoin="round" />
      </svg>
    </>
  );
};

/** Fundido a negro al final. */
export const Fundido: React.FC = () => {
  const t = useT(0);
  return <AbsoluteFill className="fundido" style={{opacity: p(t, T.DUR - 1.2, T.DUR)}} />;
};
