// Datos reales de Contoso (dbo.FactSales, por ejercicio fiscal), consultados con datx.
type PorAnio = {2007: number; 2008: number; 2009: number};

export const TOT = {
  2007: {v: 4561940955.02, m: 2595033986.21, u: 16984310},
  2008: {v: 4111233534.68, m: 2337884695.06, u: 16511811},
  2009: {v: 3740483119.18, m: 2115842325.83, u: 19824333},
};

export const REG: [string, PorAnio][] = [
  ['Norteamérica', {2007: 2875499132.11, 2008: 2397299780.89, 2009: 2014506603.43}],
  ['Asia', {2007: 726887376.46, 2008: 944715987.8, 2009: 1028600621.89}],
  ['Europa', {2007: 959554446.45, 2008: 769217766.0, 2009: 697375893.85}],
];

export const CAT: [string, PorAnio][] = [
  ['Electrodomésticos', {2007: 1375117996.81, 2008: 1426891288.45, 2009: 1120727501.92}],
  ['Computadoras', {2007: 1146469996.57, 2008: 990173504.69, 2009: 1072783640.15}],
  ['Cámaras y videocámaras', {2007: 1102693917.48, 2008: 817903832.17, 2009: 641426024.41}],
  ['TV y video', {2007: 426671354.26, 2008: 473265849.61, 2009: 460183910.9}],
  ['Celulares', {2007: 363847591.08, 2008: 254833662.07, 2009: 273552011.15}],
  ['Audio', {2007: 29734671.91, 2008: 52932396.05, 2009: 68947296.35}],
  ['Juegos y juguetes', {2007: 42429666.08, 2008: 41929029.2, 2009: 65337761.59}],
  ['Música, películas y audiolibros', {2007: 74975760.83, 2008: 53303972.44, 2009: 37524972.71}],
];

export const PROMPT =
  'Armame un bloque en datx con la venta neta del año por región y por categoría de producto, comparada con el año anterior, con un filtro de año.';

/** Pedido sin el filtro (versión con anticipos: el filtro solo se muestra funcionando). */
export const PROMPT_SIN_FILTRO =
  'Armame un tablero en datx con la venta neta del año por región y por categoría de producto, comparada con el año anterior.';

/** Nombre que se muestra como usuario en datx. */
export const USUARIO = {nombre: 'Jane Smith', iniciales: 'JS', rol: 'Admin'};

const nf = new Intl.NumberFormat('es-AR', {minimumFractionDigits: 1, maximumFractionDigits: 1});
export const nf1 = (v: number) => nf.format(v);
const MENOS = '−';
export const pct = (v: number) => (v >= 0 ? '+' : MENOS) + nf1(Math.abs(v * 100)) + ' %';
export const pp = (v: number) => (v >= 0 ? '+' : MENOS) + nf1(Math.abs(v)) + ' pp';
export const clase = (v: number) => (v > 0.0005 ? 'sube' : v < -0.0005 ? 'baja' : 'igual');
export const flecha = (v: number) => (v > 0.0005 ? '▲' : v < -0.0005 ? '▼' : '■');
export const millones = (v: number) => '$ ' + nf1(v / 1e6) + ' M';
