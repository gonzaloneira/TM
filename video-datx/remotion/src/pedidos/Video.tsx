import React from 'react';
import {Audio} from '@remotion/media';
import {springTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {AbsoluteFill, Easing, interpolate, staticFile, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import '../estilos.css';
import {LOGO_DEFS} from '../logo';
import {CierreFlujo, SoloLogo} from '../escenas/Marca';
import {ChatFlujo, Flujo} from './Escenas';
import {ESCENAS_FLUJO as E, TRANS_FLUJO} from './guion';

const FONDO = 'radial-gradient(1100px 700px at 50% 120%, rgba(32,212,154,.18), transparent 70%), radial-gradient(900px 600px at 0% -20%, rgba(19,131,108,.28), transparent 70%), #082121';
const centrado: React.CSSProperties = {background: FONDO, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', isolation: 'isolate'};
const suave = springTiming({config: {damping: 200}, durationInFrames: TRANS_FLUJO});

const FundidoFinal: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill
      style={{backgroundColor: '#000', opacity: interpolate(frame, [durationInFrames - 36, durationInFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)})}}
    />
  );
};

/** Video 2: un flujo de pedidos entre ventas (celular) y depósito (compu). */
export const VideoPedidos: React.FC = () => {
  const {fps} = useVideoConfig();
  const inicioChat = (E.logo - TRANS_FLUJO) / fps;
  const inicioFlujo = inicioChat + (E.chat - TRANS_FLUJO) / fps;
  const inicioCierre = inicioFlujo + (E.flujo - TRANS_FLUJO) / fps;
  return (
    <AbsoluteFill style={{backgroundColor: '#082121', fontFamily: 'Figtree, sans-serif'}}>
      <div dangerouslySetInnerHTML={{__html: LOGO_DEFS}} />
      <TransitionSeries name="Escenas">
        <TransitionSeries.Sequence name="Logo" durationInFrames={E.logo}>
          <SoloLogo name="Logo" style={centrado} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={slide({direction: 'from-bottom'})} timing={suave} />
        <TransitionSeries.Sequence name="Chat" durationInFrames={E.chat}>
          <ChatFlujo name="Chat" style={{background: FONDO, isolation: 'isolate'}} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={slide({direction: 'from-right'})} timing={suave} />
        <TransitionSeries.Sequence name="Flujo" durationInFrames={E.flujo}>
          <Flujo name="Flujo" style={{background: FONDO, isolation: 'isolate', overflow: 'hidden'}} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={suave} />
        <TransitionSeries.Sequence name="Cierre" durationInFrames={E.cierre}>
          <CierreFlujo name="Cierre" style={centrado} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <FundidoFinal />
      <Track name="Música">
        <Audio name="Música" src={staticFile('audio/musica-pedidos.wav')} volume={0.55} />
      </Track>
      <Track name="Transiciones">
        <Audio name="Aire 1" src={staticFile('audio/aire.wav')} from={Math.round((inicioChat - 0.3) * fps)} volume={0.6} />
        <Audio name="Aire 2" src={staticFile('audio/aire.wav')} from={Math.round((inicioFlujo - 0.3) * fps)} volume={0.6} />
        <Audio name="Aire 3" src={staticFile('audio/aire.wav')} from={Math.round((inicioCierre - 0.3) * fps)} volume={0.6} />
      </Track>
    </AbsoluteFill>
  );
};
