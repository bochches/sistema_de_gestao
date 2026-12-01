import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';
import { TipoItem } from '../item-cardapio.entity';

export class CriarItemDto {
  @ApiProperty({ example: 'Morango' }) @IsString() @IsNotEmpty() nome: string;
  @ApiProperty({ enum: TipoItem }) @IsEnum(TipoItem) tipo: TipoItem;
  @ApiProperty({ example: 3 }) @IsNumber({ maxDecimalPlaces: 2 }) @Min(0) preco: number;
}