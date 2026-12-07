import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { FiltroErros } from './filtro-erros';

function executar(erro: unknown) {
  const res: any = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  const host: any = { switchToHttp: () => ({ getResponse: () => res }) };
  new FiltroErros().catch(erro, host);
  return { status: res.status.mock.calls[0][0], corpo: res.json.mock.calls[0][0] };
}

describe('FiltroErros (formato padrão de erro)', () => {
  it('mantém código e mensagem definidos pela regra de negócio', () => {
    const r = executar(new ConflictException({ codigo: 'TRANSICAO_INVALIDA', mensagem: 'x' }));
    expect(r).toEqual({
      status: 409,
      corpo: { erro: { codigo: 'TRANSICAO_INVALIDA', mensagem: 'x', detalhes: [] } },
    });
  });

  it('erros de validação viram REQUISICAO_INVALIDA com os detalhes', () => {
    const r = executar(new BadRequestException(['nome should not be empty']));
    expect(r.status).toBe(400);
    expect(r.corpo.erro).toEqual({
      codigo: 'REQUISICAO_INVALIDA',
      mensagem: 'Dados inválidos',
      detalhes: ['nome should not be empty'],
    });
  });

  it('erro sem código recebe um código genérico', () => {
    const r = executar(new NotFoundException('Cannot GET /x'));
    expect(r.status).toBe(404);
    expect(r.corpo.erro.codigo).toBe('ERRO');
  });

  it('erro inesperado vira 500 sem vazar detalhes internos', () => {
    const r = executar(new Error('senha do banco: 123'));
    expect(r).toEqual({
      status: 500,
      corpo: { erro: { codigo: 'ERRO_INTERNO', mensagem: 'Erro inesperado', detalhes: [] } },
    });
  });
});
