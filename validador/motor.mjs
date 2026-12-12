// Motor de referencia: recalcula la cédula general a partir de los datos del caso y de normas/parametros.json.
// Sirve para generar y auditar casos dorados. Los agentes no deben leer esta carpeta.
export function liquidar(datos, P) {
  const r2 = n => Math.round(n * 100) / 100;
  const ingresos = datos.ingresos_laborales;
  const incr = datos.aportes_obligatorios_pension;
  const rentaLiquida = ingresos - incr;
  const dep = datos.dependientes > 0
    ? Math.min(ingresos * P.deduccion_dependientes.porcentaje, P.deduccion_dependientes.tope_anual_uvt) : 0;
  const viv = Math.min(datos.intereses_vivienda_pagados, P.deduccion_intereses_vivienda.tope_anual_uvt);
  const afc = Math.min(datos.aportes_afc, ingresos * P.renta_exenta_afc.porcentaje_ingreso, P.renta_exenta_afc.tope_anual_uvt);
  const base25 = rentaLiquida - dep - viv - afc;
  const e25 = Math.min(Math.max(0, base25) * P.renta_exenta_25_laboral.porcentaje, P.renta_exenta_25_laboral.tope_anual_uvt);
  const solicitadas = dep + viv + afc + e25;
  const limite = Math.min(rentaLiquida * P.limite_exentas_deducciones.porcentaje, P.limite_exentas_deducciones.tope_anual_uvt);
  const aceptadas = Math.min(solicitadas, limite);
  const rlg = rentaLiquida - aceptadas;
  const tramo = P.tarifa_art_241.tramos.find(t => rlg > t.desde && (t.hasta === null || rlg <= t.hasta)) || P.tarifa_art_241.tramos[0];
  const impuesto = rlg <= tramo.desde ? 0 : (rlg - tramo.desde) * tramo.marginal + tramo.base_uvt;
  return {
    ingresos_brutos: ingresos, ingresos_no_constitutivos: incr, renta_liquida: rentaLiquida,
    deduccion_dependientes: r2(dep), deduccion_intereses_vivienda: r2(viv), renta_exenta_afc: r2(afc),
    renta_exenta_25_laboral: r2(e25), exentas_y_deducciones_solicitadas: r2(solicitadas), limite_40: r2(limite),
    exentas_y_deducciones_aceptadas: r2(aceptadas), renta_liquida_gravable: r2(rlg), impuesto: r2(impuesto)
  };
}
