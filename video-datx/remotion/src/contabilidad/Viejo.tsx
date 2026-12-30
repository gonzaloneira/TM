import React from 'react';
import {Audio} from '@remotion/media';
import {Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Cursor, type Punto} from '../componentes/Cursor';
import {Pantalla} from '../componentes/Pantalla';
import {camara, FPS, p, type Toma} from '../tiempo';
import {BAJO_TITULAR, Titular, type Frase} from './Titular';
import MAYOR from './mayorViejo.json';

const SANS = '"Liberation Sans", Arial, sans-serif';
const MONO = '"Liberation Mono", "Courier New", monospace';
const GRIS = '#C3C1BA';
const relieve = (hundido = false): React.CSSProperties => ({
  border: '3px solid', borderColor: hundido ? '#77756E #F6F5F1 #F6F5F1 #77756E' : '#F6F5F1 #6B6963 #6B6963 #F6F5F1',
});

/** Momentos (segundos) del sistema viejo. */
const V = {tipea: 1.0, procesa: 4.0, lista: 5.6, paginas: [8.0, 8.7, 9.4], arriba: 10.3, clicAs: 12.4, aceptar: 16.0, asiento: 16.4, clicMon: 21.0};
export const DUR_VIEJO = 25.2;
const FRASES: Frase[] = [
  [0.2, 'Para ver un mayor,', 'hay que saberse los códigos'],
  [6.0, 'Y lo que aparece', 'son más códigos'],
  [11.4, '¿El asiento?', 'Por otro menú'],
  [16.8, 'Con el número anotado, línea por línea', ''],
  [20.4, '¿En dólares?', 'No se puede'],
];
const TOMAS: Toma[] = [
  [0, 1.3, 760, 330], [3.8, 1.3, 760, 330], [5.4, 1, 960, 540], [11.0, 1, 960, 540], [12.2, 1.12, 857, 560], [16.2, 1.12, 857, 560], [17.4, 1.2, 800, 420], [19.6, 1.2, 800, 420], [20.7, 1.06, 960, 480],
];

const FILAS = 18;
const ALTO_FILA = 37;
const Y_LISTA = 392;
const CAMPOS: [string, string, number][] = [['CTA.DESDE', '410101', 0], ['CTA.HASTA', '410102', 0.6], ['FEC.DESDE', '010426', 1.2], ['FEC.HASTA', '300426', 1.8]];

const Boton: React.FC<{children: React.ReactNode; style?: React.CSSProperties; hundido?: boolean}> = ({children, style, hundido}) => (
  <div style={{...relieve(hundido), background: GRIS, padding: '6px 20px', fontSize: 25, color: '#111', whiteSpace: 'nowrap', ...style}}>{children}</div>
);

const Campo: React.FC<{et: string; valor: string; activo?: boolean; ancho?: number}> = ({et, valor, activo, ancho = 150}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 25}}>
    <span>{et}</span>
    <div style={{...relieve(true), background: '#fff', width: ancho, height: 46, padding: '4px 10px', fontFamily: MONO, fontSize: 28}}>
      {valor}{activo && <span style={{background: '#111', color: '#111'}}>_</span>}
    </div>
  </div>
);

const Dialogo: React.FC<{titulo: string; lineas: string[]; hundido: boolean}> = ({titulo, lineas, hundido}) => (
  <div style={{position: 'absolute', left: 500, top: 370, width: 920, background: GRIS, ...relieve(), boxShadow: '10px 12px 0 rgba(0,0,0,.35)'}}>
    <div style={{background: '#1B2A5E', color: '#fff', fontWeight: 700, fontSize: 25, padding: '8px 14px'}}>{titulo}</div>
    <div style={{display: 'flex', gap: 30, padding: '34px 36px 20px', alignItems: 'center'}}>
      <div style={{width: 84, height: 84, borderRadius: '50%', background: '#B3261E', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 58, fontWeight: 700, flex: 'none', lineHeight: 1}}>×</div>
      <div style={{fontFamily: MONO, fontSize: 29, lineHeight: 1.4, fontWeight: 700}}>{lineas.map((l) => <div key={l}>{l}</div>)}</div>
    </div>
    <div style={{display: 'flex', justifyContent: 'center', paddingBottom: 28}}><Boton hundido={hundido} style={{width: 220, textAlign: 'center'}}>Aceptar</Boton></div>
  </div>
);

const ACEPTAR: Punto = [960, 650];
const FILA_450: Punto = [185, Y_LISTA + 46 + ALTO_FILA / 2];
const BOTON_MONEDA: Punto = [1690, 245];

const MAYOR_CAB = 'FECHA  NROASI CTA    COMPROB        LEYENDA                    DEBE        HABER          SALDO ';
const ASIENTO = [
  '001 110301 010426 FA000100000098 VTA MERC FA-0001-0   2790018.00         0.00 C 1',
  '002 410101 010426 FA000100000098 VTA MERC FA-0001-0         0.00    749500.00 C 1',
  '003 410102 010426 FA000100000098 VTA MERC FA-0001-0         0.00   1556300.00 C 1',
  '004 210401 010426 FA000100000098 VTA MERC FA-0001-0         0.00    484218.00 C 1',
];

export const ViejoUI: React.FC<{t: number}> = ({t}) => {
  const enAsiento = t >= V.asiento;
  const pag = t >= V.arriba ? 0 : V.paginas.filter((x) => t >= x).length;
  const desde = Math.min(pag * FILAS, MAYOR.length - FILAS);
  const listado = t >= V.lista;
  const procesa = t >= V.procesa && !listado;
  const sel = t >= V.clicAs;
  return (
    <div style={{position: 'absolute', inset: 0, background: GRIS, fontFamily: SANS, color: '#111'}}>
      <div style={{background: '#1B2A5E', color: '#fff', height: 52, display: 'flex', alignItems: 'center', padding: '0 16px', fontSize: 26, fontWeight: 700}}>
        SISTEMA CONTABLE v4.2 - DISTRIBUIDORA DEMO - [{enAsiento ? '3.2.1 CONSULTA DE ASIENTOS' : '3.1.4 LISTADO DE MAYORES'}]
        <span style={{marginLeft: 'auto', display: 'flex', gap: 6}}>{['_', '□', '×'].map((x) => <Boton key={x} style={{padding: 0, width: 38, height: 34, textAlign: 'center', fontSize: 22, lineHeight: '26px'}}>{x}</Boton>)}</span>
      </div>
      <div style={{display: 'flex', gap: 40, padding: '10px 20px', fontSize: 26, borderBottom: '2px solid #8E8C85', height: 54}}>
        {['Archivo', 'Tablas', 'Movimientos', 'Listados', 'Procesos', 'Cierre', 'Ayuda'].map((x) => <span key={x}><u>{x[0]}</u>{x.slice(1)}</span>)}
      </div>
      <div style={{display: 'flex', gap: 8, padding: '8px 16px', height: 66}}>
        {['F1 Ayuda', 'F2 Alta', 'F3 Buscar', 'F5 Procesar', 'F8 Imprimir', 'F9 Borrar', 'ESC Salir'].map((x) => <Boton key={x} hundido={x[1] === '5' && Math.abs(t - V.procesa) < 0.2}>{x}</Boton>)}
      </div>
      <div style={{...relieve(true), position: 'absolute', left: 16, right: 16, top: 184, height: 192, padding: '28px 26px', display: 'flex', flexWrap: 'wrap', gap: '22px 46px', alignContent: 'flex-start'}}>
        {enAsiento ? (
          <>
            <Campo et="NRO.ASI" valor={'000450'.slice(0, Math.floor(6 * p(t, V.asiento + 0.4, V.asiento + 1.2)))} activo={t < V.asiento + 1.4} />
            <Campo et="EJERC" valor="2026" ancho={110} /><Campo et="LIBRO" valor="01" ancho={80} /><Campo et="TIPO" valor="FA" ancho={80} />
            <Campo et="MON" valor="1" ancho={70} />
            <Boton style={{position: 'absolute', left: 1580, top: 34, height: 48}} hundido={Math.abs(t - V.clicMon) < 0.15}>Moneda...</Boton>
            <div style={{width: '100%', height: 0}} />
            <Campo et="ESTADO" valor="C" ancho={70} /><Campo et="USU" valor="OPER03" ancho={150} /><Campo et="TERM" valor="T07" ancho={90} />
          </>
        ) : (
          <>
            {CAMPOS.map(([et, v, a], i) => {
              const n = Math.floor(6 * p(t, V.tipea + a, V.tipea + a + 0.5));
              return <Campo key={et} et={et} valor={v.slice(0, n)} activo={t >= V.tipea + a && t < (i < 3 ? V.tipea + CAMPOS[i + 1][2] : V.procesa)} />;
            })}
            <Campo et="NIVEL" valor="6" ancho={70} /><Campo et="LIBRO" valor="01" ancho={80} /><Campo et="MON" valor="1" ancho={70} /><Campo et="ORDEN" valor="F" ancho={70} /><Campo et="SALIDA" valor="P" ancho={70} />
          </>
        )}
      </div>
      <div style={{...relieve(true), position: 'absolute', left: 16, right: 16, top: Y_LISTA, bottom: 62, background: '#FBFAF4', overflow: 'hidden', fontFamily: MONO, fontSize: 30, whiteSpace: 'pre', padding: '4px 14px'}}>
        <div style={{height: 42, lineHeight: '42px', fontWeight: 700, borderBottom: '2px dashed #555'}}>{enAsiento ? 'LIN CTA    FECHA  COMPROB        LEYENDA                 DEBE        HABER E M' : MAYOR_CAB}</div>
        {enAsiento
          ? t >= V.asiento + 1.6 && (
              <div style={{lineHeight: '48px'}}>
                {ASIENTO.map((l) => <div key={l}>{l}</div>)}
                <div style={{borderTop: '2px dashed #555'}}>{'TOTALES' + ' '.repeat(45) + '2790018.00   2790018.00'}</div>
                <div>{'DIF.                                                 0.00   REG: 4'}</div>
              </div>
            )
          : listado && MAYOR.slice(desde, desde + FILAS).map((l, i) => (
              <div key={i} style={{height: ALTO_FILA - 6, lineHeight: `${ALTO_FILA - 6}px`, ...(sel && i === 0 ? {background: '#1B2A5E', color: '#fff'} : {})}}>{l}</div>
            ))}
      </div>
      {procesa && (
        <div style={{position: 'absolute', left: 560, top: 520, width: 800, background: GRIS, ...relieve(), padding: 34, fontSize: 30, fontWeight: 700}}>
          PROCESANDO... AGUARDE POR FAVOR
          <div style={{...relieve(true), height: 48, marginTop: 22, background: '#fff', padding: 4, display: 'flex', gap: 4}}>
            {Array.from({length: Math.floor(24 * p(t, V.procesa + 0.1, V.lista - 0.1))}, (_, i) => <i key={i} style={{width: 26, background: '#1B2A5E'}} />)}
          </div>
        </div>
      )}
      <div style={{position: 'absolute', left: 16, right: 16, bottom: 10, height: 44, display: 'flex', gap: 10, fontSize: 23, fontFamily: MONO}}>
        {[enAsiento ? 'REG 1/1' : listado ? `REG ${desde + 1}/${MAYOR.length}  PAG ${Math.min(pag + 1, 4)}/4` : 'REG 0/0', 'EJ 2026', 'USU OPER03', 'NUM', 'INS'].map((x, i) => <div key={i} style={{...relieve(true), padding: '4px 14px', flex: i ? 'none' : 1}}>{x}</div>)}
      </div>
      {t >= V.clicAs + 0.15 && t < V.aceptar + 0.12 && <Dialogo titulo="ERR-0417" lineas={['FUNCION NO DISPONIBLE EN LISTADO.', 'PARA VER ASIENTO SALGA (ESC) Y USE', 'MENU 3.2.1 CON NRO DE ASIENTO.']} hundido={Math.abs(t - V.aceptar) < 0.12} />}
      {t >= V.clicMon + 0.15 && <Dialogo titulo="ERR-0522" lineas={['MONEDA UNICA: 1 - PESOS.', 'PARA OTRA MONEDA SOLICITE LISTADO', 'AL AREA DE SISTEMAS.']} hundido={false} />}
      <Cursor
        t={t} desde={10.8} hasta={V.clicMon + 1.6} clics={[V.clicAs, V.aceptar, V.clicMon]}
        ruta={[[10.8, [900, 760]], [12.1, FILA_450], [14.6, FILA_450], [15.6, ACEPTAR], [16.3, ACEPTAR], [17.0, [1180, 880]], [19.6, [1180, 880]], [20.7, BOTON_MONEDA], [40, BOTON_MONEDA]]}
      />
    </div>
  );
};

const Son: React.FC<{t: number; de: string; v?: number}> = ({t, de, v = 1}) => (
  <Sequence from={Math.round(t * FPS)} layout="none"><Audio src={staticFile(`audio/${de}.wav`)} volume={v} /></Sequence>
);

export const Viejo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const [z, x, y] = camara(t, TOMAS);
  return (
    <>
      <Titular t={t} frases={FRASES} color="#F0B45A" />
      <Pantalla zoom={z} foco={[x, y]} style={{...BAJO_TITULAR, borderRadius: 6}}><ViejoUI t={t} /></Pantalla>
      <Son t={V.tipea} de="tecleo-codigos" v={0.8} />
      {[V.procesa, ...V.paginas, V.arriba, V.clicAs, V.aceptar, V.clicMon].map((x) => <Son key={x} t={x} de="clic" v={0.7} />)}
      {[V.clicAs + 0.15, V.clicMon + 0.15].map((x) => <Son key={x} t={x} de="aviso" v={0.45} />)}
    </>
  );
};
