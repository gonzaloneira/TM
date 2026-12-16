import React from 'react';
import {Interactive, spring, useCurrentFrame, useVideoConfig} from 'remotion';

/** En los videos con pantallas de anticipo, los rótulos de cada paso no se muestran. */
export const OcultarRotulos = React.createContext(false);

const RotuloInner: React.FC<{
  readonly numero: string;
  readonly children: React.ReactNode;
  readonly entra: number;
  readonly sale?: number;
  readonly style?: React.CSSProperties;
  readonly clase?: string;
}> = ({numero, children, entra, sale, style, clase}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const kIn = spring({frame: frame - entra * fps, fps, config: {damping: 200}});
  const kOut = sale === undefined ? 0 : spring({frame: frame - sale * fps, fps, config: {damping: 200}});
  const k = kIn - kOut;
  const ocultar = React.useContext(OcultarRotulos);
  if (ocultar || k <= 0.001) return null;
  return (
    <div className={'rot-v' + (clase ? ' ' + clase : '')} style={{opacity: k, translate: `${-40 * (1 - kIn) + 40 * kOut}px 0`, ...style}}>
      <div className="num" style={{scale: String(0.6 + 0.4 * kIn)}}>{numero}</div>
      <span>{children}</span>
    </div>
  );
};

/** Título grande de cada paso (editable en Remotion Studio). */
export const Rotulo = Interactive.create({
  Component: RotuloInner,
  layout: 'none',
  schema: {
    ...Interactive.childrenSchema,
    numero: {type: 'string', default: '1', description: 'Número del paso'},
  },
});
