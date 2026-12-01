import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class AtualizarItemDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @IsNotEmpty() nome?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber({ maxDecimalPlaces: 2 }) @Min(0) preco?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() ativo?: boolean;
}