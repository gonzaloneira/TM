import React from 'react';
import {einout, eout, lerp, p, ventana} from '../tiempo';

export type Punto = [number, number];

/** Cursor dentro de la interfaz: recorre la ruta [segundo, punto], hace clic en `clics` y se ve entre `desde` y `hasta`. */
export const Cursor: React.FC<{t: number; ruta: [number, Punto][]; clics: number[]; desde: number; hasta: number}> = ({t, ruta, clics, desde, hasta}) => {
  const vis = ventana(t, desde, hasta, 0.3);
  if (vis <= 0) return null;
  let pos: Punto = ruta[ruta.length - 1][1];
  if (t <= ruta[0][0]) pos = ruta[0][1];
  for (let i = 0; i < ruta.length - 1; i++) {
    const [a, A] = ruta[i];
    const [b, B] = ruta[i + 1];
    if (t >= a && t <= b) {
      const k = p(t, a, b, einout);
      pos = [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];
      break;
    }
  }
  const [x, y] = pos;
  const c = clics.find((c) => t >= c - 0.08 && t < c + 0.5);
  const sc = c !== undefined && t < c + 0.18 ? 1 - 0.15 * Math.sin(Math.PI * p(t, c - 0.08, c + 0.18)) : 1;
  const ko = c !== undefined && t >= c ? p(t, c, c + 0.5) : 0;
  return (
    <>
      {ko > 0 && (
        <div className="onda" style={{opacity: (1 - ko) * vis, translate: `${x - 10}px ${y - 10}px`, scale: String(1 + 2.6 * eout(ko))}} />
      )}
      <svg id="cursor" viewBox="0 0 36 44" style={{opacity: vis, translate: `${x - 4}px ${y - 4}px`, scale: String(sc)}}>
        <path d="M4 3 L4 35 L12.5 27.5 L18 40 L24 37.5 L18.5 25 L30 25 Z" fill="#fff" stroke="#082121" strokeWidth={2.4} strokeLinejoin="round" />
      </svg>
    </>
  );
};
