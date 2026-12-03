import type { StatusPedido } from '../types/pedido'

/** Nome de cada status para mostrar na tela (a API usa os valores sem acento). */
export const nomeStatus: Record<StatusPedido, string> = {
  recebido: 'Recebido',
  em_preparacao: 'Em preparação',
  pronto: 'Pronto',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
}
