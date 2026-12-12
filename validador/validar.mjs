#!/usr/bin/env node
// Valida la liquidación que produjo el agente contra el caso dorado, renglón por renglón.
// Uso: npm run validar   (corre trabajo/solucion/liquidar.mjs sobre el caso real; si no existe, lee trabajo/salida/liquidacion.json)
//      node validador/validar.mjs <ruta/liquidacion.json> [--caso persona-ficticia]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { liquidar } from './motor.mjs';
import { execFileSync } from 'node:child_process';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const archivo = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--caso') || path.join(raiz, 'trabajo', 'salida', 'liquidacion.json');
const caso = args.includes('--caso') ? args[args.indexOf('--caso') + 1] : 'persona-ficticia';

const leer = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const dorado = leer(path.join(raiz, 'casos', `${caso}.esperado.json`));
const datos = leer(path.join(raiz, 'casos', `${caso}.json`)).datos;
const P = leer(path.join(raiz, 'normas', 'parametros.json'));
let liq;
const explicito = args.some(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--caso');
const motorAgente = path.join(raiz, 'trabajo', 'solucion', 'liquidar.mjs');
if (!explicito && fs.existsSync(motorAgente)) {
  // Evaluación final: se corre el código del agente sobre el caso real, que nunca vio resuelto.
  try {
    const out = execFileSync(process.execPath, [motorAgente, path.join(raiz, 'casos', `${caso}.json`)], { cwd: path.join(raiz, 'trabajo'), encoding: 'utf8', timeout: 60000 });
    liq = JSON.parse(out);
    console.log('Evaluando el código del agente: trabajo/solucion/liquidar.mjs');
  } catch (e) { console.error(`El código del agente falló: ${e.message}`); process.exit(2); }
} else {
  try { liq = leer(path.resolve(archivo)); } catch (e) { console.error(`No pude leer ${archivo}: ${e.message}`); process.exit(2); }
}

// 1. El caso dorado debe coincidir con el motor (protege contra un dorado mal escrito).
const motor = liquidar(datos, P);
const TOL = 0.5;
const auditoria = dorado.renglones.filter(r => Math.abs((motor[r.clave] ?? NaN) - r.valor) > TOL);
if (auditoria.length) console.warn(`Aviso: el caso dorado y el motor difieren en ${auditoria.map(r => r.clave).join(', ')}. Revisa el caso dorado.`);

// 2. Comparar renglón por renglón.
const porClave = Object.fromEntries((liq.renglones || []).map(r => [r.clave, r]));
const norm = a => String(a).toLowerCase().replace(/^art(\.|ículo|iculo)?\s*/, '').trim();
let ok = 0, citasOk = 0;
const filas = dorado.renglones.map(esp => {
  const got = porClave[esp.clave];
  if (!got) return { clave: esp.clave, estado: 'FALTA', esperado: esp.valor, obtenido: '—', cita: '—' };
  const dif = Math.abs(Number(got.valor) - esp.valor);
  const valorOk = dif <= TOL;
  const citas = (got.articulos || []).map(norm);
  const citaOk = esp.articulos.every(a => citas.includes(norm(a))) && Boolean(got.fuente);
  if (valorOk) ok++;
  if (citaOk) citasOk++;
  return { clave: esp.clave, estado: valorOk ? 'OK' : 'DIFERENTE', esperado: esp.valor, obtenido: got.valor, cita: citaOk ? 'OK' : 'REVISAR' };
});

const total = dorado.renglones.length;
console.log(`\nValidación del caso "${caso}" (tolerancia ${TOL} UVT)\n`);
console.log('Renglón'.padEnd(36) + 'Esperado'.padStart(10) + 'Obtenido'.padStart(10) + '  Valor'.padEnd(12) + 'Cita');
for (const f of filas) console.log(f.clave.padEnd(36) + String(f.esperado).padStart(10) + String(f.obtenido).padStart(10) + '  ' + f.estado.padEnd(10) + f.cita);
console.log(`\nValores correctos: ${ok}/${total} · Citas completas: ${citasOk}/${total}`);
const veredicto = ok === total && citasOk === total ? 'COINCIDE' : 'NO COINCIDE';
console.log(`Veredicto: ${veredicto}\n`);

process.exit(veredicto === 'COINCIDE' ? 0 : 1);
