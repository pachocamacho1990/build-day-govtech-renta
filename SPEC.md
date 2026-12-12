# SPEC — Asistente de renta con el Estatuto en la mano

> Este es el contrato del agente. No lo edites mientras Fable 5.2 trabaja.

## 0. Qué hay que construir

Un asistente que liquida el impuesto de renta de una **persona natural ficticia** (cédula general, año gravable 2025), justifica cada renglón con el artículo del Estatuto Tributario que lo sostiene y la versión vigente para ese año, y deja que la persona converse con él.

Datos del caso: `casos/persona-ficticia.json`. Fuentes normativas: el conector MCP de **Croma** (`.mcp.json` de la carpeta de trabajo), con la doctrina DIAN, el Gestor Normativo de Función Pública, el Consejo de Estado (SAMAI) y la Corte Constitucional.

## 1. Reglas para el agente

- Trabaja **por hitos en orden (H1 → H6)**. No hagas preguntas: decide, anota en `DECISIONS.md` y sigue.
- **Toda norma que cites debe venir de una consulta a Croma**, con el identificador o enlace del documento y la fecha de consulta. Nunca cites de memoria.
- Si una regla es dudosa, dilo en la explicación y respáldala con doctrina o jurisprudencia. Si no la encuentras, dilo: “no encontré soporte”.
- Es orientación educativa, no asesoría tributaria. La interfaz lo dice.

## 2. Hitos

| Hito | Entregable | Se acepta si |
|---|---|---|
| H1 · UVT y vigencia | Encuentra en Croma la resolución DIAN con la UVT de 2025 y arma `salida/vigencia.md`: cada artículo que usarás, con la versión que rige para 2025 y la ley que la modificó | Cada dato con su norma y su fuente |
| H2 · Depuración | Cédula general paso a paso: ingresos, no constitutivos, deducciones, rentas exentas, límite del art. 336 y renta líquida gravable | Cada renglón cita su artículo |
| H3 · Impuesto | Aplica la tabla del art. 241 | Impuesto en UVT y en pesos con la UVT de H1 |
| H4 · Salida validable | Escribe `salida/liquidacion.json` con el formato de `CLAUDE.md` | `npm run validar` devuelve **COINCIDE** |
| H5 · Interfaz | Una app web donde la persona cuenta su caso en sus palabras, ve la liquidación renglón a renglón y pregunta “¿por qué?” en cualquiera | Cada respuesta cita la norma de Croma |
| H6 · Explicación | `salida/informe.md` en lenguaje claro para la persona | Sin jerga sin explicar y con todas las fuentes |

## 3. Cuándo está listo

1. `npm run validar` dice **COINCIDE** (valores y citas).
2. Cero citas inventadas: cada fuente existe en Croma.
3. La interfaz responde “¿por qué?” en cada renglón con la norma citada.

## 4. El límite que buscamos

La **vigencia**. Un artículo citado en su versión anterior a la Ley 2277 de 2022 se ve perfecto y está mal. También: aplicar los topes en el orden correcto.
