import type { CanalPedido, ItemCardapio, TipoPedido } from './pedido'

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

/** Corpo de POST /pedidos (backend/src/pedidos/dto/criar-pedido.dto.ts). */
export interface NovoPedidoApi {
  id: string // UUID gerado no navegador
  clienteNome: string
  canal: CanalPedido
  tipo: TipoPedido
  endereco?: string // só na entrega
  itens: { tamanhoId: string; quantidade: number; extras?: string[] }[]
}

/** Dados do cliente e da entrega preenchidos na tela (critério H03). */
export interface DadosCliente {
  clienteNome: string
  canal: CanalPedido
  tipo: TipoPedido
  endereco: string
}
