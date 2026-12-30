import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Palabras} from '../escenas/Marca';

/** Pantalla con letra grande que anticipa lo que muestra la escena siguiente. */
export const Anticipo: React.FC<{numero?: string; texto: string; destacarDesde: number; dur: number}> = ({numero, texto, destacarDesde, dur}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const kNum = spring({frame: frame - 0.15 * fps, fps, config: {damping: 14, mass: 0.7}});
  const escala = interpolate(frame, [0, dur], [1, 1.05], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
  return (
    <div className="anticipo" style={{scale: String(escala)}}>
      {numero && <div className="ant-paso" style={{opacity: Math.min(1, kNum * 1.3), translate: `0 ${24 * (1 - kNum)}px`}}>
        <span className="num" style={{scale: String(0.5 + 0.5 * kNum)}}>{numero}</span>
        Paso {numero}
      </div>}
      <div className="texto">
        <Palabras texto={texto} destacarDesde={destacarDesde} desde={0.3} cada={0.08} />
      </div>
    </div>
  );
};

/** Pantalla de "¡Listo!": tilde grande y la frase que avisa que ya se puede usar lo que se pidió. */
export const Listo: React.FC<{texto: string; destacarDesde: number; dur: number}> = ({texto, destacarDesde, dur}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = spring({frame: frame - 0.15 * fps, fps, config: {damping: 12, mass: 0.7}});
  const traza = interpolate(frame, [0.35 * fps, 0.75 * fps], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const escala = interpolate(frame, [0, dur], [1, 1.05], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
  return (
    <div className="anticipo" style={{scale: String(escala)}}>
      <div className="tilde" style={{opacity: Math.min(1, k * 1.3), scale: String(0.5 + 0.5 * k)}}>
        <svg viewBox="0 0 24 24"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" pathLength={1} strokeDasharray={1} strokeDashoffset={traza} /></svg>
      </div>
      <div className="texto">
        <div><Palabras texto="¡Listo!" desde={0.5} /></div>
        <div><Palabras texto={texto} destacarDesde={destacarDesde} desde={0.8} cada={0.08} /></div>
      </div>
    </div>
  );
};
