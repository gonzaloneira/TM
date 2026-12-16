import React from 'react';
import {Audio} from '@remotion/media';
import {springTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {AbsoluteFill, Easing, interpolate, Sequence, staticFile, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import '../estilos.css';
import {LOGO_DEFS} from '../logo';
import {OcultarRotulos} from '../componentes/Rotulo';
import {Anticipo} from './Anticipo';

export const FONDO = 'radial-gradient(1100px 700px at 50% 120%, rgba(32,212,154,.18), transparent 70%), radial-gradient(900px 600px at 0% -20%, rgba(19,131,108,.28), transparent 70%), #082121';
export const CENTRADO: React.CSSProperties = {background: FONDO, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', isolation: 'isolate'};
export const TRANS = 18;
/** Cuadros que dura cada pantalla de anticipo. */
export const DUR_ANTICIPO = 84;

/** Un tramo del video: una pantalla de anticipo o un pedazo de una escena (desde el cuadro `desde`). */
export type Tramo =
  | {tipo: 'anticipo'; numero: string; texto: string; destacarDesde: number}
  | {tipo: 'escena'; nombre: string; dur: number; desde?: number; centrado?: boolean; entra?: 'fade' | 'abajo' | 'derecha'; render: () => React.ReactNode};

export const durTramo = (t: Tramo) => (t.tipo === 'anticipo' ? DUR_ANTICIPO : t.dur);
export const duracionTotal = (tramos: Tramo[]) => tramos.reduce((a, t) => a + durTramo(t), 0) - (tramos.length - 1) * TRANS;
/** Cuadro en que empieza cada tramo. */
export const inicios = (tramos: Tramo[]) => {
  const r: number[] = [];
  let f = 0;
  for (const t of tramos) {
    r.push(f);
    f += durTramo(t) - TRANS;
  }
  return r;
};

const suave = springTiming({config: {damping: 200}, durationInFrames: TRANS});

const FundidoFinal: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill
      style={{backgroundColor: '#000', opacity: interpolate(frame, [durationInFrames - 36, durationInFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)})}}
    />
  );
};

/** Arma el video: tramos con transiciones, música y un "aire" al entrar cada anticipo. */
export const LineaDeTiempo: React.FC<{tramos: Tramo[]; musica: string}> = ({tramos, musica}) => {
  const ini = inicios(tramos);
  const seq: React.ReactNode[] = [];
  tramos.forEach((tr, i) => {
    if (i > 0) {
      const entra = tr.tipo === 'escena' ? tr.entra ?? 'fade' : 'fade';
      const presentation = entra === 'abajo' ? slide({direction: 'from-bottom'}) : entra === 'derecha' ? slide({direction: 'from-right'}) : fade();
      seq.push(<TransitionSeries.Transition key={'tr' + i} presentation={presentation} timing={suave} />);
    }
    if (tr.tipo === 'anticipo') {
      seq.push(
        <TransitionSeries.Sequence key={i} name={'Anticipo ' + tr.numero} durationInFrames={DUR_ANTICIPO}>
          <AbsoluteFill style={{...CENTRADO, display: 'flex'}}>
            <Anticipo numero={tr.numero} texto={tr.texto} destacarDesde={tr.destacarDesde} />
          </AbsoluteFill>
        </TransitionSeries.Sequence>,
      );
    } else {
      seq.push(
        <TransitionSeries.Sequence key={i} name={tr.nombre} durationInFrames={tr.dur}>
          <AbsoluteFill style={{background: FONDO, isolation: 'isolate', overflow: 'hidden'}}>
            <Sequence from={-(tr.desde ?? 0)} layout="none">{tr.render()}</Sequence>
          </AbsoluteFill>
        </TransitionSeries.Sequence>,
      );
    }
  });
  return (
    <OcultarRotulos.Provider value>
      <AbsoluteFill style={{backgroundColor: '#082121', fontFamily: 'Figtree, sans-serif'}}>
        <div dangerouslySetInnerHTML={{__html: LOGO_DEFS}} />
        <TransitionSeries name="Escenas">{seq}</TransitionSeries>
        <FundidoFinal />
        <Track name="Música">
          <Audio name="Música" src={staticFile('audio/' + musica)} volume={0.55} />
        </Track>
        <Track name="Transiciones">
          {tramos.map((tr, i) =>
            tr.tipo === 'anticipo' ? <Audio key={i} name={'Aire ' + tr.numero} src={staticFile('audio/aire.wav')} from={Math.max(0, ini[i] - 6)} volume={0.5} /> : null,
          )}
        </Track>
      </AbsoluteFill>
    </OcultarRotulos.Provider>
  );
};
