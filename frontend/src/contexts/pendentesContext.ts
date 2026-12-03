import { createContext } from 'react'
import type { PedidoPendente } from '../types/novoPedido'

/** O que qualquer tela consegue acessar sobre os pedidos pendentes de envio. */
export interface PendentesContextoValor {
  /** Pedidos guardados no aparelho, na ordem em que serão enviados */
  pendentes: PedidoPendente[]
  /** Guarda um pedido que não pôde ser enviado (sem conexão) */
  guardar: (pendente: PedidoPendente) => Promise<void>
}

export const PendentesContexto = createContext<PendentesContextoValor | null>(null)
