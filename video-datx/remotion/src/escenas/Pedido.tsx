import React from 'react';
import {Audio} from '@remotion/media';
import {Interactive, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ChatUI, type GuionChat} from '../componentes/Chat';
import {Pantalla} from '../componentes/Pantalla';
import {Rotulo} from '../componentes/Rotulo';
import {PROMPT} from '../datos';
import {camara, type Toma} from '../tiempo';

export const GUION: GuionChat = {
  prompt: PROMPT,
  escribe: [1.6, 11.6],
  envia: 13.6,
  intro: 'Dale, lo armo con los datos de Contoso.',
  pasos: [
    {a: 14.8, b: 15.6, txt: <>Usando la definición oficial de <b>“Venta neta”</b></>, det: 'SUM(SalesAmount)'},
    {a: 15.8, b: 16.6, txt: <>Probando las consultas en <b>Contoso</b></>, det: '3 regiones · 8 categorías'},
    {a: 16.8, b: 17.6, txt: <>Armando el bloque</>, txtFin: <>Bloque <b>“Ventas por región y categoría”</b> guardado en <b>Comercial</b></>, det: 'indicadores · gráfico · tabla · filtro'},
  ],
  final: [17.9, 'Listo. Ya está en datx, en la carpeta Comercial.'],
  cursor: [12.0, 13.0, 14.3],
};

export const PedidoEscena: React.FC<{guion: GuionChat; tecleo?: string}> = ({guion, tecleo = 'tecleo.wav'}) => {
  const [e0] = guion.escribe;
  const env = guion.envia;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const [zoom, fx, fy] = camara(t, [
    [0, 1, 960, 540], [e0 - 0.6, 1, 960, 540], [e0 + 0.3, 1.45, 960, 860], [env + 0.3, 1.45, 960, 860],
    ...(guion.quieto ? [] : [[env + 1.3, 1.3, 960, 420] as Toma]),
  ]);
  return (
    <>
      <Rotulo name="Paso 1" numero="1" entra={0.5} sale={env + 0.5}>Pedilo con <em>tus palabras</em></Rotulo>
      <Rotulo name="Paso 2" numero="2" entra={env + 0.8}>La IA usa <em>tus datos reales</em></Rotulo>
      <Pantalla zoom={zoom} foco={[fx, fy]}>
        <ChatUI t={t} guion={guion} />
      </Pantalla>
      <Sequence name="Tecleo" from={Math.round(e0 * fps)} layout="none"><Audio src={staticFile('audio/' + tecleo)} volume={0.9} /></Sequence>
      <Sequence name="Clic enviar" from={Math.round(env * fps)} layout="none"><Audio src={staticFile('audio/clic.wav')} /></Sequence>
      {guion.pasos.map((ps, i) => (
        <Sequence key={i} name={'Paso listo ' + (i + 1)} from={Math.round(ps.b * fps)} layout="none"><Audio src={staticFile('audio/pop.wav')} volume={0.8} /></Sequence>
      ))}
    </>
  );
};

const PedidoInner: React.FC = () => <PedidoEscena guion={GUION} />;

/** Escena: el prompt y la IA trabajando. */
export const Pedido = Interactive.create({Component: PedidoInner, layout: 'absolute-fill', schema: {...Interactive.backgroundSchema}});
