import { ArrowRight, Loader2, X } from 'lucide-react'
import { useState } from 'react'
import { podeCancelar, proximaEtapa } from '../../config/statusPedido'
import type { Pedido, StatusPedido } from '../../types/pedido'
import Button from '../Button'

interface AcoesStatusProps {
  pedido: Pedido
  /** true enquanto a mudança deste pedido está sendo enviada */
  enviando: boolean
  aoMudar: (status: StatusPedido) => void
}

/**
 * Botões para avançar o pedido na ordem (critério H05) ou cancelá-lo.
 * Cancelar pede confirmação na própria tela, porque não tem volta.
 */
function AcoesStatus({ pedido, enviando, aoMudar }: AcoesStatusProps) {
  const [confirmandoCancelamento, setConfirmandoCancelamento] = useState(false)
  const proxima = proximaEtapa[pedido.status]

  if (confirmandoCancelamento) {
    return (
      <div className="acoes-status acoes-status--confirmar" role="group" aria-label="Confirmar cancelamento">
        <span>Cancelar o pedido #{pedido.numeroDia}?</span>
        <Button variante="secundario" onClick={() => setConfirmandoCancelamento(false)} disabled={enviando}>
          Voltar
        </Button>
        <Button
          className="acoes-status__perigo"
          onClick={() => {
            setConfirmandoCancelamento(false)
            aoMudar('cancelado')
          }}
          disabled={enviando}
        >
          Sim, cancelar
        </Button>
      </div>
    )
  }

  return (
    <div className="acoes-status">
      {podeCancelar(pedido.status) && (
        <Button
          variante="secundario"
          onClick={() => setConfirmandoCancelamento(true)}
          disabled={enviando}
          aria-label={`Cancelar pedido #${pedido.numeroDia}`}
        >
          <X size={18} aria-hidden />
          Cancelar
        </Button>
      )}
      {proxima && (
        <Button onClick={() => aoMudar(proxima.status)} disabled={enviando} aria-busy={enviando}>
          {enviando ? <Loader2 size={18} className="girando" aria-hidden /> : <ArrowRight size={18} aria-hidden />}
          {proxima.rotulo}
        </Button>
      )}
    </div>
  )
}

export default AcoesStatus
