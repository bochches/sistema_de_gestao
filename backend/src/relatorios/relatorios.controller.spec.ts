import { BadRequestException } from '@nestjs/common';
import { hoje } from '../common/datas';
import { RelatoriosController } from './relatorios.controller';

describe('RelatoriosController (validação dos filtros)', () => {
  const service = { vendas: jest.fn(), maisVendidos: jest.fn() };
  const controller = new RelatoriosController(service as any);
  beforeEach(() => jest.clearAllMocks());

  it('sem filtros usa período dia e data de hoje', () => {
    void controller.vendas();
    expect(service.vendas).toHaveBeenCalledWith('dia', hoje());
  });

  it.each([
    ['ano', undefined],
    ['dia', '2026-02-30'],
    ['semana', '02/12/2026'],
  ])('vendas(periodo=%s, data=%s) gera 400', (periodo, data) => {
    expect(() => controller.vendas(periodo, data)).toThrow(BadRequestException);
  });

  it('mais-vendidos recusa fim antes do início', () => {
    expect(() => controller.maisVendidos('2026-12-10', '2026-12-01')).toThrow(BadRequestException);
  });

  it('mais-vendidos recusa intervalo maior que um ano', () => {
    expect(() => controller.maisVendidos('2025-01-01', '2026-12-31')).toThrow(BadRequestException);
  });

  it('mais-vendidos com só o início usa o mesmo dia como fim', () => {
    void controller.maisVendidos('2026-12-01');
    expect(service.maisVendidos).toHaveBeenCalledWith('2026-12-01', '2026-12-01');
  });
});
