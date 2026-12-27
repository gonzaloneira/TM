"""Tabla de pedidos en SQLite (un archivo, sin instalar nada)."""
import json
import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path

DATOS = Path(os.getenv("PEDIDOS_DATOS", Path(__file__).parent / "datos"))
AUDIOS = DATOS / "audios"


@contextmanager
def conexion():
    con = sqlite3.connect(DATOS / "pedidos.db", timeout=15)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys = ON")
    try:
        with con:
            yield con
    finally:
        con.close()


def iniciar():
    AUDIOS.mkdir(parents=True, exist_ok=True)
    with conexion() as con:
        con.executescript("""
        CREATE TABLE IF NOT EXISTS pedidos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            recibido TEXT NOT NULL,
            cliente TEXT NOT NULL,
            mensaje TEXT,            -- texto original o transcripción
            audio TEXT,              -- nombre del archivo, si vino por audio
            estado TEXT NOT NULL,    -- en_cola, procesando, pendiente, confirmado, descartado, error
            entrega TEXT,
            observaciones TEXT NOT NULL DEFAULT '',
            avisos TEXT NOT NULL DEFAULT '[]',
            error TEXT,
            seg_audio REAL,
            seg_texto REAL
        );
        CREATE TABLE IF NOT EXISTS items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
            texto TEXT NOT NULL,
            codigo TEXT,
            cantidad REAL,
            unidad TEXT,
            nota TEXT NOT NULL DEFAULT '',
            avisos TEXT NOT NULL DEFAULT '[]'
        );
        -- Si el servidor se reinició a mitad de un pedido, se vuelve a procesar.
        UPDATE pedidos SET estado = 'en_cola' WHERE estado = 'procesando';
        """)


def guardar_items(con, pedido_id, items):
    con.execute("DELETE FROM items WHERE pedido_id = ?", (pedido_id,))
    con.executemany(
        "INSERT INTO items (pedido_id, texto, codigo, cantidad, unidad, nota, avisos) VALUES (?,?,?,?,?,?,?)",
        [(pedido_id, i["texto"], i["codigo"], i["cantidad"], i["unidad"], i["nota"],
          json.dumps(i.get("avisos", []), ensure_ascii=False)) for i in items])


def listar(limite=100):
    with conexion() as con:
        pedidos = [dict(p) for p in con.execute("SELECT * FROM pedidos ORDER BY id DESC LIMIT ?", (limite,))]
        for p in pedidos:
            p["avisos"] = json.loads(p["avisos"])
            p["audio"] = bool(p["audio"])
            p["items"] = [{**dict(i), "avisos": json.loads(i["avisos"])} for i in
                          con.execute("SELECT * FROM items WHERE pedido_id = ? ORDER BY id", (p["id"],))]
    return pedidos
