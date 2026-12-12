#!/usr/bin/env node
// Prepara el espacio de trabajo del agente: SPEC, reglas, conector de Croma y los datos del caso, sin el caso dorado.
// Uso: npm run iniciar
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(raiz, 'trabajo');
if (fs.existsSync(dir)) { console.error('Ya existe la carpeta trabajo/. Bórrala si quieres empezar de cero.'); process.exit(1); }
fs.mkdirSync(path.join(dir, 'casos'), { recursive: true });
for (const f of ['SPEC.md', 'CLAUDE.md']) fs.copyFileSync(path.join(raiz, f), path.join(dir, f));
fs.copyFileSync(path.join(raiz, 'config', 'mcp-croma.json'), path.join(dir, '.mcp.json'));
for (const f of fs.readdirSync(path.join(raiz, 'casos')).filter(f => !f.includes('.esperado.'))) fs.copyFileSync(path.join(raiz, 'casos', f), path.join(dir, 'casos', f));
console.log(`
Espacio de trabajo listo en trabajo/

  cd trabajo
  git init -q && git add . && git commit -qm "spec"
  claude --model claude-fable-5-2

Prompt de arranque:

  Lee SPEC.md y CLAUDE.md y construye el asistente de renta de forma autónoma, hito por hito. Usa Croma para toda norma que cites. No me hagas preguntas.

Al terminar, desde la raíz del repo:

  npm run validar
`);
