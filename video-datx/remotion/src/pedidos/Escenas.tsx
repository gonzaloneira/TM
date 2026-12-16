import React from 'react';
import {Audio} from '@remotion/media';
import {Interactive, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ChatUI, type GuionChat} from '../componentes/Chat';
import {Cursor} from '../componentes/Cursor';
import {Pantalla} from '../componentes/Pantalla';
import {Rotulo} from '../componentes/Rotulo';
import {camara, eout, einout, lerp, p} from '../tiempo';
import {Celular} from './Celular';
import {BOTON_ARMADO, BOTON_DESPACHAR, CAMPO_REMITO, COL, Deposito, enPC} from './Deposito';
import {DEPOSITO, LENTO, NUEVO, PORTAL, PROMPT_FLUJO, TF, TOQUE_TARJETA, VENTAS} from './guion';
import './pedidos.css';

const Sfx: React.FC<{nombre: string; s: number; archivo: string; volumen?: number}> = ({nombre, s, archivo, volumen = 1}) => {
  const {fps} = useVideoConfig();
  return (
    <Sequence name={nombre} from={Math.round(s * fps)} layout="none">
      <Audio src={staticFile('audio/' + archivo)} volume={volumen} />
    </Sequence>
  );
};

/* ---------- Escena: el pedido a la IA ---------- */

export const GUION_FLUJO: GuionChat = {
  prompt: PROMPT_FLUJO,
  escribe: [1.2, 11.2],
  envia: 13.2,
  intro: 'Dale, armo el flujo entre ventas y depósito.',
  pasos: [
    {a: 14.2, b: 14.9, txt: <>Creando la tabla de pedidos en tu <b>base propia</b></>, det: 'pedidos · artículos · estados'},
    {a: 15, b: 15.7, txt: <>Armando el bloque de ventas</>, txtFin: <>Bloque <b>“Vendedor: Pedidos de ventas”</b> guardado en <b>Comercial</b></>, det: 'carga desde el celular'},
    {a: 15.8, b: 16.5, txt: <>Armando el bloque de depósito</>, txtFin: <>Bloque <b>“Depósito: armado y despacho”</b> guardado en <b>Comercial</b></>, det: 'armar · despachar'},
  ],
  final: [16.8, 'Listo. Los dos bloques ya están en datx y comparten los mismos pedidos.'],
  cursor: [11.6, 12.6, 13.8],
};

export const ChatFlujoEscena: React.FC<{guion: GuionChat}> = ({guion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const [zoom, fx, fy] = camara(t, [[0, 1, 960, 540], [0.5, 1, 960, 540], [1.2, 1.45, 960, 860], [13.4, 1.45, 960, 860], [14.3, 1.3, 960, 420]]);
  return (
    <>
      <Rotulo name="Paso 1" numero="1" entra={0.3} sale={13.6}>Pedí el flujo con <em>tus palabras</em></Rotulo>
      <Rotulo name="Paso 2" numero="2" entra={13.9}>La IA arma <em>los dos bloques</em></Rotulo>
      <Pantalla zoom={zoom} foco={[fx, fy]}>
        <ChatUI t={t} guion={guion} />
      </Pantalla>
      <Sfx nombre="Tecleo" s={1.2} archivo="tecleo-pedidos.wav" volumen={0.9} />
      <Sfx nombre="Clic enviar" s={13.2} archivo="clic.wav" />
      <Sfx nombre="Paso listo 1" s={14.9} archivo="pop.wav" volumen={0.8} />
      <Sfx nombre="Paso listo 2" s={15.7} archivo="pop.wav" volumen={0.8} />
      <Sfx nombre="Paso listo 3" s={16.5} archivo="pop.wav" volumen={0.8} />
    </>
  );
};

const ChatFlujoInner: React.FC = () => <ChatFlujoEscena guion={GUION_FLUJO} />;

/** Escena: se pide el flujo en el chat de datx. */
export const ChatFlujo = Interactive.create({Component: ChatFlujoInner, layout: 'absolute-fill', schema: {...Interactive.backgroundSchema}});

/* ---------- Escena: celular de ventas y compu de depósito ---------- */

/** Pose del celular: [izquierda, arriba, escala]. Primero solo, a la derecha; después a la izquierda, junto a la compu. */
const poseCel = (t: number): [number, number, number] => {
  const k = p(t, TF.divide[0], TF.divide[1], einout);
  return [lerp(1100, 220, k), lerp(125, 235, k), lerp(1, 0.88, k)];
};
/** Punto de la pantalla del celular → escenario. */
const enCel = (t: number, x: number, y: number): [number, number] => {
  const [l, a, s] = poseCel(t);
  return [l + (14 + x) * s, a + (14 + y) * s];
};

const TOMAS: [number, number, number, number][] = [
  [-PORTAL, 1, 960, 540], [-PORTAL + 0.6, 1, 960, 540], [-PORTAL + 1.3, 1.7, 1076, 470], [0.3, 1.7, 1076, 470],
  [1.3, 1.9, 1100, 520], [3.6, 1.9, 1100, 545], [4.4, 1.9, 1100, 590], [5.9, 1.9, 1100, 600], [6.6, 1.9, 1100, 700], [7.9, 1.9, 1100, 720],
  [8.8, 1, 960, 540], [12.9, 1, 960, 540],
  [13.5, 1.75, 985, 790], [14.1, 1.75, 985, 790], [14.9, 1.75, 1565, 790], [15.0, 1.75, 1565, 790],
  [15.6, 1.8, 396, 560], [16.9, 1.8, 396, 560],
  [17.5, 1.75, 1565, 790], [20.0, 1.75, 1565, 790],
  [20.6, 1.8, 396, 580], [22.0, 1.8, 396, 580],
  [22.9, 1, 960, 540],
];

const Quien: React.FC<{x: number; y: number; av: string; color: string; nombre: string; area: string; k: number}> = ({x, y, av, color, nombre, area, k}) => (
  <div className="pd-quien" style={{left: x, top: y, opacity: k, translate: `0 ${14 * (1 - k)}px`}}>
    <span className="av" style={{background: color}}>{av}</span>
    {nombre} <small>· {area}</small>
  </div>
);

const FlujoInner: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps / LENTO - PORTAL;
  const [zoom, fx, fy] = camara(t, TOMAS);
  const [cl, ca, cs] = poseCel(t);
  const kEntra = p(t, TF.entra - PORTAL, TF.entra - PORTAL + 0.8, eout);
  const kPC = p(t, TF.divide[0] + 0.15, TF.divide[1] + 0.1, eout);
  const kChips = p(t, TF.divide[1], TF.divide[1] + 0.5, eout) * (1 - p(zoom, 1.03, 1.15));
  // Tarjeta que viaja del celular a la compu
  const kV = p(t, TF.vuela[0], TF.vuela[1], einout);
  const desde = enCel(t, 40, 280);
  const hasta = enPC(COL.izq + 30, COL.segundo + 12);
  const vx = lerp(desde[0], hasta[0], kV);
  const vy = lerp(desde[1], hasta[1], kV) - 170 * Math.sin(Math.PI * kV);
  const vVis = t >= TF.vuela[0] && t < TF.vuela[1] + 0.05;
  return (
    <>
      <div
        className="pd-escenario"
        style={{translate: `${960 - fx * zoom}px ${540 - fy * zoom}px`, scale: String(zoom)}}
      >
        {kPC > 0 && (
          <div style={{position: 'absolute', inset: 0, translate: `${900 * (1 - kPC)}px 0`, opacity: kPC}}>
            <Deposito t={t} />
          </div>
        )}
        <Quien x={cl + 40} y={ca - 52} av={VENTAS.iniciales} color="#B0D86E" nombre={VENTAS.corto} area={VENTAS.area} k={Math.max(kChips, kEntra * (1 - p(t, TF.divide[0] - 0.4, TF.divide[0])))} />
        <Quien x={700} y={183} av={DEPOSITO.iniciales} color="#20D49A" nombre={DEPOSITO.corto} area={DEPOSITO.area} k={kChips} />
        <div className="pd-tel" style={{translate: `${cl}px ${ca + 500 * (1 - kEntra)}px`, scale: String(cs), opacity: kEntra}}>
          <Celular t={t} />
        </div>
        {vVis && (
          <div className="pd-vuela" style={{translate: `${vx}px ${vy}px`, scale: String(1 + 0.25 * Math.sin(Math.PI * kV))}}>
            <span className="num">N.º {NUEVO.n}</span>{NUEVO.cliente}
          </div>
        )}
        <Cursor
          t={t} desde={12.9} hasta={20.0} clics={[TF.armado, TF.remito[0], TF.despacha]}
          ruta={[[12.9, [1300, 760]], [13.7, BOTON_ARMADO], [14.1, BOTON_ARMADO], [14.9, [BOTON_ARMADO[0] + 580, BOTON_ARMADO[1]]], [16.9, [BOTON_ARMADO[0] + 580, BOTON_ARMADO[1]]], [17.45, CAMPO_REMITO], [18.8, CAMPO_REMITO], [19.15, BOTON_DESPACHAR], [20.0, BOTON_DESPACHAR]]}
        />
      </div>
      <Rotulo name="Paso 3" numero="3" entra={0.3 * LENTO} sale={(8.7 + PORTAL) * LENTO} style={{top: 400, left: 150, width: 720, whiteSpace: 'normal', lineHeight: 1.1}}>
        <span>Ventas lo carga <em>desde el celular</em></span>
      </Rotulo>
      <Rotulo name="Paso 4" numero="4" entra={(9.6 + PORTAL) * LENTO} sale={(12.9 + PORTAL) * LENTO} clase="pd-pill">Depósito lo ve <em>al instante</em></Rotulo>
      <Rotulo name="Paso 5" numero="5" entra={(13.2 + PORTAL) * LENTO} sale={(22.1 + PORTAL) * LENTO} clase="pd-pill">Cada paso, <em>a la vista de los dos</em></Rotulo>
      <Rotulo name="Paso 6" numero="✓" entra={(22.5 + PORTAL) * LENTO} clase="pd-pill">Sin llamadas <em>ni planillas</em></Rotulo>

      {[TF.cliente[0], TF.art1[0], TF.cant1[0], TF.agregar, TF.art2[0], TF.cant2[0], TF.obs[0], TF.guardar, TF.todos].map((s, i) => (
        <Sfx key={i} nombre={'Toque ' + (i + 1)} s={((s) + PORTAL) * LENTO} archivo="clic.wav" volumen={0.55} />
      ))}
      {[TF.cliente[1], TF.art1[1], TF.art2[1], TF.obs[1], TF.remito[1]].map((s, i) => (
        <Sfx key={i} nombre={'Teclas ' + (i + 1)} s={((s) + PORTAL) * LENTO} archivo="tecleo-corto.wav" volumen={0.7} />
      ))}
      <Sfx nombre="Toque bloque" s={(TOQUE_TARJETA + PORTAL) * LENTO} archivo="clic.wav" volumen={0.7} />
      <Sfx nombre="Aviso cargado" s={((TF.avisoTel[0]) + PORTAL) * LENTO} archivo="pop.wav" volumen={0.8} />
      <Sfx nombre="Vuela" s={((TF.vuela[0] - 0.2) + PORTAL) * LENTO} archivo="aire.wav" volumen={0.7} />
      <Sfx nombre="Llega" s={((TF.vuela[1]) + PORTAL) * LENTO} archivo="pop.wav" volumen={0.9} />
      <Sfx nombre="Clic armado" s={((TF.armado) + PORTAL) * LENTO} archivo="clic.wav" />
      <Sfx nombre="Celu armado" s={((TF.telArmado) + PORTAL) * LENTO} archivo="pop.wav" volumen={0.9} />
      <Sfx nombre="Clic remito" s={((TF.remito[0]) + PORTAL) * LENTO} archivo="clic.wav" volumen={0.8} />
      <Sfx nombre="Clic despachar" s={((TF.despacha) + PORTAL) * LENTO} archivo="clic.wav" />
      <Sfx nombre="Celu despachado" s={((TF.telDespachado) + PORTAL) * LENTO} archivo="campana.wav" volumen={0.9} />
    </>
  );
};

/** Escena: ventas carga en el celular y depósito arma y despacha en la compu. */
export const Flujo = Interactive.create({Component: FlujoInner, layout: 'absolute-fill', schema: {...Interactive.backgroundSchema}});
