import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ItemCardapio } from './item-cardapio.entity';
import { ItensCardapioController } from './itens-cardapio.controller';
import { ItensCardapioService } from './itens-cardapio.service';

@Module({
  imports: [TypeOrmModule.forFeature([ItemCardapio])],
  controllers: [ItensCardapioController],
  providers: [ItensCardapioService],
  exports: [ItensCardapioService],
})
export class ItensCardapioModule {}