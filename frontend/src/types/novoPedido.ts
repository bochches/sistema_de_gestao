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

/**
 * Pedido que não conseguiu ser enviado por falta de conexão e ficou guardado
 * no aparelho (IndexedDB) até a API confirmar o recebimento (critério H09).
 * Guarda só o necessário para reenviar e para mostrar na tela: nada de token ou senha.
 */
export interface PedidoPendente {
  id: string // o mesmo UUID do pedido: reenviar não duplica
  corpo: NovoPedidoApi // exatamente o que será enviado para POST /pedidos
  guardadoEm: string // data/hora ISO; define a ordem de envio
  descricao: string // ex.: "1× Açaí G (Granola, Morango)"
  totalEstimado: number // em centavos; o valor oficial é calculado pela API
  /** Preenchido quando a API RECUSOU o pedido (ex.: item desativado). Não é reenviado sozinho. */
  recusadoPelaApi?: string
}

/** Dados do cliente e da entrega preenchidos na tela (critério H03). */
export interface DadosCliente {
  clienteNome: string
  canal: CanalPedido
  tipo: TipoPedido
  endereco: string
}
