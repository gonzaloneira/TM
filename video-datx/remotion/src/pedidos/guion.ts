// Guion del video "Ventas y depósito, en el mismo flujo". Datos de ejemplo (personas, clientes y pedidos ficticios).

export const PROMPT_FLUJO =
  'Armame dos bloques: uno para que ventas cargue pedidos desde el celular y otro para que depósito los arme y despache. Que ventas vea el estado de cada uno.';

/** Pedido de la versión con anticipos: habla de aplicaciones. */
export const PROMPT_APLICACIONES =
  'Armame dos aplicaciones: una para que ventas cargue pedidos desde el celular y otra para que depósito los arme y despache. Que ventas vea el estado de cada uno.';

export const VENTAS = {nombre: 'Lucía Gómez', corto: 'Lucía', iniciales: 'LG', area: 'Ventas'};
export const DEPOSITO = {nombre: 'Martín Pérez', corto: 'Martín', iniciales: 'MP', area: 'Depósito'};

export type Linea = [number, string];
export const NUEVO = {
  n: 1048,
  cliente: 'Electro Sur',
  lineas: [[4, 'Notebook Contoso 15″'], [6, 'Monitor 24″ Full HD']] as Linea[],
  obs: 'Entregar antes del viernes',
  cargado: '10:42',
  armado: '10:47',
  despachado: '10:53',
  remito: 'Transporte Andes · remito 0001-2345',
};
/** Pedidos que ya estaban. */
export const PREVIO_ARMAR = {n: 1047, cliente: 'Casa Ruiz', lineas: [[2, 'Impresora láser Contoso']] as Linea[], cargado: '10:15'};
export const PREVIO_ARMADO = {n: 1046, cliente: 'Hogar Plus', lineas: [[3, 'Smart TV 50″ 4K']] as Linea[], cargado: '09:58', armado: '10:20'};

/** Duraciones en cuadros (30 fps). */
export const ESCENAS_FLUJO = {logo: 60, chat: 570, flujo: 1344, cierre: 180};
export const TRANS_FLUJO = 18;
export const DURACION_FLUJO = Object.values(ESCENAS_FLUJO).reduce((a, b) => a + b, 0) - 3 * TRANS_FLUJO;

/** La escena del flujo corre más lenta: todos sus tiempos (TF, cámara, rótulos) se estiran por este factor. */
export const LENTO = 1.6;
/** Tramo inicial del flujo (en unidades de TF) en que Lucía entra a datx en el celular y toca el bloque. TF cuenta desde que se abre el bloque. */
export const PORTAL = 3.0;
/** Toque sobre la tarjeta del bloque, en unidades de TF (negativo: antes de que se abra). */
export const TOQUE_TARJETA = -0.9;

/** Momentos de la escena del flujo (segundos desde que empieza). [toque, empieza a escribir, termina] */
export const TF = {
  entra: 0.15,
  cliente: [1.0, 1.15, 1.9] as const,
  art1: [2.2, 2.35, 3.15] as const,
  cant1: [3.4, 3.5, 3.6] as const,
  agregar: 3.95,
  art2: [4.35, 4.5, 5.3] as const,
  cant2: [5.55, 5.65, 5.75] as const,
  obs: [6.05, 6.2, 7.0] as const,
  guardar: 7.5,
  avisoTel: [7.7, 10.2] as const,
  todos: 8.75,
  divide: [9.1, 10.2] as const,
  vuela: [10.6, 11.5] as const,
  armado: 13.9,
  mueve: [14.1, 14.9] as const,
  telArmado: 15.9,
  remito: [17.55, 17.7, 18.7] as const,
  despacha: 19.25,
  sale: [19.4, 19.9] as const,
  telDespachado: 20.9,
};
