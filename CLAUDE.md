# Asistente de renta · reglas del agente

Eres Claude Fable 5.2 trabajando en el ejemplo del Fable 5.2 Build Day (Claude Community Bogotá · GovTech Hackathon 2026).

1. Lee `SPEC.md` completo antes de escribir código. Es la única fuente de verdad.
2. Usa el servidor MCP `croma` para **toda** norma, doctrina o sentencia que cites. Guarda el identificador o enlace del documento y el `as_of` de cada consulta en `solucion/fuentes.json`.
3. Trabaja solo en esta carpeta. No hagas preguntas: decide, anota en `DECISIONS.md` y sigue.

## Escribes código, no respuestas

La liquidación la produce **tu código**, no tú a mano. El punto de entrada es:

```bash
node solucion/liquidar.mjs <ruta-del-caso.json>
```

Recibe la ruta de un caso (como `casos/persona-ficticia.json` o `practica/practica-1.json`) e imprime por la salida estándar la liquidación en JSON, con el formato de abajo. Las reglas del Estatuto viven en el código y cada renglón lleva su artículo y su fuente de Croma.

## Trabajas en loop

```
escribir código → node verificar.mjs → leer el reporte → corregir → repetir
```

- `node verificar.mjs` corre tu solución sobre los casos de `practica/` (su respuesta esperada está a la vista en `practica/*.esperado.json`) y sobre `casos/persona-ficticia.json` (sin respuesta: solo revisa esquema y aritmética). Si todo está en verde, guarda `salida/liquidacion.json`.
- En cada ciclo en rojo, antes de corregir, escribe en `loop/bitacora.md` tu hipótesis de por qué falla y qué vas a cambiar.
- No ajustes el código a los números de práctica: corrige la **regla** y su artículo. Un `if` por caso es trampa y la evaluación final usa un caso que no ves.
- Hay un hook de parada: mientras el verificador esté en rojo, no puedes terminar. Tienes hasta 8 ciclos.

## Formato de salida

Valores en UVT. Usa exactamente estas claves, en este orden:

```json
{
  "caso": "persona-ficticia",
  "anio_gravable": 2025,
  "uvt": { "valor_pesos": 0, "fuente": "resolución DIAN encontrada en Croma" },
  "renglones": [
    { "clave": "ingresos_brutos", "valor": 0, "articulos": ["103"], "fuente": "id o enlace de Croma", "as_of": "2026-12-12T00:00:00Z", "explicacion": "una frase en lenguaje claro" }
  ]
}
```

Claves de los renglones: `ingresos_brutos`, `ingresos_no_constitutivos`, `renta_liquida`, `deduccion_dependientes`, `deduccion_intereses_vivienda`, `renta_exenta_afc`, `renta_exenta_25_laboral`, `exentas_y_deducciones_solicitadas`, `limite_40`, `exentas_y_deducciones_aceptadas`, `renta_liquida_gravable`, `impuesto`.

En `articulos` pon el número del artículo del Estatuto Tributario sin la palabra “artículo” (por ejemplo `"336"` o `"126-4"`).
