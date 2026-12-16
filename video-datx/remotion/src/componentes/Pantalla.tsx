import React from 'react';
import {OcultarRotulos} from './Rotulo';

/** Ventana donde se ve la interfaz (1920×1080) con una cámara que acerca y sigue un foco. */
export const VENTANA = {x: 160, y: 176, w: 1600, h: 900};
const BASE = VENTANA.w / 1920;

export const Pantalla: React.FC<{
  zoom: number;
  foco: [number, number];
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({zoom, foco, children, style}) => {
  // Sin rótulo arriba, la ventana queda centrada en el cuadro.
  const sinRotulo = React.useContext(OcultarRotulos);
  const s = BASE * zoom;
  const tx = Math.min(0, Math.max(VENTANA.w - 1920 * s, VENTANA.w / 2 - foco[0] * s));
  const ty = Math.min(0, Math.max(VENTANA.h - 1080 * s, VENTANA.h / 2 - foco[1] * s));
  return (
    <div
      style={{
        position: 'absolute',
        left: VENTANA.x,
        top: sinRotulo ? (1080 - VENTANA.h) / 2 : VENTANA.y,
        width: VENTANA.w,
        height: VENTANA.h,
        borderRadius: 22,
        overflow: 'hidden',
        isolation: 'isolate',
        boxShadow: '0 40px 90px -20px rgba(0,0,0,.6), 0 0 0 1px rgba(168,234,223,.12)',
        ...style,
      }}
    >
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', translate: `${tx}px ${ty}px`, scale: String(s)}}>
        {children}
      </div>
    </div>
  );
};
