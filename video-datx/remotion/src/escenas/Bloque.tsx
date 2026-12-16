import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CAT, REG, TOT, clase, flecha, millones, nf1, pct, pp} from '../datos';
import {Ico} from '../iconos';
import {T, einout, eout, lerp, p, useT, ventana} from '../tiempo';

const ANCHO_BARRA = 600;

const Entra: React.FC<{t: number; a: number; className: string; children: React.ReactNode}> = ({t, a, className, children}) => {
  const k = p(t, a, a + 0.5, eout);
  return <div className={className} style={{opacity: k, transform: `translateY(${18 * (1 - k)}px)`}}>{children}</div>;
};

const Var: React.FC<{v: number; txt: string}> = ({v, txt}) => <span className={clase(v)}>{flecha(v)} {txt}</span>;

/** Escena 5: el bloque funcionando (la <Sequence> empieza en T.bloque0). */
export const Bloque: React.FC = () => {
  const t = useT(T.bloque0);
  const b0 = T.bloque0;
  const kA = p(t, T.cambio0, T.cambio1, einout); // 2009 → 2008
  const kIn = p(t, b0 + 0.9, b0 + 2.4, eout); // conteo inicial
  const ej = kA >= 0.5 ? 2008 : 2009;
  const V = (o: Record<number, number>) => lerp(o[2009], o[2008], kA);
  const VA = (o: Record<number, number>) => lerp(o[2008], o[2007], kA);

  const tv = lerp(TOT[2009].v, TOT[2008].v, kA);
  const ta = lerp(TOT[2008].v, TOT[2007].v, kA);
  const mp = lerp(TOT[2009].m / TOT[2009].v, TOT[2008].m / TOT[2008].v, kA);
  const mpa = lerp(TOT[2008].m / TOT[2008].v, TOT[2007].m / TOT[2007].v, kA);
  const uv = lerp(TOT[2009].u, TOT[2008].u, kA);
  const ua = lerp(TOT[2008].u, TOT[2007].u, kA);
  const dpp = (mp - mpa) * 100;

  const maxR = lerp(
    Math.max(...REG.map(([, r]) => Math.max(r[2009], r[2008]))),
    Math.max(...REG.map(([, r]) => Math.max(r[2008], r[2007]))),
    kA,
  );
  const maxC = lerp(Math.max(...CAT.map(([, c]) => c[2009])), Math.max(...CAT.map(([, c]) => c[2008])), kA);

  const abierto = t >= T.selClic + 0.1 && t < T.opClic;
  const kMenu = p(t, T.selClic + 0.1, T.selClic + 0.35, eout);
  const kT = ventana(t, T.tip0, T.tip1, 0.3);
  const anchoAsia = (ANCHO_BARRA * V(REG[1][1])) / maxR;

  return (
    <AbsoluteFill id="s5" className="escena" style={{opacity: p(t, b0, b0 + 0.5, eout)}}>
      <Entra t={t} a={b0 + 0.4} className="b-cab">
        <div className="b-izq">
          <div className="b-ico"><Ico n="grafico" /></div>
          <div>
            <h1>Ventas por región y categoría</h1>
            <div className="sub">Venta neta del ejercicio por región y categoría de producto, frente al ejercicio anterior</div>
          </div>
        </div>
        <div className="b-der">
          <div className="pildora"><span className="punto" />Datos al día</div>
          <div className="btn-prim"><Ico n="descarga" />Exportar a Excel</div>
        </div>
      </Entra>

      <Entra t={t} a={b0 + 0.6} className="tarj b-filtros">
        <div className="rot"><Ico n="filtro" />Filtros</div>
        <div className="campo">
          <label>Ejercicio</label>
          <div className={'sel' + (t >= T.selClic + 0.1 && t < T.opClic + 0.6 ? ' foco' : '')}>{t >= T.opClic ? 'Ejercicio 2008' : 'Ejercicio 2009'}</div>
          {abierto && (
            <div className="menu" style={{opacity: kMenu, transform: `translateY(${-8 * (1 - kMenu)}px)`}}>
              <div className={'sel-act' + (t >= T.selClic + 0.4 && t < T.opClic - 0.8 ? ' hov' : '')}>Ejercicio 2009</div>
              <div className={t >= T.opClic - 0.8 ? 'hov' : ''}>Ejercicio 2008</div>
              <div>Ejercicio 2007</div>
            </div>
          )}
        </div>
        <div className="campo"><label>Región</label><div className="sel">Todas las regiones</div></div>
      </Entra>

      <Entra t={t} a={b0 + 0.8} className="kpis">
        <div className="tarj kpi" style={{'--c': '#16a34a'} as React.CSSProperties}>
          <div className="mos"><Ico n="dinero" /></div>
          <div>
            <div className="et">Venta neta</div>
            <div className="va">{millones(tv * kIn)}</div>
            <div className="cmp"><Var v={tv / ta - 1} txt={pct(tv / ta - 1)} /> vs {ej - 1} ({millones(ta)})</div>
          </div>
        </div>
        <div className="tarj kpi" style={{'--c': '#2563eb'} as React.CSSProperties}>
          <div className="mos"><Ico n="porcentaje" /></div>
          <div>
            <div className="et">Margen bruto</div>
            <div className="va">{nf1(mp * 100 * kIn)} %</div>
            <div className="cmp">
              {Math.abs(dpp) < 0.05 ? <><span className="igual">■ igual</span> que {ej - 1}</> : <><Var v={dpp} txt={pp(dpp)} /> vs {ej - 1}</>}
            </div>
          </div>
        </div>
        <div className="tarj kpi" style={{'--c': '#d97706'} as React.CSSProperties}>
          <div className="mos"><Ico n="caja" /></div>
          <div>
            <div className="et">Unidades vendidas</div>
            <div className="va">{nf1((uv * kIn) / 1e6)} M</div>
            <div className="cmp"><Var v={uv / ua - 1} txt={pct(uv / ua - 1)} /> vs {ej - 1}</div>
          </div>
        </div>
      </Entra>

      <Entra t={t} a={b0 + 1.1} className="b-fila">
        <div className="tarj" style={{position: 'relative'}}>
          <div className="tit">Venta neta por región</div>
          <div className="leyenda">
            <span><i style={{background: '#22c55e'}} />Ejercicio {ej}</span>
            <span><i style={{background: '#cbd5e1'}} />Ejercicio {ej - 1}</span>
          </div>
          {REG.map(([nombre, r], i) => {
            const kb = p(t, b0 + 1.4 + i * 0.15, b0 + 2.6 + i * 0.15, eout);
            const a = V(r);
            const ant = VA(r);
            return (
              <div key={nombre} className="grupo">
                <div className="nom">{nombre}</div>
                <div className="barra-f">
                  <div className="barra act" style={{width: (ANCHO_BARRA * a / maxR) * kb, filter: i === 1 ? `brightness(${1 + 0.12 * kT})` : undefined}} />
                  <span className="v" style={{opacity: kb}}>{millones(a)}</span>
                </div>
                <div className="barra-f">
                  <div className="barra ant" style={{width: (ANCHO_BARRA * ant / maxR) * kb}} />
                  <span className="v t" style={{opacity: kb}}>{millones(ant)}</span>
                </div>
              </div>
            );
          })}
          {kT > 0 && (
            <div className="tooltip" style={{left: 27 + anchoAsia - 50, top: 175, opacity: kT, transform: `translateY(${8 * (1 - kT)}px)`}}>
              <b>Asia · Ejercicio 2008</b>
              <br />
              {millones(REG[1][1][2008])}&nbsp;&nbsp;
              <span style={{color: '#4ade80', fontWeight: 700}}>▲ {pct(REG[1][1][2008] / REG[1][1][2007] - 1)}</span> vs 2007
            </div>
          )}
        </div>
        <div className="tarj">
          <div className="tit">Por categoría de producto<small>vs. {ej - 1}</small></div>
          <table>
            <thead><tr><th>Categoría</th><th className="n">Venta neta</th><th className="n">Variación</th></tr></thead>
            <tbody>
              {CAT.map(([nombre, c], i) => {
                const kc = p(t, b0 + 1.4 + i * 0.08, b0 + 2.4 + i * 0.08, eout);
                const a = V(c);
                const d = a / VA(c) - 1;
                return (
                  <tr key={nombre}>
                    <td>{nombre}<div className="mini"><i style={{width: `${(100 * a / maxC) * kc}%`}} /></div></td>
                    <td className="n">{millones(a * kc)}</td>
                    <td className="n" style={{opacity: kc}}><Var v={d} txt={pct(d)} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Entra>
    </AbsoluteFill>
  );
};
