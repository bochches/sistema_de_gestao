import type { CanalPedido, StatusPedido, TipoPedido } from '../types/pedido'

/** Nome de cada status para mostrar na tela (a API usa os valores sem acento). */
export const nomeStatus: Record<StatusPedido, string> = {
  recebido: 'Recebido',
  em_preparacao: 'Em preparação',
  pronto: 'Pronto',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
}

/** Nome de cada canal de atendimento para mostrar na tela. */
export const nomeCanal: Record<CanalPedido, string> = {
  balcao: 'Balcão',
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
}

/** Nome de cada tipo de pedido para mostrar na tela. */
export const nomeTipo: Record<TipoPedido, string> = {
  retirada: 'Retirada',
  entrega: 'Entrega',
}
