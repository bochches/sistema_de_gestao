import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PapeisGuard } from './papeis';

function contexto(exigidos: string[] | undefined, papel?: string) {
  const reflector = { get: jest.fn().mockReturnValue(exigidos) } as unknown as Reflector;
  const ctx: any = {
    getHandler: () => null,
    switchToHttp: () => ({ getRequest: () => ({ user: papel ? { papel } : undefined }) }),
  };
  return { guard: new PapeisGuard(reflector), ctx };
}

describe('PapeisGuard', () => {
  it('rota sem papéis exigidos é liberada', () => {
    const { guard, ctx } = contexto(undefined, 'entregador');
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('libera papel permitido', () => {
    const { guard, ctx } = contexto(['admin', 'funcionario'], 'funcionario');
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it.each([['funcionario'], ['entregador'], [undefined]])('bloqueia papel %s em rota de admin', (papel) => {
    const { guard, ctx } = contexto(['admin'], papel);
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });
});
