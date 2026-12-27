"""Controles que no dependen del modelo: catálogo, cantidades y fechas.

Gemma propone; estas reglas verifican y dejan avisos para quien confirma.
"""
import difflib
import json
import re
import unicodedata
from datetime import date, timedelta
from pathlib import Path

CATALOGO = json.loads((Path(__file__).parent / "catalogo.json").read_text(encoding="utf-8"))
POR_CODIGO = {p["codigo"]: p for p in CATALOGO}
UNIDADES = ["kg", "caja", "unidad"]

NUMEROS = {
    "un": 1, "una": 1, "uno": 1, "dos": 2, "tres": 3, "cuatro": 4, "cinco": 5, "seis": 6,
    "siete": 7, "ocho": 8, "nueve": 9, "diez": 10, "once": 11, "doce": 12, "trece": 13,
    "catorce": 14, "quince": 15, "dieciseis": 16, "diecisiete": 17, "dieciocho": 18,
    "diecinueve": 19, "veinte": 20, "veinticinco": 25, "treinta": 30, "cuarenta": 40,
    "cincuenta": 50, "sesenta": 60, "setenta": 70, "ochenta": 80, "noventa": 90,
    "cien": 100, "ciento": 100, "doscientos": 200, "trescientos": 300, "quinientos": 500,
    "mil": 1000, "docena": 12, "medio": 0.5, "media": 0.5,
}
DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"]
MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
         "septiembre", "octubre", "noviembre", "diciembre"]


def normalizar(texto):
    sin_tildes = unicodedata.normalize("NFD", texto.lower())
    return "".join(c for c in sin_tildes if not unicodedata.combining(c))


def _clave(texto):
    """Palabras sin tildes ni 's' final, para que singular y plural coincidan."""
    palabras = re.findall(r"[a-z0-9]+", normalizar(texto))
    return " ".join(p[:-1] if p.endswith("s") and len(p) > 3 else p for p in palabras)


# Los nombres largos van primero: "tapa de asado" no debe contarse como "asado".
_ALIAS = sorted(
    ((_clave(a), p["codigo"]) for p in CATALOGO for a in [p["nombre"], *p["alias"]]),
    key=lambda x: -len(x[0]),
)


def productos_mencionados(texto):
    resto, codigos = f" {_clave(texto)} ", []
    for alias, codigo in _ALIAS:
        if f" {alias} " in resto:
            resto = resto.replace(f" {alias} ", " | ")
            if codigo not in codigos:
                codigos.append(codigo)
    return codigos


def _parecido(texto):
    """Producto con nombre similar, para errores de tipeo como 'matanbre'."""
    cerca = difflib.get_close_matches(_clave(texto), [a for a, _ in _ALIAS], n=1, cutoff=0.8)
    return next((c for a, c in _ALIAS if cerca and a == cerca[0]), None)


def numeros_en(texto):
    norm, encontrados = normalizar(texto), set()
    for n in re.findall(r"\d+(?:[.,]\d+)*", norm):
        # "1.500" puede ser mil quinientos o uno y medio: se aceptan ambas lecturas.
        for lectura in (n.replace(",", "."), n.replace(".", "").replace(",", ".")):
            try:
                encontrados.add(float(lectura))
            except ValueError:
                pass
    palabras = re.findall(r"[a-z]+", norm)
    for i, p in enumerate(palabras):
        if p in NUMEROS:
            encontrados.add(float(NUMEROS[p]))
            # "treinta y cinco"
            if palabras[i + 1:i + 2] == ["y"] and palabras[i + 2:i + 3]:
                encontrados.add(float(NUMEROS[p] + NUMEROS.get(palabras[i + 2], 0)))
            # "media docena", "dos docenas"
            if palabras[i + 1:i + 2] and palabras[i + 1] in ("docena", "docenas"):
                encontrados.add(NUMEROS[p] * 12.0)
    return encontrados


def resolver_fecha(texto, hoy):
    """Devuelve (fecha o None, aviso o None) para expresiones como 'el jueves'."""
    if not texto or not texto.strip():
        return None, None
    t = normalizar(texto)
    no_entendida = (None, f"No pude convertir la entrega «{texto}» en una fecha.")

    m = re.search(r"\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b", t)
    if m:
        dia, mes, anio = int(m[1]), int(m[2]), int(m[3]) if m[3] else None
    else:
        m = re.search(r"\b(\d{1,2}) de (" + "|".join(MESES) + r")\b", t)
        if m:
            dia, mes, anio = int(m[1]), MESES.index(m[2]) + 1, None
    if m:
        try:
            if anio is not None:
                f = date(anio + 2000 if anio < 100 else anio, mes, dia)
            else:
                f = date(hoy.year, mes, dia)
                if f < hoy:
                    f = date(hoy.year + 1, mes, dia)
        except ValueError:
            return no_entendida
        return f, ("La fecha de entrega ya pasó." if f < hoy else None)

    if "pasado manana" in t:
        return hoy + timedelta(days=2), None
    for i, dia_semana in enumerate(DIAS):
        if re.search(rf"\b{dia_semana}\b", t):
            faltan = (i - hoy.weekday()) % 7
            if faltan == 0:
                return hoy + timedelta(days=7), f"Hoy es {dia_semana}: confirmar si es hoy o la semana próxima."
            return hoy + timedelta(days=faltan), None
    if re.search(r"\bhoy\b", t):
        return hoy, None
    # "a la mañana" es un horario, no un día.
    if re.search(r"(?<!a la )(?<!por la )(?<!de la )\bmanana\b", t):
        return hoy + timedelta(days=1), None
    return no_entendida


def verificar(mensaje, respuesta, hoy):
    """Convierte la respuesta de Gemma en un pedido con avisos para revisar."""
    numeros, items, avisos = numeros_en(mensaje), [], []
    for it in respuesta["items"]:
        dudas = []
        dichos = productos_mencionados(it["texto"])
        propuesto = it["codigo"] if it["codigo"] in POR_CODIGO else None
        if len(dichos) == 1:
            codigo = dichos[0]
            if propuesto and propuesto != codigo:
                dudas.append(f"Gemma propuso {POR_CODIGO[propuesto]['nombre']}.")
        else:
            codigo = propuesto or _parecido(it["texto"])
            dudas.append("Producto deducido, no coincide exacto con el catálogo."
                         if codigo else "Producto fuera del catálogo.")

        cantidad = it["cantidad"]
        if cantidad is None or cantidad <= 0:
            cantidad = None
            dudas.append("Falta la cantidad.")
        elif float(cantidad) not in numeros:
            dudas.append("La cantidad no aparece tal cual en el mensaje.")

        unidad = it["unidad"] if it["unidad"] in UNIDADES else None
        if unidad is None:
            dudas.append("Falta la unidad.")
        elif codigo and unidad not in POR_CODIGO[codigo]["unidades"]:
            dudas.append(f"{POR_CODIGO[codigo]['nombre']} no se vende por {unidad}.")

        items.append({"texto": it["texto"], "codigo": codigo, "cantidad": cantidad,
                      "unidad": unidad, "nota": it.get("nota") or "", "avisos": dudas})

    cargados = {i["codigo"] for i in items}
    for codigo in productos_mencionados(mensaje):
        if codigo not in cargados:
            avisos.append(f"El mensaje menciona {POR_CODIGO[codigo]['nombre']} y no está en el pedido.")
    if not respuesta["es_pedido"]:
        avisos.append("No parece un pedido.")
    elif not items:
        avisos.append("No se encontraron productos.")
    fecha, aviso = resolver_fecha(respuesta["entrega_texto"], hoy)
    if aviso:
        avisos.append(aviso)
    return {"items": items, "avisos": avisos, "entrega": fecha.isoformat() if fecha else None,
            "observaciones": respuesta.get("observaciones") or ""}
