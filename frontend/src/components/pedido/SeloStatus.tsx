import { nomeStatus } from '../../config/statusPedido'
import type { StatusPedido } from '../../types/pedido'

/**
 * Etiqueta colorida com o status do pedido.
 * A cor ajuda a bater o olho na fila, mas o nome escrito sempre aparece
 * (quem não distingue cores também consegue ler).
 */
function SeloStatus({ status }: { status: StatusPedido }) {
  return <span className={`selo-status selo-status--${status}`}>{nomeStatus[status]}</span>
}

export default SeloStatus
