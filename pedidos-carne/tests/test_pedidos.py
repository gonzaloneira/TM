import io
import math
import struct
import sys
import threading
import time
import wave
from datetime import date
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path[:0] = [str(Path(__file__).parents[1]), str(Path(__file__).parent)]
import app as aplicacion
import base
import gemma
import ollama_falso
import reglas

LUNES = date(2027, 1, 4)


@pytest.mark.parametrize("texto,esperado", [
    ("para el jueves", "2027-01-07"), ("mañana", "2027-01-05"), ("pasado mañana", "2027-01-06"),
    ("mañana a la mañana", "2027-01-05"), ("viernes a la mañana", "2027-01-08"), ("hoy", "2027-01-04"),
    ("el 15/1", "2027-01-15"), ("2/1", "2028-01-02"), ("20 de enero", "2027-01-20"),
    ("a la mañana", None), ("31/2", None), ("cuando puedas", None), (None, None),
])
def test_fechas(texto, esperado):
    fecha, _ = reglas.resolver_fecha(texto, LUNES)
    assert (fecha.isoformat() if fecha else None) == esperado


def test_mismo_dia_de_semana_avisa():
    fecha, aviso = reglas.resolver_fecha("el lunes", LUNES)
    assert fecha == date(2027, 1, 11) and aviso


def test_productos_largos_no_se_confunden_con_cortos():
    assert reglas.productos_mencionados("tapa de asado") == ["TAS"]
    assert reglas.productos_mencionados("bola de lomo") == ["BOL"]
    assert set(reglas.productos_mencionados("tapa de asado y asado")) == {"TAS", "ASA"}
    assert reglas.productos_mencionados("3 medias reses") == ["MED"]
    assert reglas.productos_mencionados("colitas de cuadril") == ["COL"]


def test_numeros():
    assert 35 in reglas.numeros_en("treinta y cinco kg")
    assert 2.5 in reglas.numeros_en("2,5 kg")
    assert {1.5, 1500} <= reglas.numeros_en("1.500 kg")
    assert 24 in reglas.numeros_en("dos docenas")
    assert 20 in reglas.numeros_en("paleta 20kg")


def verificar(mensaje, *items, **extra):
    datos = {"es_pedido": True, "items": list(items), "entrega_texto": None, "observaciones": ""} | extra
    return reglas.verificar(mensaje, datos, LUNES)


def test_detecta_cantidad_inventada_y_producto_omitido():
    r = verificar("20 kg de vacío y 5 kg de lomo", ollama_falso.item("vacío", "VAC", 200, "kg"))
    assert "cantidad" in r["items"][0]["avisos"][0]
    assert any("Lomo" in a for a in r["avisos"])


def test_el_catalogo_gana_si_gemma_equivoca_el_codigo():
    r = verificar("5 kg de tapa de asado", ollama_falso.item("tapa de asado", "ASA", 5, "kg"))
    assert r["items"][0]["codigo"] == "TAS" and r["items"][0]["avisos"]


def test_pedido_correcto_no_genera_avisos():
    r = verificar("20 kg de vacío", ollama_falso.item("vacío", "VAC", 20, "kg"))
    assert r["avisos"] == [] and r["items"][0]["avisos"] == []


@pytest.fixture
def cliente(tmp_path, monkeypatch):
    servidor = ollama_falso.crear()
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    ollama_falso.Manejador.recibido.clear()
    monkeypatch.setattr(gemma, "URL", f"http://127.0.0.1:{servidor.server_port}")
    monkeypatch.setattr(base, "DATOS", tmp_path)
    monkeypatch.setattr(base, "AUDIOS", tmp_path / "audios")
    with TestClient(aplicacion.app) as c:
        yield c
    servidor.shutdown()


def esperar(cliente, pid):
    for _ in range(200):
        p = next(p for p in cliente.get("/api/pedidos").json() if p["id"] == pid)
        if p["estado"] not in ("en_cola", "procesando"):
            return p
        time.sleep(0.05)
    raise AssertionError("no terminó de procesarse")


def tono():
    b = io.BytesIO()
    with wave.open(b, "wb") as w:
        w.setparams((1, 2, 8000, 0, "NONE", ""))
        w.writeframes(b"".join(struct.pack("<h", int(8000 * math.sin(i / 5))) for i in range(8000)))
    return b.getvalue()


def test_texto_hasta_confirmar(cliente):
    pid = cliente.post("/api/pedidos", data={"cliente": "Prueba", "texto": "20 kg de vacío y 2 cajas de asado para el jueves"}).json()["id"]
    p = esperar(cliente, pid)
    assert p["estado"] == "pendiente" and p["entrega"] and not p["avisos"]
    cuerpo = {"entrega": p["entrega"], "items": [{"codigo": "VAC", "cantidad": 25, "unidad": "kg"}]}
    assert cliente.post(f"/api/pedidos/{pid}/confirmar", json=cuerpo).status_code == 200
    p = esperar(cliente, pid)
    assert p["estado"] == "confirmado" and [i["cantidad"] for i in p["items"]] == [25]
    assert cliente.post(f"/api/pedidos/{pid}/confirmar", json=cuerpo).status_code == 409


def test_audio_se_convierte_a_wav_y_se_interpreta(cliente):
    pid = cliente.post("/api/pedidos", files={"audio": ("nota.wav", tono())}).json()["id"]
    p = esperar(cliente, pid)
    assert p["estado"] == "pendiente" and p["mensaje"] == ollama_falso.TRANSCRIPCION
    assert len(p["avisos"]) == 1 and "escuchalo" in p["avisos"][0]
    assert not any(i["avisos"] for i in p["items"])
    ruta, cuerpo = ollama_falso.Manejador.recibido[0]
    assert ruta == "/v1/audio/transcriptions" and b"RIFF" in cuerpo and b"gemma4:e4b" in cuerpo
    assert cliente.get(f"/api/pedidos/{pid}/audio").status_code == 200


def test_audio_invalido_y_reintento(cliente):
    pid = cliente.post("/api/pedidos", files={"audio": ("nota.ogg", b"esto no es audio")}).json()["id"]
    p = esperar(cliente, pid)
    assert p["estado"] == "error" and "audio" in p["error"]
    assert cliente.post(f"/api/pedidos/{pid}/reintentar").status_code == 200


def test_respuesta_ilegible_queda_en_error(cliente):
    pid = cliente.post("/api/pedidos", data={"texto": "ROMPER"}).json()["id"]
    assert esperar(cliente, pid)["estado"] == "error"


@pytest.mark.parametrize("item", [
    {"codigo": "", "cantidad": 1, "unidad": "kg"}, {"codigo": "VAC", "cantidad": 0, "unidad": "kg"},
    {"codigo": "VAC", "cantidad": None, "unidad": "kg"}, {"codigo": "MED", "cantidad": 1, "unidad": "kg"},
])
def test_no_confirma_incompletos(cliente, item):
    pid = cliente.post("/api/pedidos", data={"texto": "15 kg matanbre y chorizos mañana"}).json()["id"]
    assert esperar(cliente, pid)["items"][1]["avisos"]
    assert cliente.post(f"/api/pedidos/{pid}/confirmar", json={"items": [item]}).status_code in (400, 422)


def test_entradas_invalidas(cliente):
    assert cliente.post("/api/pedidos", data={"texto": "  "}).status_code == 400
    assert cliente.post("/api/pedidos", files={"audio": ("x.exe", b"x")}).status_code == 400
