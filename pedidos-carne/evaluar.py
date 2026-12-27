"""Mide aciertos y velocidad de Gemma con mensajes cuyo resultado correcto se conoce.

Uso: python evaluar.py [archivo.json]
"""
import json
import sys
import time
from datetime import date
from pathlib import Path

import gemma
import reglas

HOY = date(2027, 1, 4)  # lunes; fijo para que "el jueves" dé siempre la misma fecha

archivo = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent / "pruebas" / "ejemplos.json"
casos = json.loads(archivo.read_text(encoding="utf-8"))
orden = lambda items: sorted(items, key=str)
bien, sin_aviso, tiempos = 0, 0, []
for n, caso in enumerate(casos, 1):
    inicio = time.monotonic()
    try:
        r = reglas.verificar(caso["mensaje"], gemma.interpretar(caso["mensaje"]), HOY)
    except gemma.ErrorGemma as e:
        print(f"{n:2} ERROR {e}")
        continue
    tiempos.append(time.monotonic() - inicio)
    obtenido = [[i["codigo"], i["cantidad"], i["unidad"]] for i in r["items"]]
    acierto = orden(obtenido) == orden(caso["items"]) and r["entrega"] == caso["entrega"]
    avisado = bool(r["avisos"] or any(i["avisos"] for i in r["items"]))
    bien += acierto
    sin_aviso += not acierto and not avisado
    print(f"{n:2} {'BIEN' if acierto else 'MAL '} {tiempos[-1]:6.1f} s  {caso['mensaje'][:60]!r}")
    if not acierto:
        print(f"     esperado: {caso['items']} entrega {caso['entrega']}")
        print(f"     obtenido: {obtenido} entrega {r['entrega']}")
print(f"\nAciertos: {bien} de {len(casos)}")
print(f"Errores sin ningún aviso (los peligrosos): {sin_aviso}")
if tiempos:
    print(f"Tiempo promedio: {sum(tiempos) / len(tiempos):.1f} s, máximo {max(tiempos):.1f} s")
