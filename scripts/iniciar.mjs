#!/usr/bin/env node
// Prepara la carpeta de trabajo del agente: SPEC, reglas, conector de Croma, verificador del loop con su hook de parada,
// casos de práctica (con respuesta) y el caso real (sin respuesta).
// Uso: npm run iniciar
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(raiz, 'trabajo');
if (fs.existsSync(dir)) { console.error('Ya existe la carpeta trabajo/. Bórrala si quieres empezar de cero.'); process.exit(1); }
const cp = (de, a) => { fs.mkdirSync(path.dirname(path.join(dir, a)), { recursive: true }); fs.copyFileSync(path.join(raiz, de), path.join(dir, a)); };

cp('SPEC.md', 'SPEC.md');
cp('CLAUDE.md', 'CLAUDE.md');
cp('config/mcp-croma.json', '.mcp.json');
cp('harness/verificar.mjs', 'verificar.mjs');
cp('harness/settings.json', '.claude/settings.json');
cp('casos/persona-ficticia.json', 'casos/persona-ficticia.json');
for (const f of fs.readdirSync(path.join(raiz, 'casos', 'practica'))) cp(`casos/practica/${f}`, `practica/${f}`);
for (const d of ['solucion', 'salida', 'loop']) fs.mkdirSync(path.join(dir, d), { recursive: true });
fs.writeFileSync(path.join(dir, 'loop', 'bitacora.md'), '# Bitácora del loop\n\nCada ciclo: qué falló, la hipótesis y el cambio.\n');

console.log(`
Carpeta de trabajo lista en trabajo/

  cd trabajo
  git init -q && git add . && git commit -qm "spec"
  claude --model claude-fable-5-2

Prompt de arranque:

  Lee SPEC.md y CLAUDE.md. Escribe el motor de liquidación en solucion/ y trabaja en loop con node verificar.mjs hasta que esté en verde, consultando Croma para toda norma que cites. Luego construye la interfaz y el informe. No me hagas preguntas.

Al terminar, desde la raíz del repo:

  npm run validar
`);
