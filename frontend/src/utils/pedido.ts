import type { ItemNoCarrinho } from '../types/novoPedido'
import type { ItemCardapio } from '../types/pedido'
import { emCentavos } from './dinheiro'

/** Preço de UMA unidade: tamanho + todos os complementos e adicionais escolhidos. */
export function precoUnitario(tamanho: ItemCardapio, extras: ItemCardapio[]): number {
  return emCentavos(tamanho.preco) + extras.reduce((soma, e) => soma + emCentavos(e.preco), 0)
}

/** Subtotal de um item do carrinho (preço unitário × quantidade), em centavos. */
export function subtotal(item: ItemNoCarrinho): number {
  return precoUnitario(item.tamanho, item.extras) * item.quantidade
}

/**
 * Total do pedido, em centavos. É uma PRÉVIA: o valor oficial é calculado
 * pelo back-end com os preços do cardápio no momento do envio (critério H03).
 */
export function totalCarrinho(itens: ItemNoCarrinho[]): number {
  return itens.reduce((soma, item) => soma + subtotal(item), 0)
}
