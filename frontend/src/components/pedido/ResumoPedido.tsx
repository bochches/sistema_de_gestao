import { Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ItemNoCarrinho } from '../../types/novoPedido'
import { formatarReais } from '../../utils/dinheiro'
import { subtotal, totalCarrinho } from '../../utils/pedido'
import Card from '../Card'

interface ResumoPedidoProps {
  itens: ItemNoCarrinho[]
  aoRemover: (chave: string) => void
  /** Conteúdo extra no fim do card (ex.: botão de finalizar) */
  children?: ReactNode
}

/** Lista dos itens já adicionados ao pedido, com subtotal de cada um e o total. */
function ResumoPedido({ itens, aoRemover, children }: ResumoPedidoProps) {
  return (
    <Card titulo="Resumo do pedido">
      {itens.length === 0 ? (
        <p className="resumo__vazio">Nenhum item ainda. Monte um açaí e clique em “Adicionar”.</p>
      ) : (
        <ul className="resumo">
          {itens.map((item) => (
            <li key={item.chave} className="resumo__item">
              <div>
                <strong>
                  {item.quantidade}× Açaí {item.tamanho.nome}
                </strong>
                {item.extras.length > 0 && (
                  <p className="resumo__extras">{item.extras.map((e) => e.nome).join(', ')}</p>
                )}
              </div>
              <div className="resumo__direita">
                <span>{formatarReais(subtotal(item))}</span>
                <button
                  type="button"
                  className="resumo__remover"
                  onClick={() => aoRemover(item.chave)}
                  aria-label={`Remover ${item.quantidade}× Açaí ${item.tamanho.nome}`}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="resumo__total">
        <span>Total</span>
        <strong>{formatarReais(totalCarrinho(itens))}</strong>
      </div>
      <p className="resumo__nota">O valor final é confirmado pelo sistema ao registrar o pedido.</p>
      {children && <div className="resumo__acoes">{children}</div>}
    </Card>
  )
}

export default ResumoPedido
