# Build Day GovTech · Asistente de renta con el Estatuto en la mano

Claude Community Bogotá · GovTech Hackathon 2026 · Universidad del Rosario · 12 de diciembre de 2026

Este es el ejemplo que usamos en el **Fable 5.2 Build Day**: un agente construido con **Claude Fable 5.2** que liquida el impuesto de renta de una persona natural ficticia, cita cada renglón con su artículo del Estatuto Tributario consultado en [Croma](https://usecroma.com), conversa con la persona y se valida contra un caso dorado.

El repo es un **harness**: el spec, el caso, el conector de Croma y un validador que dice, sin interpretación, si la liquidación está bien.

> **Nota sobre el hackathon.** El reglamento solo permite traer ideas: el código del proyecto se escribe durante el evento. Usa este repo como **guía de método** (cómo escribir un spec con hitos verificables, cómo armar un caso dorado y un validador, cómo darle fuentes oficiales al agente), no como código para tu entrega.

## Qué trae

```
SPEC.md                         el reto, con 6 hitos y criterios de aceptación
CLAUDE.md                       las reglas del agente y el formato de salida
config/mcp-croma.json           el conector MCP de Croma
casos/persona-ficticia.json     los datos del caso (lo que ve el agente)
casos/*.esperado.json           el caso dorado (lo que el agente NO ve)
normas/parametros.json          topes y tabla del art. 241 que usa el validador
validador/                      validador renglón a renglón y motor de referencia
scripts/iniciar.mjs             prepara la carpeta de trabajo del agente
```

## Cómo se corre (10 minutos)

Requisitos: Node 18 o superior, Git, Claude Code con acceso a Fable 5.2 y una cuenta de Croma (el plan gratis alcanza para probar).

```bash
git clone https://github.com/pachocamacho1990/build-day-govtech-renta.git
cd build-day-govtech-renta

# 1. Prepara la carpeta de trabajo: spec, reglas, Croma y el caso, sin el caso dorado
npm run iniciar

# 2. Lanza Fable 5.2 ahí
cd trabajo && git init -q && git add . && git commit -qm "spec"
claude --model claude-fable-5-2
```

La primera vez, Claude Code te pedirá autorizar el servidor MCP de Croma (inicio de sesión con OAuth).

Prompt de arranque:

```
Lee SPEC.md y CLAUDE.md y construye el asistente de renta de forma autónoma, hito por hito. Usa Croma para toda norma que cites. No me hagas preguntas.
```

Cuando termine, desde la raíz del repo:

```bash
npm run validar
```

El validador lee `trabajo/salida/liquidacion.json`, compara cada renglón contra el caso dorado (tolerancia de 0,5 UVT), revisa que cada renglón cite su artículo y su fuente, y da un veredicto: **COINCIDE** o **NO COINCIDE**. Si no coincide, muéstrale el reporte a Fable 5.2 y pídele que corrija.

## Qué estamos poniendo a prueba

- **Vigencia.** Un artículo citado en su versión anterior a la Ley 2277 de 2022 se ve perfecto y está mal.
- **Orden de los topes.** La renta exenta del 25% se calcula después de las deducciones, y todo junto no puede pasar del límite del art. 336.
- **Citas reales.** Cada fuente tiene que existir en Croma. Una cita inventada es un fallo, aunque el número esté bien.

## Cómo adaptarlo a tu reto

El método sirve para cualquier problema con reglas oficiales y una respuesta verificable:

1. **Escribe el caso** como `casos/<tu-caso>.json`: los datos que el agente sí puede ver.
2. **Escribe el caso dorado** como `casos/<tu-caso>.esperado.json`, hecho por alguien que sepa del tema. Es lo que el agente no ve.
3. **Escribe el spec** con hitos pequeños, cada uno con un criterio de aceptación que se pueda comprobar.
4. **Escribe el validador** que compare la salida del agente con el caso dorado y diga sí o no, sin interpretación.
5. **Conecta las fuentes oficiales** (Croma u otras) y exige que cada afirmación cite la suya.
6. **Itera:** cuando el validador diga que no, dale el reporte al agente y que corrija.

## Advertencias

- El caso es **100% ficticio** y los valores están en UVT.
- Los parámetros de `normas/parametros.json` resumen la versión del Estatuto vigente para 2025 tras la Ley 2277 de 2022. **Un experto en tributación debe verificarlos** contra el texto oficial antes de usarlos fuera de este ejemplo.
- Esto es material educativo, no asesoría tributaria.
