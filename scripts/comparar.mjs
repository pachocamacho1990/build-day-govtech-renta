#!/usr/bin/env node
// Pone lado a lado los resultados de validación de todas las corridas.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(raiz, 'resultados');
const rs = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))) : [];
if (!rs.length) { console.log('Aún no hay resultados. Corre primero npm run validar en cada corrida.'); process.exit(0); }
console.log('\nCorrida'.padEnd(26) + 'Valores'.padStart(10) + 'Citas'.padStart(10) + '   Veredicto');
for (const r of rs) console.log(r.corrida.padEnd(25) + `${r.valores_ok}/${r.total}`.padStart(10) + `${r.citas_ok}/${r.total}`.padStart(10) + '   ' + r.veredicto);
console.log('\nSuma a esto, desde cada terminal: tiempo total, /cost y créditos de Croma gastados.\n');
