#!/usr/bin/env node
// Verificador del loop de autocorrección. Lo corre el agente (o el hook de parada) dentro de trabajo/.
// Ejecuta la solución del agente sobre los casos de práctica y sobre el caso real, y revisa:
//   1. que exista solucion/liquidar.mjs y produzca JSON,
//   2. el esquema de salida (12 renglones, artículos, fuente y as_of),
//   3. la aritmética interna de la liquidación,
//   4. los casos de práctica contra su respuesta esperada (visible).
// El caso real NO se compara contra ninguna respuesta: esa evaluación la hace el humano con npm run validar.
//
// Uso:  node verificar.mjs          reporte legible, sale con 0 si todo está en verde
//       node verificar.mjs --hook   modo hook de parada de Claude Code (sale con 2 para pedirle al agente que siga)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const HOOK = process.argv.includes('--hook');
const MAX_CICLOS = 8;
const TOL = 0.5;
const CLAVES = ['ingresos_brutos', 'ingresos_no_constitutivos', 'renta_liquida', 'deduccion_dependientes', 'deduccion_intereses_vivienda', 'renta_exenta_afc', 'renta_exenta_25_laboral', 'exentas_y_deducciones_solicitadas', 'limite_40', 'exentas_y_deducciones_aceptadas', 'renta_liquida_gravable', 'impuesto'];
const fallas = [];
const falla = (caso, msg) => fallas.push(`[${caso}] ${msg}`);
const leer = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const norm = a => String(a).toLowerCase().replace(/^art(\.|ículo|iculo)?\s*/, '').trim();

function correr(casoPath) {
  const sol = path.join(aqui, 'solucion', 'liquidar.mjs');
  if (!fs.existsSync(sol)) return { error: 'No existe solucion/liquidar.mjs. Escríbelo: recibe la ruta de un caso y imprime la liquidación en JSON.' };
  try {
    const out = execFileSync(process.execPath, [sol, casoPath], { cwd: aqui, encoding: 'utf8', timeout: 60000, stdio: ['ignore', 'pipe', 'pipe'] });
    return { liq: JSON.parse(out) };
  } catch (e) {
    return { error: `La solución falló o no imprimió JSON válido: ${(e.stderr || e.message || '').toString().split('\n').slice(0, 4).join(' ')}` };
  }
}

function esquema(id, liq) {
  const rs = liq.renglones;
  if (!Array.isArray(rs)) return falla(id, 'Falta el arreglo "renglones".');
  const claves = rs.map(r => r.clave);
  if (claves.join() !== CLAVES.join()) falla(id, `Los renglones deben ser exactamente, en orden: ${CLAVES.join(', ')}.`);
  for (const r of rs) {
    if (typeof r.valor !== 'number' || !Number.isFinite(r.valor)) falla(id, `${r.clave}: "valor" debe ser un número.`);
    if (!Array.isArray(r.articulos) || !r.articulos.length) falla(id, `${r.clave}: falta "articulos".`);
    if (!r.fuente || typeof r.fuente !== 'string') falla(id, `${r.clave}: falta "fuente" (identificador o enlace del documento en Croma).`);
    if (!r.as_of || Number.isNaN(Date.parse(r.as_of))) falla(id, `${r.clave}: falta "as_of" con la fecha de la consulta a Croma.`);
  }
}

function aritmetica(id, liq) {
  const v = Object.fromEntries((liq.renglones || []).map(r => [r.clave, r.valor]));
  const igual = (a, b, msg) => { if (!(Math.abs(a - b) <= TOL)) falla(id, `Aritmética: ${msg} (${a} vs ${b}).`); };
  igual(v.renta_liquida, v.ingresos_brutos - v.ingresos_no_constitutivos, 'renta_liquida debe ser ingresos_brutos − ingresos_no_constitutivos');
  igual(v.exentas_y_deducciones_solicitadas, v.deduccion_dependientes + v.deduccion_intereses_vivienda + v.renta_exenta_afc + v.renta_exenta_25_laboral, 'solicitadas debe ser la suma de las cuatro deducciones y rentas exentas');
  igual(v.exentas_y_deducciones_aceptadas, Math.min(v.exentas_y_deducciones_solicitadas, v.limite_40), 'aceptadas debe ser el menor entre solicitadas y limite_40');
  igual(v.renta_liquida_gravable, v.renta_liquida - v.exentas_y_deducciones_aceptadas, 'renta_liquida_gravable debe ser renta_liquida − aceptadas');
  if (v.impuesto < 0) falla(id, 'Aritmética: el impuesto no puede ser negativo.');
}

function practica(id, liq, esperado) {
  const got = Object.fromEntries((liq.renglones || []).map(r => [r.clave, r]));
  for (const e of esperado.renglones) {
    const g = got[e.clave];
    if (!g) continue;
    if (Math.abs(g.valor - e.valor) > TOL) falla(id, `${e.clave}: esperado ${e.valor}, obtenido ${g.valor}. Revisa la regla y su artículo.`);
    const citas = (g.articulos || []).map(norm);
    if (!e.articulos.every(a => citas.includes(norm(a)))) falla(id, `${e.clave}: la cita no incluye el artículo que sostiene este renglón.`);
  }
}

// Casos de práctica (con respuesta visible)
const dirPr = path.join(aqui, 'practica');
const practicas = fs.existsSync(dirPr) ? fs.readdirSync(dirPr).filter(f => f.endsWith('.json') && !f.includes('.esperado.')) : [];
for (const f of practicas) {
  const id = f.replace('.json', '');
  const r = correr(path.join(dirPr, f));
  if (r.error) { falla(id, r.error); continue; }
  esquema(id, r.liq); aritmetica(id, r.liq);
  const esp = path.join(dirPr, `${id}.esperado.json`);
  if (fs.existsSync(esp)) practica(id, r.liq, leer(esp));
}
// Caso real (sin respuesta): solo esquema y aritmética, y se guarda la salida
const real = path.join(aqui, 'casos', 'persona-ficticia.json');
const rr = correr(real);
if (rr.error) falla('persona-ficticia', rr.error);
else {
  esquema('persona-ficticia', rr.liq); aritmetica('persona-ficticia', rr.liq);
  fs.mkdirSync(path.join(aqui, 'salida'), { recursive: true });
  fs.writeFileSync(path.join(aqui, 'salida', 'liquidacion.json'), JSON.stringify(rr.liq, null, 2));
}

// Bitácora del loop
const dirLoop = path.join(aqui, 'loop');
fs.mkdirSync(dirLoop, { recursive: true });
const cont = path.join(dirLoop, '.ciclos');
const ciclo = (fs.existsSync(cont) ? Number(fs.readFileSync(cont, 'utf8')) || 0 : 0) + 1;
fs.writeFileSync(cont, String(ciclo));
const verde = fallas.length === 0;
fs.appendFileSync(path.join(dirLoop, 'bitacora.md'), `\n## Ciclo ${ciclo} · ${new Date().toISOString()} · ${verde ? 'VERDE' : `ROJO (${fallas.length} fallas)`}\n${fallas.slice(0, 20).map(f => `- ${f}`).join('\n')}\n`);

const reporte = verde
  ? `Ciclo ${ciclo}: VERDE. Práctica correcta, esquema y aritmética en orden. Salida guardada en salida/liquidacion.json.`
  : `Ciclo ${ciclo}: ROJO, ${fallas.length} fallas.\n${fallas.slice(0, 20).map(f => `- ${f}`).join('\n')}\n\nCorrige el código en solucion/, anota en loop/bitacora.md tu hipótesis y el cambio que hiciste, y vuelve a correr: node verificar.mjs`;

if (!HOOK) { console.log(reporte); process.exit(verde ? 0 : 1); }
// Modo hook de parada: si está en rojo y quedan ciclos, se bloquea la parada y el reporte vuelve al agente.
if (verde) process.exit(0);
if (ciclo >= MAX_CICLOS) { console.error(`Se alcanzó el máximo de ${MAX_CICLOS} ciclos. Deja en loop/bitacora.md qué falta y por qué.`); process.exit(0); }
console.error(reporte);
process.exit(2);
