import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UsuariosService } from '../usuarios/usuarios.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(private usuarios: UsuariosService) {}

  async validarCredenciais(dto: LoginDto) {
    const u = await this.usuarios.buscarPorEmailComSenha(dto.email);
    if (!u || !u.ativo || !(await bcrypt.compare(dto.senha, u.senhaHash))) {
      throw new UnauthorizedException({
        codigo: 'CREDENCIAIS_INVALIDAS',
        mensagem: 'E-mail ou senha inválidos',
      });
    }
    return u;
  }
}