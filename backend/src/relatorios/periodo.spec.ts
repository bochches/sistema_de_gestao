import { datasEntre, intervaloDoPeriodo, Periodo } from './periodo';

describe('intervaloDoPeriodo', () => {
  it('dia é só a própria data', () => {
    expect(intervaloDoPeriodo(Periodo.DIA, '2026-12-02')).toEqual({
      inicio: '2026-12-02',
      fim: '2026-12-02',
    });
  });

  it.each([
    ['2026-11-30', '2026-11-30', '2026-12-06'], // segunda-feira
    ['2026-12-02', '2026-11-30', '2026-12-06'], // quarta
    ['2026-12-06', '2026-11-30', '2026-12-06'], // domingo fecha a semana
    ['2027-01-01', '2026-12-28', '2027-01-03'], // semana que vira o ano
  ])('semana de %s vai de %s a %s', (data, inicio, fim) => {
    expect(intervaloDoPeriodo(Periodo.SEMANA, data)).toEqual({ inicio, fim });
  });

  it.each([
    ['2026-12-15', '2026-12-01', '2026-12-31'],
    ['2026-02-10', '2026-02-01', '2026-02-28'],
    ['2028-02-10', '2028-02-01', '2028-02-29'], // bissexto
    ['2026-04-30', '2026-04-01', '2026-04-30'],
  ])('mês de %s vai de %s a %s', (data, inicio, fim) => {
    expect(intervaloDoPeriodo(Periodo.MES, data)).toEqual({ inicio, fim });
  });
});

describe('datasEntre', () => {
  it('inclui início e fim', () => {
    expect(datasEntre('2026-12-30', '2027-01-02')).toEqual([
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ]);
  });

  it('semana tem 7 dias e mês de dezembro tem 31', () => {
    const s = intervaloDoPeriodo(Periodo.SEMANA, '2026-12-02');
    const m = intervaloDoPeriodo(Periodo.MES, '2026-12-02');
    expect(datasEntre(s.inicio, s.fim)).toHaveLength(7);
    expect(datasEntre(m.inicio, m.fim)).toHaveLength(31);
  });
});
