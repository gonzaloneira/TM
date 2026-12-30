import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Aplicacion, C, Candado, Carta, Mueble, Planilla, Tablero, type Animo, type Pose} from './Personajes';

const fuente: React.CSSProperties = {fontFamily: 'Figtree, sans-serif', color: C.tinta};
const Lienzo: React.FC<{fondo: string; children: React.ReactNode}> = ({fondo, children}) => (
  <AbsoluteFill style={{...fuente, background: fondo}}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{fontFamily: 'Figtree, sans-serif'}}>{children}</svg>
  </AbsoluteFill>
);
const En: React.FC<{x: number; y: number; s?: number; r?: number; children: React.ReactNode}> = ({x, y, s = 1, r = 0, children}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{children}</g>;
const Sombra: React.FC<{x: number; y: number; rx: number}> = ({x, y, rx}) => <ellipse cx={x} cy={y} rx={rx} ry={rx * 0.1} fill={C.tinta} opacity={0.13} />;

/** Globo de diálogo con la cola hacia (cx, cy). */
const Globo: React.FC<{x: number; y: number; w: number; h: number; cola: [number, number]; lineas: string[]; fuerte?: number; tam?: number}> = ({x, y, w, h, cola, lineas, fuerte = -1, tam = 58}) => {
  const izq = cola[0] < x;
  const bx = izq ? x + 4 : x + w * 0.3;
  const d = izq ? `M${bx} ${y + h * 0.42} L${cola} L${bx} ${y + h * 0.68}` : `M${bx} ${y + h - 4} L${cola} L${bx + 60} ${y + h - 4}`;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={44} fill="#fff" stroke={C.tinta} strokeWidth={8} />
      <path d={d} fill="#fff" stroke={C.tinta} strokeWidth={8} strokeLinejoin="round" />
      {izq ? <rect x={bx + 1} y={y + h * 0.42 - 2} width={12} height={h * 0.26 + 4} fill="#fff" /> : <rect x={bx - 2} y={y + h - 14} width={64} height={12} fill="#fff" />}
      {lineas.map((l, i) => <text key={l} x={x + w / 2} y={y + h / 2 + (i - (lineas.length - 1) / 2) * tam * 1.2 + tam * 0.34} fontSize={tam} fontWeight={i === fuerte ? 800 : 600} fill={i === fuerte ? C.verdeOsc : C.tinta} textAnchor="middle" letterSpacing="-0.02em">{l}</text>)}
    </g>
  );
};

const GRIS = '#E9E3D6';
const ANIMOS: [Animo, string, Pose][] = [
  ['cansada', 'Cansada', {}],
  ['harta', 'Harta', {izq: [[-240, 110], [-154, 128]], der: [[240, 110], [154, 128]]}],
  ['mareada', 'Mareada', {izq: [[-230, 60], [-226, -20]], der: [[220, 120], [236, 60]]}],
  ['error', 'Le borraron una fila', {izq: [[-250, 40], [-196, -90]], der: [[250, 40], [196, -90]]}],
  ['sorprendida', 'Sorprendida', {izq: [[-236, 90], [-226, 10]], der: [[236, 90], [226, 10]]}],
  ['lentes', 'Jubilada', {izq: [[-240, 110], [-154, 128]], der: [[240, 60], [222, -40]]}],
];

/** Lámina 1: la protagonista y sus ánimos. */
export const LaminaPlanilla: React.FC = () => (
  <Lienzo fondo={GRIS}>
    <text x={90} y={124} fontSize={64} fontWeight={800} fill={C.tinta} letterSpacing="-0.03em">La planilla que renunció</text>
    <Sombra x={400} y={994} rx={230} />
    <En x={400} y={610} s={1.32}>
      <Planilla animo="cansada" nombre="ventas_FINAL_v7_esta_sí" pose={{der: [[250, 60], [206, -30]]}}>
        <g transform="translate(222 -104) scale(.85)"><Carta /></g>
      </Planilla>
    </En>
    {ANIMOS.map(([a, n, pose], i) => {
      const x = 960 + (i % 3) * 345;
      const y = 330 + Math.floor(i / 3) * 460;
      return (
        <g key={a}>
          <Sombra x={x} y={y + 176} rx={110} />
          <En x={x} y={y} s={0.62}><Planilla animo={a} pose={pose} arrugada={a !== 'lentes'} /></En>
          <text x={x} y={y + 232} fontSize={32} fontWeight={700} fill={C.tinta} textAnchor="middle">{n}</text>
        </g>
      );
    })}
  </Lienzo>
);

/** Lámina 2: el equipo que la reemplaza. */
export const LaminaEquipo: React.FC = () => (
  <Lienzo fondo="#C9F2E0">
    <text x={960} y={130} fontSize={64} fontWeight={800} fill={C.tinta} textAnchor="middle" letterSpacing="-0.03em">El equipo nuevo</text>
    {([
      [270, 650, <Tablero key="t" pose={{izq: [[-250, 60], [-232, -30]]}} />, 'Tablero', 'Se actualiza solo', 217],
      [730, 595, <Aplicacion key="a" pose={{der: [[190, 60], [178, -40]]}} />, 'Aplicación', 'Una para cada proceso', 272],
      [1180, 610, <Mueble key="m" />, 'Todo en un lugar', 'Cada herramienta se suma', 257],
      [1630, 655, <Candado key="c" pose={{izq: [[-220, 90], [-142, 96]], der: [[210, 50], [204, -40]]}} />, 'Seguridad', 'Cada uno ve lo suyo', 212],
    ] as [number, number, React.ReactNode, string, string, number][]).map(([x, y, el, n, d, pie]) => (
      <g key={n}>
        <Sombra x={x} y={y + pie + 12} rx={160} />
        <En x={x} y={y}>{el}</En>
        <text x={x} y={960} fontSize={42} fontWeight={800} fill={C.tinta} textAnchor="middle">{n}</text>
        <text x={x} y={1008} fontSize={30} fontWeight={600} fill={C.verdeOsc} textAnchor="middle">{d}</text>
      </g>
    ))}
  </Lienzo>
);

/** Escena 1: presenta la renuncia. */
export const EscenaRenuncia: React.FC = () => (
  <Lienzo fondo={GRIS}>
    <rect x={150} y={110} width={330} height={300} rx={14} fill="#F6F2E8" stroke="#CFC7B4" strokeWidth={8} />
    <path d="M315 110 V410 M150 260 H480" stroke="#CFC7B4" strokeWidth={8} />
    <rect y={850} width={1920} height={230} fill="#B99B78" /><rect y={850} width={1920} height={22} fill="#A38560" />
    <g>
      <rect x={90} y={800} width={250} height={52} rx={6} fill="#fff" stroke={C.tinta} strokeWidth={6} />
      <rect x={106} y={752} width={226} height={50} rx={6} fill="#F1EBDC" stroke={C.tinta} strokeWidth={6} />
      <rect x={84} y={704} width={240} height={50} rx={6} fill="#fff" stroke={C.tinta} strokeWidth={6} />
    </g>
    <g transform="translate(1640 760)">
      <path d="M62 -18 q56 0 50 42 q-6 34 -56 32" fill="none" stroke={C.tinta} strokeWidth={14} />
      <path d="M-70 -50 H70 L60 92 H-60Z" fill="#fff" stroke={C.tinta} strokeWidth={7} strokeLinejoin="round" />
      <text y={36} fontSize={27} fontWeight={800} fill={C.rojo} textAnchor="middle">LUNES</text>
      <path d="M-24 -76 q-16 -22 0 -44 t0 -44 M20 -76 q-16 -22 0 -44 t0 -44" fill="none" stroke="#C5BCA6" strokeWidth={7} strokeLinecap="round" />
    </g>
    <Sombra x={660} y={932} rx={230} />
    <En x={660} y={560} s={1.3}>
      <Planilla animo="cansada" nombre="ventas_FINAL_v7_esta_sí" pose={{izq: [[-210, 110], [-176, 166]], der: [[240, 110], [212, 50]]}}>
        <g transform="translate(226 -22) scale(.85)"><Carta /></g>
      </Planilla>
    </En>
    <Globo x={1060} y={130} w={760} h={280} cola={[880, 385]} lineas={['Hola. Soy la planilla de ventas.', 'Y renuncio.']} fuerte={1} tam={50} />
  </Lienzo>
);

/** Escena final: jubilada, en la reposera. */
export const EscenaPlaya: React.FC = () => (
  <Lienzo fondo="#BDEFE3">
    <circle cx={1580} cy={230} r={120} fill="#FFD166" />
    <rect y={560} width={1920} height={200} fill="#4CC9B0" />
    <path d="M0 640 q60 -26 120 0 t120 0 t120 0 t120 0 M1100 610 q60 -26 120 0 t120 0 t120 0" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.6} />
    <path d="M0 760 Q480 700 960 750 T1920 740 V1080 H0Z" fill="#F6E2B3" />
    <g stroke={C.tinta} strokeWidth={8} strokeLinejoin="round">
      <path d="M322 960 L400 330" strokeWidth={16} strokeLinecap="round" />
      <path d="M140 400 Q220 170 420 190 Q640 220 680 470 Q610 420 548 446 Q480 380 408 418 Q330 350 270 396 Q200 360 140 400Z" fill="#fff" />
      <path d="M420 190 Q300 230 270 396 Q330 350 408 418 Q440 300 420 190Z M420 190 Q540 260 548 446 Q610 420 680 470 Q640 220 420 190Z" fill={C.menta} />
    </g>
    <Sombra x={900} y={985} rx={420} />
    <g stroke={C.tinta} strokeLinecap="round" strokeLinejoin="round">
      <path d="M640 975 L800 800 M1210 975 L1080 830" strokeWidth={18} fill="none" />
      <path d="M560 470 L790 850 L1280 850" strokeWidth={44} fill="none" />
      <path d="M560 470 L790 850 L1280 850" strokeWidth={28} stroke={C.lima} fill="none" />
    </g>
    <En x={800} y={620} s={1.05} r={-26}>
      <Planilla animo="lentes" arrugada={false} pose={{izq: [[-240, 0], [-150, -150]], der: [[250, 100], [246, 20]], piernas: [[[40, 300], [150, 262]], [[130, 290], [220, 240]]]}} />
    </En>
    <g transform="translate(1046 500) rotate(8)">
      <path d="M-34 -50 H34 L22 44 H-22Z" fill="#FFB35C" stroke={C.tinta} strokeWidth={7} strokeLinejoin="round" />
      <path d="M6 -50 L26 -96" stroke={C.rojo} strokeWidth={9} strokeLinecap="round" />
    </g>
    <g transform="translate(1500 860) rotate(12)">
      <rect x={-52} y={-92} width={104} height={184} rx={18} fill={C.tinta} /><rect x={-42} y={-78} width={84} height={156} rx={8} fill="#31504D" />
    </g>
    <Globo x={1250} y={420} w={600} h={210} cola={[1480, 740]} lineas={['¿Tenés la última', 'versión?']} tam={54} />
  </Lienzo>
);
