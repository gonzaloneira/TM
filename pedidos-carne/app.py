"""Prototipo: recibe un texto o audio, lo interpreta con Gemma y arma una tabla de pedidos."""
import json
import logging
import threading
import time
import uuid
from contextlib import asynccontextmanager
from datetime import date, datetime
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

import base
import gemma
import reglas

MAX_AUDIO = 20 * 1024 * 1024
TIPOS_AUDIO = {".ogg": "audio/ogg", ".opus": "audio/ogg", ".mp3": "audio/mpeg", ".m4a": "audio/mp4",
               ".aac": "audio/aac", ".wav": "audio/wav", ".webm": "audio/webm"}
log = logging.getLogger("pedidos")
hay_trabajo = threading.Event()
terminar = threading.Event()


def procesar(pedido):
    mensaje, seg_audio = pedido["mensaje"], pedido["seg_audio"]
    if not mensaje:
        inicio = time.monotonic()
        mensaje = gemma.transcribir(base.AUDIOS / pedido["audio"])
        seg_audio = time.monotonic() - inicio
        # Se guarda ya: si falla el paso siguiente, no hay que transcribir de nuevo.
        with base.conexion() as con:
            con.execute("UPDATE pedidos SET mensaje=?, seg_audio=? WHERE id=?", (mensaje, seg_audio, pedido["id"]))
    inicio = time.monotonic()
    respuesta = gemma.interpretar(mensaje)
    seg_texto = time.monotonic() - inicio
    # "Mañana" se calcula desde el día en que llegó el mensaje.
    r = reglas.verificar(mensaje, respuesta, datetime.fromisoformat(pedido["recibido"]).date())
    if pedido["audio"]:
        # Las reglas comparan contra la transcripción: si Gemma oyó "5" en vez de "2", no lo detectan.
        r["avisos"].insert(0, "Pedido por audio: escuchalo y controlá las cantidades antes de confirmar.")
    with base.conexion() as con:
        base.guardar_items(con, pedido["id"], r["items"])
        con.execute("UPDATE pedidos SET estado='pendiente', entrega=?, observaciones=?, avisos=?, seg_texto=? WHERE id=?",
                    (r["entrega"], r["observaciones"], json.dumps(r["avisos"], ensure_ascii=False), seg_texto, pedido["id"]))


def trabajador():
    """Procesa de a un pedido: sin placa, hacerlo en paralelo sería más lento."""
    while not terminar.is_set():
        hay_trabajo.clear()
        with base.conexion() as con:
            p = con.execute("SELECT * FROM pedidos WHERE estado='en_cola' ORDER BY id LIMIT 1").fetchone()
            if p:
                con.execute("UPDATE pedidos SET estado='procesando', error=NULL WHERE id=?", (p["id"],))
        if not p:
            hay_trabajo.wait(5)
            continue
        try:
            procesar(p)
        except Exception as e:
            log.exception("Falló el pedido %s", p["id"])
            detalle = str(e) if isinstance(e, gemma.ErrorGemma) else "Error interno. Ver el registro del servidor."
            with base.conexion() as con:
                con.execute("UPDATE pedidos SET estado='error', error=? WHERE id=?", (detalle, p["id"]))


@asynccontextmanager
async def ciclo(_):
    base.iniciar()
    terminar.clear()
    threading.Thread(target=trabajador, daemon=True).start()
    yield
    terminar.set()
    hay_trabajo.set()


app = FastAPI(title="Pedidos de carne", lifespan=ciclo)


@app.get("/")
def inicio():
    return FileResponse(Path(__file__).parent / "static" / "index.html")


@app.get("/api/estado")
def estado():
    return gemma.estado()


@app.get("/api/catalogo")
def catalogo():
    return reglas.CATALOGO


@app.get("/api/pedidos")
def pedidos():
    return base.listar()


@app.post("/api/pedidos", status_code=201)
def crear(cliente: str = Form("", max_length=100), texto: str = Form("", max_length=3000),
          audio: UploadFile | None = File(None)):
    texto, nombre = texto.strip(), None
    tiene_audio = audio is not None and bool(audio.filename)
    if bool(texto) == tiene_audio:
        raise HTTPException(400, "Mandá un texto o un audio, uno de los dos.")
    if tiene_audio:
        ext = Path(audio.filename).suffix.lower()
        if ext not in TIPOS_AUDIO:
            raise HTTPException(400, "Formato no admitido. Usá " + ", ".join(e[1:] for e in TIPOS_AUDIO) + ".")
        contenido = audio.file.read(MAX_AUDIO + 1)
        if len(contenido) > MAX_AUDIO:
            raise HTTPException(413, "El audio supera los 20 MB.")
        nombre = uuid.uuid4().hex + ext
        (base.AUDIOS / nombre).write_bytes(contenido)
    with base.conexion() as con:
        pid = con.execute("INSERT INTO pedidos (recibido, cliente, mensaje, audio, estado) VALUES (?,?,?,?,'en_cola')",
                          (datetime.now().isoformat(timespec="seconds"), cliente.strip() or "Sin nombre",
                           texto or None, nombre)).lastrowid
    hay_trabajo.set()
    return {"id": pid}


@app.get("/api/pedidos/{pid}/audio")
def escuchar(pid: int):
    with base.conexion() as con:
        p = con.execute("SELECT audio FROM pedidos WHERE id=?", (pid,)).fetchone()
    if not p or not p["audio"]:
        raise HTTPException(404, "Ese pedido no tiene audio.")
    ruta = base.AUDIOS / p["audio"]
    return FileResponse(ruta, media_type=TIPOS_AUDIO[ruta.suffix])


class Item(BaseModel):
    texto: str = Field("", max_length=300)
    codigo: str
    cantidad: float = Field(gt=0, le=100000, allow_inf_nan=False)
    unidad: Literal["kg", "caja", "unidad"]
    nota: str = Field("", max_length=300)


class Confirmacion(BaseModel):
    items: list[Item] = Field(min_length=1, max_length=100)
    entrega: date | None = None


def cambiar(con, pid, desde, sql, valores=()):
    """Cambia el estado solo si el pedido sigue en el estado esperado."""
    marcas = ",".join("?" * len(desde))
    if not con.execute(f"UPDATE pedidos SET {sql} WHERE id=? AND estado IN ({marcas})",
                       (*valores, pid, *desde)).rowcount:
        raise HTTPException(409, "El pedido no existe o ya cambió de estado.")


@app.post("/api/pedidos/{pid}/confirmar")
def confirmar(pid: int, datos: Confirmacion):
    for i in datos.items:
        p = reglas.POR_CODIGO.get(i.codigo)
        if not p:
            raise HTTPException(400, "Hay un producto que no está en el catálogo.")
        if i.unidad not in p["unidades"]:
            raise HTTPException(400, f"{p['nombre']} no se vende por {i.unidad}.")
    with base.conexion() as con:
        cambiar(con, pid, ["pendiente"], "estado='confirmado', entrega=?, avisos='[]'",
                (datos.entrega.isoformat() if datos.entrega else None,))
        base.guardar_items(con, pid, [i.model_dump() for i in datos.items])
    return {"ok": True}


@app.post("/api/pedidos/{pid}/descartar")
def descartar(pid: int):
    with base.conexion() as con:
        cambiar(con, pid, ["pendiente", "error"], "estado='descartado'")
    return {"ok": True}


@app.post("/api/pedidos/{pid}/reintentar")
def reintentar(pid: int):
    with base.conexion() as con:
        cambiar(con, pid, ["error"], "estado='en_cola', error=NULL")
    hay_trabajo.set()
    return {"ok": True}
