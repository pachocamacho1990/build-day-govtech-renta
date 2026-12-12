# Build Day GovTech · Asistente de renta con el Estatuto en la mano

Claude Community Bogotá · GovTech Hackathon 2026 · Universidad del Rosario · 12 de diciembre de 2026

Este es el ejemplo que usamos en el **Fable 5.2 Build Day**: **Claude Fable 5.2** escribe el código de un motor que liquida el impuesto de renta de una persona natural ficticia, cita cada renglón con su artículo del Estatuto Tributario consultado en [Croma](https://usecroma.com), **se autocorrige en loop** hasta quedar en verde, conversa con la persona y se valida contra un caso dorado que nunca vio.

El repo es un **harness**: el spec, los casos, el conector de Croma, el verificador del loop con su hook de parada y el validador final.

> **Nota sobre el hackathon.** El reglamento solo permite traer ideas: el código del proyecto se escribe durante el evento. Usa este repo como **guía de método** (cómo escribir un spec con hitos verificables, cómo armar un caso dorado y un validador, cómo darle fuentes oficiales al agente), no como código para tu entrega.

## Qué trae

```
SPEC.md                         el reto, con 6 hitos y criterios de aceptación
CLAUDE.md                       las reglas del agente: código, loop y formato de salida
config/mcp-croma.json           el conector MCP de Croma
casos/persona-ficticia.json     el caso real (lo que ve el agente)
casos/*.esperado.json           el caso dorado (lo que el agente NO ve)
casos/practica/                 casos de práctica con su respuesta visible, para el loop
harness/verificar.mjs           el verificador que el agente corre en cada ciclo
harness/settings.json           el hook de parada de Claude Code: no deja terminar en rojo
normas/parametros.json          topes y tabla del art. 241 que usa el validador final
validador/                      validador final y motor de referencia
scripts/iniciar.mjs             prepara la carpeta de trabajo del agente
```

## El loop de autocorrección

```
        ┌──────────────────────────────────────────────┐
        ▼                                              │
  escribir código ──► node verificar.mjs ──► ¿verde? ──┤ no: leer el reporte,
  (solucion/)          · casos de práctica      │      │ anotar la hipótesis en
                       · esquema y citas        │      │ loop/bitacora.md y corregir
                       · aritmética interna     │
                                                ▼ sí
                                 salida/liquidacion.json ──► npm run validar (humano, caso oculto)
```

- Fable 5.2 **escribe código**: `solucion/liquidar.mjs` recibe un caso e imprime la liquidación. Las reglas del Estatuto viven en el código, con su artículo y su fuente de Croma.
- `verificar.mjs` corre ese código sobre los **casos de práctica**, cuya respuesta está a la vista, y sobre el caso real, del que solo revisa esquema y aritmética. Cada ciclo queda en `loop/bitacora.md`.
- Un **hook de parada** (`.claude/settings.json`) corre el verificador cada vez que el agente intenta terminar. Si está en rojo, le devuelve el reporte y lo obliga a seguir, con un máximo de 8 ciclos.
- La **evaluación final** corre el mismo código sobre el caso real contra el caso dorado oculto. Así se sabe si el agente aprendió las reglas o solo los números de la práctica.

## Cómo se corre (10 minutos)

Requisitos: Node 18 o superior, Git, Claude Code con acceso a Fable 5.2 y una cuenta de Croma (el plan gratis alcanza para probar).

```bash
git clone https://github.com/pachocamacho1990/build-day-govtech-renta.git
cd build-day-govtech-renta

# 1. Prepara la carpeta de trabajo: spec, reglas, Croma, verificador, hook y casos (sin el caso dorado)
npm run iniciar

# 2. Lanza Fable 5.2 ahí
cd trabajo && git init -q && git add . && git commit -qm "spec"
claude --model claude-fable-5-2
```

La primera vez, Claude Code te pedirá autorizar el servidor MCP de Croma (inicio de sesión con OAuth).

Prompt de arranque:

```
Lee SPEC.md y CLAUDE.md. Escribe el motor de liquidación en solucion/ y trabaja en loop con node verificar.mjs hasta que esté en verde, consultando Croma para toda norma que cites. Luego construye la interfaz y el informe. No me hagas preguntas.
```

Cuando termine, desde la raíz del repo:

```bash
npm run validar
```

El validador corre `trabajo/solucion/liquidar.mjs` sobre el caso real, compara cada renglón contra el caso dorado (tolerancia de 0,5 UVT), revisa que cada renglón cite su artículo y su fuente, y da un veredicto: **COINCIDE** o **NO COINCIDE**. Si no coincide, el agente aprendió la práctica pero no la regla: agrega un caso de práctica que cubra ese hueco y vuelve a dejarlo iterar.

## Qué estamos poniendo a prueba

- **Vigencia.** Un artículo citado en su versión anterior a la Ley 2277 de 2022 se ve perfecto y está mal.
- **Orden de los topes.** La renta exenta del 25% se calcula después de las deducciones, y todo junto no puede pasar del límite del art. 336.
- **Citas reales.** Cada fuente tiene que existir en Croma. Una cita inventada es un fallo, aunque el número esté bien.
- **Generalización.** Un motor que acierta la práctica y falla el caso oculto aprendió los números, no las reglas.

## Cómo adaptarlo a tu reto

El método sirve para cualquier problema con reglas oficiales y una respuesta verificable:

1. **Escribe el caso** como `casos/<tu-caso>.json`: los datos que el agente sí puede ver.
2. **Escribe el caso dorado** como `casos/<tu-caso>.esperado.json`, hecho por alguien que sepa del tema. Es lo que el agente no ve.
3. **Escribe el spec** con hitos pequeños, cada uno con un criterio de aceptación que se pueda comprobar.
4. **Escribe casos de práctica** con su respuesta visible, que cubran los bordes de las reglas, y un **verificador** que el agente pueda correr solo.
5. **Cierra el loop**: un hook de parada que no deje terminar al agente mientras el verificador esté en rojo.
6. **Escribe el validador final** que corra el código del agente sobre el caso oculto y diga sí o no, sin interpretación.
7. **Conecta las fuentes oficiales** (Croma u otras) y exige que cada afirmación cite la suya.

## Advertencias

- El caso es **100% ficticio** y los valores están en UVT.
- Los parámetros de `normas/parametros.json` resumen la versión del Estatuto vigente para 2025 tras la Ley 2277 de 2022. **Un experto en tributación debe verificarlos** contra el texto oficial antes de usarlos fuera de este ejemplo.
- Esto es material educativo, no asesoría tributaria.
