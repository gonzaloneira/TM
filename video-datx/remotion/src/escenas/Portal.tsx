import React from 'react';
import {Audio} from '@remotion/media';
import {Interactive, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cursor, type Punto} from '../componentes/Cursor';
import {Pantalla} from '../componentes/Pantalla';
import {Rotulo} from '../componentes/Rotulo';
import {USUARIO} from '../datos';
import {Ico} from '../iconos';
import {camara, einout, eout, lerp, p, ventana, type Toma} from '../tiempo';

// Tiempos de la escena (segundos desde que empieza).
const APARECE = 1.0;
const CLIC = 4.3;
const EXPANDE: [number, number] = [4.5, 5.3];
/** Tarjeta nueva en coordenadas de la interfaz (1920×1080). */
const TARJETA = {x: 297, y: 188, w: 506, h: 186};
const CENTRO_TARJETA: Punto = [TARJETA.x + TARJETA.w / 2 + 40, TARJETA.y + TARJETA.h / 2];
const ALTO_SECCION = 28 + 10 + 162 + 30;

export type Tarj = {tit: string; desc: string; nueva?: boolean};
// Todo tiene carpeta. El bloque nuevo queda en "Comercial" (antes vacía).
export const NUEVA_VENTAS: Tarj[] = [
  {tit: 'Ventas por región y categoría', desc: 'Ver la venta neta del ejercicio elegido por región y categoría de producto, y cómo está frente al ejercicio anterior', nueva: true},
];
const OTRAS: {nombre: string; tarjetas: Tarj[]; nueva?: boolean}[] = [
  {nombre: 'Contabilidad', tarjetas: [
    {tit: 'Cierre contable · Control de gestión', desc: 'Que control de gestión siga el avance del cierre contable mensual de contabilidad: avance global y por capítulo del balance (Activo, Pasivo, Patrimonio neto y resultados), con el detalle por cuenta'},
    {tit: 'Cierre contable · Contabilidad', desc: 'Que contabilidad registre el avance del cierre contable mensual: cada cuenta del balance con su responsable, su tarea de cierre y su estado (Pendiente, En proceso, Terminado) con fecha y hora'},
  ]},
  {nombre: 'Finanzas', tarjetas: [
    {tit: 'Presupuesto económico', desc: 'Armar el presupuesto económico de un ejercicio (noviembre a octubre) partiendo del estado de resultados real del ejercicio anterior: supuestos generales de inflación y crecimiento'},
    {tit: 'Estado de resultados', desc: 'Ver el estado de resultados por ejercicio (noviembre a octubre), con los grandes rubros agrupados o desplegados por concepto, márgenes sobre ventas y comparación con el ejercicio anterior'},
  ]},
  {nombre: 'RRHH', tarjetas: [
    {tit: 'Liquidación de sueldos', desc: 'Liquidar el sueldo mensual del personal: horas por horario, ajustes, aumentos, antigüedad, viáticos, SAC y vacaciones, y ver el recibo en vivo'},
    {tit: 'Novedades del personal', desc: 'Planilla diaria de novedades del personal (francos, guardias, ausencias, viandas), con resumen de ausentismo'},
  ]},
  {nombre: 'Impuestos', tarjetas: [
    {tit: 'Posición de IVA', desc: 'Ver el IVA débito y crédito del mes, las retenciones y percepciones, y el saldo a pagar o a favor'},
    {tit: 'Vencimientos impositivos', desc: 'Calendario de vencimientos de impuestos nacionales y provinciales, con su responsable y su estado'},
  ]},
];
const secciones = (nuevas: Tarj[]) => [{nombre: 'Comercial', nueva: true, tarjetas: nuevas}, ...OTRAS];
const MENU: [string, string][] = [['enchufe', 'Conectar mi IA'], ['conocimiento', 'Conocimiento'], ['libro', 'Guías'], ['papelera', 'Papelera']];
const ADMIN: [string, string][] = [
  ['usuarios', 'Usuarios y grupos'], ['base', 'Fuentes de datos'], ['correo', 'Correo'], ['paleta', 'Marca y perfil'],
  ['auditoria', 'Auditoría'], ['estadisticas', 'Estadísticas'],
];

const Tarjeta: React.FC<{d: Tarj; t: number; clic: boolean}> = ({d, t, clic: conClic}) => {
  const pie = (
    <div className="pie">
      <Ico n="pin" />
      <span className={'estado' + (d.nueva ? ' borr' : '')}>{d.nueva ? 'Borrador' : 'Publicado'}</span>
      <span className="der"><Ico n="usuario" />{USUARIO.nombre} <Ico n="reloj" /></span>
    </div>
  );
  if (!d.nueva) {
    return <div className="ptarj"><span className="kebab" /><h4>{d.tit}</h4><p>{d.desc}</p>{pie}</div>;
  }
  const hov = conClic ? p(t, CLIC - 0.7, CLIC - 0.35, einout) : 0;
  const clic = conClic ? Math.sin(Math.PI * p(t, CLIC - 0.05, CLIC + 0.2)) : 0;
  const pulso = t > APARECE + 1 && (!conClic || t < CLIC - 0.7) ? 0.5 + 0.5 * Math.sin((t - APARECE - 1) * 6) : 0;
  const brillo = Math.max(hov, pulso);
  return (
    <div
      className="ptarj"
      style={{
        translate: `0 ${-3 * hov}px`,
        scale: String(1 - 0.015 * clic),
        borderColor: `rgba(32,212,154,${brillo})`,
        background: hov > 0 ? '#fff' : undefined,
        boxShadow: `0 0 0 ${3 * brillo}px rgba(32,212,154,.3), 0 ${8 * hov}px ${20 * hov}px -10px rgba(8,46,47,.3)`,
      }}
    >
      <span className="etq-nuevo">Nuevo</span>
      <span className="kebab" />
      <h4>{d.tit}</h4>
      <p>{d.desc}</p>
      {pie}
    </div>
  );
};

const PortalUI: React.FC<{t: number; kSec: number; nuevas: Tarj[]; clic: boolean}> = ({t, kSec, nuevas, clic}) => {
  const kE = p(t, EXPANDE[0], EXPANDE[1], einout);
  const carpetas: [string, string][] = [
    ['Comercial', kSec > 0.5 ? String(nuevas.length) : ''], ['Contabilidad', '2'], ['Finanzas', '2'], ['RRHH', '2'], ['Impuestos', '2'],
  ];
  return (
    <div className="ui portal-app">
      <div id="portal">
        <aside className="lat">
          <div className="marca-emp"><svg viewBox="0 0 140 117"><use href="#dxl4" /></svg><b>Contoso</b></div>
          <div className="item act"><Ico n="bloques" />Bloques</div>
          <div className="sec">Fijados</div>
          <div className="item"><Ico n="pin" />Ventas por cliente …</div>
          <div className="sec">Editores</div>
          {MENU.map(([i, n]) => <div key={n} className="item"><Ico n={i} />{n}</div>)}
          <div className="sec">Administración</div>
          {ADMIN.map(([i, n]) => <div key={n} className="item"><Ico n={i} />{n}</div>)}
          <div className="usuario">
            <div className="av">{USUARIO.iniciales}</div>
            <div><b>{USUARIO.nombre}</b><small>{USUARIO.rol}</small></div>
            <Ico n="campana" className="cam" />
          </div>
        </aside>
        <div className="pcab"><Ico n="bloques" /><b>Bloques</b><div className="nuevo-btn"><Ico n="mas" />Nuevo bloque</div></div>
        <div className="pbar">
          <div className="pbuscar"><Ico n="buscar" />Buscar...</div>
          <div className="pactivos">Activos <Ico n="abajo" /></div>
        </div>
        <div className="plista">
          {secciones(nuevas).map((s) => (
            <div key={s.nombre} className="psec" style={s.nueva ? {height: ALTO_SECCION * Math.min(kSec, 1), opacity: p(t, APARECE + 0.3, APARECE + 1.0, eout)} : undefined}>
              <div className="psec-cab"><Ico n="carpeta" />{s.nombre}<span className="cuenta">{s.tarjetas.length}</span></div>
              <div className="pfila">{s.tarjetas.map((d) => <Tarjeta key={d.tit} d={d} t={t} clic={clic} />)}</div>
            </div>
          ))}
        </div>
        <div className="pcarp">
          <div className="t">Carpetas <Ico n="carpetaMas" /></div>
          <div className="raiz"><Ico n="arbol" />Carpetas<Ico n="arriba" style={{marginLeft: 'auto'}} /></div>
          <ul>{carpetas.map(([n, c]) => <li key={n}>{n}<span>{c}</span><i /></li>)}</ul>
        </div>
      </div>
      {clic && t >= EXPANDE[0] && (
        <div
          className="expansor"
          style={{
            left: lerp(TARJETA.x, 0, kE), top: lerp(TARJETA.y, 0, kE), width: lerp(TARJETA.w, 1920, kE), height: lerp(TARJETA.h, 1080, kE),
            borderRadius: lerp(14, 0, kE), opacity: p(t, EXPANDE[0], EXPANDE[0] + 0.2),
          }}
        />
      )}
      {clic && <Cursor t={t} desde={2.4} hasta={4.6} clics={[CLIC]} ruta={[[2.4, [1000, 640]], [3.4, CENTRO_TARJETA], [4.6, CENTRO_TARJETA]]} />}
    </div>
  );
};

const TOMAS_PORTAL: Toma[] = [[0, 1, 960, 540], [1.6, 1, 960, 540], [2.4, 1.95, 600, 300], [4.4, 1.95, 600, 300], [5.2, 1, 960, 540]];

/** Aviso de la IA subiendo el bloque a datx: barra de avance y después "subido". */
const AvisoSubida: React.FC<{t: number; hasta: number; texto: string; listo: string}> = ({t, hasta, texto, listo}) => {
  const k = ventana(t, 0.2, hasta + 1.0, 0.35);
  if (k <= 0) return null;
  const avance = p(t, 0.45, hasta, einout);
  const ok = t >= hasta;
  return (
    <div className="aviso-subida" style={{opacity: k, translate: `-50% ${-30 * (1 - k)}px`}}>
      <div className="ia">IA</div>
      <div className="cuerpo">
        <b>{ok ? listo : texto}</b>
        <div className="barra"><i style={{width: `${100 * avance}%`}} /></div>
      </div>
      <div className={'est' + (ok ? ' ok' : '')} style={ok ? {scale: String(0.6 + 0.4 * p(t, hasta, hasta + 0.25, eout))} : {rotate: `${t * 600}deg`}}>{ok ? '✓' : ''}</div>
    </div>
  );
};

export type OpcionesPortal = {
  /** Bloques nuevos que aparecen en la carpeta Comercial. */
  nuevas?: Tarj[];
  /** Si el cursor hace clic en el primer bloque nuevo y lo abre. */
  clic?: boolean;
  /** Segundos de aviso de subida antes de que aparezca el bloque (0: sin aviso). */
  subida?: number;
  textoSubida?: string;
  textoListo?: string;
  tomas?: Toma[];
};

/** La pantalla de bloques de datx donde aparece el bloque nuevo (configurable). */
export const PortalEscena: React.FC<OpcionesPortal> = ({nuevas = NUEVA_VENTAS, clic = true, subida = 0, textoSubida = 'La IA está subiendo tu bloque…', textoListo = 'Bloque subido a datx', tomas = TOMAS_PORTAL}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t0 = frame / fps;
  const t = t0 - subida;
  const kSec = spring({frame: frame - (APARECE + subida) * fps, fps, config: {damping: 18, stiffness: 90}});
  const [zoom, fx, fy] = camara(t, tomas);
  return (
    <>
      <Rotulo name="Paso 3" numero="3" entra={0.4}>Aparece en datx, <em>en su carpeta</em></Rotulo>
      <Pantalla zoom={zoom} foco={[fx, fy]}>
        <PortalUI t={t} kSec={kSec} nuevas={nuevas} clic={clic} />
        {subida > 0 && <AvisoSubida t={t0} hasta={subida + APARECE} texto={textoSubida} listo={textoListo} />}
      </Pantalla>
      {subida > 0 && <Sequence name="Subido" from={Math.round((subida + APARECE - 0.05) * fps)} layout="none"><Audio src={staticFile('audio/campana.wav')} volume={0.55} /></Sequence>}
      <Sequence name="Tarjeta nueva" from={Math.round((1.3 + subida) * fps)} layout="none"><Audio src={staticFile('audio/pop.wav')} volume={0.8} /></Sequence>
      {clic && <Sequence name="Clic tarjeta" from={Math.round((4.3 + subida) * fps)} layout="none"><Audio src={staticFile('audio/clic.wav')} /></Sequence>}
      {clic && <Sequence name="Abre bloque" from={Math.round((4.4 + subida) * fps)} layout="none"><Audio src={staticFile('audio/aire.wav')} volume={0.7} /></Sequence>}
    </>
  );
};

const PortalInner: React.FC = () => <PortalEscena />;
/** Escena: la tarjeta del bloque nuevo en la pantalla de bloques de datx. */
export const Portal = Interactive.create({Component: PortalInner, layout: 'absolute-fill', schema: {...Interactive.backgroundSchema}});
