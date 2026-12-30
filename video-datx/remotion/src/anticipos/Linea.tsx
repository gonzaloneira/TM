import React from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Easing, interpolate, Series, staticFile, Sequence, Track, useCurrentFrame} from 'remotion';
import '../estilos.css';
import {LOGO_DEFS} from '../logo';
import {OcultarRotulos} from '../componentes/Rotulo';
import {Anticipo, Listo} from './Anticipo';

export const FONDO = 'radial-gradient(1100px 700px at 50% 120%, rgba(32,212,154,.18), transparent 70%), radial-gradient(900px 600px at 0% -20%, rgba(19,131,108,.28), transparent 70%), #082121';
export const CENTRADO: React.CSSProperties = {background: 'transparent', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', isolation: 'isolate'};
/** Cuadros que dura cada pantalla de anticipo (frase grande). */
export const DUR_ANTICIPO = 120;
/** Cuadros del fundido de entrada y de salida de cada tramo (sin superponerse: se pasa por el fondo). */
const FUNDIDO = 12;

/** Un tramo del video: una pantalla de anticipo o un pedazo de una escena (desde el cuadro `desde`). */
export type Tramo =
  | {tipo: 'anticipo'; numero?: string; texto: string; destacarDesde: number}
  | {tipo: 'listo'; texto: string; destacarDesde: number}
  | {tipo: 'escena'; nombre: string; dur: number; desde?: number; pegado?: boolean; render: () => React.ReactNode};

export const durTramo = (t: Tramo) => (t.tipo === 'escena' ? t.dur : DUR_ANTICIPO);
export const duracionTotal = (tramos: Tramo[]) => tramos.reduce((a, t) => a + durTramo(t), 0);
/** Cuadro en que empieza cada tramo. */
export const inicios = (tramos: Tramo[]) => {
  const r: number[] = [];
  let f = 0;
  for (const t of tramos) {
    r.push(f);
    f += durTramo(t);
  }
  return r;
};

const e = Easing.inOut(Easing.cubic);
/** Fundido desde y hacia el fondo; `pegado` en la entrada o la salida es un corte directo. */
const Envolvente: React.FC<{dur: number; entra: boolean; sale: boolean; anticipo: boolean; children: React.ReactNode}> = ({dur, entra, sale, anticipo, children}) => {
  const f = useCurrentFrame();
  const kIn = entra ? interpolate(f, [0, FUNDIDO], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e}) : 1;
  const kOut = sale ? interpolate(f, [dur - FUNDIDO, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e}) : 1;
  const desliza = anticipo ? -30 * (1 - kOut) : 0;
  const escala = anticipo ? 1 : 0.985 + 0.015 * kIn;
  return <AbsoluteFill style={{opacity: Math.min(kIn, kOut), translate: `0 ${desliza}px`, scale: String(escala)}}>{children}</AbsoluteFill>;
};

/** Arma el video: tramos uno tras otro, música y un "aire" al entrar cada anticipo. */
export const LineaDeTiempo: React.FC<{tramos: Tramo[]; musica: string}> = ({tramos, musica}) => {
  const ini = inicios(tramos);
  const total = duracionTotal(tramos);
  return (
    <OcultarRotulos.Provider value>
      <AbsoluteFill style={{background: FONDO, fontFamily: 'Figtree, sans-serif'}}>
        <div dangerouslySetInnerHTML={{__html: LOGO_DEFS}} />
        <Series>
          {tramos.map((tr, i) => {
            const sig = tramos[i + 1];
            const entra = i > 0 && !(tr.tipo === 'escena' && tr.pegado);
            const sale = !(sig && sig.tipo === 'escena' && sig.pegado);
            const dur = durTramo(tr);
            return (
              <Series.Sequence key={i} name={tr.tipo === 'anticipo' ? 'Anticipo ' + (tr.numero ?? '') : tr.tipo === 'listo' ? 'Listo' : tr.nombre} durationInFrames={dur}>
                <Envolvente dur={dur} entra={entra} sale={sale} anticipo={tr.tipo !== 'escena'}>
                  {tr.tipo !== 'escena' ? (
                    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
                      {tr.tipo === 'listo' ? (
                        <Listo texto={tr.texto} destacarDesde={tr.destacarDesde} dur={dur} />
                      ) : (
                        <Anticipo numero={tr.numero} texto={tr.texto} destacarDesde={tr.destacarDesde} dur={dur} />
                      )}
                    </AbsoluteFill>
                  ) : (
                    <AbsoluteFill style={{isolation: 'isolate', overflow: 'hidden'}}>
                      <Sequence from={-(tr.desde ?? 0)} layout="none">{tr.render()}</Sequence>
                    </AbsoluteFill>
                  )}
                </Envolvente>
              </Series.Sequence>
            );
          })}
        </Series>
        <FundidoFinal total={total} />
        <Track name="Música">
          <Audio name="Música" src={staticFile('audio/' + musica)} volume={0.55} />
        </Track>
        <Track name="Transiciones">
          {tramos.map((tr, i) =>
            tr.tipo !== 'escena' ? <Audio key={i} name={'Aire ' + (tr.tipo === 'listo' ? 'listo' : tr.numero)} src={staticFile('audio/aire.wav')} from={Math.max(0, ini[i] - 8)} volume={0.5} /> : null,
          )}
        </Track>
        <Track name="Listo">
          {tramos.map((tr, i) => (tr.tipo === 'listo' ? <Audio key={i} name="Campana" src={staticFile('audio/campana.wav')} from={ini[i] + 10} volume={0.55} /> : null))}
        </Track>
      </AbsoluteFill>
    </OcultarRotulos.Provider>
  );
};

const FundidoFinal: React.FC<{total: number}> = ({total}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{backgroundColor: '#000', opacity: interpolate(f, [total - 36, total], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e})}} />;
};
