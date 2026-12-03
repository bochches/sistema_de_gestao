import { CheckCircle2, CloudOff, Loader2, Send, X } from 'lucide-react'
import { useState } from 'react'
import { nomeTipo } from '../../config/statusPedido'
import { usePendentes } from '../../contexts/usePendentes'
import type { PedidoPendente } from '../../types/novoPedido'
import { horaNaLoja } from '../../utils/datas'
import { formatarReais } from '../../utils/dinheiro'
import Button from '../Button'

/** Um pedido da lista. Os recusados pela API mostram o motivo e podem ser descartados. */
function ItemPendente({ pendente }: { pendente: PedidoPendente }) {
  const { descartar } = usePendentes()
  const [confirmando, setConfirmando] = useState(false)

  return (
    <li className={pendente.recusadoPelaApi ? 'pendentes__item--recusado' : ''}>
      <div className="pendentes__linha">
        <div>
          <strong>{pendente.corpo.clienteNome}</strong>
          <span>
            {horaNaLoja(pendente.guardadoEm)} · {nomeTipo[pendente.corpo.tipo]} · {pendente.descricao}
          </span>
        </div>
        <span className="pendentes__total">{formatarReais(pendente.totalEstimado)}</span>
      </div>

      {pendente.recusadoPelaApi && (
        <div className="pendentes__recusa">
          <p>
            <strong>Recusado pela API:</strong> {pendente.recusadoPelaApi} Registre o pedido de novo com os dados
            corretos e descarte este.
          </p>
          {confirmando ? (
            <div className="pendentes__confirmar">
              <span>Apagar este pedido do aparelho?</span>
              <Button variante="secundario" onClick={() => setConfirmando(false)}>
                Voltar
              </Button>
              <Button className="acoes-status__perigo" onClick={() => descartar(pendente.id)}>
                Sim, descartar
              </Button>
            </div>
          ) : (
            <Button variante="secundario" onClick={() => setConfirmando(true)}>
              <X size={18} aria-hidden />
              Descartar
            </Button>
          )}
        </div>
      )}
    </li>
  )
}

/**
 * Pedidos guardados no aparelho que ainda não chegaram à API (critério H09).
 * Eles ainda NÃO aparecem na fila, porque a fila vem da API.
 */
function PendentesDeEnvio() {
  const { pendentes, sincronizar, sincronizando, ultimoEnvio, dispensarAviso } = usePendentes()
  const aguardando = pendentes.filter((p) => !p.recusadoPelaApi).length

  return (
    <>
      {ultimoEnvio && (
        <p className="pendentes__enviados" role="status">
          <CheckCircle2 size={20} aria-hidden />
          <span>
            {ultimoEnvio.confirmados === 1
              ? '1 pedido pendente foi enviado'
              : `${ultimoEnvio.confirmados} pedidos pendentes foram enviados`}{' '}
            e confirmado{ultimoEnvio.confirmados > 1 ? 's' : ''} pela API às {horaNaLoja(ultimoEnvio.em)}. Já estão na
            fila.
          </span>
          <button type="button" onClick={dispensarAviso} aria-label="Fechar aviso">
            <X size={18} />
          </button>
        </p>
      )}

      {pendentes.length > 0 && (
        <section className="pendentes" aria-labelledby="pendentes-titulo">
          <header className="pendentes__topo">
            <CloudOff size={22} aria-hidden />
            <div>
              <h2 id="pendentes-titulo">
                {pendentes.length === 1
                  ? '1 pedido pendente de envio'
                  : `${pendentes.length} pedidos pendentes de envio`}
              </h2>
              <p>
                Guardados neste aparelho. Só entram na fila quando a API confirmar o recebimento. O envio é tentado
                sozinho quando a conexão voltar.
              </p>
            </div>
            {aguardando > 0 && (
              <Button onClick={sincronizar} disabled={sincronizando} aria-busy={sincronizando}>
                {sincronizando ? (
                  <Loader2 size={18} className="girando" aria-hidden />
                ) : (
                  <Send size={18} aria-hidden />
                )}
                {sincronizando ? 'Enviando...' : 'Enviar agora'}
              </Button>
            )}
          </header>

          <ul className="pendentes__lista">
            {pendentes.map((p) => (
              <ItemPendente key={p.id} pendente={p} />
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

export default PendentesDeEnvio
