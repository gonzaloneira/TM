# Video: datx, de un prompt a un bloque

> Canal de YouTube de datx: youtube.com/@datx-ok. En descripciones y mensajes va siempre el link del canal, no el de cada video. Los links van cortos, sin https://: youtube.com/@datx-ok y datx.com.ar.
>
> Fichas de YouTube (título, descripción, etiquetas) y miniaturas de los cuatro videos: `youtube/`. Las miniaturas salen de las composiciones `Miniatura`, `MiniaturaTablero`, `MiniaturaPedidos` y `MiniaturaContabilidad` (`npx remotion still … --scale=1.5`).

Video de 49 s (1920×1080, 30 fps) hecho con [Remotion](https://www.remotion.dev).

- `datx-de-prompt-a-bloque.mp4`: el video final, con audio normalizado para YouTube.
- `remotion/`: el proyecto (React). Las escenas están en `remotion/src/escenas/` y la línea de tiempo en `remotion/src/tiempo.ts`.
- `audio.py`: genera la música y los efectos (todo sintetizado, sin derechos de terceros) en `remotion/public/audio/`.

## Cómo volver a generarlo

```bash
cd remotion && npm install
```

```bash
npm run audio
```

```bash
npm run render
```

Para ver y ajustar el video en vivo: `npm run studio`.
Si Remotion no puede descargar su navegador, indicá uno ya instalado con la variable `REMOTION_CHROME`.

Remotion tiene licencia gratuita para personas y empresas de hasta 3 empleados; las empresas más grandes necesitan una licencia de empresa.

## Video 2: pedidos entre ventas y depósito

`datx-pedidos-deposito.mp4` (43 s): se pide el flujo a la IA, ventas carga un pedido desde el celular y depósito lo arma y lo despacha en la compu, con el estado a la vista de los dos. Está en la composición `PedidosDeposito` del mismo proyecto (`remotion/src/pedidos/`). Las personas, los clientes y los pedidos son de ejemplo.

```bash
cd remotion && npm run audio && npm run render-pedidos
```

## Video de presentación: "Todo empezó con una planilla"

`datx-presentacion.mp4` (~80 s): qué es datx, en una sola toma sin cortes. Está en la composición `PresentacionDatx` (`remotion/src/presentacion/Video.tsx`: los tiempos están en `T` y los textos en `FRASES`); el libreto, en `presentacion/LIBRETO.md`. Los datos son de ejemplo.

```bash
cd remotion && python3 ../audio.py public/audio --presentacion && npm run render-presentacion
```

## Versiones con pantallas de anticipo

Los mismos dos videos, pero antes de cada momento clave aparece una pantalla con letra grande (4 s) que anticipa la escena siguiente. No están los pasos de la IA procesando: después del pedido se ve la pantalla de bloques de datx, el aviso de subida y el bloque nuevo que aparece en su carpeta. Entre tramos no hay fundido cruzado: cada uno se funde al fondo y entra el siguiente.

- `datx-de-prompt-a-bloque-anticipos.mp4` (composición `DatxAnticipos`, ~57 s): el pedido ya no menciona el filtro; el bloque se abre y se usa (filtro y detalle) sin pantallas en el medio.
- `datx-pedidos-deposito-anticipos.mp4` (composición `PedidosAnticipos`, ~95 s): frases genéricas sobre cómo trabajan los bloques juntos.

En los dos, cuando el bloque ya está en datx y antes de empezar a usarlo, aparece una pantalla de "¡Listo!" ("Ya podés usar tu tablero" / "Ya podés usar tu aplicación").

El orden de los tramos y los textos de cada pantalla están en `remotion/src/anticipos/Videos.tsx`; la duración de las pantallas, en `DUR_ANTICIPO` de `remotion/src/anticipos/Linea.tsx`.

```bash
cd remotion && python3 ../audio.py public/audio --anticipos && npm run render-anticipos && npm run render-pedidos-anticipos
```

## Video: del sistema contable viejo a datx

`datx-sistema-contable.mp4` (~104 s): un sistema contable rústico (mayores y asientos llenos de códigos), el pedido a la IA y el tablero "Estado de Resultados" de datx en uso: meses, pesos/dólares, mayor con filtros y asiento. Está en la composición `Contabilidad` (`remotion/src/contabilidad/`). El tablero es el real: `contabilidad/capturar.js` lo abre con datos de una empresa ficticia (Distribuidora Demo), hace cada clic y guarda las imágenes y las coordenadas que usa el video. El sistema viejo es inventado y muestra los mismos asientos.

```bash
cd remotion && python3 ../audio.py public/audio --contabilidad && npm run render-contabilidad
```

Solo si cambia el tablero, antes hay que volver a capturarlo:

```bash
node contabilidad/capturar.js
```
