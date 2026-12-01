import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray, IsEnum, IsInt, IsNotEmpty, IsOptional,
  IsString, IsUUID, ValidateNested,
} from 'class-validator';
import { Canal, TipoPedido } from '../pedido.entity';

export class ItemPedidoDto {
  @ApiProperty({ description: 'ID do item de cardápio do tipo tamanho (P, M ou G)' })
  @IsUUID()
  tamanhoId: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  quantidade: number;

  @ApiPropertyOptional({
    type: [String],
    description: 'IDs de complementos e adicionais deste item',
  })
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  extras?: string[];
}

export class CriarPedidoDto {
  @ApiProperty({ description: 'UUID gerado pelo app (garante que reenvio não duplica)' })
  @IsUUID()
  id: string;

  @ApiProperty({ example: 'Maria' })
  @IsString()
  @IsNotEmpty()
  clienteNome: string;

  @ApiProperty({ enum: Canal })
  @IsEnum(Canal)
  canal: Canal;

  @ApiProperty({ enum: TipoPedido })
  @IsEnum(TipoPedido)
  tipo: TipoPedido;

  @ApiPropertyOptional({ description: 'Obrigatório quando tipo = entrega' })
  @IsOptional()
  @IsString()
  endereco?: string;

  @ApiProperty({ type: [ItemPedidoDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemPedidoDto)
  itens: ItemPedidoDto[];
}