"""Genera la pista de audio del video: música original + efectos sincronizados.

Uso: python3 audio.py eventos.json musica.wav efectos.wav
Todo se sintetiza aquí (sin muestras externas), así que no hay derechos de terceros.
"""
import json
import sys
import wave

import numpy as np

SR = 44100
rng = np.random.default_rng(7)


def guardar(nombre, x):
    x = np.clip(x, -1, 1)
    est = (x * 32767).astype(np.int16)
    if est.ndim == 1:
        est = np.stack([est, est], axis=1)
    with wave.open(nombre, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(est.tobytes())


def suavizar(x, n):
    """Pasa bajos simple (media móvil)."""
    k = np.ones(n) / n
    return np.convolve(x, k, mode='same')


def nota(f, dur, amp=1.0, ataque=0.01, caida=None, armonicos=(1, .35, .12), detune=0.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for i, a in enumerate(armonicos):
        s += a * np.sin(2 * np.pi * f * (i + 1) * t)
        if detune:
            s += a * np.sin(2 * np.pi * f * (i + 1) * (1 + detune) * t)
    env = np.minimum(1, t / ataque)
    if caida:
        env *= np.exp(-t / caida)
    rel = int(min(0.08, dur / 3) * SR)
    env[-rel:] *= np.linspace(1, 0, rel)
    return amp * s * env


def mezclar(dst, src, t0, gan=1.0):
    i = int(t0 * SR)
    if i >= len(dst):
        return
    j = min(len(dst), i + len(src))
    dst[i:j] += gan * src[: j - i]


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def musica(dur):
    out = np.zeros(int(dur * SR))
    bpm = 96
    beat = 60 / bpm
    compas = 4 * beat
    # Progresión: Cmaj9 – Am9 – Fmaj9 – G6/9 (2 compases cada uno)
    acordes = [
        (36, [60, 64, 67, 71, 74]),
        (33, [57, 60, 64, 67, 71]),
        (29, [57, 60, 64, 65, 69]),
        (31, [59, 62, 64, 67, 69]),
    ]
    t = 0.0
    k = 0
    while t < dur:
        raiz, notas = acordes[k % 4]
        largo = 2 * compas
        # colchón
        for m in notas:
            mezclar(out, nota(hz(m), largo + .4, .045, ataque=.9, armonicos=(1, .25, .06), detune=.0035), t)
        # bajo
        for b in range(2):
            mezclar(out, nota(hz(raiz + 12), compas, .11, ataque=.02, caida=1.2, armonicos=(1, .2)), t + b * compas)
        # arpegio (corcheas) desde que aparece el chat
        if t >= 4.0:
            patron = [0, 2, 1, 3, 4, 3, 1, 2]
            for i in range(16):
                m = notas[patron[i % 8]] + 12
                mezclar(out, nota(hz(m), .5, .05, ataque=.004, caida=.18, armonicos=(1, .5, .2, .08)), t + i * beat / 2)
        t += largo
        k += 1

    # percusión suave entre el chat y el cierre
    n_beats = int(dur / beat) + 1
    bombo_t = np.arange(int(.25 * SR)) / SR
    bombo = np.sin(2 * np.pi * (48 + 90 * np.exp(-bombo_t * 28)) * bombo_t) * np.exp(-bombo_t * 14)
    ruido = rng.standard_normal(int(.05 * SR))
    hat = np.diff(np.concatenate([[0], ruido])) * np.exp(-np.arange(len(ruido)) / SR * 90)
    for i in range(n_beats):
        tb = i * beat
        if 4.4 <= tb < 40.8:
            if i % 2 == 0:
                mezclar(out, bombo, tb, .22)
            mezclar(out, hat, tb + beat / 2, .035)

    # entrada y salida
    tt = np.arange(len(out)) / SR
    env = np.minimum(1, tt / 2.5) * np.clip((dur - tt) / 3.0, 0, 1)
    out *= env
    return out / (np.max(np.abs(out)) + 1e-9) * .8


def efectos(ev, dur):
    out = np.zeros(int(dur * SR))
    # tecleo: chasquido corto filtrado, con variación
    for i, t in enumerate(ev['teclas']):
        n = int(.025 * SR)
        r = rng.standard_normal(n)
        s = np.diff(np.concatenate([[0], r])) * np.exp(-np.arange(n) / SR * 260)
        s = suavizar(s, 3 + (i % 3))
        mezclar(out, s, t - .01, .10 + .04 * rng.random())
    # clics de mouse: dos ticks
    for t in ev['clics']:
        for d, f, a in ((0, 2400, .35), (.045, 1700, .22)):
            n = int(.012 * SR)
            tt = np.arange(n) / SR
            s = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 500)
            mezclar(out, s, t + d, a)
    # confirmaciones (✓) y la tarjeta nueva: "pop" ascendente
    for t in ev['pops']:
        n = int(.14 * SR)
        tt = np.arange(n) / SR
        f = 660 + 500 * (tt / tt[-1])
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30)
        mezclar(out, s, t, .22)
        mezclar(out, nota(1320, .25, .06, ataque=.003, caida=.08), t + .05)
    # transiciones: barrido de aire
    for t in ev['transiciones']:
        n = int(.9 * SR)
        tt = np.arange(n) / SR
        s = suavizar(rng.standard_normal(n), 40) * 2.2
        env = np.sin(np.pi * tt / tt[-1]) ** 2
        mezclar(out, s * env, t - .35, .18)
    # cambio de datos: campanita
    for t in ev['cambio']:
        for i, m in enumerate((76, 79, 84)):
            mezclar(out, nota(hz(m), .6, .08, ataque=.003, caida=.25), t + i * .07)
    return out


if __name__ == '__main__':
    ev = json.load(open(sys.argv[1]))
    dur = ev['DUR']
    guardar(sys.argv[2], musica(dur))
    guardar(sys.argv[3], efectos(ev, dur) * .9)
