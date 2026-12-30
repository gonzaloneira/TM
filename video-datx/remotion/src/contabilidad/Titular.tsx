import React from 'react';
import {p, eout, einout} from '../tiempo';

/** Frase arriba de la ventana: [segundo, texto, parte destacada]. Cada una reemplaza a la anterior. */
export type Frase = [number, string, string];

export const Titular: React.FC<{t: number; frases: Frase[]; color?: string}> = ({t, frases, color = '#20D49A'}) => (
  <>
    {frases.map(([a, txt, fuerte], i) => {
      const b = frases[i + 1]?.[0] ?? 1e6;
      if (t < a || t >= b) return null;
      const kIn = p(t, a, a + 0.45, eout);
      const kOut = p(t, b - 0.25, b, einout);
      return (
        <div
          key={a}
          style={{
            position: 'absolute', left: 160, right: 160, top: 44, textAlign: 'center', fontSize: 66, fontWeight: 800, letterSpacing: '-.025em', lineHeight: 1.2,
            color: '#ECF4F3', whiteSpace: 'nowrap', opacity: kIn * (1 - kOut), translate: `0 ${24 * (1 - kIn) - 16 * kOut}px`,
          }}
        >
          {txt} <span style={{color}}>{fuerte}</span>
        </div>
      );
    })}
  </>
);

/** Ventana debajo del titular. */
export const BAJO_TITULAR: React.CSSProperties = {top: 154};
