import React from 'react';
import {Easing, Interactive, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

/** Palabras que entran una tras otra con un resorte. */
export const Palabras: React.FC<{texto: string; destacarDesde?: number; desde: number; cada?: number}> = ({texto, destacarDesde = 999, desde, cada = 0.07}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <>
      {texto.split(' ').map((w, i) => {
        const k = spring({frame: frame - (desde + i * cada) * fps, fps, config: {damping: 200}});
        return (
          <span key={i} className="palabra" style={{opacity: k, translate: `0 ${40 * (1 - k)}px`}}>
            {i >= destacarDesde ? <em>{w}</em> : w}
          </span>
        );
      })}
    </>
  );
};

const Logo: React.FC<{desde: number; ancho: number}> = ({desde, ancho}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = spring({frame: frame - desde * fps, fps, config: {damping: 14, mass: 0.8}});
  return (
    <svg style={{width: ancho, height: ancho * 0.35, opacity: Math.min(1, k * 1.4), scale: String(0.85 + 0.15 * k)}}>
      <use href="#dxl0" />
    </svg>
  );
};

const AperturaInner: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <>
      <Logo desde={0.2} ancho={300} />
      <Interactive.Div
        name="Pregunta"
        style={{
          fontSize: 104, fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.03em', color: '#ECF4F3', textAlign: 'center', maxWidth: 1500, marginTop: 40,
          scale: interpolate(frame, [0, 4 * fps], [1, 1.04], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1), output: 'perceptual-scale'}),
        }}
      >
        <Palabras texto="¿Y si pidieras un tablero como se lo pedís a un compañero?" destacarDesde={9} desde={0.7} />
      </Interactive.Div>
    </>
  );
};

/** Escena: apertura. */
export const Apertura = Interactive.create({Component: AperturaInner, layout: 'absolute-fill', schema: {...Interactive.backgroundSchema}});

const CierreInner: React.FC<{lema?: string; destacarDesde?: number; tam?: number; ancho?: number}> = ({lema = 'Tus datos, en bloques.', destacarDesde = 2, tam = 120, ancho = 1600}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <>
      <Logo desde={0.5} ancho={520} />
      <Interactive.Div name="Lema" style={{fontSize: tam, fontWeight: 800, letterSpacing: '-0.03em', color: '#ECF4F3', marginTop: 50, textAlign: 'center', lineHeight: 1.1, maxWidth: ancho}}>
        <Palabras texto={lema} destacarDesde={destacarDesde} desde={1.2} cada={0.1} />
      </Interactive.Div>
      <Interactive.Div
        name="Sitio"
        style={{
          fontSize: 56, fontWeight: 600, color: '#A8EADF', marginTop: 30,
          opacity: interpolate(frame, [2.2 * fps, 2.9 * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)}),
          translate: interpolate(frame, [2.2 * fps, 2.9 * fps], ['0px 20px', '0px 0px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)}),
        }}
      >
        datx.com.ar
      </Interactive.Div>
    </>
  );
};

/** Escena: cierre. */
export const Cierre = Interactive.create({Component: CierreInner, layout: 'absolute-fill', schema: {...Interactive.backgroundSchema}});

/** Cierre del video de pedidos y depósito. */
const CierreFlujoInner: React.FC = () => <CierreInner lema="Un pedido, dos áreas, cero llamadas." destacarDesde={4} tam={104} ancho={1100} />;
export const CierreFlujo = Interactive.create({Component: CierreFlujoInner, layout: 'absolute-fill', schema: {...Interactive.backgroundSchema}});

/** Apertura corta: solo el logo. */
const SoloLogoInner: React.FC = () => <Logo desde={0.1} ancho={420} />;
export const SoloLogo = Interactive.create({Component: SoloLogoInner, layout: 'absolute-fill', schema: {...Interactive.backgroundSchema}});
