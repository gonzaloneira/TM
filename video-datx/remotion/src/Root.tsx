import React from 'react';
import {Composition, Folder, Still, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {DatxVideo} from './Video';
import {Apertura, Cierre} from './escenas/Marca';
import {Pedido} from './escenas/Pedido';
import {Portal} from './escenas/Portal';
import {Bloque} from './escenas/Bloque';
import {DURACION_CUADROS} from './tiempo';
import {VideoPedidos} from './pedidos/Video';
import {ChatFlujo, Flujo} from './pedidos/Escenas';
import {DURACION_FLUJO, ESCENAS_FLUJO} from './pedidos/guion';
import {CierreFlujo} from './escenas/Marca';
import {DatxAnticipos, DURACION_1, DURACION_2, PedidosAnticipos} from './anticipos/Videos';
import {MiniaturaPedidosA, MiniaturaPedidosB, MiniaturaPedidosC, MiniaturaPedidosD, MiniaturaTablero} from './anticipos/Miniaturas';
import {EscenaPlaya, EscenaRenuncia, LaminaEquipo, LaminaPlanilla} from './renuncia/Laminas';
import {DUR_PRESENTACION, Presentacion} from './presentacion/Video';
import {Miniatura} from './presentacion/Miniatura';
import {LAMINAS_PRESENTACION} from './presentacion/Laminas';

loadFont({family: 'Figtree', url: staticFile('Figtree.woff2'), weight: '400 800'});
loadFont({family: 'JetBrains Mono', url: staticFile('JetBrainsMono.woff2'), weight: '500'});

const FONDO = '#082121';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="DatxDemo" component={DatxVideo} durationInFrames={DURACION_CUADROS} fps={30} width={1920} height={1080} />
    <Folder name="Escenas">
      <Composition id="Apertura" component={Apertura} durationInFrames={120} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: FONDO, flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}} />
      <Composition id="Pedido" component={Pedido} durationInFrames={603} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: FONDO}}} />
      <Composition id="Portal" component={Portal} durationInFrames={195} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: FONDO}}} />
      <Composition id="Bloque" component={Bloque} durationInFrames={510} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: FONDO}}} />
      <Composition id="Cierre" component={Cierre} durationInFrames={195} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: FONDO, flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}} />
    </Folder>
    <Composition id="PedidosDeposito" component={VideoPedidos} durationInFrames={DURACION_FLUJO} fps={30} width={1920} height={1080} />
    <Folder name="Escenas-Pedidos">
      <Composition id="ChatFlujo" component={ChatFlujo} durationInFrames={ESCENAS_FLUJO.chat} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: FONDO}}} />
      <Composition id="Flujo" component={Flujo} durationInFrames={ESCENAS_FLUJO.flujo} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: FONDO, overflow: 'hidden'}}} />
      <Composition id="CierreFlujo" component={CierreFlujo} durationInFrames={ESCENAS_FLUJO.cierre} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: FONDO, flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}} />
    </Folder>
    <Folder name="Con-anticipos">
      <Still id="MiniaturaTablero" component={MiniaturaTablero} width={1280} height={720} />
      <Still id="MiniaturaPedidosA" component={MiniaturaPedidosA} width={1280} height={720} />
      <Still id="MiniaturaPedidosB" component={MiniaturaPedidosB} width={1280} height={720} />
      <Still id="MiniaturaPedidosC" component={MiniaturaPedidosC} width={1280} height={720} />
      <Still id="MiniaturaPedidosD" component={MiniaturaPedidosD} width={1280} height={720} />
      <Composition id="DatxAnticipos" component={DatxAnticipos} durationInFrames={DURACION_1} fps={30} width={1920} height={1080} />
      <Composition id="PedidosAnticipos" component={PedidosAnticipos} durationInFrames={DURACION_2} fps={30} width={1920} height={1080} />
    </Folder>
    <Composition id="PresentacionDatx" component={Presentacion} durationInFrames={DUR_PRESENTACION} fps={30} width={1920} height={1080} />
    <Folder name="Presentacion">
      <Still id="Miniatura" component={Miniatura} width={1280} height={720} />
      {Object.entries(LAMINAS_PRESENTACION).map(([id, c]) => <Still key={id} id={id} component={c} width={1920} height={1080} />)}
    </Folder>
    <Folder name="Renuncia">
      <Still id="LaminaPlanilla" component={LaminaPlanilla} width={1920} height={1080} />
      <Still id="LaminaEquipo" component={LaminaEquipo} width={1920} height={1080} />
      <Still id="EscenaRenuncia" component={EscenaRenuncia} width={1920} height={1080} />
      <Still id="EscenaPlaya" component={EscenaPlaya} width={1920} height={1080} />
    </Folder>
  </>
);
