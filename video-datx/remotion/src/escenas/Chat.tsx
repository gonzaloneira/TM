import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PROMPT} from '../datos';
import {Ico} from '../iconos';
import {T, einout, eout, p, useT, ventana} from '../tiempo';

/** Momento (s) en que aparece cada letra del prompt: ritmo humano, determinista. */
export const T_LETRAS: number[] = (() => {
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
  return acc.map((x) => T.escribe0 + ((T.escribe1 - T.escribe0) * x) / s);
})();

const PASOS: [React.ReactNode, React.ReactNode, string][] = [
  [<>Usando la definición oficial de <b>“Venta neta”</b></>, null, 'SUM(SalesAmount)'],
  [<>Probando las consultas en <b>Contoso</b></>, null, '3 regiones · 8 categorías'],
  [<>Armando el bloque</>, <>Bloque <b>“Ventas por región y categoría”</b> guardado en datx</>, 'indicadores · gráfico · tabla · filtro'],
];

const aparece = (t: number, a: number, d = 0.35, dy = 12): React.CSSProperties => {
  const k = p(t, a, a + d, eout);
  return {opacity: k, transform: `translateY(${dy * (1 - k)}px)`};
};

/** Escenas 2 y 3: el prompt y la IA trabajando (la <Sequence> empieza en T.chat0). */
export const Chat: React.FC = () => {
  const t = useT(T.chat0);
  const n = T_LETRAS.filter((x) => x <= t).length;
  const enviado = t >= T.enviar + 0.1;
  const escribiendo = t > T.escribe0 && t < T.escribe1;
  const caret = t > T.chat0 + 0.6 && !enviado && (escribiendo || Math.floor(t * 2.2) % 2 === 0);
  const kB = p(t, T.enviar + 0.1, T.enviar + 0.6, eout);

  return (
    <AbsoluteFill id="s2" className="escena" style={{opacity: ventana(t, T.chat0, T.chat1, 0.6)}}>
      <div
        className="ventana"
        style={{transform: `translateY(${30 * (1 - p(t, T.chat0, T.chat0 + 0.8, eout))}px) scale(${1 - 0.04 * p(t, T.chat1 - 0.9, T.chat1, einout)})`}}
      >
        <div className="ventana-barra"><i /><i /><i /><span>Asistente · conectado a datx</span></div>
        <div className="chat">
          <div className="vacio" style={{opacity: 1 - p(t, T.enviar, T.enviar + 0.4, einout)}}>
            <b>¿Qué bloque armamos hoy?</b>
            <small>Describilo con tus palabras y lo construyo con tus datos.</small>
          </div>
          <div className="conv">
            {enviado && (
              <div className="burbuja" style={{opacity: kB, transform: `translateY(${40 * (1 - kB)}px)`}}>{PROMPT}</div>
            )}
            {t >= T.enviar + 0.6 && (
              <div className="resp">
                <div className="avatar">IA</div>
                <div className="resp-cuerpo">
                  <div className="resp-txt" style={aparece(t, T.enviar + 0.7, 0.4, 10)}>Dale, lo armo con los datos de Contoso.</div>
                  {T.pasos.map(([a, b], i) => {
                    if (t < a) return null;
                    const hecho = t >= b;
                    const [txt, txtFin, det] = PASOS[i];
                    return (
                      <div key={i} className="paso" style={aparece(t, a, 0.3, 14)}>
                        <div className="est">
                          <div className="giro" style={{opacity: hecho ? 0 : 1, transform: `rotate(${t * 600}deg)`}} />
                          <div className="ok" style={{opacity: hecho ? 1 : 0, transform: `scale(${hecho ? 0.6 + 0.4 * p(t, b, b + 0.25, eout) : 0})`}}>✓</div>
                        </div>
                        <div className="txt">{hecho && txtFin ? txtFin : txt}</div>
                        <div className="det" style={{opacity: p(t, b, b + 0.35, eout)}}>{det}</div>
                      </div>
                    );
                  })}
                  {t >= T.final && <div className="final" style={aparece(t, T.final, 0.4, 10)}>Listo. Ya está en datx, junto a tus otros bloques.</div>}
                </div>
              </div>
            )}
          </div>
          <div className={'compositor' + (t > T.chat0 + 0.6 && !enviado ? ' foco' : '')}>
            <div className="entrada">
              {!enviado && n > 0 ? PROMPT.slice(0, n) : <span className="ph">Escribí lo que necesitás…</span>}
              {caret && <span className="caret" />}
            </div>
            <div
              className={'enviar' + (n > 0 && !enviado ? ' listo' : '')}
              style={{transform: `scale(${1 - 0.12 * Math.sin(Math.PI * p(t, T.enviar - 0.1, T.enviar + 0.1))})`}}
            >
              <Ico n="enviar" />
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
