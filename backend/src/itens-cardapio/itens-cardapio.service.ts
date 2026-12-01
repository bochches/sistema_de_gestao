import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AtualizarItemDto } from './dto/atualizar-item.dto';
import { CriarItemDto } from './dto/criar-item.dto';
import { ItemCardapio, TipoItem } from './item-cardapio.entity';

@Injectable()
export class ItensCardapioService {
  constructor(@InjectRepository(ItemCardapio) private repo: Repository<ItemCardapio>) {}

  listar(tipo?: TipoItem, ativo?: boolean) {
    const where: any = {};
    if (tipo) where.tipo = tipo;
    if (ativo !== undefined) where.ativo = ativo;
    return this.repo.find({ where, order: { tipo: 'ASC', nome: 'ASC' } });
  }

  async criar(dto: CriarItemDto) {
    const existe = await this.repo.findOneBy({ nome: dto.nome, tipo: dto.tipo });
    if (existe) {
      throw new ConflictException({
        codigo: 'ITEM_DUPLICADO',
        mensagem: `Já existe um item "${dto.nome}" do tipo ${dto.tipo}`,
      });
    }
    return this.repo.save(this.repo.create({ ...dto, preco: dto.preco.toFixed(2) }));
  }

  async atualizar(id: string, dto: AtualizarItemDto) {
    const item = await this.buscar(id);
    if (dto.nome !== undefined && dto.nome !== item.nome) {
      const outro = await this.repo.findOneBy({ nome: dto.nome, tipo: item.tipo });
      if (outro) {
        throw new ConflictException({
          codigo: 'ITEM_DUPLICADO',
          mensagem: `Já existe um item "${dto.nome}" do tipo ${item.tipo}`,
        });
      }
      item.nome = dto.nome;
    }
    if (dto.preco !== undefined) item.preco = dto.preco.toFixed(2);
    if (dto.ativo !== undefined) item.ativo = dto.ativo;
    return this.repo.save(item);
  }

  async desativar(id: string) {
    const item = await this.buscar(id);
    item.ativo = false;
    await this.repo.save(item);
  }

  private async buscar(id: string) {
    const item = await this.repo.findOneBy({ id });
    if (!item) {
      throw new NotFoundException({ codigo: 'ITEM_NAO_ENCONTRADO', mensagem: 'Item não encontrado' });
    }
    return item;
  }
}