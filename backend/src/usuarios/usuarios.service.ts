import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './usuario.entity';

@Injectable()
export class UsuariosService {
  constructor(@InjectRepository(Usuario) private repo: Repository<Usuario>) {}

  buscarPorEmailComSenha(email: string) {
    return this.repo
      .createQueryBuilder('u')
      .addSelect('u.senhaHash')
      .where('u.email = :email', { email })
      .getOne();
  }

  async buscarPorId(id: string) {
    return this.repo.findOne({ where: { id } });
  }
  
}