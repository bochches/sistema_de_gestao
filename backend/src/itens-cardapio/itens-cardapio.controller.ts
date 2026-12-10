import {
  Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SessionAuthGuard } from '../auth/session-auth.guard';
import { Papeis, PapeisGuard } from '../auth/papeis';
import { AtualizarItemDto } from './dto/atualizar-item.dto';
import { CriarItemDto } from './dto/criar-item.dto';
import { TipoItem } from './item-cardapio.entity';
import { ItensCardapioService } from './itens-cardapio.service';

@ApiTags('itens-cardapio')
@ApiCookieAuth()
@UseGuards(SessionAuthGuard, PapeisGuard)
@Controller('itens-cardapio')
export class ItensCardapioController {
  constructor(private service: ItensCardapioService) {}

  @Get()
  @ApiQuery({ name: 'tipo', enum: TipoItem, required: false })
  @ApiQuery({ name: 'ativo', type: Boolean, required: false })
  listar(@Query('tipo') tipo?: TipoItem, @Query('ativo') ativo?: string) {
    return this.service.listar(tipo, ativo === undefined ? undefined : ativo === 'true');
  }

  @Post()
  @Papeis('admin')
  criar(@Body() dto: CriarItemDto) {
    return this.service.criar(dto);
  }

  @Patch(':id')
  @Papeis('admin')
  atualizar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AtualizarItemDto) {
    return this.service.atualizar(id, dto);
  }

  @Delete(':id')
  @Papeis('admin')
  @HttpCode(204)
  desativar(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.desativar(id);
  }
}