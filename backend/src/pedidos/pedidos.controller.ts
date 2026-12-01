import {
  BadRequestException, Body, Controller, Get, HttpCode, Param, ParseUUIDPipe,
  Patch, Post, Query, Req, Res, UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { Papeis, PapeisGuard } from '../auth/papeis';
import { AtualizarStatusDto } from './dto/atualizar-status.dto';
import { CriarPedidoDto } from './dto/criar-pedido.dto';
import { StatusPedido, TipoPedido } from './pedido.entity';
import { PedidosService } from './pedidos.service';

@ApiTags('pedidos')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), PapeisGuard)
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
  listar(
    @Query('data') data?: string,
    @Query('status') status?: StatusPedido,
    @Query('tipo') tipo?: TipoPedido,
  ) {
    if (data && !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
      throw new BadRequestException({ codigo: 'FILTRO_INVALIDO', mensagem: 'data deve estar no formato AAAA-MM-DD.' });
    }
    if (status && !Object.values(StatusPedido).includes(status)) {
      throw new BadRequestException({ codigo: 'FILTRO_INVALIDO', mensagem: 'status inválido.' });
    }
    if (tipo && !Object.values(TipoPedido).includes(tipo)) {
      throw new BadRequestException({ codigo: 'FILTRO_INVALIDO', mensagem: 'tipo inválido.' });
    }
    return this.service.listar({ data, status, tipo });
  }

  @Get(':id')
  @Papeis('admin', 'funcionario')
  buscar(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.buscarOuFalhar(id);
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
}