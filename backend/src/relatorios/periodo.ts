import { somarDias } from '../common/datas';

export enum Periodo {
  DIA = 'dia',
  SEMANA = 'semana',
  MES = 'mes',
}

/**
 * Intervalo de datas (inclusivo) que contém `data`.
 * - dia: só a própria data
 * - semana: segunda a domingo
 * - mes: do dia 1 ao último dia do mês
 */
export function intervaloDoPeriodo(periodo: Periodo, data: string) {
  if (periodo === Periodo.DIA) return { inicio: data, fim: data };
  if (periodo === Periodo.SEMANA) {
    const diaDaSemana = new Date(`${data}T00:00:00Z`).getUTCDay(); // 0 = domingo
    const inicio = somarDias(data, -((diaDaSemana + 6) % 7));
    return { inicio, fim: somarDias(inicio, 6) };
  }
  const [ano, mes] = data.split('-').map(Number);
  const ultimoDia = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  const mm = String(mes).padStart(2, '0');
  return { inicio: `${ano}-${mm}-01`, fim: `${ano}-${mm}-${String(ultimoDia).padStart(2, '0')}` };
}

/** Todas as datas de `inicio` a `fim` (inclusivo). */
export function datasEntre(inicio: string, fim: string): string[] {
  const datas: string[] = [];
  for (let d = inicio; d <= fim; d = somarDias(d, 1)) datas.push(d);
  return datas;
}
