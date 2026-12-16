import React from 'react';
import {Composition, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {DatxDemo} from './DatxDemo';
import {DURACION_CUADROS, FPS} from './tiempo';

loadFont({family: 'Figtree', url: staticFile('Figtree.woff2'), weight: '400 800'});
loadFont({family: 'JetBrains Mono', url: staticFile('JetBrainsMono.woff2'), weight: '500'});

export const RemotionRoot: React.FC = () => (
  <Composition id="DatxDemo" component={DatxDemo} durationInFrames={DURACION_CUADROS} fps={FPS} width={1920} height={1080} />
);
