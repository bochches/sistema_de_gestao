import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

export const Papeis = (...papeis: string[]) => SetMetadata('papeis', papeis);

@Injectable()
export class PapeisGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const exigidos = this.reflector.get<string[]>('papeis', ctx.getHandler());
    if (!exigidos || exigidos.length === 0) return true;
    const { user } = ctx.switchToHttp().getRequest();
    if (!user || !exigidos.includes(user.papel)) {
      throw new ForbiddenException({
        codigo: 'SEM_PERMISSAO',
        mensagem: 'Seu perfil não tem permissão para esta ação',
      });
    }
    return true;
  }
}