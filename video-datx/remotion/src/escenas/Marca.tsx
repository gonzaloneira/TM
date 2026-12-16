import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {T, eout, einout, p, useT} from '../tiempo';

const LogoAnimado: React.FC<{retraso: number}> = ({retraso}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - retraso * fps, fps, config: {damping: 14, mass: 0.8}});
  return (
    <svg className="logo" style={{opacity: Math.min(1, s * 1.4), transform: `scale(${0.85 + 0.15 * s})`}}>
      <use href="#dxl0" />
    </svg>
  );
};

/** Escena 1: apertura. */
export const Apertura: React.FC = () => {
  const t = useT(0);
  const kF = p(t, 1.4, 2.3, eout);
  return (
    <AbsoluteFill className="escena marca" style={{opacity: 1 - p(t, T.fin1 - 0.6, T.fin1, einout)}}>
      <LogoAnimado retraso={0.3} />
      <div className="frase" style={{opacity: kF, transform: `translateY(${24 * (1 - kF)}px)`}}>
        ¿Y si pudieras pedir un tablero
        <br />
        como se lo pedís <em>a un compañero</em>?
      </div>
    </AbsoluteFill>
  );
};

/** Escena 6: cierre (la <Sequence> empieza en T.cierre0). */
export const Cierre: React.FC = () => {
  const t = useT(T.cierre0);
  const c = T.cierre0;
  const kF = p(t, c + 1.6, c + 2.5, eout);
  const kU = p(t, c + 2.6, c + 3.4, eout);
  return (
    <AbsoluteFill className="escena marca" style={{opacity: p(t, c, c + 0.8, eout)}}>
      <LogoAnimado retraso={0.4} />
      <div className="frase" style={{opacity: kF, transform: `translateY(${20 * (1 - kF)}px)`}}>
        Tus datos, <em>en bloques</em>.
      </div>
      <div className="url" style={{opacity: kU, transform: `translateY(${14 * (1 - kU)}px)`}}>
        datx.com.ar
      </div>
    </AbsoluteFill>
  );
};
