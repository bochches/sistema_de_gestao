import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean, IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min,
} from 'class-validator';
import { QUANTIDADE_MAXIMA, UNIDADES } from './criar-insumo.dto';

/** O saldo (quantidadeAtual) não é editável aqui: muda só por movimentação. */
export class AtualizarInsumoDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @IsNotEmpty() nome?: string;

  @ApiPropertyOptional({ enum: UNIDADES }) @IsOptional() @IsIn(UNIDADES) unidade?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0)
  @Max(QUANTIDADE_MAXIMA)
  quantidadeMinima?: number;

  @ApiPropertyOptional() @IsOptional() @IsBoolean() ativo?: boolean;
}
