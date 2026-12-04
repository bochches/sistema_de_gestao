import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsUUID, Max, Min, NotEquals } from 'class-validator';
import { TipoMovimentacao } from '../movimentacao-estoque.entity';
import { QUANTIDADE_MAXIMA } from './criar-insumo.dto';

export class CriarMovimentacaoDto {
  @ApiProperty({ enum: TipoMovimentacao })
  @IsEnum(TipoMovimentacao)
  tipo: TipoMovimentacao;

  @ApiProperty({
    example: 2.5,
    description:
      'entrada e saida: valor positivo. ajuste: diferença com sinal (+ soma, - subtrai), ex.: -0.5 após uma contagem.',
  })
  @IsNumber({ maxDecimalPlaces: 3 })
  @NotEquals(0)
  @Min(-QUANTIDADE_MAXIMA)
  @Max(QUANTIDADE_MAXIMA)
  quantidade: number;

  @ApiPropertyOptional({ description: 'Pedido relacionado (opcional, ex.: saída para um pedido)' })
  @IsOptional()
  @IsUUID()
  pedidoId?: string;
}
