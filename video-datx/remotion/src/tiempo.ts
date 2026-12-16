import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export const FPS = 30;

// Línea de tiempo del video, en segundos (absolutos).
export const T = {
  fin1: 4.6,
  chat0: 4.4, escribe0: 5.6, escribe1: 12.4, enviar: 13.1,
  pasos: [[14.3, 15.1], [15.3, 16.1], [16.3, 17.1]] as [number, number][],
  final: 17.4, chat1: 19.4,
  portal0: 19.1, tarjeta: 20.4, clic: 23.6, expande0: 23.85, expande1: 24.6,
  bloque0: 24.5, selClic: 28.4, opClic: 30.2, cambio0: 30.5, cambio1: 31.7,
  tip0: 34.0, tip1: 38.0,
  cierre0: 41.0, DUR: 49,
};

export const DURACION_CUADROS = Math.round(T.DUR * FPS);
export const cuadro = (s: number) => Math.round(s * FPS);

/** Tiempo absoluto en segundos, también dentro de una <Sequence> que empieza en `desde` segundos. */
export const useT = (desde = 0) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame / fps + desde;
};

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** Avance 0→1 entre a y b, con curva opcional. */
export const p = (t: number, a: number, b: number, easing: (x: number) => number = (x) => x) =>
  interpolate(t, [a, b], [0, 1], {...CL, easing});
export const eout = Easing.out(Easing.cubic);
export const einout = Easing.inOut(Easing.cubic);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Entra en a, sale en b, con fundidos de f segundos. */
export const ventana = (t: number, a: number, b: number, f = 0.5) =>
  Math.min(p(t, a, a + f, eout), 1 - p(t, b - f, b, einout));
