import React from 'react';
import {Ico} from '../iconos';
import {eout, einout, p} from '../tiempo';
import {Cursor, type Punto} from './Cursor';

export type PasoChat = {a: number; b: number; txt: React.ReactNode; txtFin?: React.ReactNode; det: string};

export type GuionChat = {
  prompt: string;
  escribe: [number, number];
  envia: number;
  intro: string;
  pasos: PasoChat[];
  final?: [number, string];
  /** Cursor que va al botón de enviar: [aparece, llega, se va]. */
  cursor: [number, number, number];
  /** Al enviar, el pedido y la cámara quedan quietos (la escena termina ahí, sin conversación). */
  quieto?: boolean;
  /** Pregunta del chat vacío. */
  titulo?: string;
};

export const BOTON_ENVIAR: Punto = [1578, 997];

/** Momento de cada letra: ritmo humano, determinista (igual que audio.py). */
export const tiemposLetras = (texto: string, [a, b]: [number, number]): number[] => {
  const acc: number[] = [];
  let s = 0;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    let d = 1 + 0.45 * Math.sin(i * 1.7) + 0.3 * Math.sin(i * 0.37);
    if (c === ' ') d *= 1.25;
    if (c === '.' || c === ',') d *= 2.6;
    s += d;
    acc.push(s);
  }
  return acc.map((x) => a + ((b - a) * x) / s);
};

const aparece = (t: number, a: number, dy = 12): React.CSSProperties => {
  const k = p(t, a, a + 0.35, eout);
  return {opacity: k, translate: `0 ${dy * (1 - k)}px`};
};

/** Chat del asistente de datx: se escribe el pedido, se envía y la IA muestra sus pasos. */
export const ChatUI: React.FC<{t: number; guion: GuionChat}> = ({t, guion}) => {
  const {prompt, escribe, envia, intro, pasos, final, cursor, quieto} = guion;
  const letras = React.useMemo(() => tiemposLetras(prompt, escribe), [prompt, escribe]);
  const n = letras.filter((x) => x <= t).length;
  const enviado = !quieto && t >= envia + 0.1;
  const caret = !enviado && !(quieto && t >= envia) && (t < escribe[1] || Math.floor(t * 2.2) % 2 === 0);
  const kB = p(t, envia + 0.1, envia + 0.6, eout);
  return (
    <div className="ui chat-app">
      <div className="ventana-barra"><i /><i /><i /><span>Asistente · conectado a datx</span></div>
      <div className="chat">
        <div className="vacio" style={{opacity: quieto ? 1 : 1 - p(t, envia, envia + 0.4, einout)}}>
          <b>{guion.titulo ?? '¿Qué bloque armamos hoy?'}</b>
          <small>Describilo con tus palabras y lo construyo con tus datos.</small>
        </div>
        <div className="conv">
          {enviado && <div className="burbuja" style={{opacity: kB, translate: `0 ${40 * (1 - kB)}px`}}>{prompt}</div>}
          {t >= envia + 0.6 && (intro || pasos.length > 0) && (
            <div className="resp">
              <div className="avatar">IA</div>
              <div className="resp-cuerpo">
                <div className="resp-txt" style={aparece(t, envia + 0.7, 10)}>{intro}</div>
                {pasos.map(({a, b, txt, txtFin, det}, i) => {
                  if (t < a) return null;
                  const hecho = t >= b;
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
                {final && t >= final[0] && <div className="final" style={aparece(t, final[0], 10)}>{final[1]}</div>}
              </div>
            </div>
          )}
        </div>
        <div className={'compositor' + (!enviado ? ' foco' : '')}>
          <div className="entrada">
            {!enviado && n > 0 ? prompt.slice(0, n) : <span className="ph">Escribí lo que necesitás…</span>}
            {caret && <span className="caret" />}
          </div>
          <div className={'enviar' + (n > 0 && !enviado ? ' listo' : '')} style={{scale: String(1 - 0.12 * Math.sin(Math.PI * p(t, envia - 0.1, envia + 0.1)))}}>
            <Ico n="enviar" />
          </div>
        </div>
      </div>
      <Cursor t={t} desde={cursor[0]} hasta={cursor[2]} clics={[envia]} ruta={[[cursor[0], [1760, 720]], [cursor[1], BOTON_ENVIAR], [cursor[2], BOTON_ENVIAR]]} />
    </div>
  );
};
