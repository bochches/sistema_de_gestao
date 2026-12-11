import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { ItemCardapio } from './item-cardapio.entity';
import { ItensCardapioController } from './itens-cardapio.controller';
import { ItensCardapioService } from './itens-cardapio.service';

@Module({
  imports: [TypeOrmModule.forFeature([ItemCardapio]), UsuariosModule],
  controllers: [ItensCardapioController],
  providers: [ItensCardapioService],
  exports: [ItensCardapioService],
})
export class ItensCardapioModule {}