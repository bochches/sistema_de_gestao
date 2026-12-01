import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { StatusPedido } from '../pedido.entity';

export class AtualizarStatusDto {
  @ApiProperty({ enum: StatusPedido })
  @IsEnum(StatusPedido)
  status: StatusPedido;
}