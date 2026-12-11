import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { Insumo } from './insumo.entity';
import { InsumosController } from './insumos.controller';
import { InsumosService } from './insumos.service';
import { MovimentacaoEstoque } from './movimentacao-estoque.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Insumo, MovimentacaoEstoque]), UsuariosModule],
  controllers: [InsumosController],
  providers: [InsumosService],
  exports: [InsumosService],
})
export class InsumosModule {}