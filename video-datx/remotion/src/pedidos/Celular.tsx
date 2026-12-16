import React from 'react';
import {Ico} from '../iconos';
import {eout, einout, p, ventana} from '../tiempo';
import {USUARIO} from '../datos';
import {NUEVO, PREVIO_ARMADO, PREVIO_ARMAR, TF, TOQUE_TARJETA, VENTAS, DEPOSITO} from './guion';

type Tramo = readonly [number, number, number];

/** Texto que se va escribiendo entre a y b. */
const escrito = (t: number, [, a, b]: Tramo, texto: string) => texto.slice(0, Math.round(texto.length * p(t, a, b)));

/** Puntos de toque, en coordenadas de la pantalla del celular (372×802). */
export const TOQUES: [number, number, number][] = [
  [TOQUE_TARJETA, 186, 300],
  [TF.cliente[0], 186, 325],
  [TF.art1[0], 130, 399],
  [TF.cant1[0], 300, 399],
  [TF.agregar, 98, 448],
  [TF.art2[0], 130, 451],
  [TF.cant2[0], 300, 451],
  [TF.obs[0], 186, 576],
  [TF.guardar, 186, 642],
  [TF.todos, 196, 200],
];

const Toques: React.FC<{t: number}> = ({t}) => (
  <>
    {TOQUES.map(([s, x, y], i) => {
      const k = ventana(t, s - 0.25, s + 0.3, 0.15);
      if (k <= 0) return null;
      const press = 1 - 0.25 * Math.sin(Math.PI * p(t, s - 0.05, s + 0.2));
      return <div key={i} className="pd-toque" style={{left: x, top: y, opacity: k, scale: String(press)}} />;
    })}
  </>
);

const Campo: React.FC<{t: number; tramo: Tramo; hasta: number; texto: string; ph: string; className?: string}> = ({t, tramo, hasta, texto, ph, className}) => {
  const v = escrito(t, tramo, texto);
  const foco = t >= tramo[0] && t < hasta;
  const caret = foco && (t < tramo[2] || Math.floor(t * 2.4) % 2 === 0);
  return (
    <div className={'pd-in' + (v ? '' : ' ph') + (foco ? ' foco' : '') + (className ? ' ' + className : '')}>
      {v || (foco ? '' : ph)}
      {caret && <span className="caret" />}
    </div>
  );
};

const Formulario: React.FC<{t: number}> = ({t}) => {
  const k2 = p(t, TF.agregar + 0.05, TF.agregar + 0.4, eout);
  const n = k2 > 0.5 ? 2 : 1;
  return (
    <div className="pd-tarj">
      <h2>Cargar un pedido</h2>
      <div className="pd-et">Cliente</div>
      <Campo t={t} tramo={TF.cliente} hasta={TF.art1[0]} texto={NUEVO.cliente} ph="Elegí el cliente" />
      <div className="pd-et">Artículos</div>
      <div className="pd-lin">
        <Campo t={t} tramo={TF.art1} hasta={TF.cant1[0]} texto={NUEVO.lineas[0][1]} ph="Artículo" />
        <Campo t={t} tramo={TF.cant1} hasta={TF.agregar} texto={String(NUEVO.lineas[0][0])} ph="Cant." className="cant" />
        <div className="x">×</div>
      </div>
      <div style={{height: 52 * k2, opacity: k2, overflow: 'hidden'}}>
        <div className="pd-lin">
          <Campo t={t} tramo={TF.art2} hasta={TF.cant2[0]} texto={NUEVO.lineas[1][1]} ph="Artículo" />
          <Campo t={t} tramo={TF.cant2} hasta={TF.obs[0]} texto={String(NUEVO.lineas[1][0])} ph="Cant." className="cant" />
          <div className="x">×</div>
        </div>
      </div>
      <div className="pd-agr">
        <span className="b" style={{scale: String(1 - 0.08 * Math.sin(Math.PI * p(t, TF.agregar - 0.05, TF.agregar + 0.2)))}}>+ Agregar artículo</span>
        <small>{n === 1 ? '1 artículo' : '2 artículos'}</small>
      </div>
      <div className="pd-et">Observaciones para depósito</div>
      <Campo t={t} tramo={TF.obs} hasta={TF.guardar} texto={NUEVO.obs} ph="Opcional" className="area" />
      <div className="pd-guardar" style={{scale: String(1 - 0.05 * Math.sin(Math.PI * p(t, TF.guardar - 0.05, TF.guardar + 0.2)))}}>Guardar pedido</div>
    </div>
  );
};

type Estado = 'armar' | 'armado' | 'desp';
const ESTADO_TXT: Record<Estado, string> = {armar: 'Pendiente de armar', armado: 'Armado, por despachar', desp: 'Despachado'};

const Hito: React.FC<{t?: number; desde?: number; ico: string; children: React.ReactNode}> = ({t = 99, desde = 0, ico, children}) => {
  const k = p(t, desde, desde + 0.45, eout);
  if (k <= 0) return null;
  const nuevo = t < desde + 2.2;
  return (
    <div style={{height: 24 * k, opacity: k, overflow: 'hidden'}}>
      <div className={'hito' + (nuevo ? ' nuevo' : '')}><Ico n={ico} />{children}</div>
    </div>
  );
};

const Lista: React.FC<{t: number}> = ({t}) => {
  const est: Estado = t >= TF.telDespachado ? 'desp' : t >= TF.telArmado ? 'armado' : 'armar';
  const cambio = t >= TF.telDespachado ? TF.telDespachado : t >= TF.telArmado ? TF.telArmado : -9;
  const brillo = 1 - p(t, cambio + 0.3, cambio + 2.4, einout);
  const pulso = Math.sin(Math.PI * p(t, cambio, cambio + 0.35));
  const unidades = NUEVO.lineas.reduce((s, [c]) => s + c, 0);
  return (
    <div className="pd-lista">
      <h2>Todos los pedidos</h2>
      <div className="pd-ped" style={{boxShadow: `0 0 0 ${3 * brillo}px rgba(34,197,94,${0.9 * brillo}), 0 10px 24px -12px rgb(15 23 42/.14)`}}>
        <div className="f1">
          <span className="num">N.º {NUEVO.n}</span>
          <span className={'pd-badge ' + est} style={{scale: String(1 + 0.15 * pulso)}}>{ESTADO_TXT[est]}</span>
        </div>
        <div className="cli">{NUEVO.cliente}</div>
        <div className="res">2 artículos · {unidades} u.</div>
        <Hito ico="reloj">Cargado {NUEVO.cargado} por {VENTAS.corto}</Hito>
        <Hito t={t} desde={TF.telArmado} ico="caja">Armado {NUEVO.armado} por {DEPOSITO.corto}</Hito>
        <Hito t={t} desde={TF.telDespachado} ico="camion">Despachado {NUEVO.despachado}</Hito>
        <Hito t={t} desde={TF.telDespachado + 0.15} ico="auditoria">{NUEVO.remito}</Hito>
      </div>
      <div className="pd-ped">
        <div className="f1"><span className="num">N.º {PREVIO_ARMAR.n}</span><span className="pd-badge armar">{ESTADO_TXT.armar}</span></div>
        <div className="cli">{PREVIO_ARMAR.cliente}</div>
        <div className="res">1 artículo · {PREVIO_ARMAR.lineas[0][0]} u.</div>
      </div>
      <div className="pd-ped">
        <div className="f1"><span className="num">N.º {PREVIO_ARMADO.n}</span><span className="pd-badge armado">{ESTADO_TXT.armado}</span></div>
        <div className="cli">{PREVIO_ARMADO.cliente}</div>
        <div className="res">1 artículo · {PREVIO_ARMADO.lineas[0][0]} u.</div>
      </div>
    </div>
  );
};

/** Lista de bloques de datx en el celular (como en el portal real). */
const TARJETAS_PORTAL: [string, string][] = [
  ['Vendedor: Pedidos de ventas', 'Cargar los pedidos que recibe ventas, con uno o varios artículos, y seguir cuándo depósito los arma y los despacha'],
  ['Depósito: armado y despacho', 'Ver los pedidos que carga ventas, con todos sus artículos, marcarlos como armados y despacharlos'],
];
const Portal: React.FC<{t: number}> = ({t}) => {
  const kT = p(t, TOQUE_TARJETA - 0.1, TOQUE_TARJETA + 0.15, eout) * (1 - p(t, TOQUE_TARJETA + 0.6, TOQUE_TARJETA + 0.9));
  return (
    <div className="pdm-portal">
      <div className="pdm-cab">
        <span className="ham" /><Ico n="bloques" /><b>Bloques</b>
        <span className="nuevo"><Ico n="mas" />Nuevo bloque</span>
      </div>
      <div className="pdm-bus">
        <span className="in"><Ico n="buscar" />Buscar…</span>
        <span className="pdm-sel">Activos<Ico n="abajo" /></span>
      </div>
      <div className="pdm-lista">
        <div className="pdm-carp"><Ico n="carpeta" />Comercial<span className="cta">2</span></div>
        {TARJETAS_PORTAL.map(([tit, desc], i) => (
          <div key={tit} className="pdm-tarj" style={i === 0 ? {scale: String(1 - 0.03 * kT), borderColor: `rgba(22,163,74,${kT})`, boxShadow: `0 0 0 ${3 * kT}px rgba(34,197,94,${0.35 * kT})`} : undefined}>
            <span className="keb" />
            <h4>{tit}</h4>
            <p>{desc}</p>
            <div className="pie"><Ico n="pin" /><span className="estado">Publicado</span><span className="der"><Ico n="usuario" />{USUARIO.nombre}<Ico n="reloj" /></span></div>
          </div>
        ))}
        <div className="pdm-carp" style={{marginTop: 20}}><Ico n="carpeta" />Contabilidad<span className="cta">2</span></div>
        <div className="pdm-tarj">
          <span className="keb" />
          <h4>Cierre contable · Control de gestión</h4>
          <p>Que control de gestión siga el avance del cierre contable mensual de contabilidad: avance global y por capítulo del balance</p>
          <div className="pie"><Ico n="pin" /><span className="estado">Publicado</span><span className="der"><Ico n="usuario" />{USUARIO.nombre}<Ico n="reloj" /></span></div>
        </div>
      </div>
    </div>
  );
};

/** Celular de ventas con el bloque "Vendedor: Pedidos de ventas" (vista móvil). */
export const Celular: React.FC<{t: number}> = ({t}) => {
  const lista = t >= TF.todos + 0.15;
  const kL = p(t, TF.todos + 0.15, TF.todos + 0.55, eout);
  const kAviso = ventana(t, TF.avisoTel[0], TF.avisoTel[1], 0.3);
  const kB = p(t, TOQUE_TARJETA + 0.35, TOQUE_TARJETA + 0.9, einout); // portal → bloque
  return (
    <div className="pd-pant">
      <div className="pd-isla" />
      <div className="pdm-estado">
        <span>10:4{t < TF.guardar ? 1 : 2}</span>
        <span className="sen">
          <i style={{height: 5}} /><i style={{height: 8}} /><i style={{height: 11}} /><i style={{height: 14}} />
          <span className="bat" style={{marginLeft: 6}}><b /></span>
        </span>
      </div>
      <div className="pdm-nav">
        <div>
          <b>{kB < 0.5 ? 'Bloques' : 'Vendedor: Pedidos de ventas'}</b>
          <small>datx.com.ar</small>
        </div>
        <span className="keb" />
      </div>
      {kB < 1 && (
        <div style={{position: 'absolute', inset: '100px 0 0 0', translate: `${-120 * kB}px 0`, opacity: 1 - kB}}>
          <Portal t={t} />
        </div>
      )}
      {kB > 0 && (
        <div className="pd-cuerpo" style={{translate: `${372 * (1 - kB)}px 0`}}>
          <div className="pd-cab">
            <div className="ic"><Ico n="carrito" /></div>
            <div>
              <h1>Pedidos de ventas</h1>
              <small>Depósito los arma y los despacha</small>
            </div>
          </div>
          <div className="pd-pest">
            <span className={lista ? '' : 'act'}>+ Cargar pedido</span>
            <span className={lista ? 'act' : ''}><Ico n="lista" />Todos</span>
            <span><Ico n="portapapeles" />Por armar</span>
            <span><Ico n="caja" />Por despachar</span>
          </div>
          {lista ? (
            <div style={{opacity: kL, translate: `${30 * (1 - kL)}px 0`}}><Lista t={t} /></div>
          ) : (
            <Formulario t={t} />
          )}
        </div>
      )}
      {kAviso > 0 && (
        <div className="pd-aviso" style={{opacity: kAviso, translate: `0 ${30 * (1 - kAviso)}px`}}>
          <span className="ok">✓</span>
          <span>Pedido N.º {NUEVO.n} cargado con 2 artículos: ya lo ve depósito</span>
        </div>
      )}
      <Toques t={t} />
    </div>
  );
};
