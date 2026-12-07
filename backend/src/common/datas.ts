/** Fuso horário da loja: as datas de pedido e relatórios seguem o horário local. */
export const FUSO = 'America/Recife';

/** Data de hoje no fuso da loja, no formato AAAA-MM-DD. */
export const hoje = () =>
  new Date().toLocaleDateString('sv-SE', { timeZone: FUSO });

/** true se a string está no formato AAAA-MM-DD e é uma data que existe. */
export function dataValida(valor: string | undefined): valor is string {
  if (!valor || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const d = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === valor;
}

/** Soma (ou subtrai) dias de uma data AAAA-MM-DD. */
export function somarDias(data: string, dias: number): string {
  const d = new Date(`${data}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}
