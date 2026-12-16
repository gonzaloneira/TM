import React from 'react';
import {Cierre, CierreFlujo, SoloLogo} from '../escenas/Marca';
import {GUION, PedidoEscena} from '../escenas/Pedido';
import {PortalEscena, type Tarj} from '../escenas/Portal';
import {Bloque} from '../escenas/Bloque';
import {ChatFlujoEscena, Flujo, GUION_FLUJO} from '../pedidos/Escenas';
import {LENTO, PORTAL} from '../pedidos/guion';
import {CENTRADO, duracionTotal, LineaDeTiempo, type Tramo} from './Linea';

const s = (seg: number) => Math.round(seg * 30);

/* ---------- Video 1 con anticipos: de un prompt a un bloque ---------- */

/** Sin los pasos de la IA procesando: termina cuando se envía el pedido. */
const GUION_SOLO_PEDIDO = {...GUION, intro: '', pasos: [], final: undefined};

const bloque = () => <Bloque name="Bloque" style={{background: 'transparent'}} />;

export const TRAMOS_1: Tramo[] = [
  {tipo: 'escena', nombre: 'Logo', dur: 60, render: () => <SoloLogo name="Logo" style={CENTRADO} />},
  {tipo: 'anticipo', numero: '1', texto: 'Pedíselo a tu IA con tus palabras', destacarDesde: 4},
  {tipo: 'escena', nombre: 'Pedido', dur: s(15.3), render: () => <PedidoEscena guion={GUION_SOLO_PEDIDO} />},
  {tipo: 'anticipo', numero: '2', texto: 'La IA arma tu bloque y te lo sube a datx', destacarDesde: 5},
  {tipo: 'escena', nombre: 'Portal', dur: s(6.5), render: () => <PortalEscena subida={1} />},
  {tipo: 'escena', nombre: 'Bloque: se abre', dur: s(2.7), render: bloque},
  {tipo: 'anticipo', numero: '3', texto: 'Elegís otro año y todo se actualiza', destacarDesde: 4},
  {tipo: 'escena', nombre: 'Bloque: filtro', desde: s(2.7), dur: s(5.6), render: bloque},
  {tipo: 'anticipo', numero: '4', texto: 'Pasás el mouse y ves el detalle', destacarDesde: 4},
  {tipo: 'escena', nombre: 'Bloque: detalle', desde: s(8.3), dur: s(6.7), render: bloque},
  {tipo: 'escena', nombre: 'Cierre', dur: 195, render: () => <Cierre name="Cierre" style={CENTRADO} />},
];
export const DURACION_1 = duracionTotal(TRAMOS_1);

export const DatxAnticipos: React.FC = () => <LineaDeTiempo tramos={TRAMOS_1} musica="musica-anticipos.wav" />;

/* ---------- Video 2 con anticipos: pedidos entre ventas y depósito ---------- */

const GUION_FLUJO_SOLO_PEDIDO = {...GUION_FLUJO, intro: '', pasos: [], final: undefined};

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
  {tipo: 'anticipo', numero: '1', texto: 'Pedile el flujo a tu IA con tus palabras', destacarDesde: 5},
  {tipo: 'escena', nombre: 'Chat', dur: s(14.8), render: () => <ChatFlujoEscena guion={GUION_FLUJO_SOLO_PEDIDO} />},
  {tipo: 'anticipo', numero: '2', texto: 'La IA arma los dos bloques y te los sube a datx', destacarDesde: 6},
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
  {tipo: 'anticipo', numero: '3', texto: 'Ventas lo abre desde el celular', destacarDesde: 3},
  tramoFlujo('Flujo: abre el bloque', -PORTAL, 0.7),
  {tipo: 'anticipo', numero: '4', texto: 'Carga el pedido en segundos', destacarDesde: 3},
  tramoFlujo('Flujo: carga el pedido', 0.7, 8.6),
  {tipo: 'anticipo', numero: '5', texto: 'Depósito lo ve al instante', destacarDesde: 3},
  tramoFlujo('Flujo: llega a depósito', 8.6, 12.85),
  {tipo: 'anticipo', numero: '6', texto: 'Lo marca armado y ventas lo ve en el celular', destacarDesde: 4},
  tramoFlujo('Flujo: armado', 12.85, 16.95),
  {tipo: 'anticipo', numero: '7', texto: 'Lo despacha y ventas se entera al momento', destacarDesde: 3},
  tramoFlujo('Flujo: despacho', 16.95, 24.0),
  {tipo: 'escena', nombre: 'Cierre', dur: 180, render: () => <CierreFlujo name="Cierre" style={CENTRADO} />},
];
export const DURACION_2 = duracionTotal(TRAMOS_2);

export const PedidosAnticipos: React.FC = () => <LineaDeTiempo tramos={TRAMOS_2} musica="musica-pedidos-anticipos.wav" />;
