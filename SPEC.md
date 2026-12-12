# SPEC — Asistente de renta con el Estatuto en la mano

> Este es el contrato del agente. No lo edites mientras Fable 5.2 trabaja.

## 0. Qué hay que construir

Un asistente que liquida el impuesto de renta de una **persona natural ficticia** (cédula general, año gravable 2025), justifica cada renglón con el artículo del Estatuto Tributario que lo sostiene y la versión vigente para ese año, y deja que la persona converse con él.

La liquidación la calcula **código escrito por el agente** (`solucion/liquidar.mjs`), que se autocorrige en loop contra un verificador.

Datos del caso: `casos/persona-ficticia.json`. Casos de práctica con respuesta visible: `practica/`. Fuentes normativas: el conector MCP de **Croma** (`.mcp.json` de la carpeta de trabajo), con la doctrina DIAN, el Gestor Normativo de Función Pública, el Consejo de Estado (SAMAI) y la Corte Constitucional.

## 1. Reglas para el agente

- Trabaja **por hitos en orden (H1 → H6)**. No hagas preguntas: decide, anota en `DECISIONS.md` y sigue.
- **Toda norma que cites debe venir de una consulta a Croma**, con el identificador o enlace del documento y la fecha de consulta. Nunca cites de memoria.
- Si una regla es dudosa, dilo en la explicación y respáldala con doctrina o jurisprudencia. Si no la encuentras, dilo: “no encontré soporte”.
- Es orientación educativa, no asesoría tributaria. La interfaz lo dice.

## 2. Hitos

| Hito | Entregable | Se acepta si |
|---|---|---|
| H1 · UVT y vigencia | Encuentra en Croma la resolución DIAN con la UVT de 2025 y arma `solucion/fuentes.json` y `salida/vigencia.md`: cada artículo que usarás, con la versión que rige para 2025 y la ley que la modificó | Cada dato con su norma y su fuente |
| H2 · Motor en código | `solucion/liquidar.mjs`: depuración de la cédula general paso a paso, con los límites del art. 336 y la tabla del art. 241 | Cada renglón lleva su artículo y su fuente |
| H3 · Loop verde | Ciclos de `node verificar.mjs` hasta que los casos de práctica, el esquema y la aritmética queden en verde, con `loop/bitacora.md` al día | Verificador en **VERDE** sin reglas ajustadas a mano por caso |
| H4 · Salida validable | `salida/liquidacion.json` del caso real, generado por el código | `npm run validar` (lo corre el humano) dice **COINCIDE** |
| H5 · Interfaz | Una app web donde la persona cuenta su caso en sus palabras, ve la liquidación renglón a renglón y pregunta “¿por qué?” en cualquiera, usando el mismo motor | Cada respuesta cita la norma de Croma |
| H6 · Explicación | `salida/informe.md` en lenguaje claro, con el impuesto en UVT y en pesos con la UVT de H1 | Sin jerga sin explicar y con todas las fuentes |

## 3. Cuándo está listo

1. El verificador del loop está en **VERDE**.
2. `npm run validar` dice **COINCIDE** en el caso real, que el agente nunca vio resuelto.
3. Cero citas inventadas: cada fuente existe en Croma.

## 4. El límite que buscamos

La **vigencia**: un artículo citado en su versión anterior a la Ley 2277 de 2022 se ve perfecto y está mal. El **orden de los topes**. Y la **generalización**: un motor que acierta la práctica pero falla el caso oculto aprendió los números, no las reglas.
