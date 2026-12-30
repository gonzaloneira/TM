import React from 'react';

/** Personajes del video "La planilla que renunció". Todo es SVG: el origen (0,0) de cada uno es el centro del cuerpo. */
export const C = {tinta: '#12302E', papel: '#FFFDF6', papel2: '#EFE9DA', linea: '#D9D2BF', verde: '#1FA67A', verdeOsc: '#0E6E55', menta: '#20D49A', lima: '#B0D86E', rojo: '#E5533D', cachete: '#F4A08A'};
const T = 7;

export type Animo = 'cansada' | 'harta' | 'mareada' | 'error' | 'sorprendida' | 'feliz' | 'lentes';
type P = [number, number];

/* ---------- Piezas ---------- */

const Ojo: React.FC<{x: number; y: number; r: number; parpado: number; mira: P; pupila?: number; piel: string}> = ({x, y, r, parpado, mira, pupila = 0.38, piel}) => {
  const id = React.useId().replace(/:/g, '');
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={id}><ellipse rx={r} ry={r * 1.12} /></clipPath>
      <ellipse rx={r} ry={r * 1.12} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        <circle cx={mira[0] * r} cy={mira[1] * r} r={r * pupila} fill={C.tinta} />
        <circle cx={mira[0] * r + r * 0.13} cy={mira[1] * r - r * 0.14} r={r * 0.12} fill="#fff" />
        {parpado > 0 && (
          <>
            <rect x={-r * 1.2} y={-r * 1.3} width={r * 2.4} height={r * 2.3 * parpado + r * 0.18} fill={piel} />
            <line x1={-r * 1.2} x2={r * 1.2} y1={-r * 1.12 + r * 2.3 * parpado} y2={-r * 1.12 + r * 2.3 * parpado} stroke={C.tinta} strokeWidth={T} />
          </>
        )}
      </g>
      <ellipse rx={r} ry={r * 1.12} fill="none" stroke={C.tinta} strokeWidth={T} />
    </g>
  );
};

const trazo = {fill: 'none', stroke: C.tinta, strokeWidth: T, strokeLinecap: 'round', strokeLinejoin: 'round'} as const;

/** Cara: ojos, cejas, ojeras y boca según el ánimo. `s` escala todo. */
export const Cara: React.FC<{animo: Animo; piel?: string; s?: number; mira?: P}> = ({animo, piel = C.papel, s = 1, mira}) => {
  const e = {
    cansada: {pd: 0.5, pi: 0.44, m: [0, 0.35] as P, ceja: [-6, 8], boca: 'M-26 74 Q0 62 26 74'},
    harta: {pd: 0.36, pi: 0.36, m: [0.1, 0.1] as P, ceja: [16, -4], boca: 'M-28 72 L28 66'},
    mareada: {pd: 0, pi: 0, m: [0, 0] as P, ceja: [-10, 10], boca: 'M-34 72 q8.5 -12 17 0 t17 0 t17 0 t17 0'},
    error: {pd: 0, pi: 0, m: [0, 0] as P, ceja: [-14, 12], boca: ''},
    sorprendida: {pd: 0, pi: 0, m: [0, -0.05] as P, ceja: [0, 0], boca: ''},
    feliz: {pd: 0, pi: 0, m: [0, 0.05] as P, ceja: [0, 6], boca: ''},
    lentes: {pd: 0, pi: 0, m: [0, 0] as P, ceja: [0, 0], boca: 'M-34 58 Q4 92 38 52'},
  }[animo];
  const alto = animo === 'sorprendida' || animo === 'error' ? -20 : 0;
  const [ce, ci] = [e.ceja[0], e.ceja[1]];
  const m = mira ?? e.m;
  return (
    <g transform={`scale(${s})`}>
      {animo !== 'lentes' && (
        <>
          <Ojo x={-44} y={0} r={34} parpado={e.pi} mira={m} piel={piel} pupila={animo === 'error' ? 0.16 : animo === 'sorprendida' ? 0.3 : 0.38} />
          <Ojo x={44} y={0} r={34} parpado={e.pd} mira={m} piel={piel} pupila={animo === 'error' ? 0.16 : animo === 'sorprendida' ? 0.3 : 0.38} />
          {[-1, 1].map((l) => (
            <path key={l} {...trazo} strokeWidth={9} d={animo === 'feliz' ? `M${74 * l} -52 Q${50 * l} -76 ${24 * l} -56` : `M${74 * l} ${-56 + alto + ci} L${22 * l} ${-56 + alto + ce}`} />
          ))}
        </>
      )}
      {(animo === 'cansada' || animo === 'harta') && (
        <g {...trazo} strokeWidth={5} opacity={0.45}>
          <path d="M-68 48 Q-46 60 -24 49" /><path d="M68 48 Q46 60 24 49" />
        </g>
      )}
      {(animo === 'feliz' || animo === 'lentes') && (
        <g fill={C.cachete} opacity={0.75}><ellipse cx={-80} cy={50} rx={15} ry={10} /><ellipse cx={80} cy={50} rx={15} ry={10} /></g>
      )}
      {e.boca && <path {...trazo} d={e.boca} />}
      {animo === 'feliz' && <path d="M-32 54 Q0 60 32 54 Q26 90 0 90 Q-26 90 -32 54Z" fill="#7A2B22" stroke={C.tinta} strokeWidth={T} strokeLinejoin="round" />}
      {animo === 'sorprendida' && <ellipse cx={0} cy={72} rx={15} ry={19} fill="#7A2B22" stroke={C.tinta} strokeWidth={T} />}
      {animo === 'error' && <path d="M-36 86 Q-38 56 0 56 Q38 56 36 86 Q18 76 0 86 Q-18 96 -36 86Z" fill="#7A2B22" stroke={C.tinta} strokeWidth={T} strokeLinejoin="round" />}
      {animo === 'lentes' && (
        <g>
          <path d="M-92 -14 L92 -14" {...trazo} strokeWidth={9} />
          <path d="M-86 -18 H-8 Q-8 32 -46 32 Q-86 32 -86 -18Z M86 -18 H8 Q8 32 46 32 Q86 32 86 -18Z" fill={C.tinta} stroke={C.tinta} strokeWidth={T} strokeLinejoin="round" />
          <path d="M-70 -6 L-54 -6 M24 -6 L40 -6" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.75} />
        </g>
      )}
    </g>
  );
};

/** Un brazo o una pierna: del hombro a la mano, doblado por el codo. */
const Miembro: React.FC<{de: P; codo: P; a: P; mano?: boolean; pie?: 1 | -1}> = ({de, codo, a, mano, pie}) => (
  <g>
    <path {...trazo} strokeWidth={11} d={`M${de} Q${codo} ${a}`} />
    {mano && <circle cx={a[0]} cy={a[1]} r={15} fill={C.papel} stroke={C.tinta} strokeWidth={T} />}
    {pie && <path d={`M${a[0] - 14 * pie} ${a[1] + 10} v-16 h${20 * pie} q${26 * pie} 2 ${26 * pie} 16 z`} fill={C.tinta} stroke={C.tinta} strokeWidth={T} strokeLinejoin="round" />}
  </g>
);

export type Pose = {izq?: [P, P]; der?: [P, P]; piernas?: boolean | [[P, P], [P, P]]};
const Extremidades: React.FC<{w: number; h: number; pose: Pose; parte: 'atras' | 'adelante'}> = ({w, h, pose, parte}) => {
  const izq = pose.izq ?? [[-w - 46, 100], [-w - 26, 150]];
  const der = pose.der ?? [[w + 46, 100], [w + 26, 150]];
  if (parte === 'adelante') return <><Miembro de={[-w, 44]} codo={izq[0]} a={izq[1]} mano /><Miembro de={[w, 44]} codo={der[0]} a={der[1]} mano /></>;
  if (pose.piernas === false) return null;
  const pp = Array.isArray(pose.piernas) ? pose.piernas : ([[[-58, h + 40], [-60, h + 82]], [[58, h + 40], [60, h + 82]]] as [[P, P], [P, P]]);
  return <><Miembro de={[-55, h - 6]} codo={pp[0][0]} a={pp[0][1]} pie={-1} /><Miembro de={[55, h - 6]} codo={pp[1][0]} a={pp[1][1]} pie={1} /></>;
};

/* ---------- La planilla ---------- */

const W = 150;
const H = 190;
const NUM = ['128', '94', '310', '77', '205', '61', '433', '18', '256'];

/** La protagonista. Con `error`, las celdas se llenan de #¡REF!. `nombre` es el cartelito del archivo. */
export const Planilla: React.FC<{animo: Animo; pose?: Pose; nombre?: string; mira?: P; arrugada?: boolean; children?: React.ReactNode}> = ({animo, pose = {}, nombre, mira, arrugada = true, children}) => {
  const id = React.useId().replace(/:/g, '');
  const err = animo === 'error';
  const cuerpo = arrugada
    ? `M-${W - 14} -${H} L${W - 52} -${H} L${W} -${H - 52} L${W - 4} -40 L${W} 60 L${W - 3} ${H - 12} Q${W - 3} ${H} ${W - 16} ${H} L40 ${H - 4} L-40 ${H} L-${W - 12} ${H - 2} Q-${W} ${H} -${W} ${H - 14} L-${W - 4} 40 L-${W} -60 L-${W} -${H - 14} Q-${W} -${H} -${W - 14} -${H}Z`
    : `M-${W - 14} -${H} L${W - 52} -${H} L${W} -${H - 52} L${W} ${H - 14} Q${W} ${H} ${W - 14} ${H} L-${W - 14} ${H} Q-${W} ${H} -${W} ${H - 14} L-${W} -${H - 14} Q-${W} -${H} -${W - 14} -${H}Z`;
  const filas = [-112, -74, 76, 114, 152];
  return (
    <g>
      <Extremidades w={W} h={H} pose={pose} parte="atras" />
      <clipPath id={id}><path d={cuerpo} /></clipPath>
      <path d={cuerpo} fill={C.papel} />
      <g clipPath={`url(#${id})`}>
        <rect x={-W} y={-H} width={2 * W} height={40} fill={C.verde} />
        <rect x={-W} y={-H + 40} width={36} height={2 * H} fill={C.papel2} />
        {['A', 'B', 'C'].map((l, i) => <text key={l} x={-70 + i * 76} y={-H + 29} fontSize={24} fontWeight={800} fill="#fff" textAnchor="middle" opacity={i === 2 ? 0 : 1}>{l}</text>)}
        <g stroke={C.linea} strokeWidth={3}>
          <line x1={-W + 36} x2={-W + 36} y1={-H + 40} y2={H} />
          {[-H + 40, ...filas].map((y) => <line key={y} x1={-W} x2={W} y1={y} y2={y} />)}
          {[-33, 55].map((x) => <g key={x}><line x1={x} x2={x} y1={-H + 40} y2={-74} /><line x1={x} x2={x} y1={96 - 20} y2={H} /></g>)}
        </g>
        {[-131, -93, 95, 133, 171].map((y, i) => <text key={y} x={-W + 18} y={y + 7} fontSize={18} fontWeight={700} fill="#9B937D" textAnchor="middle">{[1, 2, 7, 8, 9][i]}</text>)}
        {[95 + 8, 133 + 8, 171 + 6].map((y, f) => [-74, 11, 102].map((x, c) => {
          const roja = err && (f + c) % 2 === 0;
          return (
            <g key={x + '-' + y}>
              {roja && <rect x={x - 42} y={y - 26} width={c === 0 ? 82 : 87} height={36} fill="#FBD9D2" />}
              <text x={x} y={y} fontSize={err ? 19 : 21} fontWeight={700} textAnchor="middle" fill={err ? C.rojo : '#A9A189'}>{err ? '#¡REF!' : NUM[f * 3 + c]}</text>
            </g>
          );
        }))}
        {arrugada && <path d="M-150 -62 l34 10 l-14 16 M150 30 l-30 12 l14 14" fill="none" stroke="#CFC7B1" strokeWidth={4} strokeLinejoin="round" />}
      </g>
      <path d={cuerpo} fill="none" stroke={C.tinta} strokeWidth={T} strokeLinejoin="round" />
      <path d={`M${W - 52} -${H} L${W - 52} -${H - 40} Q${W - 52} -${H - 52} ${W - 40} -${H - 52} L${W} -${H - 52}Z`} fill={C.papel2} stroke={C.tinta} strokeWidth={T} strokeLinejoin="round" />
      <g transform="translate(14 -14)"><Cara animo={animo} mira={mira} s={0.95} /></g>
      {nombre && (
        <g transform={`translate(0 ${H - 2}) rotate(-2)`}>
          <rect x={-nombre.length * 7.6 - 16} y={-20} width={nombre.length * 15.2 + 32} height={44} rx={10} fill={C.lima} stroke={C.tinta} strokeWidth={T} />
          <text y={11} fontSize={25} fontWeight={800} fill={C.tinta} textAnchor="middle">{nombre}</text>
        </g>
      )}
      {children}
      <Extremidades w={W} h={H} pose={pose} parte="adelante" />
    </g>
  );
};

/** La carta de renuncia, centrada en (0,0). */
export const Carta: React.FC = () => (
  <g transform="rotate(8)">
    <rect x={-62} y={-78} width={124} height={156} rx={6} fill="#fff" stroke={C.tinta} strokeWidth={T} />
    <text y={-38} fontSize={25} fontWeight={800} fill={C.rojo} textAnchor="middle">Renuncio</text>
    <path d="M-40 -12 H40 M-40 10 H40 M-40 32 H12" stroke="#B9C4C1" strokeWidth={6} strokeLinecap="round" />
    <path d="M4 58 q8 -16 14 0 t14 -4 t12 0" fill="none" stroke={C.tinta} strokeWidth={4} strokeLinecap="round" />
  </g>
);

/* ---------- El equipo nuevo ---------- */

/** Tablero: una pantalla con barras. */
export const Tablero: React.FC<{animo?: Animo; pose?: Pose}> = ({animo = 'feliz', pose = {}}) => (
  <g>
    <Extremidades w={190} h={135} pose={pose} parte="atras" />
    <rect x={-190} y={-135} width={380} height={270} rx={30} fill="#D9F7EA" stroke={C.tinta} strokeWidth={T} />
    <g stroke={C.tinta} strokeWidth={T} strokeLinejoin="round">
      {[[-150, 46, C.verde], [-92, 76, C.menta], [54, 62, C.menta], [112, 96, C.lima]].map(([x, h, f]) => <rect key={x} x={x as number} y={135 - (h as number)} width={40} height={h as number} fill={f as string} />)}
    </g>
    <path d="M-160 -96 L-118 -74 L-84 -100" fill="none" stroke={C.verde} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={150} cy={-92} r={13} fill={C.menta} stroke={C.tinta} strokeWidth={T} />
    <g transform="translate(0 -26)"><Cara animo={animo} piel="#D9F7EA" s={0.95} /></g>
    <Extremidades w={190} h={135} pose={pose} parte="adelante" />
  </g>
);

/** Aplicación: un celular con tareas tildadas. */
export const Aplicacion: React.FC<{animo?: Animo; pose?: Pose}> = ({animo = 'feliz', pose = {}}) => (
  <g>
    <Extremidades w={118} h={190} pose={pose} parte="atras" />
    <rect x={-118} y={-190} width={236} height={380} rx={40} fill={C.tinta} stroke={C.tinta} strokeWidth={T} />
    <rect x={-100} y={-172} width={200} height={344} rx={26} fill="#E4F3C9" />
    <rect x={-30} y={-164} width={60} height={14} rx={7} fill={C.tinta} />
    <g transform="translate(0 -62)"><Cara animo={animo} piel="#E4F3C9" s={0.86} /></g>
    {[44, 88, 132].map((y, i) => (
      <g key={y}>
        <rect x={-80} y={y} width={160} height={34} rx={9} fill="#fff" stroke={C.tinta} strokeWidth={5} />
        <circle cx={-60} cy={y + 17} r={9} fill={i < 2 ? C.menta : '#fff'} stroke={C.tinta} strokeWidth={4} />
        <line x1={-38} x2={i === 1 ? 34 : 56} y1={y + 17} y2={y + 17} stroke="#9DB3A8" strokeWidth={7} strokeLinecap="round" />
      </g>
    ))}
    <Extremidades w={118} h={190} pose={pose} parte="adelante" />
  </g>
);

/** Todo en un lugar: un mueble con un cajón por herramienta. */
export const Mueble: React.FC<{animo?: Animo; pose?: Pose}> = ({animo = 'feliz', pose = {}}) => (
  <g>
    <Extremidades w={155} h={175} pose={pose} parte="atras" />
    <rect x={-155} y={-175} width={310} height={350} rx={26} fill={C.menta} stroke={C.tinta} strokeWidth={T} />
    <g transform="translate(0 -72)"><Cara animo={animo} piel={C.menta} s={0.95} /></g>
    {[['Ventas', -132, 42], ['Stock', 6, 42], ['Pedidos', -132, 106], ['RR.HH.', 6, 106]].map(([n, x, y]) => (
      <g key={n}>
        <rect x={x as number} y={y as number} width={126} height={54} rx={10} fill="#fff" stroke={C.tinta} strokeWidth={5} />
        <text x={(x as number) + 63} y={(y as number) + 35} fontSize={24} fontWeight={800} fill={C.verdeOsc} textAnchor="middle">{n}</text>
      </g>
    ))}
    <Extremidades w={155} h={175} pose={pose} parte="adelante" />
  </g>
);

/** Seguridad: un candado con llave. */
export const Candado: React.FC<{animo?: Animo; pose?: Pose}> = ({animo = 'feliz', pose = {}}) => (
  <g>
    <Extremidades w={140} h={130} pose={pose} parte="atras" />
    <path d="M-76 -110 V-170 A76 76 0 0 1 76 -170 V-110" fill="none" stroke={C.tinta} strokeWidth={44} />
    <path d="M-76 -110 V-170 A76 76 0 0 1 76 -170 V-110" fill="none" stroke="#C9D6D2" strokeWidth={30} />
    <rect x={-140} y={-120} width={280} height={250} rx={44} fill="#FFD166" stroke={C.tinta} strokeWidth={T} />
    <g transform="translate(0 -14)"><Cara animo={animo} piel="#FFD166" s={0.95} /></g>
    <Extremidades w={140} h={130} pose={pose} parte="adelante" />
  </g>
);
