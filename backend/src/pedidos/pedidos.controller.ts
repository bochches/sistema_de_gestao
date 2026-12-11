import {
  BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe,
  Patch, Post, Query, Req, Res, UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SessionAuthGuard } from '../auth/session-auth.guard';
import type { Response } from 'express';
import { Papeis, PapeisGuard } from '../auth/papeis';
import { dataValida } from '../common/datas';
import { AtualizarPedidoDto } from './dto/atualizar-pedido.dto';
import { AtualizarStatusDto } from './dto/atualizar-status.dto';
import { CriarPedidoDto } from './dto/criar-pedido.dto';
import { StatusPedido, TipoPedido } from './pedido.entity';
import { PedidosService } from './pedidos.service';

const filtroInvalido = (mensagem: string) =>
  new BadRequestException({ codigo: 'FILTRO_INVALIDO', mensagem });

@ApiTags('pedidos')
@ApiCookieAuth()
@UseGuards(SessionAuthGuard, PapeisGuard)
@Controller('pedidos')
export class PedidosController {
  constructor(private service: PedidosService) {}

  @Post()
  @Papeis('admin', 'funcionario')
  async criar(
    @Body() dto: CriarPedidoDto,
    @Req() req: any,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { pedido, criado } = await this.service.criar(dto, req.user.id);
    res.status(criado ? 201 : 200); // 201 = criado agora, 200 = reenvio do mesmo pedido
    return pedido;
  }

  @Get()
  @Papeis('admin', 'funcionario')
  @ApiQuery({ name: 'data', required: false, example: '2026-12-01' })
  @ApiQuery({ name: 'status', enum: StatusPedido, required: false })
  @ApiQuery({ name: 'tipo', enum: TipoPedido, required: false })
  @ApiQuery({
    name: 'ativos',
    type: Boolean,
    required: false,
    description: 'true = só a fila ativa (sem entregues e cancelados)',
  })
  listar(
    @Query('data') data?: string,
    @Query('status') status?: StatusPedido,
    @Query('tipo') tipo?: TipoPedido,
    @Query('ativos') ativos?: string,
  ) {
    if (data !== undefined && !dataValida(data)) {
      throw filtroInvalido('data deve ser uma data válida no formato AAAA-MM-DD.');
    }
    if (status && !Object.values(StatusPedido).includes(status)) {
      throw filtroInvalido('status inválido.');
    }
    if (tipo && !Object.values(TipoPedido).includes(tipo)) {
      throw filtroInvalido('tipo inválido.');
    }
    if (ativos !== undefined && ativos !== 'true' && ativos !== 'false') {
      throw filtroInvalido('ativos deve ser true ou false.');
    }
    return this.service.listar({ data, status, tipo, ativos: ativos === 'true' });
  }

  @Get(':id')
  @Papeis('admin', 'funcionario')
  buscar(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.buscarOuFalhar(id);
  }

  @Get(':id/historico')
  @Papeis('admin', 'funcionario')
  historico(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.historico(id);
  }

  @Patch(':id')
  @Papeis('admin', 'funcionario')
  atualizar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AtualizarPedidoDto) {
    return this.service.atualizar(id, dto);
  }

  @Patch(':id/status')
  @Papeis('admin', 'funcionario')
  @HttpCode(200)
  mudarStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AtualizarStatusDto,
    @Req() req: any,
  ) {
    return this.service.mudarStatus(id, dto.status, req.user.id);
  }

  /** Pedido não é apagado: DELETE cancela (fica no histórico e fora das vendas). */
  @Delete(':id')
  @Papeis('admin', 'funcionario')
  @HttpCode(204)
  async cancelar(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    await this.service.mudarStatus(id, StatusPedido.CANCELADO, req.user.id);
  }
}
