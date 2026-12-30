import React from 'react';
import {Cierre} from '../escenas/Marca';
import {PedidoEscena} from '../escenas/Pedido';
import {CENTRADO, duracionTotal, LineaDeTiempo, type Tramo} from '../anticipos/Linea';
import {DUR_VIEJO, Viejo} from './Viejo';
import {DUR_REARMADO, DUR_TABLERO, Rearmado, Tablero} from './Tablero';

const s = (x: number) => Math.round(x * 30);

/** Igual que CONTABILIDAD_PROMPT en audio.py. */
const PROMPT = 'Rearmá mi contabilidad en datx: un tablero con el estado de resultados por mes, en pesos y en dólares. Al tocar un importe quiero ver el mayor y, desde ahí, el asiento.';
const GUION = {
  prompt: PROMPT, titulo: '¿Qué tablero armamos hoy?', escribe: [1.6, 11.2] as [number, number], envia: 13.0, cursor: [11.4, 12.4, 13.7] as [number, number, number],
  intro: '', pasos: [], quieto: true,
};

export const TRAMOS: Tramo[] = [
  {tipo: 'anticipo', texto: '¿Tu sistema contable se ve así?', destacarDesde: 3},
  {tipo: 'escena', nombre: 'Sistema viejo', dur: s(DUR_VIEJO), render: () => <Viejo />},
  {tipo: 'anticipo', texto: 'Pedile a la IA que lo rearme en datx', destacarDesde: 5},
  {tipo: 'escena', nombre: 'Pedido', dur: s(14.0), render: () => <PedidoEscena guion={GUION} tecleo="tecleo-contabilidad.wav" />},
  {tipo: 'listo', texto: 'Ya podés usar tu tablero', destacarDesde: 3},
  {tipo: 'escena', nombre: 'Rearmado', dur: s(DUR_REARMADO), render: () => <Rearmado />},
  {tipo: 'escena', nombre: 'Tablero', pegado: true, dur: s(DUR_TABLERO), render: () => <Tablero />},
  {tipo: 'escena', nombre: 'Cierre', dur: 195, render: () => <Cierre name="Cierre" style={CENTRADO} lema="Tu contabilidad, del resultado al asiento." destacarDesde={2} tam={104} ancho={1250} />},
];
export const DUR_CONTABILIDAD = duracionTotal(TRAMOS);

export const Contabilidad: React.FC = () => <LineaDeTiempo tramos={TRAMOS} musica="musica-contabilidad.wav" />;
