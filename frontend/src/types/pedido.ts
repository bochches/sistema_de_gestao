/**
 * Tipos que espelham o que a API devolve em GET /pedidos
 * (backend/src/pedidos/pedido.entity.ts e entidades relacionadas).
 * Valores em dinheiro chegam como texto (ex.: "15.00") porque o banco usa decimal.
 */
export type StatusPedido = 'recebido' | 'em_preparacao' | 'pronto' | 'entregue' | 'cancelado'
export type CanalPedido = 'balcao' | 'whatsapp' | 'instagram'
export type TipoPedido = 'retirada' | 'entrega'
export type TipoItemCardapio = 'tamanho' | 'complemento' | 'adicional'

export interface ItemCardapio {
  id: string
  nome: string
  tipo: TipoItemCardapio
  preco: string
  ativo: boolean
}

export interface PedidoItemExtra {
  id: string
  preco: string
  itemCardapio: ItemCardapio
}

export interface PedidoItem {
  id: string
  quantidade: number
  precoUnitario: string
  tamanho: ItemCardapio
  extras: PedidoItemExtra[]
}

export interface Pedido {
  id: string
  dataDia: string // AAAA-MM-DD
  numeroDia: number // posição na fila do dia
  clienteNome: string
  canal: CanalPedido
  tipo: TipoPedido
  endereco: string | null
  status: StatusPedido
  total: string
  itens: PedidoItem[]
  criadoEm: string
  atualizadoEm: string
}
