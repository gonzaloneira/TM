import React from 'react';
import {Audio} from '@remotion/media';
import {Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Cursor, type Punto} from '../componentes/Cursor';
import {Pantalla} from '../componentes/Pantalla';
import {camara, einout, eout, FPS, lerp, p, type Toma} from '../tiempo';
import {BAJO_TITULAR, Titular, type Frase} from './Titular';
import {ViejoUI} from './Viejo';
import PT from './puntos.json';

// Las imágenes salen del tablero real de datx con datos de ejemplo: contabilidad/capturar.js.
const pt = (n: keyof typeof PT) => PT[n] as Punto;
const foto = (n: string) => staticFile(`eerr/${n}.jpg`);

/** Momentos (segundos) de cada clic. */
const T = {
  baja: 1.4, abajo: 3.6, sube: 5.0, arriba: 6.6,
  periodo: 8.4, ninguno: 9.8, abr: 10.8, may: 11.5, jun: 12.2, cierra: 13.4,
  usd: 16.0, ars: 19.0, importe: 22.4, agrupar: 27.0, tercero: 28.4, buscar: 31.2, letras: 31.8, asiento: 36.0,
};
export const DUR_TABLERO = 41.6;

const FRASES: Frase[] = [
  // Hablan de lo que se le puede pedir a datx, no de lo que hace el tablero en ese momento.
  [0.1, 'Pedí la información', 'que querés ver'],
  [7.0, 'Armá los filtros', 'que necesitás'],
  [14.4, 'Mirá los números', 'como te resulte mejor'],
  [20.6, 'Tan simple o tan detallado', 'como quieras'],
  [25.8, 'Armalo a tu gusto,', 'a tu manera'],
  [34.4, '¿Mañana necesitás otra cosa?', 'Se la pedís'],
];

/** Estado que se ve desde cada momento; el tercer valor es cuánto tarda en aparecer. */
const conHover = (n: string, t: number, sig: string, f = 0.1): [number, string, number][] => [[t - 0.35, n + '-hover', 0.12], [t + 0.05, sig, f]];
const ESTADOS: [number, string, number][] = [
  [0, '00-anual', 0],
  ...conHover('periodo', T.periodo, '01-meses', 0.18),
  ...conHover('ninguno', T.ninguno, '02-ninguno'),
  [T.abr + 0.05, '03-abr', 0.1], [T.may + 0.05, '03-may', 0.1], [T.jun + 0.05, '03-jun', 0.1],
  [T.cierra, '04-trimestre', 0.18],
  ...conHover('usd', T.usd, '05-usd', 0.2),
  ...conHover('ars', T.ars, '06-ars', 0.2),
  ...conHover('importe', T.importe, '07-mayor', 0.3),
  [T.agrupar + 0.05, '08-menu', 0.15], [T.tercero - 0.35, '08-tercero-hover', 0.12], [T.tercero + 0.05, '09-agrupado', 0.2],
  [T.buscar + 0.05, '10-buscar-0', 0.1],
  ...[1, 2, 3, 4, 5].map((i): [number, string, number] => [T.letras + (i - 1) * 0.24, '10-buscar-' + i, 0.05]),
  ...conHover('asiento', T.asiento, '11-asiento', 0.3),
];

const TOMAS: Toma[] = [
  [0, 1, 960, 540], [7.0, 1, 960, 540], [8.1, 1.75, 1450, 300], [13.2, 1.75, 1450, 300], [14.4, 1, 960, 540],
  [15.0, 1.3, 1300, 420], [19.6, 1.3, 1300, 420], [21.0, 1.3, 738, 420], [22.4, 1.3, 738, 420], [23.4, 1.08, 960, 520], [25.8, 1.08, 960, 520],
  [26.8, 1.4, 1250, 380], [28.5, 1.4, 1250, 380], [29.3, 1.08, 960, 480], [30.2, 1.08, 960, 480], [31.1, 1.4, 700, 380], [36.0, 1.4, 700, 380], [37.2, 1.18, 960, 380],
];
const RUTA: [number, Punto][] = [
  [7.1, [1200, 700]], [8.0, pt('periodo')], [8.9, pt('periodo')], [9.5, pt('ninguno')], [10.0, pt('ninguno')], [10.6, pt('abr')], [10.9, pt('abr')], [11.3, pt('may')], [11.6, pt('may')],
  [12.0, pt('jun')], [12.5, pt('jun')], [13.2, [1130, 420]], [14.6, [1130, 420]], [15.6, pt('usd')], [17.8, pt('usd')], [18.6, pt('ars')], [20.6, pt('ars')], [22.0, pt('importe')],
  [25.6, pt('importe')], [26.7, pt('agrupar')], [27.3, pt('agrupar')], [28.0, pt('tercero')], [30.0, pt('tercero')], [30.9, pt('buscar')], [33.8, pt('buscar')], [35.6, pt('asiento')], [60, pt('asiento')],
];
const CLICS = [T.periodo, T.ninguno, T.abr, T.may, T.jun, T.cierra, T.usd, T.ars, T.importe, T.agrupar, T.tercero, T.buscar, T.asiento];

const LLENO: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: 1920};

const TableroUI: React.FC<{t: number}> = ({t}) => {
  // El estado anterior queda debajo mientras aparece el nuevo.
  const i = ESTADOS.filter(([a]) => t >= a).length - 1;
  const [a, n, f] = ESTADOS[i];
  const k = f ? p(t, a, a + f, eout) : 1;
  const fondoLargo = PT.alto[1] - 1080;
  const y = -fondoLargo * (p(t, T.baja, T.abajo, einout) - p(t, T.sube, T.arriba, einout));
  return (
    <div style={{position: 'absolute', inset: 0, background: '#F4F7F9', overflow: 'hidden'}}>
      {t < T.arriba ? <Img src={foto('00-larga')} style={{...LLENO, translate: `0 ${y}px`}} /> : (
        <>
          {k < 1 && <Img key={ESTADOS[i - 1][1]} src={foto(ESTADOS[i - 1][1])} style={LLENO} />}
          <Img key={n} src={foto(n)} style={{...LLENO, opacity: k}} />
        </>
      )}
      <Cursor t={t} desde={7.1} hasta={37.6} clics={CLICS} ruta={RUTA} />
    </div>
  );
};

const Son: React.FC<{t: number; de: string; v?: number}> = ({t, de, v = 1}) => (
  <Sequence from={Math.round(t * FPS)} layout="none"><Audio src={staticFile(`audio/${de}.wav`)} volume={v} /></Sequence>
);

export const Tablero: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const [z, x, y] = camara(t, TOMAS);
  return (
    <>
      <Titular t={t} frases={FRASES} />
      <Pantalla zoom={z} foco={[x, y]} style={BAJO_TITULAR}><TableroUI t={t} /></Pantalla>
      {CLICS.map((c) => <Son key={c} t={c} de="clic" />)}
      {[T.importe, T.asiento].map((c) => <Son key={c} t={c + 0.05} de="aire" v={0.5} />)}
      <Son t={T.letras - 0.1} de="tecleo-corto" v={0.8} />
    </>
  );
};

/** El listado viejo se barre de izquierda a derecha y debajo queda el tablero. */
export const DUR_REARMADO = 4.4;
export const Rearmado: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = p(t, 0.9, 3.0, einout);
  const x = lerp(0, 1920, k);
  return (
    <>
      <Titular t={t} frases={[[0.1, 'De tu sistema viejo', 'a tu tablero en datx']]} />
      <Pantalla zoom={1} foco={[960, 540]} style={BAJO_TITULAR}>
        <ViejoUI t={7.5} />
        <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${1920 - x}px 0 0)`}}><Img src={foto('00-anual')} style={LLENO} /></div>
        <div style={{position: 'absolute', top: 0, bottom: 0, left: x - 5, width: 10, background: '#20D49A', boxShadow: '0 0 60px 24px rgba(32,212,154,.55)', opacity: k > 0 && k < 1 ? 1 : 0}} />
      </Pantalla>
      <Son t={0.9} de="aire" v={0.8} />
      <Son t={2.9} de="campana" v={0.5} />
    </>
  );
};
