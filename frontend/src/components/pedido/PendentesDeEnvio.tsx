import { CloudOff } from 'lucide-react'
import { nomeTipo } from '../../config/statusPedido'
import { usePendentes } from '../../contexts/usePendentes'
import { horaNaLoja } from '../../utils/datas'
import { formatarReais } from '../../utils/dinheiro'

/**
 * Lista dos pedidos guardados no aparelho que ainda não chegaram à API (critério H09).
 * Eles ainda NÃO aparecem na fila, porque a fila vem da API.
 */
function PendentesDeEnvio() {
  const { pendentes } = usePendentes()
  if (pendentes.length === 0) return null

  return (
    <section className="pendentes" aria-labelledby="pendentes-titulo">
      <header className="pendentes__topo">
        <CloudOff size={22} aria-hidden />
        <div>
          <h2 id="pendentes-titulo">
            {pendentes.length === 1 ? '1 pedido pendente de envio' : `${pendentes.length} pedidos pendentes de envio`}
          </h2>
          <p>Guardados neste aparelho. Ainda não entraram na fila, porque a API não confirmou o recebimento.</p>
        </div>
      </header>

      <ul className="pendentes__lista">
        {pendentes.map((p) => (
          <li key={p.id}>
            <div>
              <strong>{p.corpo.clienteNome}</strong>
              <span>
                {horaNaLoja(p.guardadoEm)} · {nomeTipo[p.corpo.tipo]} · {p.descricao}
              </span>
            </div>
            <span className="pendentes__total">{formatarReais(p.totalEstimado)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default PendentesDeEnvio
