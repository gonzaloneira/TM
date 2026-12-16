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
