import React from 'react';
import {Cierre, CierreFlujo, SoloLogo} from '../escenas/Marca';
import {GUION, PedidoEscena} from '../escenas/Pedido';
import {PortalEscena, type Tarj} from '../escenas/Portal';
import {Bloque} from '../escenas/Bloque';
import {ChatFlujoEscena, Flujo, GUION_FLUJO} from '../pedidos/Escenas';
import {LENTO, PORTAL, PROMPT_APLICACIONES} from '../pedidos/guion';
import {PROMPT_SIN_FILTRO} from '../datos';
import type {Toma} from '../tiempo';
import {CENTRADO, duracionTotal, LineaDeTiempo, type Tramo} from './Linea';

const s = (seg: number) => Math.round(seg * 30);

/* ---------- Video 1 con anticipos: de un prompt a un bloque ---------- */

/** Pedido sin el filtro y sin los pasos de la IA procesando: termina cuando se envía. */
const ENVIA_1 = 12.0;
const GUION_SOLO_PEDIDO = {
  ...GUION, prompt: PROMPT_SIN_FILTRO, escribe: [1.6, 10.0] as [number, number], envia: ENVIA_1,
  cursor: [ENVIA_1 - 1.6, ENVIA_1 - 0.6, ENVIA_1 + 0.7] as [number, number, number], intro: '', pasos: [], final: undefined, quieto: true,
};

/** Igual que la cámara del portal, pero se queda sobre la tarjeta nueva. */
const TOMAS_APARECE: Toma[] = [[0, 1, 960, 540], [1.6, 1, 960, 540], [2.4, 1.95, 600, 300]];

export const TRAMOS_1: Tramo[] = [
  {tipo: 'escena', nombre: 'Logo', dur: 60, render: () => <SoloLogo name="Logo" style={CENTRADO} />},
  {tipo: 'anticipo', numero: '1', texto: 'Pedí el tablero con tus palabras', destacarDesde: 3},
  {tipo: 'escena', nombre: 'Pedido', dur: s(ENVIA_1 + 1.0), render: () => <PedidoEscena guion={GUION_SOLO_PEDIDO} tecleo="tecleo-sin-filtro.wav" />},
  {tipo: 'anticipo', numero: '2', texto: 'La IA arma tu tablero y te lo sube a datx', destacarDesde: 5},
  // El portal se parte en dos: primero aparece el bloque; después del "¡Listo!" se retoma en el mismo encuadre, con el clic.
  {tipo: 'escena', nombre: 'Portal: aparece', dur: s(5.0), render: () => <PortalEscena subida={1} clic={false} tomas={TOMAS_APARECE} />},
  {tipo: 'listo', texto: 'Ya podés usar tu tablero', destacarDesde: 3},
  {tipo: 'escena', nombre: 'Portal: clic', desde: s(3.4), dur: s(3.0), render: () => <PortalEscena subida={1} />},
  // La tarjeta se expande a pantalla completa: corte directo al bloque abierto, que se usa sin más pausas.
  {tipo: 'escena', nombre: 'Bloque', dur: s(15.0), pegado: true, render: () => <Bloque name="Bloque" style={{background: 'transparent'}} />},
  {tipo: 'escena', nombre: 'Cierre', dur: 195, render: () => <Cierre name="Cierre" style={CENTRADO} />},
];
export const DURACION_1 = duracionTotal(TRAMOS_1);

export const DatxAnticipos: React.FC = () => <LineaDeTiempo tramos={TRAMOS_1} musica="musica-anticipos.wav" />;

/* ---------- Video 2 con anticipos: pedidos entre ventas y depósito ---------- */

const GUION_FLUJO_SOLO_PEDIDO = {...GUION_FLUJO, prompt: PROMPT_APLICACIONES, intro: '', pasos: [], final: undefined, quieto: true};

const NUEVAS_FLUJO: Tarj[] = [
  {tit: 'Vendedor: Pedidos de ventas', desc: 'Cargar los pedidos que recibe ventas, con uno o varios artículos, y seguir cuándo depósito los arma y los despacha', nueva: true},
  {tit: 'Depósito: armado y despacho', desc: 'Ver los pedidos que carga ventas, con todos sus artículos, marcarlos como armados y despacharlos', nueva: true},
];

/** Cuadro de la escena del flujo para un momento en unidades de TF (ver pedidos/guion.ts). */
const cf = (tf: number) => s((tf + PORTAL) * LENTO);
const flujo = () => <Flujo name="Flujo" style={{background: 'transparent', overflow: 'hidden'}} />;
const tramoFlujo = (nombre: string, a: number, b: number): Tramo => ({tipo: 'escena', nombre, desde: cf(a), dur: cf(b) - cf(a), render: flujo});

export const TRAMOS_2: Tramo[] = [
  {tipo: 'escena', nombre: 'Logo', dur: 60, render: () => <SoloLogo name="Logo" style={CENTRADO} />},
  {tipo: 'anticipo', numero: '1', texto: 'Pedí la aplicación con tus palabras', destacarDesde: 3},
  {tipo: 'escena', nombre: 'Chat', dur: s(GUION_FLUJO.envia + 1.0), render: () => <ChatFlujoEscena guion={GUION_FLUJO_SOLO_PEDIDO} tecleo="tecleo-aplicaciones.wav" />},
  {tipo: 'anticipo', numero: '2', texto: 'La IA arma tu aplicación y te la sube a datx', destacarDesde: 5},
  {
    tipo: 'escena', nombre: 'Portal', dur: s(5.4),
    render: () => (
      <PortalEscena
        subida={1} nuevas={NUEVAS_FLUJO} clic={false}
        textoSubida="La IA está subiendo tus 2 bloques…" textoListo="2 bloques subidos a datx"
        tomas={[[0, 1, 960, 540], [1.6, 1, 960, 540], [2.4, 1.55, 812, 300], [5, 1.55, 812, 300]]}
      />
    ),
  },
  {tipo: 'listo', texto: 'Ya podés usar tu aplicación', destacarDesde: 3},
  {tipo: 'anticipo', numero: '3', texto: 'Cada área usa su aplicación, desde donde esté', destacarDesde: 5},
  tramoFlujo('Flujo: ventas carga', -PORTAL, 8.85),
  {tipo: 'anticipo', numero: '4', texto: 'Las áreas trabajan conectadas entre sí', destacarDesde: 3},
  tramoFlujo('Flujo: llega a depósito', 8.85, 12.85),
  {tipo: 'anticipo', numero: '5', texto: 'Lo que hace uno, el otro lo ve al instante', destacarDesde: 6},
  tramoFlujo('Flujo: armado y despacho', 12.85, 24.0),
  {tipo: 'escena', nombre: 'Cierre', dur: 180, render: () => <CierreFlujo name="Cierre" style={CENTRADO} />},
];
export const DURACION_2 = duracionTotal(TRAMOS_2);

export const PedidosAnticipos: React.FC = () => <LineaDeTiempo tramos={TRAMOS_2} musica="musica-pedidos-anticipos.wav" />;
