import { BadRequestException } from '@nestjs/common';
import { StatusPedido } from './pedido.entity';
import { PedidosController } from './pedidos.controller';

describe('PedidosController (validação dos filtros da fila)', () => {
  const service = { listar: jest.fn(), mudarStatus: jest.fn() };
  const controller = new PedidosController(service as any);
  beforeEach(() => jest.clearAllMocks());

  it('repassa os filtros válidos', () => {
    void controller.listar('2026-12-01', StatusPedido.PRONTO, undefined, 'true');
    expect(service.listar).toHaveBeenCalledWith({
      data: '2026-12-01',
      status: 'pronto',
      tipo: undefined,
      ativos: true,
    });
  });

  it.each([
    ['2026-02-31', undefined, undefined, undefined],
    [undefined, 'pago', undefined, undefined],
    [undefined, undefined, 'delivery', undefined],
    [undefined, undefined, undefined, 'sim'],
  ])('filtro inválido gera 400 (%s, %s, %s, %s)', (data, status, tipo, ativos) => {
    expect(() => controller.listar(data, status as any, tipo as any, ativos)).toThrow(
      BadRequestException,
    );
  });

  it('DELETE cancela o pedido em vez de apagar', async () => {
    await controller.cancelar('id-1', { user: { id: 'u1' } });
    expect(service.mudarStatus).toHaveBeenCalledWith('id-1', StatusPedido.CANCELADO, 'u1');
  });
});
