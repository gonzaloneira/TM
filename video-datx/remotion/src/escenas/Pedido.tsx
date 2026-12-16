import React from 'react';
import {Audio} from '@remotion/media';
import {Interactive, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ChatUI, type GuionChat} from '../componentes/Chat';
import {Pantalla} from '../componentes/Pantalla';
import {Rotulo} from '../componentes/Rotulo';
import {PROMPT} from '../datos';
import {camara} from '../tiempo';

const GUION: GuionChat = {
  prompt: PROMPT,
  escribe: [1.6, 7.4],
  envia: 8.0,
  intro: 'Dale, lo armo con los datos de Contoso.',
  pasos: [
    {a: 9.2, b: 10.0, txt: <>Usando la definición oficial de <b>“Venta neta”</b></>, det: 'SUM(SalesAmount)'},
    {a: 10.2, b: 11.0, txt: <>Probando las consultas en <b>Contoso</b></>, det: '3 regiones · 8 categorías'},
    {a: 11.2, b: 12.0, txt: <>Armando el bloque</>, txtFin: <>Bloque <b>“Ventas por región y categoría”</b> guardado en <b>Comercial</b></>, det: 'indicadores · gráfico · tabla · filtro'},
  ],
  final: [12.3, 'Listo. Ya está en datx, en la carpeta Comercial.'],
  cursor: [6.6, 7.6, 8.7],
};

const PedidoInner: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const [zoom, fx, fy] = camara(t, [
    [0, 1, 960, 540], [1.0, 1, 960, 540], [1.9, 1.45, 960, 990], [8.3, 1.45, 960, 990], [9.3, 1.12, 960, 330],
  ]);
  return (
    <>
      <Rotulo name="Paso 1" numero="1" entra={0.5} sale={8.5}>Pedilo con <em>tus palabras</em></Rotulo>
      <Rotulo name="Paso 2" numero="2" entra={8.8}>La IA usa <em>tus datos reales</em></Rotulo>
      <Pantalla zoom={zoom} foco={[fx, fy]}>
        <ChatUI t={t} guion={GUION} />
      </Pantalla>
      <Sequence name="Tecleo" from={Math.round(1.6 * fps)} layout="none"><Audio src={staticFile('audio/tecleo.wav')} volume={0.9} /></Sequence>
      <Sequence name="Clic enviar" from={Math.round(8.0 * fps)} layout="none"><Audio src={staticFile('audio/clic.wav')} /></Sequence>
      <Sequence name="Paso listo 1" from={Math.round(10.0 * fps)} layout="none"><Audio src={staticFile('audio/pop.wav')} volume={0.8} /></Sequence>
      <Sequence name="Paso listo 2" from={Math.round(11.0 * fps)} layout="none"><Audio src={staticFile('audio/pop.wav')} volume={0.8} /></Sequence>
      <Sequence name="Paso listo 3" from={Math.round(12.0 * fps)} layout="none"><Audio src={staticFile('audio/pop.wav')} volume={0.8} /></Sequence>
    </>
  );
};

/** Escena: el prompt y la IA trabajando. */
export const Pedido = Interactive.create({Component: PedidoInner, layout: 'absolute-fill', schema: {...Interactive.backgroundSchema}});
