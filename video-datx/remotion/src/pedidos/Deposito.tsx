import React from 'react';
import {Ico} from '../iconos';
import {eout, einout, lerp, p} from '../tiempo';
import {DEPOSITO, NUEVO, PREVIO_ARMADO, PREVIO_ARMAR, TF, VENTAS, type Linea} from './guion';

/** Geometría de la compu (en coordenadas del escenario 1920×1080). */
export const PC = {x: 680, y: 235, contenido: 40};
export const COL = {izq: 20, der: 600, arriba: 216, segundo: 408};
/** Pasa un punto del contenido del bloque a coordenadas del escenario. */
export const enPC = (x: number, y: number): [number, number] => [PC.x + x, PC.y + PC.contenido + y];
export const BOTON_ARMADO = enPC(COL.izq + 469, COL.segundo + 222);
export const CAMPO_REMITO = enPC(COL.der + 210, COL.segundo + 222);
export const BOTON_DESPACHAR = enPC(COL.der + 479, COL.segundo + 222);

const unidades = (l: Linea[]) => l.reduce((s, [c]) => s + c, 0);

const Tarjeta: React.FC<{
  n: number; cliente: string; lineas: Linea[]; meta: string; obs?: string; armado: boolean;
  nota?: string; foco?: boolean; boton: string; presion?: number; style?: React.CSSProperties;
}> = ({n, cliente, lineas, meta, obs, armado, nota, foco, boton, presion = 0, style}) => (
  <div className="pd-dped" style={style}>
    <div className="c">
      <span className="num">N.º {n}</span>
      <span className="cli">{cliente}</span>
      <span className={'pd-badge ' + (armado ? 'armado' : 'armar')}>{armado ? 'Armado' : 'Por armar'}</span>
      <span className="res">{lineas.length === 1 ? '1 artículo' : lineas.length + ' artículos'} · {unidades(lineas)} u.</span>
    </div>
    <ul>{lineas.map(([c, a]) => <li key={a}><b>{c} ×</b><span>{a}</span></li>)}</ul>
    <div className="meta">{meta}</div>
    {obs && <div className="obs">{obs}</div>}
    <div className="acc">
      <div className={'pd-in' + (nota ? '' : ' ph') + (foco ? ' foco' : '')}>
        {nota || (armado ? 'Remito o transporte (opcional)' : 'Nota (opcional): faltante, ubicación…')}
        {foco && <span className="caret" />}
      </div>
      <div className={'btn' + (armado ? ' chico' : '')} style={{scale: String(1 - 0.08 * presion)}}>{boton}</div>
    </div>
  </div>
);

/** Compu de depósito con el bloque "Depósito: armado y despacho de pedidos". */
export const Deposito: React.FC<{t: number}> = ({t}) => {
  const llego = t >= TF.vuela[1];
  const kLlega = p(t, TF.vuela[1], TF.vuela[1] + 0.45, eout);
  const brillo = llego ? 1 - p(t, TF.vuela[1] + 0.6, TF.vuela[1] + 2.4, einout) : 0;
  const kMueve = p(t, TF.mueve[0], TF.mueve[1], einout);
  const armado = kMueve > 0.5;
  const despachado = t >= TF.despacha + 0.1;
  const kSale = p(t, TF.sale[0], TF.sale[1], einout);
  const remito = NUEVO.remito.slice(0, Math.round(NUEVO.remito.length * p(t, TF.remito[1], TF.remito[2])));
  const nArmar = 1 + (llego ? 1 : 0) - (armado ? 1 : 0);
  const nArmados = 1 + (armado ? 1 : 0) - (despachado ? 1 : 0);
  const presArm = Math.sin(Math.PI * p(t, TF.armado - 0.05, TF.armado + 0.2));
  const presDesp = Math.sin(Math.PI * p(t, TF.despacha - 0.05, TF.despacha + 0.2));
  const x = lerp(COL.izq, COL.der, kMueve);
  const arco = -46 * Math.sin(Math.PI * kMueve);
  const metaNuevo = `Cargado ${NUEVO.cargado} por ${VENTAS.corto}` + (armado ? ` · Armado ${NUEVO.armado} por ${DEPOSITO.corto}` : '');
  return (
    <div className="pd-pc">
      <div className="pd-nav"><i /><i /><i /><span>datx.com.ar/bloques/deposito-armado-y-despacho</span></div>
      <div className="pd-dep">
        <div className="pd-dcab">
          <div className="ic"><Ico n="caja" /></div>
          <div>
            <h1>Depósito: armado y despacho</h1>
            <small>Pedidos que carga ventas, con todos sus artículos · se actualiza cada 15 segundos</small>
          </div>
          <span className="pil"><i />{DEPOSITO.nombre}</span>
        </div>
        <div className="pd-dbar">
          <span className="act"><Ico n="portapapeles" />Por armar <b>{nArmar}</b></span>
          <span><Ico n="caja" />Armados <b>{nArmados}</b></span>
          <span><Ico n="camion" />Despachados <b>{despachado ? 13 : 12}</b></span>
          <span><Ico n="lista" />Todos</span>
        </div>
        <div className="pd-col" style={{left: COL.izq}}>
          <h2>Por armar <b>{nArmar}</b></h2>
          <p>Del más viejo al más nuevo.</p>
        </div>
        <div className="pd-col" style={{left: COL.der}}>
          <h2>Armados, por despachar <b>{nArmados}</b></h2>
          <p>Podés anotar remito o transporte al despachar.</p>
        </div>
        <Tarjeta
          n={PREVIO_ARMAR.n} cliente={PREVIO_ARMAR.cliente} lineas={PREVIO_ARMAR.lineas} armado={false} boton="Marcar armado"
          meta={`Cargado ${PREVIO_ARMAR.cargado} por ${VENTAS.corto}`} style={{left: COL.izq, top: COL.arriba}}
        />
        <Tarjeta
          n={PREVIO_ARMADO.n} cliente={PREVIO_ARMADO.cliente} lineas={PREVIO_ARMADO.lineas} armado boton="Despachar"
          meta={`Cargado ${PREVIO_ARMADO.cargado} por ${VENTAS.corto} · Armado ${PREVIO_ARMADO.armado} por ${DEPOSITO.corto}`}
          style={{left: COL.der, top: COL.arriba}}
        />
        {llego && kSale < 1 && (
          <Tarjeta
            n={NUEVO.n} cliente={NUEVO.cliente} lineas={NUEVO.lineas} obs={NUEVO.obs} armado={armado} meta={metaNuevo}
            boton={armado ? 'Despachar' : 'Marcar armado'}
            nota={armado ? remito : ''}
            foco={armado && t >= TF.remito[0] && t < TF.despacha}
            presion={armado ? presDesp : presArm}
            style={{
              left: x, top: COL.segundo + arco,
              opacity: kLlega * (1 - kSale),
              scale: String((0.92 + 0.08 * kLlega) * (1 - 0.06 * kSale)),
              translate: `${40 * kSale}px 0`,
              boxShadow: `0 0 0 ${4 * brillo}px rgba(34,197,94,${0.9 * brillo}), 0 0 ${40 * brillo}px rgba(34,197,94,${0.45 * brillo}), 0 10px 28px -10px rgb(15 23 42/.14)`,
              zIndex: 3,
            }}
          />
        )}
        {despachado && kSale >= 1 && (
          <div className="pd-dvacio" style={{left: COL.der, top: COL.segundo, opacity: p(t, TF.sale[1], TF.sale[1] + 0.4)}}>Despachado ✓ · pasó a Despachados</div>
        )}
      </div>
    </div>
  );
};
