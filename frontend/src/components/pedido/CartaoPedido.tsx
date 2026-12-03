import { MapPin } from 'lucide-react'
import type { ReactNode } from 'react'
import { nomeCanal, nomeTipo } from '../../config/statusPedido'
import type { Pedido } from '../../types/pedido'
import { horaNaLoja } from '../../utils/datas'
import { emCentavos, formatarReais } from '../../utils/dinheiro'
import SeloStatus from './SeloStatus'

interface CartaoPedidoProps {
  pedido: Pedido
  /** Botões de ação no rodapé do cartão (ex.: mudar status) */
  children?: ReactNode
}

/**
 * Um pedido da fila: número do dia, cliente, hora, status (critério H04),
 * o que foi pedido e, na entrega, o endereço.
 */
function CartaoPedido({ pedido, children }: CartaoPedidoProps) {
  return (
    <article className={`cartao-pedido cartao-pedido--${pedido.status}`}>
      <header className="cartao-pedido__topo">
        <span className="cartao-pedido__numero" aria-label={`Pedido número ${pedido.numeroDia}`}>
          #{pedido.numeroDia}
        </span>
        <div className="cartao-pedido__cliente">
          <strong>{pedido.clienteNome}</strong>
          <span>
            {horaNaLoja(pedido.criadoEm)} · {nomeCanal[pedido.canal]} · {nomeTipo[pedido.tipo]}
          </span>
        </div>
        <SeloStatus status={pedido.status} />
      </header>

      <ul className="cartao-pedido__itens">
        {pedido.itens.map((item) => (
          <li key={item.id}>
            <strong>
              {item.quantidade}× Açaí {item.tamanho.nome}
            </strong>
            {item.extras.length > 0 && <span> — {item.extras.map((e) => e.itemCardapio.nome).join(', ')}</span>}
          </li>
        ))}
      </ul>

      {pedido.tipo === 'entrega' && pedido.endereco && (
        <p className="cartao-pedido__endereco">
          <MapPin size={16} aria-hidden />
          {pedido.endereco}
        </p>
      )}

      <footer className="cartao-pedido__rodape">
        <span className="cartao-pedido__total">{formatarReais(emCentavos(pedido.total))}</span>
        {children}
      </footer>
    </article>
  )
}

export default CartaoPedido
