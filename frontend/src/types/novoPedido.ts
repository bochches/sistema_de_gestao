import type { ItemCardapio } from './pedido'

/**
 * Item que está sendo montado na tela, antes de enviar o pedido.
 * Guardamos o item de cardápio inteiro (com nome e preço) para mostrar o resumo.
 */
export interface ItemNoCarrinho {
  chave: string // identificador só da tela, para a lista do React
  tamanho: ItemCardapio
  extras: ItemCardapio[] // complementos e adicionais
  quantidade: number
}
