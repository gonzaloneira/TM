import React from 'react';
import {Composition, Folder, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {DatxVideo} from './Video';
import {Apertura, Cierre} from './escenas/Marca';
import {Pedido} from './escenas/Pedido';
import {Portal} from './escenas/Portal';
import {Bloque} from './escenas/Bloque';
import {DURACION_CUADROS} from './tiempo';

loadFont({family: 'Figtree', url: staticFile('Figtree.woff2'), weight: '400 800'});
loadFont({family: 'JetBrains Mono', url: staticFile('JetBrainsMono.woff2'), weight: '500'});

const FONDO = '#082121';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="DatxDemo" component={DatxVideo} durationInFrames={DURACION_CUADROS} fps={30} width={1920} height={1080} />
    <Folder name="Escenas">
      <Composition id="Apertura" component={Apertura} durationInFrames={120} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: FONDO, flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}} />
      <Composition id="Pedido" component={Pedido} durationInFrames={435} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: FONDO}}} />
      <Composition id="Portal" component={Portal} durationInFrames={195} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: FONDO}}} />
      <Composition id="Bloque" component={Bloque} durationInFrames={510} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: FONDO}}} />
      <Composition id="Cierre" component={Cierre} durationInFrames={195} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: FONDO, flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}} />
    </Folder>
  </>
);
