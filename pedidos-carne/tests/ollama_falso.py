"""Imita las respuestas de Ollama para probar la aplicación sin el modelo. NO interpreta nada."""
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

TRANSCRIPCION = "Hola, mandame veinte kilos de vacío y dos cajas de asado para el jueves"


def item(texto, codigo, cantidad, unidad, nota=""):
    return {"texto": texto, "codigo": codigo, "cantidad": cantidad, "unidad": unidad, "nota": nota}


def respuesta(mensaje):
    if "ROMPER" in mensaje:
        return "{no es json"
    base = {"es_pedido": True, "items": [], "entrega_texto": None, "observaciones": ""}
    if "vacío" in mensaje:
        base |= {"items": [item("vacío", "VAC", 20, "kg"), item("asado", "ASA", 2, "caja")], "entrega_texto": "para el jueves"}
    elif "matanbre" in mensaje:
        base |= {"items": [item("matanbre", "MAT", 15, "kg"), item("chorizos", "OTRO", None, None)], "entrega_texto": "mañana"}
    else:
        base["es_pedido"] = False
    return json.dumps(base)


class Manejador(BaseHTTPRequestHandler):
    recibido = []

    def _json(self, datos):
        cuerpo = json.dumps(datos).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def do_GET(self):
        self._json({"models": [{"name": "gemma4:e4b"}]})

    def do_POST(self):
        cuerpo = self.rfile.read(int(self.headers["Content-Length"]))
        self.recibido.append((self.path, cuerpo))
        if self.path == "/v1/audio/transcriptions":
            return self._json({"text": TRANSCRIPCION})
        mensaje = json.loads(cuerpo)["messages"][-1]["content"]
        self._json({"message": {"content": respuesta(mensaje)}, "done_reason": "stop"})

    def log_message(self, *_):
        pass


def crear(puerto=0):
    return ThreadingHTTPServer(("127.0.0.1", puerto), Manejador)


if __name__ == "__main__":
    crear(11434).serve_forever()
