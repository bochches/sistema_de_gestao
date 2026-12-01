import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsuariosService } from '../usuarios/usuarios.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(private usuarios: UsuariosService, private jwt: JwtService) {}

  async login(dto: LoginDto) {
    const u = await this.usuarios.buscarPorEmailComSenha(dto.email);
    if (!u || !u.ativo || !(await bcrypt.compare(dto.senha, u.senhaHash))) {
      throw new UnauthorizedException({
        codigo: 'CREDENCIAIS_INVALIDAS',
        mensagem: 'E-mail ou senha inválidos',
      });
    }
    const token = await this.jwt.signAsync({ sub: u.id, email: u.email, papel: u.papel });
    return { token, usuario: { id: u.id, nome: u.nome, email: u.email, papel: u.papel } };
  }
}