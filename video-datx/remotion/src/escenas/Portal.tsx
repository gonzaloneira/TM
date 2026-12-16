import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {USUARIO} from '../datos';
import {Ico} from '../iconos';
import {T, einout, eout, lerp, p, useT} from '../tiempo';

/** Rectángulo de la tarjeta nueva en pantalla (1920×1080): lo usan el cursor y la expansión. */
export const TARJETA_NUEVA = {x: 297, y: 188, w: 506, h: 186};
const ALTO_SECCION = 28 + 10 + 162 + 30;

type Tarj = {tit: string; desc: string; nueva?: boolean};
const SECCIONES: {nombre: string; n: number; tarjetas: Tarj[]; nueva?: boolean}[] = [
  {nombre: 'Sin carpeta', n: 2, nueva: true, tarjetas: [
    {tit: 'Ventas por región y categoría', desc: 'Ver la venta neta del ejercicio elegido por región y categoría de producto, y cómo está frente al ejercicio anterior', nueva: true},
    {tit: 'Ventas por cliente y producto', desc: 'Ver qué se vendió, a qué clientes y en qué meses, cruzando el Excel de ventas con el catálogo de productos'},
  ]},
  {nombre: 'Cantesur', n: 2, tarjetas: [
    {tit: 'Seguimiento comercial', desc: 'Que la dirección siga la gestión del comercial: actividad, cobertura de la cartera, clientes recuperados y nuevos, y comente sus acciones'},
    {tit: 'Agenda comercial', desc: 'Que el comercial registre las visitas, llamadas y cotizaciones que hace o planifica con clientes y prospectos, y vea su agenda y el estado de su cartera'},
  ]},
  {nombre: 'Contabilidad', n: 2, tarjetas: [
    {tit: 'Cierre contable · Control de gestión', desc: 'Que control de gestión siga el avance del cierre contable mensual de contabilidad: avance global y por capítulo del balance (Activo, Pasivo, Patrimonio neto y resultados), con el detalle por cuenta'},
    {tit: 'Cierre contable · Contabilidad', desc: 'Que contabilidad registre el avance del cierre contable mensual: cada cuenta del balance con su responsable, su tarea de cierre y su estado (Pendiente, En proceso, Terminado) con fecha y hora'},
  ]},
  {nombre: 'datx', n: 2, tarjetas: [
    {tit: 'Manual de marca datX', desc: 'Consultar el manual de marca de datX: logo, versiones, ícono, área de protección, usos incorrectos, colores y tipografía'},
    {tit: 'Mejoras de datx', desc: 'Seguir los problemas y mejoras de la plataforma datx: propuesta, comentarios y si ya están hechos'},
  ]},
  {nombre: 'Finanzas', n: 2, tarjetas: [
    {tit: 'Presupuesto económico', desc: 'Armar el presupuesto económico de un ejercicio (noviembre a octubre) partiendo del estado de resultados real del ejercicio anterior: supuestos generales de inflación y crecimiento'},
    {tit: 'Estado de resultados', desc: 'Ver el estado de resultados por ejercicio (noviembre a octubre), con los grandes rubros agrupados o desplegados por concepto, márgenes sobre ventas y comparación con el ejercicio anterior'},
  ]},
];
const CARPETAS: [string, string][] = [
  ['Cantesur', '2'], ['Comercial', ''], ['Contabilidad', '2'], ['datx', '2'], ['Finanzas', '2'],
  ['La Esquina restaura…', '2'], ['Pedidos y despacho', '2'], ['Personal', '1'],
];
const MENU: [string, string][] = [
  ['enchufe', 'Conectar mi IA'], ['conocimiento', 'Conocimiento'], ['libro', 'Guías'], ['papelera', 'Papelera'],
];
const ADMIN: [string, string][] = [
  ['usuarios', 'Usuarios y grupos'], ['base', 'Fuentes de datos'], ['correo', 'Correo'], ['paleta', 'Marca y perfil'],
  ['auditoria', 'Auditoría'], ['estadisticas', 'Estadísticas'],
];

const Tarjeta: React.FC<{d: Tarj; t: number}> = ({d, t}) => {
  if (!d.nueva) {
    return (
      <div className="ptarj">
        <span className="kebab" />
        <h4>{d.tit}</h4>
        <p>{d.desc}</p>
        <div className="pie"><Ico n="pin" /><span className="estado">Publicado</span><span className="der"><Ico n="usuario" />{USUARIO.nombre} <Ico n="reloj" /></span></div>
      </div>
    );
  }
  const hov = p(t, T.clic - 0.7, T.clic - 0.35, einout);
  const clic = Math.sin(Math.PI * p(t, T.clic - 0.05, T.clic + 0.2));
  const pulso = t > T.tarjeta + 1 && t < T.clic - 0.7 ? 0.5 + 0.5 * Math.sin((t - T.tarjeta - 1) * 6) : 0;
  const brillo = Math.max(hov, pulso);
  return (
    <div
      className="ptarj"
      style={{
        transform: `translateY(${-3 * hov}px) scale(${1 - 0.015 * clic})`,
        borderColor: `rgba(32,212,154,${brillo})`,
        background: hov > 0 ? '#fff' : undefined,
        boxShadow: `0 0 0 ${3 * brillo}px rgba(32,212,154,.3), 0 ${8 * hov}px ${20 * hov}px -10px rgba(8,46,47,.3)`,
      }}
    >
      <span className="etq-nuevo">Nuevo</span>
      <span className="kebab" />
      <h4>{d.tit}</h4>
      <p>{d.desc}</p>
      <div className="pie"><Ico n="pin" /><span className="estado borr">Borrador</span><span className="der"><Ico n="usuario" />{USUARIO.nombre} <Ico n="reloj" /></span></div>
    </div>
  );
};

/** Escena 4: la pantalla de bloques de datx (la <Sequence> empieza en T.portal0). */
export const Portal: React.FC = () => {
  const t = useT(T.portal0);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  // la sección nueva se abre con un resorte suave
  const kSec = spring({frame: frame - (T.tarjeta - T.portal0) * fps, fps, config: {damping: 18, stiffness: 90}});
  const kE = p(t, T.expande0, T.expande1, einout);
  const R = TARJETA_NUEVA;

  return (
    <AbsoluteFill id="s4" className="escena" style={{opacity: p(t, T.portal0, T.portal0 + 0.7, eout)}}>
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
          {SECCIONES.map((s) => (
            <div
              key={s.nombre}
              className="psec"
              style={s.nueva ? {height: ALTO_SECCION * Math.min(kSec, 1), opacity: p(t, T.tarjeta + 0.3, T.tarjeta + 1.0, eout)} : undefined}
            >
              <div className="psec-cab"><Ico n="carpeta" />{s.nombre}<span className="cuenta">{s.n}</span></div>
              <div className="pfila">{s.tarjetas.map((d) => <Tarjeta key={d.tit} d={d} t={t} />)}</div>
            </div>
          ))}
        </div>
        <div className="pcarp">
          <div className="t">Carpetas <Ico n="carpetaMas" /></div>
          <div className="raiz"><Ico n="arbol" />Carpetas<Ico n="arriba" style={{marginLeft: 'auto'}} /></div>
          <ul>{CARPETAS.map(([n, c]) => <li key={n}>{n}<span>{c}</span><i /></li>)}</ul>
        </div>
      </div>
      {t >= T.expande0 && (
        <div
          className="expansor"
          style={{
            left: lerp(R.x, 0, kE), top: lerp(R.y, 0, kE), width: lerp(R.w, 1920, kE), height: lerp(R.h, 1080, kE),
            borderRadius: lerp(14, 0, kE), opacity: p(t, T.expande0, T.expande0 + 0.2),
          }}
        />
      )}
    </AbsoluteFill>
  );
};
