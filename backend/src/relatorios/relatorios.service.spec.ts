import { Periodo } from './periodo';
import { RelatoriosService } from './relatorios.service';

function montar(respostas: any[][]) {
  const repo = { query: jest.fn() };
  respostas.forEach((r) => repo.query.mockResolvedValueOnce(r));
  return { service: new RelatoriosService(repo as any), repo };
}

describe('RelatoriosService', () => {
  describe('vendas', () => {
    it('soma o período e preenche os dias sem venda com zero', async () => {
      const { service } = montar([
        [
          { data: '2026-12-01', total: '35.50', quantidade: '2' },
          { data: '2026-12-03', total: '10.00', quantidade: '1' },
        ],
        [
          { canal: 'balcao', total: '10.00', quantidade: '1' },
          { canal: 'whatsapp', total: '35.50', quantidade: '2' },
        ],
      ]);

      const r = await service.vendas(Periodo.SEMANA, '2026-12-02');

      expect(r).toMatchObject({
        periodo: 'semana',
        inicio: '2026-11-30',
        fim: '2026-12-06',
        total: '45.50',
        quantidadePedidos: 3,
        ticketMedio: '15.17',
      });
      expect(r.serie).toHaveLength(7);
      expect(r.serie[0]).toEqual({ data: '2026-11-30', total: '0.00', quantidadePedidos: 0 });
      expect(r.serie[1]).toEqual({ data: '2026-12-01', total: '35.50', quantidadePedidos: 2 });
      expect(r.porCanal).toEqual([
        { canal: 'balcao', total: '10.00', quantidadePedidos: 1 },
        { canal: 'whatsapp', total: '35.50', quantidadePedidos: 2 },
      ]);
    });

    it('sem vendas devolve zeros (e ticket médio zero, sem dividir por zero)', async () => {
      const { service } = montar([[], []]);
      const r = await service.vendas(Periodo.DIA, '2026-12-02');
      expect(r).toMatchObject({ total: '0.00', quantidadePedidos: 0, ticketMedio: '0.00' });
      expect(r.serie).toEqual([{ data: '2026-12-02', total: '0.00', quantidadePedidos: 0 }]);
    });

    it('exclui pedidos cancelados na consulta', async () => {
      const { service, repo } = montar([[], []]);
      await service.vendas(Periodo.MES, '2026-12-02');
      for (const [sql, params] of repo.query.mock.calls) {
        expect(sql).toContain('p.status <> $3');
        expect(params).toEqual(['2026-12-01', '2026-12-31', 'cancelado']);
      }
    });
  });

  it('mais vendidos formata números e receita', async () => {
    const { service } = montar([
      [{ id: 't1', nome: 'G', tipo: 'tamanho', quantidade: '4', receita: '80.00' }],
      [{ id: 'e1', nome: 'Morango', tipo: 'adicional', quantidade: '3', receita: '9.00' }],
    ]);
    const r = await service.maisVendidos('2026-12-01', '2026-12-31');
    expect(r.tamanhos).toEqual([{ id: 't1', nome: 'G', tipo: 'tamanho', quantidade: 4, receita: '80.00' }]);
    expect(r.extras[0]).toMatchObject({ nome: 'Morango', quantidade: 3, receita: '9.00' });
  });
});
