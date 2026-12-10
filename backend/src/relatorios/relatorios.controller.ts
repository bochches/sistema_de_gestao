import { BadRequestException, Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SessionAuthGuard } from '../auth/session-auth.guard';
import { Papeis, PapeisGuard } from '../auth/papeis';
import { dataValida, hoje } from '../common/datas';
import { Periodo } from './periodo';
import { RelatoriosService } from './relatorios.service';

const MAX_DIAS_RANKING = 366;

const filtroInvalido = (mensagem: string) =>
  new BadRequestException({ codigo: 'FILTRO_INVALIDO', mensagem });

/** Relatórios são só do admin (seção 5.3 do planejamento). */
@ApiTags('relatorios')
@ApiCookieAuth()
@UseGuards(SessionAuthGuard, PapeisGuard)
@Controller('relatorios')
export class RelatoriosController {
  constructor(private service: RelatoriosService) {}

  @Get('vendas')
  @Papeis('admin')
  @ApiQuery({ name: 'periodo', enum: Periodo, required: false, description: 'Padrão: dia' })
  @ApiQuery({ name: 'data', required: false, example: '2026-12-01', description: 'Padrão: hoje' })
  vendas(@Query('periodo') periodo?: string, @Query('data') data?: string) {
    const p = (periodo ?? Periodo.DIA) as Periodo;
    if (!Object.values(Periodo).includes(p)) {
      throw filtroInvalido('periodo deve ser dia, semana ou mes.');
    }
    if (data !== undefined && !dataValida(data)) {
      throw filtroInvalido('data deve ser uma data válida no formato AAAA-MM-DD.');
    }
    return this.service.vendas(p, data ?? hoje());
  }

  @Get('mais-vendidos')
  @Papeis('admin')
  @ApiQuery({ name: 'inicio', required: false, example: '2026-12-01', description: 'Padrão: hoje' })
  @ApiQuery({ name: 'fim', required: false, example: '2026-12-31', description: 'Padrão: inicio' })
  maisVendidos(@Query('inicio') inicio?: string, @Query('fim') fim?: string) {
    if (inicio !== undefined && !dataValida(inicio)) {
      throw filtroInvalido('inicio deve ser uma data válida no formato AAAA-MM-DD.');
    }
    if (fim !== undefined && !dataValida(fim)) {
      throw filtroInvalido('fim deve ser uma data válida no formato AAAA-MM-DD.');
    }
    const i = inicio ?? hoje();
    const f = fim ?? i;
    if (f < i) throw filtroInvalido('fim não pode ser anterior a inicio.');
    const dias = (Date.parse(f) - Date.parse(i)) / 86_400_000 + 1;
    if (dias > MAX_DIAS_RANKING) {
      throw filtroInvalido(`O intervalo pode ter no máximo ${MAX_DIAS_RANKING} dias.`);
    }
    return this.service.maisVendidos(i, f);
  }
}
