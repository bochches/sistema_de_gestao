import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { UsuariosService } from '../usuarios/usuarios.service';

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(private readonly usuarios: UsuariosService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const userId = req.session?.userId;
    if (!userId) throw new UnauthorizedException();

    const usuario = await this.usuarios.buscarPorId(userId);
    if (!usuario) throw new UnauthorizedException();

    req.user = usuario; // o guard de papéis continua lendo req.user
    return true;
  }
}