import { dataValida, hoje, somarDias } from './datas';

describe('datas', () => {
  it.each([
    ['2026-12-01', true],
    ['2028-02-29', true], // ano bissexto
    ['2026-02-29', false],
    ['2026-13-01', false],
    ['2026-1-1', false],
    ['01/12/2026', false],
    ['', false],
    [undefined, false],
  ])('dataValida(%s) = %s', (valor, esperado) => {
    expect(dataValida(valor as any)).toBe(esperado);
  });

  it('somarDias atravessa mês e ano', () => {
    expect(somarDias('2026-12-31', 1)).toBe('2027-01-01');
    expect(somarDias('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('hoje usa o formato AAAA-MM-DD', () => {
    expect(dataValida(hoje())).toBe(true);
  });
});
