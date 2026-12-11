import {
  BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe,
  Patch, Post, Query, Req, UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SessionAuthGuard } from '../auth/session-auth.guard';
import { Papeis, PapeisGuard } from '../auth/papeis';
import { AtualizarInsumoDto } from './dto/atualizar-insumo.dto';
import { CriarInsumoDto } from './dto/criar-insumo.dto';
import { CriarMovimentacaoDto } from './dto/criar-movimentacao.dto';
import { InsumosService } from './insumos.service';

/** Estoque é só do admin (seção 5.3 do planejamento). */
@ApiTags('insumos')
@ApiCookieAuth()
@UseGuards(SessionAuthGuard, PapeisGuard)
@Controller('insumos')
export class InsumosController {
  constructor(private service: InsumosService) {}

  @Get()
  @Papeis('admin')
  @ApiQuery({ name: 'ativo', type: Boolean, required: false })
  listar(@Query('ativo') ativo?: string) {
    if (ativo !== undefined && ativo !== 'true' && ativo !== 'false') {
      throw new BadRequestException({
        codigo: 'FILTRO_INVALIDO',
        mensagem: 'ativo deve ser true ou false.',
      });
    }
    return this.service.listar(ativo === undefined ? undefined : ativo === 'true');
  }

  // precisa vir antes de GET :id
  @Get('alertas')
  @Papeis('admin')
  alertas() {
    return this.service.alertas();
  }

  @Get(':id')
  @Papeis('admin')
  buscar(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.buscar(id);
  }

  @Post()
  @Papeis('admin')
  criar(@Body() dto: CriarInsumoDto, @Req() req: any) {
    return this.service.criar(dto, req.user.id);
  }

  @Patch(':id')
  @Papeis('admin')
  atualizar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AtualizarInsumoDto) {
    return this.service.atualizar(id, dto);
  }

  @Delete(':id')
  @Papeis('admin')
  @HttpCode(204)
  async desativar(@Param('id', ParseUUIDPipe) id: string) {
    await this.service.desativar(id);
  }

  @Get(':id/movimentacoes')
  @Papeis('admin')
  movimentacoes(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.listarMovimentacoes(id);
  }

  @Post(':id/movimentacoes')
  @Papeis('admin')
  movimentar(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CriarMovimentacaoDto,
    @Req() req: any,
  ) {
    return this.service.movimentar(id, dto, req.user.id);
  }
}
