# Pedidos de carne: prototipo

Recibe un texto o una nota de voz, lo interpreta con **Gemma 4 E4B** en tu propio servidor y arma un pedido que una persona revisa y confirma. No usa servicios pagos ni manda datos afuera. Todavía no está conectado a WhatsApp.

El catálogo y los ejemplos son inventados.

## Instalación

Hace falta Python 3.10 o posterior y, como referencia, unos 16 GB de RAM libres. No hace falta placa de video.

1. Instalar la última versión de [Ollama](https://ollama.com/download) y descargar el modelo (entre 7 y 10 GB):

   ```
   ollama pull gemma4:e4b
   ```

2. En esta carpeta, preparar Python.

   Windows (PowerShell):

   ```
   python -m venv .venv
   .venv\Scripts\python -m pip install -r requirements.txt
   ```

   Linux:

   ```
   python3 -m venv .venv
   .venv/bin/python -m pip install -r requirements.txt
   ```

3. Medir a Gemma con los ejemplos. Muestra aciertos y segundos por mensaje:

   ```
   .venv\Scripts\python evaluar.py
   ```

4. Arrancar la web y abrir http://127.0.0.1:8000 (en Linux, `.venv/bin/python`):

   ```
   .venv\Scripts\python -m uvicorn app:app --port 8000
   ```

### Usarlo desde el celular

Agregar `--host 0.0.0.0` al comando anterior, abrir el puerto 8000 en el firewall solo para la red interna y entrar a `http://IP-DEL-SERVIDOR:8000`.

**La web no tiene usuarios ni contraseña.** Cualquiera que llegue a esa dirección ve y modifica los pedidos. No publicarla en internet así.

## Adaptarlo

- **Productos:** editar `catalogo.json` (código, nombre, otros nombres y unidades de venta) y reiniciar.
- **Mensajes propios:** copiar `pruebas/ejemplos.json` como `pruebas/privado.json`, cargar casos reales y correr `evaluar.py pruebas/privado.json`. Las fechas se calculan como si hoy fuera lunes 4/1/2027.
- **Variables opcionales:** `GEMMA_MODELO`, `OLLAMA_URL`, `GEMMA_ESPERA` (segundos) y `PEDIDOS_DATOS` (carpeta de datos).

Los pedidos y audios se guardan en `datos/`. Git ignora esa carpeta y `pruebas/privado*`: **el repositorio es público, no subir datos de clientes**.

## Cómo funciona

1. El mensaje entra en una cola y se procesa de a uno.
2. Si es audio, se convierte a WAV y Gemma lo transcribe (máximo 5 minutos).
3. Gemma devuelve productos, cantidades, unidades y entrega en un formato fijo.
4. `reglas.py` compara eso con el mensaje y el catálogo, y avisa si hay una cantidad que no aparece, un producto omitido o desconocido, o una unidad que no corresponde.
5. El pedido queda pendiente hasta que alguien lo confirma.

Si Gemma transcribe mal un audio, las reglas comparan contra la transcripción equivocada y no lo detectan. Por eso todo pedido por audio lleva un aviso para escucharlo antes de confirmar.

## Primera medición

Con Gemma 4 E4B real, Ollama 0.40.26, 4 núcleos Xeon de 2,1 GHz, 15 GB de RAM y sin placa de video:

- **Texto:** 12 de 12 ejemplos inventados, 14 s promedio y 28,5 s máximo.
- **Audio:** 0 de 3 pedidos correctos con una voz sintética robótica, unos 50 s cada uno. En uno cambió "dos cajas" por "5" sin que las reglas lo notaran. Esa voz no representa a una persona: falta medir con notas de voz reales antes de decidir si Gemma alcanza para audio o conviene sumar Whisper.

## Pruebas del código

```
python -m pip install pytest
python -m pytest
```

Usan un Ollama simulado: comprueban la aplicación, no la precisión de Gemma.
