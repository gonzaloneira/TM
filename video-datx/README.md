# Video: datx, de un prompt a un bloque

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

## Versiones con pantallas de anticipo

Los mismos dos videos, pero antes de cada acción aparece una pantalla con letra grande que cuenta lo que va a mostrar la escena siguiente ("Pedíselo a tu IA con tus palabras", "La IA arma tu bloque y te lo sube a datx", …). No están los pasos de la IA procesando: después del pedido se ve la pantalla de bloques de datx, el aviso de subida y el bloque nuevo que aparece en su carpeta.

- `datx-de-prompt-a-bloque-anticipos.mp4` (composición `DatxAnticipos`, ~50 s)
- `datx-pedidos-deposito-anticipos.mp4` (composición `PedidosAnticipos`, ~82 s)

El orden de los tramos y los textos de cada pantalla están en `remotion/src/anticipos/Videos.tsx`.

```bash
cd remotion && python3 ../audio.py public/audio --anticipos && npm run render-anticipos && npm run render-pedidos-anticipos
```
