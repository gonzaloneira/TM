import React from 'react';
import {Audio} from '@remotion/media';
import {Interactive, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cursor, type Punto} from '../componentes/Cursor';
import {Pantalla} from '../componentes/Pantalla';
import {Rotulo} from '../componentes/Rotulo';
import {PROMPT} from '../datos';
import {Ico} from '../iconos';
import {camara, eout, einout, p} from '../tiempo';

// Tiempos de la escena (segundos desde que empieza).
const ESCRIBE: [number, number] = [1.6, 7.4];
const ENVIA = 8.0;
const PASOS: [number, number][] = [[9.2, 10.0], [10.2, 11.0], [11.2, 12.0]];
const FINAL = 12.3;
const BOTON_ENVIAR: Punto = [1578, 997];

/** Momento de cada letra: ritmo humano, determinista. */
const LETRAS: number[] = (() => {
  const acc: number[] = [];
  let s = 0;
  for (let i = 0; i < PROMPT.length; i++) {
    const c = PROMPT[i];
    let d = 1 + 0.45 * Math.sin(i * 1.7) + 0.3 * Math.sin(i * 0.37);
    if (c === ' ') d *= 1.25;
    if (c === '.' || c === ',') d *= 2.6;
    s += d;
    acc.push(s);
  }
  return acc.map((x) => ESCRIBE[0] + ((ESCRIBE[1] - ESCRIBE[0]) * x) / s);
})();

const aparece = (t: number, a: number, dy = 12): React.CSSProperties => {
  const k = p(t, a, a + 0.35, eout);
  return {opacity: k, translate: `0 ${dy * (1 - k)}px`};
};

const ChatUI: React.FC<{t: number}> = ({t}) => {
  const n = LETRAS.filter((x) => x <= t).length;
  const enviado = t >= ENVIA + 0.1;
  const caret = !enviado && (t < ESCRIBE[1] || Math.floor(t * 2.2) % 2 === 0);
  const kB = p(t, ENVIA + 0.1, ENVIA + 0.6, eout);
  const pasos: [React.ReactNode, React.ReactNode, string][] = [
    [<>Usando la definición oficial de <b>“Venta neta”</b></>, null, 'SUM(SalesAmount)'],
    [<>Probando las consultas en <b>Contoso</b></>, null, '3 regiones · 8 categorías'],
    [<>Armando el bloque</>, <>Bloque <b>“Ventas por región y categoría”</b> guardado en <b>Comercial</b></>, 'indicadores · gráfico · tabla · filtro'],
  ];
  return (
    <div className="ui chat-app">
      <div className="ventana-barra"><i /><i /><i /><span>Asistente · conectado a datx</span></div>
      <div className="chat">
        <div className="vacio" style={{opacity: 1 - p(t, ENVIA, ENVIA + 0.4, einout)}}>
          <b>¿Qué bloque armamos hoy?</b>
          <small>Describilo con tus palabras y lo construyo con tus datos.</small>
        </div>
        <div className="conv">
          {enviado && <div className="burbuja" style={{opacity: kB, translate: `0 ${40 * (1 - kB)}px`}}>{PROMPT}</div>}
          {t >= ENVIA + 0.6 && (
            <div className="resp">
              <div className="avatar">IA</div>
              <div className="resp-cuerpo">
                <div className="resp-txt" style={aparece(t, ENVIA + 0.7, 10)}>Dale, lo armo con los datos de Contoso.</div>
                {PASOS.map(([a, b], i) => {
                  if (t < a) return null;
                  const hecho = t >= b;
                  const [txt, txtFin, det] = pasos[i];
                  return (
                    <div key={i} className="paso" style={aparece(t, a, 14)}>
                      <div className="est">
                        <div className="giro" style={{opacity: hecho ? 0 : 1, rotate: `${t * 600}deg`}} />
                        <div className="ok" style={{opacity: hecho ? 1 : 0, scale: String(hecho ? 0.6 + 0.4 * p(t, b, b + 0.25, eout) : 0)}}>✓</div>
                      </div>
                      <div className="txt">{hecho && txtFin ? txtFin : txt}</div>
                      <div className="det" style={{opacity: p(t, b, b + 0.35, eout)}}>{det}</div>
                    </div>
                  );
                })}
                {t >= FINAL && <div className="final" style={aparece(t, FINAL, 10)}>Listo. Ya está en datx, en la carpeta Comercial.</div>}
              </div>
            </div>
          )}
        </div>
        <div className={'compositor' + (!enviado ? ' foco' : '')}>
          <div className="entrada">
            {!enviado && n > 0 ? PROMPT.slice(0, n) : <span className="ph">Escribí lo que necesitás…</span>}
            {caret && <span className="caret" />}
          </div>
          <div className={'enviar' + (n > 0 && !enviado ? ' listo' : '')} style={{scale: String(1 - 0.12 * Math.sin(Math.PI * p(t, ENVIA - 0.1, ENVIA + 0.1)))}}>
            <Ico n="enviar" />
          </div>
        </div>
      </div>
      <Cursor t={t} desde={6.6} hasta={8.7} clics={[ENVIA]} ruta={[[6.6, [1300, 760]], [7.6, BOTON_ENVIAR], [8.7, BOTON_ENVIAR]]} />
    </div>
  );
};

const PedidoInner: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const [zoom, fx, fy] = camara(t, [
    [0, 1, 960, 540], [1.0, 1, 960, 540], [1.9, 1.45, 960, 990], [8.3, 1.45, 960, 990], [9.3, 1.12, 960, 330],
  ]);
  return (
    <>
      <Rotulo name="Paso 1" numero="1" entra={0.5} sale={8.5}>Pedilo con <em>tus palabras</em></Rotulo>
      <Rotulo name="Paso 2" numero="2" entra={8.8}>La IA usa <em>tus datos reales</em></Rotulo>
      <Pantalla zoom={zoom} foco={[fx, fy]}>
        <ChatUI t={t} />
      </Pantalla>
      <Sequence name="Tecleo" from={Math.round(1.6 * fps)} layout="none"><Audio src={staticFile('audio/tecleo.wav')} volume={0.9} /></Sequence>
      <Sequence name="Clic enviar" from={Math.round(8.0 * fps)} layout="none"><Audio src={staticFile('audio/clic.wav')} /></Sequence>
      <Sequence name="Paso listo 1" from={Math.round(10.0 * fps)} layout="none"><Audio src={staticFile('audio/pop.wav')} volume={0.8} /></Sequence>
      <Sequence name="Paso listo 2" from={Math.round(11.0 * fps)} layout="none"><Audio src={staticFile('audio/pop.wav')} volume={0.8} /></Sequence>
      <Sequence name="Paso listo 3" from={Math.round(12.0 * fps)} layout="none"><Audio src={staticFile('audio/pop.wav')} volume={0.8} /></Sequence>
    </>
  );
};

/** Escena: el prompt y la IA trabajando. */
export const Pedido = Interactive.create({Component: PedidoInner, layout: 'absolute-fill', schema: {...Interactive.backgroundSchema}});
