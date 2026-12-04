import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray, IsEnum, IsNotEmpty, IsOptional, IsString, ValidateNested,
} from 'class-validator';
import { Canal, TipoPedido } from '../pedido.entity';
import { ItemPedidoDto } from './criar-pedido.dto';

/**
 * Edição de um pedido que ainda está com status "recebido".
 * Todos os campos são opcionais; se `itens` vier, substitui todos os itens
 * do pedido e o total é recalculado com os preços atuais do cardápio.
 */
export class AtualizarPedidoDto {
  @ApiPropertyOptional({ example: 'Maria' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  clienteNome?: string;

  @ApiPropertyOptional({ enum: Canal })
  @IsOptional()
  @IsEnum(Canal)
  canal?: Canal;

  @ApiPropertyOptional({ enum: TipoPedido })
  @IsOptional()
  @IsEnum(TipoPedido)
  tipo?: TipoPedido;

  @ApiPropertyOptional({ description: 'Obrigatório quando tipo = entrega' })
  @IsOptional()
  @IsString()
  endereco?: string;

  @ApiPropertyOptional({ type: [ItemPedidoDto], description: 'Substitui todos os itens do pedido' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemPedidoDto)
  itens?: ItemPedidoDto[];
}
