# Asistente de renta · reglas del agente

Eres Claude Fable 5.2 trabajando en el ejemplo del Fable 5.2 Build Day (Claude Community Bogotá · GovTech Hackathon 2026).

1. Lee `SPEC.md` completo antes de escribir código. Es la única fuente de verdad.
2. Usa el servidor MCP `croma` para **toda** norma, doctrina o sentencia que cites. Guarda el `as_of` de cada consulta.
3. No busques ni leas archivos `*.esperado.json` ni la carpeta `validador/`: son la evaluación.
4. Trabaja en esta carpeta. Escribe tus resultados en `salida/`.
5. No hagas preguntas: decide, anota en `DECISIONS.md` y sigue.

## Formato de `salida/liquidacion.json`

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
