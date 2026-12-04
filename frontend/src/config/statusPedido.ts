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

/**
 * Próxima etapa de cada status e o texto do botão que leva até ela.
 * Mesma ordem que o back-end aceita (TRANSICOES em backend/src/pedidos/pedidos.service.ts).
 * Entregue e cancelado não têm próxima etapa.
 */
export const proximaEtapa: Partial<Record<StatusPedido, { status: StatusPedido; rotulo: string }>> = {
  recebido: { status: 'em_preparacao', rotulo: 'Iniciar preparo' },
  em_preparacao: { status: 'pronto', rotulo: 'Marcar pronto' },
  pronto: { status: 'entregue', rotulo: 'Marcar entregue' },
}

/** Só dá para cancelar enquanto o pedido não foi entregue (nem já cancelado). */
export function podeCancelar(status: StatusPedido): boolean {
  return status !== 'entregue' && status !== 'cancelado'
}
