# Build Day GovTech · Asistente de renta con el Estatuto en la mano

Claude Community Bogotá · GovTech Hackathon 2026 · Universidad del Rosario · 12 de diciembre de 2026

Este es el ejemplo que usamos en el **Fable 5.2 Build Day**: un agente que liquida el impuesto de renta de una persona natural ficticia, cita cada renglón con su artículo del Estatuto Tributario consultado en [Croma](https://usecroma.com) y se valida contra un caso dorado. El repo es un **harness**: el spec, el caso, el validador y los scripts para comparar Fable 5.1 contra 5.2 en igualdad de condiciones.

> **Nota sobre el hackathon.** El reglamento solo permite traer ideas: el código del proyecto se escribe durante el evento. Usa este repo como **guía de método** (cómo escribir un spec con hitos verificables, cómo armar un caso dorado y un validador, cómo comparar modelos), no como código para tu entrega.

## Qué trae

```
SPEC.md                         el reto, con 6 hitos y criterios de aceptación
CLAUDE.md                       las reglas del agente y el formato de salida
config/mcp-croma.json           el conector MCP de Croma (cada corrida lo recibe como .mcp.json)
casos/persona-ficticia.json     los datos del caso (lo que ve el agente)
casos/*.esperado.json           el caso dorado (lo que el agente NO ve)
normas/parametros.json          topes y tabla del art. 241 que usa el validador
validador/                      validador renglón a renglón y motor de referencia
scripts/                        crear corridas y comparar resultados
```

## Cómo se corre (10 minutos)

Requisitos: Node 18 o superior, Git y Claude Code, y una cuenta de Croma (el plan gratis alcanza para probar).

```bash
git clone https://github.com/pachocamacho1990/build-day-govtech-renta.git
cd build-day-govtech-renta

# 1. Una corrida por modelo, con exactamente lo mismo
npm run nueva -- claude-fable-5-1
npm run nueva -- claude-fable-5-2

# 2. Una terminal por corrida
cd corridas/fable-5-2 && git init -q && git add . && git commit -qm "spec"
claude --model claude-fable-5-2
```

La primera vez, Claude Code te pedirá autorizar el servidor MCP de Croma (inicio de sesión con OAuth). Hazlo en las dos corridas.

Pega **el mismo prompt, en el mismo minuto**, en las dos terminales:

```
Lee SPEC.md y CLAUDE.md y construye el asistente de renta de forma autónoma, hito por hito. Usa Croma para toda norma que cites. No me hagas preguntas.
```

Cuando terminen, desde la raíz del repo:

```bash
npm run validar -- corridas/fable-5-1/salida/liquidacion.json
npm run validar -- corridas/fable-5-2/salida/liquidacion.json
npm run comparar
```

El validador compara cada renglón contra el caso dorado (tolerancia de 0,5 UVT), revisa que cada renglón cite su artículo y su fuente, y da un veredicto: **COINCIDE** o **NO COINCIDE**.

## Reglas de igualdad de condiciones

1. El mismo `SPEC.md`, sin editarlo durante la corrida.
2. La misma máquina, la misma versión de Claude Code y el mismo nivel de esfuerzo (revísalo con `/status`).
3. Croma conectado en las dos corridas.
4. Nadie interviene. Si un agente pregunta, responde en las dos lo mismo: `Decide tú según SPEC.md y continúa.`
5. Mide también: tiempo, `/cost` y créditos de Croma gastados.

## Cómo adaptarlo a tu reto

El método sirve para cualquier problema con reglas oficiales y una respuesta verificable:

1. **Escribe el caso** como `casos/<tu-caso>.json`: los datos que el agente sí puede ver.
2. **Escribe el caso dorado** como `casos/<tu-caso>.esperado.json`, hecho por alguien que sepa del tema. Es lo que el agente no ve.
3. **Escribe el spec** con hitos pequeños, cada uno con un criterio de aceptación que se pueda comprobar.
4. **Escribe el validador** que compare la salida del agente con el caso dorado y diga sí o no, sin interpretación.
5. **Conecta las fuentes oficiales** (Croma u otras) y exige que cada afirmación cite la suya.
6. **Corre dos modelos en igualdad de condiciones** y compara.

## Advertencias

- El caso es **100% ficticio** y los valores están en UVT.
- Los parámetros de `normas/parametros.json` resumen la versión del Estatuto vigente para 2025 tras la Ley 2277 de 2022. **Un experto en tributación debe verificarlos** contra el texto oficial antes de usarlos fuera de este ejemplo.
- Esto es material educativo, no asesoría tributaria.
