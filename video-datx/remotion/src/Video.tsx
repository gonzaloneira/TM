import React from 'react';
import {Audio} from '@remotion/media';
import {springTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {AbsoluteFill, Easing, interpolate, staticFile, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import './estilos.css';
import {LOGO_DEFS} from './logo';
import {Apertura, Cierre} from './escenas/Marca';
import {Pedido} from './escenas/Pedido';
import {Portal} from './escenas/Portal';
import {Bloque} from './escenas/Bloque';

const FONDO = 'radial-gradient(1100px 700px at 50% 120%, rgba(32,212,154,.18), transparent 70%), radial-gradient(900px 600px at 0% -20%, rgba(19,131,108,.28), transparent 70%), #082121';

const FundidoFinal: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000',
        opacity: interpolate(frame, [durationInFrames - 36, durationInFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}),
      }}
    />
  );
};

export const DatxVideo: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#082121', fontFamily: 'Figtree, sans-serif'}}>
      <div dangerouslySetInnerHTML={{__html: LOGO_DEFS}} />
      <TransitionSeries name="Escenas">
        <TransitionSeries.Sequence name="Apertura" durationInFrames={120}>
          <Apertura name="Apertura" style={{background: FONDO, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', isolation: 'isolate'}} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({direction: 'from-bottom'})}
          timing={springTiming({config: {damping: 200}, durationInFrames: 18})}
        />
        <TransitionSeries.Sequence name="Pedido" durationInFrames={603}>
          <Pedido name="Pedido" style={{background: FONDO, isolation: 'isolate'}} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({direction: 'from-right'})}
          timing={springTiming({config: {damping: 200}, durationInFrames: 18})}
        />
        <TransitionSeries.Sequence name="Portal" durationInFrames={195}>
          <Portal name="Portal" style={{background: FONDO, isolation: 'isolate'}} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={springTiming({config: {damping: 200}, durationInFrames: 18})} />
        <TransitionSeries.Sequence name="Bloque" durationInFrames={510}>
          <Bloque name="Bloque" style={{background: FONDO, isolation: 'isolate'}} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={springTiming({config: {damping: 200}, durationInFrames: 18})} />
        <TransitionSeries.Sequence name="Cierre" durationInFrames={195}>
          <Cierre name="Cierre" style={{background: FONDO, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', isolation: 'isolate'}} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <FundidoFinal />
      <Track name="Música">
        <Audio name="Música" src={staticFile('audio/musica.wav')} volume={0.55} />
      </Track>
      <Track name="Transiciones">
        <Audio name="Aire 1" src={staticFile('audio/aire.wav')} from={Math.round(3.1 * fps)} volume={0.6} />
        <Audio name="Aire 2" src={staticFile('audio/aire.wav')} from={Math.round(22.6 * fps)} volume={0.6} />
        <Audio name="Aire 3" src={staticFile('audio/aire.wav')} from={Math.round(44.9 * fps)} volume={0.6} />
      </Track>
    </AbsoluteFill>
  );
};
