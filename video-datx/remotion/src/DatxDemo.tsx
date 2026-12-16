import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import './estilos.css';
import {LOGO_DEFS} from './logo';
import {T, cuadro} from './tiempo';
import {Apertura, Cierre} from './escenas/Marca';
import {Chat} from './escenas/Chat';
import {Portal} from './escenas/Portal';
import {Bloque} from './escenas/Bloque';
import {CLICS, Cursor, Fundido, Rotulos} from './escenas/Capas';

/** Escena en el rango [desde, hasta) segundos. */
const Escena: React.FC<{desde: number; hasta: number; children: React.ReactNode}> = ({desde, hasta, children}) => (
  <Sequence from={cuadro(desde)} durationInFrames={cuadro(hasta - desde)} layout="none">
    {children}
  </Sequence>
);

/** Efecto de sonido que suena en el segundo `en`. */
const Sfx: React.FC<{en: number; src: string; volumen?: number}> = ({en, src, volumen = 1}) => (
  <Sequence from={Math.max(0, cuadro(en))} layout="none">
    <Audio src={staticFile(src)} volume={volumen} />
  </Sequence>
);

export const DatxDemo: React.FC = () => (
  <AbsoluteFill style={{background: '#082121', fontFamily: 'Figtree, sans-serif'}}>
    <div dangerouslySetInnerHTML={{__html: LOGO_DEFS}} />

    <Escena desde={0} hasta={T.fin1}><Apertura /></Escena>
    <Escena desde={T.chat0} hasta={T.chat1}><Chat /></Escena>
    <Escena desde={T.portal0} hasta={T.expande1 + 0.6}><Portal /></Escena>
    <Escena desde={T.bloque0} hasta={T.cierre0 + 1}><Bloque /></Escena>
    <Escena desde={T.cierre0} hasta={T.DUR}><Cierre /></Escena>

    <Rotulos />
    <Cursor />
    <Fundido />

    {/* Audio: música original + efectos sincronizados (generados con audio.py) */}
    <Audio src={staticFile('audio/musica.wav')} volume={0.55} />
    <Sfx en={T.escribe0 - 0.02} src="audio/tecleo.wav" volumen={0.9} />
    {CLICS.map((c) => <Sfx key={c} en={c} src="audio/clic.wav" />)}
    {[...T.pasos.map((x) => x[1]), T.tarjeta + 0.3].map((s) => <Sfx key={s} en={s} src="audio/pop.wav" volumen={0.8} />)}
    {[T.chat0, T.portal0, T.expande0, T.cierre0].map((s) => <Sfx key={s} en={s - 0.35} src="audio/aire.wav" volumen={0.7} />)}
    <Sfx en={T.cambio0} src="audio/campana.wav" volumen={0.8} />
  </AbsoluteFill>
);
