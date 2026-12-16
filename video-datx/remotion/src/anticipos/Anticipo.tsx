import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Palabras} from '../escenas/Marca';

/** Pantalla con letra grande que anticipa lo que muestra la escena siguiente. */
export const Anticipo: React.FC<{numero: string; texto: string; destacarDesde: number}> = ({numero, texto, destacarDesde}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const kNum = spring({frame: frame - 0.15 * fps, fps, config: {damping: 14, mass: 0.7}});
  const escala = interpolate(frame, [0, durationInFrames], [1, 1.05], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
  return (
    <div className="anticipo" style={{scale: String(escala)}}>
      <div className="ant-paso" style={{opacity: Math.min(1, kNum * 1.3), translate: `0 ${24 * (1 - kNum)}px`}}>
        <span className="num" style={{scale: String(0.5 + 0.5 * kNum)}}>{numero}</span>
        Paso {numero}
      </div>
      <div className="texto">
        <Palabras texto={texto} destacarDesde={destacarDesde} desde={0.3} cada={0.08} />
      </div>
    </div>
  );
};
