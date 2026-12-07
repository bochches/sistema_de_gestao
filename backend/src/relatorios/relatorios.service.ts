import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pedido, StatusPedido } from '../pedidos/pedido.entity';
import { datasEntre, intervaloDoPeriodo, Periodo } from './periodo';

// Valores em dinheiro saem como texto com 2 casas ("35.00"), igual ao resto da API.
const centavos = (v: string | number | null) => Math.round(Number(v ?? 0) * 100);
const emReais = (c: number) => (c / 100).toFixed(2);

type LinhaDia = { data: string; total: string; quantidade: string };
type LinhaCanal = { canal: string; total: string; quantidade: string };
type LinhaRanking = { id: string; nome: string; tipo: string; quantidade: string; receita: string };

/**
 * Regra da H08: pedidos cancelados não entram nas vendas.
 * Todos os outros status contam (o pedido foi feito e será cobrado).
 */
const CANCELADO = StatusPedido.CANCELADO;

@Injectable()
export class RelatoriosService {
  constructor(@InjectRepository(Pedido) private pedidos: Repository<Pedido>) {}

  /** Total vendido e número de pedidos no dia, semana ou mês que contém `data`. */
  async vendas(periodo: Periodo, data: string) {
    const { inicio, fim } = intervaloDoPeriodo(periodo, data);

    const porDia: LinhaDia[] = await this.pedidos.query(
      `SELECT to_char(p.data_dia, 'YYYY-MM-DD') AS data,
              COALESCE(SUM(p.total), 0) AS total,
              COUNT(*) AS quantidade
         FROM pedido p
        WHERE p.data_dia BETWEEN $1 AND $2
          AND p.status <> $3
        GROUP BY p.data_dia`,
      [inicio, fim, CANCELADO],
    );
    const porCanal: LinhaCanal[] = await this.pedidos.query(
      `SELECT p.canal AS canal,
              COALESCE(SUM(p.total), 0) AS total,
              COUNT(*) AS quantidade
         FROM pedido p
        WHERE p.data_dia BETWEEN $1 AND $2
          AND p.status <> $3
        GROUP BY p.canal
        ORDER BY p.canal`,
      [inicio, fim, CANCELADO],
    );

    // série com todos os dias do período, inclusive os sem venda (bom para gráfico)
    const mapa = new Map(porDia.map((l) => [l.data, l]));
    const serie = datasEntre(inicio, fim).map((d) => {
      const l = mapa.get(d);
      return {
        data: d,
        total: emReais(centavos(l?.total ?? 0)),
        quantidadePedidos: Number(l?.quantidade ?? 0),
      };
    });

    const totalCentavos = porDia.reduce((s, l) => s + centavos(l.total), 0);
    const quantidadePedidos = porDia.reduce((s, l) => s + Number(l.quantidade), 0);

    return {
      periodo,
      inicio,
      fim,
      total: emReais(totalCentavos),
      quantidadePedidos,
      ticketMedio: emReais(quantidadePedidos ? Math.round(totalCentavos / quantidadePedidos) : 0),
      serie,
      porCanal: porCanal.map((l) => ({
        canal: l.canal,
        total: emReais(centavos(l.total)),
        quantidadePedidos: Number(l.quantidade),
      })),
    };
  }

  /** Ranking de tamanhos e de complementos/adicionais mais vendidos no intervalo (H12). */
  async maisVendidos(inicio: string, fim: string) {
    const tamanhos: LinhaRanking[] = await this.pedidos.query(
      `SELECT ic.id, ic.nome, ic.tipo,
              SUM(pi.quantidade) AS quantidade,
              SUM(pi.quantidade * pi.preco_unitario) AS receita
         FROM pedido_item pi
         JOIN pedido p ON p.id = pi.pedido_id
         JOIN item_cardapio ic ON ic.id = pi.tamanho_id
        WHERE p.data_dia BETWEEN $1 AND $2
          AND p.status <> $3
        GROUP BY ic.id, ic.nome, ic.tipo
        ORDER BY quantidade DESC, ic.nome ASC`,
      [inicio, fim, CANCELADO],
    );
    // cada extra é contado uma vez por unidade do item em que foi pedido
    const extras: LinhaRanking[] = await this.pedidos.query(
      `SELECT ic.id, ic.nome, ic.tipo,
              SUM(pi.quantidade) AS quantidade,
              SUM(pi.quantidade * e.preco) AS receita
         FROM pedido_item_extra e
         JOIN pedido_item pi ON pi.id = e.pedido_item_id
         JOIN pedido p ON p.id = pi.pedido_id
         JOIN item_cardapio ic ON ic.id = e.item_cardapio_id
        WHERE p.data_dia BETWEEN $1 AND $2
          AND p.status <> $3
        GROUP BY ic.id, ic.nome, ic.tipo
        ORDER BY quantidade DESC, ic.nome ASC`,
      [inicio, fim, CANCELADO],
    );

    const formatar = (l: LinhaRanking) => ({
      id: l.id,
      nome: l.nome,
      tipo: l.tipo,
      quantidade: Number(l.quantidade),
      receita: emReais(centavos(l.receita)),
    });
    return { inicio, fim, tamanhos: tamanhos.map(formatar), extras: extras.map(formatar) };
  }
}
