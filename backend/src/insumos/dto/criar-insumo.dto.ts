import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export const UNIDADES = ['kg', 'g', 'L', 'ml', 'un'] as const;
export const QUANTIDADE_MAXIMA = 999_999_999; // cabe em numeric(12,3)

export class CriarInsumoDto {
  @ApiProperty({ example: 'Granola' })
  @IsString()
  @IsNotEmpty()
  nome: string;

  @ApiProperty({ enum: UNIDADES, example: 'kg' })
  @IsIn(UNIDADES)
  unidade: string;

  @ApiPropertyOptional({
    example: 5,
    description: 'Saldo inicial. Se maior que zero, gera uma movimentação de entrada.',
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0)
  @Max(QUANTIDADE_MAXIMA)
  quantidadeAtual?: number;

  @ApiProperty({ example: 2, description: 'Abaixo ou igual a este valor o insumo entra nos alertas' })
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0)
  @Max(QUANTIDADE_MAXIMA)
  quantidadeMinima: number;
}
