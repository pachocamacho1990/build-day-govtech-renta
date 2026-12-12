#!/usr/bin/env node
// Crea una corrida aislada por modelo, con lo mismo para todos: SPEC, CLAUDE.md, conector de Croma y los datos del caso (sin el caso dorado).
// Uso: npm run nueva -- claude-fable-5-2
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const modelo = process.argv[2];
if (!modelo) { console.error('Uso: npm run nueva -- <modelo>   (por ejemplo claude-fable-5-1 o claude-fable-5-2)'); process.exit(1); }
const id = modelo.replace(/^claude-/, '').replace(/[^a-z0-9.-]/gi, '-');
const dir = path.join(raiz, 'corridas', id);
if (fs.existsSync(dir)) { console.error(`Ya existe corridas/${id}. Bórrala para empezar de cero.`); process.exit(1); }
fs.mkdirSync(path.join(dir, 'casos'), { recursive: true });
for (const f of ['SPEC.md', 'CLAUDE.md']) fs.copyFileSync(path.join(raiz, f), path.join(dir, f));
fs.copyFileSync(path.join(raiz, 'config', 'mcp-croma.json'), path.join(dir, '.mcp.json'));
for (const f of fs.readdirSync(path.join(raiz, 'casos')).filter(f => !f.includes('.esperado.'))) fs.copyFileSync(path.join(raiz, 'casos', f), path.join(dir, 'casos', f));
console.log(`\nCorrida lista: corridas/${id}\n\n  cd corridas/${id}\n  git init -q && git add . && git commit -qm "spec"\n  claude --model ${modelo}\n\nPrompt (igual en todas las terminales):\n\n  Lee SPEC.md y CLAUDE.md y construye el asistente de renta de forma autónoma, hito por hito. Usa Croma para toda norma que cites. No me hagas preguntas.\n\nAl terminar, desde la raíz del repo:\n\n  npm run validar -- corridas/${id}/salida/liquidacion.json\n`);
