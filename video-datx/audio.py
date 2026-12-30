"""Genera el audio del video: música electrónica alegre y efectos de sonido.

Uso: python3 audio.py <carpeta_salida> [--anticipos]
Escribe musica.wav, tecleo.wav, clic.wav, pop.wav, aire.wav y campana.wav.
Todo se sintetiza aquí (sin muestras externas): no hay derechos de terceros.
Los tiempos coinciden con las escenas de remotion/src (TransitionSeries).
"""
import math
import os
import sys
import wave

import numpy as np

SR = 44100
DUR = 51.7
rng = np.random.default_rng(11)

# --- tiempos del video (segundos), igual que en tiempo.ts ---
INTRO_FIN = 3.4      # entra la base rítmica (empieza la escena del pedido)
CIERRE = 45.2        # se va la batería (empieza el cierre)
ESCRIBE0, ESCRIBE1 = 0.0, 10.0  # duración del tecleo (el archivo se ubica en la escena)
PROMPT = ('Armame un bloque en datx con la venta neta del año por región y por categoría de producto, '
          'comparada con el año anterior, con un filtro de año.')

# --- segundo video (pedidos y depósito) ---
PD_DUR = 70.0
PD_INTRO_FIN = 1.4     # empieza el chat
PD_CIERRE = 64.0       # empieza el cierre
PD_MELODIA = 19.8      # la melodía entra con el celular
PD_ESCRIBE = (0.0, 10.0)
PD_PROMPT = ('Armame dos bloques: uno para que ventas cargue pedidos desde el celular y otro para que '
             'depósito los arme y despache. Que ventas vea el estado de cada uno.')

# --- versiones con pantallas de anticipo (remotion/src/anticipos/Videos.tsx) ---
AN1 = dict(DUR=56.6, INTRO_FIN=6.0, CIERRE=50.0, MELODIA=35.0)
AN2 = dict(DUR=94.9, INTRO_FIN=6.0, CIERRE=88.8, MELODIA=37.6)
PROMPT_SIN_FILTRO = ('Armame un tablero en datx con la venta neta del año por región y por categoría de producto, '
                     'comparada con el año anterior.')
PROMPT_APLICACIONES = ('Armame dos aplicaciones: una para que ventas cargue pedidos desde el celular y otra para que '
                       'depósito los arme y despache. Que ventas vea el estado de cada uno.')


def guardar(ruta, x, pico=0.9):
    x = np.asarray(x, dtype=float)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    m = np.max(np.abs(x)) or 1
    x = x / m * pico
    with wave.open(ruta, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def pasabajos(x, corte):
    """Filtro de un polo (suave, sin estridencias)."""
    a = math.exp(-2 * math.pi * corte / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def sierra_suave(f, t, armonicos=10, brillo=1.0):
    """Sierra de banda limitada, con los armónicos altos atenuados."""
    s = np.zeros_like(t)
    for k in range(1, armonicos + 1):
        if f * k > 9000:
            break
        s += np.sin(2 * np.pi * f * k * t) / k * math.exp(-(k - 1) * 0.22 / brillo)
    return s


def mezclar(dst, src, t0, g=1.0):
    i = int(round(t0 * SR))
    if i < 0:
        src = src[-i:]
        i = 0
    j = min(len(dst), i + len(src))
    if j > i:
        dst[i:j] += g * src[: j - i]


def env_adsr(n, a=0.005, d=0.1, s=0.6, r=0.05):
    t = np.arange(n) / SR
    e = np.where(t < a, t / a, s + (1 - s) * np.exp(-(t - a) / d))
    rn = int(r * SR)
    if rn and rn < n:
        e[-rn:] *= np.linspace(1, 0, rn)
    return e


def musica(DUR=DUR, INTRO_FIN=INTRO_FIN, CIERRE=CIERRE, MELODIA=28.8, ORDEN=(0, 1, 2, 3)):
    n = int(DUR * SR)
    L = np.zeros(n)
    R = np.zeros(n)
    bpm = 118
    beat = 60 / bpm
    compas = 4 * beat
    # Fa mayor, progresión alegre: F – C – Dm – Bb (I–V–vi–IV)
    acordes = [(41, [65, 69, 72, 76]), (36, [64, 67, 72, 74]), (38, [62, 65, 69, 72]), (34, [62, 65, 70, 74])]
    melodia = [  # (corchea dentro de los 2 compases del acorde, nota midi)
        [(0, 81), (3, 79), (4, 77), (6, 76), (8, 77), (11, 79), (12, 81)],
        [(0, 79), (3, 76), (4, 74), (6, 76), (8, 79), (12, 76)],
        [(0, 77), (3, 76), (4, 74), (6, 72), (8, 74), (11, 76), (12, 77)],
        [(0, 74), (3, 77), (4, 79), (6, 77), (8, 74), (12, 72)],
    ]
    duck = np.ones(n)  # "bombeo" del colchón con el bombo

    t = 0.0
    k = 0
    while t < DUR:
        raiz, notas = acordes[ORDEN[k % 4]]
        largo = 2 * compas
        hay_ritmo = INTRO_FIN - 0.01 <= t < CIERRE
        # colchón ancho (estéreo por desafinación)
        nn = int((largo + 0.3) * SR)
        tt = np.arange(nn) / SR
        env = np.minimum(1, tt / 0.25) * np.clip((largo + 0.3 - tt) / 0.3, 0, 1)
        for m in notas:
            f = hz(m)
            mezclar(L, sierra_suave(f * 0.997, tt, 8, 0.7) * env, t, 0.030)
            mezclar(R, sierra_suave(f * 1.003, tt, 8, 0.7) * env, t, 0.030)
        # arpegio brillante en semicorcheas
        patron = [0, 1, 2, 3, 2, 1, 2, 3]
        for i in range(int(largo / (beat / 4))):
            if not hay_ritmo and i % 2:
                continue
            m = notas[patron[i % 8]] + 12
            dn = int(0.16 * SR)
            ta = np.arange(dn) / SR
            s = sierra_suave(hz(m), ta, 6, 0.6) * np.exp(-ta * 22)
            pan = 0.5 + 0.35 * math.sin(i * 0.9)
            ti = t + i * beat / 4
            mezclar(L, s, ti, 0.05 * (1 - pan) * 2)
            mezclar(R, s, ti, 0.05 * pan * 2)
        # bajo: corcheas rebotando entre la raíz y su octava
        if hay_ritmo:
            for i in range(16):
                m = raiz + (12 if i % 2 else 0) + 12
                dn = int(beat / 2 * 0.9 * SR)
                ta = np.arange(dn) / SR
                s = (np.sin(2 * np.pi * hz(m) * ta) + 0.35 * sierra_suave(hz(m), ta, 5, 0.5)) * env_adsr(dn, 0.004, 0.09, 0.45, 0.02)
                mezclar(L, s, t + i * beat / 2, 0.16)
                mezclar(R, s, t + i * beat / 2, 0.16)
        # melodía tipo campana (desde la escena del bloque)
        if MELODIA - 2 * compas <= t < CIERRE + 2 * compas:
            for pos, m in melodia[ORDEN[k % 4]]:
                dn = int(0.7 * SR)
                ta = np.arange(dn) / SR
                s = (np.sin(2 * np.pi * hz(m) * ta) + 0.25 * np.sin(2 * np.pi * hz(m) * 2 * ta)) * np.exp(-ta * 5)
                ti = t + pos * beat / 2
                mezclar(L, s, ti, 0.05)
                mezclar(R, s, ti + 0.012, 0.05)
        t += largo
        k += 1

    # batería
    dk = int(0.3 * SR)
    tk = np.arange(dk) / SR
    bombo = np.sin(2 * np.pi * np.cumsum(50 + 110 * np.exp(-tk * 35)) / SR) * np.exp(-tk * 9)
    dc = int(0.18 * SR)
    palma = pasabajos(rng.standard_normal(dc), 2600) * np.exp(-np.arange(dc) / SR * 22)
    dh = int(0.04 * SR)
    hat = np.diff(np.concatenate([[0], rng.standard_normal(dh)])) * np.exp(-np.arange(dh) / SR * 120)
    hat = pasabajos(hat, 7000)
    i = 0
    while i * beat < DUR:
        tb = i * beat
        if INTRO_FIN - 0.01 <= tb < CIERRE:
            mezclar(L, bombo, tb, 0.42)
            mezclar(R, bombo, tb, 0.42)
            a = int(tb * SR)
            b = min(n, a + int(beat * SR))
            curva = 1 - 0.55 * np.exp(-np.arange(b - a) / SR * 9)
            duck[a:b] = np.minimum(duck[a:b], curva)
            if i % 2 == 1:
                mezclar(L, palma, tb, 0.10)
                mezclar(R, palma, tb + 0.006, 0.10)
            mezclar(L, hat, tb + beat / 2, 0.05)
            mezclar(R, hat, tb + beat / 2, 0.035)
        i += 1

    # el bombeo se aplica a todo menos al bombo: aproximación sencilla sobre la mezcla
    L *= 0.55 + 0.45 * duck
    R *= 0.55 + 0.45 * duck
    # suavizar agudos y dar entrada/salida
    L = pasabajos(L, 9000)
    R = pasabajos(R, 9000)
    tt = np.arange(n) / SR
    env = np.minimum(1, tt / 1.5) * np.clip((DUR - tt) / 2.5, 0, 1)
    return np.stack([L * env, R * env], axis=1)


def tecleo(PROMPT=PROMPT, ESCRIBE0=ESCRIBE0, ESCRIBE1=ESCRIBE1):
    tiempos = []
    s = 0.0
    for i, c in enumerate(PROMPT):
        d = 1 + 0.45 * math.sin(i * 1.7) + 0.3 * math.sin(i * 0.37)
        if c == ' ':
            d *= 1.25
        if c in '.,':
            d *= 2.6
        s += d
        tiempos.append(s)
    tiempos = [(ESCRIBE1 - ESCRIBE0) * x / s for x in tiempos]
    out = np.zeros(int((tiempos[-1] + 0.3) * SR))
    for i, t in enumerate(tiempos):
        dn = int(0.03 * SR)
        r = rng.standard_normal(dn)
        k = np.diff(np.concatenate([[0], r])) * np.exp(-np.arange(dn) / SR * 240)
        k = pasabajos(k, 3500 + 800 * (i % 3))
        mezclar(out, k, t + 0.02, 0.7 + 0.3 * rng.random())
    return out


def clic():
    out = np.zeros(int(0.1 * SR))
    for d, f, a in ((0, 2200, 1.0), (0.04, 1500, 0.6)):
        dn = int(0.012 * SR)
        tt = np.arange(dn) / SR
        mezclar(out, np.sin(2 * np.pi * f * tt) * np.exp(-tt * 450), d, a)
    return out


def pop():
    dn = int(0.3 * SR)
    tt = np.arange(dn) / SR
    f = 700 + 500 * np.minimum(1, tt / 0.12)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 26)
    s += 0.35 * np.sin(2 * np.pi * 1760 * tt) * np.exp(-tt * 14) * (tt > 0.05)
    return s


def aire():
    dn = int(0.9 * SR)
    tt = np.arange(dn) / SR
    s = pasabajos(rng.standard_normal(dn), 1800)
    return s * np.sin(np.pi * tt / tt[-1]) ** 2


def campana():
    out = np.zeros(int(0.9 * SR))
    for i, m in enumerate((77, 81, 84)):
        dn = int(0.7 * SR)
        tt = np.arange(dn) / SR
        mezclar(out, np.sin(2 * np.pi * hz(m) * tt) * np.exp(-tt * 6), i * 0.07, 1.0)
    return out


def anticipos(d):
    guardar(os.path.join(d, 'musica-anticipos.wav'), musica(**AN1), 0.8)
    guardar(os.path.join(d, 'musica-pedidos-anticipos.wav'), musica(**AN2), 0.8)
    guardar(os.path.join(d, 'tecleo-sin-filtro.wav'), tecleo(PROMPT_SIN_FILTRO, 0.0, 8.4), 0.35)
    guardar(os.path.join(d, 'tecleo-aplicaciones.wav'), tecleo(PROMPT_APLICACIONES, *PD_ESCRIBE), 0.35)


def error():
    """Golpe grave que cae: se borró la fila."""
    dn = int(1.1 * SR)
    tt = np.arange(dn) / SR
    f = 60 + 120 * np.exp(-tt * 9)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 4)
    return s + 0.25 * sierra_suave(98, tt, 6, 0.6) * np.exp(-tt * 6) + 0.25 * sierra_suave(104, tt, 6, 0.6) * np.exp(-tt * 6)


def presentacion(d):
    """Video "Todo empezó con una planilla" (79,5 s): melancólica y sin batería hasta que aparece datx (43,1 s); ahí arranca la música alegre, sin cortes."""
    giro, total, bloque = 43.1, 79.5, 8 * 60 / 118
    n = int(total * SR)
    m = np.zeros((n, 2))
    # Antes: solo colchón y arpegio en menor. Se recorta el comienzo para que un acorde (Do, que pide Fa) termine justo en el giro.
    sobra = 11 * bloque - giro
    orden = (2, 3, 1, 0)
    a = musica(DUR=60, INTRO_FIN=999, CIERRE=999, MELODIA=999, ORDEN=orden)[int(sobra * SR):int((sobra + giro + 0.3) * SR)] * 1.7
    # Bajo largo y suave, desde que empiezan a sumarse cosas a la planilla.
    for k in range(3, 11):
        tt = np.arange(int(bloque * SR)) / SR
        nota = np.sin(2 * np.pi * hz((41, 36, 38, 34)[orden[k % 4]] + 12) * tt) * np.minimum(1, tt / 0.4) * np.clip((bloque - tt) / 0.5, 0, 1)
        for c in (0, 1):
            mezclar(a[:, c], nota, k * bloque - sobra, 0.10)
    a[:int(1.5 * SR)] *= np.linspace(0, 1, int(1.5 * SR))[:, None]
    a[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))[:, None]
    m[:len(a)] += a
    # Después: la música de siempre, ya con batería desde el primer golpe (se saltea una vuelta de acordes, que trae el fundido de entrada).
    vuelta = 4 * bloque
    b = musica(DUR=total - giro + vuelta, INTRO_FIN=0, CIERRE=69.6 - giro + vuelta, MELODIA=51.3 - giro + vuelta)[int(vuelta * SR):]
    i = int(giro * SR)
    b = b[:n - i]
    m[i:i + len(b)] += b
    guardar(os.path.join(d, 'musica-presentacion.wav'), m, 0.8)
    guardar(os.path.join(d, 'error.wav'), error(), 0.7)
    guardar(os.path.join(d, 'tecleo-celda.wav'), tecleo('123456789', 0.0, 0.8), 0.3)


def aviso():
    """Pitido corto de sistema viejo: la opción no está disponible."""
    dn = int(0.28 * SR)
    tt = np.arange(dn) / SR
    return pasabajos(np.sign(np.sin(2 * np.pi * 620 * tt)), 2500) * env_adsr(dn, 0.003, 0.5, 0.8, 0.03)


CONTABILIDAD_PROMPT = ('Rearmá mi contabilidad en datx: un tablero con el estado de resultados por mes, en pesos y en dólares. '
                       'Al tocar un importe quiero ver el mayor y, desde ahí, el asiento.')


def contabilidad(d, total, giro, tablero, cierre):
    """Video del sistema contable: sin batería hasta el giro (tiempos de remotion/src/contabilidad/Video.tsx)."""
    guardar(os.path.join(d, 'musica-contabilidad.wav'), musica(DUR=total, INTRO_FIN=giro, CIERRE=cierre, MELODIA=tablero, ORDEN=(2, 3, 0, 1)), 0.8)
    guardar(os.path.join(d, 'tecleo-contabilidad.wav'), tecleo(CONTABILIDAD_PROMPT, 0.0, 9.6), 0.35)
    guardar(os.path.join(d, 'tecleo-codigos.wav'), tecleo('410101 410102 010426 300426', 0.0, 2.4), 0.3)
    guardar(os.path.join(d, 'aviso.wav'), aviso(), 0.25)


if __name__ == '__main__':
    d = sys.argv[1] if len(sys.argv) > 1 else '.'
    os.makedirs(d, exist_ok=True)
    if '--presentacion' in sys.argv:
        presentacion(d)
        sys.exit()
    if '--contabilidad' in sys.argv:
        contabilidad(d, 103.7, 29.2, 55.6, 97.2)
        sys.exit()
    if '--anticipos' in sys.argv:
        anticipos(d)
        sys.exit()
    guardar(os.path.join(d, 'musica.wav'), musica(), 0.8)
    guardar(os.path.join(d, 'tecleo.wav'), tecleo(), 0.35)
    guardar(os.path.join(d, 'clic.wav'), clic(), 0.5)
    guardar(os.path.join(d, 'pop.wav'), pop(), 0.4)
    guardar(os.path.join(d, 'aire.wav'), aire(), 0.3)
    guardar(os.path.join(d, 'campana.wav'), campana(), 0.35)
    # Segundo video: flujo de pedidos entre ventas y depósito (tiempos de pedidos/tiempo.ts)
    guardar(os.path.join(d, 'musica-pedidos.wav'), musica(DUR=PD_DUR, INTRO_FIN=PD_INTRO_FIN, CIERRE=PD_CIERRE, MELODIA=PD_MELODIA), 0.8)
    guardar(os.path.join(d, 'tecleo-pedidos.wav'), tecleo(PD_PROMPT, *PD_ESCRIBE), 0.35)
    guardar(os.path.join(d, 'tecleo-corto.wav'), tecleo('abcdefghijklmnopq', 0.0, 1.3), 0.3)
    anticipos(d)
    presentacion(d)
    contabilidad(d, 103.7, 29.2, 55.6, 97.2)
