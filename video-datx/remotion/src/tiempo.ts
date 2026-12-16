import {Easing, interpolate} from 'remotion';

export const FPS = 30;

/** Duración de cada escena y de cada transición, en cuadros (a 30 fps). */
export const ESCENAS = {apertura: 120, pedido: 435, portal: 195, bloque: 510, cierre: 195};
export const TRANSICION = 18;
export const DURACION_CUADROS =
  Object.values(ESCENAS).reduce((a, b) => a + b, 0) - 4 * TRANSICION;

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const eout = Easing.bezier(0.16, 1, 0.3, 1);
export const einout = Easing.inOut(Easing.cubic);
/** Avance 0→1 entre los segundos a y b. */
export const p = (t: number, a: number, b: number, easing: (x: number) => number = (x) => x) =>
  interpolate(t, [a, b], [0, 1], {...CL, easing});
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Entra en a, sale en b, con fundidos de f segundos. */
export const ventana = (t: number, a: number, b: number, f = 0.4) =>
  Math.min(p(t, a, a + f, eout), 1 - p(t, b - f, b, einout));

/** Cámara: [segundo, zoom, foco x, foco y] en coordenadas de la interfaz (1920×1080). */
export type Toma = [number, number, number, number];
export const camara = (t: number, tomas: Toma[]): [number, number, number] => {
  if (t <= tomas[0][0]) return [tomas[0][1], tomas[0][2], tomas[0][3]];
  for (let i = 0; i < tomas.length - 1; i++) {
    const a = tomas[i];
    const b = tomas[i + 1];
    if (t <= b[0]) {
      const k = p(t, a[0], b[0], einout);
      return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)];
    }
  }
  const u = tomas[tomas.length - 1];
  return [u[1], u[2], u[3]];
};
