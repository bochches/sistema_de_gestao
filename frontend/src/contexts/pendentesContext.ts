import { createContext } from 'react'
import type { PedidoPendente } from '../types/novoPedido'

/** Resultado da última tentativa de envio dos pendentes. */
export interface ResultadoEnvio {
  confirmados: number // quantos a API confirmou (201 ou 200)
  em: string // data/hora ISO da tentativa
}

/** O que qualquer tela consegue acessar sobre os pedidos pendentes de envio. */
export interface PendentesContextoValor {
  /** Pedidos guardados no aparelho, na ordem em que serão enviados */
  pendentes: PedidoPendente[]
  /** Guarda um pedido que não pôde ser enviado (sem conexão) */
  guardar: (pendente: PedidoPendente) => Promise<void>
  /** Tenta enviar agora todos os pendentes, na ordem */
  sincronizar: () => Promise<void>
  /** true enquanto um envio está em andamento */
  sincronizando: boolean
  /** Último envio em que a API confirmou pelo menos um pedido */
  ultimoEnvio: ResultadoEnvio | null
  /** Esconde o aviso do último envio */
  dispensarAviso: () => void
  /** Apaga do aparelho um pedido que a API recusou (decisão do atendente) */
  descartar: (id: string) => Promise<void>
}

export const PendentesContexto = createContext<PendentesContextoValor | null>(null)
